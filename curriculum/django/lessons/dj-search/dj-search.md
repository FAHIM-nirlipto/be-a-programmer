---
id: dj-search
title: "Search: SearchFilter, Ordering and Full-Text Search"
module: dj-search
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [dj-pagination]
objectives:
  - Add free-text search to a ViewSet with DRF's SearchFilter and search_fields.
  - Predict which rows match a multi-word search (AND across words, OR across fields).
  - Use the ^, = and $ prefixes and search across relations.
  - Know when to move to PostgreSQL full-text search or a search engine.
challenges: [dj-search-ch-search-filter]
quiz:
  - type: choice
    question: search_fields = ["title", "venue__name"] and the client sends ?search=main fair. Which event matches?
    options:
      - "Any event whose title or venue contains 'main' OR contains 'fair'"
      - "An event where each word ('main' and 'fair') appears in the title or the venue name"
      - "Only an event whose title is exactly 'main fair'"
      - "Only events whose title contains the phrase 'main fair'"
    answer: 1
    explanation: SearchFilter splits the query into terms. Every term must match at least one field - AND across terms, OR across fields.
  - type: choice
    question: What does the prefix in search_fields = ["^title"] change?
    options: ["Case-sensitive match", "istartswith instead of icontains", "Exact match", "Regular expression match"]
    answer: 1
    explanation: "^ = istartswith, = = iexact, $ = iregex, @ = full-text search (PostgreSQL only). No prefix = icontains."
  - type: output
    question: This imitates how SearchFilter splits terms. What does it print?
    code: |
      import re
      query = "robot,  club  Hall"
      terms = [t for t in re.split(r"[\s,]+", query) if t]
      print(len(terms), [t.lower() for t in terms])
    answer: "3 ['robot', 'club', 'hall']"
    explanation: Commas and whitespace both separate terms; empty pieces are dropped, and matching is case-insensitive.
  - type: choice
    question: Why can searching across a many-valued relation such as "registrations__student__username" return duplicate events?
    options:
      - "Because SearchFilter is buggy"
      - "Because the JOIN produces one row per matching registration; DRF adds distinct() in that case to remove duplicates"
      - "Because search ignores the queryset"
      - "Because of pagination"
    answer: 1
    explanation: Joining a to-many relation multiplies rows. SearchFilter detects to-many lookups and applies distinct(), which has a cost on big tables.
exercise:
  prompt: >
    This search function should behave like DRF's SearchFilter: split the query into words and keep an event when
    **every** word appears (case-insensitively) in its title **or** its venue. Right now it searches for the whole
    phrase in the title only. Fix it.
  language: python
  starter: |
    EVENTS = [
        ("Robotics Fair", "Main Hall"),
        ("Career Day", "Sports Arena"),
        ("Poetry Night", "Library Hall"),
        ("Hackathon", "Main Hall"),
    ]

    def search(query):
        q = query.lower()
        return [title for title, venue in EVENTS if q in title.lower()]

    for query in ["hall", "main fair", "NIGHT library", "arena day x"]:
        print(query, "->", search(query))
  expectedOutput: |
    hall -> ['Robotics Fair', 'Poetry Night', 'Hackathon']
    main fair -> ['Robotics Fair']
    NIGHT library -> ['Poetry Night']
    arena day x -> []
  hint: Split the query into words, then use all(any(word in field.lower() for field in (title, venue)) for word in words).
  solution: |
    EVENTS = [
        ("Robotics Fair", "Main Hall"),
        ("Career Day", "Sports Arena"),
        ("Poetry Night", "Library Hall"),
        ("Hackathon", "Main Hall"),
    ]

    def search(query):
        words = query.lower().split()
        return [title for title, venue in EVENTS
                if all(any(w in field.lower() for field in (title, venue)) for w in words)]

    for query in ["hall", "main fair", "NIGHT library", "arena day x"]:
        print(query, "->", search(query))
---

## Why it matters

Filters are great when the client knows the exact criteria - a venue id, a date range. Real users, however, type
words: *"robotics"*, *"main hall friday"*, *"poetry"*. The Campus Events app needs a search box, and the
organisers' dashboard needs to find a registration by a student's name or e-mail.

DRF's `SearchFilter` gives you a working search in two lines, and knowing its exact matching rules lets you explain
to a product manager why "main fair" finds the Robotics Fair in the Main Hall. Knowing its limits tells you when it
is time for real full-text search.

## The simple explanation

`SearchFilter` reads one query parameter, `?search=...` by default, and:

1. Splits the text into **terms** on whitespace and commas (DRF 3.15+ also keeps `"quoted phrases"` together).
2. For each term builds an OR across your `search_fields`: `title icontains term OR venue__name icontains term`.
3. ANDs the terms together: every term must match somewhere.

Prefixes on a field change the lookup:

| Prefix | Lookup | Example |
|---|---|---|
| (none) | `icontains` | `"title"` |
| `^` | `istartswith` | `"^title"` |
| `=` | `iexact` | `"=category"` |
| `$` | `iregex` | `"$title"` |
| `@` | full-text search (PostgreSQL) | `"@description"` |

Its sibling `OrderingFilter` reads `?ordering=-starts_at,title` so a search result can be sorted by the client.

## Real-world analogy

SearchFilter is a **librarian with a card index**. You say "main fair". The librarian checks each card: does
"main" appear in the title or the location? Does "fair" appear in the title or the location? Only cards where both
words are found somewhere go on the pile. She does not understand that "fairs" and "fair" are the same word or that
"robot" relates to "robotics" - for that you need a smarter assistant, which is what full-text search engines are.

## Visual explanation

```text
 ?search=main fair        search_fields = ["title", "venue__name"]

 terms:  "main"                    AND   "fair"
          |                               |
   title icontains "main"          title icontains "fair"
          OR                              OR
   venue__name icontains "main"    venue__name icontains "fair"

 Robotics Fair @ Main Hall   -> main: venue yes, fair: title yes  -> MATCH
 Hackathon     @ Main Hall   -> main: venue yes, fair: no         -> no
```

## Code example

```python norun
# events/views.py
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .filters import EventFilter
from .models import Event
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.select_related("venue").order_by("starts_at", "id")
    serializer_class = EventSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EventFilter
    search_fields = ["title", "description", "venue__name", "=category"]
    ordering_fields = ["starts_at", "title", "capacity"]
    ordering = ["starts_at"]
```

Optional settings if your API uses other parameter names:

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "SEARCH_PARAM": "q",           # ?q=robotics instead of ?search=robotics
    "ORDERING_PARAM": "sort",
}
```

When the data grows and users expect stemming and ranking, PostgreSQL full-text search is the next step:

```python norun
# events/search.py
from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector

from .models import Event


def ranked_search(text):
    vector = SearchVector("title", weight="A") + SearchVector("description", weight="B")
    query = SearchQuery(text, search_type="websearch")
    return (Event.objects.annotate(rank=SearchRank(vector, query))
            .filter(rank__gte=0.1).order_by("-rank"))
```

The matching rule itself, in plain Python - press **Run**:

```python
import re

events = [("Robotics Fair", "Main Hall"), ("Hackathon", "Main Hall"), ("Poetry Night", "Library Hall")]
terms = [t.lower() for t in re.split(r"[\s,]+", "main, FAIR") if t]
for title, venue in events:
    hit = all(any(t in f.lower() for f in (title, venue)) for t in terms)
    print(title, hit)
```

## Step-by-step walkthrough

1. `filter_backends` replaces the global default for this view, so list all three backends you want.
2. The backends run in order on the same queryset: django-filter narrows, search narrows further, ordering sorts.
3. `search_fields` can follow relations with `__`. Searching `venue__name` adds a JOIN; to-many relations also add
   `distinct()` to remove duplicate rows.
4. `"=category"` uses `iexact`, perfect for short codes where partial matches would be noise.
5. Changing `SEARCH_PARAM` is useful when you must match an existing contract (the Student Management API uses
   `?search=` - the default).
6. The PostgreSQL example builds a weighted vector so title hits rank above description hits; `websearch` accepts
   Google-like syntax such as `"robotics fair" -cancelled`.
7. `icontains` becomes `LIKE '%term%'` (or `ILIKE` on PostgreSQL), which **cannot use a normal B-tree index**. On a
   few thousand rows that is fine; on millions it is a full table scan.

## Common mistakes

* **Expecting OR between words.** "robotics poetry" returns events containing both words, usually nothing.
* **Searching huge text columns with icontains** on large tables. Use full-text search (PostgreSQL `SearchVector`
  with a GIN index) or a dedicated engine such as OpenSearch/Meilisearch.
* **Adding sensitive fields to `search_fields`** - searching `registrations__student__email` lets anyone probe
  whether an e-mail address is registered.
* **Forgetting `filter_backends` order/contents** when overriding: listing only `SearchFilter` silently disables your
  filters.
* **No ordering for search results**, which combined with pagination gives unstable pages.

## Mini assignment

Add `search_fields = ["title", "description", "venue__name", "=category"]` to the Campus Events API. Seed ten events
and write a table of six searches (one word, two words, a category code, a word that only appears in a venue name, a
term in two different fields, a mixed-case term) with the results you *expect*. Run them, and explain any surprise
using the AND/OR rule.

## Summary

* `SearchFilter` splits `?search=` into terms; each term must match at least one field (AND of ORs).
* Prefixes: none = `icontains`, `^` starts-with, `=` exact, `$` regex, `@` PostgreSQL full-text.
* Combine `DjangoFilterBackend`, `SearchFilter` and `OrderingFilter` in `filter_backends`.
* `LIKE '%x%'` does not scale; move to full-text search when data and expectations grow.
* Next stage: **production Django**, starting with database optimisation.
