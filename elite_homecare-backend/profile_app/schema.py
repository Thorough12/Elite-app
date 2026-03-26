from ninja import Schema, Field
from datetime import date
from typing import Optional, List
from ninja.orm import create_schema
from core.models import *



class ProfileSchema(Schema):
    """For Edit Profile"""

    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    phone: Optional[str] = ""
    dob: Optional[date] = None
    state: Optional[str] = ""
    city: Optional[str] = ""
    zipcode: Optional[str] = "0"
    lat: Optional[float] = 0.0
    lon: Optional[float] = 0.0
    street_address:Optional[str]=""
    gender:Optional[str] = ""
    profile_picture_url: Optional[str] = ""
    user_description:Optional[str]=""
    services:Optional[List[str]] = None
    agency_name:Optional[str] = None
    
    emergency_contact_name:Optional[str]=None
    emergency_contact_number:Optional[str]=None



class LanguageSchema(Schema):
    """For Edit Language"""

    language: Optional[str] = "en"


class TwoFactorSchema(Schema):
    """For Multi Factor Authentication Change"""

    two_factor_enabled: Optional[bool] = False


class ChangePassschema(Schema):
    """For Change Password from old password"""

    old_password: str
    new_password: str
    confirm_password: str
    

    
    

