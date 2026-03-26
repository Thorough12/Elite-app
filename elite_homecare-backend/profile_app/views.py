from profile_app.schema import (
    ProfileSchema,
    LanguageSchema,
    TwoFactorSchema,
    ChangePassschema,
)
from core.models import (User, 
                         ClientProfile, 
                         AgencyProfile, 
                         OfficeProfile, 
                         Service)
from core.utils import api_response
from ninja import Router
from pydantic import ValidationError
from core.utils import VError, make_msg_from_pydantic, api_response_with_error
from core.errors import handle_errors
from core.authorize import multi_auth
from auth_app.utils import get_two_factor_qr_code
from django.utils.translation import gettext as _
from django.contrib.gis.geos import Point
from agency.models import Attendance, Schedule
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)

router = Router()


@router.get("/view-profile", auth=multi_auth)
@handle_errors
def view_profile(request):
    # print(request.auth.email)
    try:
        user = User.objects.filter(email=request.auth.email).first()
        if user.role == 1:
            user_profile = AgencyProfile.objects.filter(user=user).first()
            services = Service.objects.all().order_by("-created_at")
        elif user.role == 2 or user.role == 3 or user.role == 4:
            user_profile = OfficeProfile.objects.filter(user=user).first()
            services = Service.objects.all().order_by("-created_at")
        elif user.role == 5:
            user_profile = ClientProfile.objects.filter(user=user).first()
            services = Service.objects.all().order_by("-created_at")
        print('\n\n')
        logger.info(f"User: {user}")
        logger.info(f"User ID: {user.id}")
        logger.info(f"User First Name: {user.first_name}")
        logger.info(f"User Last Name: {user.last_name}")

        return api_response(message="Profile Fetch Successfully", data={
            "id":user.id,
            "first_name":user.first_name,
            "last_name":user.last_name,
            "agency_name": getattr(user_profile, "agency_name", None),
            "lat":user.location.y if user.location else None,
            "lon":user.location.x if user.location else None,
            "gender":user.gender,
            "full_name":user.full_name,
            "email":user.email,
            "phone":user.phone,
            "role":user.get_role_display(),
            "street_address":user.street_address,
            "state":user.state,
            "city":user.city,
            "zipcode":user.zipcode if user.zipcode else "",
            "profile_picture_url":user.profile_picture_url if user.profile_picture_url else "",
            "country":user.country,
            "language":user.language,
            "medical_condition":user_profile.residence_status if user.role == 5 else "",
            "medical_note":user_profile.hospitalize_note if user.role == 5 else "",
            "dob":user.date_of_birth if user.date_of_birth else "",
            "unique_code":user_profile.unique_code if user.role == User.CAREGIVER or user.role == User.CLIENT else "",
            "emergency_contact_name":user_profile.emergency_contact_name if user.role == 4 or user.role == 5 else "",
            "emergency_contact_number":user_profile.emergency_contact_number if user.role == 4 or user.role == 5 else "",
            "employee_status": user.employment_status if user.role == 4 else "",
            "year_of_experience": user_profile.total_experience if user.role == 4 else "",
            "licence_type": user_profile.licence_type if user.role == 4 else "",
            "licence_number": user_profile.licence_number if user.role == 4 else "",
            "employee_id": user.employee_id if user.employee_id else "",
            "SSN": user.social_security_no if user.social_security_no else "", 
            "is_conn_to_agency":user_profile.is_conn_to_agency if user.role == 4 or user.role == 5 else None,
            "about":user.user_description if user.user_description else None,
            "radius":user_profile.notification_radius if user.role == User.CAREGIVER else None,
            "services":[service.to_json() for service in user_profile.services.all() if service] if user.role == 4 or user.role == 5 else None,
            "attendance":{
                "schedule_id":(Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).last().schedule.id if Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).last() else None) if user.role == User.CAREGIVER else "",
                
                "is_logged_in":Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).exists() if user.role == User.CAREGIVER else "",
                
                "checkin_id":(Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).last().id if Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).last() else None) if user.role == User.CAREGIVER else "",
                
                "checkin":(Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).last().checkin if Attendance.objects.filter(caregiver=user_profile, date=datetime.now(timezone.utc).date(), checkin__isnull=False, checkout__isnull=True).last() else None) if user.role == User.CAREGIVER else ""
            }
            
        })
    except Exception as e:
        logger.error(f"Error in view_profile: {str(e)}", exc_info=True)
        return api_response(message=_("Error fetching profile"), status=500)


@router.patch("/edit-profile", auth=multi_auth)
@handle_errors
def edit_profile(request, payload:ProfileSchema):
    try:
        user = User.objects.filter(email=request.auth.email).first()
        if payload.first_name:
            user.first_name = payload.first_name
        if payload.last_name:
            user.last_name = payload.last_name
        if payload.dob:
            user.date_of_birth = payload.dob
        if payload.state:
            user.state = payload.state
        if payload.phone:
            user.phone = payload.phone
        if payload.city:
            user.city = payload.city
        if payload.zipcode:
            user.zipcode = payload.zipcode    
        if payload.lat and payload.lon:
            user.location = Point(payload.lon, payload.lat)
        if payload.street_address:
            user.street_address = payload.street_address
        if payload.gender:
            user.gender = payload.gender.lower()
        if payload.profile_picture_url:
            user.profile_picture_url = payload.profile_picture_url
        if payload.user_description:
            user.user_description = payload.user_description
       
       
        if user.role == User.CAREGIVER:
            user_profile = OfficeProfile.objects.filter(user=user).first()
            
            if payload.emergency_contact_name:
                user_profile.emergency_contact_name = payload.emergency_contact_name
            if payload.emergency_contact_number:
                user_profile.emergency_contact_number = payload.emergency_contact_number
            
            # if payload.services:
            #     for ser in payload.services:
            #         service = Service.objects.filter(id=ser).first()
            #         user_profile.services.add(service)
            
            if payload.services is not None:
                services = Service.objects.filter(id__in=payload.services)

                if len(services) != len(payload.services):
                    return api_response(message="Invalid service id", status=400)

                user_profile.services.set(services)

                    
                
            user_profile.save()
            
        
        if user.role == User.CLIENT:
            user_profile = ClientProfile.objects.filter(user=user).first()
            
            if payload.emergency_contact_name:
                user_profile.emergency_contact_name = payload.emergency_contact_name
            if payload.emergency_contact_number:
                user_profile.emergency_contact_number = payload.emergency_contact_number
            
            if payload.services is not None:
                services = Service.objects.filter(id__in=payload.services)

                if len(services) != len(payload.services):
                    return api_response(message="Invalid service id", status=400)

                user_profile.services.set(services)
                
            user_profile.save()
            
        
            
        # user_profile = AgencyProfile.objects.filter(user=user).first()
        # if payload.agency_name:
        #     user_profile.agency_name = payload.agency_name
        
        #     user_profile.save()
        
        agency_profile = AgencyProfile.objects.filter(user=user).first()

        if agency_profile and payload.agency_name:
            agency_profile.agency_name = payload.agency_name
            agency_profile.save()

            
        user.save()
        return api_response(message=_("User Update Successfully"), data={
                                                "id":user.id,
                                                "full_name":user.full_name,
                                                "email":user.email,
                                                "phone":user.phone,
                                                "role":user.role,
                                                "street_address":user.street_address,
                                                "state":user.state,
                                                "city":user.city,
                                                "zipcode":user.zipcode,
                                                "country":user.country,
                                                "language":user.language,
                                                "gender":user.gender,
                                                "profile_picture_url":user.profile_picture_url,
                                                "dob":user.date_of_birth if user.date_of_birth else "",
                                                })
    except ValidationError as e:
        error = VError(message=make_msg_from_pydantic(e), status_code=400)
        return api_response_with_error(
            error
        )
        

@router.patch("/change-language", auth=multi_auth)
@handle_errors
def edit_lang_preference(request, payload:LanguageSchema):
    try:
        user = User.objects.filter(email=request.auth.email).first()
        if payload.language:
            user.language = payload.language
        user.save()
        return api_response(data=user.to_json(), message=_("Language Change Successfully"))
    except ValidationError as e:
        error = VError(message=make_msg_from_pydantic(e), status_code=400)
        return api_response_with_error(
            error
        )


@router.patch("/change-two-factor-auth", auth=multi_auth)
@handle_errors
def edit_two_factor_verification(request, payload:TwoFactorSchema):
    try:
        user = User.objects.filter(email=request.auth.email).first()
        if payload.two_factor_enabled:
            user.two_factor_enabled = payload.two_factor_enabled
        user.save()
        if user.two_factor_enabled:
            if not user.conn_two_factor_auth_app:
                get_qr_code = get_two_factor_qr_code(user)
                return get_qr_code
            else:
                return api_response(message=_("You Already Use 2FA"))
        return api_response(data=user.to_json(), message=_("Two Factor Authentication turned off"))
    except ValidationError as e:
        error = VError(message=make_msg_from_pydantic(e), status_code=400)
        return api_response_with_error(
            error
        )


@router.post("/change-password", auth=multi_auth)
@handle_errors
def change_password(request, payload:ChangePassschema):
    try:
        user = request.auth
        check_pass = user.check_password(payload.old_password)
        if not check_pass:
            return api_response(_("Old Password Incorrect"), 400)
        if payload.new_password != payload.confirm_password:
            return api_response(_("Both new password and confirm password should be same"), 400)
        user.set_password(payload.new_password)
        user.save()
        return api_response(
            message=_("Password Changed Successfully"),
            data={"full_name": request.auth.full_name},
        )
    except ValidationError as e:
        error = VError(message=make_msg_from_pydantic(e), status_code=400)
        return api_response_with_error(
            error
        )


@router.delete("/delete-account", auth=multi_auth)
@handle_errors
def delete_account(request):
    try:
        user = User.objects.filter(email=request.auth.email).first()
        # user.history.all().delete()
        if not user:
            return api_response(message=_("User Not Found"), status=404)
        if user.role == 4:
            user_profile = OfficeProfile.objects.filter(user=user.id).first()
        if user.role == 5:
            user_profile = ClientProfile.objects.filter(user=user.id).first()
        if user_profile:
            user_profile.delete()
        user.delete()
        return api_response(_("User delete Successfully"))
    except Exception as e:
        return None
