from unfold.admin import ModelAdmin
from core.models import User, ClientProfile, OfficeProfile, TermsAndConditions, PrivacyPolicy, Service, AgencyProfile, Support
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from core.forms import CustomUserCreationForm, ServiceForm
# from django.contrib.auth import get_user_model
# from django.contrib.admin import ModelAdmin
from django.utils.html import format_html
from django.urls import path, reverse


@admin.register(User)
class UserAdmin(UserAdmin, ModelAdmin):
    # list_display = ["email", "full_name", "role", "phone", "employment_status", "impersonate_button"]
    list_display = ["email", "full_name", "role", "phone", "employment_status"]
    ordering = ('email',)
    list_filter = () 
    fieldsets = (
        (None, {"fields": ("email", "password", "role")}),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "password1", "password2", "role", "is_active"),
        }),
    )

    add_form = CustomUserCreationForm

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)

        obj = form.instance
        if not change:  # only on creation
            if obj.role == User.AGENCY:
                AgencyProfile.objects.get_or_create(user=obj)
                obj.is_verified = True
                obj.save(update_fields=["is_verified"])

                
    
    def impersonate_button(self, obj):
        if obj.role == User.AGENCY:
            url = reverse("admin:impersonate_user", args=[obj.id])
            return format_html(f'<a class="button" target="_blank" href="{url}">Impersonate</a>')
        return "-"
    impersonate_button.short_description = "Impersonate"

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('impersonate/<uuid:user_id>/', self.admin_site.admin_view(impersonate_user), name='impersonate_user'),
        ]
        return custom_urls + urls
    

    
@admin.register(ClientProfile)
class ClientProfileAdmin(ModelAdmin):
    list_display = ["user", "agency", "unique_code"]
    readonly_fields = ["unique_code"]

    def has_add_permission(self, request):
        return False  # disables the "Add" button
    
    
@admin.register(OfficeProfile)
class OfficeProfileAdmin(ModelAdmin):
    list_display = ["user", "agency", "unique_code"]
    readonly_fields = ["unique_code"]

    def has_add_permission(self, request):
        return False  # disables the "Add" button


@admin.register(Support)
class SupportAdmin(ModelAdmin):
    list_display = ["subject", "description"]
    
    
@admin.register(TermsAndConditions)
class TermsAndConditionsAdmin(ModelAdmin):
    def has_add_permission(self, request):
        # Check if any objects exist
        if TermsAndConditions.objects.exists():
            return False
        return True

    def has_change_permission(self, request, obj=None):
        return True

    list_display = ["name"]
    
    
@admin.register(PrivacyPolicy)
class PrivacyPolicyAdmin(ModelAdmin):
    def has_add_permission(self, request):
        # Check if any objects exist
        if PrivacyPolicy.objects.exists():
            return False
        return True

    def has_change_permission(self, request, obj=None):
        return True

    list_display = ["name"]
    
@admin.register(Service)
class ServiceAdmin(ModelAdmin):
    form = ServiceForm
    list_display = ["name", "logo_url"]
    

from ninja_jwt.tokens import RefreshToken
from django.shortcuts import redirect, get_object_or_404
from django.contrib.admin.views.decorators import staff_member_required
from django.http import HttpResponseRedirect
    

@staff_member_required
def impersonate_user(request, user_id):
    user = get_object_or_404(User, id=user_id)

    if user.role != User.AGENCY:
        return redirect("/admin/")  # or raise a 403

    # Ensure UUID is converted to string
    refresh = RefreshToken.for_user(user)
    access_token = refresh.access_token
    # print(refresh, access_token)
    response = HttpResponseRedirect("https://elite.weavers-web.com/agency/dashboard")  # Change to actual dashboard URL

    # Set cookie with token
    response.set_cookie(
        key="access_token",
        value=str(access_token),
        max_age=3600,  # 1 hour
        httponly=True,
        secure=True,  # Set to True in production
        samesite="None", # Or "Strict" depending on your needs
        domain="elite.weavers-web.com",
    )
    response.set_cookie(
        key="refresh_token",
        value=str(refresh),
        max_age=3600,  # 1 hour
        httponly=True,
        secure=True,  # Set to True in production
        samesite="None",  # Or "Strict" depending on your needs
        domain="elite.weavers-web.com",
    )

    return response