from config.env import BASE_DIR, env
from datetime import timedelta

SECRET_KEY = env("SECRET_KEY")

NINJA_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(days=30),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=60),
    # "ACCESS_TOKEN_LIFETIME": timedelta(minutes=2),
    # "REFRESH_TOKEN_LIFETIME": timedelta(minutes=10),
    "ROTATE_REFRESH_TOKENS": False,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": False,
    "ALGORITHM": "HS256",
    "SIGNING_KEY": SECRET_KEY,
    "VERIFYING_KEY": None,
    "AUDIENCE": None,
    "ISSUER": None,
    "JWK_URL": None,
    "LEEWAY": 0,
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "USER_AUTHENTICATION_RULE": "ninja_jwt.authentication.default_user_authentication_rule",
    "AUTH_TOKEN_CLASSES": ("ninja_jwt.tokens.AccessToken",),
    "TOKEN_TYPE_CLAIM": "token_type",
    "TOKEN_USER_CLASS": "ninja_jwt.models.TokenUser",
    "JTI_CLAIM": "jti",
}

# Use secure cookies in production (set to True if using HTTPS)
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# This prevents JavaScript from accessing the cookie
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True

# Define SameSite setting for cookies
SESSION_COOKIE_SAMESITE = 'Strict'  # Or 'Strict' depending on your requirements
CSRF_COOKIE_SAMESITE = 'Strict'  # Or 'Strict'

