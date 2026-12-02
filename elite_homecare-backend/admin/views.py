from django.shortcuts import render
from ninja.router import Router
from core.utils import api_response
from core.authorize import multi_auth, require_role, superadmin_auth
from core.errors import handle_errors
from agency.utils import get_user, get_linked_agency, generate_strong_password, add_select_role, create_user_by_office
from django.utils.translation import gettext as _
from core.models import Service, User, AgencyProfile, OfficeProfile, ClientProfile, PrivacyPolicy, TermsAndConditions
from agency.schema import ServiceSchema
from django.core.paginator import Paginator, EmptyPage
from django.db import transaction
from admin.schema import AddUserSchema, PrivacyPolicySchema
from ninja import Query
from typing import Optional
from django.utils import timezone
from django.utils.safestring import SafeString
from django.db.models import Q

# Create your views here.


router = Router()


def dashboard_callback(request, context:dict)->dict:
    agency = User.objects.filter(role=User.AGENCY).count()
    office = User.objects.filter(Q(role=User.CAREGIVER) | Q(role=User.SCHEDULER) | Q(role=User.NURSE)).count()
    client = User.objects.filter(role=User.CLIENT).count()
    active = User.objects.filter(employment_status="Active").count()
    today = timezone.now().date()
    last_12_months = [
        today - timezone.timedelta(days=30 * i) for i in range(11, -1, -1)
    ]
    create_list = []
    for month in last_12_months:
        user_added = User.objects.filter(created_at__month=month.month, created_at__year=month.year).count()
        create_list.append(user_added)
    context.update(
        {
            "data": SafeString(create_list),
            "labels": SafeString([month.strftime("%b %Y") for month in last_12_months]),
            "agency":agency,
            "office":office,
            "client":client,
            "active":active,
        }
    )
    return context


@router.get('/agency-list', auth=superadmin_auth)
@handle_errors
def agency_list(request):
    users = User.objects.filter(role=User.AGENCY).order_by("-created_at")
    return api_response(_("User Fetched Successfully"), data=[user.agency.to_json() for user in users])


@router.get('/user-list', auth=superadmin_auth)
@handle_errors
def user_list(request, role:str = None, agency_id:str = None):
    if role:
        role = add_select_role(role)
    if not role and not agency_id:
        users = User.objects.filter(role=User.AGENCY).order_by("-created_at")
    elif role in [User.SCHEDULER, User.NURSE, User.CAREGIVER]:
        user = User.objects.filter(id=agency_id).first()
        agency_profile = AgencyProfile.objects.filter(user=user).first()
        office_staff = OfficeProfile.objects.filter(agency=agency_profile)
        caregiver = OfficeProfile.objects.filter(agencies = agency_profile)
        users = office_staff | caregiver
    elif role == User.CLIENT:
        user = User.objects.filter(id=agency_id).first()
        agency_profile = AgencyProfile.objects.filter(user=user).first()
        users = ClientProfile.objects.filter(agency=agency_profile)
    return api_response(_("User Fetched"), data=[user.to_json() for user in users])


@router.post('/user-add', auth=superadmin_auth)
@handle_errors
@transaction.atomic
def add_user(request, payload:AddUserSchema):
    first_name = payload.name.split(" ")[0]
    last_name = " ".join(payload.name.split(" ")[1:])
    password = generate_strong_password()
    role = add_select_role(payload.role)
    data = payload.dict()
    user = create_user_by_office(first_name, last_name, role, password, payload)
    if role == User.AGENCY:
        user_profile = AgencyProfile.objects.create(user=user)
        for key, value in data.items():
            if hasattr(user_profile, key):
                setattr(user_profile, key, value)
                
        user_profile.save()
    elif role in [User.NURSE, User.SCHEDULER]:
        user_profile = OfficeProfile.objects.create(user=user)
        for key, value in data.items():
            if hasattr(user_profile, key):
                setattr(user_profile, key, value)
        if payload.agency_id:
            agency_profile = AgencyProfile.objects.filter(id=payload.agency_id).first()
            user_profile.agency = agency_profile
            user_profile.is_conn_to_agency = True
        user_profile.save()
    elif role == User.CAREGIVER:
        user_profile = OfficeProfile.objects.create(user=user)
        for key, value in data.items():
            if hasattr(user_profile, key):
                setattr(user_profile, key, value)
        if payload.agency_id:
            agency_profile = AgencyProfile.objects.filter(id=payload.agency_id).first()
            user_profile.agencies.add(agency_profile)
            user_profile.is_conn_to_agency = True
        user_profile.save()
    elif role == User.CLIENT:
        user_profile = ClientProfile.objects.create(user=user)
        for key, value in data.items():
            if hasattr(user_profile, key):
                setattr(user_profile, key, value)
        if payload.agency_id:
            agency_profile = AgencyProfile.objects.filter(id=payload.agency_id).first()
            user_profile.agency = agency_profile
            user_profile.is_conn_to_agency = True
        user_profile.save()
    else:
        return api_response(_("No Role Found"), 400)
    return api_response(_("User Added Sucecssfully"))


@router.patch('/user-edit/{user_id}', auth=superadmin_auth)
@handle_errors
@transaction.atomic
def edit_user(request, user_id, payload:AddUserSchema):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return api_response(_("User Not Found"), 404)
    if user.role in [User.CAREGIVER, User.NURSE, User.SCHEDULER]:
        user_profile = OfficeProfile.objects.filter(user=user).first()
    elif user.role == User.CLIENT:
        user_profile = ClientProfile.objects.filter(user=user).first()
    role = add_select_role(payload.role)
    data = payload.dict()
    if "name" in data:
        full_name = data.pop("name", payload.name)
        first_name = full_name.split(" ")[0]
        last_name = " ".join(full_name.split(" ")[1:])
        user.first_name = first_name
        user.last_name = last_name
    
    
    # if user.role != role:
    #     if role == User.CAREGIVER:
    #         user_profile.agencies.add(agency_profile)
    #         user.role = role
    #         user_profile.agency = None
    #     elif role == User.NURSE or payload.role == User.SCHEDULER:
    #         user_profile.agency = agency_profile
    #         user_profile.agencies.clear()
    #         user.role = role
    return api_response(_("User Edit Sucecssfully"))


@router.delete('/user-delete', auth=superadmin_auth)
@handle_errors
def delete_user(request):
    return api_response(_("User Delete Sucecssfully"))


@router.get('/user-view', auth=superadmin_auth)
@handle_errors
def view_user(request):
    return api_response(_("User fetched Sucecssfully"))


@router.get("/services", auth=superadmin_auth)
@handle_errors
def services(request, page:int=1, page_size:int=5):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    services = Service.objects.all().order_by("-created_at")
    paginator = Paginator(services, page_size)
    try:
        paginated_data = paginator.page(page)
    except EmptyPage:
        paginated_data = []
    paginated_json_data = [service.to_json() for service in paginated_data if paginated_data]
    pagination = {
        "page": page,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "total_items": paginator.count,
    }
    return api_response(_("Services Fetched"), data={
        "services":paginated_json_data,
        "pagination":pagination
    })


@router.post("/services", auth=superadmin_auth)
@handle_errors
def add_service(request, payload:ServiceSchema):
    user, user_profile = get_user(request.auth.id, request.auth.role)
    if not user and not user_profile:
        return api_response(_("User Not Found"), status=404)
    agency_profile = get_linked_agency(user)
    service = Service.objects.create(name=payload.name, logo_url=payload.logo_url)
    return api_response(_("Services added"))


@router.patch("/services/{service_id}", auth=superadmin_auth)
@handle_errors
def edit_service(request, service_id, payload:ServiceSchema):
    service = Service.objects.filter(id=service_id).first()
    if not service:
        return api_response(_("Service Not Found"), status=404)
    if payload.name:
        service.name = payload.name
    if payload.logo_url:
        service.logo_url = payload.logo_url
    service.save()
    return api_response(_("Services edited"))


@router.delete("/services/{service_id}", auth=superadmin_auth)
@handle_errors
def delete_service(request, service_id):
    service = Service.objects.filter(id=service_id).first()
    if not service:
        return api_response(_("Service Not Found"), status=404)
    service.delete()
    return api_response(_("Services deleted"))


@router.post("/privacy-policy", auth=superadmin_auth)
@handle_errors
def privacy_policy(request, payload:PrivacyPolicySchema):
    privacy_policy = PrivacyPolicy.objects.all().first()
    if privacy_policy:
        privacy_policy.content = payload.content
        privacy_policy.save()
    else:
        privacy_policy = PrivacyPolicy.objects.create(content=payload.content)
    return api_response(_("Privacy Policy Added"))


@router.post("/terms-condition", auth=superadmin_auth)
@handle_errors
def term_conditions(request, payload:PrivacyPolicySchema):
    terms_condition = TermsAndConditions.objects.all().first()
    if terms_condition:
        terms_condition.content = payload.content
        terms_condition.save()
    else:
        terms_condition = TermsAndConditions.objects.create(content=payload.content)
    return api_response(_("Term & Conditions Added"))