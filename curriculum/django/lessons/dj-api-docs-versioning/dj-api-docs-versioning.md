---
id: dj-api-docs-versioning
title: "API Documentation and Versioning: OpenAPI without Broken Clients"
module: dj-api-docs-versioning
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [dj-search]
objectives:
  - Generate an OpenAPI schema and Swagger UI for a DRF project with drf-spectacular.
  - Correct the parts of a schema that the generator cannot guess with extend_schema and type hints.
  - Decide whether an API change is breaking, for requests and for responses.
  - Run two API versions side by side with DRF's URLPathVersioning and retire the old one politely.
challenges: [dj-api-docs-versioning-ch-breaking-changes, dj-api-docs-versioning-ch-version-404]
quiz:
  - type: choice
    question: What is the OpenAPI schema that drf-spectacular produces?
    options:
      - "A web page where developers can click through the API"
      - "A machine-readable description (YAML or JSON) of paths, parameters, request bodies and responses"
      - "A database diagram of the Django models"
      - "A list of the migrations that were applied"
    answer: 1
    explanation: The schema is a data file. Swagger UI and Redoc are web pages that read this file, and other tools use the same file to generate clients or to compare two versions.
  - type: choice
    question: Which change to an existing endpoint can break a client that is already in production?
    options:
      - "Adding a new field seats_left to the response"
      - "Adding an optional query parameter ?category="
      - "Making the request field phone required"
      - "Adding a completely new endpoint"
    answer: 2
    explanation: Old clients do not send phone, so their requests suddenly get 400. The other three only add something that old clients can ignore.
  - type: output
    question: This imitates how a view chooses the response shape. What does it print?
    code: |
      def event_to_json(event, version="v1"):
          data = {"title": event["title"], "venue": event["venue"]["name"]}
          if version == "v2":
              data["venue"] = event["venue"]
          return data

      event = {"title": "Robotics Fair", "venue": {"id": 3, "name": "Main Hall"}}
      print(event_to_json(event)["venue"])
      print(event_to_json(event, "v2")["venue"]["id"])
    answer: |
      Main Hall
      3
    explanation: Without a version the function falls back to v1, where venue is just the name. In v2 the venue is an object, so ["id"] works.
  - type: choice
    question: ALLOWED_VERSIONS is ["v1", "v2"] and URLPathVersioning is active. A client calls /api/v3/events/. What does DRF answer?
    options:
      - "200 with the newest version it knows"
      - "404 Not Found"
      - "500 Internal Server Error"
      - "301 redirect to /api/v2/events/"
    answer: 1
    explanation: URLPathVersioning raises NotFound for a version that is not allowed. AcceptHeaderVersioning would raise NotAcceptable, which is 406.
  - type: output
    question: What does this comparison of two response shapes print?
    code: |
      old = {"id": "integer", "venue": "string", "capacity": "integer"}
      new = {"id": "integer", "venue": "object", "seats_left": "integer"}
      print(sorted(set(old) - set(new)))
      print([f for f in old if f in new and old[f] != new[f]])
    answer: |
      ['capacity']
      ['venue']
    explanation: capacity disappeared and venue changed its type. Both break old clients. seats_left is new and harmless, so it is not printed.
  - type: choice
    question: A SerializerMethodField has no type hint. What is the practical problem for the API documentation?
    options:
      - "The endpoint returns 500"
      - "drf-spectacular cannot know the type, prints a warning and documents the field as a string"
      - "The field is hidden from the response"
      - "The schema file is not created at all"
    answer: 1
    explanation: The method can return anything, so the generator falls back to string. Add a return type hint such as -> int, or use extend_schema_field. In CI, --fail-on-warn turns this into a failure.
  - type: choice
    question: Your mobile app users update slowly. What is the best order for changing venue from a string to an object?
    options:
      - "Change it, then tell the client teams by e-mail"
      - "Publish the new shape in v2, keep v1 working, announce a shutdown date, watch v1 traffic, then remove v1"
      - "Return a string or an object depending on the day"
      - "Rename the endpoint and delete the old one in the same release"
    answer: 1
    explanation: A breaking change needs a period in which both shapes work. Traffic measurements tell you when it is really safe to remove the old one.
exercise:
  prompt: >
    The team wants a small helper that decides which API version a request gets. Rules: no version means the default
    `v1`; an allowed version is returned as it is; anything else gives the text `404`. Right now the function accepts
    every version. Fix `choose_version`.
  language: python
  starter: |
    ALLOWED = ["v1", "v2"]
    DEFAULT = "v1"

    def choose_version(requested):
        return requested

    for requested in [None, "v1", "v2", "v3", "V2"]:
        print(requested, "->", choose_version(requested))
  expectedOutput: |
    None -> v1
    v1 -> v1
    v2 -> v2
    v3 -> 404
    V2 -> 404
  hint: Handle None first. Then check "requested in ALLOWED" - the comparison is case-sensitive, just as it is in DRF.
  solution: |
    ALLOWED = ["v1", "v2"]
    DEFAULT = "v1"

    def choose_version(requested):
        if requested is None:
            return DEFAULT
        if requested in ALLOWED:
            return requested
        return "404"

    for requested in [None, "v1", "v2", "v3", "V2"]:
        print(requested, "->", choose_version(requested))
---

## Why it matters

The Campus Events API now has serializers, permissions, filters, pagination and search. Everything works - for the
person who wrote it. The mobile developer still asks the same questions every day: which fields come back, which
parameters exist, what does a 400 look like? If the only answer is "read the code", the API is not finished.

The second problem comes later. Somebody renames one field on Thursday, the web frontend is updated at the same
time, and on Friday the mobile app crashes for every user who has not installed the newest version. You cannot force
a phone to update. So an API needs two things: **documentation that is always true**, and a **plan for change**.

## The simple explanation

**OpenAPI** is a standard format for describing an HTTP API: paths, parameters, request bodies, responses and
types, in one YAML or JSON file called the **schema**. You could write it by hand, but it would be wrong after a
month. **drf-spectacular** reads your ViewSets and serializers and generates it. This lesson was checked with
drf-spectacular 0.30 on Django 6.1 and DRF 3.18; its documentation lists support for Django 5.2 and DRF 3.16 too.

Several tools read the same file:

* **Swagger UI** and **Redoc** show it as a web page; Swagger UI can also send test requests.
* Code generators build typed clients for TypeScript, Kotlin or Swift.
* CI can compare today's schema with yesterday's and stop a dangerous change.

**Versioning** means that two shapes of the API live side by side for some time. DRF has a class for each place
where the client can put the version:

| Class | Example request | Remark |
|---|---|---|
| `URLPathVersioning` | `/api/v2/events/` | easy to see, test and cache; the usual choice |
| `NamespaceVersioning` | `/api/v2/events/` | same for the client; the version comes from the URL namespace |
| `AcceptHeaderVersioning` | `Accept: application/json; version=v2` | clean URLs, harder to try in a browser |
| `QueryParameterVersioning` | `/api/events/?version=v2` | simple, but easy to forget |
| `HostNameVersioning` | `v2.api.example.org` | needs DNS and certificates |

You do **not** need a new version for every change. The question is: *does a client that worked yesterday still
work today?*

| Change | In a request | In a response |
|---|---|---|
| Add an optional field | safe | safe |
| Add a required field | **breaking** | safe |
| Remove or rename a field | usually **breaking** | **breaking** |
| Change a type | **breaking** | **breaking** |
| Make a required field optional | safe | **breaking** (it may now be missing) |

The two columns differ because the direction differs: the client *writes* requests and *reads* responses.

## Real-world analogy

The schema is the **menu** of a restaurant. Guests order from it without walking into the kitchen, and a menu that
lists dishes the kitchen no longer cooks is worse than no menu. Generating the schema from the code is like printing
the menu from the kitchen's own recipe list every morning.

A new version is like changing a bus route in Dhaka. If the bus simply takes another road one morning, people wait
at a stop where nothing comes. A sensible company runs both routes for a few months, puts a notice on every old stop
with the last date, counts who still waits there, and only then removes the old route.

## Visual explanation

```text
 serializers + ViewSets + extend_schema
              |
              v
   manage.py spectacular  --->  schema-v2.yml  (one file, many readers)
                                    |---> Swagger UI / Redoc      people
                                    |---> generated client code   frontend, mobile
                                    '---> diff in CI              "is this change breaking?"

 life of a version

  v1  ====== live ======|--- deprecated: still works, warns ---|  gone (404 or 410)
  v2                    |=================== live ===========================>
                        ^ announce + Deprecation header        ^ Sunset date
```

## Code example

Install the package with `pip install drf-spectacular` and add the settings:

```python norun
# config/settings.py
INSTALLED_APPS = [
    # ... Django apps, rest_framework, events ...
    "drf_spectacular",
]

REST_FRAMEWORK = {
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_VERSIONING_CLASS": "rest_framework.versioning.URLPathVersioning",
    "DEFAULT_VERSION": "v1",
    "ALLOWED_VERSIONS": ["v1", "v2"],
}

SPECTACULAR_SETTINGS = {
    "TITLE": "Campus Events API",
    "DESCRIPTION": "Events, venues and registrations for the campus.",
    "VERSION": "2.0.0",
    "SERVE_INCLUDE_SCHEMA": False,      # do not list the schema endpoint itself
}
```

```python norun
# config/urls.py
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from events.views import EventViewSet

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")

urlpatterns = [
    path("api/<str:version>/", include(router.urls)),
    path("schema/<str:version>/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/<str:version>/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
```

In v1 the venue was only a name. The mobile team needs its id, so v2 returns an object:

```python norun
# events/serializers.py
from rest_framework import serializers

from .models import Event, Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = ["id", "name"]


class EventV1Serializer(serializers.ModelSerializer):
    venue = serializers.CharField(source="venue.name", read_only=True)    # v1: just the name

    class Meta:
        model = Event
        fields = ["id", "title", "venue", "capacity", "starts_at"]


class EventV2Serializer(serializers.ModelSerializer):
    venue = VenueSerializer(read_only=True)                               # v2: an object
    seats_left = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "venue", "capacity", "seats_left", "starts_at"]

    def get_seats_left(self, event) -> int:                               # the hint feeds the schema
        return event.capacity - event.registered
```

```python norun
# events/views.py
from django.db.models import Count
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import viewsets

from .models import Event
from .serializers import EventV1Serializer, EventV2Serializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (Event.objects.select_related("venue")
                .annotate(registered=Count("registrations")).order_by("starts_at", "id"))

    def get_serializer_class(self):
        if self.request.version == "v1":
            return EventV1Serializer
        return EventV2Serializer

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        if getattr(request, "version", None) == "v1":
            response["Deprecation"] = "@1798761600"                    # 1 Jan 2027, 00:00 UTC
            response["Sunset"] = "Wed, 30 Jun 2027 23:59:59 GMT"       # v1 stops answering
        return response

    @extend_schema(
        summary="List upcoming events",
        parameters=[OpenApiParameter("search", str, description="Words in the title or venue.")],
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
```

Write one schema file per version, and let the command fail on anything it had to guess:

```bash norun
python manage.py spectacular --api-version v1 --file schema-v1.yml --validate --fail-on-warn
python manage.py spectacular --api-version v2 --file schema-v2.yml --validate --fail-on-warn
```

## Step-by-step walkthrough

1. `DEFAULT_SCHEMA_CLASS` tells DRF to use drf-spectacular's `AutoSchema`, the class that inspects each view.
2. `<str:version>` in the URL becomes `request.version`. The name must be `version`, because DRF's `VERSION_PARAM`
   setting has that default.
3. `ALLOWED_VERSIONS` is the guard: `/api/v3/events/` answers 404 with `Invalid version in URL path.`
4. `get_serializer_class` is the only place that knows about versions. The queryset, permissions and filters stay
   shared, so a bug is fixed once.
5. The test is `== "v1"`, with v2 as the normal path. When v1 is retired you delete one `if` and one serializer.
6. The `-> int` hint makes `seats_left` an `integer` in the schema. Without it the tool warns and writes `string`.
7. `extend_schema` adds what the code cannot tell: a summary and the `search` parameter. Its text is part of your
   API, so write it for a reader who has never seen the project.
8. The two headers warn clients automatically. `Deprecation` (RFC 9745) holds a Unix timestamp after `@`; `Sunset`
   (RFC 8594) holds the date after which the version may stop answering.
9. `/docs/v2/` shows Swagger UI for v2. Commit the `.yml` files, and every pull request then shows API changes as an
   ordinary diff.
10. When you build links with `reverse`, use `rest_framework.reverse.reverse(..., request=request)`: it fills in the
    current version for you.

## Another worked example

A person reviewing a schema diff can miss one line out of three hundred. This small program does what a schema
comparison tool does in CI: it compares the *response* fields of two versions and explains the danger. The two
dictionaries are a simplified form of the generated schema.

```python
v1 = {"id": ("integer", True), "venue": ("string", True),
      "capacity": ("integer", True), "starts_at": ("string", True)}
v2 = {"id": ("integer", True), "venue": ("object", True), "seats_left": ("integer", True),
      "starts_at": ("string", False)}


def compare_responses(old, new):
    findings = []
    for name, (old_type, old_required) in old.items():
        if name not in new:
            findings.append(("BREAKING", f"{name}: removed"))
            continue
        new_type, new_required = new[name]
        if new_type != old_type:
            findings.append(("BREAKING", f"{name}: {old_type} -> {new_type}"))
        if old_required and not new_required:
            findings.append(("BREAKING", f"{name}: may now be missing"))
    for name in new:
        if name not in old:
            findings.append(("safe", f"{name}: added"))
    return findings


findings = compare_responses(v1, v2)
for level, text in findings:
    print(f"{level:9}{text}")
breaking = sum(level == "BREAKING" for level, _ in findings)
print("needs a new version" if breaking else "can ship in the same version", f"({breaking} breaking)")
```

What is new here:

* Each field is a pair of type and *required*. The loop over `old` finds removals and changes; the loop over `new`
  finds additions. You need both directions.
* `starts_at` has the same type but is no longer guaranteed. A client that writes `event.starts_at.slice(0, 10)`
  crashes on the first event without a date, so this is breaking although nothing was removed.
* The program prints `BREAKING venue: string -> object`, `BREAKING capacity: removed`,
  `BREAKING starts_at: may now be missing`, `safe     seats_left: added` and finally
  `needs a new version (3 breaking)`.
* The rules are only right for responses. For request bodies some of them turn around; you will write that version
  in the challenge.

## Common mistakes

* **Writing the documentation in a separate document.** It is correct on the first day only. Generate it, and let CI
  run the command with `--fail-on-warn`.
* **Starting v2 for a harmless change.** Every live version must be tested, secured and supported. Add optional
  things to the current version.
* **Copying the whole app into `events_v2/`.** Then each bug has two homes. Vary only the serializer, or a small
  method.
* **Forgetting that meaning can break too.** If `price` changes from taka to paisa, the type is still integer and no
  tool complains, but every client shows a wrong price. Use a new field name such as `price_paisa`.
* **Removing v1 by calendar only.** Log `request.version` with the client name, and look at the numbers before the
  date arrives.
* **Publishing internal endpoints by accident.** Exclude them with `@extend_schema(exclude=True)`, and protect the
  docs page itself with `SERVE_PERMISSIONS` in `SPECTACULAR_SETTINGS` if the API is private.

## Try it yourself

Three short drills. The first is for paper, the other two for the Playground.

1. **Safe or breaking?** Judge each change: (a) the response field `title` is renamed to `name`; (b) a new optional
   filter `?category=` appears; (c) the request field `capacity` was required and is now optional; (d) the response
   field `capacity` was an integer and is now a string. *Expected:* breaking, safe, safe, breaking.
2. **Repair v2.** In the worked example, change `v2` until the last line says it can ship in the same version. Keep
   `seats_left`. *Expected:* `can ship in the same version (0 breaking)` and one line with `safe`.
3. **Notice new required response fields.** Add a rule that prints level `note` instead of `safe` when a new field
   has the type `object`, because generated clients grow a new class for it. Test with
   `v2["organizer"] = ("object", True)`. *Expected:* a line `note     organizer: added`, and the number of breaking
   changes stays 3.

If you are unsure about a case, imagine the code of an old client and ask which line of it would fail.

## Mini assignment

Add drf-spectacular to your Campus Events project. Generate the schema with `--fail-on-warn` and remove every
warning with a type hint, `serializer_class` or `extend_schema`. Then introduce v2 with the nested venue, open
`/docs/v1/` and `/docs/v2/`, and compare them. Finally write a changelog entry of about ten lines for client
developers: what changed, one JSON example before and after, what they must do, and the last day of v1.

## Summary

* An OpenAPI schema is a file that describes the API; people, code generators and CI all read it.
* drf-spectacular generates it from your code. Type hints and `extend_schema` fill the gaps.
* Clients read responses and write requests, so "breaking" means something different in each direction.
* DRF puts the version in `request.version`; keep the difference in the serializer and share the rest.
* Retire a version in steps: publish the new one, announce, send `Deprecation` and `Sunset`, measure, remove.
* Next stage: **production Django**, starting with database optimisation.
