---
id: dj-orm-querying-basics
title: "ORM Basics: Creating and Querying Rows"
module: dj-orm
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [dj-models]
objectives:
  - Create, read, update and delete rows with Model.objects.
  - Chain filter(), exclude(), order_by() and slicing, and explain why QuerySets are lazy.
  - Use field lookups such as __gte, __icontains and __in.
  - Tell get() apart from filter().first() and handle DoesNotExist / MultipleObjectsReturned.
challenges: [dj-orm-ch-field-lookups]
quiz:
  - type: choice
    question: When does this line hit the database? `qs = Event.objects.filter(is_published=True).order_by("starts_at")`
    options:
      - "Immediately, once for filter and once for order_by"
      - "Immediately, once"
      - "Not yet - only when qs is evaluated, e.g. iterated, sliced with a step, len() or list()"
      - "Never; QuerySets are cached in memory at startup"
    answer: 2
    explanation: QuerySets are lazy. Chaining only builds the query; evaluation runs one SQL statement.
  - type: choice
    question: Event.objects.get(slug="ai-meetup") finds no row. What happens?
    options: ["It returns None", "It raises Event.DoesNotExist", "It returns an empty QuerySet", "It creates the row"]
    answer: 1
    explanation: get() expects exactly one row. Zero rows raises DoesNotExist, two or more raise MultipleObjectsReturned. filter(...).first() returns None instead.
  - type: output
    question: What does this print?
    code: |
      events = [{"t": "A", "cap": 40}, {"t": "B", "cap": 300}, {"t": "C", "cap": 120}]
      result = sorted((e for e in events if e["cap"] >= 100), key=lambda e: -e["cap"])
      print([e["t"] for e in result])
    answer: "['B', 'C']"
    explanation: This is filter(capacity__gte=100).order_by("-capacity") written by hand.
  - type: choice
    question: Which lookup finds events whose title contains "python" in any letter case?
    options: ["title__contains=\"python\"", "title__icontains=\"python\"", "title=\"%python%\"", "title__startswith=\"python\""]
    answer: 1
    explanation: The i prefix means case-insensitive. contains is case-sensitive on most databases.
  - type: output
    question: What does this print?
    code: |
      calls = []
      def query():
          calls.append("SQL")
          return [1, 2, 3]
      lazy = query
      print(len(calls))
      rows = lazy()
      print(len(calls), rows[:2])
    answer: |
      0
      1 [1, 2]
    explanation: Holding a recipe for a query costs nothing; running it is what counts - exactly like an unevaluated QuerySet.
  - type: output
    question: What does this print?
    code: |
      rows = [1, 2, 3, 4, 5, 6, 7]
      print(rows[:3], rows[3:6])
    answer: "[1, 2, 3] [4, 5, 6]"
    explanation: Slicing a QuerySet uses the same numbers. qs[:3] becomes LIMIT 3 and qs[3:6] becomes LIMIT 3 OFFSET 3, so the database returns only those rows.
  - type: choice
    question: You only need to know whether at least one published event exists. Which is the best choice?
    options:
      - "len(Event.objects.filter(is_published=True)) > 0"
      - "Event.objects.filter(is_published=True).exists()"
      - "list(Event.objects.filter(is_published=True))"
      - "Event.objects.get(is_published=True)"
    answer: 1
    explanation: exists() asks the database for a yes or no without loading the rows. len() and list() load every row, and get() raises when there is more than one.
exercise:
  prompt: >
    The tiny `QuerySet` class below supports `filter()` with exact matches. Add `exclude(**kwargs)` (keep rows that do
    NOT match all the conditions) and `order_by(field)` where a leading `-` means descending. Each method must return a
    NEW QuerySet so calls can be chained. Then the program prints the expected titles.
  language: python
  starter: |
    class QuerySet:
        def __init__(self, rows):
            self.rows = list(rows)

        def _match(self, row, conditions):
            return all(row[k] == v for k, v in conditions.items())

        def filter(self, **conditions):
            return QuerySet(r for r in self.rows if self._match(r, conditions))

        def exclude(self, **conditions):
            return self  # TODO

        def order_by(self, field):
            return self  # TODO: "-field" means descending

        def titles(self):
            return [r["title"] for r in self.rows]

    EVENTS = QuerySet([
        {"title": "AI Meetup", "venue": "Hall", "capacity": 120, "is_published": True},
        {"title": "Robot Race", "venue": "Lab", "capacity": 40, "is_published": True},
        {"title": "Chai and Code", "venue": "Cafe", "capacity": 25, "is_published": False},
        {"title": "Startup Fair", "venue": "Hall", "capacity": 300, "is_published": True},
    ])

    print(EVENTS.filter(is_published=True).order_by("-capacity").titles())
    print(EVENTS.exclude(venue="Hall").order_by("capacity").titles())
    print(EVENTS.order_by("title").titles())
  expectedOutput: |
    ['Startup Fair', 'AI Meetup', 'Robot Race']
    ['Chai and Code', 'Robot Race']
    ['AI Meetup', 'Chai and Code', 'Robot Race', 'Startup Fair']
  hint: exclude is filter with `not` in front of _match. For order_by, strip the "-" with field.lstrip("-") and pass reverse=field.startswith("-") to sorted().
  solution: |
    class QuerySet:
        def __init__(self, rows):
            self.rows = list(rows)

        def _match(self, row, conditions):
            return all(row[k] == v for k, v in conditions.items())

        def filter(self, **conditions):
            return QuerySet(r for r in self.rows if self._match(r, conditions))

        def exclude(self, **conditions):
            return QuerySet(r for r in self.rows if not self._match(r, conditions))

        def order_by(self, field):
            key = field.lstrip("-")
            return QuerySet(sorted(self.rows, key=lambda r: r[key], reverse=field.startswith("-")))

        def titles(self):
            return [r["title"] for r in self.rows]

    EVENTS = QuerySet([
        {"title": "AI Meetup", "venue": "Hall", "capacity": 120, "is_published": True},
        {"title": "Robot Race", "venue": "Lab", "capacity": 40, "is_published": True},
        {"title": "Chai and Code", "venue": "Cafe", "capacity": 25, "is_published": False},
        {"title": "Startup Fair", "venue": "Hall", "capacity": 300, "is_published": True},
    ])

    print(EVENTS.filter(is_published=True).order_by("-capacity").titles())
    print(EVENTS.exclude(venue="Hall").order_by("capacity").titles())
    print(EVENTS.order_by("title").titles())
---

## Why it matters

Your models describe tables; the **ORM** (object-relational mapper) is how you actually use them. Every page of
Campus Events asks the database something: "published events, soonest first", "the event with this slug", "how
many people registered". With the ORM you write those questions in Python, Django writes correct, parameterised
SQL for your database (SQLite in development, PostgreSQL in production) and hands back model objects. Knowing what
SQL your Python produces - and when it runs - is the difference between a fast site and a slow one.

## The simple explanation

Every model gets a **manager** called `objects`. It is the entry point for queries:

| You write | Meaning |
|---|---|
| `Event.objects.all()` | every row |
| `Event.objects.filter(is_published=True)` | rows matching all conditions (SQL `WHERE`) |
| `Event.objects.exclude(capacity__lt=10)` | rows *not* matching |
| `.order_by("starts_at")` / `.order_by("-starts_at")` | ascending / descending |
| `[:5]` | `LIMIT 5` |
| `Event.objects.get(slug="ai-meetup")` | exactly one object, or an exception |
| `.first()`, `.count()`, `.exists()` | one object or `None`, a number, a boolean |

`filter`, `exclude` and `order_by` return a **QuerySet** - a description of a query that has not run yet. You
can keep chaining. The SQL runs only when you **evaluate** it: loop over it, call `list()`, `len()`, `bool()`,
or ask for a single item.

Conditions use **field lookups**: `field__lookup=value`. `capacity__gte=100` means `capacity >= 100`;
`title__icontains="ai"` is a case-insensitive "contains"; `starts_at__year=2026`, `slug__in=[...]`,
`description__isnull=True` and many more. A plain `field=value` is `field__exact=value`.

## Real-world analogy

A QuerySet is a request slip you fill in at the library desk: "books on robotics, published after 2020, newest
first, only the first five". Writing more conditions on the slip costs nothing and the librarian has not walked
anywhere yet. Only when you hand the slip over (evaluate) does the librarian go to the shelves - once - and come
back with exactly what the slip describes.

## Code example

Try these in `python manage.py shell`:

```python norun
from django.utils import timezone
from events.models import Event, Venue

# CREATE
hall = Venue.objects.create(name="Main Hall", building="A", capacity=300)
event = Event(title="AI Meetup", slug="ai-meetup", venue=hall,
              starts_at=timezone.now(), organizer_id=1)
event.save()                                   # INSERT

# READ
upcoming = (Event.objects
            .filter(is_published=True, starts_at__gte=timezone.now())
            .exclude(title__icontains="cancelled")
            .order_by("starts_at"))[:10]
print(upcoming.query)                          # the SQL, without running it
for e in upcoming:                             # SQL runs here, once
    print(e.title, e.starts_at)

one = Event.objects.get(slug="ai-meetup")      # DoesNotExist / MultipleObjectsReturned
maybe = Event.objects.filter(slug="nope").first()   # None

# UPDATE
one.capacity = 80
one.save(update_fields=["capacity"])           # UPDATE one row
Event.objects.filter(venue=hall).update(is_published=True)   # one UPDATE for many rows

# DELETE
Event.objects.filter(slug="old-party").delete()
```

The same "build now, run later" behaviour in plain Python, with a counter for the "SQL" that runs:

```python
class LazyQuery:
    executed = 0

    def __init__(self, rows, steps=()):
        self.rows, self.steps = rows, steps

    def filter(self, **cond):
        step = lambda rs: [r for r in rs if all(r[k] == v for k, v in cond.items())]
        return LazyQuery(self.rows, self.steps + (step,))

    def order_by(self, field):
        step = lambda rs: sorted(rs, key=lambda r: r[field.lstrip("-")], reverse=field.startswith("-"))
        return LazyQuery(self.rows, self.steps + (step,))

    def __iter__(self):
        LazyQuery.executed += 1          # evaluation = one round trip to the database
        result = self.rows
        for step in self.steps:
            result = step(result)
        return iter(result)

events = [
    {"title": "AI Meetup", "capacity": 120, "is_published": True},
    {"title": "Robot Race", "capacity": 40, "is_published": True},
    {"title": "Secret Draft", "capacity": 10, "is_published": False},
]
qs = LazyQuery(events).filter(is_published=True).order_by("-capacity")
print("queries so far:", LazyQuery.executed)
print([e["title"] for e in qs])
print("queries so far:", LazyQuery.executed)
```

## Step-by-step walkthrough

1. `Venue.objects.create(...)` builds the object and saves it in one call (`INSERT`).
2. `Event(...)` alone only creates a Python object; `save()` writes it. For an existing row, `save()` becomes an
   `UPDATE`; `update_fields` limits it to the columns you changed.
3. The `upcoming` chain builds one query with `WHERE ... AND NOT (... LIKE ...) ORDER BY ... LIMIT 10`.
   `print(upcoming.query)` shows it without running it.
4. The `for` loop evaluates the QuerySet: one SQL statement, results cached on that QuerySet object.
5. `get()` is for "there must be exactly one" (a unique slug); use `filter().first()` when "maybe none" is normal.
6. `QuerySet.update()` and `QuerySet.delete()` work on many rows in one statement - they do not call each object's
   `save()` method.
7. In the plain-Python model, `filter` and `order_by` only record steps; the counter changes from 0 to 1 when the
   list comprehension iterates the query.

## Another worked example

The first example showed **when** a query runs. This one shows **what** is sent. It turns keyword lookups such as
`capacity__gte=100` into SQL with placeholders, which is the job the ORM does for you, and runs it on a real
SQLite database.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE event (title TEXT, capacity INTEGER)")
db.executemany("INSERT INTO event VALUES (?, ?)",
               [("AI Meetup", 120), ("Robot Race", 40), ("Python Night", 200)])

LOOKUPS = {
    "exact": ("= ?", lambda v: v),
    "gte": (">= ?", lambda v: v),
    "lt": ("< ?", lambda v: v),
    "icontains": ("LIKE ?", lambda v: f"%{v}%"),     # SQLite LIKE ignores ASCII case
}

def filter_events(**conditions):
    clauses, params = [], []
    for key, value in conditions.items():
        field, _, lookup = key.partition("__")
        operator, prepare = LOOKUPS[lookup or "exact"]
        clauses.append(f"{field} {operator}")
        params.append(prepare(value))
    sql = "SELECT title FROM event WHERE " + " AND ".join(clauses) + " ORDER BY title"
    print(sql, params)
    return [row[0] for row in db.execute(sql, params)]

print(filter_events(capacity__gte=100))
print(filter_events(title__icontains="python", capacity__lt=500))
print(filter_events(title="'; DROP TABLE event; --"))
print(db.execute("SELECT COUNT(*) FROM event").fetchone()[0])
```

What is new here:

* `partition("__")` splits `capacity__gte` into the field and the lookup; a key without `__` means `exact`.
* The SQL text and the values travel separately. The first call prints
  `SELECT title FROM event WHERE capacity >= ? ORDER BY title [100]` and then `['AI Meetup', 'Python Night']`.
  Two conditions are joined with `AND` and the second result is `['Python Night']`.
* The hostile title is only a value, so it matches nothing (`[]`) and the table survives: the last line is `3`.
  This is why the ORM protects you from SQL injection.
* A real library must never build **field names** from user input, as they are placed in the SQL text. Django
  checks every field name against the model and raises `FieldError` for an unknown one.

## Common mistakes

* **Expecting `get()` to return `None`.** It raises; in views use `get_object_or_404`.
* **Comparing with `=` in lookups the SQL way:** `filter(capacity > 100)` is a Python error. Use
  `capacity__gt=100`.
* **Evaluating twice.** `if qs.count(): for e in qs:` runs two queries; `if qs:` followed by the loop reuses the
  cache. Use `.exists()` when you never need the rows.
* **Forgetting `save()`.** Changing `event.title` does nothing to the database until you save.
* **Using naive datetimes.** With `USE_TZ = True` (the default) use `django.utils.timezone.now()`, not
  `datetime.now()`, or Django warns about naive datetimes.
* **Negative indexing.** `qs[-1]` is not supported; use `order_by("-field").first()` or `.last()`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **One more lookup.** Add `gt` to `LOOKUPS` and print `filter_events(capacity__gt=120)`.
   *Expected:* the SQL line and then `['Python Night']`.
2. **First or None.** Write `first(rows)` that returns the first item or `None`, and print it for `[]` and for
   `["a", "b"]` on one line. *Expected:* `None a`.
3. **A strict get.** Write `get(rows)` that returns the only item, raises `LookupError("does not exist")` for an
   empty list and `LookupError("multiple objects")` for two or more. Call it with `[]` inside `try` and print the
   message. *Expected:* `does not exist`.

If a query returns something odd, print the SQL and the parameters before looking at the data - in Django that is
`print(queryset.query)`.

## Mini assignment

In the Django shell, create two venues and five events (two unpublished). Write queries for: published events
ordered by start time; events at "Main Hall" with capacity at least 100; events whose title contains "night" in any
case; and the number of unpublished events. Print `.query` for each before evaluating it and match the SQL to the
Python. In the runnable example, add an `exclude()` step and check the counter still shows only one execution.

## Summary

* `Model.objects` is the gateway: `all`, `filter`, `exclude`, `order_by`, `get`, `create`, `update`, `delete`.
* QuerySets are lazy and chainable; SQL runs once, when the QuerySet is evaluated.
* Field lookups (`__gte`, `__icontains`, `__in`, `__year`...) express conditions; plain `=` means `exact`.
* `get()` raises on zero or many rows; `filter().first()` returns `None`.
* Next you will follow relations between models without drowning in queries.
