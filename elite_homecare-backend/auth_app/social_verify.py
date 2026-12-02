"""
Server-side verification of Google and Apple sign-in tokens.

The mobile app sends the identity token it receives from Google / Apple.
We must verify that token's signature, issuer and audience before trusting
any identity (email / Apple user id) that comes with the request. Never
trust an email address sent by the client on its own.

Allowed audiences are configurable through environment variables:
  GOOGLE_OAUTH_CLIENT_IDS  comma separated Google OAuth client IDs
  APPLE_BUNDLE_IDS         comma separated Apple bundle / service IDs
"""
import logging
import os

import jwt
from jwt import PyJWKClient

logger = logging.getLogger(__name__)

# Public OAuth client IDs used by the mobile app (not secrets). Override with env vars.
_DEFAULT_GOOGLE_CLIENT_IDS = (
    "141129894644-5qfglpmc2g098mbv6kagrha0poeh8s3m.apps.googleusercontent.com,"
    "740810938609-vkpo92958s1r6r7atg1n0r4kgrdjt55m.apps.googleusercontent.com"
)
_DEFAULT_APPLE_BUNDLE_IDS = "com.eliteservice.app"

APPLE_ISSUER = "https://appleid.apple.com"
APPLE_JWKS_URL = "https://appleid.apple.com/auth/keys"

_apple_jwk_client = None


class SocialTokenError(Exception):
    """Raised when a social identity token cannot be verified."""


def _csv_env(name, default):
    raw = os.getenv(name) or default
    return [v.strip() for v in raw.split(",") if v.strip()]


def google_client_ids():
    return _csv_env("GOOGLE_OAUTH_CLIENT_IDS", _DEFAULT_GOOGLE_CLIENT_IDS)


def apple_bundle_ids():
    return _csv_env("APPLE_BUNDLE_IDS", _DEFAULT_APPLE_BUNDLE_IDS)


def verify_google_token(token: str) -> dict:
    """Verify a Google ID token and return {"email", "sub"}."""
    if not token:
        raise SocialTokenError("Missing Google token")
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    try:
        claims = id_token.verify_oauth2_token(
            token, google_requests.Request(), audience=google_client_ids()
        )
    except Exception as exc:  # invalid signature, expired, wrong audience...
        logger.warning("Google token verification failed: %s", exc)
        raise SocialTokenError("Invalid Google token") from exc

    if claims.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
        raise SocialTokenError("Invalid Google token issuer")
    if not claims.get("email") or not claims.get("email_verified"):
        raise SocialTokenError("Google account email is not verified")
    return {"email": claims["email"].lower(), "sub": claims.get("sub")}


def verify_apple_token(token: str) -> dict:
    """Verify an Apple identity token and return {"email", "sub"} (email may be None)."""
    global _apple_jwk_client
    if not token:
        raise SocialTokenError("Missing Apple token")
    try:
        if _apple_jwk_client is None:
            _apple_jwk_client = PyJWKClient(APPLE_JWKS_URL)
        signing_key = _apple_jwk_client.get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=apple_bundle_ids(),
            issuer=APPLE_ISSUER,
        )
    except Exception as exc:
        logger.warning("Apple token verification failed: %s", exc)
        raise SocialTokenError("Invalid Apple token") from exc

    email = claims.get("email")
    return {"email": email.lower() if email else None, "sub": claims.get("sub")}


def verify_social_token(provider: str, token: str) -> dict:
    provider = (provider or "").lower()
    if provider == "google":
        return verify_google_token(token)
    if provider == "apple":
        return verify_apple_token(token)
    raise SocialTokenError("Unsupported provider")
