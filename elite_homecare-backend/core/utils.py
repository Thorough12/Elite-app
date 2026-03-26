from django.http import JsonResponse
from core.models import FCMToken, User
import logging
from django.core.mail import send_mail


logger = logging.getLogger(__name__)

def api_response( message: str = "", status: int = 200, success:bool = True, data: dict = None):
    if status not in [200, 201, 202, 203, 204, 205, 206]:
        success = False
    response = {"sucess": success,"message": message}
    if data or isinstance(data, list):
        response["data"] = data
    else:
        response["data"] = {}
    return JsonResponse(response, status=status)

class VError(Exception):
    def __init__(self, message, errors=None, status_code=400):
        super().__init__(message)
        self.message = message
        self.errors = errors if errors else {"detail": [message]}
        self.status_code = status_code

    def to_dict(self):
        return {
            "success": False,
            "message": self.message.capitalize() if isinstance(self.message, str) else self.message,
            "errors": self.errors
        }



from core.models import ClientProfile, OfficeProfile

def validate_user_agency_access(user, schedule_agency):

    if user.role == User.CLIENT:
        profile = ClientProfile.objects.filter(user=user).first()
        if not profile or profile.is_conn_to_agency is False:
            return api_response("You are no longer part of this agency", status=409)

    elif user.role == User.CAREGIVER:
        profile = OfficeProfile.objects.filter(user=user).first()
        if not profile or not profile.agencies.filter(id=schedule_agency.id).exists():
            return api_response("You are no longer part of this agency", status=409)

    elif user.role in [User.NURSE, User.SCHEDULER]:
        profile = OfficeProfile.objects.filter(user=user).first()
        if not profile or profile.agency != schedule_agency:
            return api_response("You are no longer part of this agency", status=409)

    return None  # means valid




def make_msg_from_pydantic(error):
    errors = {}
    for err in error.errors():
        field = ".".join(str(loc) for loc in err["loc"])
        errors.setdefault(field, []).append(err["msg"])
    return errors


def api_response_with_error(error: VError):
    return JsonResponse(error.to_dict(), status=error.status_code)



def send_notification(title: str, body: str, user_id: str, schedule_id=None):
    logger.info("Enter into send notification")
    from firebase_admin import messaging
    user = User.objects.filter(id=user_id).first()
    fcm_token = FCMToken.objects.filter(user=user)
    if not fcm_token:
        return None
    responses = []
    for fcm in fcm_token:
        # logger.info(f"{fcm.token}")
        message = messaging.Message(
            notification=messaging.Notification(
                title=title,
                body=body
            ),
            token=fcm.token
        )

        try:
            response = messaging.send(message)
            logger.info("Exit from send notification")
            responses.append(response)
            continue
        except Exception as e:
            logger.error(f"Failed to send notification: {str(e)}")
            continue
    
    
def save_notification(user_id, title, description, notification_type="Info", schedule_id=None):
    from agency.models import Notification
    user = User.objects.filter(id=user_id).first()
    if not user:
        return None
    notification = Notification.objects.create(
        user=user,
        title=title,
        description=description,
        notification_type=notification_type,
        schedule_id=schedule_id
    )
    return notification


def send_email(subject, message, from_email, recipient_list, html_message = None):
    try:
        logger.info("start mail send")
        send_mail(
            subject=subject,
            message=message,
            from_email=from_email,
            html_message=html_message,
            recipient_list=recipient_list
        )
        logger.info("End Send mail")
    except Exception as e:
        print(e)
        return None
        
    
def send_message_notification(members, title, body):
    # logger.info("coming for notification(utils function)")
    from firebase_admin import messaging
    for user_id in members:
        fcm_token = FCMToken.objects.filter(user=user_id)
        if not fcm_token:
            continue
        for token in fcm_token:
            # logger.info(f"{token.token}")
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body
                ),
                token=token.token
            )

            try:
                response = messaging.send(message)
                # logger.info("Error Not coming")
                continue
            except Exception as e:
                logger.error(f"Failed to send FCM notification to {fcm_token}: {e}")
                continue
                # raise VError(f"Failed to send notification: {str(e)}", status_code=500)