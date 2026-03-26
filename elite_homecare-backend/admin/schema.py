from ninja.schema import Schema
from pydantic import EmailStr, Field
from typing import Optional
from datetime import date



class AddUserSchema(Schema):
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
    social_security_no:Optional[str]=None
    profile_picture_url:Optional[str]=""
    emergency_contact_name:str
    emergency_contact_number:str
    user_description:Optional[str]=""
    agency_id:Optional[str]=None
    # Extra Fields For Office Staff
    rating:Optional[float]=0.0
    current_experience:Optional[float]=0.0
    total_experience:Optional[float]=0.0
    licence_type:Optional[str]=None
    licence_number:Optional[str]=None
    rate_per_hour:Optional[float]=0.0
    date_of_hire:Optional[date]=None
    hobbies:Optional[str]=None
    long_term_goal:Optional[str]=None
    total_services:Optional[int]=0
    # Extra Fields For Client
    referal_source:Optional[str]=None
    payer_source:Optional[str]=None
    weekly_hours:Optional[float]=0.0
    ideal_schedule:Optional[str]=None
    is_smoking:Optional[bool]=False
    no_family_members:Optional[int]=1
    first_time_agency:Optional[bool]=False
    prior_agency_expe:Optional[int]=0
    is_discharge:Optional[bool]=False
    discharge_reason:Optional[str]=None
    discharge_note:Optional[str]=None


class PrivacyPolicySchema(Schema):
    content:str=Field(..., min_length=1)
    
    