"""JSON <-> model translation plus input validation.

We declare every field explicitly with `source=` so the JSON uses camelCase (the contract)
while the model keeps Python's snake_case. Explicit is also easier to read when learning.
"""
from django.utils import timezone
from rest_framework import serializers

from .models import Course, Enrollment, Student


class StudentSerializer(serializers.ModelSerializer):
    # CharField rejects missing, null and "" (blank) values by default and trims whitespace.
    firstName = serializers.CharField(source="first_name", min_length=1, max_length=50)
    lastName = serializers.CharField(source="last_name", min_length=1, max_length=50)
    # Declared explicitly so DRF does NOT add its automatic UniqueValidator - that would
    # answer 400, but the contract wants 409 Conflict for a duplicate email (see views.py).
    email = serializers.EmailField(max_length=254)
    dateOfBirth = serializers.DateField(source="date_of_birth")
    grade = serializers.IntegerField(min_value=1, max_value=12)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Student
        fields = ["id", "firstName", "lastName", "email", "dateOfBirth", "grade", "createdAt"]

    # validate_<fieldName>() runs after the field's own checks pass.
    def validate_email(self, value: str) -> str:
        return value.strip().lower()  # store one canonical form so "A@x.org" == "a@x.org"

    def validate_dateOfBirth(self, value):
        if value >= timezone.localdate():
            raise serializers.ValidationError("must be a date in the past")
        return value


class CourseSerializer(serializers.ModelSerializer):
    code = serializers.CharField(max_length=20)  # explicit -> duplicates give 409, not 400
    title = serializers.CharField(max_length=100)
    credits = serializers.IntegerField(min_value=1, max_value=10)

    class Meta:
        model = Course
        fields = ["id", "code", "title", "credits"]

    def validate_code(self, value: str) -> str:
        return value.strip().upper()  # "cs101" and "CS101" are the same course


class EnrollmentRequestSerializer(serializers.Serializer):
    """Body of POST /api/students/{id}/enrollments: {"courseId": 1}"""

    courseId = serializers.PrimaryKeyRelatedField(
        queryset=Course.objects.all(),
        error_messages={"does_not_exist": "course {pk_value} does not exist"},
    )


class EnrollmentSerializer(serializers.ModelSerializer):
    """One row of GET /api/students/{id}/enrollments"""

    courseId = serializers.IntegerField(source="course.id", read_only=True)
    code = serializers.CharField(source="course.code", read_only=True)
    title = serializers.CharField(source="course.title", read_only=True)
    enrolledAt = serializers.DateTimeField(source="enrolled_at", read_only=True)

    class Meta:
        model = Enrollment
        fields = ["courseId", "code", "title", "enrolledAt"]
