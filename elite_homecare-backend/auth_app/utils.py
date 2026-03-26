from core.models import User, OTP, ClientProfile, OfficeProfile, AgencyProfile, Service
from django.db.models import Q
from ninja_jwt.tokens import RefreshToken, AccessToken
import random
import pyotp
import urllib.parse
from core.utils import api_response, send_email
from django.core.mail import send_mail
from django.contrib.gis.geos import Point
from django.utils.translation import gettext as _

def create_user(request, data):

    # user_check = User.objects.filter(email=data.email).first()

    # if user_check.exists():
    #     if not user_check.is_verified:
    #         session = OTP.objects.filter(user=user_check).first()
    #         if not session:
    #             otp = generate_otp()
    #             session = assign_otp_to_user(user=user.to_json(), otp=otp)
    #         else:
    #             from django.utils import timezone
    #             from datetime import timedelta
    #             session.expired_at = timezone.now()+timedelta(minutes=5)
    #             session.save()
    #         return {"session": session["session"]}, 200, "Verify with otp sent on mail"


    role = select_role(data.role)
    
    if not data.password:
        return {}, 400, "Password Required"

    if not role:
        return {}, 400, "Entered role is not in belongs to user"
    
    if role == 2 or role == 3:
        return {}, 400, "You can not signup explicityly kindly contact to agency office"
    
    # if role == 5:
    #     if not data.state or not data.city or not data.zipcode or not data.lat or not data.lon or not data.street_address:
    #         return {}, 400, "For client/member street_address, state, city, zipcode, lat and lon required"
    # if role == 4:
    #     if not data.state or not data.city or not data.zipcode or not data.lat or not data.lon or not data.street_address:
    #         return {}, 400, "For Caregiver street_address, state, city, zipcode, lat and lon required"
    
    user = User(
            first_name=data.first_name,
            last_name=data.last_name,
            phone=data.phone,
            email=data.email,
            role=role,
        )
    user.save()
    if role == 4 or role == 5:
        user.language = data.language
        user.date_of_birth = data.dob
        if role == 4:
            office_profile = OfficeProfile.objects.create(user=user)
            if data.services:
                for ser in data.services:
                    service = Service.objects.filter(id=ser).first()
                    office_profile.services.add(service)
                office_profile.save()
        elif role == 5:
            ClientProfile.objects.create(user=user)
    elif role == 1:
        agency_profile = AgencyProfile.objects.create(user=user)
        if data.agency_name:
            agency_profile.agency_name = data.agency_name
            agency_profile.save()
    else:
        return {}, 400, "User Role is not provide"

    if user:   
        if data.social_security_no:
            user.social_security_no = data.social_security_no
        if data.state:
            user.state = data.state
        if data.city:
            user.city = data.city
        if data.zipcode:
            user.zipcode = data.zipcode    
        if data.lat and data.lon:
            user.location = Point(data.lon, data.lat)
        if data.street_address:
            user.street_address = data.street_address
        if data.gender:
            user.gender = data.gender
        if data.country:
            user.country = data.country
        if data.user_description:
            user.user_description = data.user_description
        # print('two facto enable',data.two_factor_enabled)

        user.set_password(data.password)
        user.two_factor_hash = pyotp.random_base32()
        user.save()
    email = user.email

    otp = generate_otp()

    session = assign_otp_to_user(user=user.to_json(), otp=otp)

    html = generate_otp_html_to_verify(otp)

    send_email(
        subject="Verify User",
        message=html,
        from_email=None,
        recipient_list=[email],
    )
    
    return {"session": session["session"]}, 200, "User Create Successfully & Verify with otp sent on mail"


def select_role(role: str = ""):
    AGENCY = 1
    CAREGIVER = 4
    CLIENT = 5

    ROLES = (
        (AGENCY, "Agency"),
        (CAREGIVER, "Caregiver"),
        (CLIENT, "Client"),
    )
    all_role = ROLES
    
    select_role = 0
    for val, name in all_role:
        if role.lower() == name.lower():
            select_role = val
            return select_role

    if not select_role:
        return False


def get_two_factor_qr_code(user):
    uri = pyotp.totp.TOTP(user.two_factor_hash).provisioning_uri(
        user.email, issuer_name="Elite"
    )
    encoded_uri = urllib.parse.quote_plus(uri)
    totp_secret = pyotp.TOTP(user.two_factor_hash)
    secret_key = totp_secret.secret
    # For Testing this url after create app then it is not required
    qrcode_uri = (
        f"https://api.qrserver.com/v1/create-qr-code/?size=150x150&data={encoded_uri}"
    )
    return api_response(
        message=_("Login Successfully, Scan QR Code with Authenticator App"),
        data={"qrcode_uri": qrcode_uri, "Secret Code": secret_key, "user_id": user.id},
    )


def verify_two_factor_code(user, input_code: str):
    totp = pyotp.TOTP(user.two_factor_hash)
    if totp.verify(input_code):
        user.conn_two_factor_auth_app = True
        user.save()
        token = get_tokens_for_user(user)
        return token
    return api_response(_("Invalid code. Please try again."))


def social_create_user(data):

    user = User(connected_accounts=data.connected_accounts, email=data.email)
    user.set_password(data.password)
    user.save()
    return api_response(message=_("User Created Successfully"), data=user.to_json())


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    access = AccessToken.for_user(user)
    user_profile = AgencyProfile.objects.filter(user=user).first()
    # Common response data
    response_data = {
        "full_name": user.full_name,
        "role": user.get_role_display(),
        "user_id": user.id,
        "email": user.email,
        "phone": user.phone,
        "address": user.street_address,
        "country": user.country,
        "state": user.state,
        "city": user.city,
        "zipcode": user.zipcode,
        "profile_picture_url": user.profile_picture_url,
        "gender": user.gender,
        "agency_name": getattr(user_profile, "agency_name", None)

    }

    # Add tokens for mobile app users
    if user.role not in [1, 2, 3, 6]:  # Mobile App
        response_data["access_token"] = str(access)
        response_data["refresh_token"] = str(refresh)
        response_data["unique_code"] = (
            user.office_staff.unique_code if user.role == 4 else user.client.unique_code if user.role == 5 else "Not Required"
        )
        return api_response(message=_("Login successfully"), data=response_data)

    # Create response for web app users
    response = api_response(message=_("Login successfully"), data=response_data)
    response.set_cookie(
        key="access_token",
        value=str(access),
        httponly=True,
        secure=True,  # Set to True in production
        samesite="None",
        # max_age=1 * 60,  # 1 minutes
        max_age=30 * 24 * 60 * 60,  # 30 days
    )
    response.set_cookie(
        key="refresh_token",
        value=str(refresh),
        httponly=True,
        secure=True,
        samesite="None",
        max_age=60 * 24 * 60 * 60,  # 60 days
    )
    return response


def get_user_by_email(email, json=False):
    """Returns a user by email."""
    try:
        user = User.objects.filter(email=email).first()
        user = user.to_json() if json else user
        return user
    except Exception as e:
        return None


def generate_otp():
    # Generate a random 6-digit number
    otp = random.randint(100000, 999999)
    return otp


def assign_otp_to_user(user, otp):
    """Assigns an OTP to a user."""
    from django.utils import timezone
    from datetime import timedelta

    user_obj = User.objects.filter(id=user["id"]).first()
    otp_obj = OTP.objects.filter(user=user_obj).first()
    if not otp_obj:
        otp_obj = OTP(otp=otp, user=user_obj, expired_at=timezone.now()+timedelta(minutes=5))
    else:
        otp_obj.otp = otp
    otp_obj.save()
    return otp_obj.to_json()


def generate_otp_html(otp):
    return f"<p>Your OTP to reset your password is: <strong>{otp}</strong></p>"


def generate_otp_html_to_verify(otp):
    return f"<p>Your OTP to verify your account is: <strong>{otp}</strong></p>"


def get_session(session):
    """Returns an OTP by session."""
    otp = OTP.objects.filter(session=session).first()
    return otp.to_json() if otp else None

def resend_otp_with_session(session):
    """Resends an OTP by session."""
    otp = OTP.objects.filter(session=session).first()
    otp.otp = random.randint(100000, 999999)
    otp.save()
    return otp.to_json() if otp else None
    


def remove_otp(session):
    """Removes an OTP by session."""
    OTP.objects.filter(session=session).first().delete()


def update_password(user_id, password):
    """Updates a user's password."""
    user = User.objects.filter(id=user_id).first()
    user.set_password(password)
    user.save()
    return user.to_json()


def update_user_with_social_providers(id, provider):
    """Updates a user with social providers."""
    user = User.objects.filter(id=id).first()

    if provider not in user.connected_accounts:
        user.connected_accounts = provider

    user.save()
    return user



