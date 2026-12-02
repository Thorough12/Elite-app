"""Simple failed-attempt limiter for login / OTP / 2FA endpoints.

Uses Django's cache. Configure a shared cache (e.g. Redis via CACHES) in production so
the limit applies across all server processes.
"""
from django.core.cache import cache

MAX_ATTEMPTS = 5
WINDOW_SECONDS = 15 * 60


def _key(scope, ident):
    return f"auth-fail:{scope}:{str(ident).lower()}"


def is_locked(scope, ident):
    return cache.get(_key(scope, ident), 0) >= MAX_ATTEMPTS


def register_failure(scope, ident):
    key = _key(scope, ident)
    if cache.add(key, 1, WINDOW_SECONDS):
        return
    try:
        cache.incr(key)
    except ValueError:
        cache.set(key, 1, WINDOW_SECONDS)


def reset(scope, ident):
    cache.delete(_key(scope, ident))
