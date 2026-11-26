"""Query-string filters for GET /api/students, built with django-filter.

    ?search=kha   -> first name, last name OR email contains "kha" (case-insensitive)
    ?grade=9      -> only grade 9
"""
import django_filters
from django.db.models import Q

from .models import Student


class StudentFilter(django_filters.FilterSet):
    search = django_filters.CharFilter(method="filter_search", label="Search first/last name or email")
    grade = django_filters.NumberFilter(field_name="grade")

    class Meta:
        model = Student
        fields = ["search", "grade"]

    def filter_search(self, queryset, name, value):
        value = value.strip()
        if not value:
            return queryset
        # Q objects combine conditions with | (OR). icontains -> SQL "LIKE '%value%'" ignoring case.
        return queryset.filter(
            Q(first_name__icontains=value) | Q(last_name__icontains=value) | Q(email__icontains=value)
        )
