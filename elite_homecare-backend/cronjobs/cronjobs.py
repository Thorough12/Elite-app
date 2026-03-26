import logging
from agency.utils import get_day_name
from datetime import datetime, timedelta, timezone
from django.core.mail import send_mail
from agency.models import Payroll, Schedule, ScheduleDateTime, Attendance
from core.models import User, OfficeProfile, ClientProfile, AgencyProfile
from django.db.models import Q
from core.utils import send_notification, save_notification

logger = logging.getLogger(__name__)


def task_every_minute():
    # Log a message every time the task runs
    logger.info(f"Task running at {datetime.now()}")
    
    # For testing that cronjob is working or not
    # send_email(
    #     subject="Cron Test",
    #     message="cron testing done",
    #     from_email=None,
    #     recipient_list=["pradeep.barik@weavers-web.com"],
    # )
    # You can add more tasks here (e.g., cleanup, emails, etc.)


def schedule_reminder():
    schedule = Schedule.objects.filter(Q(schedule_status="Accept") | Q(schedule_status="Ongoing"))
    logger.info("Enter For Reminder(Cron JOb)")
    for sch in schedule:
        all_dates = sch.get_only_dates()
        if datetime.now(timezone.utc).date() in all_dates:
            member_user = sch.member.user.id if sch.member else None 
            caregiver_user = sch.caregiver.user.id if sch.caregiver else None
            if caregiver_user:
                # logger.info(f"Enter For Reminder caregiver {caregiver_user}")
                send_notification(title="Schedule Reminder", body="Today You have schedule Kindly check on application for further details.", user_id=caregiver_user)
                save_notification(title="Schedule Reminder", description="Today You have schedule Kindly check on application for further details.", user_id=caregiver_user, schedule_id=sch.id)
            if member_user:
                # logger.info(f"Enter For Reminder member {member_user}")
                send_notification(title="Appointment Reminder", body="Today You have Appointment Kindly check on application for further details.", user_id=member_user)
                save_notification(title="Appointment Reminder", description="Today You have Appointment Kindly check on application for further details.", user_id=member_user, schedule_id=sch.id)
    logger.info("Exit For Reminder(Cron JOb)")


        
    
    
