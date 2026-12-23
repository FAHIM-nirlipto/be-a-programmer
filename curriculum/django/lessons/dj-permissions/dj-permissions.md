---
id: dj-permissions
title: "API Permissions: Who May Do What"
module: dj-permissions
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-viewsets]
objectives:
  - Tell authentication (who are you?) apart from permissions (what may you do?).
  - Configure DEFAULT_PERMISSION_CLASSES and per-view permission_classes with DRF's built-in classes.
  - Write a custom BasePermission with has_permission and has_object_permission.
  - Predict when DRF answers 401 Unauthorized and when it answers 403 Forbidden.
challenges: [dj-permissions-ch-401-vs-403, dj-permissions-ch-owner-permission]
quiz:
  - type: choice
    question: Which methods does permissions.SAFE_METHODS contain?
    options: ["GET only", "GET and HEAD", "GET, HEAD and OPTIONS", "GET, HEAD, OPTIONS and POST"]
    answer: 2
    explanation: SAFE_METHODS = ("GET", "HEAD", "OPTIONS") - the methods that should never change data.
  - type: choice
    question: A ModelViewSet uses IsOwnerOrReadOnly, which only implements has_object_permission. Does it stop a user from seeing other people's objects in the list action?
    options:
      - "Yes, every object in the list is checked"
      - "No - has_object_permission runs only when get_object() is called (retrieve, update, destroy). Filter the list in get_queryset()"
      - "Yes, but only with pagination enabled"
      - "No, object permissions are never called by ViewSets"
    answer: 1
    explanation: Object permissions are checked in get_object(). For list views, limit visibility by filtering the queryset.
  - type: output
    question: This mimics how DRF combines permission classes. What does it print?
    code: |
      def is_authenticated(user, method):
          return user is not None
      def is_admin(user, method):
          return user == "admin"
      classes = [is_authenticated, is_admin]
      for user in [None, "rina", "admin"]:
          print(all(check(user, "GET") for check in classes), end=" ")
    answer: "False False True"
    explanation: Every class in permission_classes must allow the request (logical AND). Only "admin" passes both.
  - type: choice
    question: The API uses JWTAuthentication. A request without an Authorization header calls an endpoint protected by IsAuthenticated. What does the client get?
    options: ["200 OK", "401 Unauthorized with a WWW-Authenticate header", "403 Forbidden", "404 Not Found"]
    answer: 1
    explanation: The first authentication class (JWT) provides a WWW-Authenticate header, so DRF answers 401 telling the client to authenticate.
  - type: output
    question: This models the decision for a "read for all, write for the owner" endpoint behind JWT authentication. What does it print?
    code: |
      SAFE = ("GET", "HEAD", "OPTIONS")

      def status_for(user, method, owner):
          if method in SAFE:
              return 200
          if user is None:
              return 401
          return 204 if user == owner else 403

      print(status_for(None, "GET", "rina"), status_for(None, "DELETE", "rina"),
            status_for("karim", "DELETE", "rina"), status_for("rina", "DELETE", "rina"))
    answer: "200 401 403 204"
    explanation: Reading is open to everyone (200). An anonymous write is 401 - "tell me who you are". Karim is known but is not the owner, so 403. Rina owns the object and her DELETE succeeds with 204.
  - type: choice
    question: "settings.py has DEFAULT_PERMISSION_CLASSES = [IsAuthenticated]. A ViewSet sets permission_classes = [IsOrganizerOrReadOnly], a class that only implements has_object_permission. Can an anonymous client POST a new object?"
    options:
      - "No - the default IsAuthenticated is still checked first"
      - "Yes - the view's list replaces the default, and BasePermission.has_permission returns True"
      - "No - has_object_permission blocks the create"
      - "Only if DEBUG is True"
    answer: 1
    explanation: permission_classes on a view replaces the project default instead of adding to it, and an object-only class lets every request through has_permission. No object exists during create, so has_object_permission never runs. Add IsAuthenticatedOrReadOnly to the list.
exercise:
  prompt: >
    The function below decides the status code for Campus Events requests: safe methods are open to everyone;
    writes need a logged-in user (`401` for anonymous), and only organisers or admins may write (`403` for
    students). The safe-method tuple is incomplete, so OPTIONS and HEAD are blocked. Fix it.
  language: python
  starter: |
    SAFE_METHODS = ("GET",)

    def status_for(role, method):
        if method in SAFE_METHODS:
            return 200
        if role == "anonymous":
            return 401
        if role in ("organizer", "admin"):
            return 200
        return 403

    requests = [("anonymous", "GET"), ("anonymous", "POST"), ("student", "POST"),
                ("organizer", "POST"), ("student", "OPTIONS"), ("anonymous", "HEAD")]
    for role, method in requests:
        print(role, method, status_for(role, method))
  expectedOutput: |
    anonymous GET 200
    anonymous POST 401
    student POST 403
    organizer POST 200
    student OPTIONS 200
    anonymous HEAD 200
  hint: DRF's SAFE_METHODS has three verbs, none of which modify data.
  solution: |
    SAFE_METHODS = ("GET", "HEAD", "OPTIONS")

    def status_for(role, method):
        if method in SAFE_METHODS:
            return 200
        if role == "anonymous":
            return 401
        if role in ("organizer", "admin"):
            return 200
        return 403

    requests = [("anonymous", "GET"), ("anonymous", "POST"), ("student", "POST"),
                ("organizer", "POST"), ("student", "OPTIONS"), ("anonymous", "HEAD")]
    for role, method in requests:
        print(role, method, status_for(role, method))
---

## Why it matters

The Campus Events API is now easy to call - which means it is also easy to abuse. Without permissions any
visitor could delete the Career Fair, change the capacity of somebody else's workshop or read every student's
registrations. Broken access control is consistently the number one risk in the OWASP Top 10 for web applications,
and it is almost always a missing line of code, not a clever attack.

DRF gives you a small, composable permission system. Learning it well means you can answer the two questions every
endpoint must answer: *who is calling?* and *are they allowed to do this to this object?*

## The simple explanation

DRF runs three gates, in this order, before your action code:

1. **Authentication** - figure out `request.user` from a session cookie, a token or a JWT. Failing to identify
   someone is *not* an error yet; they simply become `AnonymousUser`.
2. **Permissions** - each class in `permission_classes` runs `has_permission(request, view)`. All must return
   `True`.
3. **Throttling** - rate limits (covered later with Redis).

When you call `self.get_object()` (retrieve, update, partial_update, destroy, and your detail actions), DRF also
runs `has_object_permission(request, view, obj)` for every permission class.

Built-in classes you will use daily:

| Class | Allows |
|---|---|
| `AllowAny` | everyone |
| `IsAuthenticated` | logged-in users only |
| `IsAuthenticatedOrReadOnly` | everyone may read; writes need login |
| `IsAdminUser` | users with `is_staff=True` |
| `DjangoModelPermissions` | users with the matching `add/change/delete` model permission |

**401 or 403?** If the request is not authenticated and the first authentication class can produce a
`WWW-Authenticate` header (token, JWT, basic auth), DRF answers **401 Unauthorized** - "tell me who you are". If the
user *is* authenticated but not allowed, the answer is **403 Forbidden** - "I know who you are, and no". With only
`SessionAuthentication`, which has no such header, unauthenticated requests also get 403.

## Real-world analogy

A conference venue has a **ticket check at the entrance** and **room-specific rules inside**. The ticket check is
`has_permission`: no ticket, no entry (401 - go and buy a ticket). Inside, the speakers' green room has its own
door guard who checks whether *this* badge belongs to *this* room - that is `has_object_permission`. A visitor with
a valid ticket who tries the green room is turned away with "you are known, but not allowed" (403).

## Visual explanation

```text
 request --> authenticate --> has_permission (all classes) --> action
                |                     |                           |
                |               False + anonymous -> 401          | get_object()
                |               False + logged in -> 403          v
                |                                         has_object_permission
                v                                            False -> 403 (or 401 if anonymous)
         request.user / AnonymousUser
```

## Code example

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
}
```

```python norun
# events/permissions.py
from rest_framework import permissions


class IsOrganizerOrReadOnly(permissions.BasePermission):
    """Anyone can read; only the event's organiser (or staff) can change it."""

    message = "Only the organiser of this event can change it."

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.organizer_id == request.user.id or request.user.is_staff


class IsOrganizerRole(permissions.BasePermission):
    """Only users in the 'organizers' group may create events."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.groups.filter(name="organizers").exists()
```

```python norun
# events/views.py
from rest_framework import permissions, viewsets

from .models import Event, Registration
from .permissions import IsOrganizerOrReadOnly, IsOrganizerRole
from .serializers import EventSerializer, RegistrationSerializer


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.select_related("venue", "organizer")
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOrganizerRole, IsOrganizerOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)


class RegistrationViewSet(viewsets.ModelViewSet):
    serializer_class = RegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # list visibility is a queryset concern, not an object-permission concern
        return Registration.objects.filter(student=self.request.user)
```

## Step-by-step walkthrough

1. `DEFAULT_PERMISSION_CLASSES` applies to every view that does not set `permission_classes`. Choose a safe
   default; `AllowAny` as a default is how private data leaks.
2. `permission_classes` on a view **replaces** the default list, it does not add to it.
3. All classes are combined with AND. DRF 3.9+ also lets you write `IsAdminUser | IsOrganizerRole` (OR) and
   `~` (NOT) for composition.
4. `IsOrganizerRole.has_permission` runs on every action, including `create`, where no object exists yet.
5. `IsOrganizerOrReadOnly.has_object_permission` runs only inside `get_object()`. Comparing `organizer_id` avoids
   an extra query to load the organiser.
6. `message` customises the `detail` text of the 403 body.
7. `RegistrationViewSet.get_queryset` filters by the current user, so a student cannot list, and also cannot
   retrieve, other students' registrations - `get_object()` searches inside this queryset and returns 404.

## Another worked example

Students can now leave **feedback** on an event. The rules differ per action: everybody may read feedback, any
logged-in user may post it, and only the author or a staff member may edit or delete it. One fixed
`permission_classes` list cannot express that, so the ViewSet chooses its permissions per action and combines two
classes with OR.

```python norun
# feedback/views.py
from rest_framework import permissions, viewsets

from .models import Feedback
from .serializers import FeedbackSerializer


class IsAuthor(permissions.BasePermission):
    """Object-level rule: the feedback belongs to the current user."""

    def has_object_permission(self, request, view, obj):
        return obj.author_id == request.user.id


class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.select_related("author", "event")
    serializer_class = FeedbackSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            classes = [permissions.AllowAny]
        elif self.action == "create":
            classes = [permissions.IsAuthenticated]
        else:                                   # update, partial_update, destroy
            classes = [permissions.IsAuthenticated, IsAuthor | permissions.IsAdminUser]
        return [permission() for permission in classes]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
```

What is new here:

* `get_permissions()` replaces the class attribute `permission_classes`. DRF calls it for every request, and
  `self.action` tells you which action is about to run, so each action gets its own list. It must return
  **instances**, which is why the last line calls `permission()`.
* `IsAuthor | permissions.IsAdminUser` is an OR: the request passes when **either** class allows it. The items of
  the list are still combined with AND, so the rule reads "logged in AND (author OR staff)".
* `IsAuthor` has no role check and no `SAFE_METHODS` test, because it is only used for the write actions. Small
  single-purpose classes are easier to combine than one class full of `if` statements.
* `perform_create` takes the author from `request.user`, never from the request body - otherwise a client could
  post feedback in somebody else's name and the ownership check would be worthless.
* With JWT authentication the results are: anonymous `GET /api/feedback/` -> `200`; anonymous `POST` -> `401`;
  a logged-in student `POST` -> `201`; another student `DELETE /api/feedback/5/` -> `403`; the author or a staff
  member `DELETE /api/feedback/5/` -> `204`.

## Common mistakes

* **Only implementing `has_object_permission` and expecting it to filter lists.** It does not - filter in
  `get_queryset()`.
* **Forgetting that `has_permission` defaults to `True`** in `BasePermission`, so an object-only class does not
  block anonymous creates. Pair it with `IsAuthenticatedOrReadOnly`.
* **Overriding `get_object()` or fetching with `Model.objects.get()`** in a custom action and skipping
  `check_object_permissions(request, obj)`.
* **Expecting 401 with session-only auth.** You will see 403 because `SessionAuthentication` has no
  `WWW-Authenticate` header. Tests that assert 401 must use token/JWT auth.
* **Hiding permissions in the frontend only.** A button that is not shown is not a security control; the API must
  refuse the request.

## Try it yourself

Three short drills. Predict the answer first, then check it against the rules of this lesson (or against your
own Campus Events project).

1. **401 or 403?** Use the `settings.py` from the code example (only `SessionAuthentication`). An anonymous client
   sends `POST /api/events/`. Which status code comes back? *Expected:* `403` - session authentication cannot
   send a `WWW-Authenticate` header, so DRF cannot answer 401.
2. **Staff or read-only.** Write a permission class `IsStaffOrReadOnly`: safe methods are open to everyone, every
   other method needs `request.user.is_staff`. *Expected:* anonymous `GET` -> `200`, logged-in student `PATCH` ->
   `403`, staff `PATCH` -> `200`.
3. **Hide instead of forbid.** Change `RegistrationViewSet.get_queryset()` so staff see every registration and a
   student sees only their own. Student A then requests `GET /api/registrations/<id of B's registration>/`.
   *Expected:* `404`, not `403` - the object is outside A's queryset, so `get_object()` never finds it.

If a prediction is wrong, walk through the three gates in order - authentication, `has_permission`,
`has_object_permission` - and ask which gate answered.

## Mini assignment

Create a `IsRegistrationOwner` permission so a student may cancel (DELETE) only their own registration while staff
may cancel any. Write four `curl` calls - anonymous, other student, owner, staff - against
`DELETE /api/registrations/<id>/`, predict each status code first (with session auth and then with JWT auth), and
compare with reality.

## Summary

* Authentication sets `request.user`; permissions decide; throttling limits rate.
* `has_permission` runs for every request; `has_object_permission` only through `get_object()`.
* Classes in `permission_classes` are ANDed; use `|` and `~` for OR / NOT.
* 401 = not authenticated (with a `WWW-Authenticate`-capable scheme), 403 = authenticated but not allowed.
* Limit list visibility in `get_queryset()`. Next: **JWT authentication** for mobile and SPA clients.
