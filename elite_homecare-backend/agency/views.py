from django.shortcuts import render
from django.http import HttpResponse
import requests
from ninja.router import Router
from ninja import Schema
# from django.utils import timezone
from core.authorize import multi_auth, cookie_auth
from core.utils import api_response, api_response_with_error, send_notification, save_notification, send_email
from core.models import *
from .filter_schema import (CaregiverFilterSchema, ClientFilterSchema, EligibilityFilterSchema, TaskFilterSchema, ScheduleFilter, VideoFilter,
                            CarePlanFilter, CaregiverFilter, CourseFilterSchema, ComplianceFormFilter, EVVFilterSchema)
from .schema import (OfficeStaffSchema, StaffDocumentsSchema, ClientSchema, MedicalInfoSchema, CarePlanSchema, EligibilitySchema, 
                     CheckListSchema, ToleranceRangeSchema, ScheduleSchema, VideoAddSchema, ChangeScheduleSchema, TaskSchema, 
                     FolderSchema, ComplianceFormSchema, ConnectToAgencySchema, JobPostSchema,CourseSchema,
                     FormSubmissionSchema, ResidenceStatusSchema, CertificateGenerate, ServiceSchema, CourseCategorySchema,
                     ChangeCheckList, EditComplianceFormSchema, DownloadSchema, AttendanceSchema,AttendanceCheckSchema,
                     SaveNoteSchema, PayrollSchema, PayrollEditSchema, SignSchema, AttendanceBreakSchema, EmergencySchedule,
                     ChangeEmergencySchedule, JobApplicationSchema, ReviewCreateIn, TaskUpdateSchema, ChangePasswordSchema,
                     ChangeAttendanceSchema, RadiusSchema, AddEligibilitySchema)
from .utils import (geo_distance_feet, caller_agency, user_belongs_to_agency, office_owns, can_access_user, member_of_agency, generate_strong_password, generate_welcome_email_content, create_user_by_office, get_user
                    , check_related_agency, get_linked_agency, get_month_range)
from ninja import Query
from core.authorize import require_role
from django.core.paginator import Paginator, EmptyPage
from django.contrib.gis.geos import Point
from agency.utils import (add_select_role, update_video_progress, get_popular_courses,
                          get_video_duration_from_s3_url, get_week_dates, get_month_start_end, month_diff, get_month_list_with_names,
                          get_all_dates_between)
from core.errors import handle_errors
from django.db import transaction
from django.utils.translation import gettext as _
from agency.models import (Schedule, Attendance, TrainingVideo, CaregiverTrainingProgress, Task, 
                           PDFForm, PDFFormField, FormFieldResponse, ScheduleDateTime, JobPost,
                           Course, TrainingCertificate, CourseCategory, FilledPDFForm, ScheduleCareplan, Notes, Payroll,
                           AttendanceSession, Characteristic, Review, ReviewCharacteristic, ReviewGoal)
from django.db.models import Q, Count, Sum, Avg, Prefetch
from auth_app.schema import ForgetSchema
import logging
from datetime import timedelta, datetime, date, timezone
from weasyprint import HTML, CSS
from django.template.loader import render_to_string
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from io import BytesIO
from typing import Optional
import threading
from django.contrib.gis.measure import D
from django.contrib.gis.measure import Distance as GeoDistance
from dateutil.relativedelta import relativedelta
from collections import defaultdict

# Create your views here.


logger = logging.getLogger(__name__)

router = Router()



@router.get('/dashboard', auth=multi_auth)
@require_role(["Agency", "Scheduler", "Nurse"])
def dashboard(request):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    patient_count = ClientProfile.objects.filter(agency=agency_profile).count()
    caregiver_count = OfficeProfile.objects.filter(agencies=agency_profile).count()
    emergency_count = Schedule.objects.filter(agency=agency_profile, is_emergency=True).count()
    employee_count = OfficeProfile.objects.filter(agency=agency_profile).count()
    total_shift = Schedule.objects.filter(agency=agency_profile).count()
    schedule = Schedule.objects.filter(agency=agency_profile).order_by("-created_at")[:11]
    if user.role in [User.NURSE, User.SCHEDULER]:
        tasks = Task.objects.filter(assigned_by=agency_profile, assigned_to=user_profile).order_by("-created_at")[:11]
    else:
        tasks = []
    months = [
            "January", "February", "March", "April", "May", "June", 
            "July", "August", "September", "October", "November", "December"
            ]
    client_counts = []
    current_year = datetime.now(timezone.utc).year
    for month in range(1, 13):
        #client = ClientProfile.objects.filter(agency=agency_profile, created_at__month=month, created_at__year=datetime.now(timezone.utc).year).count()
        
        client = ClientProfile.objects.filter(agency=agency_profile, created_at__month=month, created_at__year=current_year).count()
        client_counts.append(client)
    #form_response = FormFieldResponse.objects.filter(created_at__year=datetime.now(timezone.utc).year, form_field__form__uploaded_by=agency_profile)
    form_response = FormFieldResponse.objects.filter(created_at__year=current_year, form_field__form__uploaded_by=agency_profile)
    total_form = form_response.count()
    signed_total_form = form_response.filter(sign_url__isnull=False).count()
    docu_fill_title = ["Completed", "Pending"]
    docu_fill_value = [signed_total_form, total_form]
    return api_response(message=_("success"), status=200, data={
        "name":user_profile.user.full_name,
        "role":user_profile.user.get_role_display(),
        "email":user_profile.user.email,
        "patient_count":patient_count, "caregiver_count":caregiver_count, "emergency_count":emergency_count,
        "employee_count":employee_count,
        "total_shift":total_shift,
        "schedule":[{
                    "id":sche.id,
                    "caregiver_name": getattr(sche.caregiver.user, "full_name", "") if sche.caregiver else None,
                    "client_name": getattr(sche.member.user, "full_name", ""),
                    "start_date": sche.start_date,
                    "end_date": sche.end_date,
                    "status": sche.schedule_status} 
                    for sche in schedule],
        #"year":datetime.now(timezone.utc).year,
        "year":current_year,
        "months":months,
        "client_counts":client_counts,
        "docu_fill_title":docu_fill_title,
        "docu_fill_value":docu_fill_value,
        "task":[task.to_json() for task in tasks if task]
    })


@router.get('/reports', auth=multi_auth)
@require_role(["Agency", "Scheduler", "Nurse"])
def reports(request, start_date:date=datetime.now(timezone.utc).date(), end_date:date=None):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("No Agency Connected"), 400)
    if start_date and end_date:
        start_date = start_date
        end_date = end_date
    else:
        start_date, end_date = get_month_start_end(start_date)
    
    # For Schedule Pie Chart
    schedule = Schedule.objects.filter(start_date__gte=start_date,end_date__lte=end_date, agency=agency_profile)
    schedule_status = []
    schedule_status_value = []
    for i, j in Schedule.SCHEDULE_STATUS:
        schedule_status.append(j)
        sch_value = schedule.filter(schedule_status=j).count()
        schedule_status_value.append(sch_value)
    clients = ClientProfile.objects.filter(agency=agency_profile, created_at__gte=start_date, created_at__lte=end_date)
    # For Eligibility Pie Chart
    eligibility = Eligibility.objects.filter(created_at__gte=start_date, created_at__lte=end_date, user__agency=agency_profile)
    eligibility_status = []
    eligibility_status_value = []
    for i, j in Eligibility.CATEGORY_CHOICE:
        eligibility_status.append(j)
        eligi_value = eligibility.filter(category=j, eligibility_status="Eligible").count()
        eligibility_status_value.append(eligi_value)
    # For Referral Source Pie Chart
    referral_source_status = []
    referral_source_status_value = []
    for i, j in ClientProfile.REFERAL_SOURCE_STATUS:
        referral_source_status.append(j)
        ref_value = clients.filter(referral_source=j).count()
        referral_source_status_value.append(ref_value)
    # For Discharge Pie Chart
    discharge_status = []
    discharge_status_value = []
    for i, j in ClientProfile.DISCHARGE_REASON_STATUS:
        discharge_status.append(j)
        discharge_value = clients.filter(discharge_reason=j).count()
        discharge_status_value.append(discharge_value)

    # print(start_date, end_date)
    difference = month_diff(start_date, end_date)
    # print(difference)
    months = []
    client_counts = []
    caregiver_counts = []
    if difference > 1:
        get_months = get_month_list_with_names(start_date, end_date)
        # print(get_months)
        for key in get_months:
            months.append(key['month_name'])
        
        for month in get_months:
            client = ClientProfile.objects.filter(agency=agency_profile, created_at__month=month["month"], created_at__year=month["year"]).count()
            client_counts.append(client)
            
            caregiver = OfficeProfile.objects.filter(agencies=agency_profile, created_at__month=month["month"], created_at__year=month["year"]).count()
            caregiver_counts.append(caregiver)
    else:
        dates = get_all_dates_between(start_date, end_date)
        for date in dates:
            months.append(date.strftime("%d-%m"))
            client = ClientProfile.objects.filter(agency=agency_profile, created_at__date=date).count()
            caregiver = OfficeProfile.objects.filter(agencies=agency_profile, created_at__date=date).count()
            client_counts.append(client)
            caregiver_counts.append(caregiver)
            
    return api_response(_("Reports Fetched"),data={
        "bar_months":months,
        "bar_client_value":client_counts,
        "bar_caregiver_value":caregiver_counts,
        "schedule_status":schedule_status,
        "schedule_status_value":schedule_status_value,
        "eligibility_status":eligibility_status,
        "eligibility_status_value":eligibility_status_value,
        "referral_source_status":referral_source_status,
        "referral_source_status_value":referral_source_status_value,
        "discharge_status":discharge_status,
        "discharge_status_value":discharge_status_value
    })


@router.patch("/add-user-to-agency", auth=multi_auth)
@handle_errors
@require_role(["Agency", "scheduler", "nurse"])
@transaction.atomic
def connect_to_agency(request, payload:ConnectToAgencySchema):
    user, user_profile = get_user(user_id=request.auth.id, role=request.auth.role)
    if not user and not user_profile:
        return api_response(message=_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    office_profile = OfficeProfile.objects.filter(unique_code=payload.unique_code).first()
    client_profile = ClientProfile.objects.filter(unique_code=payload.unique_code).first()
    if not office_profile and not client_profile:
        return api_response(message=_("Given Unique Code is not associated with any office or client"), status=404)
    if office_profile:
        if office_profile.user.role == User.CAREGIVER:
            office_profile.agencies.add(agency_profile)
        else:
            if office_profile.is_conn_to_agency:
                return api_response(message=_("This office user is already connected to an agency"), status=400)
            office_profile.agency = agency_profile
        office_profile.is_conn_to_agency = True
        # office_profile.connect_date = datetime.now(timezone.utc).date()
        office_profile.connect_date = datetime.now(timezone.utc).date()
        office_profile.save()
    elif client_profile:
        if client_profile.is_conn_to_agency:
            return api_response(message=_("This client is already connected to an agency"), status=400)
        if client_profile.user.role == User.CLIENT:
            client_profile.agency = agency_profile
        client_profile.is_conn_to_agency = True
        #client_profile.connect_date = datetime.now(timezone.utc).date()
        client_profile.connect_date = datetime.now(timezone.utc).date()
        client_profile.save()
    return api_response(message=_("Member Connected to Agency Successfully"), data=office_profile.to_json() if office_profile else client_profile.to_json() if client_profile else {})



@router.get("/service-list")
@handle_errors
def service_list(request):
    services = Service.objects.all().order_by("-created_at")
    return api_response(_("Service Fetched"), data=[service.to_json() for service in services if service ])


@router.get("/get-users", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def user_list(request, filters:CaregiverFilterSchema = Query(), page: int = 1, page_size: int = 5):
    try:
        # Get the user with agency role
        agency_user = User.objects.get(id=request.auth.id, role=request.auth.role)
        agency_profile = get_linked_agency(agency_user)
        # Get the agency profile

        # Get caregivers connected to this agency
        caregivers = OfficeProfile.objects.filter(agencies=agency_profile).order_by("-connect_date", "-created_at")
        # other staffs
        other_staff = OfficeProfile.objects.filter(agency=agency_profile).order_by("-created_at")
        all_users = caregivers | other_staff
        # caregivers = User.objects.filter(role=4).order_by("-created_at")
        all_users_with_filter = filters.filter(all_users)
        paginator = Paginator(all_users_with_filter, page_size)
        paginated_user = paginator.get_page(page)
        pagination = {
            "page": page,
            "page_size": page_size,
            "total_pages": paginator.num_pages,
            "total_items": paginator.count,
        }
        json_with_paginate = [user.user.to_json_user() for user in paginated_user]
        json_with_paginate = {
            "users": json_with_paginate,
            "pagination": pagination, 
        }
        return api_response(message=_("Successfull"), status=200, data=json_with_paginate)
    except Exception as e:
        return print(e)


@router.post("/add-user", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_user(request, payload:OfficeStaffSchema):
  
    first_name = payload.name.split(" ")[0]
    last_name = " ".join(payload.name.split(" ")[1:])
    password = generate_strong_password()
    role = add_select_role(payload.role)

    if not role:
        return api_response(message=_("Entered role is not in belongs to user"), status=400)
    
    user = create_user_by_office(first_name, last_name, role, password, payload)
    if not user:      
        return api_response(message=_("User Not Created"), status=400)
    if payload.date_of_birth:   
        user.date_of_birth = payload.date_of_birth
    if payload.social_security_no:
        user.social_security_no = payload.social_security_no
    if payload.user_description:
        user.user_description = payload.user_description

    user.save()
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency = get_linked_agency(user_obj)
    if role == 4:
        user_profile = OfficeProfile.objects.create(user=user)
        user_profile.agencies.add(agency)
    elif role == 2 or role == 3:
        user_profile = OfficeProfile.objects.create(user=user, agency = agency)
    user_profile.is_conn_to_agency = True
    if payload.rating:
        user_profile.rating = payload.rating
    if payload.current_experience:
        user_profile.current_experience = payload.current_experience
    if payload.total_experience:
        user_profile.total_experience = payload.total_experience
    if payload.licence_type:
        user_profile.licence_type = payload.licence_type
    if payload.licence_number:
        user_profile.licence_number = payload.licence_number
    if payload.rate_per_hour:
        user_profile.rate_per_hour = payload.rate_per_hour
    if payload.hobbies:
        user_profile.hobbies = payload.hobbies
    if payload.long_term_goal:
        user_profile.long_term_goal = payload.long_term_goal
    if payload.emergency_contact_name:
        user_profile.emergency_contact_name = payload.emergency_contact_name
    if payload.emergency_contact_number:
        user_profile.emergency_contact_number = payload.emergency_contact_number
    if payload.emergency_contact_name_one:
        user_profile.emergency_contact_name_one = payload.emergency_contact_name_one
    if payload.emergency_contact_number_one:
        user_profile.emergency_contact_number_one = payload.emergency_contact_number_one
    if payload.emergency_contact_name_two:
        user_profile.emergency_contact_name_two = payload.emergency_contact_name_two
    if payload.emergency_contact_number_two:
        user_profile.emergency_contact_number_two = payload.emergency_contact_number_two
    if payload.emergency_contact_name_three:
        user_profile.emergency_contact_name_three = payload.emergency_contact_name_three
    if payload.emergency_contact_number_three:
        user_profile.emergency_contact_number_three = payload.emergency_contact_number_three
    if payload.date_of_hire:
        user_profile.date_of_hire = payload.date_of_hire
    if payload.total_services:
        user_profile.total_services = payload.total_services
    user_profile.connect_date = datetime.now(timezone.utc).date()
    user_profile.save()
    email = user.email

    html_message, plain_message = generate_welcome_email_content(payload.name, payload.email, password)

    send_email(
        subject="Your Account Has Been Created",
        message=plain_message,
        from_email=None,
        html_message=html_message,
        recipient_list=[email],
    )
    return api_response(message=_("User added successfully"), data=user.to_json())


@router.patch("/edit-user/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def edit_user(request, payload: OfficeStaffSchema, user_id):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    user_profile = OfficeProfile.objects.filter(user=user).first()
    check_user = check_related_agency(user_profile, agency_profile)
    # print(check_user)
    # if not check_user:
    #     return api_response(message=_("User does not belong to your agency"), status=404)
    
    if user.role == User.CAREGIVER:
        agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    

    data = payload.dict()
    role = add_select_role(data.pop("role", payload.role))
    if not role:
        return api_response(_("Given role not belongs"), status=404)

    if user.role != role:
        if role == User.CAREGIVER:
            user_profile.agencies.add(agency_profile)
            user.role = role
            user_profile.agency = None
        elif role == User.NURSE or payload.role == User.SCHEDULER:
            user_profile.agency = agency_profile
            user_profile.agencies.clear()
            user.role = role
    

    if "name" in data:
        full_name = data.pop("name", payload.name)
        first_name = full_name.split(" ")[0]
        last_name = " ".join(full_name.split(" ")[1:])
        user.first_name = first_name
        user.last_name = last_name
        
        
    if "emergency_contact_name" in data:
        user_profile.emergency_contact_name_one = data.pop("emergency_contact_name")
    if "emergency_contact_number" in data:
        user_profile.emergency_contact_number_one = data.pop("emergency_contact_number")
    
    if "emergency_contact_name_one" in data:
        user_profile.emergency_contact_name_one = data.pop("emergency_contact_name_one")
    if "emergency_contact_number_one" in data:
        user_profile.emergency_contact_number_one = data.pop("emergency_contact_number_one")
    if "emergency_contact_name_two" in data:
        user_profile.emergency_contact_name_two = data.pop("emergency_contact_name_two")
    if "emergency_contact_number_two" in data:
        user_profile.emergency_contact_number_two = data.pop("emergency_contact_number_two")
    if "emergency_contact_name_three" in data:
        user_profile.emergency_contact_name_three = data.pop("emergency_contact_name_three")
    if "emergency_contact_number_three" in data:
        user_profile.emergency_contact_number_three = data.pop("emergency_contact_number_three")
    
    if data.get("profile_picture_url"):
        user.profile_picture_url = data.pop("profile_picture_url", user.profile_picture_url)
        
    
    # Set the other user fields from the payload data
    user.phone = data.pop("phone", user.phone)
    user.date_of_birth = data.pop("date_of_birth", user.date_of_birth)
    user.email = data.pop("email", user.email)
    user.state = data.pop("state", user.state)
    user.city = data.pop("city", user.city)
    user.zipcode = data.pop("zipcode", user.zipcode)
    user.location = Point(data.pop("lon", user.location.x), data.pop("lat", user.location.y))
    user.street_address = data.pop("street_address", user.street_address)
    user.social_security_no = data.pop("social_security_no", user.social_security_no)
    user.country = data.pop("country", user.country)
    user.gender = data.pop("gender", user.gender)
    if payload.user_description:
        user.user_description = payload.user_description
    user.social_security_no = data.pop("social_security_no", user.social_security_no)
    
    user.save()
    

    for key, value in data.items():
        if hasattr(user_profile, key): 
            setattr(user_profile, key, value)
    
    user_profile.save()

    return api_response(
        message=_("Update Successfully"),
        status=200,
        data={
            "user": user.to_json(),
            "personal_info": user_profile.to_json()
        }
    )


@router.get("/view-user/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def view_user(request, user_id):
    # print(request.auth)
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 404)
    try:
        user = User.objects.filter(id=user_id).first()
        if not user:
            return api_response(message=_("User Not Found"), status=404)
        if user.role == 1:
            user_profile = AgencyProfile.objects.filter(user=user).first()
        elif user.role == 2 or user.role == 3 or user.role == 4:
            user_profile = OfficeProfile.objects.filter(user=user).first()
        
        check_user = check_related_agency(user_profile, agency_profile)
        # print(check_user)
        # if not check_user:
        #     return api_response(message=_("User does not belong to your agency"), status=404)
        

        return api_response(message=_("Successfull"),data={'user':user.to_json() if user else {}, 
                                        "profile":user_profile.to_json() if user_profile else {}
                                        })
    except Exception as e:
        return print(e)
    
    
@router.delete("/delete-user/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def delete_user(request,user_id):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    if user.role == 2 or user.role == 3 or user.role == 4:
        user_profile = OfficeProfile.objects.filter(user=user.id).first()
    elif user.role == 5:
        user_profile = ClientProfile.objects.filter(user=user.id).first()
    check_user = check_related_agency(user_profile, agency_profile)
    # print(check_user)
    if not check_user:
        return api_response(message=_("User is not belongs to your agency"), status=404)
    if user_profile:
        user_profile.delete()
    user.delete()
    return api_response(message=_("User Delete succssfully"))



@router.post("/remove-user-from-agency/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def remove_user_from_agency(request, user_id):

    # Logged-in user's agency
    logged_in_user = User.objects.filter(id=request.auth.id).first()
    agency = get_linked_agency(logged_in_user)

    if not agency:
        return api_response(message="Agency not found", status=400)

    # Target user
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message="User not found", status=404)

    # -------- CAREGIVER / NURSE / SCHEDULER --------
    if user.role in [User.NURSE, User.SCHEDULER, User.CAREGIVER]:

        profile = OfficeProfile.objects.filter(user=user).first()
        if not profile:
            return api_response(message="Profile not found", status=404)

        # Caregiver (ManyToMany)
        if user.role == User.CAREGIVER:
            if not profile.agencies.filter(id=agency.id).exists():
                return api_response(message="User not linked to your agency", status=400)
            
            # Schedule.objects.filter(
            #     caregiver=profile,
            #     agency=agency
            # ).delete()

            profile.agencies.remove(agency)

            # Optional: update connection count
            
            count = profile.agencies.count()

            profile.no_of_agency_conn = count
            profile.is_conn_to_agency = count > 0

            profile.save()

        # Nurse / Scheduler (ForeignKey)
        else:
            if profile.agency != agency:
                return api_response(message="User not linked to your agency", status=400)
            
            # Schedule.objects.filter(
            #     member=profile,
            #     agency=agency
            # ).delete()

            profile.agency = None
            profile.is_conn_to_agency = False
            profile.save()

    # -------- CLIENT --------
    elif user.role == User.CLIENT:

        profile = ClientProfile.objects.filter(user=user).first()
        if not profile:
            return api_response(message="Profile not found", status=404)

        if profile.agency != agency:
            return api_response(message="User not linked to your agency", status=400)

        profile.agency = None
        profile.is_conn_to_agency = False
        profile.save()

    else:
        return api_response(message="Invalid user role", status=400)

    return api_response(message="User removed from agency successfully")





@router.get("/category/{category_name}/folder", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def view_folders(request, category_name, page:int=1, page_size:int=5):
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if isinstance(category_name, str):
        category_name = category_name
    else:
        category_name = str(category_name)
    if category_name.lower() not in ['personal', 'health', 'records', 'assessments']:
        return api_response(_("No Category Found kindly change category type"), status=400)
    folders = FolderName.objects.filter(category=category_name, agency=agency_profile).order_by("-created_at")
    paginator = Paginator(folders, page_size)
    paginated_folder = paginator.get_page(page)
    paginated_folder_data = [page_data.to_json() for page_data in paginated_folder]
    pagination = {
            "page": page,
            "page_size": page_size,
            "total_pages": paginator.num_pages,
            "total_items": paginator.count,
        }
    return api_response(message=_("Folder Fetched Successfully"), data={"folders":paginated_folder_data, "pagination":pagination})

    
@router.post("/category/{category_name}/folder", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_folder(request, category_name, payload:FolderSchema):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    if isinstance(category_name, str):
        category_name = category_name
    else:
        category_name = str(category_name)
    if category_name.lower() not in ['personal', 'health', 'records', 'assessments']:
        return api_response(_("No Category Found kindly change category type"), status=400)
    if not FolderName.objects.filter(name=payload.name, category=category_name, agency=agency_profile).exists():
        folder = FolderName.objects.create(name=payload.name, category=category_name, agency=agency_profile)
        return api_response(message=_("Folder Added Successfully"), data=folder.to_json())
    else:
        return api_response(message=_("Folder Already Exist"), status=409)


@router.patch("/category/{category_name}/folder/{folder_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def edit_folder(request, payload:FolderSchema, category_name, folder_id):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    if isinstance(category_name, str):
        category_name = category_name
    else:
        category_name = str(category_name)
    if category_name.lower() not in ['personal', 'health', 'records', 'assessments']:
        return api_response(_("No Category Found kindly change category type"), status=400)
    folder = FolderName.objects.filter(id=folder_id).first()
    if not folder:
        return api_response(_("Folder Not Found"), status=404)
    if FolderName.objects.filter(name=payload.name, category=category_name, agency=agency_profile).exists():
        return api_response(message=_("Folder Already Exist"), status=409)
    folder.name = payload.name
    folder.category = category_name
    folder.save()
    return api_response(message=_("Folder Updated Successfully"), data=folder.to_json())


@router.delete("/category/{category_name}/folder/{folder_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def delete_folder(request, category_name, folder_id):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if isinstance(category_name, str):
        category_name = category_name
    else:
        category_name = str(category_name)
    if category_name.lower() not in ['personal', 'health', 'records', 'assessments']:
        return api_response(_("No Category Found kindly change category type"), status=400)
    folder = FolderName.objects.filter(id=folder_id, category=category_name, agency=agency_profile).first()
    if not folder:
        return api_response(message=_("Folder Not Found"), status=404)
    StaffDocuments.objects.filter(folder=folder).delete()
    Records.objects.filter(folder=folder).delete()
    folder.delete()
    return api_response(message=_("Folder Deleted Successfully"))


@router.get("/category/{category_name}/folder/{folder_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def view_folder(request, category_name, folder_id, page: int = 1, page_size: int = 5, user_id: str = None):
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if isinstance(category_name, str):
        category_name = category_name
    else:
        category_name = str(category_name)
    if category_name.lower() not in ['personal', 'health', 'records', 'assessments']:
        return api_response(_("No Category Found kindly change category type"), status=400)
    folder = FolderName.objects.filter(id=folder_id, category=category_name, agency=agency_profile).first()
    if not folder:
        return api_response(message=_("Folder Not Found"), status=404)

    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    
    documents = []
    if user.role in [User.CAREGIVER, User.SCHEDULER, User.NURSE]:
        office_profile = OfficeProfile.objects.filter(user=user).first()
        documents = StaffDocuments.objects.filter(folder=folder, user=office_profile).order_by("-created_at") if office_profile else []
    elif user.role == User.CLIENT:
        user_profile = ClientProfile.objects.filter(user=user).first()
        if not user_profile:
            return api_response(message=_("User Profile Not Found"), status=404)
        documents = Records.objects.filter(folder=folder, user=user_profile).order_by("-created_at") if user_profile else []
    paginator = Paginator(documents, page_size)
    page_number = paginator.get_page(page)
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    documents_list = [doc.to_json() for doc in page_number]
    return api_response(message=_("Folder Found"), data={
        # "category": category.to_json(),
        "folder": folder.to_json(),
        "documents": documents_list,
        "pagination": pagination
    })


@router.post("/category/{category_name}/folder/{folder_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_document(request, payload: StaffDocumentsSchema,category_name, folder_id, user_id:str=None):
    # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if isinstance(category_name, str):
        category_name = category_name
    else:
        category_name = str(category_name)
    if category_name.lower() not in ['personal', 'health', 'records', 'assessments']:
        return api_response(_("No Category Found kindly change category type"), status=400)
    folder = FolderName.objects.filter(id=folder_id, category=category_name, agency=agency_profile).first()
    if not folder:
        return api_response(message=_("Folder Not Found"), status=404)
    
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    user_profile = OfficeProfile.objects.filter(user=user.id).first()
    if user.role in [User.CAREGIVER, User.SCHEDULER, User.NURSE]:
        user_profile = OfficeProfile.objects.filter(user=user).first()
        if not StaffDocuments.objects.filter(user=user_profile, document_name=payload.document_name).exists():
            staff_document = StaffDocuments.objects.create(user=user_profile, folder=folder, 
                                                        document_url=payload.document_url, 
                                                        document_name=payload.document_name,
                                                        document_size=payload.document_size)
        else:
            return api_response(message=_("Document name already exist"), status=409)
    
    elif user.role == User.CLIENT:
        user_profile = ClientProfile.objects.filter(user=user).first()
        if not Records.objects.filter(user=user_profile, document_name=payload.document_name).exists():
            client_record = Records.objects.create(user=user_profile, document_url=payload.document_url, 
                                                        document_name=payload.document_name,
                                                        document_size=payload.document_size, folder=folder)
        else:
            return api_response(message=_("Document name already exist"), status=409)
    
    return api_response(message=_("Document Added Successfully"), 
                        data={})


@router.get("/global-checklist", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def global_checklist(request, page:int=1, page_size:int=5):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    global_checklist = GlobalCheckList.objects.filter(agency=agency_profile).order_by("-created_at")
    paginator = Paginator(global_checklist, page_size)
    try:
        paginated_data = paginator.page(page)
    except:
        paginated_data = []
    paginated_json_data = [checklist.to_json() for checklist in paginated_data if checklist]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Fetched Successfully"), data={
        "paginated_json_data":paginated_json_data,
        "pagination":pagination,
    })


@router.post("/global-checklist", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def global_checklist(request, payload:CheckListSchema):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    GlobalCheckList.objects.create(agency=agency_profile, check_point=payload.checklist)
    return api_response(_("Added Successfully"))


@router.get("/client-list", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def client_list(request, filters: ClientFilterSchema = Query(), page: int = 1, page_size: int = 5):
    try:
        # Get the user with agency role
        # agency_user = User.objects.get(id=request.auth.id, role=request.auth.role)
        user_obj = User.objects.filter(id=request.auth.id).first()
        agency_profile = get_linked_agency(user_obj)
        # Get the agency profile

        # Get caregivers connected to this agency
        clients = ClientProfile.objects.filter(agency=agency_profile).order_by("-connect_date","-created_at")
        all_clients_with_filter = filters.filter(clients)
        paginator = Paginator(all_clients_with_filter, page_size)
        paginated_client = paginator.get_page(page)
        json_with_paginate = [client.to_json() for client in paginated_client]
        pagination = {
            "page": page,
            "page_size": page_size,
            "total_pages": paginator.num_pages,
            "total_items": paginator.count,
        }
        json_with_paginate = {
            "clients": json_with_paginate,
            "pagination": pagination
        }
        return api_response(message=_("Successfull"), status=200, data=json_with_paginate)
    except Exception as e:
        return None
    
    
@router.post("/add-client", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_client(request, payload: ClientSchema):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency = get_linked_agency(user_obj)
    first_name = payload.name.split(" ")[0]
    last_name = " ".join(payload.name.split(" ")[1:])       
    password = generate_strong_password()
    role = User.CLIENT
    user = create_user_by_office(first_name, last_name, role, password, payload)
    if not user:      
        return api_response(message=_("User Not Created"), status=400)
    if payload.date_of_birth:   
        user.date_of_birth = payload.date_of_birth
    if payload.user_description:
        user.user_description = payload.user_description
    
    user.save()
    # agency = AgencyProfile.objects.get(user = request.auth.id)
    user_profile = ClientProfile.objects.create(user=user, agency = agency)
    user_profile.is_conn_to_agency = True
    if payload.referal_source:
        user_profile.referral_source = payload.referal_source
    if payload.payer_source:
        user_profile.payer_source = payload.payer_source
    if payload.weekly_hours:
        user_profile.weekly_hour = payload.weekly_hours
    if payload.ideal_schedule:
        user_profile.ideal_schedule = payload.ideal_schedule
    if payload.is_smoking:
        user_profile.is_smoking = payload.is_smoking
    if payload.no_family_members:
        user_profile.no_family_member = payload.no_family_members
    if payload.first_time_agency:
        user_profile.first_time_agency = payload.first_time_agency
    if payload.prior_agency_expe:
        user_profile.prior_agency_expe = payload.prior_agency_expe
    if payload.emergency_contact_name:
        user_profile.emergency_contact_name = payload.emergency_contact_name
    if payload.emergency_contact_number:
        user_profile.emergency_contact_number = payload.emergency_contact_number
        
        
    if payload.emergency_contact_name_one:
        user_profile.emergency_contact_name_one = payload.emergency_contact_name_one
    if payload.emergency_contact_number_one:
        user_profile.emergency_contact_number_one = payload.emergency_contact_number_one
    if payload.emergency_contact_name_two:
        user_profile.emergency_contact_name_two = payload.emergency_contact_name_two
    if payload.emergency_contact_number_two:
        user_profile.emergency_contact_number_two = payload.emergency_contact_number_two
    if payload.emergency_contact_name_three:
        user_profile.emergency_contact_name_three = payload.emergency_contact_name_three
    if payload.emergency_contact_number_three:
        user_profile.emergency_contact_number_three = payload.emergency_contact_number_three
        
        
    user_profile.connect_date = datetime.now(timezone.utc).date()
    user_profile.save()
    email = user.email
    html_message, plain_message = generate_welcome_email_content(payload.name, payload.email, password)
    send_email(            
        subject="Your Account Has Been Created",
        message=plain_message,
        from_email=None,
        recipient_list=[email],
        html_message=html_message,
    )
    return api_response(message=_("Client added successfully"), data=user.to_json())


@router.get("/view-client/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def view_client(request, user_id):
    try:
        # agency_user, agency_profile = get_user(request.auth.id, request.auth.role)
        user_obj = User.objects.filter(id=request.auth.id).first()
        agency_profile = get_linked_agency(user_obj)
        user = User.objects.filter(id=user_id).first()
        if not user:
            return api_response(message=_("User Not Found"), status=404)
        user_profile = ClientProfile.objects.filter(user=user).first()
        if not user_profile:
            return api_response(message=_("User Profile Not Found"), status=404)
        checklist = []

        medical_info = Medical_Info.objects.filter(user=user_profile).order_by("-created_at")
        careplan = CarePlan.objects.filter(user=user_profile).order_by("-created_at")
        global_checklist = GlobalCheckList.objects.filter(agency=agency_profile).exclude(id__in=Checklist.objects.filter(user=user_profile, 
                                                            ref_checkpoint__isnull=False).values_list('ref_checkpoint', flat=True)).order_by("-created_at")
        client_checklist = Checklist.objects.filter(user=user_profile).order_by("-created_at") 
        checklist.append(client_checklist)
        checklist.append(global_checklist)
        return api_response(message=_("Successfull"),data={'user':user.to_json() if user else {}, 
                                                           "profile":user_profile.to_json() if user_profile else {},
                                                            "medical_info":[med.to_json() for med in medical_info] if medical_info else [],
                                                            "careplan":[care.to_json() for care in careplan] if careplan else [], 
                                                            "checklist": [i.to_json() for check in checklist if check for i in check] if checklist else [],
                                                            })
    except Exception as e:
        return print(e)
    

@router.patch("/edit-client/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def edit_client(request, payload: ClientSchema, user_id):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    
    user_profile = ClientProfile.objects.filter(user=user.id).first()
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    
    data = payload.dict()
    
    if "name" in data:
        full_name = data.pop("name", payload.name)
        first_name = full_name.split(" ")[0]
        last_name = " ".join(full_name.split(" ")[1:])
        user.first_name = first_name
        user.last_name = last_name
    
    if data.get("profile_picture_url"):
        user.profile_picture_url = data.pop("profile_picture_url", user.profile_picture_url)

    # Set the other user fields from the payload data
    user.phone = data.pop("phone", user.phone)
    user.date_of_birth = data.pop("date_of_birth", user.date_of_birth)
    user.email = data.pop("email", user.email)
    user.state = data.pop("state", user.state)
    user.city = data.pop("city", user.city)
    user.zipcode = data.pop("zipcode", user.zipcode)
    user.location = Point(data.pop("lon", user.location.x), data.pop("lat", user.location.y))
    user.street_address = data.pop("street_address", user.street_address)
    #user.social_security_no = data.pop("social_security_no", user.social_security_no)
    user.country = data.pop("country", user.country)
    user.gender = data.pop("gender", user.gender)
    user.user_description = data.pop("user_description", user.user_description)
    user.social_security_no = data.pop("social_security_no", user.social_security_no)
    user.save()
    
    # Explicitly handle profile fields with field name mappings
    # Map schema field names to model field names
    if "referal_source" in data:
        user_profile.referral_source = data.pop("referal_source")
    if "payer_source" in data:
        user_profile.payer_source = data.pop("payer_source")
    if "weekly_hours" in data:
        user_profile.weekly_hour = data.pop("weekly_hours")
    if "ideal_schedule" in data:
        user_profile.ideal_schedule = data.pop("ideal_schedule")
    if "is_smoking" in data:
        user_profile.is_smoking = data.pop("is_smoking")
    if "no_family_members" in data:
        user_profile.no_family_member = data.pop("no_family_members")
    if "first_time_agency" in data:
        user_profile.first_time_agency = data.pop("first_time_agency")
    if "prior_agency_expe" in data:
        user_profile.prior_agency_expe = data.pop("prior_agency_expe")
    if "is_discharge" in data:
        user_profile.is_discharge = data.pop("is_discharge")
    if "discharge_reason" in data:
        user_profile.discharge_reason = data.pop("discharge_reason")
    if "discharge_note" in data:
        user_profile.discharge_note = data.pop("discharge_note")
    if "emergency_contact_name" in data:
        user_profile.emergency_contact_name = data.pop("emergency_contact_name")
    if "emergency_contact_number" in data:
        user_profile.emergency_contact_number = data.pop("emergency_contact_number")
        
        
    if "emergency_contact_name_one" in data:
        user_profile.emergency_contact_name_one = data.pop("emergency_contact_name_one")
    if "emergency_contact_number_one" in data:
        user_profile.emergency_contact_number_one = data.pop("emergency_contact_number_one")
    if "emergency_contact_name_two" in data:
        user_profile.emergency_contact_name_two = data.pop("emergency_contact_name_two")
    if "emergency_contact_number_two" in data:
        user_profile.emergency_contact_number_two = data.pop("emergency_contact_number_two")
    if "emergency_contact_name_three" in data:
        user_profile.emergency_contact_name_three = data.pop("emergency_contact_name_three")
    if "emergency_contact_number_three" in data:
        user_profile.emergency_contact_number_three = data.pop("emergency_contact_number_three")
    
    
    # Handle any remaining fields generically
    for key, value in data.items():
        if hasattr(user_profile, key): 
            setattr(user_profile, key, value)
    
    user_profile.save()
    return api_response(message=_("Update Successfully"), status=200, data={'user':user.to_json() if user else {}, "profile":user_profile.to_json() if user_profile else {}})
    

@router.post("/add-medical-diagnosis/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_medical_diagnosis(request, user_id, payload: MedicalInfoSchema):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    data = payload.dict()
    user_profile = ClientProfile.objects.get(user=user.id)
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    medical_info = Medical_Info.objects.create(user=user_profile)
    for key, value in data.items():
        if hasattr(medical_info, key): 
            setattr(medical_info, key, value)
    medical_info.save() 
    
    for i in range(len(Eligibility.CATEGORY_CHOICE)):
        Eligibility.objects.create(date=datetime.now(timezone.utc).date(), user=user_profile, diagnosis=medical_info, eligibility_status="Ineligible", category=Eligibility.CATEGORY_CHOICE[i][0])      
    
    return api_response(message=_("Medical Info Added Successfully"), data=medical_info.to_json())


@router.post("/add-eligibility/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_eligibility(request, user_id, payload: AddEligibilitySchema):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    data = payload.dict()
    user_profile = ClientProfile.objects.get(user=user.id)
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    eligibility = Eligibility.objects.create(user=user_profile)
    for key, value in data.items():
        if hasattr(eligibility, key): 
            setattr(eligibility, key, value)
    eligibility.save() 
    
    return api_response(message=_("Medical Info Added Successfully"), data=eligibility.to_json())


@router.get("/view-eligibility/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def view_eligibility(request, user_id, filters:EligibilityFilterSchema = Query(), page: int = 1, page_size: int = 5):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    user_profile = ClientProfile.objects.filter(user=user).first()
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    eligibility = Eligibility.objects.filter(user=user_profile).order_by("-created_at")
    eligible_with_filter = filters.filter(eligibility)
    paginator = Paginator(eligible_with_filter, page_size)
    paginated_eligible = paginator.get_page(page)
    json_with_paginate = [eligible.to_json() for eligible in paginated_eligible]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(data={
        "eligibility":json_with_paginate,
        "pagination":pagination
    })
    

@router.patch("/edit-eligibility/{eligible_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def edit_eligibility(request, eligible_id, payload:EligibilitySchema):
    
    eligibility = Eligibility.objects.filter(id=eligible_id).first()
    if not eligibility:
        return api_response(message=_("Eligibility Not Found"), status=404)
    
    if payload.eligibility_status not in ["Eligible", "Ineligible"]:
        return api_response(_("Eligibility status is not there"), status=400)
    
    if payload.eligibility_status:
        eligibility.eligibility_status = payload.eligibility_status
    eligibility.save()
    return api_response(message=_("Eligibility Updated Successfully"))
        


# @router.get("/view-care-plan/{user_id}", auth=multi_auth)
# @require_role(["Agency", "Client"])
# @handle_errors
# def view_care_plan(request, user_id):
#     user = User.objects.filter(id=user_id).first()
#     if not user:
#         return api_response(message=_("User Not Found"), status=404)
#     user_profile = ClientProfile.objects.get(user=user.id)
#     if not user_profile:
#         return api_response(message=_("User Profile Not Found"), status=404)
#     care_plan = CarePlan.objects.filter(user=user_profile)
#     care_plan_list = [care_plan.to_json() for care_plan in care_plan]
#     if not care_plan:
#         return api_response(message=_("Care Plan Not Found"), status=404)
#     return api_response(message=_("Care Plan Found"), data=care_plan_list)



@router.post("/add-care-plan/{user_id}", auth=multi_auth)
@require_role(["Agency", "Client", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_care_plan(request, user_id, payload: CarePlanSchema):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    data = payload.dict()
    user_profile = ClientProfile.objects.get(user=user.id)
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    # print(data)
    service = Service.objects.filter(id=payload.service_id).first()
    if not service:
        return api_response(_("Service Not Found"), status=404)
    if not CarePlan.objects.filter(user=user_profile, service=service).exists():
        care_plan = CarePlan.objects.create(user=user_profile, service=service)
        for key, value in data.items():
            if hasattr(care_plan, key): 
                setattr(care_plan, key, value)
        care_plan.save()
    else:
        return api_response(message=_("Care plan already exist"), status=404)
    return api_response(message=_("Care Plan Added Successfully"), data=care_plan.to_json())


@router.patch("/edit-care-plan/{careplan_id}", auth=multi_auth)
@require_role(["Agency", "Client", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def edit_care_plan(request, careplan_id, payload: CarePlanSchema):
    care_plan = CarePlan.objects.filter(id=careplan_id).first()
    if not care_plan or not care_plan.user or not can_access_user(request.auth, care_plan.user.user):
        return api_response(_("Careplan Not Found"), status=404)
    data = payload.dict()
    service = Service.objects.filter(id=payload.service_id).first()
    if not service:
        return api_response(_("Service Not Found"), status=404)
    data["service"] = service
    # logger.info(f"{data}#################################")
    for key, value in data.items():
        if hasattr(care_plan, key): 
            setattr(care_plan, key, value)
    care_plan.save()
    return api_response(message=_("Careplan Update Successfull"), data=care_plan.to_json())
    


@router.post("/add-check-list/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_checklist(request, user_id, payload:CheckListSchema):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    user_profile = ClientProfile.objects.filter(user=user).first()
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    
    checklist = Checklist.objects.create(user=user_profile, check_point=payload.checklist)
    
    return api_response(message=_("Checklist Added Successfully"), data=checklist.to_json() if checklist else {})


@router.patch("/change-check-list/{user_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def change_check_list(request, user_id, payload:ChangeCheckList, checklist_id: Optional[str] = None):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    user_profile = ClientProfile.objects.filter(user=user).first()
    if not user_profile:
        return api_response(message=_("User Profile Not Found"), status=404)
    if checklist_id:
        check_list = Checklist.objects.filter(id=checklist_id).first()
    if not check_list:
        global_checklist = GlobalCheckList.objects.filter(id=checklist_id).first()
        check_list = Checklist.objects.create(ref_checkpoint=global_checklist, check_point=global_checklist.check_point, user=user_profile)
    if not check_list:
        return api_response(_("Checklist Not Found"), status=404)
    check_list.is_completed = payload.is_completed
    check_list.save()
    return api_response(_("Checklist Status Changed"))


@router.patch("/tolerance-range/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def set_tolerance_range(request, user_id, payload:ToleranceRangeSchema):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(message=_("User Not Found"), status=404)
    
    user_profile = ClientProfile.objects.filter(user=user).first()
    if not user_profile:
        return api_response(_("User Profile Not Found"), status=404)
    if payload.tolerance_distance_for_evv:
        user_profile.tolerance_distance_for_evv = payload.tolerance_distance_for_evv
        
    user_profile.save()
    return api_response(_("Tolerance for EVV added successfull"), data={"tolerance_range": str(user_profile.tolerance_distance_for_evv)+"ft"})


# Start For Schedule Related

@router.get("/clients", auth=multi_auth)
@require_role(["Agency", "Nurse", "Scheduler"])
@handle_errors
def clients(request):
    # agency_user = User.objects.filter(id=request.auth.id).first()
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(message=_("Agency Not Found"), status=404)
    # agency_profile = agency_user.agency

    # Get caregivers connected to this agency
    clients = ClientProfile.objects.filter(agency=agency_profile).exclude(user=user_obj).order_by("-created_at")
    
    return api_response(message=_("Successfully fetched"), 
                        data=[{"client_name":client.user.full_name, "id":client.id,"user_id":client.user.id if client else None,
                               "gender":client.user.gender,
                               "profile_picture_url":client.user.profile_picture_url,
                               "role":client.user.get_role_display()
                               } for client in clients])
    
    
        
@router.get("/office-staff", auth=multi_auth)
@require_role(["Agency", "Nurse", "Scheduler"])
@handle_errors
def office_staffs(request):
        # Get the user with agency role
        user_obj = User.objects.filter(id=request.auth.id).first()
        agency_profile = get_linked_agency(user_obj)
        if not agency_profile:
            return api_response(message=_("Agency Not Found"), status=404)
        # Get the agency profile

        # Get caregivers connected to this agency
        caregivers = OfficeProfile.objects.filter(Q(agencies=agency_profile) | Q(agency=agency_profile)).exclude(user=user_obj).order_by("-created_at")
        
        return api_response(message=_("Successfully fetched"), 
                        data=[{"name":caregiver.user.full_name, "id":caregiver.id,"user_id":caregiver.user.id if caregiver else None,
                               "gender":caregiver.user.gender,
                               "profile_picture_url":caregiver.user.profile_picture_url,
                               "role":caregiver.user.get_role_display()
                               } for caregiver in caregivers])


@router.get("/caregiver-list", auth=multi_auth)
@require_role(["Agency", "Nurse", "Scheduler"])
@handle_errors
def caregiver_list(request):
        # Get the user with agency role
        user_obj = User.objects.filter(id=request.auth.id).first()
        agency_profile = get_linked_agency(user_obj)
        if not agency_profile:
            return api_response(message=_("Agency Not Found"), status=404)
        # Get the agency profile

        # Get caregivers connected to this agency
        caregivers = OfficeProfile.objects.filter(Q(agencies=agency_profile)).exclude(user=user_obj).order_by("-created_at")
        
        return api_response(message=_("Successfully fetched"), 
                        data=[{"name":caregiver.user.full_name, "id":caregiver.id,"user_id":caregiver.user.id if caregiver else None,
                               "profile_picture_url":caregiver.user.profile_picture_url,
                               "role":caregiver.user.get_role_display()
                               } for caregiver in caregivers])
        
        

# @router.get("/services/{user_id}", auth=multi_auth)
# @require_role(["Agency"])
# @handle_errors
# def services(request, user_id):
#     user_profile = ClientProfile.objects.filter(id=user_id).first()
#     careplans = CarePlan.objects.filter(user=user_profile)
#     return api_response(message=_("Successfully fetched"), data=[{"careplan":careplan.care_plan, "careplan_id":careplan.id} for careplan in careplans])


@router.get("/view-all-schedule", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def view_all_schedule(request, filters:ScheduleFilter = Query(), page:int=1, page_size:int=5):
    user_obj = User.objects.filter(id=request.auth.id).only("id").first()
    agency_profile = get_linked_agency(user_obj)
    # Use select_related for ForeignKey and prefetch_related for reverse relations
    schedules_qs = (
        Schedule.objects
        .filter(agency=agency_profile)
        .select_related("caregiver__user", "member__user", "agency__user")
        .prefetch_related("schedule", "schedulecareplan_set__careplan", "notes_set")
        .order_by("-created_at")
    )
    schedules_with_filter = filters.filter(schedules_qs)
    paginator = Paginator(schedules_with_filter, page_size)
    schedules_with_paginated = paginator.get_page(page)
    # Use list comprehension for serialization
    schedules_with_paginated_data = [schedule.to_json() for schedule in schedules_with_paginated]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Schedules fetched successfully"), data={
        "schedules": schedules_with_paginated_data,
        "pagination": pagination
    })


@router.post("/send-schedule-link", auth=multi_auth)
@handle_errors
def send_schedule_link(request, payload:ForgetSchema):
    print(request.build_absolute_uri('send'))
    # send_email(
    #     subject="Sent Link: Create Schedule",
    #     message=html,
    #     from_email=None,
    #     recipient_list=[email],
    # )
    return api_response(_("Successfull"))


# @router.post("/add-schedule", auth=multi_auth)
# @require_role(["Agency", "scheduler", "nurse"])
# @handle_errors
# @transaction.atomic
# def add_schedule(request, payload:ScheduleSchema):
#     # agency_user = User.objects.filter(id=request.auth.id, role=request.auth.role).first()
#     # agency_profile = AgencyProfile.objects.filter(user=agency_user).first()
#     user_obj = User.objects.filter(id=request.auth.id).first()
#     agency_profile = get_linked_agency(user_obj)
#     data = payload.dict()
    
#     # ---- HANDLE END DATE CASES ----
#     if not payload.start_date:
#         return api_response(message=_("Start date is required"), status=400)

#     # If end_date is not provided, treat it as a single-day schedule
#     if not payload.end_date:
#         payload.end_date = payload.start_date
        
        
#     if not agency_profile:
#         return api_response(message=_("Agency Details Not Found"), status=404)
    
#     caregiver_profile = None
#     if payload.caregiver:
#         caregiver_profile = OfficeProfile.objects.filter(id=payload.caregiver).first()
#         if not caregiver_profile and payload.status not in ["OpenShift", "Emergency"]:
#             return api_response(message=_("Caregiver Details Not Found"), status=404)
        
#     member_profile = ClientProfile.objects.filter(id=payload.member).first()
#     if not member_profile:
#         return api_response(message=_("Member profile Not found"), status=404)
#     # print(agency_profile, caregiver_profile, member_profile)
#     # print(payload.start_date, payload.end_date, type(payload.start_date), type(payload.end_date))
#     if payload.status not in ["OpenShift", "Emergency"]:
#         conflict_exists = Schedule.objects.filter(
#                             caregiver=caregiver_profile,
#                         ).filter(
#                             Q(start_date=payload.start_date, end_date=payload.end_date) |
#                             Q(start_date__lte=payload.start_date, end_date__gte=payload.start_date) |
#                             Q(start_date__lte=payload.end_date, end_date__gte=payload.end_date)
#                         ).exists()
#         # print(conflict_exists)
#         if conflict_exists:
#             for day, time in payload.schedule_days.items():
#                 if ScheduleDateTime.objects.filter(
#                     schedule__caregiver=caregiver_profile,
#                     schedule_day=day,
#                     schedule__start_date__lte=payload.end_date,
#                     schedule__end_date__gte=payload.start_date,
#                     start_time__lt=time.end_time,
#                     end_time__gt=time.start_time
#                 ).exists():
#                     return api_response(message=_("Schedule already exists for this day and time"), status=400)
    
#         schedule = Schedule.objects.create(agency=agency_profile, caregiver=caregiver_profile, member=member_profile, 
#                                             service_type=payload.service_type)
#     else:
#         # print(payload.status)
#         schedule = Schedule.objects.create(agency=agency_profile, caregiver=caregiver_profile, member=member_profile, service_type=payload.service_type,
#                                            schedule_status=payload.status)
#         if payload.status == "Emergency":
#             schedule.is_emergency = True
#     # Adding Repetative days
#     schedule_day_times = [
#         ScheduleDateTime(
#             schedule=schedule,
#             schedule_day=day.lower(),
#             start_time=time.start_time,
#             end_time=time.end_time
#         )
#         for day, time in payload.schedule_days.items()
#     ]
#     ScheduleDateTime.objects.bulk_create(schedule_day_times)

#     if data.get("member"):
#         data.pop("member")
#     if data.get("caregiver"):
#         data.pop("caregiver")
#     if data.get("service_type"):
#         data.pop("service_type")
#     if payload.lat and payload.lon:
#         location = Point(payload.lon, payload.lat)
#         schedule.location = location
        
#     if data.get("caregiver") == "":
#         data.pop("caregiver")
        
#     for key, value in data.items():
#         if hasattr(schedule, key):
#             setattr(schedule, key, value)

#     schedule.save()

#     day_attributes = {
#         'Monday': 'is_monday',
#         'Tuesday': 'is_tuesday', 
#         'Wednesday': 'is_wednesday',
#         'Thursday': 'is_thursday',
#         'Friday': 'is_friday',
#         'Saturday': 'is_saturday',
#         'Sunday': 'is_sunday'
#     }

#     careplans = CarePlan.objects.filter(user=member_profile).order_by("-created_at")

#     careplan_startdate = payload.start_date
#     careplan_enddate = payload.end_date

#     while careplan_startdate <= careplan_enddate:
#         current_day = careplan_startdate.strftime("%A")
#         day_attr = day_attributes[current_day]

#         # Build schedule careplans for the current day
#         schedule_careplans = [
#             ScheduleCareplan(
#                 careplan=careplan,
#                 schedule=schedule,
#                 is_monday=careplan.is_monday,
#                 is_tuesday=careplan.is_tuesday, 
#                 is_wednesday=careplan.is_wednesday,
#                 is_thursday=careplan.is_thursday,
#                 is_friday=careplan.is_friday,
#                 is_saturday=careplan.is_saturday,
#                 is_sunday=careplan.is_sunday,
#                 date=careplan_startdate
#             )
#             for careplan in careplans
#             if getattr(careplan, day_attr)  
#         ]

#         # Bulk create schedule careplans for current day
#         if schedule_careplans:
#             ScheduleCareplan.objects.bulk_create(schedule_careplans)

#         careplan_startdate += timedelta(days=1)
    
#     # # Adding Careplans with uncheck
#     # careplans = CarePlan.objects.filter(user=member_profile).order_by("-created_at")
#     # schedule_careplans = [
#     #     ScheduleCareplan(careplan=careplan, schedule=schedule, is_monday=careplan.is_monday, is_tuesday=careplan.is_tuesday,
#     #                      is_wednesday=careplan.is_wednesday, is_thursday=careplan.is_thursday, is_friday=careplan.is_friday, is_saturday=careplan.is_saturday, is_sunday=careplan.is_sunday)
#     #     for careplan in careplans
#     # ]
#     # ScheduleCareplan.objects.bulk_create(schedule_careplans)
    
#     if payload.status not in ["OpenShift", "Emergency"]:
#         send_notification(title=_("New Schedule Created"),
#                         body=_("New Schedule Created for you, kindly check your schedule"), user_id=caregiver_profile.user.id)    
#     send_notification(title=_("New Schedule Created"),
#                     body=_("New Schedule Created for you, kindly check your schedule"), user_id=member_profile.user.id)
#     save_notification(title=_("New Schedule Created"),
#                 description=_("New Schedule Created for you, kindly check your schedule"), user_id=member_profile.user.id)
#     if payload.status not in ["OpenShift", "Emergency"]:
#         save_notification(title=_("New Schedule Created"),
#                     description=_("New Schedule Created for you, kindly check your schedule"), user_id=caregiver_profile.user.id)
            
    
#     return api_response(_("Schedule added successfull"))


# @router.patch("/edit-schedule/{schedule_id}", auth=multi_auth)
# @require_role(["Agency", "scheduler", "nurse"])
# @handle_errors
# @transaction.atomic
# def edit_schedule(request, schedule_id, payload:ScheduleSchema):
#     user_obj = User.objects.filter(id=request.auth.id).first()
#     agency_profile = get_linked_agency(user_obj)
#     if not agency_profile:
#         return api_response(message=_("User Not Found"), status=404)
#     schedule = Schedule.objects.filter(id=schedule_id).first()
    
#     caregiver_profile=None
#     if payload.caregiver:
#         caregiver_profile = OfficeProfile.objects.filter(id=payload.caregiver).first()
#         if not caregiver_profile and payload.status not in ["OpenShift", "Emergency"]:
#             return api_response(_("Caregiver Not Found in this schedule"), status=404)
   
#     member_profile = ClientProfile.objects.filter(id=payload.member).first()
#     if not member_profile:
#         return api_response(_("Member Not Found in this schedule"))
    
#     if payload.status not in ["OpenShift", "Emergency"]:
#         conflict_exists = Schedule.objects.filter(
#                             caregiver=caregiver_profile,
#                         ).filter(
#                             Q(start_date=payload.start_date, end_date=payload.end_date) |
#                             Q(start_date__lte=payload.start_date, end_date__gte=payload.start_date) |
#                             Q(start_date__lte=payload.end_date, end_date__gte=payload.end_date)
#                         ).exclude(member=schedule.member).exists()
#         # print(conflict_exists)
#         if conflict_exists:
#             for day, time in payload.schedule_days.items():
#                 if ScheduleDateTime.objects.filter(
#                     schedule__caregiver=caregiver_profile,
#                     schedule_day=day,
#                     schedule__start_date__lte=payload.end_date,
#                     schedule__end_date__gte=payload.start_date,
#                     start_time__lt=time.end_time,
#                     end_time__gt=time.start_time
#                 ).exists():
#                     return api_response(message=_("Schedule already exists for this day and time"), status=400)
                
#     if payload.status == "Emergency":
#         schedule.is_emergency = True
#         schedule.schedule_status = "Emergency"
#     if payload.status == "OpenShift" and schedule.schedule_status == "Emergency":
#         schedule.is_emergency = False
#         schedule.schedule_status = "OpenShift"

#     schedule_day_time = ScheduleDateTime.objects.filter(schedule=schedule)
#     if payload.start_date:
#         schedule.start_date = payload.start_datereviews
#     if payload.end_date:
#         schedule.end_date = payload.end_date
#     data = payload.dict()

#     if payload.lat and payload.lon:
#         location = Point(payload.lon, payload.lat)
#         schedule.location = location
#     if payload.member:
#         schedule.member = member_profile
        
#     if payload.caregiver and schedule.caregiver:
#         schedule.caregiver = caregiver_profile
        
#     if payload.caregiver and not schedule.caregiver and payload.status not in ["OpenShift", "Emergency"]:
#         schedule.caregiver = caregiver_profile
#         schedule.schedule_status = "Pending"

#     if data.get("member"):
#         data.pop("member")
#     if data.get("caregiver"):
#         data.pop("caregiver")     
        
#     if data.get("caregiver") == "":
#         data.pop("caregiver")   
        
#     for key, value in data.items():
#         if hasattr(schedule, key):
#             setattr(schedule, key, value)
            
#     schedule.save()
    
#     payload_days = [d.lower() for d in payload.schedule_days.keys()]
#     for day_obj in schedule_day_time:
#         if day_obj.schedule_day not in payload_days:
#             day_obj.delete()
            
#     for day, time in payload.schedule_days.items():
#         schedule_per_day = schedule_day_time.filter(schedule_day=day).first()
#         if schedule_per_day:
#             schedule_per_day.schedule_day = day.lower()
#             schedule_per_day.start_time = time.start_time
#             schedule_per_day.end_time = time.end_time
#             schedule_per_day.save()
#         else:
#             new_day_add = ScheduleDateTime.objects.create(schedule=schedule, schedule_day=day, 
#                                                           start_time=time.start_time, end_time=time.end_time)
#     if payload.status not in ["OpenShift", "Emergency"]:
#         send_notification(title=_("Schedule Updated"),
#                     body=_("Schedule Updated, kindly check your schedule"), user_id=caregiver_profile.user.id)    
#     send_notification(title=_("Schedule Updated"),
#                     body=_("Schedule Updated, kindly check your schedule"), user_id=member_profile.user.id)
    
#     return api_response(_("Schedule Edit Successfully"))





@router.post("/add-schedule", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def add_schedule(request, payload:ScheduleSchema):
    # agency_user = User.objects.filter(id=request.auth.id, role=request.auth.role).first()
    # agency_profile = AgencyProfile.objects.filter(user=agency_user).first()
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    data = payload.dict()
    
    # ---- HANDLE END DATE CASES ----
    if not payload.start_date:
        return api_response(message=_("Start date is required"), status=400)

    # If end_date is not provided, treat it as a single-day schedule
    if not payload.end_date:
        payload.end_date = payload.start_date
        
        
    if not agency_profile:
        return api_response(message=_("Agency Details Not Found"), status=404)
    
    
    # ---- CAREGIVER VALIDATION ----
    caregiver_profile = None

    if payload.status not in ["OpenShift", "Emergency"]:
        if not payload.caregiver:
            return api_response(
                message=_("Please select a caregiver for a normal schedule"),
                status=400
            )

        caregiver_profile = OfficeProfile.objects.filter(id=payload.caregiver).first()
        if not caregiver_profile:
            return api_response(
                message=_("Caregiver Details Not Found"),
                status=404
            )

    
    if payload.caregiver:
        caregiver_profile = OfficeProfile.objects.filter(id=payload.caregiver).first()
        if not caregiver_profile and payload.status not in ["OpenShift", "Emergency"]:
            return api_response(message=_("Caregiver Details Not Found"), status=404)
    member_profile = ClientProfile.objects.filter(id=payload.member).first()
    if not member_profile:
        return api_response(message=_("Member profile Not found"), status=404)
    
    # print(agency_profile, caregiver_profile, member_profile)
    # print(payload.start_date, payload.end_date, type(payload.start_date), type(payload.end_date))
    if payload.status not in ["OpenShift", "Emergency"]:
        conflict_exists = Schedule.objects.filter(
                            caregiver=caregiver_profile,
                        ).filter(
                            Q(start_date=payload.start_date, end_date=payload.end_date) |
                            Q(start_date__lte=payload.start_date, end_date__gte=payload.start_date) |
                            Q(start_date__lte=payload.end_date, end_date__gte=payload.end_date)
                        ).exists()
        # print(conflict_exists)
        if conflict_exists:
            for day, time in payload.schedule_days.items():
                if ScheduleDateTime.objects.filter(
                    schedule__caregiver=caregiver_profile,
                    schedule_day=day,
                    schedule__start_date__lte=payload.end_date,
                    schedule__end_date__gte=payload.start_date,
                    start_time__lt=time.end_time,
                    end_time__gt=time.start_time
                ).exists():
                    return api_response(message=_("Schedule already exists for this day and time"), status=400)
    
        schedule = Schedule.objects.create(agency=agency_profile, caregiver=caregiver_profile, member=member_profile, 
                                            service_type=payload.service_type)
    else:
        # print(payload.status)
        if payload.caregiver:
            schedule = Schedule.objects.create(agency=agency_profile, caregiver=caregiver_profile, member=member_profile, service_type=payload.service_type,schedule_status=payload.status)
        else:
            schedule = Schedule.objects.create(agency=agency_profile, member=member_profile, service_type=payload.service_type,schedule_status=payload.status)
        if payload.status == "Emergency":
            schedule.is_emergency = True
    # Adding Repetative days
    schedule_day_times = [
        ScheduleDateTime(
            schedule=schedule,
            schedule_day=day.lower(),
            start_time=time.start_time,
            end_time=time.end_time
        )
        for day, time in payload.schedule_days.items()
    ]
    ScheduleDateTime.objects.bulk_create(schedule_day_times)

    if data.get("member"):
        data.pop("member")
    if data.get("caregiver"):
        data.pop("caregiver")
    if data.get("service_type"):
        data.pop("service_type")
    if payload.lat and payload.lon:
        location = Point(payload.lon, payload.lat)
        schedule.location = location
        
    if data.get("caregiver") == "":
        data.pop("caregiver")
        
    for key, value in data.items():
        if hasattr(schedule, key):
            setattr(schedule, key, value)

    schedule.save()

    day_attributes = {
        'Monday': 'is_monday',
        'Tuesday': 'is_tuesday', 
        'Wednesday': 'is_wednesday',
        'Thursday': 'is_thursday',
        'Friday': 'is_friday',
        'Saturday': 'is_saturday',
        'Sunday': 'is_sunday'
    }

    careplans = CarePlan.objects.filter(user=member_profile).order_by("-created_at")

    careplan_startdate = payload.start_date
    careplan_enddate = payload.end_date

    while careplan_startdate <= careplan_enddate:
        current_day = careplan_startdate.strftime("%A")
        day_attr = day_attributes[current_day]

        # Build schedule careplans for the current day
        schedule_careplans = [
            ScheduleCareplan(
                careplan=careplan,
                schedule=schedule,
                is_monday=careplan.is_monday,
                is_tuesday=careplan.is_tuesday, 
                is_wednesday=careplan.is_wednesday,
                is_thursday=careplan.is_thursday,
                is_friday=careplan.is_friday,
                is_saturday=careplan.is_saturday,
                is_sunday=careplan.is_sunday,
                date=careplan_startdate
            )
            for careplan in careplans
            if getattr(careplan, day_attr)  
        ]

        # Bulk create schedule careplans for current day
        if schedule_careplans:
            ScheduleCareplan.objects.bulk_create(schedule_careplans)

        careplan_startdate += timedelta(days=1)
    
    # # Adding Careplans with uncheck
    # careplans = CarePlan.objects.filter(user=member_profile).order_by("-created_at")
    # schedule_careplans = [
    #     ScheduleCareplan(careplan=careplan, schedule=schedule, is_monday=careplan.is_monday, is_tuesday=careplan.is_tuesday,
    #                      is_wednesday=careplan.is_wednesday, is_thursday=careplan.is_thursday, is_friday=careplan.is_friday, is_saturday=careplan.is_saturday, is_sunday=careplan.is_sunday)
    #     for careplan in careplans
    # ]
    # ScheduleCareplan.objects.bulk_create(schedule_careplans)
    
    if payload.status not in ["OpenShift", "Emergency"]:
        send_notification(title=_("New Schedule Created"),
                        body=_("New Schedule Created for you, kindly check your schedule"), user_id=caregiver_profile.user.id)    
    send_notification(title=_("New Schedule Created"),
                    body=_("New Schedule Created for you, kindly check your schedule"), user_id=member_profile.user.id)
    save_notification(user_id=member_profile.user.id, title=_("New Schedule Created"),
                description=_("New Schedule Created for you, kindly check your schedule"), schedule_id=schedule.id)
    if payload.status not in ["OpenShift", "Emergency"]:
        save_notification(user_id=caregiver_profile.user.id, title=_("New Schedule Created"),
                    description=_("New Schedule Created for you, kindly check your schedule"), schedule_id=schedule.id)
        
    if payload.status in ["OpenShift", "Emergency"] and payload.caregiver:
        # Notify the assigned caregiver about the new OpenShift/Emergency schedule
        send_notification(
            title=_(f"New {payload.status} Schedule Created"),
            body=_(f"A new {payload.status} schedule has been created and assigned to you, kindly check the schedule details."),
            user_id=caregiver_profile.user.id
        )
        save_notification(
            user_id=caregiver_profile.user.id,
            title=_(f"New {payload.status} Schedule Created"),
            description=_(f"A new {payload.status} schedule has been created and assigned to you, kindly check the schedule details."),
            schedule_id=schedule.id
        )
    elif payload.status in ["OpenShift", "Emergency"]:
        # For OpenShift/Emergency schedules, notify the all caregiver of the agency about the new schedule which is present within a certain radius of the caregiver
        caregivers_to_notify = OfficeProfile.objects.filter(
            Q(agencies=agency_profile) | Q(agency=agency_profile),
            user__isnull=False
        ).exclude(id=caregiver_profile.id if caregiver_profile else None)
        for caregiver in caregivers_to_notify:
            send_notification(
                title=_(f"New {payload.status} Schedule Created"),
                body=_(f"A new {payload.status} schedule has been created, kindly check the schedule details."),
                user_id=caregiver.user.id
            )
            save_notification(
                user_id=caregiver.user.id,
                title=_(f"New {payload.status} Schedule Created"),
                description=_(f"A new {payload.status} schedule has been created, kindly check the schedule details."),
                schedule_id=schedule.id
            )       
    
    return api_response(_("Schedule added successfull"), data={"schedule_id": str(schedule.id), "schedule": schedule.to_json()})


@router.patch("/edit-schedule/{schedule_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
@transaction.atomic
def edit_schedule(request, schedule_id, payload:ScheduleSchema):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(message=_("User Not Found"), status=404)
    schedule = Schedule.objects.filter(id=schedule_id).first()
    if payload.caregiver:
        caregiver_profile = OfficeProfile.objects.filter(id=payload.caregiver).first()
        if not caregiver_profile and payload.status not in ["OpenShift", "Emergency"]:
            return api_response(_("Caregiver Not Found in this schedule"), status=404)
    member_profile = ClientProfile.objects.filter(id=payload.member).first()
    if not member_profile:
        return api_response(_("Member Not Found in this schedule"))
    if payload.status not in ["OpenShift", "Emergency"]:
        conflict_exists = Schedule.objects.filter(
                            caregiver=caregiver_profile,
                        ).filter(
                            Q(start_date=payload.start_date, end_date=payload.end_date) |
                            Q(start_date__lte=payload.start_date, end_date__gte=payload.start_date) |
                            Q(start_date__lte=payload.end_date, end_date__gte=payload.end_date)
                        ).exclude(member=schedule.member).exists()
        # print(conflict_exists)
        if conflict_exists:
            for day, time in payload.schedule_days.items():
                if ScheduleDateTime.objects.filter(
                    schedule__caregiver=caregiver_profile,
                    schedule_day=day,
                    schedule__start_date__lte=payload.end_date,
                    schedule__end_date__gte=payload.start_date,
                    start_time__lt=time.end_time,
                    end_time__gt=time.start_time
                ).exists():
                    return api_response(message=_("Schedule already exists for this day and time"), status=400)
                
    if payload.status == "Emergency":
        schedule.is_emergency = True
        schedule.schedule_status = "Emergency"
    if payload.status == "OpenShift" and schedule.schedule_status == "Emergency":
        schedule.is_emergency = False
        schedule.schedule_status = "OpenShift"

    schedule_day_time = ScheduleDateTime.objects.filter(schedule=schedule)
    if payload.start_date:
        schedule.start_date = payload.start_date
    if payload.end_date:
        schedule.end_date = payload.end_date
    data = payload.dict()

    if payload.lat and payload.lon:
        location = Point(payload.lon, payload.lat)
        schedule.location = location
    if payload.member:
        schedule.member = member_profile
        
    if payload.caregiver and schedule.caregiver:
        schedule.caregiver = caregiver_profile
        
    if payload.caregiver and not schedule.caregiver and payload.status not in ["OpenShift", "Emergency"]:
        schedule.caregiver = caregiver_profile
        schedule.schedule_status = "Pending"

    if data.get("member"):
        data.pop("member")
    if data.get("caregiver"):
        data.pop("caregiver")     
        
    if data.get("caregiver") == "":
        data.pop("caregiver")   
        
    for key, value in data.items():
        if hasattr(schedule, key):
            setattr(schedule, key, value)
            
    schedule.save()
    
    payload_days = [d.lower() for d in payload.schedule_days.keys()]
    for day_obj in schedule_day_time:
        if day_obj.schedule_day not in payload_days:
            day_obj.delete()
            
    for day, time in payload.schedule_days.items():
        schedule_per_day = schedule_day_time.filter(schedule_day=day).first()
        if schedule_per_day:
            schedule_per_day.schedule_day = day.lower()
            schedule_per_day.start_time = time.start_time
            schedule_per_day.end_time = time.end_time
            schedule_per_day.save()
        else:
            new_day_add = ScheduleDateTime.objects.create(schedule=schedule, schedule_day=day, 
                                                          start_time=time.start_time, end_time=time.end_time)
    if payload.status not in ["OpenShift", "Emergency"]:
        send_notification(title=_("Schedule Updated"),
                    body=_("Schedule Updated, kindly check your schedule"), user_id=caregiver_profile.user.id)    
    send_notification(title=_("Schedule Updated"),
                    body=_("Schedule Updated, kindly check your schedule"), user_id=member_profile.user.id)
    
    return api_response(_("Schedule Edit Successfully"))


























@router.delete("/delete-schedule/{schedule_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def delete_schedule(request, schedule_id):
    schedule = Schedule.objects.filter(id=schedule_id).first()
    if not schedule or not office_owns(request.auth, schedule.agency):
        return api_response(_("Schedule Not Found"), status=404)
    schedule_days = ScheduleDateTime.objects.filter(schedule=schedule).delete()
    schedule_careplans = ScheduleCareplan.objects.filter(schedule=schedule).delete()
    schedule.delete()
    return api_response(_("Schedule Delete Successfully"))


@router.patch("/reschedule-accept/{schedule_id}", auth=multi_auth)
@handle_errors
def reschedule_accept(request, schedule_id):
    schedule = Schedule.objects.filter(id=schedule_id).last()
    if not schedule or not office_owns(request.auth, schedule.agency):
        return api_response(_("No Schedule Found"), 404)
    if schedule.schedule_status != "Reschedule":
        return api_response(_("Schedule is not re-scheduled"), 404)
    schedule.is_reschedule_approved = True
    schedule.schedule_status = "Accept"
    schedule.save()
    if schedule.member and schedule.caregiver:
        send_notification(title=_("Reschedule Updated"),
                    body=_("Re-Schedule Updated, kindly check your schedule"), user_id=schedule.member.user.id)
        send_notification(title=_("Reschedule Updated"),
                    body=_("Re-Schedule Updated, kindly check your schedule"), user_id=schedule.caregiver.user.id)
    return api_response(_("Reschedule Accepted"))


# Start For Training video upload
@router.get("/course-category", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
def course_category_list(request, page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    course_category = CourseCategory.objects.all().order_by("-created_at")
    paginator = Paginator(course_category, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    paginated_json_data = [cat.to_json() for cat in paginated_data]
    return api_response(_("Course Found Successfully"), data={
        "course_category":paginated_json_data,
        "pagination":pagination
    })
    

@router.post("/course-category", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
@transaction.atomic
def add_course_category(request, payload:CourseCategorySchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    course_category = CourseCategory.objects.create(name=payload.name)
    return api_response(_("Added Successfully"))


@router.patch("/course-category/{course_category_id}", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
@transaction.atomic
def edit_course_category(request, payload:CourseCategorySchema, course_category_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    course_category = CourseCategory.objects.filter(id=course_category_id).first()
    if not course_category:
        return api_response(_("Course Category Not Found"), status=404)
    course_category.name = payload.name
    course_category.save()
    return api_response(_("Edit Successfully"))
    


@router.delete("/course-category/{course_category_id}", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
def delete_course_category(request, course_category_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    course_category = CourseCategory.objects.filter(id=course_category_id).first()
    if not course_category:
        return api_response(_("Course Category Not Found"), status=404)
    course_category.delete()
    return api_response(_("Delete Successfully"))



@router.get("/course-category-dropdown", auth=multi_auth)
@require_role(["Agency", "caregiver"])
@handle_errors
def view_course_cat_dropdown(request):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    course_category = CourseCategory.objects.all().order_by("-created_at")
    return api_response(_("Course Category Fetched"), data=[category.to_json() for category in course_category if category])


@router.get("/course", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
def course(request, page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    courses = Course.objects.filter(agency=agency_profile).order_by("-created_at")
    paginator = Paginator(courses, page_size)
    try:
        paginated_data = paginator.page(page)
        paginated_json_data = [{"courses":course.to_json(), 
                                "caregivers":[caregiver.caregiver.user.profile_picture_url for caregiver in TrainingCertificate.objects.filter(course=course) if caregiver]} for course in paginated_data
                               ]
    except EmptyPage:
        paginated_json_data = []
        
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Course fetched"), data={
        "courses":paginated_json_data,
        "pagination":pagination
    })
    
    
@router.post("/course", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
@transaction.atomic
def add_course(request, payload:CourseSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("No Agency Found"), status=404)
    course_category = CourseCategory.objects.filter(id=payload.category).first()
    if not course_category:
        return api_response(_("Course Category Not Found"), 400)
    course = Course.objects.create(name=payload.name, agency=agency_profile, description=payload.description)
    if payload.banner_url:
        course.banner_url = payload.banner_url
    course.category = course_category
    course.save()
    return api_response(_("Course Added Successfully"))


@router.patch("/course/{course_id}", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
@transaction.atomic
def edit_course(request, payload:CourseSchema, course_id:str):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    
    course = Course.objects.filter(id=course_id).first()
    if not course or not office_owns(request.auth, course.agency):
        return api_response(_("Course Not Found"), status=404)
    course_category = CourseCategory.objects.filter(id=payload.category).first()
    if not course_category:
        return api_response(_("Course Category Not Found"), 400)
    course.name = payload.name
    course.description = payload.description
    if payload.banner_url:
        course.banner_url = payload.banner_url
    course.category = course_category
    course.save()
    return api_response(_("Course Edit SuccessFully"))


@router.delete("/course/{course_id}", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
def delete_course(request, course_id:str):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    
    course = Course.objects.filter(id=course_id).first()
    if not course or not office_owns(request.auth, course.agency):
        return api_response(_("Course Not Found"), status=404)
    course.delete()
    return api_response(_("Course Delete SuccessFully"))
    
# This is for dropdown while adding videos
@router.get("/course-dropdown", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
def all_courses(request):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    courses = Course.objects.filter(agency=agency_profile)
    
    return api_response(_("Courses Fetched"),data=[{
                                                    "course_id":course.id, "course_name":course.name} for course in courses])


@router.get("/course-video", auth=multi_auth)
@require_role(["Agency"])
@handle_errors
def course_video(request, page: int = 1, page_size: int = 8):
    from datetime import datetime
    
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 404)
    courses = Course.objects.filter(agency=agency_profile).order_by("-created_at")
    paginator = Paginator(courses, page_size)
    
    # For Counting 
    certified_caregiver = TrainingCertificate.objects.filter(created_at__month=datetime.now(timezone.utc).month, course__in=courses).count()
    course_count = courses.count()
    popular_count = (
        CaregiverTrainingProgress.objects.filter(video__course__agency=agency_profile, created_at__month=datetime.now(timezone.utc).month)
        .filter(video_status="completed")
        .values("video__course")
        .annotate(watch_count=Count("id"))
        .order_by("-watch_count")
    ).count()
    caregiver_count = OfficeProfile.objects.filter(agencies=agency_profile).count()
    # print(certified_caregiver, course_count, popular_count, caregiver_count)

    try:
        paginated_data = paginator.page(page)
        paginated_json_data = [{"courses":course.to_json(), 
                                "caregivers":[caregiver.caregiver.user.profile_picture_url for caregiver in TrainingCertificate.objects.filter(course=course) if caregiver]} for course in paginated_data
                               ]
    except EmptyPage:
        paginated_json_data = []
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Successfull Fetch"), data={
        "courses":paginated_json_data,
        "certified_caregiver":certified_caregiver,
        "course_count":course_count,
        "popular_count":popular_count,
        "caregiver_count":caregiver_count,
        "pagination":pagination
    })


@router.post("/course-video", auth=multi_auth)
@handle_errors
@transaction.atomic
@require_role("Agency")
def video_add(request, payload:VideoAddSchema):
    user, user_profile = get_user(user_id=request.auth.id, role=request.auth.role)
    agency_profile = get_linked_agency(user)
    if TrainingVideo.objects.filter(course=payload.course_id, title=payload.title, description=payload.description, video_url=payload.video_url).exists():
        return api_response(_("Video Already there"), 400)
    course = Course.objects.filter(id=payload.course_id).first()
    if not course:
        return api_response(_("Course Not Found"), 404)
    duration = get_video_duration_from_s3_url(payload.video_url)
    duration = timedelta(seconds=duration)

    # print(duration)
    training_video = TrainingVideo.objects.create(title=payload.title, 
                                                    description=payload.description, video_url=payload.video_url,
                                                    course=course, duration = duration)
    
    return api_response(_("Video Added Successfull"))   


@router.get("/course-video/{course_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
@require_role("Agency")
def course_view(request, course_id):
    user, user_profile = get_user(user_id=request.auth.id, role=request.auth.role)
    agency_profile = get_linked_agency(user)
    course = Course.objects.filter(id=course_id).first()
    if not course or (course.agency_id and not office_owns(request.auth, course.agency)):
        return api_response(_("Course Not Found"), 404)
    training_videos = TrainingVideo.objects.filter(course=course).order_by("created_at")
    return api_response(_("Video Fetch"), data={
        "course":course.to_json(),
        "videos":[video.to_json() for video in training_videos]
    })   




@router.get("/task", auth=multi_auth)
@handle_errors
@require_role("Agency")
def task(request, filters:TaskFilterSchema = Query(), page:int=1, page_size:int=5):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 404)
    tasks = Task.objects.filter(assigned_by=agency_profile).order_by("-created_at")
    task_with_filter = filters.filter(tasks)
    paginator = Paginator(task_with_filter, page_size)
    paginated_task = paginator.get_page(page)
    pagination = {
    "page": page,
    "page_size": page_size,
    "total_pages": paginator.num_pages,
    "total_items": paginator.count,
    }
    json_with_paginate = [task.to_json() for task in paginated_task]
    json_with_paginate = {
        "tasks": json_with_paginate,
        "pagination": pagination, 
    }
    return api_response(_("Task Fetched Successfully"), 
                        data=json_with_paginate)
    
    
@router.post("/task", auth=multi_auth)
@handle_errors
@transaction.atomic
def add_task(request, payload:TaskSchema):
    data = payload.dict()
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 404)
    office_staff = OfficeProfile.objects.filter(id=data.pop("assigned_to", payload.assigned_to)).first()
    if not office_staff:
        return api_response(_("Office Staff Not Found"), 404)
    if Task.objects.filter(title=data.get("title"), assigned_to=office_staff).exists(): 
        return api_response(_("Task Already Exist"), 400)
    
    task = Task.objects.create(assigned_by=agency_profile, assigned_to=office_staff, **data)
    return api_response(_("Task Added Successfully"), data=task.to_json())


@router.patch("/task/{task_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def edit_task(request, task_id, payload:TaskSchema):
    data = payload.dict()
    task = Task.objects.filter(id=task_id).first()
    if not task or not office_owns(request.auth, task.assigned_by):
        return api_response(_("Task Not Found"), 404)
    
    if data.get("assigned_to"):
        office_staff = OfficeProfile.objects.filter(id=data.pop("assigned_to", payload.assigned_to)).first()
        if not office_staff:
            return api_response(_("Office Staff Not Found"), 404)
        task.assigned_to = office_staff
    
    for key, value in data.items():
        if hasattr(task, key):
            setattr(task, key, value)
    
    task.save()
    
    return api_response(_("Task Updated Successfully"), data=task.to_json())
    
    
@router.delete("/task/{task_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def delete_task(request, task_id):
    task = Task.objects.filter(id=task_id).first()
    if not task or not office_owns(request.auth, task.assigned_by):
        return api_response(_("Task Not Found"), 404)
    task.delete()
    return api_response(_("Task Deleted Successfully"))



@router.get("/upload-form", auth=multi_auth)
@handle_errors
def compliance_form(request,filters:ComplianceFormFilter = Query(), page: int = 1, page_size: int = 5):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 400)
    compliance_forms = PDFForm.objects.filter(uploaded_by=agency_profile).order_by("-created_at")
    filter_data = filters.filter(compliance_forms)
    paginator = Paginator(filter_data, page_size)
    page_number = paginator.get_page(page)
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    compliance_forms_list = [form.to_json() for form in page_number]
    return api_response(message=_("Compliance Forms Fetched Successfully"), data={
        "compliance_forms": compliance_forms_list,
        "pagination": pagination
    })


@router.get("/form-submitted-user", auth=multi_auth)
@handle_errors
def form_submitted_user(request, page: int = 1, page_size: int = 5):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 400)
    compliance_forms = PDFForm.objects.filter(uploaded_by=agency_profile).order_by("-created_at")
    paginator = Paginator(compliance_forms, page_size)
    page_number = paginator.get_page(page)
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    compliance_forms_list = [form.to_json() for form in page_number]
    return api_response(message=_("Compliance Forms Fetched Successfully"), data={
        "compliance_forms": compliance_forms_list,
        "pagination": pagination
    })


@router.post("/upload-form", auth=multi_auth)
@handle_errors
@transaction.atomic
def add_compliance_form(request, payload:ComplianceFormSchema):
    
    from agency.tasks import threading_demo
    
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 404)


    try:
        # print(fields, type(fields))
        if PDFForm.objects.filter(title=payload.title, file_url=payload.file_url, uploaded_by=agency_profile).exists():
            return api_response(_("Compliance Form Already Exists"), 400)
        compliance_form = PDFForm.objects.create(
            title=payload.title,
            file_url=payload.file_url,
            uploaded_by=agency_profile,
            frequency=payload.frequency,
            upload_for=payload.upload_for,        
        )
        if payload.is_scheduled:
            compliance_form.is_scheduled = payload.is_scheduled
        if payload.schedule_date:
            compliance_form.schedule_date = payload.schedule_date
        compliance_form.save()

        # Start llm call with a thread
        task = threading.Thread(target=threading_demo, args=(compliance_form.id, payload.file_url))
        task.start()
        

        # For Testing
        # task = threading.Thread(target=threading_demo, args=(1, payload.file_url))
        # task.start()
        ############################
        logger.info("Starting pdf parsing with save fields")    
        ############################    
        
        # filename = f"{uuid.uuid4()}.pdf"
        # media_path = os.path.join(settings.MEDIA_ROOT, filename)

    
        # response = requests.get(compliance_form.file_url, stream=True)
        # response.raise_for_status()

        # with open(media_path, 'wb') as f:
        #     f.write(response.content)

        # fields = pypdftk.dump_data_fields(media_path)
        # cleaned_fields = []

        # for idx, field in enumerate(fields):
        #     field_name = field.get("FieldName", "")
        #     field_type = field.get("FieldType", "")
        #     field_options = field.get("FieldStateOption", "")
        #     # field_alt_name = field.get("FieldNameAlt", "")

        #     cleaned_fields.append({
        #         "form": compliance_form,
        #         "field_name": field_name,
        #         "field_type": field_type,
        #         "field_options": field_options,
        #         "order": idx,  # Assign order here
        #         # "field_alt_name": field_alt_name,
        #     })
        
        # pdf_form_data = [PDFFormField(**field) for field in cleaned_fields]
        # PDFFormField.objects.bulk_create(pdf_form_data)
            # return cleaned_fields
        
        ##################################
        logger.info("Ending pdf parsing with save fields") 
        ##################################
               
    except Exception as e:
        print(f"Error during PDF processing: {e}")
        return api_response(message=_("Error processing compliance form"), status=500)
    
    return api_response(_("Compliance Form Added Successfully"))


@router.patch("/upload-form/{form_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def edit_compliance_form(request, form_id, payload:EditComplianceFormSchema):
    pdf_form = PDFForm.objects.filter(id=form_id).first()
    if not pdf_form or not office_owns(request.auth, pdf_form.uploaded_by):
        return api_response(_("Form Not Found"), status=404)
    data = payload.dict()
    for key, value in data.items():
        if hasattr(pdf_form, key): 
            setattr(pdf_form, key, value)
    pdf_form.save()
    return api_response(_("Form Update Successfully"))
    


@router.delete("/upload-form/{form_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def delete_compliance_form(request, form_id):
    pdf_form = PDFForm.objects.filter(id=form_id).first()
    if not pdf_form or not office_owns(request.auth, pdf_form.uploaded_by):
        return api_response(_("Form Not Found"), status=404)
    pdf_form_field = PDFFormField.objects.filter(form=pdf_form).first()
    if pdf_form_field:
        pdf_form_field.delete()
    pdf_form.delete()
    return api_response(_("Pdf Deleted Successfully"))


@router.get("/compliance-form/{form_id}", auth=multi_auth)
@handle_errors
def view_compliance_form(request, form_id: str):
    compliance_form = PDFForm.objects.filter(id=form_id).first()
    if not compliance_form or not member_of_agency(request.auth, compliance_form.uploaded_by):
        return api_response(_("Compliance Form Not Found"), 404)
    fields = PDFFormField.objects.filter(form=compliance_form).last()
    return api_response(message=_("Compliance Form Fetched Successfully"), data=fields.to_json() if fields else {})


@router.post("/submit-form", auth=multi_auth)
@handle_errors
@transaction.atomic
def submit_form(request, payload: FormSubmissionSchema):
    from agency.models import list_to_dict
    import json
    from agency.tasks import generate_pdf
    
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    office_staff = OfficeProfile.objects.filter(agency=agency_profile).first()
    if not office_staff:
        return api_response(_("Office User Not Found"), 404)
    if not payload.user_id:
        return api_response(_("Client/Caregiver Not Selected, Please Choose one User"), 400)
    user = User.objects.filter(id=payload.user_id).first()
    if not user:
        return api_response(_("User Not Found"), status=404)
    form_field = PDFFormField.objects.filter(id=payload.form_field_id).first()
    if not form_field:
        return api_response(_("Form Field Not Found"), status=404)
    try:
        data_list = list(payload.form_with_fields.items())
    except:
        data_list = []
    form_response = FormFieldResponse.objects.create(user=user, form_field=form_field, form_filled_data=data_list)
    json_data = json.dumps(dict(list_to_dict(form_response.form_filled_data)), indent=2)
    pdf_create_start = threading.Thread(target=generate_pdf, args=(form_field.form.file_url, json_data, form_response, user,agency_profile))
    pdf_create_start.start()
    return api_response("Form submitted successfully", data=form_response.to_json() if form_response else {})

class DownloadFileRequest(Schema):
    file_url: str



def _is_allowed_download_url(file_url: str) -> bool:
    """Only allow https downloads from our own CloudFront / S3 media domains."""
    from urllib.parse import urlparse
    import os as _os
    try:
        parsed = urlparse(file_url)
    except ValueError:
        return False
    host = (parsed.hostname or "").lower()
    if parsed.scheme != "https" or not host or parsed.username or parsed.password:
        return False
    allowed = [d.strip().lower() for d in (_os.getenv("ALLOWED_DOWNLOAD_HOSTS") or "").split(",") if d.strip()]
    custom = (_os.getenv("AWS_S3_CUSTOM_DOMAIN") or "").strip().lower()
    if custom:
        allowed.append(custom)
    return host in allowed or host.endswith(".cloudfront.net")


# No login required: the live website calls this without cookies. The strict host check below
# (our CloudFront/S3 only) is what prevents misuse.
@router.post("/download-file")
@handle_errors
def download_file(request, payload: DownloadFileRequest):
    """
    Proxy endpoint to download files from CloudFront
    Avoids CORS issues by downloading server-side
    """
    try:
        file_url = payload.file_url
        
        # SECURITY: strict host check (a substring check allowed requests to any server,
        # e.g. internal cloud metadata addresses).
        if not _is_allowed_download_url(file_url):
            return api_response(_("Invalid file URL"), 400)
        
        # Download file from CloudFront
        response = requests.get(file_url, timeout=30, allow_redirects=False)
        response.raise_for_status()
        
        # Get content type from CloudFront response
        content_type = response.headers.get('Content-Type', 'application/octet-stream')
        
        # Return file to frontend
        return HttpResponse(
            response.content,
            content_type=content_type,
            headers={
                'Content-Disposition': 'attachment',
            }
        )
    
    except requests.exceptions.RequestException as e:
        logger.warning(f"download-file failed: {e}")
        return api_response(_("Failed to download file"), 502)
    except Exception as e:
        logger.exception("download-file error")
        return api_response(_("Server error"), 500)


@router.get("/download-filled-pdf", auth=multi_auth)
@handle_errors
def download_filled_pdf(request, payload:DownloadSchema):
    user = User.objects.filter(id=payload.user_id).first()
    if not user:
        return api_response(_("User Not Found"), 404)
    form_response = FormFieldResponse.objects.filter(id=payload.form_response_id).last()
    if not form_response:
        return api_response(_("Form Response Not Found"), 404)
    
    filled_pdf = FilledPDFForm.objects.filter(user=user, form_response=form_response).last()    

    return api_response(_("Download Successfully"), data={"filled_pdf":filled_pdf.to_json()})


# This is used in chat section to fetch client and caregiver list 

@router.get("/user-list", auth=multi_auth)
@require_role(["Agency", "Nurse", "Scheduler"])
@handle_errors
def user_list(request):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(message=_("Agency Not Found"), status=404)

    # Use select_related to avoid N+1 queries
    client_profiles = ClientProfile.objects.filter(agency=agency_profile).select_related("user").order_by("-created_at")
    caregiver_profiles = OfficeProfile.objects.filter(Q(agencies=agency_profile)).select_related("user").order_by("-created_at")

    return api_response(
        message=_("Successfully fetched"),
        data={
            "clients": [
                {"name": client.user.full_name, "id": client.user.id}
                for client in client_profiles
            ],
            "caregivers": [
                {"name": caregiver.user.full_name, "id": caregiver.user.id}
                for caregiver in caregiver_profiles
            ]
        }
    )



@router.get("/job-post", auth=multi_auth)
@handle_errors
@require_role("Agency")
def job_post(request, page:int=1, page_size:int=5):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), status=404)
    job_list = JobPost.objects.filter(posted_by=agency_profile).order_by("-created_at")
    paginator = Paginator(job_list, page_size)
    
    jobs_with_paginated = paginator.get_page(page)
    jobs_json_data = [job.to_json() for job in jobs_with_paginated]
    pagination = {
            "page": page,
            "page_size": page_size,
            "total_pages": paginator.num_pages,
            "total_items": paginator.count,
        }
    
    return api_response(_("Successfully fetched"), data={
        "jobs":jobs_json_data,
        "pagination":pagination
    })


@router.post("/job-post", auth=multi_auth)
@handle_errors
@require_role("Agency")
@transaction.atomic
def add_job_post(request, payload:JobPostSchema):
    user_obj = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user_obj)
    if not agency_profile:
        return api_response(_("Agency Not Found"), status=404)
    # if JobPost.objects.filter(posted_by=agency_profile, title=payload.title, job_description=payload.job_description )
    data = payload.dict()
    location = Point(data.pop("lon", 0.0), data.pop("lat", 0.0))
    data["location"] = location
    job = JobPost.objects.create(posted_by=agency_profile, **data)
    return api_response(_("Successfully added"), data=job.to_json())


@router.get("/job-post/{job_id}", auth=multi_auth)
@handle_errors
@require_role(["Agency", "Nurse", "Scheduler"])
@transaction.atomic
def view_job_post(request, job_id):
    job = JobPost.objects.filter(id=job_id).first()
    if not job:
        return api_response(message=_("Job Not Found"), status=404)

    return api_response(_("Successfully fetched"), data=job.to_json())


@router.patch("/job-post/{job_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
@transaction.atomic
def edit_job_post(request, job_id, payload:JobPostSchema):
    job = JobPost.objects.filter(id=job_id).first()
    if not job or not office_owns(request.auth, job.posted_by):
        return api_response(message=_("Job Not Found"), status=404)
    data = payload.dict()
    print(data)
    data["location"] = Point(data.pop("lon", job.location.x), data.pop("lat", job.location.y))
    for key, value in data.items():
        if hasattr(job, key):
            setattr(job, key, value)
    job.save()
    return api_response(_("Successfully edited"), data=job.to_json())


@router.delete("/job-post/{job_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def delete_job_post(request, job_id):
    job = JobPost.objects.filter(id=job_id).first()
    if not job or not office_owns(request.auth, job.posted_by):
        return api_response(message=_("Job Not Found"), status=404)
    job.delete()
    return api_response(_("Successfully deleted"))


# This is for talent management evv

@router.get("/view-evv", auth=multi_auth)
@handle_errors
@require_role(["Agency", "Nurse"])
def view_evv(request, page_size:int=5, page:int=1, filters:EVVFilterSchema=Query()):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("Agency Not Found"), 404)
    start_date, end_date = filters.start_date, filters.end_date
    schedule = Schedule.objects.filter(caregiver__isnull=False, start_date__gte=start_date, end_date__lte=end_date)
    # attendance = Attendance.objects.filter(date__gte=start_date, date__lte=end_date)
    caregiver_listing = OfficeProfile.objects.filter(agencies=agency_profile).order_by("-created_at")
    final_list = []
    for caregiver in caregiver_listing:
        caregiver_attendance = Attendance.objects.filter(schedule__in=schedule, caregiver=caregiver)
        total_schedule_hour = caregiver_attendance.aggregate(Sum("total_hour_assigned")).get("total_hour_assigned__sum")
        total_worked_hour = caregiver_attendance.aggregate(Sum("total_hour_worked")).get("total_hour_worked__sum")
        if not total_schedule_hour:
            total_schedule_hour = 0
        if not total_worked_hour:
            total_worked_hour = 0
        final_list.append(
            [caregiver.id, caregiver.user.full_name, caregiver.user.get_role_display(), total_schedule_hour, total_worked_hour]
        )
    paginator = Paginator(final_list, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    
    paginated_json_data = [{"id":id, "name":name, "role":role, "assigned_work":assigned_work, "actual_work":actual_work} 
                           for id, name, role, assigned_work, actual_work  in paginated_data]
    
    return api_response(_("EVV Fetched Successfull"), data={
        "evv":paginated_json_data,
        "start_date":start_date,
        "end_date":end_date,
        "pagination":pagination
    })
    

@router.get("/view-evv/{caregiver_id}", auth=multi_auth)
@handle_errors
@require_role(["Agency", "Nurse"])
def view_evv_details(request, caregiver_id, filters:EVVFilterSchema=Query()):
    start_date, end_date = filters.start_date, filters.end_date
    office_profile = OfficeProfile.objects.filter(id=caregiver_id).first()
    if not office_profile:
        return api_response(_("Caregiver Not Found"), 404)
    schedule = Schedule.objects.filter(caregiver=office_profile, start_date__gte=start_date, end_date__lte=end_date)
    # attendance = Attendance.objects.filter(caregiver=office_profile, date__gte=start_date, date__lte=end_date)
    all_attendance = []
    total_hour_assigned = 0
    total_hour_worked = 0
    if schedule:
        # print(schedule_days)
        for sche in schedule:
            all_days = sche.get_only_dates()
            for date in all_days:
                att = Attendance.objects.filter(date=date, schedule=sche).first()
                if att:
                    total_hour_assigned += att.total_hour_assigned
                    total_hour_worked += att.total_hour_worked
                    all_attendance.append(att.to_json())
                else:
                    all_attendance.append({
                                        "date":date,
                                        "is_present":False,
                                        })
    # # print(all_attendance)
    
    return api_response(_("View Attendance Successfull"), data={
        "id":office_profile.id,
        "name":office_profile.user.full_name,
        "role":office_profile.user.get_role_display(),
        "total_hour_assigned":total_hour_assigned if total_hour_assigned else 0,
        "total_hour_worked":total_hour_worked if total_hour_worked else 0,
        "attendance":[att for att in all_attendance],
        })
    

# This is for Patient management EVV
@router.get("/client-view-evv/{user_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def client_view_evv(request, user_id, page_size:int=5, page:int=1, filters:EVVFilterSchema=Query()):
    from agency.utils import hours_between
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(_("User Not Found"), 404)
    user_profile = ClientProfile.objects.filter(user=user).first()
    if not user_profile:
        return api_response(_("User Profile Not Found"), 404)
    req_user, req_user_profile = get_user(request.auth.id, request.auth.role)
    agency_profile = get_linked_agency(user)
    start_date, end_date = filters.start_date, filters.end_date
    client_schedule = Schedule.objects.filter(
        caregiver__isnull=False, 
        member=user_profile,
        start_date__gte=start_date,
        end_date__lte=end_date
    ).order_by("-created_at")
    caregiver_listing = OfficeProfile.objects.filter(agencies=agency_profile).order_by("-created_at")
    final_list = []
    for caregiver in caregiver_listing:
        caregiver_attendance = Attendance.objects.filter(schedule__in=client_schedule, caregiver=caregiver)
        total_schedule_hour = caregiver_attendance.aggregate(Sum("total_hour_assigned")).get("total_hour_assigned__sum")
        total_worked_hour = caregiver_attendance.aggregate(Sum("total_hour_worked")).get("total_hour_worked__sum")
        if not total_schedule_hour:
            total_schedule_hour = 0
        if not total_worked_hour:
            total_worked_hour = 0
        final_list.append(
            [caregiver.id, caregiver.user.full_name, caregiver.user.get_role_display(), total_schedule_hour, total_worked_hour]
        )
    paginator = Paginator(final_list, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    paginated_json_data = [
        {
           "id":id,
           "name":name,
           "role":role,
           "assigned_hour":total_schedule_hour,
           "attendance_hour":total_worked_hour,
        }
        for id, name, role, total_schedule_hour, total_worked_hour in paginated_data
    ]
    pagination={
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Fetched Attendance"), data={
        "client_view_evv":paginated_json_data,
        "start_date":start_date,
        "end_date":end_date,
        "tolerance_range": str(user_profile.tolerance_distance_for_evv)+"ft",
        "pagination":pagination
    })


@router.get("/client-view-evv/{user_id}/{caregiver_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def client_view_evv_details(request, user_id, caregiver_id, filters:EVVFilterSchema=Query()):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(_("User Not Found"), 404)
    office_profile = OfficeProfile.objects.filter(id=caregiver_id).first()
    if not office_profile:
        return api_response(_("Caregiver Not Found"), 404)
    start_date, end_date = filters.start_date, filters.end_date
    schedule = Schedule.objects.filter(caregiver=office_profile, start_date__gte=start_date, end_date__lte=end_date)
    # attendance = Attendance.objects.filter(caregiver=office_profile, date__gte=start_date, date__lte=end_date)
    all_attendance = []
    if schedule:
        # print(schedule_days)
        for sche in schedule:
            all_days = sche.get_only_dates()
            for date in all_days:
                att = Attendance.objects.filter(date=date, schedule=sche).first()
                if att:
                    all_attendance.append(att.to_json())
                else:
                    all_attendance.append({
                                        "date":date,
                                        "is_present":False,
                                        })
    return api_response(_("Fetched Attendance"), data={
        "id":office_profile.id,
        "name":office_profile.user.full_name,
        "role":office_profile.user.get_role_display(),
        "unique_code":office_profile.unique_code,
        "attendance":[att for att in all_attendance],
    })


@router.get("/view-attendance/{caregiver_id}/{attendance_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def view_attendance(request, caregiver_id, attendance_id, client_id=None):
    office_staff = OfficeProfile.objects.filter(id=caregiver_id).first()
    if not office_staff:
        return api_response(_("Caregiver Not Found"), 404)
    
    attendance = Attendance.objects.filter(caregiver=office_staff, id=attendance_id).first()
    if not attendance:
        return api_response(_("Attendance Not Found"), 404)
    schedule = Schedule.objects.filter(id=attendance.schedule.id).first()
    schedule_task = ScheduleCareplan.objects.filter(schedule=schedule, completed_at__date=attendance.date)
    notes = Notes.objects.filter(schedule=schedule)

    return api_response(_("Attendance Fetched Successfully"), data={
        "id":office_staff.id,
        "name":office_staff.user.full_name,
        "role":office_staff.user.get_role_display(),
        "unique_code":office_staff.unique_code,
        "payer_source":schedule.member.payer_source if schedule.member else None,
        "attendance":attendance.to_json(),
        "schedule":schedule.to_json(),
        "schedule_task":[tsk.to_json() for tsk in schedule_task],
        "notes":[note.to_json() for note in notes]
    })


@router.patch("/change-attendance/{attendance_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def change_attendance(request, payload:ChangeAttendanceSchema, attendance_id):
    if payload.checkout < payload.checkin:
        return api_response(_("Checkout time should be greater than checkin"), 400)
    
    attendance = Attendance.objects.filter(id=attendance_id).first()
    if not attendance or not attendance.schedule or not office_owns(request.auth, attendance.schedule.agency):
        return api_response(_("Attendance Not Found"), 404)
    attendance.checkin = payload.checkin
    if not attendance.checkout:
        attendance.attendance_status = 'completed'
    attendance.checkout = payload.checkout
    attendance.save()
    return api_response(_("Changes Attendance Successfully"), data=attendance.to_json() if attendance else {})


@router.get("/time-attendance", auth=multi_auth)
@handle_errors
@require_role("Agency")
def time_attendance(request, filters: EVVFilterSchema = Query(), page_size: int = 5, page: int = 1):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    agency_profile = get_linked_agency(user)
    start_date, end_date = filters.start_date, filters.end_date

    # Get all relevant caregivers
    caregiver_profile = OfficeProfile.objects.filter(agencies=agency_profile).order_by("-created_at")

    # Get all relevant schedules in one query
    schedule_qs = Schedule.objects.filter(
        caregiver__in=caregiver_profile,
        start_date__gte=start_date,
        end_date__lte=end_date
    ).select_related("caregiver", "member")

    # Build caregiver -> schedule map
    caregiver_schedules = defaultdict(list)
    schedule_expected_dates = {}

    for sch in schedule_qs:
        caregiver_schedules[sch.caregiver_id].append(sch)
        schedule_expected_dates[sch.id] = set(sch.get_only_dates())

    # Get all Attendance records for these schedules
    attendance_qs = Attendance.objects.filter(
        schedule_id__in=schedule_expected_dates.keys()
    ).only("schedule_id", "date")

    # Build schedule_id -> attended dates map
    schedule_attended_dates = defaultdict(set)
    for att in attendance_qs:
        schedule_attended_dates[att.schedule_id].add(att.date)

    # Build final result
    final_list = []
    for caregiver in caregiver_profile:
        total_schedule_hour = 0
        total_worked_hour = 0
        total_late_count = 0
        missing_count = 0

        caregiver_attendance = Attendance.objects.filter(
            schedule__caregiver=caregiver,
            schedule__in=schedule_qs
        )

        total_schedule_hour = caregiver_attendance.aggregate(Sum("total_hour_assigned"))["total_hour_assigned__sum"] or 0
        total_worked_hour = caregiver_attendance.aggregate(Sum("total_hour_worked"))["total_hour_worked__sum"] or 0
        total_late_count = caregiver_attendance.aggregate(Sum("late_count"))["late_count__sum"] or 0

        for sch in caregiver_schedules.get(caregiver.id, []):
            expected_dates = schedule_expected_dates.get(sch.id, set())
            attended_dates = schedule_attended_dates.get(sch.id, set())
            missing = expected_dates - attended_dates
            missing_count += len(missing)

        final_list.append([
            caregiver.id,
            caregiver.user.full_name,
            caregiver.user.get_role_display(),
            round(total_schedule_hour, 2),
            round(total_worked_hour, 2),
            missing_count,
            total_late_count
        ])

    # Pagination
    paginator = Paginator(final_list, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []

    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }

    paginated_json_data = [
        {
            "id": id,
            "name": name,
            "role": role,
            "assigned_work": assigned_work,
            "actual_work": actual_work,
            "missing_count": missing_count,
            "total_late_count": total_late_count
        }
        for id, name, role, assigned_work, actual_work, missing_count, total_late_count in paginated_data
    ]

    return api_response(_("EVV Fetched Successfully"), data={
        "evv": paginated_json_data,
        "start_date":start_date,
        "end_date":end_date,
        "pagination": pagination
    })



@router.get("/time-attendance-details/{caregiver_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def time_attendance_details(request, caregiver_id, filters:EVVFilterSchema=Query()):
    office_staff = OfficeProfile.objects.filter(id=caregiver_id).first()
    if not office_staff:
        return api_response(_("Caregiver Not Found"), 404)
    start_date, end_date = filters.start_date, filters.end_date
    schedule = Schedule.objects.filter(caregiver=office_staff, start_date__gte=start_date, end_date__lte=end_date)
    all_attendance = []
    total_missed = 0
    total_att_percent = 0
    total_worked_hour = Attendance.objects.filter(schedule__in=schedule).aggregate(Sum("total_hour_worked")).get("total_hour_worked__sum")
    total_late_count = Attendance.objects.filter(schedule__in=schedule).aggregate(Count("late_count")).get("late_count__count")
    if not total_worked_hour:
        total_worked_hour = 0
    total_amount = office_staff.rate_per_hour * total_worked_hour if office_staff.rate_per_hour else 0
    if not total_late_count:
        total_late_count = 0
    total_assigned_days = 0
    for sche in schedule:
        total_missed += sche.missing_count()
        all_days = sche.get_only_dates()
        total_assigned_days += len(all_days)
        for date in all_days:
            att = Attendance.objects.filter(date=date, schedule=sche).first()
            # attendance_session = AttendanceSession.objects.filter(attendance=att)
            # if att:
            #     all_attendance.append({"attendance":att.to_json(),
            #                            "attendance_session":[att_session.to_json() for att_session in attendance_session]})
            # else:
            #     all_attendance.append({"attendance":{
            #                         "date":date,
            #                         "is_present":False,
            #                         },
            #                         "attendance_session":[]
            #                         })
            if att:
                all_attendance.append(att.to_json())
            else:
                all_attendance.append({
                                    "date":date,
                                    "is_present":False,
                                    })
                
    # Attendance Percent calculate
    #total_att_percent = round((total_assigned_days-total_missed)/total_assigned_days*100)
    
    
    if total_assigned_days > 0:
        total_att_percent = round(
            (total_assigned_days - total_missed) / total_assigned_days * 100
        )
    else:
        total_att_percent = 0

    
    return api_response(_("Fetched Successfully"),data={
        "id":office_staff.id,
        "name":office_staff.user.full_name,
        "role":office_staff.user.get_role_display(),
        "unique_code":office_staff.unique_code,
        "total_missed":total_missed,
        "total_amount":total_amount,
        "total_late_count":total_late_count,
        "total_att_percent":total_att_percent,
        "attendance":[att for att in all_attendance],
    })


@router.get("/payroll", auth=multi_auth)
@handle_errors
@require_role("Agency")
def payroll(request, page_size:int=5, page:int=1, filters:EVVFilterSchema=Query()):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("You Are not associate with an agency"), 404)
    start_date, end_date = filters.start_date, filters.end_date
    payroll = Payroll.objects.filter(agency=agency_profile, period_start__lte=end_date, period_end__gte=start_date)
    total_payroll = payroll.aggregate(total=Sum("net_pay")).get("total")
    if not total_payroll:
        total_payroll = 0
    paginator = Paginator(payroll, page_size)
    try:
        paginated_payroll = paginator.page(page)
    except EmptyPage:
        paginated_payroll = []
    paginated_json_payroll = [pay.to_json() for pay in paginated_payroll]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
        
    }
    return api_response(_("Payroll Fetched"), data={
        "payroll":paginated_json_payroll,
        "total_payroll":total_payroll,
        "pagination":pagination
    }) 


@router.post("/payroll", auth=multi_auth)
@handle_errors
@require_role("Agency")
@transaction.atomic
def add_payroll(request, payload:PayrollSchema):
    from agency.tasks import generate_payroll_task
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("You Are not associate with an agency"), 404)

    if Payroll.objects.filter(
        agency=agency_profile,
        period_start__lte=payload.end_date,
        period_end__gte=payload.start_date
    ).exists():
        return api_response(_("Payroll already exists for this time period"), 400)
    task_for_generate_payroll = threading.Thread(target=generate_payroll_task, args=(agency_profile, payload.start_date, payload.end_date))
    task_for_generate_payroll.start()
    return api_response(_("Payroll Added, It is in process")) 



@router.patch("/payroll/{payroll_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
@transaction.atomic
def edit_payroll(request, payload:PayrollEditSchema, payroll_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("You Are not associate with an agency"), 404)
    payroll = Payroll.objects.filter(id=payroll_id).first()
    if not payroll or payroll.agency_id != agency_profile.id:
        return api_response(_("Payrole Not Found"), 404)
    if payload.status:
        payroll.status = payload.status
    payroll.save()
    return api_response(_("Payroll Edited"), data=payroll.to_json()) 


@router.get("/payroll/{payroll_id}", auth=multi_auth)
@handle_errors
@require_role("Agency")
def view_payroll(request, payroll_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    if not agency_profile:
        return api_response(_("You Are not associate with an agency"), 404)
    payroll = Payroll.objects.filter(id=payroll_id).first()
    if not payroll:
        return api_response(_("Payrole Not Found"), 404)
    attendance = Attendance.objects.filter(caregiver=payroll.caregiver, date__lte=payroll.period_end, 
                                           date__gte=payroll.period_start).order_by("-created_at")
    
    return api_response(_("Payroll Fetched"), data={
        "payroll":payroll.to_json(),
        "attendance":[att.to_json() for att in attendance]
    }) 


@router.get("/charactaristics", auth=multi_auth)
@handle_errors
def charactaristics(request):
    charactaristics = Characteristic.objects.all()
    paginated_json_data = [{"id":char.id,"name":char.name} for char in charactaristics]
    return api_response(_("Fetched"), data=paginated_json_data)
    

@router.get("/reviews", auth=multi_auth)
@handle_errors
def reviews(request, page_size:int=5, page:int=1):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    agency_profile = get_linked_agency(user)
    caregiver = OfficeProfile.objects.filter(agencies=agency_profile).order_by("-created_at")
    office_staff = OfficeProfile.objects.filter(agency=agency_profile).order_by("-created_at")
    all_employee = caregiver | office_staff
    
    employee_ids = all_employee.values_list("user_id", flat=True)

    # Fetch average characteristic ratings
    review_data = (
        ReviewCharacteristic.objects
        .filter(review__reviewee__in=employee_ids)
        .values("review__reviewee")
        .annotate(
            avg_rating=Avg("rating"),
            total_reviews=Count("id")
        )
    )
    review_map = {item["review__reviewee"]: item for item in review_data}

    # Fetch goal completion data
    goal_data = (
        ReviewGoal.objects
        .filter(review__reviewee__in=employee_ids)
        .values("review__reviewee")
        .annotate(
            total_goals=Count("id"),
            achieved_goals=Count("id", filter=Q(is_achieved=True))
        )
    )
    goal_map = {item["review__reviewee"]: item for item in goal_data}


    result = []
    for emp in all_employee:
        user_obj = emp.user
        rid = user_obj.id
        review_info = review_map.get(rid)
        goal_info = goal_map.get(rid)

        avg_rating = review_info["avg_rating"] if review_info else 0
        total_reviews = review_info["total_reviews"] if review_info else 0

        goal_ratio = (
            goal_info["achieved_goals"] / goal_info["total_goals"]
            if goal_info and goal_info["total_goals"] > 0 else 0
        )

        final_score = None
        if avg_rating is not None:
            final_score = round(avg_rating + goal_ratio, 2)
        last_review_date = Review.objects.filter(reviewee=rid).last()
        last_review_month = Review.objects.filter(current_review_date__month=datetime.now(timezone.utc).month, reviewee=rid)
        result.append({
            "employee_id": str(rid),
            "name": user_obj.get_full_name(),
            "role": emp.user.get_role_display(),
            "final_score": final_score,
            "total_reviews": total_reviews,
            "average_rating": round(avg_rating, 2) if avg_rating is not None else None,
            "total_goals": goal_info["total_goals"] if goal_info else 0,
            "achieved_goals": goal_info["achieved_goals"] if goal_info else 0,
            "goal_completion": round(goal_ratio, 2),
            "last_review_date":last_review_date.current_review_date if last_review_date else None,
            "is_reviewed":True if last_review_month else False,  
        })
    paginator = Paginator(result, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    paginated_json_data = [res for res in paginated_data]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
        
    }
    return api_response(_("Review Fetched Successfully"), data={
        "emp_review":paginated_json_data,
        "pagination":pagination})


@router.post("/reviews", auth=multi_auth)
@handle_errors
@transaction.atomic
def create_review(request, payload: ReviewCreateIn):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)

    reviewee = User.objects.filter(id=payload.reviewee_id).first()
    review = Review.objects.create(
        reviewer=user,
        reviewee=reviewee,
        last_review_date=payload.last_review_date,
        current_review_date=payload.current_review_date
    )

    # Save characteristics
    for char_data in payload.characteristics:
        ReviewCharacteristic.objects.create(
            review=review,
            characteristic_id=char_data.characteristic_id,
            rating=char_data.rating
        )

    from dateutil.relativedelta import relativedelta
    
    # Save goals
    ReviewGoal.objects.create(
        review=review,
        title=payload.goal,
        date=datetime.now(timezone.utc)+relativedelta(months=1)
    )
    
    

    today = datetime.now(timezone.utc)
    previous_month_date = today - relativedelta(months=1)

    prev_month = previous_month_date.month
    prev_year = previous_month_date.year
    
    previous_review = Review.objects.filter(reviewer=user, created_at__month=prev_month, created_at__year=prev_year).last()
    review_goal = ReviewGoal.objects.filter(review=previous_review, date__month=datetime.now(timezone.utc).month, 
                                            date__year=datetime.now(timezone.utc).year).last()
    if review_goal:
        review_goal.comment = payload.comment
        review_goal.is_achieved = payload.is_achieved
        review_goal.save()

    return {
        "id": review.id,
        "reviewee_id": review.reviewee.id,
        "current_review_date": review.current_review_date,
    }


@router.get("/reviews/{user_id}", auth=multi_auth)
@handle_errors
def get_review(request, user_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    reviewee = User.objects.filter(id=user_id).first()
    if not reviewee or not can_access_user(user, reviewee):
        return api_response(_("Reviewee Not Found"), 404)
    
    
    
    review = Review.objects.filter(reviewee=reviewee).last()
    if not review:
        return api_response(_("Review Not Found"), 404)

    review_char = ReviewCharacteristic.objects.filter(review=review)
    if not review_char.exists():
        return api_response(_("Review Characteristics Not Found"), 404)

    review_goal = ReviewGoal.objects.filter(review=review).last()
    if not review_goal:
        return api_response(_("Review Goal Not Found"), 404)



    from dateutil.relativedelta import relativedelta

    today = datetime.now(timezone.utc)
    previous_month_date = today + relativedelta(months=1)

    prev_month = previous_month_date.month
    prev_year = previous_month_date.year
    previous_review = ReviewGoal.objects.filter(date__month=prev_month, date__year=prev_year).last()
    return api_response(_("Review Fetched Successfully"), data={
        "employee_id":user.employee_id,
        "employee_name":user.full_name,
        "employee_role":user.get_role_display(),
        "reviewee_name":reviewee.full_name,
        "reviewee_role":reviewee.get_role_display(),
        "review":review.to_json(),
        "review_char":[char.to_json() for char in review_char],
        "current_review_goal":review_goal.to_json() if review_goal else {} ,
        "upcoming_review_goal":previous_review.to_json() if previous_review else {},
    })

# For Task Assigned User Prospective(Scheduler, Nurse)
@router.get("/task-assigned", auth=multi_auth)
@handle_errors
def task_list(request, page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    task = Task.objects.filter(assigned_to=user_profile).order_by("-created_at")
    paginator = Paginator(task, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    paginated_json_data = [tsk.to_json() for tsk in paginated_data]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Review Fetched Successfully"), data={
        "task":paginated_json_data,
        "pagination":pagination})
    
    
@router.patch("/task-assigned/{task_id}", auth=multi_auth)
@handle_errors
def task_update(request, payload:TaskUpdateSchema, task_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    task = Task.objects.filter(id=task_id).first()
    if not task or not (
        (task.assigned_to and task.assigned_to.user_id == user.id) or office_owns(user, task.assigned_by)
    ):
        return api_response(_("No Task Found"), 404)
    task.status = payload.status
    task.note = payload.note
    task.save()
    
    return api_response(_("Review Update Successfully"))



@router.patch("/change-password/{user_id}", auth=multi_auth)
@require_role(["Agency", "scheduler", "nurse"])
@handle_errors
def change_password(request, user_id, payload:ChangePasswordSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("Office User Not Found"), 404)
    agency_profile = caller_agency(user)
    user_by_id = User.objects.filter(id=user_id).first()
    # SECURITY: only allow resetting passwords of users inside the caller's own agency,
    # and never of the agency owner or super admins.
    if (not user_by_id or user_by_id.role in (User.AGENCY, User.SUPERADMIN) or user_by_id.is_superuser
            or not user_belongs_to_agency(user_by_id, agency_profile)):
        return api_response(_("User Not Found"), 404)
    
    user_by_id.set_password(payload.password)
    user_by_id.save()
    
    # Send Email To User
    send_email(subject="Password Changed", message=f"Your New Password is {payload.password}, \n Kindly login by using this password in future, \n Thank You", recipient_list=[user_by_id.email], from_email=None)
    
    return api_response(_("Password Changed Successfully"))

##################################################### Start For mobile application



# For Caregivers/Member Schedule View

@router.patch("/set-radius", auth=multi_auth)
@require_role(["caregiver"])
@handle_errors
def set_redius(request, payload:RadiusSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("No User Found"), 404)
    user_profile.notification_radius = payload.radius
    user_profile.save()
    return api_response(_("Radius Changed Successfully"), data={"radius":user_profile.notification_radius})



@router.get("/view-schedule/{schedule_status}", auth=multi_auth)
@require_role(["caregiver", "client"])
@handle_errors
def view_schedule(request, schedule_status:str, page:int=1, page_size:int=10):
    schedule_status = schedule_status.title()
    if schedule_status not in [value for key, value in Schedule.SCHEDULE_STATUS]:
        return api_response(_("Data Not Found due to wrong status"), 400)
    user, user_profile = get_user(user_id=request.auth.id, role=request.auth.role)
    if not user and not user_profile:
        return api_response(_("No User Found"), status=400)
    if not user_profile.is_conn_to_agency:
        return api_response(message=_("You are not connect to any agency")) 
    #======================= add date time filter to show only today and upcoming schedule =======================
    today = datetime.now().date()
    current_time = datetime.now().time()
    schedules = []
    if user.role == User.CAREGIVER:
        schedules = Schedule.objects.filter(Q(schedule_status=schedule_status), caregiver=user_profile, agency__in = user_profile.agencies.all()).order_by("-created_at")
    elif user.role == User.CLIENT:
        schedules = Schedule.objects.filter(Q(schedule_status=schedule_status), member=user_profile, agency=user_profile.agency).order_by("-created_at")
        
    # Apply time-based filtering (like in view_open_shift) for active schedule types
    if schedule_status in ["Accept", "Pending", "OpenShift", "Emergency", "Reschedule", "Ongoing"]:
        valid_schedules = []
        for schedule in schedules:
            if schedule.end_date and schedule.end_date < today:
                continue
                
            has_future_slot = False
            for day in schedule.get_monthly_schedule_dates():
                if day["date"] > today:
                    has_future_slot = True
                    break
                elif day["date"] == today:
                    if day["end_time"]:
                        if day["end_time"] > current_time:
                            has_future_slot = True
                            break
                    else:
                        has_future_slot = True
                        break
                        
            if has_future_slot:
                valid_schedules.append(schedule)
        schedules = valid_schedules
    #================end of date time filter =======================                
    paginator = Paginator(schedules, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    paginated_schedule = [schedule.to_json() for schedule in paginated_data]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    
    for schedule in schedules:
        validate_user_agency_access(user, schedule.agency)
    
    return api_response(message=_("Schedule Fetched Successfull"), 
                        data={
                            "schedules":paginated_schedule,
                            "pagination":pagination
                        })

# from django.utils import timezone

@router.get("/view-open-shift", auth=multi_auth)
@require_role(["caregiver"])
@handle_errors
def view_open_shift(request, page:int=1, page_size:int=10, is_emergency:bool=False):
    user, user_profile = get_user(user_id=request.auth.id, role=request.auth.role)
    if not user and not user_profile:
        return api_response(_("No User Found"), status=400)
    if not user_profile.is_conn_to_agency:
        return api_response(message=_("You are not connect to any agency"))
    agency = get_linked_agency(user)

    caregiver_location = user.location

    # If caregiver has no location, return empty schedules with consistent format
    if not caregiver_location:
        pagination = {
            "page": page,
            "page_size": page_size,
            "total_pages": 0,
            "total_items": 0,
        }
        return api_response(message=_("Schedule Fetched Successfull"), 
                            data={
                                "schedules":[],
                                "pagination":pagination
                            })

    today = datetime.now(timezone.utc).date()
    # schedules = (
    #     Schedule.objects
    #     .filter(
    #         Q(agency__in=agency) & 
    #         (Q(caregiver=None) | Q(caregiver=user_profile))
    #     )
    #     .filter(
    #         Q(location__distance_lte=(caregiver_location, D(mi=user_profile.notification_radius))) 
    #     )
    #     .filter(created_at__date__gte=today)
    #     .order_by("-created_at")
    # )
    # logger.info(f"Schedules before emergency filter: {schedules.count()}")
    # schedules = (
    #     Schedule.objects
    #     .filter(Q(agency__in=agency, caregiver=None))
    #     .filter(
    #         Q(location__distance_lte=(caregiver_location, D(mi=user_profile.notification_radius))) 
    #     )
    #     .filter(created_at__date__gte=today)
    #     .order_by("-created_at")
    # )

    # if is_emergency:
    #     schedules = schedules.filter(is_emergency=True, schedule_status="Emergency")
#     filters = Q(agency__in=agency) & (
#     Q(caregiver__isnull=True) | Q(caregiver=user_profile)
# )


#     if is_emergency:
#         filters &= Q(is_emergency=True, schedule_status="Emergency")
#     else:
#         filters &= Q(is_emergency=False, schedule_status="OpenShift")  

#     schedules = Schedule.objects.filter(filters).filter(
#         location__distance_lte=(caregiver_location, D(mi=user_profile.notification_radius)),
#         created_at__date__gte=today,
        
#     ).order_by("-created_at")
    
   

    filters = Q(agency__in=agency) & (
        Q(caregiver__isnull=True) | Q(caregiver=user_profile)
    )

    if is_emergency:
        filters &= Q(is_emergency=True, schedule_status="Emergency")
    else:
        filters &= Q(is_emergency=False, schedule_status="OpenShift")


    schedules = Schedule.objects.filter(filters).filter(
        location__distance_lte=(caregiver_location, D(mi=user_profile.notification_radius)),
    ).distinct().order_by("-created_at")
    
    # Filter out schedules where all shifts have passed
    current_datetime = datetime.now()
    current_date = current_datetime.date()
    current_time = current_datetime.time()
    
    valid_schedules = []
    for schedule in schedules:
        if schedule.end_date and schedule.end_date < current_date:
            continue
            
        has_future_slot = False
        for day in schedule.get_monthly_schedule_dates():
            if day["date"] > current_date:
                has_future_slot = True
                break
            elif day["date"] == current_date:
                if day["end_time"]:
                    if day["end_time"] > current_time:
                        has_future_slot = True
                        break
                else:
                    has_future_slot = True
                    break
                    
        if has_future_slot:
            valid_schedules.append(schedule)

    paginator = Paginator(valid_schedules, page_size)
    try:
        paginated_data = paginator.page(page)
        paginated_schedule = [schedule.to_json() for schedule in paginated_data]
    except EmptyPage:
        paginated_schedule = []
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(message=_("Schedule Fetched Successfull"), 
                        data={
                            "schedules":paginated_schedule,
                            "pagination":pagination
                        })

from core.utils import validate_user_agency_access

# @router.get("/view-schedule-detail/{schedule_id}", auth=multi_auth)
# @require_role(["caregiver", "client", "agency"])
# @handle_errors
# def view_schedule_detail(request, schedule_id, page:int=1, page_size:int=5):
#     "View schedule details for caregivers, clients, and agencies with proper access control."
#     user, user_profile = get_user(request.auth.id, request.auth.role)
#     if not user and not user_profile:
#         return api_response(_("User Not Found"), 404)
#     schedule = Schedule.objects.filter(id=schedule_id).first()
#    #find caregiver and client profile
#     caregiver_profile = None
#     client_profile = None
#     if schedule.caregiver:
#         caregiver_profile = OfficeProfile.objects.filter(id=schedule.caregiver.id).first()
#     if schedule.member:
#         client_profile = ClientProfile.objects.filter(id=schedule.member.id).first()


   
@router.get("/view-schedule-detail/{schedule_id}", auth=multi_auth)
@require_role(["caregiver", "client", "agency"])
@handle_errors
def view_schedule_detail(request, schedule_id, page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    logger.info(f"User: {user}, User Profile: {user_profile}")
    schedule = Schedule.objects.filter(id=schedule_id).first()
    logger.info(f"User: {user}, Schedule: {schedule}")
    caregiver= OfficeProfile.objects.filter(user=user).first() if user.role == User.CAREGIVER else None
    logger.info(f"Caregiver Profile: {caregiver}")
    client= ClientProfile.objects.filter(user=user).first() if user.role == User.CLIENT else None
    logger.info(f"Client Profile: {client}")
    caregiver_agencies = caregiver.agencies.all() if caregiver else None
    logger.info(f"Caregiver Agencies: {caregiver_agencies}")
    
    
    if schedule is None:
        return api_response(_("Schedule Not Found"), 404)
    if user.role == User.CAREGIVER and schedule.agency not in caregiver_agencies:
        return api_response(_("User Not Found"), 409)
    logger.info(f"Schedule Agency: {schedule.member}, Caregiver Agencies: {client}")
    if user.role == User.CLIENT and client.is_conn_to_agency is False: 
        return api_response(_("User Not Found"), 409) 

    # Validate user access to the schedule's agency
    #schedule_days = ScheduleDateTime.objects.filter(schedule=schedule)
        
    #validate_user_agency_access(user, schedule.agency)

    careplans = []
    if user.role == User.CLIENT:
        user_profile = ClientProfile.objects.filter(user=user).first()
        careplans = CarePlan.objects.filter(user=user_profile)
    else:
        user_profile = OfficeProfile.objects.filter(user=user).first()
        if schedule.member:
            client_profile = ClientProfile.objects.filter(id=schedule.member.id).first()
            careplans = CarePlan.objects.filter(user=client_profile)
    schedule_careplans = ScheduleCareplan.objects.filter(schedule=schedule).order_by("-created_at")
    return api_response(_("Schedule details fetched"), data={
        "schedule":schedule.to_json(page=page, page_size=page_size),
        "care_plan":[careplan.to_json() for careplan in careplans],
        "schedule_careplan":[schedule_careplan.to_json() for schedule_careplan in schedule_careplans],
    })


     
        
@router.patch("/change-residence-status", auth=multi_auth)
@require_role(["caregiver", "client", "agency"])
@handle_errors
@transaction.atomic
def change_residence_status(request, payload:ResidenceStatusSchema, schedule_id:str=None, client_id:str=None):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    if user.role == User.CAREGIVER:
        if schedule_id:
            schedule = Schedule.objects.filter(id=schedule_id).first()
            validate_user_agency_access(user, schedule.agency)
            member_profile = ClientProfile.objects.filter(id=schedule.member.id).first()
            if member_profile:
                member_profile.residence_status = payload.status
                member_profile.save()
            else:
                return api_response(_("Member Not Found"), 404)
        else:
            return api_response(_("You need to send schedule id"), 400)
    elif user.role == User.CLIENT:
        user_profile.residence_status = payload.status
        user_profile.save()
    else:
        member_profile = ClientProfile.objects.filter(id=client_id).first()
        if not member_profile:
            user = User.objects.filter(id=client_id).first()
            member_profile = ClientProfile.objects.filter(user=user).first()
        if not member_profile:
            return api_response(_("Member Not Found"), 404)
        member_profile.residence_status = payload.status
        member_profile.save()
    return api_response(_("Change Residence Address Successfully"))
        

@router.patch("/change-schedule/{schedule_id}", auth=multi_auth)
@require_role(["caregiver", "client"])
@handle_errors 
@transaction.atomic   
def change_schedule(request, schedule_id, payload:ChangeScheduleSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"),404)
    schedule = Schedule.objects.filter(id=schedule_id).first()
    if not schedule:
        return api_response(_("Schedule Not Found"), 400)
    # #======================add 409 for user not found if user try to access schedule which is not related to them========================
    caregiver= OfficeProfile.objects.filter(user=user).first() if user.role == User.CAREGIVER else None
    logger.info(f"Caregiver Profile: {caregiver}")
    client= ClientProfile.objects.filter(user=user).first() if user.role == User.CLIENT else None
    logger.info(f"Client Profile: {client}")
    caregiver_agencies = caregiver.agencies.all() if caregiver else None
    logger.info(f"Caregiver Agencies: {caregiver_agencies}")
    if user.role == User.CAREGIVER and schedule.agency not in caregiver_agencies:
        return api_response(_("User Not Found"), 409)
    logger.info(f"Schedule Agency: {schedule.member}, Caregiver Agencies: {client}")
    if user.role == User.CLIENT and client.is_conn_to_agency is False: 
        return api_response(_("User Not Found"), 409) 
    # #=================================end=======================

    schedule = Schedule.objects.filter(id=schedule_id).first()
    schedule_status = payload.schedule_status.title() if isinstance(payload.schedule_status, str) else str(payload.schedule_status)

    if schedule_status not in ["Accept", "Reject", "Reschedule"]:
        return api_response(_("Schedule Status is not there"), status=400)
    if schedule.schedule_status=="Accept" and schedule_status=="Accept":
        return api_response(_("Schedule is already accepted by another caregiver"), status=400)
    if schedule.caregiver:
        caregiver_profile = OfficeProfile.objects.filter(id=schedule.caregiver.id).first()
    else:
        caregiver_profile = user_profile
    if schedule_status == "Reject":
        schedule.reason = payload.reason
        if request.auth.role == User.CAREGIVER and schedule.is_emergency==True:
            schedule.caregiver = None
            schedule.schedule_status = "Emergency"
        elif request.auth.role == User.CAREGIVER:
            schedule.caregiver = None
            schedule.schedule_status = "OpenShift"
        schedule.reason = payload.reason
        schedule.save()
        
        
        # Save Notification To Office Staff(Agency)
        save_notification(title=_("Schedule Rejected"),
            description=_("Schedule is Rejected, kindly check schedule"), user_id=schedule.agency.user.id, schedule_id=schedule.id)
        
        return api_response(message=_("Schedule removed from your scheduled list"), data=schedule.to_json())
    elif schedule_status == "Accept":
        
        
        
        from django.utils.timezone import now
        from datetime import datetime

        current_datetime = now()
        current_date = current_datetime.date()

        # ❌ Case 1: Entire schedule expired
        if schedule.end_date and schedule.end_date < current_date:
            return api_response(
                message=_("You cannot accept this schedule as it has already expired"),
                status=400
            )

        # ❌ Case 2: Today schedule but time already passed
        if schedule.start_date and schedule.end_date and schedule.start_date <= current_date <= schedule.end_date:

            today_day = current_date.strftime("%A").lower()

            today_slots = ScheduleDateTime.objects.filter(
                schedule=schedule,
                schedule_day=today_day
            )

            # If today's schedule exists
            if today_slots.exists():

                all_passed = True

                for slot in today_slots:
                    if slot.end_time:
                        # Combine date + time
                        slot_end_datetime = datetime.combine(current_date, slot.end_time)

                        # Make it timezone-aware same as current_datetime
                        slot_end_datetime = current_datetime.replace(
                            hour=slot_end_datetime.hour,
                            minute=slot_end_datetime.minute,
                            second=0,
                            microsecond=0
                        )

                        # If any slot is still in future → allow accept
                        if slot_end_datetime > current_datetime:
                            all_passed = False
                            break

                # If all slots are passed → block
                if all_passed:
                    return api_response(
                        message=_("You cannot accept this schedule as today's time has already passed"),
                        status=400
                    )
                            
                    
                    
                            
        if schedule.schedule_status == "OpenShift" or schedule.schedule_status == "Emergency":
            # conflict_exists = Schedule.objects.filter(
            #             caregiver=caregiver_profile,
            #         ).filter(
            #             Q(start_date=schedule.start_date, end_date=schedule.end_date) |
            #             Q(start_date__lte=schedule.start_date, end_date__gte=schedule.start_date) |
            #             Q(start_date__lte=schedule.end_date, end_date__gte=schedule.end_date)
            #         ).exists()
            # # print(conflict_exists)
            # schedule_days = ScheduleDateTime.objects.filter(schedule=schedule)
            # if conflict_exists:
            #     for day, time in payload.schedule_days.items():
            #         if ScheduleDateTime.objects.filter(
            #             schedule__caregiver=caregiver_profile,
            #             schedule_day=day,
            #             schedule__start_date__lte=payload.end_date,
            #             schedule__end_date__gte=payload.start_date,
            #             start_time__lt=time.end_time,
            #             end_time__gt=time.start_time
            #         ).exists():
            #             return api_response(message=_("Schedule already exists for this day and time"), status=400)
            # Determine the date range to check
            check_start_date = payload.start_date if payload.start_date else schedule.start_date
            check_end_date = payload.end_date if payload.end_date else schedule.end_date
            
            # Check for existing schedule conflicts at ScheduleDateTime level
            # This check applies regardless of other schedule-level conflicts
            for day, time in payload.schedule_days.items():
                if ScheduleDateTime.objects.filter(
                    schedule__caregiver=caregiver_profile,
                    schedule__schedule_status="Accept",  # Only check against accepted schedules
                    schedule_day=day.lower(),
                    schedule__start_date__lte=check_end_date,
                    schedule__end_date__gte=check_start_date,
                    start_time__lt=time.end_time,
                    end_time__gt=time.start_time
                ).exclude(schedule__id=schedule_id).exists():  # Exclude current schedule
                    return api_response(message=_("Schedule already exists for this day and time"), status=400)

            
        elif schedule.schedule_status == "Reschedule":
            if not schedule.is_reschedule_approved:
                return api_response(_("Your Reschedule Is not approved by office kindly wait till it approve"), 400)
        schedule.schedule_status = "Accept"
        schedule.caregiver = caregiver_profile
        schedule.save()
        
        # Send and Save Notification To Mobile(Caregiver, Client)
        send_notification(title=_("Schedule Accepted"),
            body=_("Your Schedule is Accepted, kindly check schedule"), user_id=schedule.member.user.id)
        save_notification(title=_("Schedule Accepted"),
                    description=_("Your Schedule is Accepted, kindly check schedule"), user_id=schedule.member.user.id, schedule_id=schedule.id)
        send_notification(title=_("Schedule Accepted"),
                    body=_("Your Schedule is Accepted, kindly check schedule"), user_id=schedule.caregiver.user.id)
        save_notification(title=_("Schedule Accepted"),
                    description=_("Your Schedule is Accepted, kindly check schedule"), user_id=schedule.caregiver.user.id, schedule_id=schedule.id)
        
        # Save Notification To Office Staff(Agency)
        save_notification(title=_("Schedule Accepted"),
                    description=_("Schedule is Accepted, kindly check schedule"), user_id=schedule.agency.user.id, schedule_id=schedule.id)
        
        return api_response(message=_("Schedule Accepted kindly checkin when you reach in client's location"), data=schedule.to_json())
    elif schedule_status == "Reschedule":
        if not request.auth.role == User.CAREGIVER:
            return api_response(_("You can't reschedule only caregiver will, thank you"), 400)
        

        # conflict_exists = Schedule.objects.filter(
        #                 caregiver=caregiver_profile,
        #             ).filter(
        #                 Q(start_date=payload.start_date, end_date=payload.end_date) |
        #                 Q(start_date__lte=payload.start_date, end_date__gte=payload.start_date) |
        #                 Q(start_date__lte=payload.end_date, end_date__gte=payload.end_date)
        #             ).exists()
        # # print(conflict_exists)
        # if conflict_exists:
        #     for day, time in payload.schedule_days.items():
        #         if ScheduleDateTime.objects.filter(
        #             schedule__caregiver=caregiver_profile,
        #             schedule_day=day,
        #             schedule__start_date__lte=payload.end_date,
        #             schedule__end_date__gte=payload.start_date,
        #             start_time__lt=time.end_time,
        #             end_time__gt=time.start_time
        #         ).exists():
        #             return api_response(message=_("Schedule already exists for this day and time"), status=400)
        # Check for existing schedule conflicts at ScheduleDateTime level
        # This check applies to all reschedule attempts
        for day, time in payload.schedule_days.items():
            if ScheduleDateTime.objects.filter(
                schedule__caregiver=caregiver_profile,
                schedule__schedule_status="Accept",  # Only check against accepted schedules
                schedule_day=day.lower(),
                schedule__start_date__lte=payload.end_date,
                schedule__end_date__gte=payload.start_date,
                start_time__lt=time.end_time,
                end_time__gt=time.start_time
            ).exclude(schedule__id=schedule_id).exists():  # Exclude current schedule
                return api_response(message=_("Schedule already exists for this day and time"), status=400)
       


        schedule_day_time = ScheduleDateTime.objects.filter(schedule=schedule)
        if payload.start_date:
            schedule.start_date = payload.start_date
        if payload.end_date:
            schedule.end_date = payload.end_date
        schedule.schedule_status = "Reschedule"
        if payload.reason:
            schedule.reason = payload.reason
        schedule.is_reschedule = True
        schedule.save()
        
        payload_days = [d.lower() for d in payload.schedule_days.keys()]
        for day_obj in schedule_day_time:
            if day_obj.schedule_day not in payload_days:
                day_obj.delete()
                
        for day, time in payload.schedule_days.items():
            schedule_per_day = schedule_day_time.filter(schedule_day=day).first()
            if schedule_per_day:
                schedule_per_day.schedule_day = day.lower()
                schedule_per_day.start_time = time.start_time
                schedule_per_day.end_time = time.end_time
                schedule_per_day.save()
            else:
                new_day_add = ScheduleDateTime.objects.create(schedule=schedule, schedule_day=day, 
                                                          start_time=time.start_time, end_time=time.end_time)
        
        # Save Notification To Office Staff(Agency)
        save_notification(title=_("Shift Reschedule"),
                    description=_("One Shift Reschedule , kindly check schedule"), user_id=schedule.agency.user.id, schedule_id=schedule.id)
        if schedule.member and schedule.caregiver:
            send_notification(title=_("Shift Reschedule"),
                        body=_("Schedule Updated, kindly check your schedule"), user_id=schedule.member.user.id)
            send_notification(title=_("Shift Reschedule"),
                        body=_("Schedule Updated, kindly check your schedule"), user_id=schedule.caregiver.user.id)
        
        return api_response(_("Reschedule Successfully"), data=schedule.to_json())
        
    
# End For Schedule Related


@router.get("/caregivers", auth=multi_auth)
@require_role(["Agency", "client", "caregiver"])
@handle_errors
def caregivers(request, filters:CaregiverFilter = Query(), page:int=1, page_size:int=10):
        # Get the user with agency role
        # agency_user = User.objects.filter(id=request.auth.id, role=request.auth.role).first()
        user_obj = User.objects.filter(id=request.auth.id).first()
        agency_profile = get_linked_agency(user_obj)
        if not agency_profile:
            return api_response(message=_("Agency Not Found"), status=404)

        # Get caregivers connected to this agency
        caregivers = OfficeProfile.objects.filter(agencies=agency_profile).order_by("-created_at")
        filter_caregivers = filters.filter(caregivers)
        paginator = Paginator(filter_caregivers, page_size)
        try:
            paginated_caregivers = paginator.page(page)
            caregiver_json = [
                                {"name":caregiver.user.full_name, "role":caregiver.user.get_role_display(),
                                 "services":[service.to_json() for service in caregiver.services.all() if service],
                                 "profile_picture":caregiver.user.profile_picture_url, 
                                 "user_description":caregiver.user.user_description,
                                 "others":caregiver.to_json()} 
                                for caregiver in paginated_caregivers
                            ]        
        except EmptyPage:
            caregiver_json = []
        pagination = {
            "page": page,
            "page_size": page_size,
            "total_pages": paginator.num_pages,
            "total_items": paginator.count,
        }
        return api_response(message=_("Successfully fetched"), 
                        data={
                            "caregivers":caregiver_json,
                            "pagination":pagination
                        })
        
        
@router.get("/view-caregiver/{caregiver_id}", auth=multi_auth)
@handle_errors
@require_role(["Agency", "client", "caregiver"])
def view_caregiver(request, caregiver_id):
    office_staff = OfficeProfile.objects.filter(id=caregiver_id).first()
    if not office_staff:
        user = User.objects.filter(id=caregiver_id).first()
        office_staff = OfficeProfile.objects.filter(user=user).first()
    user = User.objects.filter(id=office_staff.user.id).first()
    if not office_staff and not user:
        return api_response(_("User Not Found"), status=404)
    certificates = TrainingCertificate.objects.filter(caregiver=office_staff)

    return api_response(_("Fetched SuccessFully"), data={
        "user":user.to_json(),
        "profile":office_staff.to_json(),
        "certificates":[certificate.to_json() for certificate in certificates]
    })


# For member
@router.get("/view-schedule-caregivers", auth=multi_auth)
@handle_errors
@require_role(["client"])
def view_schedule_caregivers(request, schedule_status=None, page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"),status=404)
    schedules = Schedule.objects.filter(Q(schedule_status__icontains="Accept") | Q(schedule_status__icontains="Finished"), member=user_profile).select_related("caregiver__user").order_by("-created_at")
    if schedule_status and schedule_status.lower() == 'current':
        schedules = Schedule.objects.filter(Q(schedule_status__icontains="Accept"), member=user_profile).select_related("caregiver__user").order_by("-created_at")
    if schedule_status and schedule_status.lower() == "past":
        schedules = Schedule.objects.filter(Q(schedule_status__icontains="Finished"), member=user_profile).select_related("caregiver__user").order_by("-created_at")
    paginator = Paginator(schedules, page_size)
    try:
        paginated_data = paginator.page(page)
    except:
        paginated_data = []
        
    for schedule in schedules:
        validate_user_agency_access(user, schedule.agency)
        
    caregiver_list = [{
                    "user_id":caregiver.caregiver.user.id,
                    "profile_id":caregiver.caregiver.id,
                    "name":caregiver.caregiver.user.full_name,
                    "role":caregiver.caregiver.user.role,
                    "profile_picture":caregiver.caregiver.user.profile_picture_url,
                    "user_description":caregiver.caregiver.user.user_description,
                    "experience":caregiver.caregiver.total_experience,
                    "rating":caregiver.caregiver.rating} for caregiver in paginated_data if caregiver]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("View Caregiver Successfully"), data={
        "caregivers":caregiver_list,
        "pagination":pagination
    })   
        
        

@router.get("/care-plans", auth=multi_auth)
@handle_errors
def view_care_plans(request, filters:CarePlanFilter = Query(), page:int=1, page_size:int=10):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    if user.role != 5:
        return api_response(_("Only member can view their careplans"), status=404)
        
    careplans = CarePlan.objects.filter(user=user_profile).order_by("-created_at")
    filter_careplans = filters.filter(careplans)
    paginator = Paginator(filter_careplans, page_size)
    try:
        paginated_careplans = paginator.page(page)
        paginated_json_careplans = [careplan.to_json() for careplan in paginated_careplans]
    except EmptyPage:
        paginated_json_careplans = []
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Careplan Fetched Successfull"), data={
        "careplans":paginated_json_careplans,
        "pagination":pagination
    })


@router.get("/courses-ongoing", auth=multi_auth)
@handle_errors
def courses_ongoing(request, filters: CourseFilterSchema = Query(), page: int = 1, page_size: int = 5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user or not user_profile:
        return api_response(_("User Not Found"), status=404)

    # Base queryset: filter courses once
    courses_qs = (
        Course.objects.filter(agency__in=user_profile.agencies.all())
        .order_by("-created_at")
    )

    # Apply any filters from schema
    courses_qs = filters.filter(courses_qs)

    # Prefetch videos and annotate counts
    courses_qs = (
        courses_qs
        .prefetch_related(
            Prefetch("trainingvideo_set", queryset=TrainingVideo.objects.only("id", "course"))
        )
        .annotate( 
            total_videos=Count("trainingvideo", distinct=True),
            watched_videos=Count(
                "trainingvideo__caregivertrainingprogress",
                filter=Q(trainingvideo__caregivertrainingprogress__caregiver=user_profile,
                         trainingvideo__caregivertrainingprogress__video_status="completed"),
                distinct=True
            ),
            ongoing_videos=Count(
                "trainingvideo__caregivertrainingprogress",
                filter=Q(trainingvideo__caregivertrainingprogress__caregiver=user_profile,
                         trainingvideo__caregivertrainingprogress__video_status="ongoing"),
                distinct=True
            )
        )
    )

    # Filter only courses with watched/ongoing videos
    courses_qs = courses_qs.filter(
        Q(watched_videos__gt=0) | Q(ongoing_videos__gt=0)
    )

    # Pagination
    paginator = Paginator(courses_qs, page_size)
    try:
        paginated_courses = paginator.page(page)
    except EmptyPage:
        paginated_courses = []

    # Build response in one loop
    result = [
        {
            "course": course.to_json(),
            "total_videos": course.total_videos,
            "watched_videos": course.watched_videos,
        }
        for course in paginated_courses
    ]

    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }

    return api_response(_("Courses Fetched"), data={
        "courses": result,
        "pagination": pagination
    })

   

@router.get("/courses-all", auth=multi_auth)
@handle_errors
def courses_all(request, filters:CourseFilterSchema=Query(), page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    courses = Course.objects.filter(agency__in=user_profile.agencies.all()).order_by("-created_at")
    filter_courses = filters.filter(courses)
    paginator = Paginator(filter_courses, page_size)
    try:
        paginated_courses = paginator.page(page)
    except EmptyPage:
        paginated_courses = []
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    paginated_json_courses = [course.to_json() for course in paginated_courses if paginated_courses]
    return api_response(_("Courses Fetched"), data={
        "courses":paginated_json_courses,
        "pagination":pagination
    })


@router.get("/courses-popular", auth=multi_auth)
@handle_errors
def courses_popular(request, filters:CourseFilterSchema=Query(), page:int=1, page_size:int=5):
    caregiver = User.objects.filter(id=request.auth.id, role=User.CAREGIVER).first()
    caregiver_profile = OfficeProfile.objects.filter(user=caregiver).first()
    if not caregiver and not caregiver_profile:
        return api_response(_("Caregiver Not Found"), 404)
    popular_courses = get_popular_courses(filters, caregiver_profile.agencies.all())
    paginator = Paginator(popular_courses, page_size)
    try:
        paginated_courses = paginator.page(page)
    except:
        paginated_courses = []
    paginated_json_data = [data for data in paginated_courses]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Courses Dashboard"), data={
        "popular_courses": paginated_json_data,
        "pagination":pagination
    })
    
 
@router.get("/course-videos/course/{course_id}", auth=multi_auth)
@handle_errors
def course_videos(request, course_id):
    logger.info("start videos per course")
    course = Course.objects.filter(id=course_id).first()
    if not course:
        return api_response(_("No course found"), status=404)
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user or not user_profile:
        return api_response(_("User Not Found"), status=404)
    training_videos = TrainingVideo.objects.filter(course=course)
    videos_with_progress = []
    for video in training_videos:
        progress = CaregiverTrainingProgress.objects.filter(
            caregiver=user_profile,
            video=video
        ).first()
        videos_with_progress.append({
            **video.to_json(),
            "video_status": progress.video_status if progress else "notstarted",
            "watched": progress.watched if progress else False,
            "watched_at": progress.watched_at if progress else None,
        })
    return api_response(_("Video Fetched"), data={
        "course": course.to_json(caregiver=user_profile),
        "videos": videos_with_progress,
        "agency_name":course.agency.user.full_name if course.agency else None,
        "agency_id":course.agency.id if course.agency else None
    })
 
    
@router.post("/videos/{video_id}/start", auth=multi_auth)
@handle_errors
@transaction.atomic
def start_video(request, video_id: str):
    caregiver = User.objects.filter(id=request.auth.id, role=User.CAREGIVER).first()
    caregiver_profile = OfficeProfile.objects.filter(user=caregiver).first()
    if not caregiver_profile:
        return api_response(_("Caregiver profile not found"), 404)
    update_video_progress(caregiver_profile, video_id, "ongoing")
    return api_response(_("Started watching video"))



@router.post("/videos/{video_id}/mark-watched", auth=multi_auth)
@handle_errors
@transaction.atomic
def mark_video_watched(request, video_id: str):
    from datetime import timezone
    logger.info("start complete endpoint")
    caregiver = User.objects.filter(id=request.auth.id, role=User.CAREGIVER).first()
    caregiver_profile = OfficeProfile.objects.filter(user=caregiver).first()
    if not caregiver_profile:
        return api_response(_("Caregiver profile not found"), 404)
    obj = CaregiverTrainingProgress.objects.filter(
        caregiver=caregiver_profile,
        video_id=video_id
    ).first()
    if obj:
        if not obj.watched or obj.video_status != "completed":
            obj.watched = True
            obj.watched_at = datetime.now(timezone.utc)
            obj.video_status = "completed"
            obj.save()
            logger.info("enter existing complete endpoint")
    else:
        obj = CaregiverTrainingProgress.objects.create(
            caregiver=caregiver_profile,
            video_id=video_id,
            watched=True,
            watched_at=datetime.now(timezone.utc),
            video_status="completed"
        )
        logger.info("create new complete endpoint")
    # Check if all videos in the course are completed and issue certificate
    # certificate = issue_certificate_if_course_completed(caregiver_profile, obj.video.course)
    # cert_data = certificate.to_json() if certificate else None
    logger.info("end complete endpoint")
    return api_response(_("Marked as watched"))


@router.post("/generate-certificate", auth=multi_auth)
@handle_errors
@transaction.atomic
def generate_certificate(request, payload:CertificateGenerate):
    from datetime import datetime
    from pdf2image import convert_from_bytes
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = AgencyProfile.objects.filter(id=payload.agency_id).first()
    if not agency_profile:
        return api_response(_("Agency Profile Not Found"), status=404)
    course = Course.objects.filter(id=payload.course_id).first()
    if not course:
        return api_response(_("Course Not Found"), status=404)
    context = {
        'name': user.full_name,
        "course_name": course.name,
        "agency_name": agency_profile.user.full_name,
        "issue_date": datetime.now(timezone.utc),
        "authorized_sign": agency_profile.user.full_name
    }
    html_content = render_to_string('certificate.html', context)
    css = CSS(string='''
        @page { size: A4 landscape; margin: 20mm; }
        body { width: 100%; }
    ''')
    
    # Generate PDF in memory
    pdf_io = BytesIO()
    html_obj = HTML(string=html_content, base_url=request.build_absolute_uri('/'))
    html_obj.write_pdf(target=pdf_io, stylesheets=[css])
    pdf_io.seek(0)
    pdf_bytes = pdf_io.getvalue()
    images = convert_from_bytes(pdf_bytes)

    # Generate PNG image in memory
    image_io = BytesIO()
    images[0].save(image_io, format='PNG')
    image_io.seek(0)

    # Save to S3 using Django's default storage
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    file_name = f"certificates/{uuid.uuid4}/{timestamp}/certificate.pdf"
    default_storage.save(file_name, ContentFile(pdf_io.getvalue()))
    url = default_storage.url(file_name)

    pdf_url = url.split("?")[0]
    
    image_file_name = f"certificates/{uuid.uuid4()}/{timestamp}/certificate.png"
    default_storage.save(image_file_name, ContentFile(image_io.getvalue()))
    image_url = default_storage.url(image_file_name).split("?")[0]

    # Optionally, return the S3 URL
    file_url = default_storage.url(file_name)
    # Get all videos in the course
    videos = TrainingVideo.objects.filter(course=course)
    total_videos = videos.count()
    # Count completed videos for this caregiver in this course
    completed_count = CaregiverTrainingProgress.objects.filter(
        caregiver=user_profile,
        video__in=videos,
        video_status="completed"
    ).count()
    # If all videos are completed and no certificate exists, issue certificate
    if total_videos > 0 and completed_count == total_videos:
        if not TrainingCertificate.objects.filter(course=course,caregiver=user_profile).exists():
            training_cert = TrainingCertificate.objects.create(course=course,caregiver=user_profile,certificate_url=pdf_url, certificate_url_image=image_url)
        else:
            training_cert = TrainingCertificate.objects.filter(course=course,caregiver=user_profile).first()
    else:
        return api_response(_("First Complete All Session/Video"), status=400)
    return api_response(_("Certificate Created"), data={"certificate":training_cert.to_json() if training_cert else {}})


  
@router.get("/certificates", auth=multi_auth)
@handle_errors
def all_certificate(request, page:int=1, page_size:int=10):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    certificates = TrainingCertificate.objects.filter(caregiver=user_profile).order_by("-created_at")
    paginator = Paginator(certificates, page_size)
    try:
        paginated_certificates = paginator.page(page)
    except EmptyPage:
        paginated_certificates = []
    paginated_json_certs = [data.to_json() for data in paginated_certificates]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Certificated Fetched"), data={
        "certificates":paginated_json_certs,
        "pagination":pagination
    })



@router.post("/schedule/check-in", auth=multi_auth)
@handle_errors
@transaction.atomic
def add_attendance_in(request, payload:AttendanceSchema):
    from datetime import datetime
    
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    today = datetime.now(timezone.utc).date()
    schedule = Schedule.objects.filter(id=payload.schedule_id).first()  
    caregiver= OfficeProfile.objects.filter(user=user).first() if user.role == User.CAREGIVER else None
    logger.info(f"Caregiver Profile: {caregiver}")
    caregiver_agencies = caregiver.agencies.all() if caregiver else None
    logger.info(f"Caregiver Agencies: {caregiver_agencies}")
    if not schedule:
        return api_response(_("Schedule Not Found"), 404)
    if user.role == User.CAREGIVER and schedule.agency not in caregiver_agencies:
        return api_response(_("User Not Found"), 409)
    # A caregiver may only clock in to a shift assigned to them
    if user.role == User.CAREGIVER and (not schedule.caregiver or schedule.caregiver.user_id != user.id):
        return api_response(_("Schedule Not Found"), 404)
    
    # Check Attendance Object
    check_att = Attendance.objects.filter(schedule=schedule, date=today)
    if check_att:
        return api_response(_("Already have attendance for the day"), 400)
    
    # Only this caregiver's own open attendance blocks a new check-in
    # (previously ANY caregiver's open attendance blocked everyone).
    check_previous_att = Attendance.objects.filter(date=today, caregiver=caregiver).last() if caregiver else None
    if check_previous_att and not check_previous_att.checkout:
        return api_response(_("Check Out Previous log in first"), 400)
    
    schedule_days = schedule.to_json().get("schedule_days", [])
    # print(schedule_days)
    # If the "date" in schedule_days is a string, convert it to date for comparison
    start_time = 0
    end_time = 0
    for day in schedule_days:
        if str(today) == str(day.get("date")):
            start_time = day.get("start_time")
            end_time = day.get("end_time")

    if not start_time and not end_time:
        return api_response(_("Schedule is not there for today"), status=400)

    today_time = datetime.now(timezone.utc).time()
    if today_time > end_time:
        return api_response(_("Caregiver can't clock-in after the schedule end time"), status=400)
    
    caregiver_point = Point(float(payload.lon), float(payload.lat), srid=4326) 
    caregiver_point_srid = caregiver_point
    schedule_location = schedule.location
    
    if not schedule_location:
        return api_response(_("Schedule Location is not there"), 400)
    # Compare using feet

    distance_infeet = geo_distance_feet(caregiver_point, schedule_location)

    is_within_feet = schedule.member.tolerance_distance_for_evv >= distance_infeet
        
    # is_within_feet = schedule.member.user.__class__.objects.filter(
    #     id=schedule.member.user.id,
    #     location__distance_lte=(caregiver_point, D(ft=int(schedule.member.tolerance_distance_for_evv)))
    # ).exists()
    
    if not is_within_feet:
        return api_response(_("You are not in the client's location"), status=400)

    attendance = Attendance.objects.create(date=datetime.now(timezone.utc).date(), checkin=datetime.now(timezone.utc).time(),
                schedule=schedule, caregiver=schedule.caregiver, member=schedule.member, checkin_location=caregiver_point_srid)
    if start_time:
        attendance.schedule_in_time = start_time
    if end_time:
        attendance.schedule_out_time = end_time
    attendance.attendance_status = 'present'
    attendance.save()
    attendance_session = AttendanceSession.objects.create(attendance=attendance, session_checkin=attendance.checkin,
                                                        checkin_location=attendance.checkin_location)
    schedule.schedule_status = "Ongoing"
    schedule.save()
    return api_response(_("Attendance Added Successfully"), data=attendance.to_json() if attendance else {})


@router.post("/attendance-break", auth=multi_auth)
@handle_errors
@transaction.atomic
def attendance_break(request, payload:AttendanceBreakSchema):
    attendance = Attendance.objects.filter(id=payload.attendance_id).first()
    if not attendance:
        return api_response(_("Attendance Not Found"), 404)
    
    if attendance.checkout:
        return api_response(_("You Checkout Already for the day"), 400)
    
    if payload.action.lower() not in ["pause", "resume"]:
        return api_response(_("Action Not Belongs to Our Service"), 400)
    
    if payload.lat and payload.lon:
        point = Point(payload.lon, payload.lat)
        
    if payload.action.lower() == "pause":
        att_session = attendance.att_session.filter(session_checkout__isnull=True).last()
        if att_session:
            att_session.session_checkout = datetime.now(timezone.utc).time()
            if point:
                att_session.checkout_location = point
            att_session.save()
            attendance.update_total_hours()
            attendance.attendance_status = 'paused'
            attendance.save()
    elif payload.action.lower() == "resume":
        att_session = AttendanceSession.objects.create(attendance=attendance, session_checkin=datetime.now(timezone.utc).time())
        if point:
            att_session.checkin_location = point
        att_session.save()
        attendance.attendance_status = "resumed"
    return api_response(_(f"Attendance {payload.action}"), data=attendance.to_json() if attendance else {})
    

@router.patch("/mark-careplan-completed/{careplan_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def mark_careplan_completed(request, careplan_id):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    schedule_careplan = ScheduleCareplan.objects.filter(id=careplan_id).first()
    if not schedule_careplan:
        return api_response(_("Careplan Not Found"), status=404)
    sc_schedule = schedule_careplan.schedule
    if sc_schedule and not (
        (sc_schedule.caregiver and sc_schedule.caregiver.user_id == user.id) or office_owns(user, sc_schedule.agency)
    ):
        return api_response(_("Careplan Not Found"), status=404)
    schedule_id = sc_schedule.id if sc_schedule else None
    if schedule_id:
        schedule = Schedule.objects.filter(id=schedule_id).first()
        attendance = Attendance.objects.filter(schedule=schedule, date=datetime.now(timezone.utc).date()).last()
        if not attendance:
            return api_response(_("you are not checkin, kindly checkin then select completed task"), status=400)
        if attendance and attendance.checkout:
            return api_response(_("you already checkout, you will not able to check again for this schedule"), status=400)

    if not schedule_careplan:
        return api_response(_("Schedule Careplan Not Found"), 404)
    schedule_careplan.is_completed=True
    schedule_careplan.save()
    return api_response(_("Mark as Done"), data={"id":schedule_careplan.id if schedule_careplan else None})


@router.post("/save-note", auth=multi_auth)
@handle_errors
@transaction.atomic
def save_note(request, payload:SaveNoteSchema):
    schedule = Schedule.objects.filter(id=payload.schedule_id).first()
    if not schedule:
        return api_response(_("Schedule Not Found"), 404)
    note = Notes.objects.create(schedule=schedule, title=payload.title, voice_note_url=payload.voice_note_url, voice_note_text=payload.voice_note_text)
    return api_response(_("Note Added Successfull"), data=note.to_json() if note else {})


# This is for checking caregiver is within client location

@router.post("/schedule/check/{attendance_id}", auth=multi_auth)
@handle_errors
def check_location(request, payload:AttendanceCheckSchema, attendance_id):
    attendance = Attendance.objects.filter(id=attendance_id).first()
    if not attendance or not attendance.caregiver or attendance.caregiver.user_id != request.auth.id:
        return api_response(_("Attendance Not Found"), 404)
    
    if attendance.checkout:
        return api_response(_("You Already Checkout for the day"), 400)
    
    schedule = Schedule.objects.filter(id=attendance.schedule.id).first()
    
    caregiver_point = Point(float(payload.lon), float(payload.lat), srid=4326) 
    schedule_location = schedule.location
    if not schedule_location:
        return api_response(_("Schedule Location is not there"), 400)
    # Compare using feet

    distance_infeet = geo_distance_feet(caregiver_point, schedule_location)

    is_within_feet = schedule.member.tolerance_distance_for_evv >= distance_infeet
        
    
    if not is_within_feet:
            save_notification(title=_(f"Caregiver({attendance.caregiver.user.full_name if attendance.caregiver else None}) is out of Client Location"),
                        description=_(f"Caregiver({attendance.caregiver.user.full_name if attendance.caregiver else None}) is out of Client Location"), user_id=attendance.schedule.agency.user.id if attendance.schedule else None, schedule_id=attendance.schedule.id if attendance.schedule else None)
    
    return api_response(_("Attendance Check Successfull"))

   
@router.post("/schedule/check-out/{attendance_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def add_attendance_out(request, payload:AttendanceSchema, attendance_id):
    from datetime import datetime
    
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    schedule = Schedule.objects.filter(id=payload.schedule_id).first() 
    logger.info(f"Schedule: {schedule}")
    if not schedule:
        send_notification(title=_(f"schedule was deleted please refresh page"),
                        body=_(f"Schedule not found"), user_id=user.id if user else None)
        save_notification(title=_(f"schedule was deleted please refresh page"),
                        description=_(f"Schedule not found"), user_id=user.id if user else None)
        # if schedule not found then auto checkout the caregiver's own open attendance
        # (previously crashed: `attendance` was referenced before it was defined)
        if user.role == User.CAREGIVER:
            orphan_attendance = Attendance.objects.filter(
                id=attendance_id, caregiver__user=user, checkout__isnull=True
            ).first()
            if orphan_attendance:
                orphan_attendance.checkout = datetime.now(timezone.utc).time()
                orphan_attendance.save()
        return api_response(_("Schedule Not Found please refresh page"), 404)
    #======================== add caregiver agency check ============================
    caregiver= OfficeProfile.objects.filter(user=user).first() if user.role == User.CAREGIVER else None
    caregiver_agencies = caregiver.agencies.all() if caregiver else []
    if user.role == User.CAREGIVER and schedule.agency not in caregiver_agencies:
        # Previously this DELETED the whole schedule. Never destroy data on an access check.
        return api_response(_("You are no longer linked to this agency"), 409)
    #========================== end caregiver agency check ============================
    attendance = Attendance.objects.filter(id=attendance_id, schedule=schedule).first()
    if not attendance:
        return api_response(_("Attendance Not Found"), 404)
    if user.role == User.CAREGIVER and (not attendance.caregiver or attendance.caregiver.user_id != user.id):
        return api_response(_("Attendance Not Found"), 404)
    # if attendance.checkout:
    #     return api_response(_("Attendance Already Checkout"), 404)
    
    caregiver_point = Point(float(payload.lon), float(payload.lat), srid=4326) 
    caregiver_point_srid = caregiver_point
    schedule_location = schedule.location
    
    if not schedule_location:
        return api_response(_("Schedule Location is not there"), 400)
    # Compare using feet

    distance_infeet = geo_distance_feet(caregiver_point, schedule_location)

    is_within_feet = schedule.member.tolerance_distance_for_evv >= distance_infeet
        
    # is_within_feet = schedule.member.user.__class__.objects.filter(
    #     id=schedule.member.user.id,
    #     location__distance_lte=(caregiver_point, D(ft=int(schedule.member.tolerance_distance_for_evv)))
    # ).exists()
    
    if not is_within_feet:
        return api_response(_("You are not in the client's location"), status=400)
    
    attendance.checkout = datetime.now(timezone.utc).time()
    attendance.checkout_location = caregiver_point_srid
    attendance.attendance_status = 'completed'
    attendance.save()
    att_session = attendance.att_session.filter(session_checkout__isnull=True).last()
    if att_session:
        att_session.session_checkout = attendance.checkout
        att_session.checkout_location = attendance.checkout_location
        att_session.save()
        attendance.update_total_hours()
    if all(cp.is_completed for cp in ScheduleCareplan.objects.filter(schedule=schedule)):
        schedule.schedule_status = "Finished"
        schedule.save()
    return api_response(_("Attendance Checkout Successfully"), data=attendance.to_json() if attendance else {})




@router.post("/add-emergency-schedule", auth=multi_auth)
@handle_errors
@transaction.atomic
def add_emergency_schedule(request, payload:EmergencySchedule):
    user = User.objects.filter(id=request.auth.id).first()
    agency_profile = get_linked_agency(user)
    member = ClientProfile.objects.filter(user=user).first()
    if not member:
        return api_response(_("Member Not Found"), 404)
    data = payload.dict()
    schedule_days = data.pop("schedule_days", {})
    point = Point(data.pop("lon", 0.0), data.pop("lat", 0.0))
    data["location"] = point
    
    schedule = Schedule.objects.create(agency=agency_profile, member=member, 
                                       service_type=payload.service_type, is_emergency=True)
    
    # Adding Repetative days
    schedule_day_times = [
        ScheduleDateTime(
            schedule=schedule,
            schedule_day=day.lower(),
            start_time=time.start_time,
            end_time=time.end_time
        )
        for day, time in payload.schedule_days.items()
    ]
    ScheduleDateTime.objects.bulk_create(schedule_day_times)
    
    schedule.schedule_status = "Emergency"
        
    for key, value in data.items():
        if hasattr(schedule, key):
            setattr(schedule, key, value)
    
            
    schedule.save()
    
    ## Save Notification For agency/office user
    if member.agency:
        save_notification(title=_("New Emergency Schedule Created"),
                    description=_("New Emergency Schedule Created, kindly check in your emergency schedule"), user_id=member.agency.user.id, schedule_id=schedule.id)

        caregivers = OfficeProfile.objects.filter(agencies=member.agency, user__role=User.CAREGIVER)
        for caregiver in caregivers:
            if caregiver.user:
                send_notification(title=_("New Emergency Schedule Created"),
                        body=_("New Emergency Schedule Created, kindly check in your emergency schedule"), user_id=caregiver.user.id, schedule_id=schedule.id)
                save_notification(
                    title=_("New Emergency Schedule Created"),
                    description=_("New Emergency Schedule Created, kindly check in your emergency schedule"),
                    user_id=caregiver.user.id,
                    schedule_id=schedule.id
                    )
        
    
    return api_response(_("Emergency Schedule added Successfully"), data=schedule.to_json() if schedule else {})



@router.get("/view-emergency-schedule", auth=multi_auth)
@handle_errors
def view_emergency_schedule(request, page_size:int = 5, page:int = 1):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    emergency_schedule_queryset = Schedule.objects.filter(member=user_profile, schedule_status="Emergency"
                                                          ).select_related(
                                                              'agency__user', 'caregiver__user', 'member__user'
                                                            ).prefetch_related(
                                                                'schedule', 'schedulecareplan_set__careplan', 'notes_set'
                                                            ).order_by("-created_at")
    paginator = Paginator(emergency_schedule_queryset, page_size)
    try:
        emer_data = paginator.page(page)
    except EmptyPage:
        emer_data = []
    emer_data_json = [data.to_json() for data in emer_data]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(data={
        "emergency":emer_data_json,
        "pagination":pagination
    })


@router.get("/caregiver-evv", auth=multi_auth)
@handle_errors
@require_role("caregiver")
def caregiver_evv(request, start_date=Query(None), end_date=Query(None)):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    if not start_date and not end_date:
        start_date, end_date = get_week_dates()
    # schedule = Schedule.objects.filter(start_date__gte=start_date, end_date__lte=end_date, caregiver=user_profile)
    # attendance = Attendance.objects.filter(caregiver=user_profile, schedule__in=schedule)
    # careplans = ScheduleCareplan.objects.filter(schedule__in=schedule)
    all_attendance = []
    start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
    end_date = datetime.strptime(end_date, "%Y-%m-%d").date()
    start = start_date
    # schedules = Schedule.objects.filter(
    #         caregiver=user_profile,
    #         start_date__lte=end_date,  # Schedule starts before or on end date
    #         end_date__gte=start_date   # Schedule ends after or on start date
    #     ).select_related('member', 'agency')
    while end_date >= start:
        att = Attendance.objects.filter(date=start, caregiver=user_profile).first()
        schedules = Schedule.objects.filter(start_date__lte=start, end_date__gte=start, caregiver=user_profile)
        if att:
            careplan = ScheduleCareplan.objects.filter(schedule__in=schedules, completed_at__date=start)
            all_attendance.append({"attendance":att.to_json(), "careplan":[care.to_json() for care in careplan]})
        else:
            # Fetch is_accept status from database
            all_attendance.append({"attendance":{
                                    "date":start,
                                    "is_present":False,
                                    "schedule_status": schedules.first().schedule_status if schedules.exists() else None,
                                    },
                                "careplan":[]
                                    })
        start = start+timedelta(days=1)

    # if schedule:
    #     # print(schedule_days)
    #     for sche in schedule:
    #         all_days = sche.get_only_dates()
    #         for date in all_days:
    #             att = Attendance.objects.filter(date=date, schedule=sche).first()
    #             if att:
    #                 careplan = ScheduleCareplan.objects.filter(schedule__in=schedule, completed_at__date=date)
    #                 all_attendance.append({"attendance":att.to_json(), "careplan":[care.to_json() for care in careplan]})
    #             else:
    #                 all_attendance.append({"attendance":{
    #                                     "date":date,
    #                                     "is_present":False,
    #                                     },
    #                                     "careplan":[]
    #                                        })
    # print(all_attendance)
    return api_response(_("EVV Fetched"), data=all_attendance if all_attendance else [])



@router.get("/job-list", auth=multi_auth)
@handle_errors
@require_role(["caregiver", "Scheduler", "Nurse"])
def job_list(request, page_size:int=5, page:int=1):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    caregiver_location = user.location
    job = JobPost.objects.filter(posted_by=user_profile.agency,application_deadline__gte=datetime.now(timezone.utc)).filter(location__distance_lte=(caregiver_location, D(mi=user_profile.notification_radius))).order_by("-created_at")
    # job = JobPost.objects.filter(posted_by=user_profile.agency).order_by("-created_at")
    if user.role == User.CAREGIVER:
        job = JobPost.objects.filter(posted_by__in=user_profile.agencies.all(),application_deadline__gte=datetime.now(timezone.utc)).filter(location__distance_lte=(caregiver_location, D(mi=user_profile.notification_radius))).order_by("-created_at")
    paginator = Paginator(job, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    paginated_json_data = [job.to_json_mobile(user_profile) for job in paginated_data]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Job Fetched Successfully"), data={
        "jobs":paginated_json_data,
        "pagination":pagination
    })
    


@router.post("/job-apply", auth=multi_auth)
@handle_errors
@require_role(["caregiver", "Scheduler", "Nurse"])
@transaction.atomic
def job_apply(request, payload:JobApplicationSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    
    job = JobPost.objects.filter(id=payload.job_id).first()
    if not job:
        return api_response(_("Job Not Found"), 404)
    job.interest_caregivers.add(user_profile)
    job.save()
    return api_response(_("Job Applied Successfully"))


@router.get("/upcoming-assessment", auth=multi_auth)
@handle_errors
@require_role(["caregiver", "client"])
def upcoming_assessment(request):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), 404)
    
    form_response = FormFieldResponse.objects.filter(user=user).order_by("form_field__form_id", "-created_at")
    response_map = {}
    for response in form_response:
        form_id = response.form_field.form.id
        # Always overwrite, so the last one (latest by created_at) remains
        data = {
            "form_id": response.form_field.form.id,
            "form_response_id": response.form_field.form.id,
            "title": response.form_field.form.title,
            "date": response.created_at + timedelta(days=int(response.form_field.form.frequency) if str(response.form_field.form.frequency).isdigit() else 0)
        }
        response_map[form_id] = data

    final_response = list(response_map.values())
    # print(final_response)
    return api_response(_("Upcoming Assessment Fetched"), data=final_response)


############################################################ End Mobile Application



@router.get("/user/{user_id}/form", auth=multi_auth)
@handle_errors
def form_with_data(request, user_id, page:int=1, page_size:int=5):
    user = User.objects.filter(id=user_id).first()
    if not user or not can_access_user(request.auth, user):
        return api_response(_("User Not Found"), status=404)
    submission = FormFieldResponse.objects.filter(user=user).order_by("-created_at")
    paginator = Paginator(submission, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
        
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    paginated_json_data = [form.to_json() for form in paginated_data]
    return api_response(_("Form Retrieve Successfully"), data={
        "form_submission":paginated_json_data,
        "pagination":pagination
    })


@router.get("/user/{user_id}/form/{form_field_id}", auth=multi_auth)
@handle_errors
def user_form_with_data(request, user_id, form_field_id):
    user = User.objects.filter(id=user_id).first()
    if not user or not can_access_user(request.auth, user):
        return api_response(_("User Not Found"), status=404)
    form_field = PDFFormField.objects.filter(id=form_field_id).first()
    if not form_field:
        return api_response(_("Form Field Not Found"), status=404)
    form_response = FormFieldResponse.objects.filter(user=user, form_field=form_field).first()
    
    return api_response(_("Form Retrieve Successfully"), data=form_response.to_json() if form_response else {})



@router.patch("/user/{user_id}/form-response/{form_response_id}", auth=multi_auth)
@handle_errors
@transaction.atomic
def sign_user_form_with_data(request, user_id, form_response_id, payload:SignSchema):
    user = User.objects.filter(id=user_id).first()
    # Only the user themself can sign their own agreement
    if not user or user.id != request.auth.id:
        return api_response(_("User Not Found"), status=404)
    form_response = FormFieldResponse.objects.filter(user=user, id=form_response_id).first()
    if not form_response:
        return api_response(_("Form Response Not Found"), status=404)
    if payload.sign_url:
        form_response.sign_url = payload.sign_url
        form_response.date_of_agreement = datetime.now(timezone.utc)
        form_response.is_agreed = True
        form_response.save()
        
    return api_response(_("Signed Successfully"), data=form_response.to_json())