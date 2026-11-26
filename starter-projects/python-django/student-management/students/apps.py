from django.apps import AppConfig


class StudentsConfig(AppConfig):
    """Students, courses and enrolments - the business domain of this project."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "students"
