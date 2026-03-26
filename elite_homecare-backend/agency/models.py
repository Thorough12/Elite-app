from django.db import models
from core.models import CommonModel, User, OfficeProfile, ClientProfile, CarePlan, AgencyProfile

from django.contrib.gis.db import models as geomodels
import uuid
from django_ckeditor_5.fields import CKEditor5Field
from datetime import timedelta, datetime, time, timezone
from django.db.models import Sum, Count
from django.db.models.functions import Coalesce
from django.utils.timezone import now
# Create your models here.


class LocationMixin(models.Model):
    street_address = models.CharField(max_length=500, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    state = models.CharField(max_length=100, null=True, blank=True)
    zipcode = models.CharField(max_length=20, null=True, blank=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    location = geomodels.PointField(blank=True, null=True)
    
    class Meta:
        abstract = True



class Schedule(CommonModel, LocationMixin):
    ACCEPT = "Accept"
    REJECT = "Reject"
    RESCHEDULE = "Reschedule"
    PENDING = "Pending"
    ONGOING = "Ongoing"
    FINISHED = "Finished"
    MISSED = "Missed"
    OPENSHIFT = "OpenShift"
    EMERGENCY = "Emergency"

    SCHEDULE_STATUS = (
        (ACCEPT, "Accept"),
        (REJECT, "Reject"),
        (RESCHEDULE, "Reschedule"),
        (PENDING, "Pending"),
        (ONGOING, "Ongoing"),
        (FINISHED, "Finished"),
        (MISSED, "Missed"),
        (OPENSHIFT, "OpenShift"),
        (EMERGENCY, "Emergency"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, blank=True, null=True)
    caregiver = models.ForeignKey(OfficeProfile, on_delete=models.CASCADE, blank=True, null=True)
    member = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, blank=True, null=True)
    service_type = models.CharField(max_length=200, blank=True, null=True)
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    start_time = models.TimeField(blank=True, null=True)
    end_time = models.TimeField(blank=True, null=True)
    schedule_status = models.CharField(
        max_length=100, choices=SCHEDULE_STATUS, default=PENDING, blank=True, null=True
    )
    reason = models.TextField(blank=True, null=True)
    is_sametime = models.BooleanField(default=False, blank=True, null=True)
    special_note = models.TextField(blank=True, null=True)
    total_hours = models.FloatField(blank=True, null=True, default=0)
    is_emergency = models.BooleanField(blank=True, default=False)
    is_reschedule = models.BooleanField(blank=True, default=False)
    is_reschedule_approved = models.BooleanField(blank=True, default=False)

    class Meta:
        indexes = [
            models.Index(fields=['agency']),
            models.Index(fields=['caregiver']),
            models.Index(fields=['member']),
            models.Index(fields=['member', 'schedule_status']),
            models.Index(fields=['caregiver', 'schedule_status']),
        ]

    def to_json(self, page=None, page_size=None):
        schedule_days = getattr(self, "_cached_schedule_days", None)
        if schedule_days is None:
            schedule_days = self.get_monthly_schedule_dates()
            self._cached_schedule_days = schedule_days

        total = len(schedule_days)
        if page is not None and page_size is not None:
            start = (page - 1) * page_size
            end = start + page_size
            paginated_days = schedule_days[start:end]
        else:
            paginated_days = schedule_days

        only_dates = getattr(self, "_cached_only_dates", None)
        if only_dates is None:
            only_dates = [d["date"] for d in schedule_days]
            self._cached_only_dates = only_dates

        # Preload attendance records for all relevant dates in one query
        attendance_qs = Attendance.objects.filter(schedule=self, date__in=only_dates)
        attendance_by_date = {a.date: a for a in attendance_qs}

        last_checkin = next((a for a in attendance_qs if a.checkin), None)

        today = datetime.now().date()
        schedule_careplans = getattr(self, "_prefetched_careplans", 
        self.schedulecareplan_set.filter(date=today)
        )

        return {
            "id": self.id,
            "caregiver_id": self.caregiver_id,
            "caregiver_name": getattr(self.caregiver.user, "full_name", "") if self.caregiver else None,
            "caregiver_userid": getattr(self.caregiver.user, "id", "") if self.caregiver else None,
            "caregiver_photo": getattr(self.caregiver.user, "profile_picture_url", None) if self.caregiver else None,
            "caregiver_phone": getattr(self.caregiver.user, "phone", None) if self.caregiver else None,
            "caregiver_rate_per_hour": getattr(self.caregiver, "rate_per_hour", None),
            "caregiver_description": getattr(self.caregiver.user, "user_description", None) if self.caregiver else None,
            "caregiver_gender": getattr(self.caregiver.user, "gender", None) if self.caregiver else None,
            "client_id": self.member_id,
            "client_userid": getattr(self.member.user, "id", None),
            "client_name": getattr(self.member.user, "full_name", ""),
            "client_photo": getattr(self.member.user, "profile_picture_url", None),
            "client_phone": getattr(self.member.user, "phone", None),
            "client_description": getattr(self.member.user, "user_description", None),
            "client_gender": getattr(self.member.user, "gender", None),
            "client_dob": getattr(self.member.user, "date_of_birth", None),
            "residence_status": getattr(self.member, "residence_status", None),
            "special_note": self.special_note or None,
            "service_type": self.service_type,
            "start_date": self.start_date,
            "end_date": self.end_date,
            "address": self.street_address or getattr(self.member.user, "street_address", None),
            "state": self.state or getattr(self.member.user, "state", None),
            "city": self.city or getattr(self.member.user, "city", None),
            "zipcode": self.zipcode or getattr(self.member.user, "zipcode", None),
            "country": self.country or getattr(self.member.user, "country", None),
            "lat": self.location.y if self.location else getattr(self.member.user.location, "y", None),
            "lon": self.location.x if self.location else getattr(self.member.user.location, "x", None),
            "status": self.schedule_status,
            "schedule_days": paginated_days,
            "schedule_days_total": total,
            "page": page,
            "page_size": page_size,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "schedule_careplan": [cp.to_json() for cp in schedule_careplans],
            "notes": [n.to_json() for n in getattr(self, "_prefetched_notes", self.notes_set.all())],
            "is_schedule_today": now().date() in only_dates,
            "is_checkin": any(a.checkin and not a.checkout for a in attendance_qs),
            "checkin_id": last_checkin.id if last_checkin else None,
            "checkin": last_checkin.checkin if last_checkin else None,
        }

    def missing_count(self):
        """Count missing attendances without looping in Python."""
        only_dates = self.get_only_dates()
        existing_dates = Attendance.objects.filter(schedule=self, date__in=only_dates).values_list("date", flat=True)
        return len(set(only_dates) - set(existing_dates))

    def get_only_dates(self):
        schedule_days = getattr(self, "_cached_schedule_days", None)
        if schedule_days is None:
            schedule_days = self.get_monthly_schedule_dates()
            self._cached_schedule_days = schedule_days
        return [d["date"] for d in schedule_days]

    def get_monthly_schedule_dates(self):
        """Returns all scheduled days between start_date and end_date."""
        if not self.start_date or not self.end_date:
            return []
        day_time_map = {sdt.schedule_day.lower(): sdt for sdt in getattr(self, "_prefetched_schedule_times", self.schedule.all())}
        result = []
        current_date = self.start_date
        while current_date <= self.end_date:
            day_name = current_date.strftime("%A").lower()
            sdt = day_time_map.get(day_name)
            if sdt:
                result.append({
                    "date": current_date,
                    "day": day_name.capitalize(),
                    "start_time": sdt.start_time,
                    "end_time": sdt.end_time,
                })
            current_date += timedelta(days=1)
        return result

    def save(self, *args, **kwargs):
        """Precompute total hours before saving."""
        total_hour = 0
        for day in self.get_monthly_schedule_dates():
            if day["start_time"] and day["end_time"]:
                dt_start = datetime.combine(day["date"], day["start_time"])
                dt_end = datetime.combine(day["date"], day["end_time"])
                total_hour += (dt_end - dt_start).total_seconds() / 3600
        self.total_hours = round(total_hour, 2)
        super().save(*args, **kwargs)


class ScheduleDateTime(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE, blank=True, null=True, related_name="schedule")
    schedule_date = models.DateField(blank=True, null=True)
    schedule_day = models.CharField(max_length=100, blank=True, null=True)
    start_time = models.TimeField(blank=True, null=True)
    end_time = models.TimeField(blank=True, null=True)
    
    def to_json(self):
        return {
            "schedule_day":self.schedule_day,
            "start_time":self.start_time,
            "end_time":self.end_time
        }
        
class Attendance(CommonModel, LocationMixin):
    
    
    STATUS = [
        ("present", "Present"),                # Checked in and completed shift
        ("missed", "Missed"),                  # Scheduled but no attendance
        ("late_checkin", "Late Check-in"),     # Checked in after scheduled start
        ("early_checkout", "Early Checkout"),  # Checked out before scheduled end
        ("absent", "Absent"),                  # Did not show up at all
        ("pending", "Pending"),                # Awaiting attendance
        ("completed", "Completed"),            # Both check-in and check-out done
        ("manual", "Manual Entry"),            # Marked manually by admin
        ("invalid_location", "Invalid Location"), # Location outside allowed area
        ("paused", "Paused"),                  # Shift paused
        ("resumed", "Resumed"),                # Shift resumed after pause
    ]
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    date = models.DateField(blank=True, null=True)
    checkin = models.TimeField(blank=True, null=True)
    checkout = models.TimeField(blank=True, null=True)
    total_hour_worked = models.FloatField(blank=True, default=0)
    schedule_in_time = models.TimeField(blank=True, null=True)
    schedule_out_time = models.TimeField(blank=True, null=True)
    total_hour_assigned = models.FloatField(blank=True, default=0)
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE, blank=True, null=True, related_name="schedule_attendance")
    caregiver = models.ForeignKey(OfficeProfile, on_delete=models.CASCADE, blank=True, null=True, related_name="attendance_caregiver")
    member = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, blank=True, null=True, related_name="attendance_member")
    checkin_method = models.CharField(
        max_length=50, choices=[("manual", "Manual"), ("gps", "GPS"), ("telephony", "Telephony")],
        default="gps"
    )
    checkout_method = models.CharField(
        max_length=50, choices=[("manual", "Manual"), ("gps", "GPS"), ("telephony", "Telephony")],
        default="gps"
    )
    checkin_location = geomodels.PointField(blank=True, null=True)
    checkout_location = geomodels.PointField(blank=True, null=True)

    is_verified = models.BooleanField(default=False)
    verified_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name="evv_verified_by")
    attendance_status = models.CharField(max_length=100, blank=True, null=True, default="pending", choices=STATUS)
    late_count = models.IntegerField(default=0, blank=True, null=True)

    
    def to_json(self):
        return {
            "id":self.id,
            "date":self.date,
            "checkin":self.checkin,
            "checkout":self.checkout,
            "schedule_in_time":self.schedule_in_time,
            "schedule_out_time":self.schedule_out_time,
            "total_assigned_hour":self.total_hour_assigned,
            "total_hour":self.total_hour_worked,
            "caregiver_name":self.caregiver.user.full_name,
            "member_name":self.member.user.full_name,
            "is_present":True,
            "is_accepted":self.is_accepted if hasattr(self, 'is_accepted') else None,
            "schedule_status": self.schedule.schedule_status if self.schedule else None,
            "is_late":self.checkin > self.schedule_in_time if isinstance(self.checkin, time) and isinstance(self.schedule_in_time, time) else False,
            "late_count": self.late_count,
            "missing_count": self.schedule.missing_count() if self.schedule else 0,
            
        }
    
    def save(self, *args, **kwargs):
        from datetime import datetime
        # if self.checkin and self.checkout:
        #     dt_checkin = datetime.combine(self.date, self.checkin)
        #     dt_checkout = datetime.combine(self.date, self.checkout)
        #     # if dt_checkout < dt_checkin:
        #     #     dt_checkout += timedelta(days=1)
        #     self.total_hour_worked = round((dt_checkout - dt_checkin).total_seconds() / 3600, 2)
        if self.schedule_in_time and self.checkin and self.checkin > self.schedule_in_time:
            self.late_count = (self.late_count or 0) + 1
        if self.schedule_in_time and self.schedule_out_time:
            dt_schedule_in = datetime.combine(self.date, self.schedule_in_time)
            dt_schedule_out = datetime.combine(self.date, self.schedule_out_time)
            self.total_hour_assigned = round((dt_schedule_out - dt_schedule_in).total_seconds() / 3600, 2)
        if self.checkin and self.checkout:
            dt_check_in = datetime.combine(self.date, self.checkin)
            dt_check_out = datetime.combine(self.date, self.checkout)
            self.total_hour_worked = round((dt_check_out - dt_check_in).total_seconds() / 3600, 2)

        # Check Schedule Each Time save that careplan completed or not 
        if self.schedule:
            schedule_object = Schedule.objects.filter(id=self.schedule.id).first()
            if all(cp.is_completed for cp in ScheduleCareplan.objects.filter(schedule=schedule_object)):
                schedule_object.schedule_status = "Finished"
                schedule_object.save()
                
        super().save(*args, **kwargs)
    
    
    def total_hours_from_sessions(self):
        return round(sum([s.duration_hours() for s in self.att_session.all()]), 2)


    def update_total_hours(self):
        self.total_hour_worked = self.total_hours_from_sessions()
        self.save()
    
    class Meta:
        
        unique_together = ("date", "schedule")
        
        indexes = [
            models.Index(fields=["date"]),
            models.Index(fields=["schedule"]),
            models.Index(fields=["caregiver"]),
            models.Index(fields=["member"]),
            models.Index(fields=["date", "schedule"]),
        ]


class AttendanceSession(CommonModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    attendance = models.ForeignKey(Attendance, on_delete=models.CASCADE, related_name="att_session")
    session_checkin = models.TimeField(blank=True, null=True)
    session_checkout = models.TimeField(blank=True, null=True)
    checkin_location = geomodels.PointField(blank=True, null=True)
    checkout_location = geomodels.PointField(blank=True, null=True)
    
    
    def duration_hours(self):
        if self.session_checkout:
            dt_checkin = datetime.combine(self.attendance.date, self.session_checkin)
            dt_checkout = datetime.combine(self.attendance.date, self.session_checkout)
            delta = dt_checkout - dt_checkin
            print("Delta", delta)
            return round(delta.total_seconds() / 3600, 2)
        return 0
    
    
    def to_json(self):
        return {
            "id":self.id,
            "attendance_id":self.attendance.id if self.attendance else None,
            "session_checkin":self.session_checkin,
            "session_checkout":self.session_checkout,
            # "checkin_location":self.checkin_location,
            # "checkout_location":self.checkout_location,
        }
    

class Payroll(CommonModel):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("paid", "Paid"),
        ("rejected", "Rejected"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    caregiver = models.ForeignKey(OfficeProfile, on_delete=models.CASCADE, related_name="payrolls")
    agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, related_name="payrolls", null=True, blank=True)
    period_start = models.DateField()
    period_end = models.DateField()
    assigned_hours = models.FloatField(default=0)  # <-- Add this line
    total_hours = models.FloatField(default=0)
    pay_rate = models.DecimalField(max_digits=10, decimal_places=2)  # per hour
    gross_pay = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    deductions = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    net_pay = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    notes = models.TextField(blank=True, null=True)

    def calculate_hours_and_pay(self):
        # Calculate total_hours from Attendance
        attendances = Attendance.objects.filter(
            caregiver=self.caregiver,
            date__gte=self.period_start,
            date__lte=self.period_end
        )
        total_hours = sum([a.total_hours for a in attendances])
        self.total_hours = total_hours

        # Calculate assigned_hours from Schedule
        schedules = Schedule.objects.filter(
            caregiver=self.caregiver,
            start_date__lte=self.period_end,
            end_date__gte=self.period_start
        )
        assigned_hours = 0
        for schedule in schedules:
            for day in schedule.get_monthly_schedule_dates():
                assigned_hours += (
                    (datetime.combine(day["date"], day["end_time"]) - datetime.combine(day["date"], day["start_time"])).total_seconds() / 3600
                    if day["start_time"] and day["end_time"] else 0
                )
        self.assigned_hours = assigned_hours

        self.gross_pay = total_hours * float(self.pay_rate)
        self.net_pay = self.gross_pay - float(self.deductions or 0)
        self.save()

    def to_json(self):
        return {
            "id": str(self.id),
            "caregiver": self.caregiver.user.full_name,
            "role": self.caregiver.user.get_role_display(),
            "agency": self.agency.user.full_name if self.agency else None,
            "period_start": self.period_start,
            "period_end": self.period_end,
            "assigned_hours": self.assigned_hours,  # <-- Add this line
            "total_hours": self.total_hours,
            "pay_rate": float(self.pay_rate),
            "gross_pay": float(self.gross_pay),
            "deductions": float(self.deductions),
            "net_pay": float(self.net_pay),
            "status": self.status,
            "notes": self.notes,
        }

    class Meta:
        indexes = [
            models.Index(fields=["caregiver"]),
            models.Index(fields=["agency"]),
            models.Index(fields=["period_start", "period_end"]),
        ]
        unique_together = ("caregiver", "period_start", "period_end")
        ordering = ("-created_at",)
   
class ScheduleCareplan(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    date = models.DateField(blank=True, null=True)
    careplan = models.ForeignKey(CarePlan, on_delete=models.CASCADE, blank=True, null=True)
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE, blank=True, null=True)
    is_completed = models.BooleanField(blank=True, default=False)
    completed_at = models.DateTimeField(blank=True, null=True)
    
    # days
    is_monday = models.BooleanField(default=False)
    is_tuesday = models.BooleanField(default=False)
    is_wednesday = models.BooleanField(default=False)
    is_thursday = models.BooleanField(default=False)
    is_friday = models.BooleanField(default=False)
    is_saturday = models.BooleanField(default=False)
    is_sunday = models.BooleanField(default=False)
    
    def to_json(self):
        return {
            "id":self.id,
            "careplan_id":self.careplan.id if self.careplan else None,
            "careplan_name":self.careplan.service.name if self.careplan else None,
            "schedule_id":self.schedule.id if self.schedule else None,
            "is_completed":self.is_completed,
            "completed_at":self.completed_at,
            "is_monday":"Yes" if self.is_monday else "No",
            "is_tuesday":"Yes" if self.is_tuesday else "No",
            "is_wednesday":"Yes" if self.is_wednesday else "No",
            "is_thursday":"Yes" if self.is_thursday else "No",
            "is_friday":"Yes" if self.is_friday else "No",
            "is_saturday":"Yes" if self.is_saturday else "No",
            "is_sunday":"Yes" if self.is_sunday else "No",
        }
        
        
    def save(self, *args, **kwargs):
        if self.is_completed and not self.completed_at:
            self.completed_at = datetime.now(timezone.utc) 
        super().save(*args, **kwargs)


class Notes(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    schedule = models.ForeignKey(Schedule, blank=True, null=True, on_delete=models.CASCADE)
    title = models.CharField(max_length=200, blank=True, null=True)
    voice_note_url = models.CharField(max_length=500, blank=True, null=True)
    voice_note_text = models.TextField(blank=True, null=True)
    
    def to_json(self):
        return {
            "id":self.id,
            "schedule_id":self.schedule.id,
            "title":self.title,
            "voice_note_url":self.voice_note_url,
            "voice_note_text":self.voice_note_text,      
            "created_at":self.created_at,      
        }
        
    class Meta:
        indexes = [
            models.Index(fields=["schedule"])
        ]
        ordering = ('created_at',)
 
class Notification(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, blank=True, null=True, related_name="notify_user")
    title = models.CharField(max_length=300, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    is_read = models.BooleanField(blank=True, default=False)
    notification_type = models.CharField(max_length=100,
                                        choices=[
                                            ("Info", "Info"),
                                            ("Reminder", "Reminder"),
                                            ("Alert", "Alert"),
                                            ("System", "System"),
                                            ("Message", "Message"),
                                        ],
                                        default="Info",
                                        blank=True,
                                        null=True)
    schedule= models.ForeignKey("Schedule", on_delete=models.SET_NULL, blank=True, null=True, related_name="notifications")
    
    def to_json(self):
        return {
            "id":self.id,
            "user":self.user.full_name,
            "title":self.title,
            "description":self.description,
            "is_read":self.is_read,
            "schedule_id": self.schedule.id if self.schedule else None,
            "created_at":self.created_at
        }
    class Meta:
        indexes = [
            models.Index(fields=["user"])
        ]


class CourseCategory(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    name = models.CharField(max_length=200, blank=True, null=True, unique=True)
    # agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, related_name="agency_course_cat", blank=True, null=True)
    
    
    def to_json(self):
        return {
            "id":self.id,
            "course_category":self.name,
        }
    
    
class Course(CommonModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    agency = models.ForeignKey(
        AgencyProfile,
        on_delete=models.CASCADE,
        related_name="agency_course"
    )
    category = models.ForeignKey(
        CourseCategory,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name="course_category"
    )
    name = models.CharField(max_length=300, blank=True, null=True, unique=True)
    description = models.TextField(blank=True, null=True)
    banner_url = models.CharField(max_length=500, blank=True, null=True)
    is_bookmark = models.BooleanField(default=False)

    def to_json(self, caregiver=None):
        # Preload video stats in one query
        video_stats = self.trainingvideo_set.aggregate(
            total_count=Count("id"),
            total_duration=Coalesce(Sum("duration"), timedelta(0))
        )

        certificate = certificate_url_image = None
        if caregiver:
            certificate_obj = TrainingCertificate.objects.filter(
                course=self, caregiver=caregiver
            ).only("certificate_url", "certificate_url_image").first()
            if certificate_obj:
                certificate = certificate_obj.certificate_url
                certificate_url_image = certificate_obj.certificate_url_image

        return {
            "course_id": self.id,
            "course_name": self.name,
            "course_description": self.description,
            "course_category_id": getattr(self.category, "id", None),
            "course_category_name": getattr(self.category, "name", None),
            "banner_url": self.banner_url,
            "is_bookmark": self.is_bookmark,
            "total_videos": video_stats["total_count"] or 0,
            "total_duration": self._format_duration(video_stats["total_duration"]),
            "certificate": certificate,
            "certificate_url_image": certificate_url_image,
        }

    @staticmethod
    def _format_duration(duration):
        """Return total duration as hh:mm:ss string."""
        total_seconds = int(duration.total_seconds())
        hours, remainder = divmod(total_seconds, 3600)
        minutes, seconds = divmod(remainder, 60)
        return f"{hours:02}:{minutes:02}:{seconds:02}"

    class Meta:
        indexes = [models.Index(fields=["agency"])]

    
   
class TrainingVideo(CommonModel):
    
   
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    
    course = models.ForeignKey(Course, on_delete=models.CASCADE, blank=True, null=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    video_url = models.CharField(max_length=500, blank=True, null=True)  # S3 public or presigned URL
    duration = models.DurationField(blank=True, null=True)
    
    def duration_to_mmss(self, duration):
        """Convert timedelta to mm:ss string."""
        if not duration:
            return "00:00"
        total_seconds = int(duration.total_seconds())
        minutes, seconds = divmod(total_seconds, 60)
        return f"{minutes:02}:{seconds:02}"

    # In your to_json
    def to_json(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "video_url": self.video_url,
            "duration": self.duration_to_mmss(self.duration)
        }
        
    class Meta:
        indexes = [
            models.Index(fields=["course"])
        ]

class CaregiverTrainingProgress(CommonModel):
    
    STATUS = (
        ("notstarted", "Not Started"),
        ("ongoing", "OnGoing"),
        ("completed", "Completed")
    )
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    caregiver = models.ForeignKey(OfficeProfile, on_delete=models.CASCADE)
    video = models.ForeignKey(TrainingVideo, on_delete=models.CASCADE)
    watched = models.BooleanField(default=False)
    watched_at = models.DateTimeField(blank=True, null=True)
    video_status = models.CharField(max_length=100, blank=True, null=True, choices=STATUS, default=[0][0])
    course_status = models.CharField(max_length=100, blank=True, null=True, choices=STATUS, default=[0][0])

    class Meta:
        indexes = [
            models.Index(fields=['caregiver']),
            models.Index(fields=['video']),
        ]
        
        unique_together = ('caregiver', 'video')  


class TrainingCertificate(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, blank=True, null=True)
    caregiver = models.ForeignKey(OfficeProfile, on_delete=models.CASCADE, blank=True, null=True)
    certificate_url = models.CharField(max_length=500, blank=True, null=True)
    certificate_url_image = models.CharField(max_length=500, blank=True, null=True)
    training_progress = models.ForeignKey(CaregiverTrainingProgress, on_delete=models.CASCADE, blank=True, null=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['course']),
            models.Index(fields=['caregiver']),
            models.Index(fields=['training_progress']),
        ]
        unique_together = ('caregiver', 'course')  
        ordering = ("-created_at",)

    def to_json(self):
        return {
            "id": str(self.id),
            "course": self.course.to_json() if self.course else None,
            "caregiver": self.caregiver.user.full_name if self.caregiver else None,
            "certificate_url_pdf": self.certificate_url,
            "certificate_url_image": self.certificate_url_image,
        }
        
             
class Task(CommonModel):
    PRIORITY_CHOICES = [
        ("Low", "Low"),
        ("Medium", "Medium"),
        ("High", "High"),
    ]

    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Not Started", "Not Started"),
        ("Completed", "Completed"),
        ("Overdue", "Overdue"),
    ]
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    assigned_by = models.ForeignKey(AgencyProfile, on_delete=models.SET_NULL, null=True, related_name="assigned_tasks")
    assigned_to = models.ForeignKey(OfficeProfile, on_delete=models.SET_NULL, null=True, related_name="tasks")
    due_date = models.DateField(null=True, blank=True)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default="Medium")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Not Started")
    note = models.TextField(blank=True, null=True)


    def __str__(self):
        return self.title
    
    
    def to_json(self):
        return {
            "id":self.id,
            "employee_name":self.assigned_to.user.full_name if self.assigned_to else "",
            "assigned_to":self.assigned_to.id,
            "role": self.assigned_to.user.get_role_display() if self.assigned_to else "",
            "contact": self.assigned_to.user.phone if self.assigned_to else "",
            "email": self.assigned_to.user.email if self.assigned_to else "",
            "profile_picture_url":self.assigned_to.user.profile_picture_url if self.assigned_to else None,
            "task_name": self.title,
            "status": self.status,
            "description": self.description,
            "note": self.note if self.note else "",
            "priority":self.priority,
            "due_date":self.due_date,
            "gender":self.assigned_to.user.gender
            
        }
    class Meta:
        indexes = [
            models.Index(fields=["assigned_by"]),
            models.Index(fields=["assigned_to"])
        ]
        

class PDFForm(CommonModel):
    """Uploaded fillable PDF file"""
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    
    uploaded_by = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, blank=True, null=True, related_name="form_uploaded")
    upload_for = models.CharField(max_length=100, choices=[('caregiver', 'Caregiver'),('client', 'Client')], default='caregiver', blank=True, null=True)
    title = models.CharField(max_length=255)
    file_url = models.CharField(max_length=500, blank=True, null=True)
    frequency = models.CharField(max_length=100, blank=True, null=True)
    is_scheduled = models.BooleanField(default=False, blank=True, null=True)
    schedule_date = models.DateField(blank=True, null=True)
    is_form_created = models.BooleanField(blank=True, default=False)

    def __str__(self):
        return self.title
    
    
    
    
    @property
    def filled_users(self):
        """
        Returns a queryset of distinct users who have filled any field of this form.
        """
        from django.contrib.auth import get_user_model
        User = get_user_model()
        return User.objects.filter(
            formfieldresponse__form_field__form=self
        ).distinct()

    @property
    def filled_users_count(self):
        """
        Returns the count of distinct users who have filled any field of this form.
        """
        return self.filled_users.count()

    
    def to_json(self):
        from agency.models import FormFieldResponse, FilledPDFForm

        # Step 1: All form field IDs of this PDFForm
        form_field_ids = list(self.fields.values_list('id', flat=True))

        # Step 2: All responses for those fields
        responses = FormFieldResponse.objects.filter(form_field_id__in=form_field_ids)

        # Step 3: User IDs involved
        user_ids = responses.values_list("user_id", flat=True).distinct()

        # Step 4: All relevant FilledPDFForms, ordered so latest appears first
        filled_forms = FilledPDFForm.objects.filter(
            user_id__in=user_ids,
            form_response__form_field_id__in=form_field_ids
        ).select_related("user", "form_response__form_field").order_by('-created_at')

        # Step 5: Pick latest filled form per user
        latest_filled_map = {}
        for filled in filled_forms:
            if filled.user_id not in latest_filled_map:
                latest_filled_map[filled.user_id] = filled  # Only first (latest due to ordering)

        # Step 6: Final output
        return {
            "id": str(self.id),
            "title": self.title,
            "file_url": self.file_url,
            "upload_for": self.upload_for,
            "frequency": self.frequency,
            "is_form_created": self.is_form_created,
            "filled_users_count": len(latest_filled_map),
            "filled_users": [
                {
                    "id": user.id,
                    "name": getattr(user, "first_name", None),
                    "avatar": getattr(user, "profile_picture_url", None),
                    "role": user.get_role_display(),
                    "form_response_id": latest_filled_map[user.id].form_response_id,
                    "pdf_url": latest_filled_map[user.id].pdf_form_url,
                    "is_created": latest_filled_map[user.id].is_created,
                }
                for user in self.filled_users if user.id in latest_filled_map
            ]
        }


    class Meta:
        indexes = [
            models.Index(fields=["uploaded_by"])
        ]
    
class PDFFormField(CommonModel):
    """Field metadata extracted from the PDF"""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    form = models.ForeignKey(PDFForm, related_name="fields", on_delete=models.CASCADE)
    form_with_fields = models.JSONField(blank=True, default=list)
    
    
    def to_json(self):
        return {
            "form_field_id":self.id,
            "form_id":self.form.id if self.form else None,
            "form_title":self.form.title if self.form else None,
            "form_with_fields":dict(list_to_dict(self.form_with_fields)),
        }
    
    class Meta:
        indexes = [
            models.Index(fields=['form'])
        ]

class FormFieldResponse(CommonModel):
    """Individual field-value filled by a user"""
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, blank=True, null=True)
    form_field = models.ForeignKey(PDFFormField, on_delete=models.SET_NULL, null=True, related_name="field_response")
    form_filled_data = models.JSONField(blank=True, default=list)
    is_agreed = models.BooleanField(blank=True, default=False)
    sign_url = models.CharField(max_length=500, blank=True, null=True)
    date_of_agreement = models.DateTimeField(blank=True, null=True)
    
    def to_json(self):
        return {
            "form_filled_data_id":self.id,
            "form_field_id":self.form_field.id if self.form_field else None,
            "form_title":self.form_field.form.title if self.form_field else None,
            "user_id":self.user.id if self.user else None,
            "full_name":self.user.full_name if self.user else None,
            "contact":self.user.phone if self.user else None,
            "address":self.user.street_address if self.user else None,
            "created_at":self.created_at,
            "form_filled_data":dict(list_to_dict(self.form_filled_data)),
            "is_agreed":self.is_agreed,
            "sign_url":self.sign_url,
            "date_of_agreement":self.date_of_agreement
        }

    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['form_field']),
            models.Index(fields=['user', 'form_field']),
            
        ]


class FilledPDFForm(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, blank=True, null=True)
    form_response = models.ForeignKey(FormFieldResponse, on_delete=models.CASCADE, blank=True, null=True)
    form_url = models.CharField(max_length=500, blank=True, null=True)
    form_html = models.TextField(blank=True, null=True)
    pdf_form_url = models.CharField(max_length=500, blank=True, null=True)
    is_created = models.BooleanField(blank=True, default=False)
    
    def to_json(self):
        return {
            "id":self.id,
            "name":self.user.full_name,
            "is_created":self.is_created,
            "form_id":self.form_response.form_field.form.id if self.form_response else None,
            "form_field_id":self.form_response.form_field.id if self.form_response else None,
            "form_response_id":self.form_response.id if self.form_response else None,
            "pdf_url":self.pdf_form_url
        }
    
    
    def save(self, *args, **kwargs):
        if self.pdf_form_url and not self.is_created:
            self.is_created = True
        super().save(*args, **kwargs)
        
        
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['form_response']),
            models.Index(fields=['user', 'form_response']),
        ]

from collections import OrderedDict

def list_to_dict(data: list) -> dict:
    return OrderedDict(data)


class JobPost(CommonModel):
    
    JOB_TYPE = [
            ("Full-time", "Full-time"),
            ("Part-time", "Part-time"),
            ("Contract", "Contract"),
            ("Temporary", "Temporary"),
            ("Internship", "Internship"),
            ("Other", "Other"),
        ]
    
    STATUS = [
            ("Open", "Open"),
            ("Closed", "Closed"),
            ("Paused", "Paused"),
        ]
    
    PREFERED_GENDER = [
        ("male", "Male"),
        ("female", "Female"),
        ("both", "Both"),
        ("other", "Other")
    ]
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    title = models.CharField(max_length=200, blank=True, null=True)
    employment_type = models.CharField(
        max_length=100,
        choices=JOB_TYPE,
        blank=True,
        null=True,
    )
    status = models.CharField(
        max_length=100,
        choices=STATUS,
        default="Open",
        blank=True,
        null=True,
    )
    
    street_address = models.CharField(max_length=300, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    zipcode = models.CharField(max_length=15, blank=True, null=True)
    location = geomodels.PointField(blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    salary_min = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    salary_max = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    salary_unit = models.CharField(
        max_length=20,
        choices=[("hour", "Hour"), ("day", "Day"), ("month", "Month"), ("year", "Year")],
        blank=True,
        null=True,
    )
    job_description = CKEditor5Field('Text', config_name='extends')
    benefits = models.TextField(blank=True, null=True)
    posted_by = models.ForeignKey(AgencyProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name="job_post")
    posted_at = models.DateTimeField(auto_now_add=True)
    application_deadline = models.DateField(blank=True, null=True)
    contact_email = models.EmailField(blank=True, null=True)
    contact_phone = models.CharField(max_length=20, blank=True, null=True)
    experience = models.FloatField(blank=True, null=True)
    job_location = models.CharField(max_length=200, blank=True, null=True)
    prefered_gender = models.CharField(max_length=100, blank=True, null=True, choices=PREFERED_GENDER)
    qualification = models.CharField(max_length=300, blank=True, null=True)
    interest_caregivers = models.ManyToManyField(OfficeProfile, blank=True)
    
    
    def to_json(self):
        return {
            "id": self.id,
            "title": self.title,
            "job_description": self.job_description,
            "employment_type": self.employment_type,
            "status": self.status,
            "street_address": self.street_address,
            "city": self.city,
            "state": self.state,
            "zipcode": self.zipcode,
            "country": self.country,
            "location": {
                "lat": self.location.y if self.location else None,
                "lon": self.location.x if self.location else None,
            } if self.location else None,
            "salary_min": float(self.salary_min) if self.salary_min is not None else None,
            "salary_max": float(self.salary_max) if self.salary_max is not None else None,
            "salary_unit": self.salary_unit,
            "benefits": self.benefits,
            "posted_by": self.posted_by.user.full_name if self.posted_by else None,
            "posted_at": self.posted_at.isoformat() if self.posted_at else None,
            "application_deadline": self.application_deadline.isoformat() if self.application_deadline else None,
            "contact_email": self.contact_email,
            "contact_phone": self.contact_phone,
            # "applied_by":[user.to_json() for user in self.jobapplication_set.all()]
        }
        
    def to_json_mobile(self, current_user=None):
        is_interest = False
        if current_user:
            is_interest = current_user in self.interest_caregivers.all()
        return {
            "id": self.id,
            "title": self.title,
            "job_description": self.job_description,
            "employment_type": self.employment_type,
            "posted_at": self.posted_at.isoformat() if self.posted_at else None,
            "street_address": self.street_address,
            "city": self.city,
            "state": self.state,
            "zipcode": self.zipcode,
            "country": self.country,
            "location": {
                "lat": self.location.y if self.location else None,
                "lon": self.location.x if self.location else None,
            } if self.location else None,
            "posted_by": self.posted_by.user.full_name if self.posted_by else None,
            "is_interest":is_interest,
        }
        
    class Meta:
        indexes = [
            models.Index(fields=['posted_by'])
        ]
        


class Characteristic(CommonModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Review(CommonModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    reviewer = models.ForeignKey(User, related_name="given_reviews", on_delete=models.SET_NULL, null=True)
    reviewee = models.ForeignKey(User, related_name="received_reviews", on_delete=models.CASCADE)

    last_review_date = models.DateField(null=True, blank=True)
    current_review_date = models.DateField()

    def __str__(self):
        return f"Review of {self.reviewee} by {self.reviewer} on {self.current_review_date}"
    
    def to_json(self):
        return {
            "id":self.id,
            "last_review_date":self.last_review_date,
            "current_review_date":self.current_review_date
        }

class ReviewCharacteristic(CommonModel):
    RATING_CHOICES = [
        (1, 'Dissatisfactory'),
        (2, 'Satisfactory'),
        (3, 'Good'),
        (4, 'Excellent'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    review = models.ForeignKey(Review, related_name='characteristics', on_delete=models.CASCADE)
    characteristic = models.ForeignKey(Characteristic, on_delete=models.CASCADE)
    rating = models.IntegerField(choices=RATING_CHOICES)

    def to_json(self):
        return {
            "id":self.id,
            "characteristic":self.characteristic.name if self.characteristic else None,
            "rating":self.get_rating_display()
        }
    
    class Meta:
        unique_together = ('review', 'characteristic')


class ReviewGoal(CommonModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    review = models.ForeignKey(Review, related_name='goals', on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    date = models.DateField(blank=True, null=True)

    comment = models.TextField(blank=True, null=True)
    is_achieved = models.BooleanField(blank=True, default=False)

    def __str__(self):
        return f"{self.title}"
    
    def to_json(self):
        return {
            "id":self.id,
            "title":self.title,
            "description":self.description,
            "comment":self.comment
        }
