from django.apps import AppConfig


class AccountsConfig(AppConfig):
    """Registration, login and roles.

    We reuse Django's built-in User model (django.contrib.auth) instead of writing our own:
    it already stores hashed passwords and has an `is_staff` flag, which we use as the
    ADMIN role.
    """

    default_auto_field = "django.db.models.BigAutoField"
    name = "accounts"
