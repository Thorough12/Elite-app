from django.contrib import admin
from agency.models import CourseCategory
from unfold.admin import ModelAdmin
# Register your models here.


@admin.register(CourseCategory)
class CourseCategoryAdmin(ModelAdmin):
    list_display = ["name"]