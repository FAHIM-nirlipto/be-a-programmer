"""Settings for `python manage.py test`.

Django creates a separate throw-away test database, so your dev data is never touched.
"""
from .base import *  # noqa: F403
from .base import LOGGING

DEBUG = False
SECRET_KEY = "test-only-secret-key-0123456789-abcdefghijklmnopqrstuvwxyz"

# Hashing passwords properly is deliberately slow. Tests create many users, so use a
# fast (insecure) hasher here only.
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]

# Tests trigger plenty of 4xx responses on purpose - don't flood the output with them.
LOGGING["loggers"]["django.request"]["level"] = "ERROR"
for name in ("accounts", "students", "config"):
    LOGGING["loggers"][name]["level"] = "ERROR"
