from ninja import Schema, Field
from pydantic import EmailStr, Field, field_validator, validator
from datetime import date
from typing import Optional, List
import re
from enum import Enum


class RegisterSchema(Schema):
    """Register Schema"""

    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str
    phone: Optional[str | int] = None
    dob: Optional[date] = None
    social_security_no: str = None
    language: str = "en"
    role: str
    gender:str = None
    country:Optional[str] = ""
    state: Optional[str] = ""
    city: Optional[str] = ""
    zipcode: Optional[str] = ""
    lat: Optional[float] = 0.0
    lon: Optional[float] = 0.0
    street_address:Optional[str]=""
    user_description:Optional[str]=""
    services:Optional[List[str]] = None
    agency_name:Optional[str] = None
    
    
    
    @field_validator("first_name", "last_name")
    def validate_name(cls, v):
        name_regex = re.compile(r"^[A-Za-z\s\-]+$")
        v = v.strip()  
        if not v:
            raise ValueError(f"field cannot be empty or just spaces")
        if not name_regex.match(v):
            raise ValueError(f"field must contain only letters, spaces, or hyphens")
        return v
        
    @field_validator("phone")
    def validate_phone(cls, v):
        if not v or v == "":
            return None  
        
        if isinstance(v, str):
            v = v.strip()
            if not re.fullmatch(r"\+?\d{7,15}", v):
                raise ValueError("Phone number must be 7–15 digits")
            
            digits_only = v.lstrip("+")

            if set(digits_only) == {"0"}:
                raise ValueError("Please enter a valid phone number, not just zeros")
            return v
        
        if isinstance(v, int):
            v = str(v)
            digits_only = v.lstrip("+")
            
            v = v.strip()
            
            if not re.fullmatch(r"\+?\d{10,15}", v):
                raise ValueError("Phone number must be 10–15 digits")
            
            if set(digits_only) == {"0"}:
                raise ValueError("Please enter a valid phone number, not just zeros")
            return v
            
  

class SocialRegisterSchema(Schema):
    """Social Register Schema"""

    email: EmailStr
    password: str
    connected_accounts: str


class LoginSchema(Schema):
    """Login Schema"""

    platform:Optional[str] = "web"
    email: EmailStr
    password: str


class TwoStepSchema(Schema):
    user_id: str
    otp: int


class StatusEnum(str, Enum):
    GOOGLE = "google"
    APPLE = "apple"


class SocialLoginSchema(Schema):
    """Social Login Schema"""

    provider: StatusEnum = "google"
    token: Optional[str] = ""
    email:Optional[EmailStr] = None
    apple_user_id:Optional[str] = ""
    first_name:Optional[str] = ""
    last_name:Optional[str] = ""



class SocialRegisterSchema(Schema):

    """Social Register Schema"""
    token: Optional[str] = None
    provider: Optional[str] = None
    apple_user_id:Optional[str] = ""
    first_name: str
    last_name: Optional[str] = ""
    email: EmailStr
    dob: Optional[date] = None
    social_security_no: str = None
    language: Optional[str] = "en"
    role: str
    country:Optional[str] = ""
    state: Optional[str] = ""
    city: Optional[str] = ""
    zipcode: Optional[str] = ""
    lat: Optional[float] = 0.0
    lon: Optional[float] = 0.0
    street_address:Optional[str]=""
    user_description:Optional[str]=""
    services:Optional[List[str]] = None
    
    
    
    @field_validator("first_name")
    def validate_name(cls, v):
        name_regex = re.compile(r"^[A-Za-z\s\-]+$")
        v = v.strip()  
        if not v:
            raise ValueError(f"field cannot be empty or just spaces")
        if not name_regex.match(v):
            raise ValueError(f"field must contain only letters, spaces, or hyphens")
        return v
        


class RefreshSchema(Schema):
    """For Refresh Token"""

    refresh_token: Optional[str] = ""


class ForgetSchema(Schema):
    """For Forget Password"""

    email: EmailStr
    
class VerifyUserSchema(Schema):
    session:str
    otp:int


class ResetSchema(Schema):
    """For Reset Password Entry with OTP and session"""

    session: str
    new_password: str
    confirm_password: str


class ResetWebSchema(Schema):
    """For Reset Password Entry with OTP and session"""
    session: str
    otp: int
    password: str


class ResendSchema(Schema):
    """For Resend OTP"""

    session: str


class LogoutSchema(Schema):
    """For Logout"""

    refresh_token: Optional[str] = ""
    mobile_id:Optional[str] = ""