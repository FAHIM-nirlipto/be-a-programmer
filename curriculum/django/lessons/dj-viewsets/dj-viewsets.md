---
id: dj-viewsets
title: "ViewSets and Routers: A Whole API in a Few Lines"
module: dj-viewsets
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-serializers]
objectives:
  - Explain how a ViewSet groups list, create, retrieve, update and destroy into one class.
  - Choose between APIView, generic views, ModelViewSet and ReadOnlyModelViewSet.
  - Register ViewSets with DefaultRouter and predict the URLs and URL names it generates.
  - Add custom endpoints with @action and customise get_queryset / perform_create.
challenges: [dj-viewsets-ch-router-urls]
quiz:
  - type: choice
    question: Which HTTP request is routed to the partial_update action of a ModelViewSet?
    options: ["PUT /api/events/5/", "PATCH /api/events/5/", "POST /api/events/5/", "GET /api/events/?partial=1"]
    answer: 1
    explanation: PATCH on the detail URL maps to partial_update; PUT maps to update (all required fields must be sent).
  - type: choice
    question: You register router.register("events", EventViewSet, basename="event"). What is the URL name of the detail route?
    options: ["events-detail", "event-detail", "event_retrieve", "detail-event"]
    answer: 1
    explanation: Routers build names as <basename>-list and <basename>-detail, plus <basename>-<action url_name> for @action methods.
  - type: output
    question: This mimics how a router maps methods to actions. What does it print?
    code: |
      detail = {"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}
      for method in ["delete", "patch"]:
          print(detail[method], end=" ")
      print(len(detail))
    answer: "destroy partial_update 4"
    explanation: Each HTTP verb on the detail URL is looked up in the mapping, the same way a router binds a ViewSet.
  - type: choice
    question: Why override perform_create(self, serializer) instead of create()?
    options:
      - "perform_create is faster"
      - "It is the small hook for 'how to save' - e.g. serializer.save(organizer=self.request.user) - while create() keeps handling validation and the 201 response"
      - "create() is deprecated in DRF 3.16"
      - "perform_create skips validation"
    answer: 1
    explanation: The mixins split the work. Overriding the small hook keeps DRF's validation, status code and headers intact.
  - type: output
    question: This mimics how router URL names are built. What does it print?
    code: |
      basename = "venue"
      names = [f"{basename}-{suffix}" for suffix in ["list", "detail"]]
      print(" ".join(names))
    answer: "venue-list venue-detail"
    explanation: The router joins the basename and the route suffix with a hyphen. The URL prefix "venues" does not appear in the names.
  - type: choice
    question: A public API should let everyone read venues but nobody change them over HTTP. Which is the simplest correct choice?
    options:
      - "ModelViewSet, and hope clients do not send DELETE"
      - "ReadOnlyModelViewSet"
      - "A ModelViewSet without a serializer"
      - "An APIView that accepts every method"
    answer: 1
    explanation: ReadOnlyModelViewSet provides only list and retrieve, so POST, PUT, PATCH and DELETE answer 405 without extra code.
exercise:
  prompt: >
    This dispatcher mimics how a router binds a ModelViewSet. Each stdin line is `METHOD PATH`; it should print the
    action name. One mapping is wrong - PATCH on a detail URL prints `update`. Fix it so the output matches.
  language: python
  input: |
    GET /events/
    POST /events/
    GET /events/3/
    PUT /events/3/
    PATCH /events/3/
    DELETE /events/3/
  starter: |
    import sys

    LIST_ROUTE = {"GET": "list", "POST": "create"}
    DETAIL_ROUTE = {"GET": "retrieve", "PUT": "update", "PATCH": "update", "DELETE": "destroy"}

    for line in sys.stdin:
        if not line.strip():
            continue
        method, path = line.split()
        is_detail = len(path.strip("/").split("/")) == 2
        mapping = DETAIL_ROUTE if is_detail else LIST_ROUTE
        print(mapping.get(method, "405 Method Not Allowed"))
  expectedOutput: |
    list
    create
    retrieve
    update
    partial_update
    destroy
  hint: Look at the DETAIL_ROUTE dict - which verb sends only some of the fields?
  solution: |
    import sys

    LIST_ROUTE = {"GET": "list", "POST": "create"}
    DETAIL_ROUTE = {"GET": "retrieve", "PUT": "update", "PATCH": "partial_update", "DELETE": "destroy"}

    for line in sys.stdin:
        if not line.strip():
            continue
        method, path = line.split()
        is_detail = len(path.strip("/").split("/")) == 2
        mapping = DETAIL_ROUTE if is_detail else LIST_ROUTE
        print(mapping.get(method, "405 Method Not Allowed"))
---

## Why it matters

After the Serializers module the Campus Events API has two function views per resource and the same five
operations - list, create, retrieve, update, delete - for events, venues and registrations. That is fifteen
nearly identical pieces of code plus fifteen URL patterns. Every copy is a place where one resource forgets a
permission check or returns the wrong status.

**ViewSets** describe all the operations of one resource in one class, and **routers** generate the URLs for you.
Most production DRF codebases you will join are built this way, so you need to read them fluently and know what
URL each method ends up on.

## The simple explanation

DRF offers a ladder of abstraction. Climb only as high as you need:

| Level | You write | Good for |
|---|---|---|
| `APIView` | `get()`, `post()`... by hand | unusual endpoints (login, webhooks) |
| Generic views | `ListCreateAPIView` + `queryset` + `serializer_class` | one or two operations |
| `ModelViewSet` | `queryset` + `serializer_class` | full CRUD on a model |
| `ReadOnlyModelViewSet` | the same | public catalogues (list + retrieve only) |

A ViewSet uses **actions** instead of HTTP method names: `list`, `create`, `retrieve`, `update`,
`partial_update`, `destroy`. A **router** connects them to URLs:

* `GET /events/` -> `list`, `POST /events/` -> `create`
* `GET /events/{pk}/` -> `retrieve`, `PUT` -> `update`, `PATCH` -> `partial_update`, `DELETE` -> `destroy`

For anything beyond CRUD - "register me for this event", "upcoming events" - add a method decorated with
`@action`.

## Real-world analogy

A ViewSet is a **department** in a company - "Events" - with a fixed list of services (list, create, update...).
The router is the **reception desk directory** in the lobby: it prints which floor and room each service is in, so
you do not have to put up the signs yourself. `@action` is a special counter the department adds ("Registration
desk, room 3B") that the directory picks up automatically.

## Visual explanation

```text
 router.register("events", EventViewSet, basename="event")

 URL                         GET        POST      PUT     PATCH            DELETE    name
 /events/                    list       create                                        event-list
 /events/upcoming/           upcoming                                                 event-upcoming
 /events/{pk}/               retrieve             update  partial_update   destroy    event-detail
 /events/{pk}/register/                 register                                      event-register
```

## Code example

```python norun
# events/views.py
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Event, Registration
from .serializers import EventSerializer, RegistrationSerializer


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Event.objects.select_related("venue", "organizer").order_by("starts_at")

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

    @action(detail=False, methods=["get"])
    def upcoming(self, request):
        events = self.get_queryset().filter(starts_at__gte=timezone.now())[:10]
        return Response(self.get_serializer(events, many=True).data)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def register(self, request, pk=None):
        event = self.get_object()                          # 404 + object permission checks
        registration, created = Registration.objects.get_or_create(event=event, student=request.user)
        code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(RegistrationSerializer(registration).data, status=code)
```

```python norun
# config/urls.py
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from events.views import EventViewSet, VenueViewSet

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")
router.register("venues", VenueViewSet, basename="venue")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
]
```

## Step-by-step walkthrough

1. `ModelViewSet` combines five mixins (`List`, `Create`, `Retrieve`, `Update`, `Destroy`) with `GenericViewSet`.
   You get all six actions without writing them.
2. `get_queryset()` is preferred over a class attribute `queryset` when the result depends on the request (the
   current user, query params). Because there is no `queryset` attribute, `basename` must be passed to
   `register()` - otherwise the router raises an `AssertionError`.
3. `perform_create` is the hook called by `create()` after `is_valid(raise_exception=True)`. Setting the organiser
   here keeps clients from choosing it.
4. `@action(detail=False)` creates `/events/upcoming/`; `detail=True` creates `/events/{pk}/register/` and passes
   `pk` to the method.
5. `self.get_object()` looks up the object with `pk`, raises 404 if missing and runs object-level permission
   checks - never use `Event.objects.get(pk=pk)` directly inside a ViewSet.
6. `self.get_serializer(...)` builds the serializer with the request in its context, so hyperlinked fields and
   `request.user` work.
7. `DefaultRouter` adds an API root view at `/api/` listing every registered resource, and optional format suffixes
   such as `.json`. `SimpleRouter` produces the same routes without those extras.

## Another worked example

The venue catalogue is read-only, and it needs one extra endpoint, `/venues/big/`. This script builds a tiny router
that reads which actions a class really has and prints the resulting route table.

```python
class VenueViewSet:
    def list(self): ...
    def retrieve(self): ...

    def big(self): ...
    big.extra = {"detail": False, "method": "get"}

def routes(prefix, basename, viewset):
    table = []
    if hasattr(viewset, "list"):
        table.append(("GET", f"/{prefix}/", "list", f"{basename}-list"))
    for name, func in vars(viewset).items():
        extra = getattr(func, "extra", None)
        if extra:
            middle = "{pk}/" if extra["detail"] else ""
            table.append((extra["method"].upper(), f"/{prefix}/{middle}{name}/", name, f"{basename}-{name}"))
    if hasattr(viewset, "retrieve"):
        table.append(("GET", "/%s/{pk}/" % prefix, "retrieve", f"{basename}-detail"))
    return table

for method, url, action, name in routes("venues", "venue", VenueViewSet):
    print(f"{method:<4} {url:<14} {action:<9} {name}")
```

What is new here:

* A router creates routes only for the actions the class has, so a missing `destroy` means no `DELETE` route.
* A function can carry its own metadata, which is how `@action` marks a method for the router.
* Extra list routes come before the `{pk}` route. Otherwise `big` could be read as a primary key.
* The output is three rows: `GET /venues/ list venue-list`, `GET /venues/big/ big venue-big` and
  `GET /venues/{pk}/ retrieve venue-detail` (with padding between the columns).

## Common mistakes

* **Missing `basename`** when the ViewSet only has `get_queryset()`: `AssertionError: basename argument not
  specified, and could not automatically determine the name from the viewset`.
* **Using `ModelViewSet` for read-only data.** You accidentally ship `DELETE`. Use `ReadOnlyModelViewSet` or
  compose only the mixins you need.
* **Bypassing `get_object()`** in custom actions, which silently skips `has_object_permission`.
* **Wrong URL names in `reverse()`.** It is `reverse("event-detail", args=[5])`, built from the basename, not from
  the prefix.
* **Heavy logic inside actions.** Keep ViewSets thin; put business rules (capacity checks, emails) in a service
  function or model method so they are testable without HTTP.

## Try it yourself

Change the small router from the worked example.

1. Add a `def create(self): ...` method and make `routes` add a `POST` row for the list URL.
   *Expected:* a new row `POST /venues/ create venue-list`.
2. Add an extra action `schedule` with `{"detail": True, "method": "get"}`.
   *Expected:* a row with the URL `/venues/{pk}/schedule/` and the name `venue-schedule`.
3. Call `routes("halls", "venue", VenueViewSet)`.
   *Expected:* every URL starts with `/halls/`, but every name still starts with `venue-`.

The third drill shows why `reverse()` uses the basename and not the prefix.

## Mini assignment

Convert the Campus Events function views into `EventViewSet`, `VenueViewSet` (read-only for everyone) and a
`RegistrationViewSet` that only lists the current user's registrations (`get_queryset` filtering on
`request.user`). Register all three with a `DefaultRouter`, open `/api/` in the browser and write down every URL and
URL name it generates. Then add `@action(detail=True, methods=["post"]) cancel` to registrations.

## Summary

* A ViewSet groups the actions of one resource; a router turns them into URLs and names like `event-list` and
  `event-detail`.
* `ModelViewSet` = full CRUD; `ReadOnlyModelViewSet` = list + retrieve; `APIView` for one-off endpoints.
* Customise with `get_queryset`, `get_serializer_class`, `perform_create/update/destroy`.
* `@action(detail=True|False)` adds custom endpoints; use `get_object()` inside them.
* Next: **permissions** decide who may call each action.
