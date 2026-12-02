from django.http import JsonResponse
from core.models import User

# For cookies based authentication

from ninja_jwt.authentication import JWTAuth
from django.contrib.auth import get_user
from ninja_jwt.tokens import AccessToken
from django.http import HttpRequest
from functools import wraps
from ninja.errors import AuthenticationError

class CustomAuthenticationFailed(AuthenticationError):
    def __init__(self, detail="Unauthorized: Authentication credentials were not provided.", code=None):
        super().__init__(detail)


def require_role(roles):
    # Ensure `roles` is a list (or tuple)
    if not isinstance(roles, (list, tuple)):
        roles = [roles]  # Convert a single role into a list

    def decorator(func):
        @wraps(func)
        def wrapper(request, *args, **kwargs):
            user = request.auth
            if not user:
                return JsonResponse({"message": "Authentication required"}, status=400)

            # Extract the role from the roles list
            all_roles = User.ROLES
            dict_role = dict(all_roles)
            
            # Get the role keys (IDs) from the role names
            allowed_roles = [
                k for k, v in dict_role.items() if v.lower() in [role.lower() for role in roles]
            ]

            if not allowed_roles or user.role not in allowed_roles:
                return JsonResponse({"message": "You do not have permission to access"}, status=403)

            return func(request, *args, **kwargs)

        return wrapper

    return decorator


def custom_cookie_auth(request):
    """ This is simple auth function to get user by cookies """
    user = get_user(request)
    if user.is_authenticated:
        return user
    return None  # This causes 401


def cookie_auth(request: HttpRequest):
    access_token = request.COOKIES.get("access_token")
    if not access_token:
        raise CustomAuthenticationFailed()
    try:
        token_detail = AccessToken(access_token)
        user_id = token_detail.payload.get("user_id")
        if user_id:
            user = User.objects.filter(id=user_id).first()
            if user:
                return user
        raise CustomAuthenticationFailed()
    except Exception:
        raise CustomAuthenticationFailed()


def multi_auth(request):
    try:
        user = cookie_auth(request)
        if user:
            return user
    except CustomAuthenticationFailed:
        pass  # Try JWT next

    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header.split("Bearer ")[1]
        user = JWTAuth().authenticate(request, token)
        if user:
            return user
    raise CustomAuthenticationFailed()


def get_refresh_cookie(request: HttpRequest):
    """ get refresh cookie for get access cookie """
    refresh_token = request.COOKIES.get("refresh_token")
    return refresh_token


def get_cookies(request: HttpRequest):
    """ To get both access cookie and refresh cookie """
    access_token = request.COOKIES.get("access_token")
    refresh_token = request.COOKIES.get("refresh_token")
    return access_token, refresh_token


def decode_jwt_token(access_token:str):
    try:
        token_detail = AccessToken(access_token)
        user_id = token_detail.payload.get("user_id")
        if user_id:
            user = User.objects.filter(id=user_id).first()
            if user:
                return user.id
        raise CustomAuthenticationFailed()
    except Exception:
        raise CustomAuthenticationFailed()

def superadmin_auth(request):
    """Authenticate (cookie or Bearer JWT) and require a platform super admin."""
    user = multi_auth(request)
    if user and (getattr(user, "is_superuser", False) or getattr(user, "role", None) == User.SUPERADMIN):
        return user
    raise CustomAuthenticationFailed("You do not have permission to access")
