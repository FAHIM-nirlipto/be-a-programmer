"""Local development settings: `python manage.py runserver` uses these by default."""
from .base import *  # noqa: F403
from .base import env_bool, env_str

DEBUG = env_bool("DJANGO_DEBUG", True)

# A fixed key is fine on your laptop - NEVER use it in production.
# (At least 32 bytes long, because JWTs are signed with HMAC-SHA256.)
SECRET_KEY = env_str("DJANGO_SECRET_KEY", "dev-only-insecure-secret-key-change-me-0123456789")
