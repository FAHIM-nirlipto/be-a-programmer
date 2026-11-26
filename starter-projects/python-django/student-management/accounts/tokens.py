"""Issuing JWT access tokens.

A JWT is a signed JSON document. The server signs it with SECRET_KEY; later it only has to
check the signature - no database lookup or server-side session needed. Anyone can *read*
a JWT (paste one into https://jwt.io), so never put secrets in it.
"""
from django.conf import settings
from rest_framework_simplejwt.tokens import AccessToken

from .permissions import role_of


def issue_access_token(user) -> AccessToken:
    token = AccessToken.for_user(user)  # adds user_id, exp, iat, jti claims
    # Extra claims a frontend can read to show/hide admin buttons. The server never
    # trusts them for security - it re-checks is_staff from the database on each request.
    token["username"] = user.username
    token["role"] = role_of(user)
    # Same claim as the Spring Boot backend, so one React client works with both (see API_CONTRACT.md).
    token["roles"] = [f"ROLE_{role_of(user)}"]
    return token


def access_token_lifetime_seconds() -> int:
    return int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
