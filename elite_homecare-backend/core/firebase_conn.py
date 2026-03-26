import firebase_admin
from firebase_admin import credentials, messaging, initialize_app, auth
import os
from config.env import BASE_DIR
import logging

logger = logging.getLogger(__name__)

FIREBASE_CREDENTIAL_PATH = os.path.join(BASE_DIR, 'firebase_config.json')

if not firebase_admin._apps:
    try:
        cred = credentials.Certificate(FIREBASE_CREDENTIAL_PATH)
        initialize_app(cred)
        logger.info("Firebase service initialized successfully")
    except Exception as e:
        logger.error(f"Firebase initialization error: {str(e)}")


def verify_id_token(id_token):
    try:
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    except Exception as e:
        return None