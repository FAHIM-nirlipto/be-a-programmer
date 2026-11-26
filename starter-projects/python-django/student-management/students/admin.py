"""Registering models here makes them editable at http://localhost:8000/admin/ for free."""
from django.contrib import admin

from .models import Course, Enrollment, Student


class EnrollmentInline(admin.TabularInline):
    model = Enrollment
    extra = 0


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ["id", "first_name", "last_name", "email", "grade", "created_at"]
    list_filter = ["grade"]
    search_fields = ["first_name", "last_name", "email"]
    inlines = [EnrollmentInline]


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ["code", "title", "credits"]
    search_fields = ["code", "title"]
