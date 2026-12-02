"""Security regression tests for the QA pass (Dec 2026).

Run with:  python manage.py test
"""
import json
from unittest import mock

from django.contrib.gis.geos import Point
from django.core.cache import cache
from django.test import TestCase
from ninja_jwt.tokens import AccessToken

from core.models import AgencyProfile, ClientProfile, OfficeProfile, User
from agency.utils import geo_distance_feet

API = "/api/v1"
PASSWORD = "Str0ng!Passw0rd-123"


def assert_unauthorized(test, res, msg=None):
    # This API reports authentication failures as HTTP 400 with an "Unauthorized" message.
    test.assertIn(res.status_code, (400, 401), msg)
    test.assertIn("Unauthorized", res.content.decode(), msg)


def make_user(email, role, **extra):
    return User.objects.create_user(email=email, password=PASSWORD, role=role, is_verified=True, **extra)


class Fixtures(TestCase):
    """Two agencies (A and B), each with a caregiver and a client."""

    @classmethod
    def setUpTestData(cls):
        cls.agency_a_user = make_user("agency-a@example.com", User.AGENCY)
        cls.agency_a = AgencyProfile.objects.create(user=cls.agency_a_user)
        cls.agency_b_user = make_user("agency-b@example.com", User.AGENCY)
        cls.agency_b = AgencyProfile.objects.create(user=cls.agency_b_user)

        cls.caregiver_a = make_user("caregiver-a@example.com", User.CAREGIVER)
        cg_a = OfficeProfile.objects.create(user=cls.caregiver_a)
        cg_a.agencies.add(cls.agency_a)
        cls.caregiver_b = make_user("caregiver-b@example.com", User.CAREGIVER)
        cg_b = OfficeProfile.objects.create(user=cls.caregiver_b)
        cg_b.agencies.add(cls.agency_b)

        cls.client_a = make_user("client-a@example.com", User.CLIENT)
        ClientProfile.objects.create(user=cls.client_a, agency=cls.agency_a)

        cls.superadmin = User.objects.create_superuser(email="root@example.com", password=PASSWORD)

    def setUp(self):
        cache.clear()

    def auth(self, user):
        return {"HTTP_AUTHORIZATION": f"Bearer {AccessToken.for_user(user)}"}

    def post(self, path, body=None, user=None):
        return self.client.post(API + path, data=json.dumps(body or {}), content_type="application/json",
                                **(self.auth(user) if user else {}))

    def patch(self, path, body=None, user=None):
        return self.client.patch(API + path, data=json.dumps(body or {}), content_type="application/json",
                                 **(self.auth(user) if user else {}))

    def get(self, path, user=None):
        return self.client.get(API + path, **(self.auth(user) if user else {}))


class SocialLoginTests(Fixtures):
    def test_social_login_rejects_missing_token(self):
        res = self.post("/auth/login/social", {"provider": "google", "email": "caregiver-a@example.com"})
        self.assertEqual(res.status_code, 401)
        self.assertNotIn("access_token", res.content.decode())

    def test_social_login_rejects_forged_token(self):
        res = self.post("/auth/login/social", {"provider": "google", "token": "not-a-real-token",
                                               "email": "caregiver-a@example.com"})
        self.assertEqual(res.status_code, 401)

    @mock.patch("auth_app.views.verify_social_token",
                return_value={"email": "caregiver-a@example.com", "sub": "g-1"})
    def test_social_login_uses_verified_email_not_client_email(self, _verify):
        # Client claims to be agency A, but the verified token says caregiver A
        res = self.post("/auth/login/social", {"provider": "google", "token": "valid",
                                               "email": "agency-a@example.com"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"]["email"], "caregiver-a@example.com")

    @mock.patch("auth_app.views.verify_social_token",
                return_value={"email": "agency-a@example.com", "sub": "g-2"})
    def test_social_login_not_allowed_for_agency_accounts(self, _verify):
        res = self.post("/auth/login/social", {"provider": "google", "token": "valid"})
        self.assertEqual(res.status_code, 400)

    def test_social_register_cannot_create_agency(self):
        res = self.post("/auth/login/social/register", {"first_name": "Mallory", "email": "mallory@example.com",
                                                        "role": "Agency", "lat": 0, "lon": 0, "services": []})
        self.assertEqual(res.status_code, 404)
        self.assertFalse(User.objects.filter(email="mallory@example.com").exists())

    def test_social_register_requires_token(self):
        res = self.post("/auth/login/social/register", {"first_name": "Eve", "email": "eve@example.com",
                                                        "role": "Client", "lat": 0, "lon": 0, "services": []})
        self.assertEqual(res.status_code, 401)


class LoginThrottleTests(Fixtures):
    def test_login_locks_after_repeated_failures(self):
        for _ in range(5):
            self.post("/auth/login", {"email": "agency-a@example.com", "password": "wrong"})
        res = self.post("/auth/login", {"email": "agency-a@example.com", "password": PASSWORD})
        self.assertEqual(res.status_code, 429)


class ChangePasswordTests(Fixtures):
    def test_client_cannot_change_other_users_password(self):
        res = self.patch(f"/agency/change-password/{self.agency_a_user.id}", {"password": "Hijacked-123!"},
                         user=self.client_a)
        self.assertEqual(res.status_code, 403)
        self.agency_a_user.refresh_from_db()
        self.assertTrue(self.agency_a_user.check_password(PASSWORD))

    def test_agency_cannot_change_password_in_other_agency(self):
        res = self.patch(f"/agency/change-password/{self.caregiver_b.id}", {"password": "Hijacked-123!"},
                         user=self.agency_a_user)
        self.assertEqual(res.status_code, 404)

    def test_agency_cannot_change_superadmin_password(self):
        res = self.patch(f"/agency/change-password/{self.superadmin.id}", {"password": "Hijacked-123!"},
                         user=self.agency_a_user)
        self.assertEqual(res.status_code, 404)

    @mock.patch("agency.views.send_email")
    def test_agency_can_change_own_caregiver_password(self, _mail):
        res = self.patch(f"/agency/change-password/{self.caregiver_a.id}", {"password": "NewPassw0rd!x"},
                         user=self.agency_a_user)
        self.assertEqual(res.status_code, 200)
        self.caregiver_a.refresh_from_db()
        self.assertTrue(self.caregiver_a.check_password("NewPassw0rd!x"))


class AdminApiTests(Fixtures):
    def test_admin_api_rejects_non_superadmin(self):
        for user in (self.client_a, self.caregiver_a, self.agency_a_user):
            res = self.get("/admin/user-list", user=user)
            assert_unauthorized(self, res, user.email)

    def test_admin_api_allows_superadmin(self):
        res = self.get("/admin/agency-list", user=self.superadmin)
        self.assertEqual(res.status_code, 200)


class UserFormAccessTests(Fixtures):
    def test_user_can_read_own_forms(self):
        self.assertEqual(self.get(f"/agency/user/{self.caregiver_a.id}/form", user=self.caregiver_a).status_code, 200)

    def test_agency_can_read_its_caregivers_forms(self):
        self.assertEqual(self.get(f"/agency/user/{self.caregiver_a.id}/form", user=self.agency_a_user).status_code, 200)

    def test_other_users_cannot_read_forms(self):
        self.assertEqual(self.get(f"/agency/user/{self.caregiver_a.id}/form", user=self.caregiver_b).status_code, 404)
        self.assertEqual(self.get(f"/agency/user/{self.caregiver_a.id}/form", user=self.agency_b_user).status_code, 404)


class DownloadProxyTests(Fixtures):
    def test_requires_login(self):
        res = self.post("/agency/download-file", {"file_url": "https://d1.cloudfront.net/a.pdf"})
        assert_unauthorized(self, res)

    def test_blocks_non_cloudfront_hosts(self):
        for url in ("http://169.254.169.254/latest/meta-data/?cloudfront.net",
                    "https://evil.example.com/cloudfront.net/x",
                    "https://cloudfront.net.evil.example.com/x",
                    "http://d1.cloudfront.net/a.pdf"):
            res = self.post("/agency/download-file", {"file_url": url}, user=self.agency_a_user)
            self.assertEqual(res.status_code, 400, url)


class EvvDistanceTests(TestCase):
    def test_distance_is_true_ground_distance(self):
        # 100 ft due north in New York; the old Web Mercator maths reported ~132 ft
        lat, lon = 40.7128, -74.0060
        a = Point(lon, lat, srid=4326)
        b = Point(lon, lat + 30.48 / 111320, srid=4326)
        self.assertAlmostEqual(geo_distance_feet(a, b), 100, delta=1)
