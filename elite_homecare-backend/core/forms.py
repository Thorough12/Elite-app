from django import forms
from unfold.widgets import (
    UnfoldAdminPasswordInput,
    UnfoldAdminImageFieldWidget,
    UnfoldAdminURLInputWidget
)
from django.contrib.auth.forms import UserCreationForm
from core.models import User, Service
from django import forms
from django.conf import settings
from django.core.files.storage import default_storage
import os
import uuid
from datetime import datetime


class CustomUserCreationForm(UserCreationForm, forms.ModelForm):
    password1 = forms.CharField(widget=UnfoldAdminPasswordInput, label="Password")
    password2 = forms.CharField(
        widget=UnfoldAdminPasswordInput, label="Confirm Password"
    )
    
    class Meta:
        model = User
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        # Filter out 'SuperAdmin' from the role choices
        if "role" in self.fields:
            self.fields["role"].choices = [
                (1, "Agency"),
            ]
    

class ServiceForm(forms.ModelForm):
    class Meta:
        model = Service
        fields = ['name', 'logo_url']

    logo = forms.ImageField(widget=UnfoldAdminImageFieldWidget, required=False)  # Image field for upload
    logo_url = forms.CharField(widget=UnfoldAdminURLInputWidget,required=False, disabled=True, help_text="Not Required Will Add Automatic After add image")  # Image field for upload

    def save(self, commit=True):
        instance = super().save(commit=False)

        if self.cleaned_data.get('logo'):

            logo = self.cleaned_data['logo']
            ext = os.path.splitext(logo.name)[1].lower()
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"images/{str(uuid.uuid4())}/{timestamp}{ext}"

            # Save the new profile picture to S3
            default_storage.save(filename, logo)
            url = default_storage.url(filename)

            image_url = url.split("?")[0]

            instance.logo_url = image_url

        if commit:
            instance.save()

        return instance