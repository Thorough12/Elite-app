from django.shortcuts import render
from .models import User, FCMToken, TermsAndConditions, PrivacyPolicy, Support
from core.utils import api_response, send_email, VError
from ninja import Router, File, Query
from pydantic import ValidationError
from core.errors import handle_errors
from core.authorize import multi_auth, require_role
import logging
from ninja.files import UploadedFile
import os
from PIL import Image
from datetime import datetime
from django.core.files.storage import default_storage
from pydantic import ValidationError
import uuid
from django.utils.translation import gettext as _
from django.db import transaction
from core.schema import FCMTokenSchema, MessageSchema, SupportSchema
from agency.models import Notification
from django.core.paginator import Paginator, EmptyPage
from django.utils import timezone
from core.filter_schema import NotificationFilterSchema
from agency.utils import get_user

router = Router()

logger = logging.getLogger(__name__)

def index(request):
    """For Rendering in home screen url"""
    logger.info("Add Welcome Page")
    return render(request, "index.html")


@router.get("/privacy-policy")
@handle_errors
def privacy_policy(request):
    privacy_policy = PrivacyPolicy.objects.all().first()
    return api_response(_("Privacy Policy fetched"), data=privacy_policy.to_json() if privacy_policy else {})



@router.get("/terms-condition")
@handle_errors
def term_conditions(request):
    terms_condition = TermsAndConditions.objects.all().first()
    return api_response(_("Term & Conditions fetched"), data=terms_condition.to_json() if terms_condition else {})



@handle_errors
def privacy_policy_live(request):
    privacy_policy = PrivacyPolicy.objects.all().first()
    return render(request, "privacy-policy.html", {"privacy_policy":privacy_policy})



@handle_errors
def term_conditions_live(request):
    terms_condition = TermsAndConditions.objects.all().first()
    return render(request, "term-conditions.html", {"terms_condition":terms_condition})


@handle_errors
def support(request):

    if request.method == "POST":
        post_data = request.POST
        subject = post_data.get("subject")
        description = post_data.get("description")
        support = Support.objects.create(subject=subject, description=description)

    return render(request, "support.html")


@router.post("/support", auth=multi_auth)
@handle_errors
def support_mobile(request, payload:SupportSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)

    support = Support.objects.create(subject=payload.subject, description=payload.description, user=user)
    return api_response("Added")


@router.post("/upload-file", auth=multi_auth)
def upload_file(request, file:UploadedFile = File()):

    # Check file size (max 5MB)
    if file.size > 5 * 1024 * 1024:
        return api_response(_("File Size should not be more that 5MB"), 400)

    # Check file type (PNG, JPEG, GIF)
    ext = os.path.splitext(file.name)[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".gif", ".pdf", ".docx", ".doc"]:
        return api_response(_("File type should be PNG, JPG, JPEG or GIF or pdf or docx or doc"), 400)
    
    try:
        # Validate image file
        # img = Image.open(file)
        # img.verify()

        # Generate unique filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"images/{str(uuid.uuid4())}/{timestamp}{ext}"

        # Save the new profile picture to S3
        default_storage.save(filename, file)
        url = default_storage.url(filename)

        image_url = url.split("?")[0]


    except (ValidationError, Image.UnidentifiedImageError) as e:
        logger.error(f"Error in image upload: {e}")
        return api_response(_("Error occurs in image opening or in s3 bucket"), 400)

    
    return api_response(message=_("File Upload Successfully"), data={"image_url":image_url})


@router.post("/upload-training-video", auth=multi_auth)
def upload_video_file(request, file:UploadedFile = File()):

    # Check file size (max 100MB)
    if file.size > 100 * 1024 * 1024:
        return api_response(_("File Size should not be more that 100MB"), 400)


    # Check file type (PNG, JPEG, GIF)
    ext = os.path.splitext(file.name)[1].lower()
    if ext not in [".mp4",".mov",".avi",".wmv",".flv",".mkv",".webm",".mpeg",".mpg",".3gp",".m4v",]:
        return api_response(_("File type should be mp4 or mov or avi or wmv or flv or mkv webm or mpeg or mpg or 3gp or m4v"), 400)
    
    try:

        # Generate unique filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"videos/{str(uuid.uuid4())}/{timestamp}{ext}"

        # Save the new profile picture to S3
        default_storage.save(filename, file)
        url = default_storage.url(filename)

        image_url = url.split("?")[0]


    except (ValidationError) as e:
        logger.error(f"Error in file upload: {e}")
        return api_response(_("Error occurs in File opening or in s3 bucket"), 400)

    
    return api_response(message=_("File Upload Successfully"), data={"video_url":image_url})


@router.post("/upload-audio-recording", auth=multi_auth)
def upload_audio_file(request, file: UploadedFile = File()):
    # Check file size (max 20MB for audio)
    if file.size > 20 * 1024 * 1024:
        return api_response(_("File Size should not be more than 20MB"), 400)

    # Allowed audio file extensions
    ext = os.path.splitext(file.name)[1].lower()
    allowed_audio_extensions = [".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".webm", ".amr", ".mp4"]

    if ext not in allowed_audio_extensions:
        return api_response(
            _("File type should be one of: mp3, wav, m4a, aac, ogg, flac, webm, amr, mp4"), 400
        )

    try:
        # Generate unique filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"audio/{str(uuid.uuid4())}/{timestamp}{ext}"

        # Save the audio file to S3
        default_storage.save(filename, file)
        url = default_storage.url(filename)
        audio_url = url.split("?")[0]

    except ValidationError as e:
        logger.error(f"Error in file upload: {e}")
        return api_response(_("Error occurs in file opening or in S3 bucket"), 400)

    return api_response(
        message=_("Audio uploaded successfully"),
        data={"audio_url": audio_url}
    )



@router.post("/fcm-token", auth=multi_auth)
@handle_errors
@transaction.atomic
def fcm_token(request, payload:FCMTokenSchema):
    user = User.objects.filter(id=request.auth.id).first()
    if not user:
        return api_response(_("User not Found"), 404)
    
    if not FCMToken.objects.filter(
        user=user,
        mobile_id=payload.mobile_id
    ):
        # logger.info("Enter to create fcm token")
        fcm_token_per_user = FCMToken.objects.create(user=user, token=payload.token, mobile_id=payload.mobile_id)
        # logger.info("Exit from create fcm token")
    else:
        # logger.info("Enter to update fcm token")
        fcm_token_per_user = FCMToken.objects.filter(user=user, mobile_id=payload.mobile_id).last()
        fcm_token_per_user.token = payload.token
        fcm_token_per_user.mobile_id = payload.mobile_id
        fcm_token_per_user.save() 
        # logger.info("Exit from update fcm token")

    return api_response(
        message=_("FCM Token Saved Successfully"),
        data=fcm_token_per_user.to_json()
    )


@router.get("/notification", auth=multi_auth)
@handle_errors
def get_notification(request, page:int=1, page_size:int=10):
    notifications = Notification.objects.filter(user=request.auth).order_by("-created_at")
    paginator = Paginator(notifications, page_size)
    try:
        notification_with_pagination = paginator.page(page)
    except EmptyPage:
        notification_with_pagination = []
    notification_data = [notification.to_json() for notification in notification_with_pagination]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Notification Fetched"), data={
        "notifications":notification_data,
        "pagination":pagination
    })


@router.get("/get-notification-web", auth=multi_auth)
@handle_errors
def notification(request, filters:NotificationFilterSchema=Query()):
    notifications = Notification.objects.filter(user=request.auth).order_by("-created_at")
    filter_notification = filters.filter(notifications)
    
    notification_data = [notification.to_json() for notification in filter_notification]

    return api_response(_("Notification Fetched"), data={
        "notifications":notification_data,
    })
    

@router.patch("/notification/{notification_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def read_notification(request, notification_id):
    user_obj = User.objects.filter(id=request.auth.id).first()
    notification = Notification.objects.filter(id=notification_id).last()
    if not notification or user_obj != notification.user:
        return api_response(message=_("No Notification Found"), status=404)
    notification.is_read = True
    notification.save()
    return api_response(message=_("Notification read successfully"), data=notification.to_json())


@router.patch("/read-all-notification", auth=multi_auth)
@handle_errors
@transaction.atomic
def read_all_notification(request):
    user = User.objects.filter(id=request.auth.id).first()
    notifications = Notification.objects.filter(user=user)
    if not notifications:
        return api_response(message=_("No Notification Found"), status=404)
    notifications.update(is_read=True, updated_at=timezone.now())
    return api_response(message=_("Notification read successfully"))  



@router.post("/send-message", auth=multi_auth)
@handle_errors
def send_message(request, payload:MessageSchema):
    members = payload.member
    title = "Message"
    body = payload.message
    from .utils import send_message_notification
    import threading
    # logger.info("coming for notification")
    manual_thread = threading.Thread(target=send_message_notification, args=(members, title, body))
    manual_thread.start()
    return None 


@router.get("/test-api", auth=multi_auth)
def test_api(request):
    # from firebase_admin import messaging
    # fcm_token = "eutc69YdS6KEwR_Zczlvkp:APA91bGzAoo2PfTSlJQRpjMJE0m9FGTUPHkEbQCTBPpYvkvYx7Bih7qvKQPHiWR0NYk-nz3EL0lRabiJFBRjuM2bP38i3wljADCC0dtX2J3mhnbMs-Lel8w"

    # message = messaging.Message(
    #     notification=messaging.Notification(
    #         title="title",
    #         body="body"
    #     ),
    #     token=fcm_token
    # )

    # response = messaging.send(message)
    # print(response)
    return api_response(message=_("Testing successfully done"))