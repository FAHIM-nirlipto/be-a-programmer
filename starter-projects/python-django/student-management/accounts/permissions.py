"""Roles and permissions.

The contract has two roles:
    ADMIN - may read and write          (Django: user.is_staff == True)
    USER  - may only read (GET)         (everyone else)
"""
from rest_framework.permissions import SAFE_METHODS, BasePermission

ADMIN = "ADMIN"
USER = "USER"


def role_of(user) -> str:
    return ADMIN if user.is_staff else USER


class IsAdminOrReadOnly(BasePermission):
    """Any logged-in user may read; only ADMIN may POST/PUT/DELETE.

    Returning False for an anonymous user makes DRF answer 401 (not logged in);
    returning False for a logged-in USER makes it answer 403 (logged in, not allowed).
    """

    message = "Only ADMIN users may change data"

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:  # GET, HEAD, OPTIONS
            return True
        return role_of(user) == ADMIN
