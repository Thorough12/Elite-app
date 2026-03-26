import uuid
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from simple_history.models import HistoricalRecords
from django.contrib.gis.db import models as geomodels
import secrets
from django.utils import timezone
from django_ckeditor_5.fields import CKEditor5Field


class CommonModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        abstract = True
        
        

class UserManager(BaseUserManager):
    """
    Custom User Manager

    Creates and saves a User with the given email and password.
    Creates and saves an Admin User with the given email and password.
    """

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("The Email must be set")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save()
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        return self.create_user(email, password, **extra_fields)


class AppleInfo(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    apple_user_id = models.CharField(max_length=500, blank=True, null=True, unique=True)
    email = models.EmailField(blank=True, null=True)
    first_name = models.CharField(max_length=200, blank=True, null=True)
    last_name = models.CharField(max_length=200, blank=True, null=True)

    def to_json(self):
        return {
            "id":self.id,
            "email":self.email,
            "apple_user_id":self.apple_user_id,
            "first_name":self.first_name,
            "last_name":self.last_name,
        }


class User(AbstractUser):
    """Custom User Model"""
    
    AGENCY = 1
    SCHEDULER = 2
    NURSE = 3
    CAREGIVER = 4
    CLIENT = 5
    SUPERADMIN = 6

    ROLES = (
        (AGENCY, "Agency"),
        (SCHEDULER, "Scheduler"),
        (NURSE, "Nurse"),
        (CAREGIVER, "Caregiver"),
        (CLIENT, "Client"),
        (SUPERADMIN, "Super Admin"),
    )

    STATUS = (
        ("Active", "Active"),
        ("Inactive", "Inactive"),
        ("Prospective", "Prospective"),
    )
    
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    email = models.EmailField(unique=True, max_length=255)
    username = None
    # password = models.CharField(max_length=256)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    history = HistoricalRecords(history_user_id_field=models.SET_NULL)
    
    MALE = 'male'
    FEMALE = 'female'
    OTHERS = 'others'
    
    GENDER_CHOICE = (
        (MALE, "Male"),
        (FEMALE, "Female"),
        (OTHERS, "Others")
    )
    
    SIGNUP_THROUGH_STATUS = (
        ("email", "Email"),
        ("google", "Google"),
        ("apple", "Apple"),
    )
    

    LANGUAGE_PREFERENCE = (
        ('en', 'English'),
        ('es', 'Spanish'),
        ('fr', 'French'),
        ('pt', 'Portuguese'),
        ('ru', 'Russian'),
        ('de', 'German'),
        ('pl', 'Polish'),
        ('tl', 'Tagalog'),              
        ('zh_HAns', 'Mandarin (Simplified)'),   
        ('zh_HAnt', 'Cantonese (Traditional)'),
        ('ht', 'Haitian Creole'),        
    )

    gender = models.CharField(
        max_length=10,choices=GENDER_CHOICE,blank=True, null=True
    )
    # Added on 17032025
    signup_through = models.CharField(max_length=20, blank=True, null=True, default="email")
    apple_user_id = models.CharField(max_length=500, blank=True, null=True, unique=True)
    full_name = models.CharField(max_length=200, blank=True, null=True)
    role = models.IntegerField(choices=ROLES, default=CLIENT)
    phone = models.CharField(max_length=20, blank=True, null=True, unique=True)
    social_security_no = models.CharField(max_length=200, blank=True, null=True)
    profile_picture_url = models.CharField(max_length=500, blank=True, null=True)
    two_factor_hash = models.CharField(max_length=50, blank=True, null=True)
    two_factor_enabled = models.BooleanField(blank=True, default=False)
    conn_two_factor_auth_app = models.BooleanField(blank=True, default=False)
    employee_id = models.CharField(max_length=50, unique=True, blank=True)
    date_of_birth = models.DateField(blank=True, null=True)
    language = models.CharField(max_length=10, blank=True, default="en", choices=LANGUAGE_PREFERENCE)
    is_verified = models.BooleanField(default=False)
    
    street_address = models.CharField(max_length=200, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    zipcode = models.CharField(max_length=15, blank=True, null=True)
    location = geomodels.PointField(blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    employment_status = models.CharField(max_length=30, blank=True, choices=STATUS, default=STATUS[0][0])
    user_description = models.TextField(blank=True, null=True)
        

    def to_json(self):
        return {
            "id":self.id,
            "role":self.get_role_display(),
            "employee_status":self.employment_status,
            "employee_id":self.employee_id,
            "full_name":self.full_name,
            "profile_picture":self.profile_picture_url,
            "ssn":self.social_security_no,
            "phone":self.phone,
            "email":self.email,
            "address": f"{self.street_address}",
            "state":self.state,
            "city":self.city,
            "zipcode":self.zipcode,
            "country":self.country,
            "lat":self.location.y if self.location else 0,
            "lon":self.location.x if self.location else 0,
            "language":self.language,
            "date_of_birth":self.date_of_birth,
            "gender":self.gender,
            "user_description":self.user_description
        }
        
    def to_json_user(self):
        return {
            "id":self.id,
            "profile_picture_url":self.profile_picture_url,
            "full_name":self.full_name,
            "role":self.get_role_display(),
            "rate":self.office_staff.rating,
            "phone":self.phone,
            "email":self.email,
            "address": f"{self.street_address}, {self.city}, {self.state}, {self.zipcode}",
            # "ssn":self.social_security_no,
            "employee_id":self.employee_id,
            "gender":self.gender,
        }
        
    def save(self, *args, **kwargs):
        if self.pk:  
            original = User.objects.filter(pk=self.pk).first()
            if original:
                if original.first_name != self.first_name or original.last_name != self.last_name:
                    self.full_name = f"{self.first_name} {self.last_name}"
            else:
                self.full_name = f"{self.first_name} {self.last_name}"
        else:
            self.full_name = f"{self.first_name} {self.last_name}"

        super().save(*args, **kwargs)
        
    class Meta:
         indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['id']),
        ]

class AgencyProfile(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='agency')
    agency_name = models.CharField(max_length=255, blank=True, null=True)
    # care_givers = models.JSONField(blank=True, default=list)
    
    def to_json(self):
        return {
            "id":self.id,
            "name":self.user.full_name
        }
        
    def __str__(self):
        return f"{str(self.id)} - {self.user.full_name}"

class Service(CommonModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, blank=True, null=True)
    name = models.CharField(max_length=100, unique=True)
    logo_url = models.CharField(max_length=500, blank=True, null=True)

    def __str__(self):
        return self.name

    def to_json(self):
        return {
            "id": self.id,
            "name": self.name,
            "logo": self.logo_url,
        }
           
       
def get_unique_code():
    while True:
        code = secrets.randbelow(900000) + 100000
        if not OfficeProfile.objects.filter(unique_code=code).exists() and not ClientProfile.objects.filter(unique_code=code).exists():
            return code
        
class OfficeProfile(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='office_staff')
    # For Nurse and Scheduler
    agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, related_name="single_agency", blank=True, null=True)
    # For Caregiver
    agencies = models.ManyToManyField(AgencyProfile, related_name="multiple_agencies", blank=True)
    services = models.ManyToManyField(Service, related_name="office_services", blank=True)
    
    is_conn_to_agency = models.BooleanField(blank=True, default=False, null=True)
    connect_date = models.DateField(blank=True, null=True)
    unique_code = models.IntegerField(unique=True, blank=True, null=True)
    rating = models.FloatField(default=0.0)
    current_experience = models.FloatField(blank=True, default=0.0, null=True)
    total_experience = models.FloatField(blank=True, default=0.0, null=True)
    licence_type = models.CharField(max_length=50, blank=True, null=True)
    licence_number = models.CharField(max_length=50, blank=True, null=True)
    rate_per_hour = models.FloatField(blank=True, default=0.0, null=True)
    date_of_hire = models.DateField(blank=True, null=True)
    hobbies = models.CharField(max_length=300, null=True, blank=True)
    long_term_goal = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name_one = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number_one = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name_two = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number_two = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name_three = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number_three = models.CharField(max_length=100, blank=True, null=True)
    total_services = models.IntegerField(blank=True, default=0, null=True)
    no_of_agency_conn = models.IntegerField(blank=True, default=0, null=True)
    notification_radius = models.IntegerField(blank=True, default=5, null=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['agency']),
            # models.Index(fields=['agencies']),
        ]


    def save(self, *args, **kwargs):
        if self.user.role == 4 and not self.unique_code:
            code = get_unique_code()
            self.unique_code = code
        self.no_of_agency_conn = self.agencies.count()

        super().save(*args, **kwargs)
    
    def to_json(self):
        return {
            "user_id":self.user.id,
            "profile_id":self.id,
            "profile_picture_url":self.user.profile_picture_url,
            "full_name":self.user.full_name,
            "gender":self.user.gender,
            "role":self.user.get_role_display(),
            "contact_number":self.user.phone,
            "email":self.user.email,
            "address": f"{self.user.street_address}, {self.user.city}, {self.user.state}, {self.user.zipcode}",
            "unique_code":self.unique_code,
            "rating":self.rating,
            "current_experience":self.current_experience,
            "total_experience":self.total_experience,
            "licence_type":self.licence_type,
            "licence_number":self.licence_number,
            "rate_per_hour":self.rate_per_hour,
            "hobbies":self.hobbies,
            "long_term_goal":self.long_term_goal,
            
            "emergency_contact_name":self.emergency_contact_name,
            "emergency_contact_number":self.emergency_contact_number,
            "emergency_contact_name_one":self.emergency_contact_name_one,
            "emergency_contact_number_one":self.emergency_contact_number_one,
            "emergency_contact_name_two":self.emergency_contact_name_two,
            "emergency_contact_number_two":self.emergency_contact_number_two,
            "emergency_contact_name_three":self.emergency_contact_name_three,
            "emergency_contact_number_three":self.emergency_contact_number_three,
            "total_services":self.total_services,
            "date_of_hire":self.date_of_hire,
            "date_of_birth":self.user.date_of_birth,
            "services":[service.to_json() for service in self.services.all() if service]
        }
        

class StaticCategory(models.TextChoices):
    PERSONAL = 'personal', 'Personal'
    HEALTH = 'health', 'Health'
    RECORDS = 'records', 'Records'
    ASSESSMENTS = 'assessments', 'Assessments'

class FolderName(CommonModel):
    """Model to store folder names for file uploads"""
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, blank=True, null=True)
    name = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=100, choices=StaticCategory.choices, blank=True, null=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        indexes = [
            models.Index(fields=['name']),
        ]
        
    def to_json(self):
        return {
            "id":self.id, 
            "name":self.name,
            "category":self.category if self.category else None,
        }


class StaffDocuments(CommonModel):
    
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(OfficeProfile, on_delete=models.CASCADE, blank=True, null=True)
    folder = models.ForeignKey(FolderName, on_delete=models.CASCADE, related_name='document_folder', blank=True, null=True)
    document_name = models.CharField(max_length=100, blank=True, null=True)
    document_size = models.CharField(max_length=50, blank=True, null=True)
    document_url = models.CharField(max_length=500, blank=True, null=True)
    
    def to_json(self):
        return {
            "document_name":self.document_name,
            "document_size":self.document_size,
            "document_url":self.document_url,
           
        }
       
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['folder']),
        ]


class ClientProfile(CommonModel):
    
    HOME = 'Home'
    HOSPITAL = 'Hospitalized'
    
    LOCATION_CHOICES = (
        (HOME, 'Home'),
        (HOSPITAL, "Hospitalized")
    )
    
    
    REFERAL_SOURCE_STATUS = (
        ("Hospitals","Hospitals"),
        ("Primary Care Physicians (PCPs)","Primary Care Physicians (PCPs)"),
        ("Specialist Doctors","Specialist Doctors"),
        ("Rehabilitation Centers","Rehabilitation Centers"),
        ("Nursing Homes / Skilled Nursing Facilities (SNFs)","Nursing Homes / Skilled Nursing Facilities (SNFs)"),
        ("Clinics and Urgent Care Centers","Clinics and Urgent Care Centers"),
        ("Home Health Agencies","Home Health Agencies"),
    )
    
    DISCHARGE_REASON_STATUS = (
        ("Moved","Moved"),
        ("Passed Away","Passed Away"),
        ("Switched Provider","Switched Provider"),
        ("Recovered","Recovered"),
    )
    
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='client')
    agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, related_name="client_agency", blank=True, null=True)
    services = models.ManyToManyField(Service, related_name="client_services", blank=True)
    is_conn_to_agency = models.BooleanField(blank=True, default=False)
    connect_date = models.DateField(blank=True, null=True)
    
    residence_status = models.CharField(
        max_length=20,
        choices=LOCATION_CHOICES,
        default=HOME,
    )
    hospitalize_note = models.CharField(max_length=300, blank=True, null=True)
    
    referral_source = models.CharField(max_length=50, blank=True, null=True, choices=REFERAL_SOURCE_STATUS)
    payer_source = models.CharField(max_length=50, blank=True, null=True)
    weekly_hour = models.FloatField(blank=True, null=True)
    ideal_schedule = models.CharField(max_length=50, blank=True, null=True)
    is_smoking = models.BooleanField(blank=True, default=False)
    no_family_member = models.IntegerField(blank=True, null=True)
    first_time_agency = models.BooleanField(blank=True, default=False)
    prior_agency_expe = models.TextField(blank=True, null=True)
    is_discharge = models.BooleanField(blank=True, default=False)
    discharge_reason = models.CharField(max_length=50, blank=True, null=True, choices=DISCHARGE_REASON_STATUS)
    discharge_note = models.TextField(blank=True, null=True)
    emergency_contact_name = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name_one = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number_one = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name_two = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number_two = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_name_three = models.CharField(blank=True, null=True, max_length=100)
    emergency_contact_number_three = models.CharField(max_length=100, blank=True, null=True)
    tolerance_distance_for_evv = models.IntegerField(blank=True, default=100)
    unique_code = models.IntegerField(unique=True, blank=True, null=True)
    
    def calculate_age(self):
        from datetime import datetime, timezone
        """Calculate age from date of birth"""
        today = datetime.now(timezone.utc).today()
        age = 0
        if self.user.date_of_birth:
            dob = self.user.date_of_birth
            age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
        return age
    
    
    def to_json(self):
        return {
            "user_id":self.user.id,
            "profile_id":self.id,
            "gender":self.user.gender,
            "profile_picture_url":self.user.profile_picture_url,
            "full_name":self.user.full_name,
            "role":self.user.get_role_display(),
            "contact_number":self.user.phone,
            "email":self.user.email,
            "address": f"{self.user.street_address}, {self.user.city}, {self.user.state}, {self.user.zipcode}",
            "patient_age":self.calculate_age(),
            "residence_status":self.residence_status,
            "patient_status":self.user.employment_status,
            "referral_source":self.referral_source,
            "payer_source":self.payer_source,
            "weekly_hour":self.weekly_hour,
            "ideal_schedule":self.ideal_schedule,
            "is_smoking":"Yes" if self.is_smoking else "No",
            "no_family_member":self.no_family_member,
            "first_time_agency":self.first_time_agency,
            "prior_agency_expe":self.prior_agency_expe,
            "is_discharge":"Yes" if self.is_discharge else "No",
            "discharge_reason":self.discharge_reason,
            "discharge_note":self.discharge_note,
            "emergency_contact_name":self.emergency_contact_name,
            "emergency_contact_number":self.emergency_contact_number,
            "emergency_contact_name_one":self.emergency_contact_name_one,
            "emergency_contact_number_one":self.emergency_contact_number_one,
            "emergency_contact_name_two":self.emergency_contact_name_two,
            "emergency_contact_number_two":self.emergency_contact_number_two,
            "emergency_contact_name_three":self.emergency_contact_name_three,
            "emergency_contact_number_three":self.emergency_contact_number_three,
        }
    
    def save(self, *args, **kwargs):
        if self.user.role == 5 and not self.unique_code:
            code = get_unique_code()
            self.unique_code = code

        super().save(*args, **kwargs)
        
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['agency']),
        ]
    
    
class Medical_Info(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, related_name='medical_info')
    medical_diagnosis_code = models.CharField(max_length=100, blank=True, null=True, unique=True)
    medicaid_number = models.CharField(max_length=100, blank=True, null=True)
    medicare_number = models.CharField(max_length=100, blank=True, null=True)
    insurance = models.CharField(max_length=50, blank=True, null=True)
    insurance_number = models.CharField(max_length=100, blank=True, null=True)
    case_manager_name = models.CharField(max_length=100, blank=True, null=True)
    case_manager_number = models.CharField(max_length=30, blank=True, null=True)
    authorization_number = models.CharField(max_length=100, blank=True, null=True)
    allergies = models.BooleanField(blank=True, default=False)     
    
    def to_json(self):
        return {
            "id":self.id,
            "user":self.user.user.full_name,
            "medical_diagnosis_code":self.medical_diagnosis_code,
            "medicaid_number":self.medicaid_number,
            "medicare_number":self.medicare_number,
            "insurance":self.insurance,
            "insurance_number":self.insurance_number,
            "case_manager_name":self.case_manager_name,
            "case_manager_number":self.case_manager_number,
            "authorization_number":self.authorization_number,
            "allergies":self.allergies,
        }
    
class Records(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(ClientProfile, on_delete=models.CASCADE)
    folder = models.ForeignKey(FolderName, on_delete=models.CASCADE, related_name='record_folder', blank=True, null=True)
    document_name = models.CharField(max_length=100, blank=True, null=True)
    document_size = models.CharField(max_length=50, blank=True, null=True)
    document_url = models.CharField(max_length=500, blank=True, null=True)  
    
    def to_json(self):
        return {
            "document_name":self.document_name,
            "document_size":self.document_size,
            "document_url":self.document_url,
        }
        
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['folder']),
        ]
    
class Eligibility(CommonModel):
    
    INSURANCE = "Insurance"
    MEDICAID = "Medicaid"
    MEDICARE = "Medicare"
    
    CATEGORY_CHOICE = (
        (INSURANCE,"Insurance"),
        (MEDICAID,"Medicaid"),
        (MEDICARE,"Medicare")
    )
    
    ELIGIBLE = "Eligible"
    INELIGIBLE = "Ineligible"
    
    STATUS_CHOICE = (
        (ELIGIBLE,"Eligible"),
        (INELIGIBLE,"Ineligible")
    )
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    date = models.DateField(blank=True, null=True)
    user = models.ForeignKey(ClientProfile, on_delete=models.CASCADE)
    category = models.CharField(max_length=50, blank=True, null=True, choices=CATEGORY_CHOICE)
    diagnosis = models.ForeignKey(Medical_Info, on_delete=models.CASCADE, blank=True, null=True)
    eligibility_status = models.CharField(max_length=30, choices=STATUS_CHOICE, blank=True, default=INELIGIBLE)
    note = models.TextField(blank=True, null=True)
    
        
    def to_json(self):
        return {
            "id":self.id,
            "user":self.user.user.full_name,
            "created_at":self.created_at,
            "diagnosis":self.diagnosis.medical_diagnosis_code if self.diagnosis else None,
            "eligibility_status":self.eligibility_status
        }
    
    class Meta:
        indexes = [
            models.Index(fields=['user'])
        ]
        
class CarePlan(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(ClientProfile, on_delete=models.CASCADE)

    # Day selection
    is_monday = models.BooleanField(default=False)
    is_tuesday = models.BooleanField(default=False)
    is_wednesday = models.BooleanField(default=False)
    is_thursday = models.BooleanField(default=False)
    is_friday = models.BooleanField(default=False)
    is_saturday = models.BooleanField(default=False)
    is_sunday = models.BooleanField(default=False)

    # New fields
    service = models.ForeignKey(Service, on_delete=models.CASCADE, blank=True, null=True)
    care_plan_note = models.TextField(blank=True, null=True)
    care_plan_start_date = models.DateField(blank=True, null=True)
    care_plan_end_date = models.DateField(blank=True, null=True)
    care_plan_frequency = models.CharField(max_length=50, blank=True, null=True)
    care_plan_status = models.CharField(max_length=50, blank=True, null=True)
    care_plan_type = models.CharField(max_length=50, blank=True, null=True)
    care_plan_duration = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"{self.user.user.full_name}'s Care Plan"
    
    def to_json(self):
        return {
            "id":self.id,
            "user":self.user.user.full_name,
            "service_id":self.service.id if self.service else None,
            "service_name":self.service.name if self.service else None,
            "service_logo":self.service.logo_url if self.service else None,
            "care_plan_note":self.care_plan_note,
            "care_plan_status":self.care_plan_status,
            "care_plan_type":self.care_plan_type,
            "care_plan_frequency":self.care_plan_frequency,
            "care_plan_duration":self.care_plan_duration,
            "is_monday":"Yes" if self.is_monday else "No",
            "is_tuesday":"Yes" if self.is_tuesday else "No",
            "is_wednesday":"Yes" if self.is_wednesday else "No",
            "is_thursday":"Yes" if self.is_thursday else "No",
            "is_friday":"Yes" if self.is_friday else "No",
            "is_saturday":"Yes" if self.is_saturday else "No",
            "is_sunday":"Yes" if self.is_sunday else "No",
            "careplan_name":self.service.name if self.service else None,
            
        }
    class Meta:
        indexes = [
            models.Index(fields=['user'])
        ]


class GlobalCheckList(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    agency = models.ForeignKey(AgencyProfile, on_delete=models.CASCADE, null=True, blank=True)
    check_point = models.TextField(blank=True, null=True)
    
    def to_json(self):
        return {
            "id": str(self.id),
            "checkpoint": self.check_point,
            "agency_id":self.agency.id if self.agency else None,
        }


class Checklist(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    ref_checkpoint = models.ForeignKey(GlobalCheckList, on_delete=models.CASCADE, blank=True, null=True)
    user = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, blank=True, null=True)
    check_point = models.TextField(blank=True, null=True)
    is_completed = models.BooleanField(blank=True, default=False)
        
    def to_json(self):
        return {
            "id":self.id,
            "user":self.user.user.full_name,
            "checkpoint":self.ref_checkpoint.check_point if self.ref_checkpoint else self.check_point,
            "checkpoint_status":self.is_completed
        }
        
    class Meta:
        indexes = [
            models.Index(fields=['user'])
        ]
        
        unique_together = ("user", "check_point")
    
class OTP(models.Model):
    """OTP Model"""
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    session = models.CharField(max_length=100, default=uuid.uuid4)
    otp = models.IntegerField()
    otp_verified = models.BooleanField(default=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    expired_at = models.DateTimeField(blank=True, null=True)

    def to_json(self):
        return {
            "session": self.session,
            "otp": self.otp,
            "created_at": self.created_at,
            "user": self.user.to_json(),
            "expired_at":self.expired_at
        }
        
    def save(self, *args, **kwargs):
        from datetime import timedelta
        # Always set expired_at to now + 5 minutes whenever OTP is created or updated
        otp_with_user = OTP.objects.filter(user=self.user)
        if otp_with_user:
            self.expired_at = timezone.now() + timedelta(minutes=5)
        super().save(*args, **kwargs)



class TermsAndConditions(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    # terms and conditions section model
    name = models.CharField(max_length=255, default="Terms and Conditions")

    content = CKEditor5Field('Text', config_name='extends')

    def __str__(self):
        return self.name
    
    def to_json(self):
        return {
            "id":self.id,
            "title":self.name,
            "content":self.content,
            "created_at":self.created_at,
            "updated_at":self.updated_at,
        }


class PrivacyPolicy(CommonModel):
    # privacy policy section model
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    name = models.CharField(max_length=255, default="Privacy Policy")
    content = CKEditor5Field('Text', config_name='extends')

    def __str__(self):
        return self.name
    
    def to_json(self):
        return {
            "id":self.id,
            "title":self.name,
            "content":self.content,
            "created_at":self.created_at,
            "updated_at":self.updated_at,
        }

class FCMToken(CommonModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='fcm_tokens')
    mobile_id = models.CharField(max_length=300, blank=True, null=True)
    token = models.CharField(max_length=255, unique=True)
    
    def to_json(self):
        return {
            "user": self.user.email,
            "token": self.token
        }
    
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['token']),
        ]
        

class Support(CommonModel):


    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, blank=True, null=True)
    subject = models.CharField(max_length=200, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
