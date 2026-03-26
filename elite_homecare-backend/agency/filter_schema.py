from ninja import FilterSchema, Field
from typing import Optional
from uuid import UUID
from datetime import date
from agency.utils import get_month_start_end


class CaregiverFilterSchema(FilterSchema):
    search:Optional[str] = Field(None, q=["user__full_name__icontains", "user__email__icontains", "user__phone__icontains"])
    role:Optional[str] = Field(None, q="user__role")
    city:Optional[str] = Field(None, q="user__city__icontains")
    state:Optional[str] = Field(None, q="user__state__icontains")
    country:Optional[str] = Field(None, q="user__country__icontains")
    employment_status:Optional[str] = Field(None, q="user__employment_status__icontains")
    
    
    
class ClientFilterSchema(FilterSchema):
    search:Optional[str] = Field(None, q=["user__full_name__icontains", "user__email__icontains", "user__phone__icontains"])
    city:Optional[str] = Field(None, q="user__city__icontains")
    state:Optional[str] = Field(None, q="user__state__icontains")
    country:Optional[str] = Field(None, q="user__country__icontains")
    insurance:Optional[str] = Field(None, q="medical_info__insurance__icontains")
    hospitalized_status:Optional[str] = Field(None, q="residence_status__icontains")
    patient_status:Optional[str] = Field(None, q="user__employment_status__icontains")
    employment_status:Optional[str] = Field(None, q="user__employment_status__icontains")
    
    
class EligibilityFilterSchema(FilterSchema):
    category:Optional[str] = Field(None, q="category__icontains")
    eligibility_status:Optional[str] = Field(None, q="eligibility_status__icontains")
    
    
class TaskFilterSchema(FilterSchema):
    search:Optional[str] = Field(None, q=["assigned_to__full_name__icontains", "assigned_to__email__icontains", "assigned_to__phone__icontains"])
    status:Optional[str] = Field(None, q="status__icontains")
    title:Optional[str] = Field(None, q="title__icontains")
    priority:Optional[str] = Field(None, q="priority__icontains")
    
class ScheduleFilter(FilterSchema):
    search:Optional[str] = Field(None, q=["caregiver__full_name__icontains", "caregiver__email__icontains", "caregiver__phone__icontains"])


class VideoFilter(FilterSchema):
    name:Optional[str] = Field(None, q="name__icontains")
    
class CarePlanFilter(FilterSchema):
    service:Optional[str] = Field(None, q="service__name__icontains")
    
class CaregiverFilter(FilterSchema):
    name:Optional[str] = Field(None, q="user__full_name__icontains")
    service_id:Optional[UUID] = Field(None, q="services__id")
    
    
class CourseFilterSchema(FilterSchema):
    name:Optional[str] = Field(None, q="name__icontains")
    course_category:Optional[str] = Field(None, q="category__name__icontains")
    
class ComplianceFormFilter(FilterSchema):
    upload_for:Optional[str] = Field(None, q="upload_for__icontains")
    
class EVVFilterSchema(FilterSchema):
    start_date:Optional[date]=get_month_start_end(date.today())[0]
    end_date:Optional[date]=get_month_start_end(date.today())[1]




    
    
    