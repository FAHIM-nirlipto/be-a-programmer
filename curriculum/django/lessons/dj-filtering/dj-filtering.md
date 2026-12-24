---
id: dj-filtering
title: "Filtering API Results with django-filter"
module: dj-filtering
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-jwt]
objectives:
  - Explain why filtering belongs on the server and how query parameters express it.
  - Install django-filter and enable DjangoFilterBackend in DRF.
  - Write filterset_fields for simple equality and a FilterSet class for ranges and custom rules.
  - Combine filtering with ordering and with a user-specific get_queryset safely.
challenges: [dj-filtering-ch-query-params]
quiz:
  - type: choice
    question: Which INSTALLED_APPS entry does django-filter need?
    options: ["django_filter", "django_filters", "rest_framework.filters", "filters"]
    answer: 1
    explanation: The package is installed as django-filter but the app label is django_filters (plural).
  - type: choice
    question: A client sends ?venue=abc to a FilterSet with a NumberFilter on venue. What does DRF return?
    options:
      - "200 with every event"
      - "400 Bad Request with an error for venue"
      - "500 Internal Server Error"
      - "404 Not Found"
    answer: 1
    explanation: DjangoFilterBackend validates the filter form; invalid input raises a ValidationError, which becomes a 400 with field errors.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import parse_qs
      params = parse_qs("venue=2&venue=5&is_free=&ordering=-starts_at")
      print(params["venue"], "is_free" in params, params["ordering"][0])
    answer: "['2', '5'] False -starts_at"
    explanation: parse_qs collects repeated keys into lists and drops blank values unless keep_blank_values=True - just as django-filter ignores empty filter values.
  - type: choice
    question: Where should "a student only sees their own registrations" be enforced?
    options:
      - "In a filter the client can choose to send, ?student=me"
      - "In get_queryset(), so filters only ever narrow an already-safe queryset"
      - "In the React frontend"
      - "In the serializer's to_representation"
    answer: 1
    explanation: Filters are optional client input. Security rules belong in get_queryset; filter backends then narrow that queryset further.
  - type: output
    question: What does this print?
    code: |
      requested = "-capacity,password"
      allowed = {"starts_at", "capacity"}
      print([f for f in requested.split(",") if f.lstrip("-") in allowed])
    answer: "['-capacity']"
    explanation: An ordering whitelist removes unknown fields. The leading minus is ignored when checking the name, so -capacity is allowed and password is dropped.
  - type: choice
    question: An API uses filterset_fields = ["is_free"]. A student then adds ?is_free=true to a list of their own registrations built by get_queryset(). Which rows come back?
    options:
      - "Free registrations of every student"
      - "Only that student's registrations that are also free, because the filter narrows the safe queryset"
      - "All registrations, because filters replace get_queryset"
      - "Nothing, because filters and get_queryset cannot be combined"
    answer: 1
    explanation: get_queryset() runs first and the filter backend narrows its result, so a filter can never widen what a user may see.
exercise:
  prompt: >
    This function applies query-string filters to a list of events. It supports `venue` and `starts_after`, but
    ignores `min_capacity`. Add that filter (capacity greater than or equal to the value) so the output matches.
  language: python
  starter: |
    from urllib.parse import parse_qs

    EVENTS = [
        (1, "Robotics Fair", 2, "2026-05-03", 120),
        (2, "Career Day", 1, "2026-04-20", 300),
        (3, "Poetry Night", 2, "2026-06-01", 40),
        (4, "Hackathon", 3, "2026-05-10", 200),
    ]

    def filter_events(query):
        params = {k: v[0] for k, v in parse_qs(query).items()}
        result = EVENTS
        if "venue" in params:
            result = [e for e in result if e[2] == int(params["venue"])]
        if "starts_after" in params:
            result = [e for e in result if e[3] >= params["starts_after"]]
        return [e[0] for e in result]

    for query in ["venue=2&min_capacity=50", "starts_after=2026-05-01&min_capacity=100", ""]:
        print(query or "(none)", "->", filter_events(query))
  expectedOutput: |
    venue=2&min_capacity=50 -> [1]
    starts_after=2026-05-01&min_capacity=100 -> [1, 4]
    (none) -> [1, 2, 3, 4]
  hint: Follow the same pattern as venue - convert the value with int() and keep events whose capacity (index 4) is >= it.
  solution: |
    from urllib.parse import parse_qs

    EVENTS = [
        (1, "Robotics Fair", 2, "2026-05-03", 120),
        (2, "Career Day", 1, "2026-04-20", 300),
        (3, "Poetry Night", 2, "2026-06-01", 40),
        (4, "Hackathon", 3, "2026-05-10", 200),
    ]

    def filter_events(query):
        params = {k: v[0] for k, v in parse_qs(query).items()}
        result = EVENTS
        if "venue" in params:
            result = [e for e in result if e[2] == int(params["venue"])]
        if "starts_after" in params:
            result = [e for e in result if e[3] >= params["starts_after"]]
        if "min_capacity" in params:
            result = [e for e in result if e[4] >= int(params["min_capacity"])]
        return [e[0] for e in result]

    for query in ["venue=2&min_capacity=50", "starts_after=2026-05-01&min_capacity=100", ""]:
        print(query or "(none)", "->", filter_events(query))
---

## Why it matters

The Campus Events database will soon hold thousands of events. The mobile app's home screen wants "events at the
Main Hall next week", the organiser dashboard wants "my events that are free", and the notice board wants
"everything starting today". If the API only offers `GET /api/events/`, every client downloads everything and
filters in JavaScript - slow on a phone, expensive for the server and impossible once you add pagination, because
the client only ever sees one page.

Filtering on the server with query parameters - `/api/events/?venue=2&is_free=true` - is the standard answer.
**django-filter** is the de-facto library for it in DRF projects: declarative, validated and documented in the
browsable API.

## The simple explanation

A **filter** is a rule that narrows a queryset based on a query parameter. You declare *which* parameters exist,
and django-filter turns them into ORM lookups:

| Query parameter | ORM lookup it becomes |
|---|---|
| `?venue=2` | `.filter(venue=2)` |
| `?is_free=true` | `.filter(is_free=True)` |
| `?starts_after=2026-05-01` | `.filter(starts_at__gte=...)` |
| `?min_capacity=100` | `.filter(capacity__gte=100)` |

Three things make this better than writing `request.query_params.get(...)` by hand:

* **Validation** - `?venue=abc` returns a clean 400 instead of crashing with a `ValueError`.
* **Ignoring empty values** - `?venue=` simply means "no venue filter".
* **Documentation** - the browsable API shows a *Filters* button with a form.

Install it and enable the backend:

```bash
pip install "django-filter>=24.3"
```

## Real-world analogy

Filtering is the **search form on a train-booking site**: from, to, date, class. You do not download the
timetable of every train in the country and scan it yourself; you tell the booking office your criteria and it
sends back only matching trains. If you type "31 February" in the date box, the form refuses it politely instead of
the office crashing. And the office never shows you trains you are not allowed to book, whatever you type - that rule
lives behind the counter (`get_queryset`), not in the form.

## Visual explanation

```text
 GET /api/events/?venue=2&min_capacity=100&ordering=starts_at

 get_queryset()            -> Event.objects.filter(is_published=True)       security first
     |
 DjangoFilterBackend       -> .filter(venue=2, capacity__gte=100)          client's criteria
     |
 OrderingFilter            -> .order_by("starts_at")
     |
 pagination -> serializer -> JSON
```

## Code example

```python norun
# config/settings.py
INSTALLED_APPS += ["django_filters"]

REST_FRAMEWORK = {
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.OrderingFilter",
    ],
}
```

The quick way for simple equality filters:

```python norun
# events/views.py
from rest_framework import viewsets
from .models import Event
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.filter(is_published=True).select_related("venue")
    serializer_class = EventSerializer
    filterset_fields = ["venue", "is_free", "category"]
    ordering_fields = ["starts_at", "capacity"]
    ordering = ["starts_at"]
```

A `FilterSet` class for ranges and custom rules:

```python norun
# events/filters.py
import django_filters
from django.utils import timezone

from .models import Event


class EventFilter(django_filters.FilterSet):
    starts_after = django_filters.DateFilter(field_name="starts_at", lookup_expr="date__gte")
    starts_before = django_filters.DateFilter(field_name="starts_at", lookup_expr="date__lte")
    min_capacity = django_filters.NumberFilter(field_name="capacity", lookup_expr="gte")
    venue_name = django_filters.CharFilter(field_name="venue__name", lookup_expr="icontains")
    upcoming = django_filters.BooleanFilter(method="filter_upcoming")

    class Meta:
        model = Event
        fields = ["venue", "is_free", "category"]

    def filter_upcoming(self, queryset, name, value):
        now = timezone.now()
        return queryset.filter(starts_at__gte=now) if value else queryset.filter(starts_at__lt=now)
```

```python norun
# events/views.py (replace filterset_fields)
from .filters import EventFilter

class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.filter(is_published=True).select_related("venue")
    serializer_class = EventSerializer
    filterset_class = EventFilter
    ordering_fields = ["starts_at", "capacity"]
    ordering = ["starts_at"]
```

## Step-by-step walkthrough

1. `DEFAULT_FILTER_BACKENDS` applies to every generic view and ViewSet. A view can override it with its own
   `filter_backends` list.
2. `filterset_fields` generates exact-match filters for each field. Foreign keys accept the related id
   (`?venue=2`).
3. `DateFilter(field_name="starts_at", lookup_expr="date__gte")` maps the friendly parameter `starts_after` to the
   lookup `starts_at__date__gte`. Parameter names are your public API - choose readable ones.
4. `CharFilter(..., lookup_expr="icontains")` follows the relation with `venue__name`; add `select_related("venue")`
   so serializing does not cost extra queries.
5. `method="filter_upcoming"` calls your method with the cleaned value (`True`/`False`) when the parameter is
   present.
6. `OrderingFilter` reads `?ordering=-capacity`. Always set `ordering_fields`; otherwise clients may order by any
   serializer field, including ones you did not intend.
7. Filters only ever **narrow** what `queryset`/`get_queryset()` returns, which is why visibility rules belong
   there.

## Another worked example

The notice board offers a single search box and a sort menu at the same time. This script combines free-text search
(as DRF's `SearchFilter` does) with a whitelisted `ordering` parameter.

```python
from urllib.parse import parse_qs

EVENTS = [
    {"title": "Robotics Fair", "venue": "Main Hall", "capacity": 120},
    {"title": "Career Day", "venue": "Auditorium", "capacity": 300},
    {"title": "Robot Race", "venue": "Lab 2", "capacity": 40},
]
ALLOWED_ORDERING = {"title", "capacity"}

def list_events(query):
    params = {k: v[0] for k, v in parse_qs(query).items()}
    rows = EVENTS
    for term in params.get("search", "").lower().split():
        rows = [e for e in rows if term in e["title"].lower() or term in e["venue"].lower()]
    order = params.get("ordering", "title")
    if order.lstrip("-") not in ALLOWED_ORDERING:
        order = "title"
    rows = sorted(rows, key=lambda e: e[order.lstrip("-")], reverse=order.startswith("-"))
    return [e["title"] for e in rows]

for query in ["search=robot&ordering=-capacity", "ordering=venue", "search=hall+fair"]:
    print(query, "->", list_events(query))
```

What is new here:

* Several search words are combined with AND, and each word may match any of the search fields.
* A field outside the whitelist is ignored and the default order is used, so nobody can sort by hidden data.
* `+` in a query string means a space, and `parse_qs` decodes it.
* The output is `search=robot&ordering=-capacity -> ['Robotics Fair', 'Robot Race']`, then
  `ordering=venue -> ['Career Day', 'Robot Race', 'Robotics Fair']`, then
  `search=hall+fair -> ['Robotics Fair']`.

## Going further

**Several lookups for one field without a class.** `filterset_fields` also accepts a dictionary, which is often
enough before you need a full `FilterSet`:

```python norun
filterset_fields = {
    "capacity": ["gte", "lte"],        # ?capacity__gte=100&capacity__lte=300
    "category": ["exact", "in"],       # ?category__in=tech,arts
    "is_free": ["exact"],
}
```

The generated parameter names contain the double underscore (`capacity__gte`). That is fine for internal tools, but
for a public API the friendlier names you choose in a `FilterSet` (`min_capacity`) are easier to document and can be
kept stable even if you rename the model field later.

**"Any of these" values.** A mobile filter screen often lets the user tick several venues. Combine `BaseInFilter`
with a typed filter so every comma-separated value is validated:

```python norun
class NumberInFilter(django_filters.BaseInFilter, django_filters.NumberFilter):
    pass


class EventFilter(django_filters.FilterSet):
    venues = NumberInFilter(field_name="venue", lookup_expr="in")   # ?venues=2,5
```

**Filtering versus searching.** django-filter is for *structured* criteria with exact meanings (venue, date range,
free or paid). DRF's own `SearchFilter` (`search_fields = ["title", "venue__name"]`, `?search=robot`) is for a
single free-text box. Many endpoints use both: the search box narrows by text and the filter panel narrows by facts.

**Testing filters.** A filter is part of your public contract, so give it tests: create three events, call
`/api/events/?min_capacity=100` with `APIClient`, and assert on the returned ids - including one test that an
invalid value returns 400. These tests catch the day someone renames a parameter and silently breaks the app.

## Common mistakes

* **Writing `"django_filter"`** in `INSTALLED_APPS` - the app is `django_filters`.
* **Using `filterset_fields` with a custom `get_queryset` and no `queryset` attribute** is fine, but forgetting the
  router `basename` is not (see ViewSets).
* **Treating a filter as authorisation.** `?organizer=me` is a convenience; the server must still restrict data.
* **Hand-parsing values** with `int(request.query_params["venue"])` - one bad value crashes the view with a 500.
* **Filtering on unindexed columns** in large tables. Add `db_index=True` or a `Meta.indexes` entry for fields that
  are filtered on every request (more in Database Optimization).
* **Forgetting a default ordering**, which makes paginated results unstable (next module).
* **Setting `filter_backends = [SearchFilter]` on one view** and wondering why `?venue=2` stopped working. A view's
  `filter_backends` *replaces* the default list; it does not add to it, so list every backend the view needs.
* **Duplicate rows when filtering across a many-to-many** (for example `?tag=ai` on events with several tags).
  Pass `distinct=True` to that filter, or call `.distinct()` in the filter method.
* **Expecting `?is_free=yes` to work.** The DRF flavour of `BooleanFilter` understands `true` and `false`; spellings
  such as `yes` are treated as "no filter", so the client silently gets every event. Document the accepted values for your frontend team.

## Try it yourself

Use the `list_events` function from the worked example.

1. Call `list_events("search=lab")`.
   *Expected:* `['Robot Race']`.
2. Call `list_events("ordering=capacity")`.
   *Expected:* `['Robot Race', 'Robotics Fair', 'Career Day']`.
3. Add a `min_capacity` parameter that returns an error message `"min_capacity: Enter a number."` for bad input,
   then call `list_events("min_capacity=lots")`.
   *Expected:* the message instead of a crash with `ValueError`.

Keep every filter a small step that only narrows the previous result.

## Mini assignment

Add an `EventFilter` with `starts_after`, `starts_before`, `min_capacity`, `venue_name` and `is_free`. Write down five
URLs that a mobile developer might use and the result count you expect for your sample data, then call each one.
Finally send `?min_capacity=lots` and `?starts_after=2026-02-30` and read the 400 responses.

## Summary

* Filters turn query parameters into validated ORM lookups; empty values are ignored.
* `filterset_fields` for equality, a `FilterSet` with `lookup_expr` and `method` for everything else.
* `OrderingFilter` with an explicit `ordering_fields` whitelist and a default `ordering`.
* Security rules live in `get_queryset()`; filters only narrow that result.
* Next: **pagination**, so even filtered results arrive in manageable pages.
