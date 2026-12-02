# import os
# from dotenv import load_dotenv
# from config.env import BASE_DIR, env
# from django.utils.translation import gettext_lazy as _
# from django.contrib.messages import constants as messages


# # Load environment variables from .env file
# load_dotenv()

# # Read environment variables
# env.read_env(os.path.join(BASE_DIR, ".env"))

# """ Secret Key """
# SECRET_KEY = env("SECRET_KEY")

# """ Debug Mode """
# DEBUG = env.bool("DJANGO_DEBUG", default=True)

# """ Allowed Hosts """
# ALLOWED_HOSTS = ["*"]

# # Installed Apps
# UNFOLD_APPS = [
#     "unfold",
#     "unfold.contrib.filters",
#     "unfold.contrib.forms",
#     "unfold.contrib.inlines",
#     "unfold.contrib.import_export",
#     "unfold.contrib.guardian",
#     "unfold.contrib.simple_history",
# ]

# DEFAULT_APPS = [
#     "django.contrib.admin",
#     "django.contrib.auth",
#     "django.contrib.contenttypes",
#     "django.contrib.sessions",
#     "django.contrib.messages",
#     "django.contrib.staticfiles",
#     "django.contrib.humanize",
#     "django.contrib.gis"
# ]

# THIRD_PARTY_APPS = [
#     "import_export",
#     "guardian",
#     "simple_history",
#     "djmoney",
#     # "debug_toolbar",
#     "easyaudit",
#     "django_browser_reload",
#     "phonenumber_field",
#     "django_countries",
#     "storages",
#     "django_ckeditor_5",
#     "ninja",
#     "ninja_jwt",
#     'corsheaders',
#     'ninja_jwt.token_blacklist',
#     'django_crontab',
# ]

# PROJECT_APPS = ["core", "auth_app", "profile_app", "agency"]

# INSTALLED_APPS = UNFOLD_APPS + DEFAULT_APPS + PROJECT_APPS + THIRD_PARTY_APPS

# # Middleware configuration
# MIDDLEWARE = [
#     "corsheaders.middleware.CorsMiddleware",  # Add this line to the top
#     "django.middleware.security.SecurityMiddleware",
#     "django.contrib.sessions.middleware.SessionMiddleware",
#     "django.middleware.common.CommonMiddleware",
#     # "debug_toolbar.middleware.DebugToolbarMiddleware",
#     "django.middleware.csrf.CsrfViewMiddleware",
#     "django.contrib.auth.middleware.AuthenticationMiddleware",
#     "django.contrib.messages.middleware.MessageMiddleware",
#     "django.middleware.clickjacking.XFrameOptionsMiddleware",
#     "simple_history.middleware.HistoryRequestMiddleware",
#     "django.middleware.locale.LocaleMiddleware",
#     "easyaudit.middleware.easyaudit.EasyAuditMiddleware",
#     # "django_browser_reload.middleware.BrowserReloadMiddleware",
#     "config.settings.middleware.UserLanguageMiddleware",
# ]

# ROOT_URLCONF = "config.urls"

# # Template configuration
# TEMPLATES = [
#     {
#         "BACKEND": "django.template.backends.django.DjangoTemplates",
#         "DIRS": [BASE_DIR / "templates"],
#         "APP_DIRS": True,
#         "OPTIONS": {
#             "context_processors": [
#                 "django.template.context_processors.debug",
#                 "django.template.context_processors.request",
#                 "django.contrib.auth.context_processors.auth",
#                 "django.contrib.messages.context_processors.messages",
#             ],
#         },
#     },
# ]

# WSGI_APPLICATION = "config.wsgi.application"

# # Add these settings anywhere in the file.
# CORS_ALLOW_CREDENTIALS = True
# CORS_ALLOW_ALL_ORIGINS = True
# # CORS_ALLOWED_ORIGINS = ["http://localhost:5173", "https://localhost:5173"] 



# # Replace the DATABASES section of your settings.py with this
# DATABASES = {
#     "default": {
#         'ENGINE': 'django.contrib.gis.db.backends.postgis',
#         "NAME": env("PGDATABASE"),
#         "USER": env("PGUSER"),
#         "PASSWORD": env("PGPASSWORD"),
#         "HOST": env("PGHOST"),
#         "PORT": env("PGPORT"),
#         "OPTIONS": {
#             "sslmode": "require",
#         },
#         "DISABLE_SERVER_SIDE_CURSORS": True,
#     }
# }


# # Password validation
# AUTH_PASSWORD_VALIDATORS = [
#     {
#         "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
#     },
#     {
#         "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
#     },
#     {
#         "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
#     },
#     {
#         "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
#     },
# ]

# # Authentication backends
# AUTHENTICATION_BACKENDS = (
#     "django.contrib.auth.backends.ModelBackend",
#     "guardian.backends.ObjectPermissionBackend",
# )

# # Internationalization settings
# USE_I18N = True
# USE_TZ = True

# LANGUAGE_CODE = 'en'

# LANGUAGES = [
#     ('en', _('English')),
#     ('de', _('German')),
# ]

# LOCALE_PATHS = [
#     BASE_DIR / "locale",   # where your project translations live
# ]

# # Static files settings
# STATIC_URL = "static/"
# STATICFILES_DIRS = [os.path.join(BASE_DIR, "static")]

# # Media files settings
# MEDIA_URL = "/media/"

# MEDIA_ROOT = os.path.join(BASE_DIR, "media")

# # Default primary key field type
# DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# # Custom user model
# AUTH_USER_MODEL = "core.User"

# # Messages tags
# MESSAGE_TAGS = {
#     messages.INFO: "success",
#     messages.ERROR: "error",
#     messages.WARNING: "warning",
# }


# CELERY_BROKER_URL = 'redis://127.0.0.1:6379/0'

# LOGIN_REDIRECT_URL = "/admin/"
# LOGOUT_REDIRECT_URL = "/admin/login/"



# # Email settings
# from config.settings.email import *

# # UNFOLD settings
# from config.settings.unfold import *

# # Debug toolbar settings
# from config.settings.debug_toolbar import *

# # Easy Audit settings
# from config.settings.audit import *

# # Storages S3 Config
# from config.settings.file_upload import *

# # CKEditor 5 settings
# from config.settings.editor import *

# # Ninja JWT for token details
# from config.settings.ninja_jwt import *

# # Logger Integration
# from config.settings.logger import LOGGING

# # For Cron jobs
# from config.settings.cronjobs import *




import os
from dotenv import load_dotenv
from config.env import BASE_DIR, env
from django.utils.translation import gettext_lazy as _
from django.contrib.messages import constants as messages


# Load environment variables from .env file
load_dotenv()

# Read environment variables
env.read_env(os.path.join(BASE_DIR, ".env"))

""" Secret Key """
SECRET_KEY = env("SECRET_KEY")

""" Debug Mode """
DEBUG = env.bool("DJANGO_DEBUG", default=True)

""" Allowed Hosts """
ALLOWED_HOSTS = ["*"]

# Installed Apps
UNFOLD_APPS = [
    "unfold",
    "unfold.contrib.filters",
    "unfold.contrib.forms",
    "unfold.contrib.inlines",
    "unfold.contrib.import_export",
    "unfold.contrib.guardian",
    "unfold.contrib.simple_history",
]

DEFAULT_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.humanize",
    "django.contrib.gis"
]

THIRD_PARTY_APPS = [
    "import_export",
    "guardian",
    "simple_history",
    "djmoney",
    # "debug_toolbar",
    "easyaudit",
    "django_browser_reload",
    "phonenumber_field",
    "django_countries",
    "storages",
    "django_ckeditor_5",
    "ninja",
    "ninja_jwt",
    'corsheaders',
    'ninja_jwt.token_blacklist',
    'django_crontab',
]

PROJECT_APPS = ["core", "auth_app", "profile_app", "agency"]

INSTALLED_APPS = UNFOLD_APPS + DEFAULT_APPS + PROJECT_APPS + THIRD_PARTY_APPS

# Middleware configuration
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",  # Add this line to the top
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    # "debug_toolbar.middleware.DebugToolbarMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "simple_history.middleware.HistoryRequestMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "easyaudit.middleware.easyaudit.EasyAuditMiddleware",
    # "django_browser_reload.middleware.BrowserReloadMiddleware",
    "config.settings.middleware.UserLanguageMiddleware",
]

ROOT_URLCONF = "config.urls"

# Template configuration
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# CORS: the web app authenticates with cookies, so allowing *every* origin with credentials
# lets any website make logged-in requests on a user's behalf. Set
# DJANGO_CORS_ALLOWED_ORIGINS (comma separated, e.g. https://app.eliteinhome.com) in production.
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOWED_ORIGINS = env.list("DJANGO_CORS_ALLOWED_ORIGINS", default=[])
CORS_ALLOW_ALL_ORIGINS = not CORS_ALLOWED_ORIGINS  # fallback only until the env var is set



# Replace the DATABASES section of your settings.py with this
DATABASES = {
    "default": {
        'ENGINE': 'django.contrib.gis.db.backends.postgis',
        "NAME": env("PGDATABASE"),
        "USER": env("PGUSER"),
        "PASSWORD": env("PGPASSWORD"),
        "HOST": env("PGHOST"),
        "PORT": env("PGPORT"),
        "OPTIONS": {
            "sslmode": "require",
        },
        "DISABLE_SERVER_SIDE_CURSORS": True,
    }
}


# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

# Authentication backends
AUTHENTICATION_BACKENDS = (
    "django.contrib.auth.backends.ModelBackend",
    "guardian.backends.ObjectPermissionBackend",
)

# Internationalization settings
USE_I18N = True
USE_TZ = True
TIME_ZONE = 'UTC'

LANGUAGE_CODE = 'en'

LANGUAGES = [
    ('en', _('English')),
    ('de', _('German')),
]

LOCALE_PATHS = [
    BASE_DIR / "locale",   # where your project translations live
]

# Static files settings
STATIC_URL = "static/"
STATICFILES_DIRS = [os.path.join(BASE_DIR, "static")]

# Media files settings
MEDIA_URL = "/media/"

MEDIA_ROOT = os.path.join(BASE_DIR, "media")

# Default primary key field type
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Custom user model
AUTH_USER_MODEL = "core.User"

# Messages tags
MESSAGE_TAGS = {
    messages.INFO: "success",
    messages.ERROR: "error",
    messages.WARNING: "warning",
}


CELERY_BROKER_URL = 'redis://127.0.0.1:6379/0'

LOGIN_REDIRECT_URL = "/admin/"
LOGOUT_REDIRECT_URL = "/admin/login/"



# Email settings
from config.settings.email import *

# UNFOLD settings
from config.settings.unfold import *

# Debug toolbar settings
from config.settings.debug_toolbar import *

# Easy Audit settings
from config.settings.audit import *

# Storages S3 Config
from config.settings.file_upload import *

# CKEditor 5 settings
from config.settings.editor import *

# Ninja JWT for token details
from config.settings.ninja_jwt import *

# Logger Integration
from config.settings.logger import LOGGING

# For Cron jobs
from config.settings.cronjobs import *