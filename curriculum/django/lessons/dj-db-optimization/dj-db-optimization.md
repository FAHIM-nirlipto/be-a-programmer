---
id: dj-db-optimization
title: "Database Optimization: N+1 Queries, select_related and prefetch_related"
module: dj-db-optimization
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [dj-search]
objectives:
  - Recognise the N+1 query problem in DRF serializers and count the queries an endpoint runs.
  - Fix it with select_related (forward FK/one-to-one) and prefetch_related (reverse FK/many-to-many).
  - Replace per-row counts with annotate(Count(...)) and fetch less with only(), values() and exists().
  - Measure queries with assertNumQueries and django-debug-toolbar, and add indexes for hot filters.
challenges: [dj-db-optimization-ch-n-plus-one, dj-db-optimization-ch-count-queries]
quiz:
  - type: choice
    question: "Event has venue = ForeignKey(Venue) and Registration has event = ForeignKey(Event, related_name='registrations'). Which call fits each relation?"
    options:
      - "prefetch_related('venue') and select_related('registrations')"
      - "select_related('venue') and prefetch_related('registrations')"
      - "select_related for both"
      - "prefetch_related for both is impossible"
    answer: 1
    explanation: select_related follows single-valued relations with a SQL JOIN. Reverse foreign keys and many-to-many are many-valued and need prefetch_related (one extra query, joined in Python).
  - type: output
    question: A list endpoint serializes 50 events. Each event shows its venue name (no select_related) and its registration count via obj.registrations.count(). How many queries run (ignore pagination's COUNT)?
    code: |
      events = 50
      list_query = 1
      venue_queries = events
      count_queries = events
      print(list_query + venue_queries + count_queries)
    answer: "101"
    explanation: One query for the list, then one per event for the venue and one per event for the count - the classic N+1 pattern twice over.
  - type: choice
    question: You wrote Event.objects.prefetch_related("registrations") but the serializer still calls obj.registrations.count() ... does it hit the database?
    options:
      - "Yes, always"
      - "No - count() on a prefetched relation uses the cached list. But filter() on it would query again"
      - "Only on PostgreSQL"
      - "Only if DEBUG=True"
    answer: 1
    explanation: Methods like all() and count() use the prefetch cache; calling .filter() or .order_by() on the related manager creates a new query and ignores the cache.
  - type: choice
    question: Which is the cheapest way to answer "does this student have any registration for this event?"
    options:
      - "len(Registration.objects.filter(...)) > 0"
      - "Registration.objects.filter(...).count() > 0"
      - "Registration.objects.filter(...).exists()"
      - "list(Registration.objects.all())"
    answer: 2
    explanation: exists() generates SELECT 1 ... LIMIT 1 and stops at the first match instead of loading or counting rows.
exercise:
  prompt: >
    The fake database below counts queries. The loop fetches each event's venue separately, so 5 events cost 6
    queries. Use the batch method `venues_in(ids)` once (like prefetch_related) so the same lines print and the
    total is `queries: 2`.
  language: python
  starter: |
    class FakeDB:
        def __init__(self):
            self.queries = 0
            self.events = [(1, "Robotics Fair", 10), (2, "Career Day", 11), (3, "Poetry Night", 10),
                           (4, "Hackathon", 12), (5, "Chess Open", 11)]
            self.venues = {10: "Main Hall", 11: "Sports Arena", 12: "Library Hall"}

        def all_events(self):
            self.queries += 1
            return list(self.events)

        def venue(self, venue_id):
            self.queries += 1
            return self.venues[venue_id]

        def venues_in(self, ids):
            self.queries += 1
            return {i: self.venues[i] for i in ids}

    db = FakeDB()
    events = db.all_events()
    for event_id, title, venue_id in events:
        print(title, "@", db.venue(venue_id))
    print("queries:", db.queries)
  expectedOutput: |
    Robotics Fair @ Main Hall
    Career Day @ Sports Arena
    Poetry Night @ Main Hall
    Hackathon @ Library Hall
    Chess Open @ Sports Arena
    queries: 2
  hint: Collect the distinct venue ids from events first, call db.venues_in(...) once, then look names up in the returned dict inside the loop.
  solution: |
    class FakeDB:
        def __init__(self):
            self.queries = 0
            self.events = [(1, "Robotics Fair", 10), (2, "Career Day", 11), (3, "Poetry Night", 10),
                           (4, "Hackathon", 12), (5, "Chess Open", 11)]
            self.venues = {10: "Main Hall", 11: "Sports Arena", 12: "Library Hall"}

        def all_events(self):
            self.queries += 1
            return list(self.events)

        def venue(self, venue_id):
            self.queries += 1
            return self.venues[venue_id]

        def venues_in(self, ids):
            self.queries += 1
            return {i: self.venues[i] for i in ids}

    db = FakeDB()
    events = db.all_events()
    venues = db.venues_in({venue_id for _, _, venue_id in events})
    for event_id, title, venue_id in events:
        print(title, "@", venues[venue_id])
    print("queries:", db.queries)
---

## Why it matters

The Campus Events list endpoint felt instant on your laptop with 12 events. In production, with page size 50, the
same endpoint takes 1.8 seconds and the database CPU graph spikes every morning when students open the app. Nothing
is "wrong" in the code you can see: the serializer innocently reads `event.venue.name` and
`event.registrations.count()`. Each of those lines silently runs **one SQL query per event**.

This is the **N+1 query problem**, the single most common performance bug in Django and DRF applications - and a
favourite interview question. Fixing it usually takes one line once you can see it.

## The simple explanation

Django querysets are **lazy**, and related objects are loaded **on first access**. So:

```text
 events = Event.objects.all()[:50]     -> 1 query  (the list)
 for e in events: e.venue.name         -> 50 queries (one venue each)
 for e in events: e.registrations.count() -> 50 queries
                                          = 101 queries
```

The tools:

| Problem | Tool | SQL effect |
|---|---|---|
| forward FK / one-to-one (`event.venue`) | `select_related("venue")` | one query with a JOIN |
| reverse FK / many-to-many (`event.registrations.all()`) | `prefetch_related("registrations")` | +1 query with `WHERE event_id IN (...)` |
| per-row aggregates (`registrations.count()`) | `annotate(n=Count("registrations"))` | `COUNT ... GROUP BY` inside the list query |
| too many columns | `only("id", "title")`, `values()` | narrower `SELECT` |
| "is there any?" | `exists()` | `SELECT 1 ... LIMIT 1` |
| slow filters | `Meta.indexes` / `db_index=True` | index lookups instead of full scans |

## Real-world analogy

You are buying groceries for 50 recipes. The N+1 way: read recipe 1, drive to the shop for its ingredients, drive
home, read recipe 2, drive to the shop again... 51 trips. `prefetch_related` is reading all the recipes first,
writing **one shopping list**, and making one trip. `select_related` is ordering a meal kit where the ingredients
already come stapled to each recipe card. `annotate(Count(...))` is asking the shop to tell you how many items each
recipe needs without delivering them at all.

## Visual explanation

```text
 naive:                       select_related + annotate:     prefetch_related:
 SELECT * FROM event          SELECT event.*, venue.*,       SELECT * FROM event LIMIT 50
 SELECT * FROM venue id=1       COUNT(reg.id) AS n           SELECT * FROM registration
 SELECT * FROM venue id=2     FROM event                       WHERE event_id IN (1..50)
 ... x50                      JOIN venue ...
 SELECT COUNT(*) reg ... x50  LEFT JOIN registration ...     Python joins them in memory
 = 101 queries                GROUP BY event.id  = 1 query    = 2 queries
```

## Code example

The slow version:

```python norun
# events/serializers.py  (slow)
from rest_framework import serializers
from .models import Event


class EventSerializer(serializers.ModelSerializer):
    venue_name = serializers.CharField(source="venue.name", read_only=True)
    registration_count = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "venue_name", "registration_count"]

    def get_registration_count(self, obj):
        return obj.registrations.count()          # one query per event
```

The fixed version - the serializer reads an annotation, the ViewSet builds an efficient queryset:

```python norun
# events/serializers.py  (fast)
class EventSerializer(serializers.ModelSerializer):
    venue_name = serializers.CharField(source="venue.name", read_only=True)
    registration_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "venue_name", "registration_count"]
```

```python norun
# events/views.py
from django.db.models import Count, Prefetch
from rest_framework import viewsets

from .models import Event, Registration
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EventSerializer

    def get_queryset(self):
        return (Event.objects
                .select_related("venue")
                .annotate(registration_count=Count("registrations"))
                .order_by("starts_at", "id"))
```

```python norun
# events/models.py - indexes for the filters used on every request
from django.db import models


class Event(models.Model):
    title = models.CharField(max_length=120)
    starts_at = models.DateTimeField()
    venue = models.ForeignKey("Venue", on_delete=models.PROTECT, related_name="events")
    is_published = models.BooleanField(default=False)

    class Meta:
        indexes = [models.Index(fields=["is_published", "starts_at"], name="event_pub_start_idx")]
```

Proving it in a test:

```python norun
# events/tests/test_queries.py
from django.urls import reverse
from rest_framework.test import APITestCase


class EventListQueryTests(APITestCase):
    def test_list_uses_constant_queries(self):
        make_events(30)                       # helper creating events, venues, registrations
        with self.assertNumQueries(2):        # 1 COUNT for pagination + 1 list query
            self.client.get(reverse("event-list"))
```

## Step-by-step walkthrough

1. `select_related("venue")` adds a JOIN, so `event.venue` is already filled when the serializer reads
   `venue.name` - zero extra queries.
2. `annotate(registration_count=Count("registrations"))` computes the count in the same SQL with `GROUP BY`. The
   serializer field name matches the annotation, so it simply reads the attribute.
3. If you need the registrations themselves (e.g. a nested list), use
   `prefetch_related(Prefetch("registrations", queryset=Registration.objects.select_related("student")))` - one
   query for registrations including their students.
4. `order_by("starts_at", "id")` keeps pagination stable (previous module).
5. The composite index matches the most common filter (`is_published=True` ordered by `starts_at`).
6. `assertNumQueries` turns performance into a test: if someone later adds `obj.venue.city.name` without updating
   the queryset, the test fails with the list of executed SQL.
7. In development, `django-debug-toolbar` (HTML views) or logging `django.db.backends` at DEBUG level shows every
   query; `connection.queries` holds them when `DEBUG=True`.

## Common mistakes

* **select_related on a reverse relation** - `select_related("registrations")` raises `FieldError: Invalid field
  name(s) given in select_related`.
* **Filtering a prefetched relation** in the serializer (`obj.registrations.filter(...)`) - a new query per row.
  Use `Prefetch(..., queryset=..., to_attr="confirmed")` instead.
* **Combining two `Count` annotations over different to-many relations**, which multiplies rows and gives wrong
  numbers; use `Count(..., distinct=True)` or subqueries.
* **`len(queryset)` or `queryset.count() > 0`** where `exists()` would do.
* **Optimising blind.** Measure first (query count and time), fix the biggest offender, measure again.
* **Indexing every column** - each index slows writes and uses disk. Index what you filter and sort on.

## Mini assignment

Add a query-count test for `GET /api/events/` with 5 and with 30 events and show that the count is the same. Then
add a `/api/venues/` endpoint that lists each venue with `event_count` and the titles of its next three events, and
get it down to at most 3 queries using `annotate` and `Prefetch(..., to_attr=...)`.

## Summary

* N+1 = one query for the list plus one per row for each lazily loaded relation.
* `select_related` for forward FK/one-to-one (JOIN); `prefetch_related` for reverse FK/M2M (one extra query).
* `annotate(Count(...))` replaces per-row `count()`; `exists()`, `only()` and `values()` fetch less.
* Lock the improvement in with `assertNumQueries`; add indexes for hot filters.
* Next: **signals**, Django's built-in event hooks.
