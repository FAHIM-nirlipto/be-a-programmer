---
id: dj-drf
title: "Django REST Framework: Your First JSON API"
module: dj-drf
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-cbv]
objectives:
  - Explain what a REST API is and why a Django site needs one for mobile and JavaScript clients.
  - Install Django REST Framework 3.16 and register it in INSTALLED_APPS.
  - Write a function-based API view with @api_view, Request and Response.
  - Return the right HTTP status codes (200, 201, 204, 400, 404) for each situation.
challenges: [dj-drf-ch-status-codes]
quiz:
  - type: choice
    question: What does DRF's Response object do that a plain JsonResponse does not?
    options:
      - "It stores the data unrendered and lets content negotiation pick JSON, the browsable HTML API or another renderer"
      - "It automatically saves the data to the database"
      - "It encrypts the response body"
      - "Nothing, it is just an alias"
    answer: 0
    explanation: Response holds Python data and is rendered later by the renderer chosen through content negotiation (JSON for clients, HTML for the browsable API).
  - type: choice
    question: A client POSTs a new event and it is saved. Which status code should the API return?
    options: ["200 OK", "201 Created", "204 No Content", "302 Found"]
    answer: 1
    explanation: 201 Created tells the client a new resource now exists. DRF exposes it as status.HTTP_201_CREATED.
  - type: output
    question: What does this print?
    code: |
      import json
      body = json.dumps({"title": "Hackathon", "seats": 120})
      data = json.loads(body)
      print(type(body).__name__, type(data).__name__, data["seats"] + 1)
    answer: "str dict 121"
    explanation: json.dumps turns a dict into a JSON string; json.loads parses the string back into a dict. This is exactly what DRF does on each side of the wire.
  - type: choice
    question: You decorate a view with @api_view(["GET"]) and a client sends DELETE. What happens?
    options:
      - "The view runs anyway"
      - "DRF returns 405 Method Not Allowed without running your code"
      - "Django raises a 500 error"
      - "DRF returns 404"
    answer: 1
    explanation: api_view lists the allowed methods. Any other method gets an automatic 405 with an Allow header.
  - type: output
    question: This is the manual validation an API view does before saving. What does it print?
    code: |
      import json
      data = json.loads('{"title": "   ", "capacity": 80}')
      errors = {}
      if not data.get("title", "").strip():
          errors["title"] = ["This field is required."]
      code = 400 if errors else 201
      print(code, len(errors))
    answer: "400 1"
    explanation: The title contains only spaces, so strip() leaves an empty string and one error is recorded. Because errors is not empty the view answers 400 Bad Request instead of 201 Created.
  - type: choice
    question: "A client calls `GET /api/events/search/?min_capacity=abc`. Which answer helps the client most?"
    options:
      - "200 OK with an empty list, because nothing matched"
      - "400 Bad Request with a body that names the bad parameter"
      - "500 Internal Server Error, because int(\"abc\") failed"
      - "404 Not Found, because the URL is wrong"
    answer: 1
    explanation: The URL exists and the server is healthy - the client sent bad input. 400 plus a message keyed by the parameter name tells the client exactly what to fix. An empty 200 hides the bug and a 500 blames the server.
exercise:
  prompt: >
    The tiny router below should behave like an API view. For each line on stdin (`METHOD PATH`) it prints the
    status code. Right now creating an event returns 200 and deleting returns 200. Fix it so POST /events returns
    `201`, DELETE /events/<id> of an existing event returns `204`, a missing id returns `404`, and any other method
    returns `405`.
  language: python
  input: |
    GET /events
    POST /events
    DELETE /events/1
    DELETE /events/99
    PATCH /events
  starter: |
    import sys

    events = {1: "Robotics Fair", 2: "Career Day"}

    def handle(method, path):
        parts = path.strip("/").split("/")
        if len(parts) == 1 and method == "GET":
            return 200
        if len(parts) == 1 and method == "POST":
            return 200
        if len(parts) == 2 and method == "DELETE":
            return 200
        return 200

    for line in sys.stdin:
        if line.strip():
            method, path = line.split()
            print(handle(method, path))
  expectedOutput: |
    200
    201
    204
    404
    405
  hint: Check whether int(parts[1]) is a key of events before deleting; anything not matched at the end is 405.
  solution: |
    import sys

    events = {1: "Robotics Fair", 2: "Career Day"}

    def handle(method, path):
        parts = path.strip("/").split("/")
        if len(parts) == 1 and method == "GET":
            return 200
        if len(parts) == 1 and method == "POST":
            return 201
        if len(parts) == 2 and method == "DELETE":
            event_id = int(parts[1])
            if event_id not in events:
                return 404
            del events[event_id]
            return 204
        return 405

    for line in sys.stdin:
        if line.strip():
            method, path = line.split()
            print(handle(method, path))
---

## Why it matters

Until now your Django views returned HTML pages. That is perfect for a browser, but the Campus Events team now
wants a **mobile app**, a **React dashboard** for organisers and a feed for the university's notice board. None of
those clients want HTML. They want **data**, usually JSON, and they want predictable URLs, verbs and status codes.
That contract is called a **REST API**.

You *could* build one with plain Django (`JsonResponse`, `json.loads(request.body)`, manual checks), and for one
endpoint that is fine. For thirty endpoints with validation, authentication, permissions, pagination and
documentation you would end up re-inventing a framework. **Django REST Framework (DRF)** is that framework. It is
the most widely used way to build APIs on Django, and almost every Django job description mentions it.

## The simple explanation

An API is a **menu for programs**. Each item on the menu is an *endpoint*: a URL plus an HTTP method.

| Method | URL | Meaning |
|---|---|---|
| GET | `/api/events/` | list events |
| POST | `/api/events/` | create an event |
| GET | `/api/events/7/` | read event 7 |
| PUT / PATCH | `/api/events/7/` | replace / partly update event 7 |
| DELETE | `/api/events/7/` | delete event 7 |

DRF adds four building blocks on top of Django:

* **Request** - wraps Django's `HttpRequest`. `request.data` already contains the parsed JSON body (or form data),
  and `request.query_params` is the clean name for `request.GET`.
* **Response** - takes ordinary Python data (dicts, lists) and renders it as JSON, or as the friendly
  **browsable API** HTML page when you open the URL in a browser.
* **API views** - `@api_view` for functions and `APIView` for classes. They handle method checks, authentication,
  permissions, throttling and turn exceptions into proper error responses.
* **Serializers** (next module) - convert model instances to JSON and validate incoming JSON.

Install it next to Django 5.2 LTS:

```bash
pip install "django>=5.2,<5.3" "djangorestframework>=3.16,<3.17"
```

## Real-world analogy

Think of a restaurant. The kitchen (your models and database) is the same whether the customer sits inside or
orders a delivery. Server-rendered Django is the **waiter** who plates the food nicely for guests in the room.
An API is the **delivery counter**: it hands over the same food in a standard box with a printed label (status
code, JSON body) so any courier - a phone app, a React page, another company's server - can carry it away. DRF is
the counter's equipment: boxes, label printer and a clerk who refuses orders that are not on the menu.

## Visual explanation

```text
 Mobile app / React                Django + DRF
 ------------------   HTTP   -------------------------------------------------
 POST /api/events/  ------>  URLconf -> @api_view(["GET","POST"])
 {"title": "..."}            |  1. method allowed?        no -> 405
                             |  2. authenticated/allowed? no -> 401/403
                             |  3. request.data parsed    bad JSON -> 400
                             |  4. your code runs (validate, save)
 <------  201 Created        |  5. Response(data, status=201)
 {"id": 7, "title": "..."}   +-> renderer: JSON (or browsable HTML)
```

## Code example

First register DRF in `settings.py` and give it sensible project-wide defaults:

```python norun
# config/settings.py
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "events",
]

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
}
```

The Campus Events model (from the Models module) and two function-based API views:

```python norun
# events/views.py
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Event


def event_to_dict(event):
    return {"id": event.id, "title": event.title, "starts_at": event.starts_at.isoformat(),
            "capacity": event.capacity}


@api_view(["GET", "POST"])
def event_list(request):
    if request.method == "GET":
        events = Event.objects.order_by("starts_at")
        return Response([event_to_dict(e) for e in events])

    title = request.data.get("title", "").strip()
    if not title:
        return Response({"title": ["This field is required."]}, status=status.HTTP_400_BAD_REQUEST)
    event = Event.objects.create(title=title, starts_at=request.data["starts_at"],
                                 capacity=request.data.get("capacity", 50))
    return Response(event_to_dict(event), status=status.HTTP_201_CREATED)


@api_view(["GET", "DELETE"])
def event_detail(request, pk):
    event = get_object_or_404(Event, pk=pk)          # DRF turns Http404 into a JSON 404
    if request.method == "DELETE":
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    return Response(event_to_dict(event))
```

```python norun
# events/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("api/events/", views.event_list, name="event-list"),
    path("api/events/<int:pk>/", views.event_detail, name="event-detail"),
]
```

You can model the same "dict in, JSON out" idea with only the standard library and press **Run**:

```python
import json

incoming = '{"title": "Robotics Fair", "capacity": 80}'
data = json.loads(incoming)            # what request.data gives you
data["id"] = 1                         # pretend we saved it
print(201, json.dumps(data))           # what Response(..., status=201) sends
```

## Step-by-step walkthrough

1. `"rest_framework"` in `INSTALLED_APPS` enables DRF's templates and static files for the browsable API.
2. `REST_FRAMEWORK` is a single dict holding all DRF settings. `IsAuthenticatedOrReadOnly` lets anyone read but
   only logged-in users write - a safe default while you learn.
3. `@api_view(["GET", "POST"])` wraps the function. A `PUT` request never reaches your code; DRF answers `405`.
4. `request.data` is parsed according to the `Content-Type` header. JSON, form data and multipart all end up as a
   dict-like object, so your code does not care which one arrived.
5. `Response(list_of_dicts)` defaults to status `200`. The `status` module gives readable constants such as
   `HTTP_201_CREATED` instead of magic numbers.
6. `get_object_or_404` raises `Http404`; DRF's exception handler converts it to `{"detail": "No Event matches the
   given query."}` with status 404. In plain Django you would get an HTML page instead.
7. `DELETE` returns `204 No Content` with an empty body - the conventional "done, nothing to show" answer.
8. The hand-written `event_to_dict` and the manual `title` check are the pain points the next module removes with
   **serializers**.

## Another worked example

The first example read its input from the JSON **body**. A `GET` request has no body, so options such as "only
big events" or "at most 5 results" travel in the **query string**: `/api/events/search/?min_capacity=60&limit=1`.
This read-only view validates those parameters, answers `400` when they are wrong and wraps the list in an
envelope that also reports the total.

```python norun
# events/views.py (continued) - GET /api/events/search/?min_capacity=60&limit=1
@api_view(["GET"])
def event_search(request):
    errors = {}
    numbers = {"min_capacity": 0, "limit": 20}        # defaults when a parameter is absent
    for name in numbers:
        raw = request.query_params.get(name)
        if raw is None:
            continue
        if not raw.isdigit():
            errors[name] = ["Enter a whole number."]
        else:
            numbers[name] = int(raw)
    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    events = Event.objects.filter(capacity__gte=numbers["min_capacity"]).order_by("starts_at")
    page = events[:numbers["limit"]]
    return Response({
        "count": events.count(),
        "results": [event_to_dict(e) for e in page],
    })
```

What is new here:

* `request.query_params` holds everything after the `?`. Its values are **always strings** (`"60"`, not `60`), so
  the view checks `isdigit()` and converts with `int()` itself. A missing parameter gives `None` and keeps the
  default.
* All problems are collected in one `errors` dict before answering. `?min_capacity=abc&limit=x` returns status
  `400` with `{"min_capacity": ["Enter a whole number."], "limit": ["Enter a whole number."]}` - the client can fix
  both in one go.
* The response is a dict (an **envelope**), not a bare list. `count` is the number of matches in the database and
  `results` is only the slice that was asked for.
* With three events of capacity 80, 40 and 120, `?min_capacity=60&limit=1` returns status `200` with `"count": 2`
  and a `results` list that holds exactly one event - the earliest of the two big ones.
* The route needs no special position in `urlpatterns`: `path("api/events/search/", views.event_search)` cannot
  clash with `api/events/<int:pk>/`, because `search` is not an integer.

## Common mistakes

* **Forgetting `rest_framework` in `INSTALLED_APPS`.** The JSON still works, but the browsable API fails with
  `TemplateDoesNotExist: rest_framework/api.html`.
* **Reading `request.POST` or `json.loads(request.body)`.** In DRF use `request.data`; reading the raw body twice
  raises `RawPostDataException`.
* **Returning 200 for everything.** Clients rely on codes: 201 after create, 204 after delete, 400 for invalid input,
  404 for missing objects. A 200 with `{"error": ...}` breaks every HTTP library's error handling.
* **Returning model instances.** `Response(event)` fails because a model object is not JSON serialisable. Convert it
  first (by hand now, with a serializer soon).
* **Mixing up trailing slashes.** Django's `APPEND_SLASH` cannot redirect a POST, so `POST /api/events` (no slash)
  to a URL defined as `api/events/` raises a `RuntimeError` in DEBUG mode. Pick one style and be consistent.

## Try it yourself

Three short drills. The first two need only the Playground; the third one needs your Campus Events project.

1. **Body in, body out.** Parse the string `'{"title": "Career Day", "capacity": 40}'` with `json.loads`, add
   `"id": 2` and print the status code `201` followed by the JSON text. *Expected:*
   `201 {"title": "Career Day", "capacity": 40, "id": 2}`.
2. **Pick the status code.** Write `status_for(method, found)` that returns `200` for `GET`, `204` for `DELETE`
   and `405` for any other method - but `404` whenever `found` is `False` for `GET` or `DELETE`. Print the results
   for `("GET", True)`, `("DELETE", True)`, `("DELETE", False)` and `("PUT", True)`. *Expected:* `200`, `204`,
   `404`, `405`.
3. **A counting endpoint.** Add `GET /api/events/count/` with `@api_view(["GET"])` that returns the number of
   events, then call it with `curl -i`. *Expected:* the status line `HTTP/1.1 200 OK`, a
   `Content-Type: application/json` header and a body such as `{"count":2}`.

If a result differs, read the status line first - it tells you whether the problem is in the request (4xx) or in
your code (5xx) before you read a single line of the body.

## Mini assignment

Add a `GET /api/venues/` endpoint that returns every venue as `{"id", "name", "capacity"}` sorted by name, and a
`GET /api/venues/<id>/` endpoint that returns 404 for a missing id. Open both URLs in the browser to see the
browsable API, then call them with `curl -i` and read the status line and headers. Finally send a `DELETE` to the
list URL and confirm you receive `405` with an `Allow` header.

## Summary

* A REST API exposes resources as URLs and uses HTTP methods and status codes as its vocabulary.
* DRF 3.16 adds `Request` (`request.data`, `request.query_params`), `Response`, API views and serializers on top
  of Django 5.2.
* `@api_view([...])` restricts methods (405 otherwise) and plugs in authentication and permissions.
* Use the `status` constants: 200 read, 201 created, 204 deleted, 400 invalid, 404 missing.
* Next: **serializers**, which replace hand-written dict conversion and validation.
