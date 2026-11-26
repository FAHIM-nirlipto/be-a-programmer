"""Spring-style sorting: ?sort=lastName,asc  (repeat the parameter to sort by several fields).

A view opts in by declaring which JSON field names may be sorted on and which model
field each one maps to:

    sort_fields = {"lastName": "last_name", "grade": "grade"}
    default_sort = ["id"]

Whitelisting matters: passing raw user input to order_by() would let clients sort on
(and so probe) any column, including ones they should not see.
"""
from rest_framework.exceptions import ValidationError
from rest_framework.filters import BaseFilterBackend


class SortParamFilter(BaseFilterBackend):
    param = "sort"

    def filter_queryset(self, request, queryset, view):
        allowed: dict[str, str] = getattr(view, "sort_fields", None) or {}
        if not allowed:
            return queryset

        ordering = []
        for raw in request.query_params.getlist(self.param):
            field, _, direction = raw.partition(",")
            field, direction = field.strip(), (direction.strip().lower() or "asc")
            if field not in allowed:
                raise ValidationError({self.param: f"cannot sort by '{field}'. Allowed: {', '.join(allowed)}"})
            if direction not in ("asc", "desc"):
                raise ValidationError({self.param: "direction must be 'asc' or 'desc'"})
            ordering.append(("-" if direction == "desc" else "") + allowed[field])

        # Always end with a unique column so paging is stable (no row shows up on two pages).
        ordering += [f for f in getattr(view, "default_sort", ["id"]) if f not in ordering]
        return queryset.order_by(*ordering)

    def get_schema_operation_parameters(self, view):
        allowed = getattr(view, "sort_fields", None)
        if not allowed:
            return []
        return [
            {
                "name": self.param,
                "in": "query",
                "required": False,
                "description": f"Sort as field,direction e.g. lastName,asc. Fields: {', '.join(allowed)}",
                "schema": {"type": "array", "items": {"type": "string"}},
                "explode": True,
            }
        ]
