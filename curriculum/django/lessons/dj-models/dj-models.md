---
id: dj-models
title: Models and Fields
module: dj-models
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [dj-templates]
objectives:
  - Describe a database table as a Django model class with typed fields.
  - Choose between CharField, TextField, SlugField, IntegerField, BooleanField, DateTimeField and ForeignKey.
  - Use null, blank, default, unique, choices and on_delete deliberately.
  - Add Meta options, constraints and a __str__ method to a model.
challenges: [dj-models-ch-on-delete]
quiz:
  - type: choice
    question: Which field type fits an event description that can be several paragraphs long?
    options: ["CharField(max_length=200)", "TextField()", "SlugField()", "BinaryField()"]
    answer: 1
    explanation: TextField has no length limit and renders as a textarea in forms. CharField needs max_length and is meant for short text.
  - type: choice
    question: What is the difference between blank=True and null=True?
    options:
      - "They are the same thing"
      - "blank affects validation (forms may leave it empty); null allows NULL in the database column"
      - "blank allows NULL in the database; null allows empty forms"
      - "null=True is required for every CharField"
    answer: 1
    explanation: blank is about validation, null is about storage. For text fields Django prefers blank=True with an empty string instead of NULL.
  - type: output
    question: Django names the table <app_label>_<model name in lowercase>. What does this print?
    code: |
      def table_name(app_label, model):
          return f"{app_label}_{model.lower()}"
      print(table_name("events", "Registration"))
    answer: "events_registration"
    explanation: That is the default db_table; you can override it with class Meta db_table = "...", but rarely need to.
  - type: choice
    question: Event.venue is ForeignKey(Venue, on_delete=models.PROTECT). What happens when you delete a venue that still has events?
    options:
      - "The events are deleted too"
      - "The events' venue becomes NULL"
      - "ProtectedError is raised and nothing is deleted"
      - "The venue is deleted and events keep a broken id"
    answer: 2
    explanation: PROTECT blocks the delete while referencing rows exist. CASCADE would delete the events; SET_NULL would need null=True.
  - type: output
    question: What does this print?
    code: |
      from dataclasses import dataclass, field
      @dataclass
      class Event:
          title: str
          capacity: int = 50
          tags: list = field(default_factory=list)
      e = Event("Robot Race")
      print(e.capacity, e.tags)
    answer: "50 []"
    explanation: Like default=50 on a Django field, the dataclass default fills in a value the caller did not give.
  - type: output
    question: What does this print?
    code: |
      CHOICES = [("talk", "Talk"), ("workshop", "Workshop")]
      labels = dict(CHOICES)
      print(labels["workshop"], "social" in labels)
    answer: "Workshop False"
    explanation: A choices list pairs the stored value with a readable label. A value that is not in the list, such as social here, fails model validation; get_FOO_display() returns the label of a stored value.
  - type: choice
    question: You call Event.objects.create(...) with a category that is not in choices. What happens?
    options:
      - "The database always rejects the row"
      - "It is saved, because choices are checked by full_clean() and forms, not by save()"
      - "Django silently replaces it with the default"
      - "The server stops"
    answer: 1
    explanation: save() and create() do not run model validation. Call full_clean(), use a form, or add a CheckConstraint when the database itself must refuse bad values.
exercise:
  prompt: >
    `create_table_sql()` turns a simple model description into SQL, like `python manage.py sqlmigrate` shows you.
    It currently ignores the `unique` and `null` options. Make it add ` UNIQUE` for unique fields and ` NOT NULL`
    for fields that do not allow null, in that order (NOT NULL first), so the printed SQL matches exactly.
  language: python
  starter: |
    TYPES = {"char": "varchar({max_length})", "slug": "varchar({max_length})", "int": "integer", "bool": "bool"}

    def column_sql(name, spec):
        sql_type = TYPES[spec["type"]].format(**spec)
        sql = f'"{name}" {sql_type}'
        # TODO: NOT NULL unless spec.get("null"), then UNIQUE if spec.get("unique")
        return sql

    def create_table_sql(table, fields):
        cols = ['"id" integer NOT NULL PRIMARY KEY AUTOINCREMENT']
        cols += [column_sql(name, spec) for name, spec in fields.items()]
        return f'CREATE TABLE "{table}" ({", ".join(cols)});'

    EVENT = {
        "title": {"type": "char", "max_length": 200},
        "slug": {"type": "slug", "max_length": 50, "unique": True},
        "capacity": {"type": "int"},
        "rating": {"type": "int", "null": True},
    }
    print(create_table_sql("events_event", EVENT))
  expectedOutput: 'CREATE TABLE "events_event" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "title" varchar(200) NOT NULL, "slug" varchar(50) NOT NULL UNIQUE, "capacity" integer NOT NULL, "rating" integer);'
  hint: Two if-statements that append text to sql. A field allows NULL only when spec.get("null") is truthy.
  solution: |
    TYPES = {"char": "varchar({max_length})", "slug": "varchar({max_length})", "int": "integer", "bool": "bool"}

    def column_sql(name, spec):
        sql_type = TYPES[spec["type"]].format(**spec)
        sql = f'"{name}" {sql_type}'
        if not spec.get("null"):
            sql += " NOT NULL"
        if spec.get("unique"):
            sql += " UNIQUE"
        return sql

    def create_table_sql(table, fields):
        cols = ['"id" integer NOT NULL PRIMARY KEY AUTOINCREMENT']
        cols += [column_sql(name, spec) for name, spec in fields.items()]
        return f'CREATE TABLE "{table}" ({", ".join(cols)});'

    EVENT = {
        "title": {"type": "char", "max_length": 200},
        "slug": {"type": "slug", "max_length": 50, "unique": True},
        "capacity": {"type": "int"},
        "rating": {"type": "int", "null": True},
    }
    print(create_table_sql("events_event", EVENT))
---

## Why it matters

Campus Events has to remember venues, events and who registered for what - and still remember them after the
server restarts. That means a database. A Django **model** is a Python class that describes one kind of thing you
store. From that one description Django creates the table (through migrations), validates form input, builds the
admin pages and generates every SQL query you will run. Get the model right and the rest of the app follows;
get it wrong and you will be writing data fixes for months.

## The simple explanation

* A **model** is a class that inherits from `django.db.models.Model`. One model = one table.
* Each **field** (class attribute) = one column. The field class decides the column type and the validation:
  `CharField` (short text, needs `max_length`), `TextField` (long text), `SlugField` (URL-friendly text),
  `PositiveIntegerField`, `BooleanField`, `DateTimeField`, `DecimalField` (money), `EmailField`...
* Each **object** (instance) = one row.
* Django adds an `id` primary key automatically. Its type comes from `DEFAULT_AUTO_FIELD` in settings; new
  projects use `BigAutoField`.

Important field options:

| Option | Meaning |
|---|---|
| `default=50` | value used when none is given |
| `blank=True` | forms and `full_clean()` accept an empty value |
| `null=True` | the database column accepts `NULL` (avoid on text fields) |
| `unique=True` | the database rejects duplicates |
| `choices=[...]` | limit values to a list; forms show a select box |
| `auto_now_add=True` | set once to "now" when the row is created |

A **ForeignKey** links one row to another ("each event happens at one venue"). It requires `on_delete`, which
says what happens to the event when its venue is deleted: `CASCADE` (delete it too), `PROTECT` (refuse),
`SET_NULL` (needs `null=True`), and a few more.

## Real-world analogy

A model is the printed template of a registration card in the campus office: it has labelled boxes ("Title -
max 200 letters", "Starts at - date and time", "Venue - must be one of our rooms"). The filing cabinet drawer for
those cards is the table. Each filled-in card is a row. The rule "a card for an event must name an existing
room, and you cannot throw a room's card away while events still point to it" is a foreign key with `PROTECT`.

## Code example

```python norun
# events/models.py
from django.conf import settings
from django.db import models
from django.urls import reverse


class Venue(models.Model):
    name = models.CharField(max_length=120)
    building = models.CharField(max_length=120, blank=True)
    capacity = models.PositiveIntegerField()

    def __str__(self):
        return self.name


class Event(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    venue = models.ForeignKey(Venue, on_delete=models.PROTECT, related_name="events")
    starts_at = models.DateTimeField()
    capacity = models.PositiveIntegerField(default=50)
    is_published = models.BooleanField(default=False)
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="organized_events"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["starts_at"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("events:detail", kwargs={"slug": self.slug})


class Registration(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="registrations")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="registrations"
    )
    registered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["event", "user"], name="unique_registration"),
        ]

    def __str__(self):
        return f"{self.user} -> {self.event}"
```

```bash
python manage.py makemigrations events      # write events/migrations/0001_initial.py
python manage.py sqlmigrate events 0001     # show the SQL it will run (nothing is executed)
python manage.py migrate                    # create the tables
```

The idea behind `sqlmigrate`, runnable with the standard library's SQLite:

```python
import sqlite3

ddl = """
CREATE TABLE events_venue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(120) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity >= 0)
);
CREATE TABLE events_event (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(50) NOT NULL UNIQUE,
    capacity INTEGER NOT NULL DEFAULT 50,
    venue_id INTEGER NOT NULL REFERENCES events_venue(id)
);
"""
db = sqlite3.connect(":memory:")
db.executescript(ddl)
db.execute("INSERT INTO events_venue (name, capacity) VALUES ('Main Hall', 300)")
db.execute("INSERT INTO events_event (title, slug, venue_id) VALUES ('AI Meetup', 'ai-meetup', 1)")
print(db.execute("SELECT title, capacity, venue_id FROM events_event").fetchall())
try:
    db.execute("INSERT INTO events_event (title, slug, venue_id) VALUES ('Copy', 'ai-meetup', 1)")
except sqlite3.IntegrityError as exc:
    print("IntegrityError:", exc)
```

## Step-by-step walkthrough

1. `Venue` has no relations; `__str__` makes it show as "Main Hall" in the shell and admin instead of
   "Venue object (1)".
2. `Event.slug` is `unique=True`, so the database itself refuses a second `ai-meetup` - the runnable example shows
   the `IntegrityError` you would get.
3. `Event.venue` becomes a column named `venue_id`. `related_name="events"` lets you write `venue.events.all()`
   from the other side (next lessons).
4. `organizer` points at `settings.AUTH_USER_MODEL` rather than importing `User` directly, so the code keeps
   working if the project later swaps in a custom user model.
5. `class Meta` holds table-level options: default `ordering`, and a `UniqueConstraint` that stops one user
   registering twice for the same event - enforced by the database, not just by Python.
6. `get_absolute_url()` gives every event a canonical URL; templates and the admin's "View on site" use it.
7. Nothing reaches the database until you run `makemigrations` and `migrate`.

## Another worked example

The first program showed one unique column. Registrations need more: a pair of columns that must be unique
**together**, a list of allowed values, and a decision about what happens to registrations when their event is
deleted. Here is how a database enforces those rules.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE event (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE registration (
    id INTEGER PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES event(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'waiting')),
    UNIQUE (event_id, username)
);
""")
db.execute("INSERT INTO event VALUES (1, 'AI Meetup'), (2, 'Robot Race')")

def register(event_id, username, status="confirmed"):
    try:
        db.execute("INSERT INTO registration (event_id, username, status) VALUES (?, ?, ?)",
                   (event_id, username, status))
        return "saved"
    except sqlite3.IntegrityError as exc:
        return str(exc).split(" constraint")[0] + " refused"

print(register(1, "rina"))
print(register(2, "rina"))
print(register(1, "rina"))
print(register(1, "sami", "maybe"))
print(register(9, "sami"))
db.execute("DELETE FROM event WHERE id = 1")
print(db.execute("SELECT event_id, username FROM registration").fetchall())
```

What is new here:

* `UNIQUE (event_id, username)` is what `UniqueConstraint(fields=["event", "user"])` creates. Rina may register
  for two different events (`saved`, `saved`) but not twice for one (`UNIQUE refused`).
* `CHECK` refuses a value outside the list and prints `CHECK refused`; the foreign key refuses an event that does
  not exist and prints `FOREIGN KEY refused`.
* Deleting event 1 removes its registrations too, so the last line is `[(2, 'rina')]`.
* One difference from real Django: `on_delete` is normally carried out by Django itself in Python rather than by an
  `ON DELETE` clause in the table, but the result you see is the same.

## Common mistakes

* **Leaving out `max_length` on `CharField`.** MySQL, MariaDB and Oracle reject it with a system check error
  (`fields.E120`), while PostgreSQL and, from Django 5.2, SQLite allow an unlimited column - so the mistake can stay
  hidden until you change database. Give short text a limit.
* **`null=True` on text fields.** Now "no value" can be `NULL` *or* `""`. Use `blank=True` alone.
* **Using `FloatField` for money.** Use `DecimalField(max_digits=..., decimal_places=2)`.
* **Picking `CASCADE` without thinking.** Deleting one venue should not silently wipe a semester of events; that
  is why Campus Events uses `PROTECT` there.
* **Changing models but not running `makemigrations`.** The code and the database drift apart and you get
  "no such column" errors.
* **Importing `django.contrib.auth.models.User` in models** instead of `settings.AUTH_USER_MODEL`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Count the rows.** In the code example, print the number of rows in `events_event` after both insert attempts.
   *Expected:* `1`.
2. **Table names.** With the `table_name` function from the quiz idea, print the default table name for app
   `events` and model `Venue`. *Expected:* `events_venue`.
3. **Validate before saving.** Write `validate(event)` that returns a list of error messages for a dictionary:
   `title required` when the title is empty and `capacity must be positive` when capacity is below 1. Print it for
   `{"title": "", "capacity": 0}`. *Expected:* `['title required', 'capacity must be positive']`.

If an `IntegrityError` surprises you, read its message to the end - SQLite names the constraint type and usually
the columns involved.

## Mini assignment

Add a `category` field to `Event` with `choices` (`talk`, `workshop`, `social`) and a default of `talk`, plus an
optional `ticket_price` `DecimalField`. Run `makemigrations` and `sqlmigrate` and read the SQL. In the runnable
example, add a `CHECK` on `events_event.capacity` and prove that inserting `-5` raises `IntegrityError`.

## Summary

* A model class = a table; fields = columns; instances = rows; Django adds the `id`.
* Field type and options (`max_length`, `blank`, `null`, `default`, `unique`, `choices`) describe both storage
  and validation.
* `ForeignKey` needs `on_delete`; choose `CASCADE`, `PROTECT` or `SET_NULL` on purpose.
* Use `Meta` for ordering and constraints, `__str__` for readable objects, `AUTH_USER_MODEL` for users.
* Next you will read and write these rows with the **ORM**.
