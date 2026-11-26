import logging

from django.contrib.auth import authenticate, get_user_model
from django.db import IntegrityError, transaction
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import APIException
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from config.exceptions import Conflict

from .serializers import CredentialsSerializer, RegisteredUserSerializer, RegisterSerializer, TokenResponseSerializer
from .tokens import access_token_lifetime_seconds, issue_access_token

logger = logging.getLogger(__name__)
User = get_user_model()


class InvalidCredentials(APIException):
    status_code = status.HTTP_401_UNAUTHORIZED
    default_detail = "Invalid username or password"
    default_code = "invalid_credentials"


class RegisterView(APIView):
    """POST /api/auth/register - anyone can create a normal (USER role) account."""

    authentication_classes = []  # no token needed (and a stale one must not cause a 401)
    permission_classes = [AllowAny]

    @extend_schema(request=RegisterSerializer, responses={201: RegisteredUserSerializer}, tags=["auth"])
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)  # -> 400 with fieldErrors
        username = serializer.validated_data["username"]
        if User.objects.filter(username__iexact=username).exists():
            raise Conflict(f"Username '{username}' is already taken")
        try:
            with transaction.atomic():
                # create_user() hashes the password - we never store plain text.
                user = User.objects.create_user(username=username, password=serializer.validated_data["password"])
        except IntegrityError:  # two requests raced for the same username
            raise Conflict(f"Username '{username}' is already taken")
        logger.info("Registered new user '%s' (id=%s)", user.username, user.id)
        return Response(RegisteredUserSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """POST /api/auth/login - swap username + password for a JWT access token."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(request=CredentialsSerializer, responses={200: TokenResponseSerializer}, tags=["auth"])
    def post(self, request):
        serializer = CredentialsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(request, **serializer.validated_data)  # None if wrong or inactive
        if user is None:
            # Same message whether the username or the password was wrong, so attackers
            # cannot use this endpoint to discover which usernames exist.
            logger.warning("Failed login for username '%s'", serializer.validated_data["username"])
            raise InvalidCredentials()
        logger.info("User '%s' logged in", user.username)
        return Response(
            {
                "accessToken": str(issue_access_token(user)),
                "tokenType": "Bearer",
                "expiresIn": access_token_lifetime_seconds(),
            }
        )
