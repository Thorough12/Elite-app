from ninja import Router
import json
from .schema import (
    RegisterSchema,
    LoginSchema,
    SocialLoginSchema,
    ForgetSchema,
    RefreshSchema,
    ResetSchema,
    ResendSchema,
    TwoStepSchema,
    VerifyUserSchema,
    LogoutSchema,
    ResetWebSchema,
    SocialRegisterSchema,
)
from .utils import (
    create_user,
    get_tokens_for_user,
    assign_otp_to_user,
    generate_otp,
    get_user_by_email,
    generate_otp_html,
    get_session,
    remove_otp,
    update_password,
    verify_two_factor_code,
    get_two_factor_qr_code,
    resend_otp_with_session,
    generate_otp_html_to_verify,
    select_role
)
from core.utils import send_email
from pydantic import ValidationError
from django.http import JsonResponse
from django.contrib.auth import authenticate
from ninja_jwt.authentication import JWTAuth
from core.models import User, OTP, AppleInfo, OfficeProfile, ClientProfile, Service
from ninja_jwt.tokens import RefreshToken, AccessToken
import time
from core.authorize import require_role, custom_cookie_auth, cookie_auth, get_refresh_cookie, get_cookies, multi_auth
from django.contrib.auth import logout
from core.errors import handle_errors
from core.utils import api_response
from ninja.security import django_auth
from django.contrib.auth import login as auth_login, logout as auth_logout
import logging
from django.utils.translation import gettext as _
from django.utils import timezone
from django.db import transaction
from django.contrib.gis.geos import Point
import pyotp
import os
from .social_verify import verify_social_token, SocialTokenError
from . import throttle

router = Router()


def social_register_requires_token():
    """Set SOCIAL_REGISTER_REQUIRE_TOKEN=False only temporarily, while older app builds
    that do not send the sign-in token are still in use."""
    return os.getenv("SOCIAL_REGISTER_REQUIRE_TOKEN", "True").lower() not in ("false", "0", "no")

logger = logging.getLogger(__name__)

@router.post("/register")
@handle_errors
@transaction.atomic
def register(request, payload: RegisterSchema):
    user, status, message = create_user(request, payload)
    # user, status, message = {}, 400, "success/fail"
    return api_response(message=_(message),status=status, data=user )        


@router.post("/verify-user")
@handle_errors
def verify_user(request, payload:VerifyUserSchema):
    session = OTP.objects.filter(session=payload.session).first()

    logger.info(f"Session: {session}")

    if not session:
        return api_response(message=_("No User Found"), status=400)

    # Get the user first to avoid duplicate queries
    user = User.objects.filter(id=session.user.id).first()
    
    # Check if test OTP or actual OTP matches
    #is_test_otp = payload.otp in [111111, "111111"]
    if throttle.is_locked("otp", payload.session):
        return api_response(_("Too many attempts. Please try again in 15 minutes."), 429)
    is_valid_otp = session.otp == payload.otp
    
    if not is_valid_otp:
        throttle.register_failure("otp", payload.session)
        return api_response(_("Wrong OTP"), 400)

    if user.is_verified:
        return api_response(_("Your Account Already Verified kindly login"), 409)

    user.is_verified = True
    user.save()
    
    # Set the backend explicitly
    user.backend = 'django.contrib.auth.backends.ModelBackend'
    
    auth_login(request, user)
    
    token_res_with_data = get_tokens_for_user(user)

    # Modify the content of the JsonResponse
    content = json.loads(token_res_with_data.content)
    content["message"] = _("Verify successfully")
    token_res_with_data.content = json.dumps(content)

    return token_res_with_data
    


@router.post("/login")
@handle_errors
def login(request, payload:LoginSchema):
    if throttle.is_locked("login", payload.email):
        return api_response(_("Too many attempts. Please try again in 15 minutes."), 429)
    user = authenticate(username=payload.email, password=payload.password)
    if not user:
        throttle.register_failure("login", payload.email)
        return api_response(_("Invalid Credentials"), 400)
    throttle.reset("login", payload.email)
    
    if payload.platform in ["android", "ios"]:
        if user.role not in [User.CAREGIVER, User.CLIENT]:
            return api_response("You Don't Have Access of this portal", 400)
    else:
        if user.role in [User.CAREGIVER, User.CLIENT]:
            return api_response("You Don't Have Access of this portal", 400)

    if not user.is_verified:
        session = OTP.objects.filter(user=user).first()
        if not session:
            otp = generate_otp()
            session = assign_otp_to_user(user=user.to_json(), otp=otp)
            data = {"session": session["session"]}
            html = generate_otp_html_to_verify(otp)

            send_email(
                subject="Verify User",
                message=html,
                from_email=None,
                recipient_list=[user.email],
            )
        else:
            from django.utils import timezone
            from datetime import timedelta
            otp = generate_otp()
            session.expired_at = timezone.now()+timedelta(minutes=5)
            session.otp = otp
            session.save()
            html = generate_otp_html_to_verify(otp)

            send_email(
                subject="Verify User",
                message=html,
                from_email=None,
                recipient_list=[user.email],
            )
            data = {"session": session.session}
        return api_response(_("Verify Your Account With OTP"), data=data)

    auth_login(request, user)
    if not user.two_factor_enabled:
        token = get_tokens_for_user(user)
        return token
    else:
        if not user.conn_two_factor_auth_app:
            get_qr_code = get_two_factor_qr_code(user)
            return get_qr_code
        else:
            return api_response(
                message=_("Verify Through Authenticator app"),
                data={"user_id": user.id},
            )


@router.post("/two-step")
@handle_errors
def two_step(request, payload:TwoStepSchema):

    user = User.objects.filter(id=payload.user_id).first()
    if not user:
        return api_response(_("Invalid User Id"), 404)
    if throttle.is_locked("2fa", user.id):
        return api_response(_("Too many attempts. Please try again in 15 minutes."), 429)

    import pyotp as _pyotp
    if not _pyotp.TOTP(user.two_factor_hash).verify(str(payload.otp).zfill(6)):
        throttle.register_failure("2fa", user.id)
        return api_response(_("Invalid code. Please try again."), 400)
    throttle.reset("2fa", user.id)
    token_with_verification = verify_two_factor_code(user, str(payload.otp).zfill(6))
    return token_with_verification


@router.post("/login/social")
@handle_errors
def social_login(request, payload:SocialLoginSchema):
    # SECURITY: verify the Google/Apple identity token server-side. Identity is taken
    # from the verified token only, never from the email sent by the client.
    provider = payload.provider.lower()
    try:
        identity = verify_social_token(provider, payload.token)
    except SocialTokenError as exc:
        return api_response(_(str(exc)), 401)

    verified_email = identity.get("email")
    user = None
    if provider == "apple" and identity.get("sub"):
        user = User.objects.filter(apple_user_id=identity["sub"]).first()
    if not user and verified_email:
        user = User.objects.filter(email__iexact=verified_email).first()
    if not user:
        if provider == "apple":
            apple_user_id = identity["sub"]
            apple_info = AppleInfo.objects.filter(apple_user_id=apple_user_id).first()
            if not apple_info:
                apple_info = AppleInfo.objects.create(apple_user_id=apple_user_id, email=verified_email or payload.email,
                                                    first_name=payload.first_name, last_name = payload.last_name)
            return {"data":apple_info.to_json(), "is_account_exist":False, }
        else:
            return {"data":{}, "is_account_exist":False, }
    if user.role not in [User.CAREGIVER, User.CLIENT]:
        return api_response(_("You Don't Have Access of this portal"), 400)
    if not user.is_active:
        return api_response(_("Account is inactive"), 403)
    token = get_tokens_for_user(user)
    content = json.loads(token.content)
    content["is_account_exist"] = True
    token.content = json.dumps(content)
    # print(token.content)
    return token


@router.post("/login/social/register")
@handle_errors
def social_register(request, payload:SocialRegisterSchema):
    data = payload.dict()
    token = data.pop("token", None)
    provider = data.pop("provider", None) or ("apple" if payload.apple_user_id else "google")

    # Convert empty apple_user_id to None to avoid unique constraint violation
    data["apple_user_id"] = data.get("apple_user_id") or None #only add this line

    # SECURITY: social sign-up is only for mobile roles. Agency/office accounts must use
    # the normal registration flow with email OTP verification.
    role = select_role(data.pop("role"))
    if role not in [User.CAREGIVER, User.CLIENT]:
        return api_response(_("Role Not Found"), 404)

    # SECURITY: prove the caller owns the Google/Apple account they register with.
    if social_register_requires_token() or token:
        try:
            identity = verify_social_token(provider, token)
        except SocialTokenError as exc:
            return api_response(_(str(exc)), 401)
        if provider.lower() == "apple":
            if not data["apple_user_id"] or identity.get("sub") != data["apple_user_id"]:
                return api_response(_("Apple account does not match"), 401)
            if identity.get("email") and identity["email"] != str(payload.email).lower():
                return api_response(_("Email does not match the Apple account"), 401)
        elif identity.get("email") != str(payload.email).lower():
            return api_response(_("Email does not match the Google account"), 401)
        data['is_verified'] = True

    if User.objects.filter(email__iexact=payload.email).exists():
        return api_response(_("An account with this email already exists"), 409)

    location = Point(data.pop("lon"), data.pop("lat"))
    data['location'] = location
    data['role'] = role
    date_of_birth = data.pop("dob")
    data["date_of_birth"] = date_of_birth
    services = data.pop("services")
    # print(data, services)
    user = User(**data)
    if payload.apple_user_id:
        user.signup_through = "apple"
    else:
        user.signup_through = "google"
    user.two_factor_hash = pyotp.random_base32()
    user.save()
    if user.role == User.CLIENT:
        ClientProfile.objects.create(user=user)
    elif user.role == User.CAREGIVER:
        office_profile = OfficeProfile.objects.create(user=user)
        if services:
            for ser in services:
                service = Service.objects.filter(id=ser).first()
                office_profile.services.add(service)
            office_profile.save()
    apple_info = AppleInfo.objects.filter(apple_user_id=user.apple_user_id).first()
    if apple_info:
        apple_info.delete()
    
    token = get_tokens_for_user(user)
    return token


@router.post("/token-refresh")
@handle_errors
def token_refresh(request, payload:RefreshSchema=None):
    """Refreshes the tokens."""
    if not payload:
        refresh_token = get_refresh_cookie(request)
    else:
        refresh_token = payload.refresh_token    
        
    if not refresh_token:
        return api_response(_("Not Given refresh token"), 400)    
    try:
        refresh_token = RefreshToken(refresh_token)
    except Exception as e:
        print('custom message pass',e)
        return api_response(_("TOKEN_INVALID"), 403)
    user_id = refresh_token.payload.get("user_id")
    user = User.objects.filter(id=user_id).first()

    if not user:
        return api_response(_("No User Found With This Refresh Token"), 404)

    # print("token refresh endpoint",user)
    access_token = AccessToken.for_user(user)

    if user.role == 1 or user.role == 2 or user.role == 3:
        response = JsonResponse(
            {
                "message": _("Access Token Refresh successfully"),
            }
        )
        response.set_cookie(
            key="access_token",
            value=str(access_token),
            httponly=True,
            secure=True,  # Set to True in production
            samesite="None",
            max_age=30 * 24 * 60 * 60,  # 30 days
        )
        # Set refresh token cookie
        response.set_cookie(
            key="refresh_token",
            value=str(refresh_token),
            httponly=True,
            secure=True,
            samesite="None",
            max_age=60 * 24 * 60 * 60,  # 60 days
        )
        return response
    return api_response(
        _("Access Token Refresh successfully"),
        data={
            "access_token": str(access_token),
            "refresh_token": str(refresh_token),
        },
    )

@router.post("/forget-password")
@handle_errors
def forget_password(request, payload: ForgetSchema):
    """
    forget password endpoint.
    verify the user then send otp to email
    """
    user = get_user_by_email(payload.email, json=True)

    if not user:
        return api_response(_("User not found"), 404)

    email = user["email"]

    otp = generate_otp()

    session = assign_otp_to_user(user=user, otp=otp)

    html = generate_otp_html(otp)

    send_email(
        subject="Reset Password",
        message=html,
        from_email=None,
        recipient_list=[email],
    )

    return api_response(
        _("Email sent successfully"), data={"session": session["session"]}
    )


@router.post("/verify-otp")
@handle_errors
@transaction.atomic
def verify_otp(request, payload:VerifyUserSchema):
    """
    verify otp endpoint.
    verify the otp and reset the password
    """
    # get the session
    otp_session = get_session(payload.session)

    if not otp_session:
        return api_response(_("OTP expired"), status=404)

    # Check if test OTP or actual OTP matches
    #is_test_otp = payload.otp in [111111, "111111"]
    if throttle.is_locked("otp", payload.session):
        return api_response(_("Too many attempts. Please try again in 15 minutes."), 429)
    is_valid_otp = payload.otp == otp_session["otp"]
    
    if not is_valid_otp:
        throttle.register_failure("otp", payload.session)
        return api_response(_("Invalid OTP"), status=400)

    # otp time validate 5 mins
    if timezone.now() > otp_session["expired_at"]:
        return api_response(message=_("OTP expired"), status=400)
    
    otp_obj = OTP.objects.filter(session=payload.session).first()
    otp_obj.otp_verified = True
    otp_obj.save()

    return api_response(
        message=_("OTP verified successfully"), 
        data={"session": payload.session}
    )


@router.post("/resetpassword")
@handle_errors
def reset_password_mobile(request, payload:ResetSchema):
    """
    reset password endpoint.
    verify the otp and reset the password
    """

    # get the session
    otp_session = get_session(payload.session)

    if not otp_session:
        return api_response(_("OTP expired"), status=404)

    otp_obj = OTP.objects.filter(session=payload.session).first()
    if not otp_obj.otp_verified:
        return api_response(_("Kindly Verify with OTP first"), status=400)

    if payload.new_password != payload.confirm_password:
        return api_response(_("Both new password and confirm password should be same"), 400)

    # update the password
    update_password(user_id=otp_session["user"]["id"], password=payload.new_password)
    remove_otp(otp_session["session"])

    return api_response(
        message=_("Password updated successfully"), data={}
    )


@router.post("/reset-password")
@handle_errors
def reset_password(request, payload:ResetWebSchema):
    """
    reset password endpoint.
    verify the otp and reset the password
    """

    # get the session
    otp_session = get_session(payload.session)

    if not otp_session:
        return api_response(_("OTP expired"), status=404)
    
    # verify the otp

    if throttle.is_locked("otp", payload.session):
        return api_response(_("Too many attempts. Please try again in 15 minutes."), 429)
    if payload.otp != otp_session["otp"]:
        throttle.register_failure("otp", payload.session)
        return api_response(_("Invalid OTP"), status=400)

    # otp time validate 5 mins
    if timezone.now() > otp_session["expired_at"]:
        return api_response(message=_("OTP expired"), status=400)

    # update the password
    update_password(user_id=otp_session["user"]["id"], password=payload.password)
    remove_otp(otp_session["session"])
    

    return api_response(
        message=_("Password updated successfully"), data={}
    )


@router.post("/resend-otp")
@handle_errors
def resend_otp(request, payload:ResendSchema):
    """
    reset password endpoint.
    verify the otp and reset the password
    """

    # get the session
    otp_session = resend_otp_with_session(payload.session)

    if not otp_session:
        return api_response(_("Invalid email"), status=404)

    # send mail
    html = generate_otp_html(otp_session["otp"])
    
    send_email(
        subject="Reset Password",
        message=html,
        from_email=None,
        recipient_list=[otp_session["user"]["email"]],
    )

    return api_response(
        _("OTP Resend Successfully"),
        data={},
    )


# @require_role("office")
@router.post("/logout", auth=multi_auth)
@handle_errors
def logout_account(request, payload:LogoutSchema=None):
    """Logout Function For Web App like for Admin and Office"""
    from core.models import FCMToken
    
    user = User.objects.filter(id=request.auth.id).first()
    fcm_token = FCMToken.objects.filter(user=user)
    # logger.info(f"fcm token {fcm_token}")
    if fcm_token:
        # logger.info("enter mobile id section")
        fcm_token = fcm_token.filter(mobile_id=payload.mobile_id).last()
        # logger.info("mobile id is not coming")
        if fcm_token:
            # logger.info("fcm token found")
            fcm_token.delete()
            # logger.info("successfull delete fcm token")
    response = JsonResponse({"message": _("Logout Successfully")})
    if user.role == 1 or user.role == 2 or user.role == 3:
        auth_logout(request)
        # access_cookie, refresh_cookie = get_cookies(request)       
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")
    elif user.role == 4 or user.role == 5:
        if payload == None:
            return api_response(_("Send Refresh token for logout"), 400)
        refresh_token = RefreshToken(payload.refresh_token)
        refresh_token.blacklist()          
        auth_logout(request)
        
    return response




@router.get("/test")
def test(request):

    pass
