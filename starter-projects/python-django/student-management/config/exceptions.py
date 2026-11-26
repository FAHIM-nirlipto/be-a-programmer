"""One error format for the whole API.

The contract says every error looks like this:

    {"status": 400, "error": "Bad Request", "message": "Validation failed",
     "fieldErrors": {"email": "Enter a valid email address."}, "path": "/api/students"}

DRF's default error bodies look different ({"detail": "..."} or {"field": ["..."]}).
Instead of formatting errors in every view, we register this function once as
REST_FRAMEWORK["EXCEPTION_HANDLER"] and DRF calls it for every exception a view raises.
"""
import logging
from http import HTTPStatus

from rest_framework import status
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


class Conflict(APIException):
    """409 - the request clashes with existing data (duplicate email, already enrolled...)."""

    status_code = status.HTTP_409_CONFLICT
    default_detail = "Resource already exists"
    default_code = "conflict"


def _first_message(value) -> str:
    """DRF stores errors as lists (and sometimes nested dicts). The contract wants one string."""
    if isinstance(value, dict):
        value = next(iter(value.values()), "")
    if isinstance(value, (list, tuple)):
        value = value[0] if value else ""
        return _first_message(value)
    return str(value)


def _field_errors(detail) -> dict[str, str]:
    if isinstance(detail, dict):
        return {field: _first_message(messages) for field, messages in detail.items()}
    # A ValidationError raised with a plain message/list is not tied to a field.
    return {"nonFieldErrors": _first_message(detail)}


def error_body(status_code: int, message: str, path: str, field_errors: dict | None = None) -> dict:
    body = {
        "status": status_code,
        "error": HTTPStatus(status_code).phrase,  # 404 -> "Not Found"
        "message": message,
        "path": path,
    }
    if field_errors:  # only present for validation errors
        body["fieldErrors"] = field_errors
    return body


def api_exception_handler(exc, context):
    request = context["request"]

    # Let DRF do the hard part first: it converts Http404 / PermissionDenied and sets
    # headers such as WWW-Authenticate. We only replace the body.
    response = exception_handler(exc, context)

    if response is None:
        # Not an API exception -> a bug. Log the full traceback, but never leak it to clients.
        logger.exception("Unhandled error on %s %s", request.method, request.path)
        return Response(
            error_body(500, "Unexpected server error", request.path),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if isinstance(exc, ValidationError):
        response.data = error_body(response.status_code, "Validation failed", request.path, _field_errors(response.data))
    else:
        data = response.data
        message = data.get("detail", data) if isinstance(data, dict) else data
        response.data = error_body(response.status_code, _first_message(message), request.path)
    return response
