"""Zero-based paging that matches the API contract (and Spring Boot's Page JSON).

    GET /api/students?page=0&size=20
    -> {"content": [...], "page": 0, "size": 20, "totalElements": 57, "totalPages": 3}

DRF ships PageNumberPagination, but it is 1-based and returns {count,next,previous,results}.
Writing our own is a nice lesson in how small a pagination class really is.
"""
import math

from rest_framework.exceptions import ValidationError
from rest_framework.pagination import BasePagination
from rest_framework.response import Response


class PageSizePagination(BasePagination):
    page_query_param = "page"
    size_query_param = "size"
    default_size = 20
    max_size = 100

    def _read_int(self, request, name: str, default: int, minimum: int) -> int:
        raw = request.query_params.get(name)
        if raw in (None, ""):
            return default
        try:
            value = int(raw)
        except ValueError:
            value = minimum - 1  # force the error below
        if value < minimum:
            raise ValidationError({name: f"must be a whole number >= {minimum}"})
        return value

    def paginate_queryset(self, queryset, request, view=None):
        self.page = self._read_int(request, self.page_query_param, 0, minimum=0)
        self.size = min(self._read_int(request, self.size_query_param, self.default_size, minimum=1), self.max_size)
        self.total_elements = queryset.count()  # one COUNT(*) query
        start = self.page * self.size
        # Slicing a QuerySet becomes LIMIT/OFFSET in SQL - only one page is loaded.
        return list(queryset[start : start + self.size])

    def get_paginated_response(self, data):
        return Response(
            {
                "content": data,
                "page": self.page,
                "size": self.size,
                "totalElements": self.total_elements,
                "totalPages": math.ceil(self.total_elements / self.size),
            }
        )

    # --- used by drf-spectacular to document the endpoint correctly in Swagger UI ----
    def get_paginated_response_schema(self, schema):
        return {
            "type": "object",
            "required": ["content", "page", "size", "totalElements", "totalPages"],
            "properties": {
                "content": schema,
                "page": {"type": "integer", "example": 0},
                "size": {"type": "integer", "example": 20},
                "totalElements": {"type": "integer", "example": 57},
                "totalPages": {"type": "integer", "example": 3},
            },
        }

    def get_schema_operation_parameters(self, view):
        return [
            {
                "name": self.page_query_param,
                "in": "query",
                "required": False,
                "description": "Zero-based page index",
                "schema": {"type": "integer", "default": 0, "minimum": 0},
            },
            {
                "name": self.size_query_param,
                "in": "query",
                "required": False,
                "description": f"Page size (max {self.max_size})",
                "schema": {"type": "integer", "default": self.default_size, "minimum": 1},
            },
        ]
