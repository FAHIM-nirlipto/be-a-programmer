---
id: drf-cheatsheet
title: Django REST Framework Cheat Sheet
category: cheatsheet
tracks: [django]
languages: [python, bash]
summary: Serializers, viewsets, routers, permissions, Simple JWT, filtering, pagination, search, throttling, status codes and API tests in DRF 3.16 on Django 5.2.
---

# Django REST Framework Cheat Sheet

Versions: **Django 5.2 LTS**, **DRF 3.16**, **djangorestframework-simplejwt 5.x**, **django-filter 24+**,
Python 3.12+. Examples use the Campus Events API (`Event`, `Venue`, `Registration`).

## Install and settings

```bash
pip install "django>=5.2,<5.3" "djangorestframework>=3.16,<3.17" djangorestframework-simplejwt django-filter
```

```python
# settings.py
INSTALLED_APPS += ["rest_framework", "django_filters"]

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",   # browsable API
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_THROTTLE_CLASSES": ["rest_framework.throttling.AnonRateThrottle",
                                 "rest_framework.throttling.UserRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {"anon": "60/min", "user": "600/min"},
}
```

## Serializers

```python
from rest_framework import serializers

class EventSerializer(serializers.ModelSerializer):
    venue = VenueSerializer(read_only=True)                                   # nested output
    venue_id = serializers.PrimaryKeyRelatedField(queryset=Venue.objects.all(),
                                                  source="venue", write_only=True)
    organizer = serializers.ReadOnlyField(source="organizer.username")
    registration_count = serializers.IntegerField(read_only=True)             # from annotate()

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "ends_at", "capacity", "venue", "venue_id",
                  "organizer", "registration_count"]
        read_only_fields = ["id"]

    def validate_capacity(self, value):            # one field
        if value < 1:
            raise serializers.ValidationError("Must be at least 1.")
        return value

    def validate(self, attrs):                     # several fields; runs only if all fields are valid
        if attrs["ends_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError({"ends_at": "End must be after start."})
        return attrs
```

| Call | Meaning |
|---|---|
| `EventSerializer(obj).data` | output for one object |
| `EventSerializer(qs, many=True).data` | output for a list |
| `s = EventSerializer(data=request.data)` | input |
| `s.is_valid(raise_exception=True)` | validate; 400 with `s.errors` on failure |
| `s.save(organizer=request.user)` | `create()` or `update()` with extra trusted values |
| `EventSerializer(obj, data=..., partial=True)` | PATCH |

## Views, ViewSets and routers

```python
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOrganizerOrReadOnly]
    filterset_fields = ["venue", "is_free"]
    search_fields = ["title", "venue__name", "=category"]
    ordering_fields = ["starts_at", "capacity"]
    ordering = ["starts_at"]

    def get_queryset(self):
        return Event.objects.select_related("venue", "organizer").annotate(
            registration_count=Count("registrations"))

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def register(self, request, pk=None):
        event = self.get_object()              # 404 + object permissions
        ...
        return Response(data, status=status.HTTP_201_CREATED)
```

```python
from rest_framework.routers import DefaultRouter
router = DefaultRouter()
router.register("events", EventViewSet, basename="event")
urlpatterns = [path("api/", include(router.urls))]
```

| URL | GET | POST | PUT | PATCH | DELETE | name |
|---|---|---|---|---|---|---|
| `/api/events/` | list | create | | | | `event-list` |
| `/api/events/{pk}/` | retrieve | | update | partial_update | destroy | `event-detail` |
| `/api/events/{pk}/register/` | | register | | | | `event-register` |

Ladder: `APIView` -> generic views (`ListCreateAPIView`...) -> `ModelViewSet` / `ReadOnlyModelViewSet`.

## Permissions

```python
from rest_framework import permissions

class IsOrganizerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):     # only via get_object()
        return request.method in permissions.SAFE_METHODS or obj.organizer_id == request.user.id
```

* `SAFE_METHODS = ("GET", "HEAD", "OPTIONS")`; classes in `permission_classes` are ANDed; `|`, `&`, `~` compose.
* **401** = not authenticated (and the auth class sends `WWW-Authenticate`, e.g. JWT); **403** = authenticated but not
  allowed, or anonymous with session-only auth.
* Restrict list visibility in `get_queryset()`; object permissions are not checked for lists.

## Simple JWT

```python
from datetime import timedelta
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,          # needs "rest_framework_simplejwt.token_blacklist" + migrate
    "AUTH_HEADER_TYPES": ("Bearer",),
}

from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
urlpatterns += [
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
```

```bash
curl -X POST localhost:8000/api/token/ -H "Content-Type: application/json" -d '{"username":"rina","password":"..."}'
curl localhost:8000/api/events/ -H "Authorization: Bearer <access>"
```

## Filtering, search, ordering, pagination

| Query | Backend / setting |
|---|---|
| `?venue=2&is_free=true` | `DjangoFilterBackend` + `filterset_fields` / `filterset_class` |
| `?starts_after=2026-05-01` | `DateFilter(field_name="starts_at", lookup_expr="date__gte")` |
| `?search=main fair` | `SearchFilter`; every term must match some field; `^` startswith, `=` exact, `$` regex, `@` full-text |
| `?ordering=-starts_at` | `OrderingFilter` + `ordering_fields` whitelist |
| `?page=2&page_size=50` | `PageNumberPagination` (`page_size_query_param`, `max_page_size`) |
| `?limit=20&offset=40` | `LimitOffsetPagination` |
| `?cursor=...` | `CursorPagination` (needs a unique, stable `ordering`) |

Always `order_by(...)` paginated querysets. Out-of-range page -> `404 {"detail": "Invalid page."}`.

## Performance

* Forward FK / one-to-one: `select_related("venue")`; reverse FK / M2M: `prefetch_related("registrations")`.
* Per-row counts: `annotate(n=Count("registrations"))` instead of `obj.registrations.count()`.
* Lock it in: `with self.assertNumQueries(2): self.client.get(url)`.

## Status codes

| Code | Constant | When |
|---|---|---|
| 200 | `HTTP_200_OK` | read / update succeeded |
| 201 | `HTTP_201_CREATED` | created |
| 204 | `HTTP_204_NO_CONTENT` | deleted |
| 400 | `HTTP_400_BAD_REQUEST` | validation error (`serializer.errors`) |
| 401 | `HTTP_401_UNAUTHORIZED` | missing/invalid credentials |
| 403 | `HTTP_403_FORBIDDEN` | not allowed |
| 404 | `HTTP_404_NOT_FOUND` | missing object / invalid page |
| 405 | `HTTP_405_METHOD_NOT_ALLOWED` | verb not supported |
| 409 | `HTTP_409_CONFLICT` | duplicate (e.g. email exists) - raise yourself |
| 429 | `HTTP_429_TOO_MANY_REQUESTS` | throttled (`Retry-After` header) |

## Testing

```python
from django.urls import reverse
from rest_framework.test import APITestCase

class EventApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user("rina", password="pass12345")

    def test_create_requires_login(self):
        r = self.client.post(reverse("event-list"), {"title": "X"}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_logged_in(self):
        self.client.force_authenticate(user=self.user)
        r = self.client.get(reverse("event-list"))
        self.assertEqual(r.status_code, 200)
```

## Gotchas

* Call `is_valid()` before `save()`, `data` (on input serializers) or `validated_data`.
* `validate()` does not run when a field already failed.
* `permission_classes` on a view **replaces** the default list.
* ViewSet without `queryset` attribute -> pass `basename` to `router.register`.
* `QuerySet.update()` and `bulk_create()` send no `post_save` signals.
* `delay(x, countdown=60)` passes `countdown` to the task - use `apply_async(args=[x], countdown=60)`.
