from django.utils.html import strip_tags
from core.models import User, AgencyProfile, OfficeProfile, ClientProfile
from django.contrib.gis.geos import Point
import pyotp
from datetime import date, datetime
import requests
from urllib.parse import urlparse
import os
import uuid
import tempfile
from moviepy import VideoFileClip
import string
import random


def generate_strong_password(length=8):
    if length < 4:
        raise ValueError("Password length should be at least 4 to include all character types.")

    # Define character pools
    lowercase = string.ascii_lowercase
    uppercase = string.ascii_uppercase
    digits = string.digits
    special = string.punctuation

    # Make sure password includes at least one of each
    password = [
        random.choice(lowercase),
        random.choice(uppercase),
        random.choice(digits),
        random.choice(special)
    ]

    # Fill the rest of the password length with a mix of all characters
    all_chars = lowercase + uppercase + digits + special
    password += random.choices(all_chars, k=length - 4)

    # Shuffle the list to prevent predictable patterns and join into a string
    random.shuffle(password)
    return ''.join(password)
    # return "Demo@123"



def generate_welcome_email_content(name, email, password):
    html_message = f"""
    <html>
    <body style="font-family: Arial, sans-serif;">
        <h2>Welcome, {name}!</h2>
        <p>Your account has been created successfully. Here are your login credentials:</p>
        <table style="border-collapse: collapse;">
            <tr><td><strong>Email:</strong></td><td>{email}</td></tr>
            <tr><td><strong>Password:</strong></td><td>{password}</td></tr>
        </table>
        <p>Please log in and change your password as soon as possible.</p>
        <br>
        <p>Regards,<br>Your Company Team</p>
    </body>
    </html>
    """
    plain_message = strip_tags(html_message)
    return html_message, plain_message


def add_select_role(role: str = ""):
    
    all_role = User.ROLES
    
    select_role = 0
    for val, name in all_role:
        if role.lower() == name.lower():
            select_role = val
            return select_role

    if not select_role:
        return False


def create_user_by_office(first_name, last_name, role, password, payload):
    user = User(
        first_name = first_name, 
        last_name = last_name,
        email = payload.email,
        role = role,
        phone = payload.phone,
        street_address = payload.street_address,
        state = payload.state,
        city = payload.city,
        zipcode = payload.zipcode,
        location = Point(payload.lon, payload.lat),
        country = payload.country,
        gender = payload.gender)
    user.is_verified = True
    if password:
        user.set_password(password)
    if payload.profile_picture_url:
        user.profile_picture_url = payload.profile_picture_url
    user.two_factor_hash = pyotp.random_base32()
    user.social_security_no = payload.social_security_no
    user.save()
    return user
 
def get_user(user_id, role):
    user = User.objects.filter(id=user_id, role=role).first()
    if user:
        if role == 1:
            user_profile = AgencyProfile.objects.filter(user=user).first()
        elif role == 2 or role == 3 or role == 4:
            user_profile = OfficeProfile.objects.filter(user=user).first()
        elif role == 5:
            user_profile = ClientProfile.objects.filter(user=user).first()
    if user and user_profile:
        return user, user_profile
    else:
        return None, None



def get_pdf_local_path_from_url(pdf_url: str) -> str:
    # Make a unique filename
    filename = f"{uuid.uuid4()}.pdf"

    # Full absolute path
    local_path = os.path.abspath(os.path.join("/media", filename))

    # Download the PDF from the public S3 URL
    response = requests.get(pdf_url)
    if response.status_code != 200:
        raise Exception(f"Failed to download PDF: {response.status_code}")

    # Save it locally
    with open(local_path, "wb") as f:
        f.write(response.content)

    return local_path


def get_day_name(dt):
    if isinstance(dt, date):
        dt = dt.strftime('%A')
    elif isinstance(dt, str):
        date_obj = datetime.strptime(dt, '%Y-%m-%d')
        dt = date_obj.strftime('%A')
        
    return dt


from core.models import OfficeProfile, ClientProfile
        
        
def check_related_agency(user_profile, agency_profile):
    if user_profile.user.role == 4:
        return True if agency_profile in user_profile.agencies.all() else False
    if user_profile.user.role in [2, 3, 5]:
        return True if user_profile.agency.id == agency_profile.id else False
    return False


def get_linked_agency(user, agency_id=None):
    """
    Returns the agency (or agencies) linked to the user.
    - Agency: returns their own agency profile.
    - Scheduler/Nurse: returns their single agency.
    - Caregiver: returns the agency matching agency_id (if provided), or all agencies.
    - Client: returns their agency.
    - Superuser: returns None (or handle as needed).
    """
    from core.models import User

    if user.role == User.AGENCY:
        return getattr(user, "agency", None)
    elif user.role in [User.SCHEDULER, User.NURSE]:
        office_profile = getattr(user, "office_staff", None)
        return office_profile.agency if office_profile else None
    elif user.role == User.CAREGIVER:
        office_profile = getattr(user, "office_staff", None)
        if office_profile:
            if agency_id:
                return office_profile.agencies.filter(id=agency_id).first()
            return office_profile.agencies.all()
        return None
    elif user.role == User.CLIENT:
        client_profile = getattr(user, "client", None)
        return client_profile.agency if client_profile else None
    else:
        return None
    

from agency.models import Course, CaregiverTrainingProgress
    

def update_video_progress(caregiver_profile, video_id, status):
    """
    Update or create CaregiverTrainingProgress for a video.
    status: "ongoing" or "completed"
    """
    from django.utils import timezone
    obj = CaregiverTrainingProgress.objects.filter(
        caregiver=caregiver_profile,
        video_id=video_id
    ).first()
    if obj:
        if status == "ongoing" and obj.video_status != "completed":
            obj.video_status = "ongoing"
            obj.save()
        elif status == "completed":
            obj.watched = True
            obj.watched_at = timezone.now()
            obj.video_status = "completed"
            obj.save()
    else:
        CaregiverTrainingProgress.objects.create(
            caregiver=caregiver_profile,
            video_id=video_id,
            video_status=status,
            watched=(status == "completed"),
            watched_at=timezone.now() if status == "completed" else None
        )

from django.db.models import Count

def get_popular_courses(filters, agency, top_n=5):
    # Count how many times each course's videos have been watched
    popular = (
        CaregiverTrainingProgress.objects
        .filter(video_status="completed")
        .values("video__course")
        .annotate(watch_count=Count("id"))
        .order_by("-watch_count")[:top_n]
    )
    course_ids = [item["video__course"] for item in popular if item["video__course"]]
    courses = Course.objects.filter(id__in=course_ids, agency__in = agency).order_by("-created_at")
    courses_with_filter = filters.filter(courses)
    # Attach watch_count to each course
    course_watch_map = {item["video__course"]: item["watch_count"] for item in popular}
    result = []
    for course in courses_with_filter:
        result.append({
            "course": course.to_json(),
            "watch_count": course_watch_map.get(course.id, 0)
        })
    return result




def get_video_duration_from_s3_url(s3_url):
    # Download the video to a temporary file
    with tempfile.NamedTemporaryFile(suffix=".mp4") as temp_file:
        response = requests.get(s3_url, stream=True)
        for chunk in response.iter_content(chunk_size=8192):
            temp_file.write(chunk)
        temp_file.flush()
        # Now use moviepy to get duration
        try:
            clip = VideoFileClip(temp_file.name)
            duration = clip.duration  # seconds (float)
            clip.close()
            return duration
        except Exception as e:
            print("Error reading video duration:", e)
            return None
        
        
def format_duration(duration):
    total_seconds = int(duration.total_seconds())
    minutes, seconds = divmod(total_seconds, 60)
    return f"{minutes:02}:{seconds:02}"


def get_file_info_from_url(s3_url):
    try:
        # Send a HEAD request to fetch the file metadata
        response = requests.head(s3_url)

        # Check if the response was successful
        if response.status_code == 200:
            # Extract the file size from the headers
            file_size = response.headers.get('Content-Length')
            file_size = int(file_size) if file_size else None
            
            if file_size:
                file_size_mb = round(file_size / (1024 * 1024), 2)  # Convert bytes to MB
            else:
                file_size_mb = None

            # Extract the file name from the URL path
            parsed_url = urlparse(s3_url)
            file_name = os.path.basename(parsed_url.path)

            return file_name, file_size_mb
        else:
            print(f"Error: Received {response.status_code} status code.")
            return None, None
    except Exception as e:
        print(f"Error retrieving file info: {e}")
        return None, None
    
    
from datetime import date, datetime, time, timedelta
from calendar import monthrange
from typing import Optional, Tuple


def get_month_range(given_date: Optional[date] = None, year: Optional[int] = None, month: Optional[int] = None) -> Tuple[date, date]:
    """
    Get the first and last day of a month.
    - If `given_date` is provided, it will use its year and month.
    - Otherwise, provide both `year` and `month`.
    
    Returns:
        (start_date, end_date): Tuple of datetime.date
    """
    if given_date:
        year = given_date.year
        month = given_date.month
    elif year is None or month is None:
        raise ValueError("You must provide either `given_date` or both `year` and `month`.")
    
    # Get the number of days in the month
    _, last_day = monthrange(year, month)
    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)

    return start_date, end_date


def hours_between(start_time: time, end_time: time) -> float:
    """
    Calculate total hours between two time objects.
    Handles overnight shifts (e.g., end_time < start_time means next day).
    
    Returns:
        Total hours as a float.
    """
    today = datetime.today().date()
    dt_start = datetime.combine(today, start_time)
    dt_end = datetime.combine(today, end_time)

    # If end_time is less than start_time, assume the end time is next day
    if dt_end <= dt_start:
        dt_end += timedelta(days=1)
    
    diff = dt_end - dt_start
    hours = diff.total_seconds() / 3600
    return round(hours, 2)




def get_week_dates():
    # Get today's date
    today = datetime.today().date()
    
    # Get the current weekday (Monday is 0, Sunday is 6)
    weekday = today.weekday()
    
    # Calculate start of the week (Monday)
    start_date = today - timedelta(days=weekday)
    
    # Calculate end of the week (Sunday)
    end_date = start_date + timedelta(days=6)
    
    return start_date, end_date


def get_month_start_end(input_date: date):
    start_date = input_date.replace(day=1)
    last_day = monthrange(input_date.year, input_date.month)[1]
    end_date = input_date.replace(day=last_day)
    return start_date, end_date



def month_diff(start_date: date, end_date: date) -> int:
    return (end_date.year - start_date.year) * 12 + end_date.month - start_date.month


def get_month_list_with_names(start_date: date, end_date: date):
    import calendar
    months = []
    current_year = start_date.year
    current_month = start_date.month

    while (current_year < end_date.year) or (current_year == end_date.year and current_month <= end_date.month):
        month_name = calendar.month_name[current_month]
        months.append({
            "year": current_year,
            "month": current_month,
            "month_name": month_name
        })
        # move to next month
        if current_month == 12:
            current_month = 1
            current_year += 1
        else:
            current_month += 1

    return months


def get_all_dates_between(start_date: date, end_date: date):
    delta = (end_date - start_date).days
    return [start_date + timedelta(days=i) for i in range(delta + 1)]

# ---------------------------------------------------------------------------
# Object-level access checks (multi-tenant isolation between agencies)
# ---------------------------------------------------------------------------


def caller_agency(user):
    """Agency of an Agency / Scheduler / Nurse user, or None for other roles."""
    from core.models import User
    if user.role in (User.AGENCY, User.SCHEDULER, User.NURSE):
        return get_linked_agency(user)
    return None


def user_belongs_to_agency(target_user, agency):
    """True if target_user (staff, caregiver, client or the agency itself) is part of `agency`."""
    if not target_user or not agency:
        return False
    agency_user_id = getattr(agency, "user_id", None)
    if target_user.id == agency_user_id:
        return True
    office = getattr(target_user, "office_staff", None)
    if office is not None:
        if office.agency_id == agency.id or office.agencies.filter(id=agency.id).exists():
            return True
    client = getattr(target_user, "client", None)
    if client is not None and client.agency_id == agency.id:
        return True
    return False


def is_office_user(user):
    from core.models import User
    return user is not None and user.role in (User.AGENCY, User.SCHEDULER, User.NURSE)


def same_agency(agency_a, agency_b):
    return agency_a is not None and agency_b is not None and agency_a.id == agency_b.id


def office_owns(user, agency):
    """Caller is Agency/Scheduler/Nurse of exactly this agency."""
    return is_office_user(user) and same_agency(caller_agency(user), agency)


def can_access_user(caller, target_user):
    """A user may access their own records; office users may access users of their agency."""
    if not caller or not target_user:
        return False
    if caller.id == target_user.id:
        return True
    return is_office_user(caller) and user_belongs_to_agency(target_user, caller_agency(caller))


def member_of_agency(user, agency):
    """Caller is office staff of, or a caregiver/client linked to, this agency."""
    return office_owns(user, agency) or user_belongs_to_agency(user, agency)


def geo_distance_feet(point_a, point_b):
    """Great-circle (true ground) distance in feet between two GEOS points.

    The previous implementation measured distance in Web Mercator (EPSG:3857), which
    overstates distances by 1/cos(latitude) (about 30% in New York), wrongly rejecting
    caregivers who are within the allowed EVV radius.
    """
    import math

    def lonlat(p):
        if p.srid and p.srid != 4326:
            p = p.transform(4326, clone=True)
        return p.x, p.y

    lon1, lat1 = lonlat(point_a)
    lon2, lat2 = lonlat(point_b)
    r = 6371008.8  # mean Earth radius in metres
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = phi2 - phi1
    dlmb = math.radians(lon2 - lon1)
    h = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlmb / 2) ** 2
    metres = 2 * r * math.asin(min(1.0, math.sqrt(h)))
    return metres * 3.28084
