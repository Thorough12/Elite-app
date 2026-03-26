import os
from config.env import BASE_DIR


# Ensure the logs directory exists
LOG_DIR = os.path.join(BASE_DIR, "logs")
os.makedirs(LOG_DIR, exist_ok=True) 

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "simple": {
            "format": "%(asctime)s - %(levelname)s - %(name)s - %(message)s",
            "datefmt": "%d-%m-%Y %H:%M:%S",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "simple",  # <-- Add formatter here
        },
        "file": {
            "class": "logging.FileHandler",
            "filename": os.path.join(LOG_DIR, "django.log"),  # <-- Log file location
            "formatter": "simple",
        },
    },
    "loggers": {
        "auth_app": {  # <--- Your custom app logger
            "handlers": ["file", "console"],
            "level": "DEBUG",
            "propagate": False,
        },
        "core": {  
            "handlers": ["file", "console"],
            "level": "DEBUG",
            "propagate": False,
        },
        "profile_app": {  
            "handlers": ["file", "console"],
            "level": "DEBUG",
            "propagate": False,
        },
        "agency": {  
            "handlers": ["file", "console"],
            "level": "DEBUG",
            "propagate": False,
        },
        "cronjobs": {  
            "handlers": ["file", "console"],
            "level": "DEBUG",
            "propagate": False,
        },
         
    },
}
