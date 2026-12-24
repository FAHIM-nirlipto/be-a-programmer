---
id: dj-orm-relations
title: "ORM Relations: ForeignKeys, Reverse Lookups and N+1"
module: dj-orm
order: 2
difficulty: intermediate
minutes: 50
language: python
prerequisites: [dj-orm-querying-basics]
objectives:
  - Follow a ForeignKey forwards (event.venue) and backwards (venue.events.all()).
  - Filter across relations with double underscores, e.g. venue__name or registrations__user.
  - Recognise the N+1 query problem in views and templates.
  - Fix it with select_related for ForeignKeys and prefetch_related for reverse and many-to-many relations.
challenges: [dj-orm-ch-n-plus-one]
quiz:
  - type: choice
    question: Event has venue = ForeignKey(Venue, related_name="events"). How do you get all events of a venue object hall?
    options: ["hall.event_set.all()", "hall.events.all()", "Event.objects.get(venue=hall)", "hall.venue.events"]
    answer: 1
    explanation: related_name="events" names the reverse manager. Without related_name it would be hall.event_set.
  - type: choice
    question: Which query returns events held in a building called "A"?
    options:
      - "Event.objects.filter(venue.building=\"A\")"
      - "Event.objects.filter(venue__building=\"A\")"
      - "Event.objects.filter(building=\"A\")"
      - "Venue.objects.filter(events=\"A\")"
    answer: 1
    explanation: A double underscore follows the relation; Django adds the JOIN for you.
  - type: output
    question: Each lookup of a missing related object costs one query. What does this print?
    code: |
      queries = 1          # the list of events
      events = ["a", "b", "c", "d", "e"]
      for e in events:
          queries += 1     # event.venue loaded on demand
      print(queries)
    answer: "6"
    explanation: 1 query for the list + N for the related objects = N+1.
  - type: choice
    question: Which tool fits each relation?
    options:
      - "select_related for reverse relations, prefetch_related for ForeignKey"
      - "select_related for ForeignKey/OneToOne (SQL JOIN), prefetch_related for reverse FK and ManyToMany (a second query with IN)"
      - "Both do exactly the same thing"
      - "Only prefetch_related works on SQLite"
    answer: 1
    explanation: select_related joins in the same SELECT; prefetch_related runs one extra query per relation and joins the results in Python.
  - type: output
    question: What does this print?
    code: |
      regs = [(1, "rina"), (2, "karim"), (1, "tania")]
      by_event = {}
      for event_id, user in regs:
          by_event.setdefault(event_id, []).append(user)
      print(by_event)
    answer: "{1: ['rina', 'tania'], 2: ['karim']}"
    explanation: This grouping step is what prefetch_related does in Python after its single IN query.
  - type: output
    question: A JOIN across a "many" relation repeats rows. What does this print?
    code: |
      registrations = [(1, "rina"), (1, "rafi"), (2, "rina")]
      event_ids = [event_id for event_id, user in registrations if user.startswith("r")]
      print(event_ids, sorted(set(event_ids)))
    answer: "[1, 1, 2] [1, 2]"
    explanation: Event 1 matches twice because two of its registrations match. In the ORM, .distinct() removes the repeated event.
  - type: choice
    question: A list page prints only event titles and venue ids. Which statement is right?
    options:
      - "select_related(\"venue\") is required"
      - "event.venue_id is already on the event row, so no extra query or JOIN is needed"
      - "prefetch_related(\"venue_id\") is required"
      - "Reading event.venue_id costs one query per event"
    answer: 1
    explanation: The foreign key column is part of the event table. Only reading a field of the related object, such as event.venue.name, needs the venue row.
exercise:
  prompt: >
    The report below loads registrations once per event - an N+1 pattern - and prints `queries: 4`. Rewrite
    `report()` so it loads all registrations in ONE extra query using the `event_id__in` filter (like
    prefetch_related), groups them in Python, and prints the same lines followed by `queries: 2`.
  language: python
  starter: |
    EVENTS = [{"id": 1, "title": "AI Meetup"}, {"id": 2, "title": "Robot Race"}, {"id": 3, "title": "Chess Night"}]
    REGISTRATIONS = [
        {"event_id": 1, "user": "rina"}, {"event_id": 2, "user": "karim"},
        {"event_id": 1, "user": "tania"}, {"event_id": 1, "user": "omar"},
    ]
    queries = 0

    def query(rows, **where):
        """Fake database: supports field=value and field__in=[...]. Each call is one query."""
        global queries
        queries += 1
        result = []
        for row in rows:
            ok = True
            for key, value in where.items():
                if key.endswith("__in"):
                    ok = ok and row[key[:-4]] in value
                else:
                    ok = ok and row[key] == value
            if ok:
                result.append(row)
        return result

    def report():
        events = query(EVENTS)
        for event in events:
            regs = query(REGISTRATIONS, event_id=event["id"])
            print(f"{event['title']}: {len(regs)}")

    report()
    print("queries:", queries)
  expectedOutput: |
    AI Meetup: 3
    Robot Race: 1
    Chess Night: 0
    queries: 2
  hint: Collect the ids first, call query(REGISTRATIONS, event_id__in=ids) once, build a dict event_id -> list with setdefault, then use dict.get(id, []) in the loop.
  solution: |
    EVENTS = [{"id": 1, "title": "AI Meetup"}, {"id": 2, "title": "Robot Race"}, {"id": 3, "title": "Chess Night"}]
    REGISTRATIONS = [
        {"event_id": 1, "user": "rina"}, {"event_id": 2, "user": "karim"},
        {"event_id": 1, "user": "tania"}, {"event_id": 1, "user": "omar"},
    ]
    queries = 0

    def query(rows, **where):
        """Fake database: supports field=value and field__in=[...]. Each call is one query."""
        global queries
        queries += 1
        result = []
        for row in rows:
            ok = True
            for key, value in where.items():
                if key.endswith("__in"):
                    ok = ok and row[key[:-4]] in value
                else:
                    ok = ok and row[key] == value
            if ok:
                result.append(row)
        return result

    def report():
        events = query(EVENTS)
        ids = [event["id"] for event in events]
        by_event = {}
        for reg in query(REGISTRATIONS, event_id__in=ids):
            by_event.setdefault(reg["event_id"], []).append(reg)
        for event in events:
            print(f"{event['title']}: {len(by_event.get(event['id'], []))}")

    report()
    print("queries:", queries)
---

## Why it matters

Real data is connected: an event happens at a venue, is run by an organiser, and has many registrations. The ORM
lets you walk those connections with plain attribute access - which is wonderful, and also the source of the most
common Django performance bug. A page that runs 3 queries in development can run 300 in production, because each
`event.venue` in a loop quietly asks the database again. Recruiters and senior reviewers check for exactly this
**N+1 problem**, so learn to see it now.

## The simple explanation

**Forwards.** `Event.venue` is a ForeignKey. `event.venue` returns the `Venue` object; Django loads it on first
access (one query) and then caches it on that event. `event.venue_id` is the raw id and costs nothing.

**Backwards.** Every ForeignKey also creates a **reverse manager** on the other model. Because Campus Events uses
`related_name="events"`, a venue has `venue.events.all()`; an event has `event.registrations.all()` and a user has
`user.registrations.all()`. Without `related_name` the names would be `event_set` and `registration_set`.

**Across relations in queries.** Double underscores walk relations inside `filter()`:

```python norun
Event.objects.filter(venue__name="Main Hall")                 # JOIN events_venue
Event.objects.filter(registrations__user__username="rina")     # events Rina registered for
Venue.objects.filter(events__is_published=True).distinct()     # venues with a published event
```

**N+1.** One query fetches N events; then the loop triggers one more query per event for a related object: N+1
in total. The fixes:

* `select_related("venue", "organizer")` - for ForeignKey and OneToOne: a SQL **JOIN**, everything in one query.
* `prefetch_related("registrations")` - for reverse ForeignKeys and ManyToMany: **one extra query** with
  `WHERE event_id IN (...)`, then Django matches the rows to the events in Python.

## Real-world analogy

You are a teacher handing back 30 exam papers and need each student's seat number. N+1 is walking to the office
30 times, asking for one student each time. `select_related` is getting a class list that already has the seat
number printed next to each name. `prefetch_related` is one trip to the office with all 30 names on a slip,
coming back with a stack of cards you then sort onto the right desks.

## Code example

The Campus Events list view, before and after:

```python norun
# events/views.py
from django.db.models import Count
from django.shortcuts import render

from .models import Event


def event_list(request):
    # Before: 1 query + 1 per event for venue + 1 per event for organizer
    # events = Event.objects.filter(is_published=True)

    events = (
        Event.objects.filter(is_published=True)
        .select_related("venue", "organizer")          # JOIN: venue and organizer in the same row
        .prefetch_related("registrations__user")       # 2 extra queries in total, not per event
        .annotate(num_registrations=Count("registrations"))
        .order_by("starts_at")
    )
    return render(request, "events/event_list.html", {"events": events})
```

You can watch the queries in the shell with `from django.db import connection` and `len(connection.queries)`
(with `DEBUG = True`), or with Django Debug Toolbar. Here is the same experiment with the standard library's
SQLite, counting every statement:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE venue (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE event (id INTEGER PRIMARY KEY, title TEXT, venue_id INTEGER REFERENCES venue(id));
INSERT INTO venue VALUES (1, 'Main Hall'), (2, 'Lab 2');
INSERT INTO event VALUES (1, 'AI Meetup', 1), (2, 'Robot Race', 2), (3, 'Startup Fair', 1), (4, 'Chess Night', 2);
""")
count = 0
def run(sql, params=()):
    global count
    count += 1
    return db.execute(sql, params).fetchall()

# N+1: the default, lazy way
count = 0
for event_id, title, venue_id in run("SELECT id, title, venue_id FROM event"):
    venue = run("SELECT name FROM venue WHERE id = ?", (venue_id,))[0][0]
print("lazy loading:", count, "queries")

# select_related: one JOIN
count = 0
rows = run("SELECT event.title, venue.name FROM event JOIN venue ON venue.id = event.venue_id")
print("select_related:", count, "query", rows[0])

# prefetch_related style: one query for events, one IN query for venues
count = 0
events = run("SELECT id, title, venue_id FROM event")
ids = sorted({e[2] for e in events})
venues = dict(run(f"SELECT id, name FROM venue WHERE id IN ({','.join('?' * len(ids))})", ids))
print("prefetch:", count, "queries", [(t, venues[v]) for _, t, v in events][:2])
```

## Step-by-step walkthrough

1. The lazy loop runs 1 query for the events and 1 for each event's venue: 4 events give 5 queries. With 500
   events it would be 501.
2. The JOIN version asks the database to combine the tables, so all data arrives in one result set. That is what
   `select_related("venue")` generates. It works only for "single object" relations (ForeignKey, OneToOne) because
   a JOIN on a "many" side would duplicate event rows.
3. The prefetch version runs exactly two queries no matter how many events there are: one for events, one for all
   needed venues with `IN (...)`, then matches them with a dict. Django's `prefetch_related` does the same for
   reverse relations like `registrations` and for ManyToMany fields.
4. In the real view, `annotate(num_registrations=Count("registrations"))` lets the template show a count without
   any query per event - `{{ event.num_registrations }}` instead of `{{ event.registrations.count }}`.
5. Prefetched data is used by `.all()`. Calling `.filter()` on a prefetched relation starts a **new** query, so
   filter in the `Prefetch()` object instead (a topic for the Database Optimization module).

## Another worked example

The first program counted queries. This one is about getting the **right rows** across a relation: which events
have a registration from someone whose name starts with "r", and how many people are registered for every event,
including events with nobody.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE event (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE registration (event_id INTEGER, username TEXT);
INSERT INTO event VALUES (1, 'AI Meetup'), (2, 'Robot Race'), (3, 'Chess Night');
INSERT INTO registration VALUES (1, 'rina'), (1, 'rafi'), (1, 'omar'), (2, 'rina');
""")

def titles(sql):
    return [row[0] for row in db.execute(sql)]

join = ("FROM event JOIN registration r ON r.event_id = event.id "
        "WHERE r.username LIKE 'r%' ORDER BY event.title")
print(titles("SELECT event.title " + join))
print(titles("SELECT DISTINCT event.title " + join))

COUNTS = """
SELECT event.title, COUNT(r.username)
FROM event LEFT JOIN registration r ON r.event_id = event.id
GROUP BY event.id ORDER BY event.id
"""
for title, total in db.execute(COUNTS):
    print(title, total)
print(len(db.execute(COUNTS.replace("LEFT JOIN", "JOIN")).fetchall()), "events with an inner join")
```

What is new here:

* Joining a "many" side repeats the event once per matching registration. The first line is
  `['AI Meetup', 'AI Meetup', 'Robot Race']`. With `DISTINCT` (the ORM's `.distinct()`) each title appears once:
  `['AI Meetup', 'Robot Race']`.
* `LEFT JOIN` with `GROUP BY` and `COUNT` is what `annotate(Count("registrations"))` produces. The next lines are
  `AI Meetup 3`, `Robot Race 1` and `Chess Night 0`.
* `COUNT(r.username)` counts only real registrations; `COUNT(*)` would report 1 for the empty Chess Night.
* An inner `JOIN` silently drops events with no registrations, so the last line is `2 events with an inner join`.
  When a row is mysteriously missing from a report, check the join type.

## Common mistakes

* **N+1 hidden in templates.** `{{ event.venue.name }}` inside `{% for %}` is the same lazy access as in Python.
  Check the query count of every list page.
* **`select_related("registrations")`.** It raises `FieldError: Invalid field name(s) given in select_related:
  'registrations'` because it is a reverse relation. Use `prefetch_related`.
* **Using `event_set` when a `related_name` exists.** The default name disappears once you set `related_name`.
* **Duplicates from multi-valued joins.** `filter(registrations__user__username__startswith="r")` can return the
  same event several times; add `.distinct()`.
* **Over-fetching.** Joining five relations you never display makes the query slower. Fetch what the page shows.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Raise the count.** In the first program, add a fifth event held in `Lab 2` and run the lazy loop again.
   *Expected:* `lazy loading: 6 queries`.
2. **Group by venue.** Using the same tables, write one SQL query that prints each venue name with its number of
   events. *Expected:* `Main Hall 2` and `Lab 2 2` (with the original four events).
3. **Prefetch by hand.** From a list of `(event_id, username)` pairs, build a dictionary of event id to number of
   users, using a single loop, for `[(1, "a"), (2, "b"), (1, "c")]`. *Expected:* `{1: 2, 2: 1}`.

If a page feels slow, count its queries before changing anything - the number usually tells you which relation
you forgot.

## Mini assignment

Create 3 venues, 20 events and 50 registrations with a short shell script. In the shell, print
`len(connection.queries)` after rendering a loop that prints each event's venue name and registration count -
first with a plain `filter()`, then with `select_related` + `annotate`. In the runnable example, add an `organizer`
table and make the lazy loop load the organiser too: predict the query count before you run it.

## Summary

* `event.venue` goes forwards; `venue.events.all()` goes backwards via `related_name`.
* `field__related_field` filters across relations; Django writes the JOINs.
* N+1 = one query for the list + one per row for related data; it hides in loops and templates.
* `select_related` (JOIN) for ForeignKey/OneToOne, `prefetch_related` (second query with IN) for reverse FK and
  ManyToMany, `annotate(Count(...))` for counts.
* Next: **migrations**, the safe way to change the tables behind these models.
