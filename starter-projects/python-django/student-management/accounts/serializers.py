"""Serializers validate incoming JSON and shape outgoing JSON."""
from django.contrib.auth.validators import UnicodeUsernameValidator
from rest_framework import serializers


class CredentialsSerializer(serializers.Serializer):
    """Body of POST /api/auth/login."""

    username = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=128, write_only=True, trim_whitespace=False)


class RegisterSerializer(CredentialsSerializer):
    """Body of POST /api/auth/register - same fields, stricter rules."""

    username = serializers.CharField(min_length=3, max_length=150, validators=[UnicodeUsernameValidator()])
    password = serializers.CharField(min_length=8, max_length=128, write_only=True, trim_whitespace=False)


class RegisteredUserSerializer(serializers.Serializer):
    """Response of POST /api/auth/register. Note: the password is never sent back."""

    id = serializers.IntegerField()
    username = serializers.CharField()


class TokenResponseSerializer(serializers.Serializer):
    """Response of POST /api/auth/login (used for the Swagger docs)."""

    accessToken = serializers.CharField()
    tokenType = serializers.CharField(default="Bearer")
    expiresIn = serializers.IntegerField(help_text="Seconds until the token expires")
