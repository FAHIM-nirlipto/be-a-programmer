---
id: dj-pagination
title: "Pagination: Page Number, Limit/Offset and Cursor"
module: dj-pagination
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-filtering]
objectives:
  - Explain why list endpoints must be paginated and what each response field means.
  - Configure PageNumberPagination globally and customise page_size_query_param and max_page_size.
  - Choose between page-number, limit/offset and cursor pagination.
  - Return a custom paginated shape (such as content/page/size/totalElements) from get_paginated_response.
challenges: [dj-pagination-ch-page-math, dj-pagination-ch-boundary-bug]
quiz:
  - type: output
    question: What does this print?
    code: |
      import math
      count, size = 41, 20
      pages = math.ceil(count / size)
      page = 3
      start = (page - 1) * size
      print(pages, start, min(start + size, count))
    answer: "3 40 41"
    explanation: 41 items in pages of 20 need 3 pages. Page 3 starts at index 40 and holds only the last item.
  - type: choice
    question: Why does Django warn "UnorderedObjectListWarning - Pagination may yield inconsistent results with an unordered object_list"?
    options:
      - "Because unordered querysets are slower"
      - "Because without ORDER BY the database may return rows in a different order for each page, so items can repeat or disappear"
      - "Because the page size is too large"
      - "Because the queryset was not cached"
    answer: 1
    explanation: SQL gives no ordering guarantee without ORDER BY. Always order paginated querysets by a unique, stable key (e.g. starts_at, id).
  - type: choice
    question: Which pagination style stays correct and fast when new events are inserted constantly and the table has millions of rows?
    options: ["PageNumberPagination", "LimitOffsetPagination", "CursorPagination", "No pagination"]
    answer: 2
    explanation: CursorPagination uses "WHERE key > last_seen" instead of OFFSET, so it never skips or repeats items when rows are inserted, and it does not scan skipped rows.
  - type: choice
    question: A client requests ?page=9 but there are only 3 pages. What does DRF's PageNumberPagination return?
    options: ["The last page", "An empty list with 200", "404 with detail 'Invalid page.'", "400 Bad Request"]
    answer: 2
    explanation: 'An out-of-range page raises NotFound, so the client gets 404 {"detail": "Invalid page."}.'
exercise:
  prompt: >
    The page calculator below slices the right items but computes the total number of pages with floor division,
    so 23 events in pages of 10 report "of 2". Fix `total_pages` so it rounds up (and an empty list still has one
    page).
  language: python
  starter: |
    items = list(range(1, 24))
    size = 10
    total_pages = len(items) // size

    for page in range(1, 4):
        start = (page - 1) * size
        print(f"page {page}/{total_pages}: {items[start:start + size]}")
  expectedOutput: |
    page 1/3: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    page 2/3: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
    page 3/3: [21, 22, 23]
  hint: Round up with math.ceil(len(items) / size) or the integer trick (len(items) + size - 1) // size, then use max(1, ...).
  solution: |
    items = list(range(1, 24))
    size = 10
    total_pages = max(1, (len(items) + size - 1) // size)

    for page in range(1, 4):
        start = (page - 1) * size
        print(f"page {page}/{total_pages}: {items[start:start + size]}")
---

## Why it matters

`GET /api/events/` works fine with twelve events in development. In production, the university has 18,000 past
and future events. Returning all of them in one response means megabytes of JSON, a slow serializer loop, a phone
that freezes while parsing and a database doing far more work than anyone needs. Every serious list endpoint is
**paginated**: the client asks for one slice at a time and gets enough metadata to request the next one.

Pagination also has well-known bugs - duplicated or missing items between pages - that appear only with real data.
Understanding the arithmetic and the ordering rule protects you from them.

## The simple explanation

Pagination splits a long ordered list into **pages**. The client says which page it wants; the server returns that
slice plus navigation data. DRF ships three styles:

| Style | Client sends | SQL underneath | Good for |
|---|---|---|---|
| `PageNumberPagination` | `?page=3&page_size=20` | `LIMIT 20 OFFSET 40` | classic numbered pages |
| `LimitOffsetPagination` | `?limit=20&offset=40` | `LIMIT 20 OFFSET 40` | clients that think in offsets |
| `CursorPagination` | `?cursor=cD0yMDI2...` | `WHERE starts_at > ... LIMIT 20` | infinite scroll, huge or busy tables |

The core arithmetic for page numbers (pages start at 1):

```text
 total_pages = max(1, ceil(count / size))
 start       = (page - 1) * size          (0-based index of first item)
 end         = start + size               (exclusive, like a Python slice)
```

A default DRF page-number response looks like this:

```json
{"count": 57, "next": "http://api.test/api/events/?page=3", "previous": "http://api.test/api/events/?page=1",
 "results": [ ... 20 events ... ]}
```

## Real-world analogy

Pagination is a **library catalogue printed as a book**. Nobody prints one endless sheet; the catalogue has
numbered pages, each listing 20 titles in alphabetical order, with "continued on page 4" at the bottom. The
alphabetical order is essential: if the librarian re-sorted the shelf randomly between your visits, page 4 might
repeat titles from page 3 or skip some entirely. Cursor pagination is a **bookmark**: "continue after
*Pride and Prejudice*" still works even if new books were added to the front of the catalogue.

## Visual explanation

```text
 23 events, size = 10, ordered by starts_at, id

 index:  0 ........ 9 | 10 ....... 19 | 20 . 22
 page:        1       |       2       |   3
 slice:  [0:10]       | [10:20]       | [20:30] -> only 3 items

 off-by-one bug: [start : start + size + 1]
 page 1 -> items 1..11, page 2 -> items 11..21   (11 and 21 duplicated)
```

## Code example

Global default in `settings.py`:

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

A custom class that lets clients choose a page size (with a cap) and returns the Student Management API contract
shape (`content`, `page`, `size`, `totalElements`, `totalPages`, with 0-based `page`):

```python norun
# core/pagination.py
from rest_framework.pagination import PageNumberPagination, CursorPagination
from rest_framework.response import Response


class ContractPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "size"
    max_page_size = 100

    def get_page_number(self, request, paginator):
        # the contract uses 0-based ?page=0; DRF's paginator is 1-based
        raw = request.query_params.get(self.page_query_param, "0")
        return int(raw) + 1 if raw.isdigit() else raw

    def get_paginated_response(self, data):
        return Response({
            "content": data,
            "page": self.page.number - 1,
            "size": self.page.paginator.per_page,
            "totalElements": self.page.paginator.count,
            "totalPages": self.page.paginator.num_pages,
        })


class EventFeedPagination(CursorPagination):
    page_size = 20
    ordering = ("starts_at", "id")          # must be unique and unchanging
```

```python norun
# events/views.py
from rest_framework import viewsets
from core.pagination import EventFeedPagination
from .models import Event
from .serializers import EventSerializer


class EventFeedViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.select_related("venue")
    serializer_class = EventSerializer
    pagination_class = EventFeedPagination
```

## Step-by-step walkthrough

1. `DEFAULT_PAGINATION_CLASS` + `PAGE_SIZE` paginates every generic list view and ViewSet `list` action. Plain
   `APIView`s are not paginated automatically.
2. `page_size_query_param = "size"` lets the client request `?size=50`; `max_page_size` stops `?size=1000000`.
3. Internally DRF uses Django's `Paginator`, which runs a `COUNT(*)` and then a `LIMIT/OFFSET` query.
4. `get_paginated_response` decides the JSON shape. Overriding it is how you match an existing contract.
5. Converting between a 0-based contract and Django's 1-based pages happens in exactly one place, so the off-by-one
   risk is contained.
6. `CursorPagination` needs an `ordering` on a unique, immutable field combination. It cannot jump to page 7 and
   offers no total count, but it never shows duplicates when rows are inserted while the user scrolls.
7. In a custom action, reuse the same machinery with `page = self.paginate_queryset(qs)` and
   `self.get_paginated_response(serializer.data)`.

## Common mistakes

* **Unordered querysets.** Without `order_by`, page boundaries can shift between requests. Order by something
  unique, e.g. `("starts_at", "id")`.
* **Off-by-one slices.** `items[start:start + size + 1]` or a 1-based/0-based mix-up duplicates or drops one item per
  page - see the debugging mission.
* **Floor instead of ceiling** when computing `total_pages`, hiding the last partial page.
* **No `max_page_size`**, turning pagination into a denial-of-service switch.
* **Deep OFFSETs on huge tables.** `OFFSET 900000` makes the database walk 900,000 rows. Use cursor pagination for
  feeds and exports.
* **Expensive `COUNT(*)`** on big filtered tables; consider cursor pagination or caching counts.

## Mini assignment

Enable `ContractPagination` for the Campus Events registrations list. Seed 45 registrations, then request
`?page=0&size=20`, `?page=2&size=20`, `?page=3&size=20` and `?size=500`, predicting `totalPages`, the number of items
and the status code before each call. Then switch the event feed to `CursorPagination`, insert a new event while
"scrolling" and confirm no item appears twice.

## Summary

* Paginate every list endpoint; return the slice plus navigation metadata.
* `total_pages = max(1, ceil(count / size))`, `start = (page - 1) * size`, slice end is exclusive.
* Always order by a stable unique key; cap the page size.
* Page number for numbered UIs, limit/offset for offset-minded clients, cursor for feeds and huge tables.
* Next: **search**, so users can type words instead of choosing filters.
