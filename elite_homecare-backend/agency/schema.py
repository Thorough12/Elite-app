from ninja import Schema, Field
from pydantic import EmailStr
from typing import Optional, Dict, List
from datetime import date, time, datetime, timezone
from enum import Enum
from pydantic import validator


class OfficeStaffSchema(Schema):
    name:str
    role:str
    phone:str
    email:EmailStr
    date_of_birth: Optional[date] = None
    state:str
    city:str
    zipcode:str
    lat:float
    lon:float
    street_address:str
    country:str
    gender:str = 'male'
    social_security_no:str
    profile_picture_url:Optional[str]=""
    # Extra Fields
    rating:Optional[float]=0.0
    current_experience:Optional[float]=0.0
    total_experience:Optional[float]=0.0
    licence_type:Optional[str]=None
    licence_number:Optional[str]=None
    rate_per_hour:Optional[float]=0.0
    date_of_hire:Optional[date]=None
    hobbies:Optional[str]=None
    long_term_goal:Optional[str]=None
    emergency_contact_name:Optional[str]=None
    emergency_contact_number:Optional[str]=None
    emergency_contact_name_one:Optional[str]=None
    emergency_contact_number_one:Optional[str | int]=None
    emergency_contact_name_two:Optional[str]=None
    emergency_contact_number_two:Optional[str | int]=None
    emergency_contact_name_three:Optional[str]=None
    emergency_contact_number_three:Optional[str | int]=None
    total_services:Optional[int]=0
    user_description:Optional[str]=""
    
    
class StaffDocumentsSchema(Schema):
    """Staff Documents Schema"""
    document_name:str
    document_url:str
    document_size:str


class ClientSchema(Schema):
    name:str
    phone:str
    email:EmailStr
    date_of_birth: Optional[date] = None
    state:str
    city:str
    zipcode:int | str
    lat:float
    lon:float
    street_address:str
    country:str
    gender:str = "male"
    social_security_no:Optional[str]=None
    profile_picture_url:Optional[str]=""
    # Extra Fields
    referal_source:Optional[str]=None
    payer_source:Optional[str]=None
    weekly_hours:Optional[float]=0.0
    ideal_schedule:Optional[str]=None
    is_smoking:Optional[bool]=False
    no_family_members:Optional[int]=1
    first_time_agency:Optional[bool]=False
    prior_agency_expe:Optional[str]=None
    is_discharge:Optional[bool]=False
    discharge_reason:Optional[str]=None
    discharge_note:Optional[str]=None
    emergency_contact_name:Optional[str]=None
    emergency_contact_number:Optional[str]=None
    emergency_contact_name_one:Optional[str]=None
    emergency_contact_number_one:Optional[str | int]=None
    emergency_contact_name_two:Optional[str]=None
    emergency_contact_number_two:Optional[str | int]=None
    emergency_contact_name_three:Optional[str]=None
    emergency_contact_number_three:Optional[str | int]=None
    user_description:Optional[str]=""
    
    
class MedicalInfoSchema(Schema):
    """Medical Info Schema"""
    medical_diagnosis_code: Optional[int] = None
    medicaid_number: Optional[str] = None
    medicare_number: Optional[str] = None
    insurance: Optional[str] = None
    insurance_number: Optional[str] = None
    case_manager_name: Optional[str] = None
    case_manager_number: Optional[str] = None
    authorization_number: Optional[str] = None
    allergies: Optional[bool] = False


class AddEligibilitySchema(Schema):
    """Eligibility Schema"""
    date:Optional[datetime] = datetime.now(timezone.utc).date()
    category:Optional[str] = None
    eligibility_status:Optional[str] = "Ineligible"
    note:Optional[str] = None
    
    
class EligibilitySchema(Schema):
    """This Schema is for edit eligibility"""
    eligibility_status:str
    
    
class CarePlanSchema(Schema):
    """Care Plan Schema"""
    service_id:str
    care_plan_note:str
    care_plan_status:Optional[str]=None
    care_plan_type:Optional[str]=None
    care_plan_frequency:Optional[str]=None
    care_plan_duration:Optional[str]=None
    is_monday:Optional[bool]=False
    is_tuesday:Optional[bool]=False
    is_wednesday:Optional[bool]=False
    is_thursday:Optional[bool]=False
    is_friday:Optional[bool]=False
    is_saturday:Optional[bool]=False
    is_sunday:Optional[bool]=False
    
    
class CheckListSchema(Schema):
    checklist:Optional[str]=Field(..., min_length=1)
    
    
class ToleranceRangeSchema(Schema):
    
    tolerance_distance_for_evv:int = Field(..., ge=100)
    


class DayTimeSchema(Schema):
    start_time:time
    end_time:time

    
class ScheduleSchema(Schema):
    caregiver:Optional[str]=None
    member:str 
    status:Optional[str]="Pending"
    service_type:str
    start_date:Optional[date] = None
    end_date:Optional[date] = None
    schedule_days:Dict[str, DayTimeSchema]
    street_address:Optional[str] = ""
    city:Optional[str] = ''
    state:Optional[str] = ''
    zipcode:Optional[str] = ''
    country:Optional[str] = ''
    lat:Optional[float] = 0.0
    lon:Optional[float] = 0.0
    special_note:Optional[str]=""

    
    
class EmergencySchedule(Schema):
    start_date:Optional[date] = None
    end_date:Optional[date] = None
    schedule_days:Dict[str, DayTimeSchema]
    street_address:Optional[str] = ""
    city:Optional[str] = ''
    state:Optional[str] = ''
    zipcode:Optional[str] = ''
    country:Optional[str] = ''
    lat:Optional[float] = 0.0
    lon:Optional[float] = 0.0
    service_type:Optional[str]=None
    special_note:Optional[str]=None

    
class ChangeEmergencySchedule(Schema):
    caregiver:str
    service_type:str
    special_note:Optional[str]=""
    
class VideoAddSchema(Schema):
    course_id:str = Field(..., min_length=1)
    title:str = Field(..., min_length=1)
    description:str = Field(..., min_length=1)
    video_url:str = Field(..., min_length=1)
    
    
class ChangeScheduleSchema(Schema):
    start_date:Optional[date] = None
    end_date:Optional[date] = None
    schedule_days:Dict[str, DayTimeSchema]
    schedule_status:str
    reason:Optional[str]=None
    
    
class TaskSchema(Schema):
    title:str = Field(..., min_length=1, max_length=100)
    description:str = Field(..., min_length=1, max_length=500)
    assigned_to:Optional[str] = None
    due_date:Optional[date] = None
    priority:Optional[str] = "Medium"
    status:Optional[str] = "Not Started"
    
    
class CategorySchema(Schema):
    name:str = Field(..., min_length=1, max_length=100)
    
    
class FolderSchema(Schema):
    name:str = Field(..., min_length=1, max_length=100)
    # category:str = Field(..., min_length=1, max_length=100)
    

class SelectRole(str, Enum):
    CAREGIVER = "caregiver"
    CLIENT = "client"


class ComplianceFormSchema(Schema):
    title:str = Field(..., min_length=1, max_length=100)
    file_url:str = Field(..., min_length=1, max_length=500)
    upload_for:SelectRole
    frequency:int = Field(..., ge=1)  # Frequency in days
    is_scheduled:Optional[bool] = False
    schedule_date:Optional[date] = None
    
class EditComplianceFormSchema(Schema):
    title:str = Field(..., min_length=1, max_length=100)
    # file_url:str = Field(..., min_length=1, max_length=500)
    upload_for:SelectRole
    frequency:int = Field(..., ge=1)  # Frequency in days
    is_scheduled:Optional[bool] = False
    schedule_date:Optional[date] = None
    
    
class ConnectToAgencySchema(Schema):
    unique_code:int = Field(..., ge=100000, le=999999)
    
    @validator("unique_code", pre=True)
    def validate_unique_code(cls, v):
        try:
            return int(v)
        except (ValueError, TypeError):
            from pydantic_core import PydanticCustomError
            raise PydanticCustomError('value_error', 'please enter a valid unique_code')
    
    
class JobPostSchema(Schema):
    title:str
    employment_type:str
    status:Optional[str] = "Open"
    country:Optional[str] = ""
    state: Optional[str] = ""
    city: Optional[str] = ""
    zipcode: Optional[str | int] = ""
    lat: Optional[float] = 0.0
    lon: Optional[float] = 0.0
    street_address:Optional[str]=""
    salary_min:Optional[float] = 0.0
    salary_max:Optional[float] = 0.0
    salary_unit:Optional[str] = "hour"
    job_description:str
    benefits:Optional[str] = ""
    application_deadline:date
    contact_email:Optional[EmailStr] = ""
    contact_phone:Optional[str] = ""
    experience:Optional[float] = 0.0
    job_location:str
    prefered_gender:Optional[str] = "both"
    qualification:Optional[str] = ""
    
    @validator("lat", "lon", pre=True)
    def validate_coordinates(cls, value):
        if value in ("", None, "null"):
            from pydantic_core import PydanticCustomError
            raise PydanticCustomError(
                'value_error',
                'Please select a valid job location so we can determine coordinates'
            )
        return value
    

class FormSubmissionSchema(Schema):
    form_field_id: str
    user_id:str
    form_with_fields: dict
        
class ResidenceStatusSchema(Schema):
    status:str
    
class CourseSchema(Schema):
    category:str
    name:str=Field(..., min_length=1, max_length=300)
    description:str
    banner_url:Optional[str] = ""
    
    
class CertificateGenerate(Schema):
    course_id:Optional[str]=""
    agency_id:Optional[str]=""


class CourseCategorySchema(Schema):
    name:str
    
    
class ServiceSchema(Schema):
    name:str
    logo_url:Optional[str]=""


class ChangeCheckList(Schema):
    is_completed:bool
    
    
class DownloadSchema(Schema):
    form_response_id:str
    user_id:str
    
    
class AttendanceSchema(Schema):
    lat:float
    lon:float
    schedule_id:str
    
class SaveNoteSchema(Schema):
    schedule_id:str
    title:str
    voice_note_url:Optional[str]=None
    voice_note_text:Optional[str]=None
    
class AttendanceCheckSchema(Schema):
    lat:float
    lon:float
    

class PayrollSchema(Schema):
    start_date:date
    end_date:date
    
class PayrollEditSchema(Schema):
    status:str

class SignSchema(Schema):
    sign_url:str = Field(..., min_length=1, max_length=500)
    
    
class AttendanceBreakSchema(Schema):
    attendance_id:str
    action:str=Field(..., min_length=1, max_length=20)  # pause & resume
    lat:float
    lon:float
    
    
class JobApplicationSchema(Schema):
    job_id:str
                         
                         
class ReviewGoalIn(Schema):
    title: str
    description: Optional[str] = ""
    period: str  # "previous" or "current"
    is_achieved: bool = False

class ReviewCharacteristicIn(Schema):
    characteristic_id: str
    rating: int  # 1 = Dissatisfactory ... 4 = Excellent

class ReviewCreateIn(Schema):
    reviewee_id: str
    last_review_date: Optional[date] = None
    current_review_date: date
    characteristics: List[ReviewCharacteristicIn]
    comment:Optional[str]=""
    is_achieved:Optional[bool]=False
    goal:str
    # goals: List[ReviewGoalIn]
    
class TaskUpdateSchema(Schema):
    status:str
    note:str
    
class ChangePasswordSchema(Schema):
    password:str = Field(..., min_length=8, max_length=40)


class ChangeAttendanceSchema(Schema):
    checkin:time
    checkout:time


class RadiusSchema(Schema):
    radius:int = Field(..., gt=0, lt=16)