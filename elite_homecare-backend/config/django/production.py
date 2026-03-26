from .base import *
from config.env import env
import os
from pathlib import Path


AWS_S3_CUSTOM_DOMAIN = os.getenv("AWS_S3_CUSTOM_DOMAIN")

BASE_DIR = Path(__file__).resolve().parent.parent


DEBUG = env.bool("DJANGO_DEBUG", default=False)

ALLOWED_HOSTS = env.list("ALLOWED_HOSTS", default=[])

STATIC_URL = "https://api.eliteinhome.com/static/"
MEDIA_URL  = "https://api.eliteinhome.com/media/"


STATIC_ROOT = BASE_DIR / "staticfiles"  
MEDIA_ROOT  = BASE_DIR / "media"  


CSRF_TRUSTED_ORIGINS = env.list("CSRF_TRUSTED_ORIGINS", default=[])
USE_X_FORWARDED_HOST = True
DEFAULT_DOMAIN = env.str("DEFAULT_DOMAIN", default="")
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
