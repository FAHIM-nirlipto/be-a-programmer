---
id: dj-caching
title: "Caching: Faster Responses with Django's Cache Framework"
module: dj-caching
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [dj-signals]
objectives:
  - Explain what a cache is, what a hit, miss, TTL and eviction are, and when caching is worth it.
  - Configure CACHES with the local-memory and Redis backends.
  - Use the low-level API (get, set, get_or_set, delete) and per-view caching with cache_page.
  - Design cache keys and an invalidation strategy so users never see stale data for long.
challenges: [dj-caching-ch-lru-ttl-cache, dj-caching-ch-ttl-units-bug]
quiz:
  - type: choice
    question: In Django's cache API, what unit is the timeout argument of cache.set(key, value, timeout) in?
    options: ["Milliseconds", "Seconds", "Minutes", "Hours"]
    answer: 1
    explanation: Django cache timeouts are in seconds. timeout=None caches forever and timeout=0 expires immediately.
  - type: choice
    question: Why is LocMemCache a poor choice for production with four Gunicorn workers?
    options:
      - "It is slower than the database"
      - "Each worker process has its own private memory, so the four caches disagree and invalidation in one process does not reach the others"
      - "It cannot store dictionaries"
      - "It requires Redis"
    answer: 1
    explanation: Local memory is per process. A shared backend such as Redis or Memcached gives every worker the same view.
  - type: output
    question: What does this print?
    code: |
      cache = {}
      calls = 0
      def seats_left(event_id):
          global calls
          if event_id not in cache:
              calls += 1
              cache[event_id] = 40
          return cache[event_id]
      for _ in range(5):
          seats_left(1)
      seats_left(2)
      print(calls, len(cache))
    answer: "2 2"
    explanation: The first call per key is a miss that computes the value; the other four calls for event 1 are hits.
  - type: choice
    question: A cached event detail shows the old title after an organiser edits it. What is the cleanest fix?
    options:
      - "Disable caching"
      - "Delete (or overwrite) the cache key when the event is saved, e.g. in the update view or a post_save receiver, and keep a reasonable TTL as a safety net"
      - "Set the timeout to one year"
      - "Restart the server after every edit"
    answer: 1
    explanation: Explicit invalidation on write plus a TTL that bounds staleness is the standard pattern.
exercise:
  prompt: >
    This tiny TTL cache stores an expiry time with every value, but `get` never checks it, so the seat count stays
    cached forever. Make `get` return `None` (and drop the entry) once `now >= expires_at`.
  language: python
  starter: |
    class TTLCache:
        def __init__(self):
            self.data = {}

        def set(self, key, value, timeout, now):
            self.data[key] = (value, now + timeout)

        def get(self, key, now):
            if key not in self.data:
                return None
            value, expires_at = self.data[key]
            return value

    cache = TTLCache()
    cache.set("event:1:seats_left", 40, timeout=60, now=0)
    for t in (30, 60, 90):
        print(f"t={t}", cache.get("event:1:seats_left", now=t))
    print("missing", cache.get("event:2:seats_left", now=0))
  expectedOutput: |
    t=30 40
    t=60 None
    t=90 None
    missing None
  hint: Compare now with expires_at; if it is expired, del self.data[key] and return None.
  solution: |
    class TTLCache:
        def __init__(self):
            self.data = {}

        def set(self, key, value, timeout, now):
            self.data[key] = (value, now + timeout)

        def get(self, key, now):
            if key not in self.data:
                return None
            value, expires_at = self.data[key]
            if now >= expires_at:
                del self.data[key]
                return None
            return value

    cache = TTLCache()
    cache.set("event:1:seats_left", 40, timeout=60, now=0)
    for t in (30, 60, 90):
        print(f"t={t}", cache.get("event:1:seats_left", now=t))
    print("missing", cache.get("event:2:seats_left", now=0))
---

## Why it matters

On the morning registration opens for the Career Fair, 4,000 students refresh the events page within ten minutes.
Every request runs the same queries - published events, venues, seats left - and gets the same answer. The database
does identical work thousands of times while response times climb. A **cache** stores the answer once and serves it
from memory for the next few seconds or minutes.

Caching is one of the cheapest big wins in web performance, and also the source of the famous joke that the two
hard problems in computer science are naming things and **cache invalidation**. You need both halves: making things
fast and keeping them correct.

## The simple explanation

A cache is a fast key-value store that sits in front of slow work.

* **Hit** - the key is in the cache: return the stored value immediately.
* **Miss** - the key is absent or expired: do the slow work, store the result, return it.
* **TTL (timeout)** - how long a value may live. Django uses **seconds**.
* **Eviction** - when memory is full the cache throws out entries, usually the **least recently used (LRU)**.
* **Invalidation** - deleting or overwriting a key because the underlying data changed.

Django's cache framework gives one API over several backends:

| Backend | Use |
|---|---|
| `django.core.cache.backends.locmem.LocMemCache` | development, tests (per process) |
| `django.core.cache.backends.redis.RedisCache` | production, shared by all workers (built in since Django 4.0) |
| `django.core.cache.backends.memcached.PyMemcacheCache` | production with Memcached |
| `django.core.cache.backends.dummy.DummyCache` | disables caching but keeps the API |

## Real-world analogy

A cache is the **specials board** in a cafe. Instead of asking the chef "what is today's soup?" every time a
customer asks, the waiter writes the answer on the board once in the morning. Customers read the board (hits). The
board says "valid until 3 pm" (TTL). When the soup runs out, the chef wipes it immediately (invalidation) instead of
waiting until 3 pm. If the board is full, the oldest item nobody asks about anymore gets erased first (LRU eviction).

## Visual explanation

```text
 GET /api/events/7/
        |
        v
 cache.get("event:7:v1") --hit--> return cached JSON  (~1 ms)
        |
       miss
        v
 query DB + serialize (~40 ms) --> cache.set("event:7:v1", data, 300) --> return
                                         ^
 PUT /api/events/7/ --save--> cache.delete("event:7:v1")   (invalidation on write)
```

## Code example

```python norun
# config/settings.py
import os

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": os.environ.get("REDIS_URL", "redis://127.0.0.1:6379/1"),
        "TIMEOUT": 300,                  # default timeout in seconds
        "KEY_PREFIX": "campus",
    }
}
```

Low-level caching of an expensive value, with invalidation on write:

```python norun
# events/services.py
from django.core.cache import cache

from .models import Event

SEATS_TTL = 60  # seconds


def seats_key(event_id):
    return f"event:{event_id}:seats_left"


def seats_left(event_id):
    def compute():
        event = Event.objects.only("capacity").get(pk=event_id)
        return event.capacity - event.registrations.count()
    return cache.get_or_set(seats_key(event_id), compute, SEATS_TTL)


def invalidate_seats(event_id):
    cache.delete(seats_key(event_id))
```

Per-view caching for a public, anonymous endpoint:

```python norun
# events/views.py
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.views.decorators.vary import vary_on_headers
from rest_framework import viewsets

from .models import Venue
from .serializers import VenueSerializer


@method_decorator(cache_page(60 * 15), name="list")
@method_decorator(vary_on_headers("Accept-Language"), name="list")
class VenueViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Venue.objects.order_by("name")
    serializer_class = VenueSerializer
```

## Step-by-step walkthrough

1. `CACHES["default"]` selects the backend. `KEY_PREFIX` keeps keys from different projects apart when they share
   one Redis server; `TIMEOUT` is the default when you do not pass one.
2. Keys are **namespaced strings**: `event:7:seats_left`. Good keys contain everything the value depends on (id,
   language, user or role if it differs per user).
3. `cache.get_or_set(key, callable, timeout)` returns the cached value or calls `compute`, stores and returns the
   result - the classic read-through pattern in one line.
4. `invalidate_seats` is called after a registration is created or cancelled (from the service function or a
   `post_save`/`post_delete` receiver, as in the Signals module).
5. `cache_page(60 * 15)` caches the whole HTTP response for 15 minutes; `method_decorator(..., name="list")` applies a
   function decorator to one ViewSet action.
6. `vary_on_headers("Accept-Language")` stores a separate copy per language. Never use `cache_page` on responses that
   depend on the logged-in user unless you vary on the session or `Authorization` header - otherwise one user's data
   is served to another.

## Common mistakes

* **Mixing time units.** Django timeouts are seconds; `time.time()` is seconds; JavaScript `Date.now()` and many
  Redis commands such as `PEXPIRE` use milliseconds. A factor of 1000 turns "one minute" into "seventeen hours".
* **Caching per-user data under a shared key**, leaking one student's registrations to another.
* **No invalidation**, so edits appear "randomly" minutes later. Delete keys on write; let the TTL be a safety net.
* **LocMemCache in production** with several processes - each has a different, inconsistent cache.
* **Cache stampede**: a hot key expires and 500 requests recompute it at once. Use slightly randomised TTLs, a lock,
  or refresh in the background.
* **Caching everything.** Cache what is expensive *and* read often; measure before and after.

## Mini assignment

Cache `GET /api/events/<id>/` with the low-level API under the key `event:<id>:v1` for five minutes. Invalidate it in
`perform_update` and `perform_destroy`. Write two tests: the second GET runs zero queries (`assertNumQueries(0)`), and
after a PUT the GET returns the new title. Use `LocMemCache` in test settings.

## Summary

* A cache trades memory for speed: hits are fast, misses do the work and store the result.
* Django timeouts are in **seconds**; `None` = forever, `0` = do not cache.
* Use Redis or Memcached in production; LocMemCache is per process.
* Invalidate on write, version your keys, never share per-user data under one key.
* Next: **background jobs** move slow work out of the request entirely.
