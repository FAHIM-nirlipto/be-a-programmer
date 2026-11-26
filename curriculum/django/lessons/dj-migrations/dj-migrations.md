---
id: dj-migrations
title: Migrations
module: dj-migrations
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [dj-orm-relations]
objectives:
  - Explain what a migration file is and why the database schema needs version control.
  - Use makemigrations, migrate, showmigrations and sqlmigrate in the right order.
  - Add a non-nullable field safely with a default, and write a simple data migration.
  - Diagnose "no such table", unapplied migrations and migration conflicts.
challenges: [dj-migrations-ch-no-such-table, dj-migrations-ch-conflict, dj-migrations-ch-dependency-order-mission]
quiz:
  - type: choice
    question: You added a field to Event. Which sequence updates the database?
    options:
      - "python manage.py migrate, then makemigrations"
      - "python manage.py makemigrations, then python manage.py migrate"
      - "python manage.py runserver - it migrates automatically"
      - "python manage.py syncdb"
    answer: 1
    explanation: makemigrations writes a migration file from your model changes; migrate applies unapplied migration files to the database. syncdb was removed many versions ago.
  - type: choice
    question: Where does Django record which migrations have been applied to a database?
    options:
      - "In settings.py"
      - "In the django_migrations table of that database"
      - "In the migration file names"
      - "In __pycache__"
    answer: 1
    explanation: Each applied migration is a row (app, name, applied time) in django_migrations. That is how showmigrations knows what to mark with [X].
  - type: output
    question: What does this print?
    code: |
      applied = {"0001_initial"}
      files = ["0001_initial", "0002_registration", "0003_event_is_online"]
      for name in files:
          print("[X]" if name in applied else "[ ]", name)
    answer: |
      [X] 0001_initial
      [ ] 0002_registration
      [ ] 0003_event_is_online
    explanation: This is the shape of python manage.py showmigrations events. Two migrations are waiting for migrate.
  - type: choice
    question: Two branches each created a 0003 migration depending on 0002. migrate reports "Conflicting migrations detected". What is the usual fix when they change different fields?
    options:
      - "Delete db.sqlite3"
      - "python manage.py makemigrations --merge"
      - "python manage.py migrate --fake"
      - "Rename one file to 0004"
    answer: 1
    explanation: The merge migration depends on both leaves and has no operations, so the graph has one leaf again.
  - type: output
    question: What does this print?
    code: |
      schema = {"events_event": ["id", "title"]}
      ops = [("add", "events_event", "capacity"), ("add", "events_event", "slug"), ("remove", "events_event", "title")]
      for op, table, col in ops:
          if op == "add":
              schema[table].append(col)
          else:
              schema[table].remove(col)
      print(schema["events_event"])
    answer: "['id', 'capacity', 'slug']"
    explanation: Migrations are an ordered list of operations; replaying them in order produces the current schema.
exercise:
  prompt: >
    `makemigrations` compares the fields recorded in the last migration with the fields in models.py and writes
    operations. Implement `diff(old, new)` that returns operation strings: `AddField(<name>)` for fields only in
    `new` (in `new` order), then `RemoveField(<name>)` for fields only in `old` (in `old` order), then
    `AlterField(<name>)` for fields in both whose type changed (in `new` order). Print `No changes detected` when the
    list is empty.
  language: python
  starter: |
    def diff(old, new):
        ops = []
        # TODO: AddField, then RemoveField, then AlterField
        return ops

    def makemigrations(old, new):
        ops = diff(old, new)
        if not ops:
            print("No changes detected")
        for op in ops:
            print("-", op)

    v1 = {"title": "CharField(200)", "slug": "SlugField", "capacity": "IntegerField"}
    v2 = {"title": "CharField(250)", "slug": "SlugField", "capacity": "PositiveIntegerField",
          "is_online": "BooleanField", "ticket_price": "DecimalField"}
    v3 = {"title": "CharField(250)", "slug": "SlugField", "is_online": "BooleanField"}

    makemigrations(v1, v2)
    print("--")
    makemigrations(v2, v3)
    print("--")
    makemigrations(v3, dict(v3))
  expectedOutput: |
    - AddField(is_online)
    - AddField(ticket_price)
    - AlterField(title)
    - AlterField(capacity)
    --
    - RemoveField(capacity)
    - RemoveField(ticket_price)
    --
    No changes detected
  hint: Three list comprehensions over dict keys - `name not in old`, `name not in new`, and `name in old and old[name] != new[name]`.
  solution: |
    def diff(old, new):
        ops = [f"AddField({name})" for name in new if name not in old]
        ops += [f"RemoveField({name})" for name in old if name not in new]
        ops += [f"AlterField({name})" for name in new if name in old and old[name] != new[name]]
        return ops

    def makemigrations(old, new):
        ops = diff(old, new)
        if not ops:
            print("No changes detected")
        for op in ops:
            print("-", op)

    v1 = {"title": "CharField(200)", "slug": "SlugField", "capacity": "IntegerField"}
    v2 = {"title": "CharField(250)", "slug": "SlugField", "capacity": "PositiveIntegerField",
          "is_online": "BooleanField", "ticket_price": "DecimalField"}
    v3 = {"title": "CharField(250)", "slug": "SlugField", "is_online": "BooleanField"}

    makemigrations(v1, v2)
    print("--")
    makemigrations(v2, v3)
    print("--")
    makemigrations(v3, dict(v3))
---

## Why it matters

Your models change all the time: Campus Events will gain registrations, an `is_online` flag, ticket prices,
posters. The database tables must change with them - on your laptop, on your teammate's laptop, on the test
server and in production, each holding different data. Dropping and recreating tables would delete real users'
registrations. **Migrations** are Django's answer: version-controlled, replayable instructions that move any
database from "old schema" to "new schema" without losing data. Interviewers love asking how you fixed a migration
problem, because everybody hits one.

## The simple explanation

* A **migration** is a Python file in `events/migrations/` (`0001_initial.py`, `0002_registration.py`...). It
  holds a list of **operations** such as `CreateModel`, `AddField`, `AlterField`, `RemoveField`, `RunPython`.
* Each migration lists its **dependencies** (the migrations that must run before it). Together they form a graph.
* `python manage.py makemigrations` compares your current models with the state described by existing migration
  files and **writes** a new file. It does not touch the database.
* `python manage.py migrate` **applies** every unapplied migration, in dependency order, and records each one in
  the `django_migrations` table.
* `showmigrations` lists files with `[X]` (applied) or `[ ]`; `sqlmigrate events 0002` prints the SQL a migration
  would run.

Migration files are code: commit them to Git together with the model change that produced them.

## Real-world analogy

Think of a building's renovation log. The building (the database) is never rebuilt from scratch; instead every
change is written as a numbered work order: "1: build ground floor", "2: add a registration desk to room 3",
"3: widen the door". Each order says which earlier orders must be finished first. A new branch office can be
built by following all orders from the start, while the old office just carries out the ones not yet ticked off
in its log book (`django_migrations`).

## Code example

After adding `Registration` to `events/models.py`:

```bash
python manage.py makemigrations events
#   Migrations for 'events':
#     events/migrations/0002_registration.py
#       + Create model Registration
python manage.py sqlmigrate events 0002    # inspect the SQL (optional)
python manage.py migrate
#   Applying events.0002_registration... OK
python manage.py showmigrations events
#   events
#    [X] 0001_initial
#    [X] 0002_registration
```

The generated file (shortened):

```python norun
# events/migrations/0002_registration.py
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("events", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Registration",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("registered_at", models.DateTimeField(auto_now_add=True)),
                ("event", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                                            related_name="registrations", to="events.event")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                                           related_name="registrations", to=settings.AUTH_USER_MODEL)),
            ],
            options={"constraints": [models.UniqueConstraint(fields=("event", "user"), name="unique_registration")]},
        ),
    ]
```

A **data migration** fills or fixes data. Create an empty one with
`python manage.py makemigrations events --empty --name fill_slugs` and add a function:

```python norun
# events/migrations/0004_fill_slugs.py
from django.db import migrations
from django.utils.text import slugify


def fill_slugs(apps, schema_editor):
    Event = apps.get_model("events", "Event")      # historical model, not a direct import
    for event in Event.objects.filter(slug=""):
        event.slug = slugify(event.title)
        event.save(update_fields=["slug"])


class Migration(migrations.Migration):
    dependencies = [("events", "0003_event_is_online")]
    operations = [migrations.RunPython(fill_slugs, migrations.RunPython.noop)]
```

The core idea, runnable: replay operations and keep an "applied" log.

```python
MIGRATIONS = [
    ("0001_initial", [("create", "events_event", ["id", "title", "slug"])]),
    ("0002_registration", [("create", "events_registration", ["id", "event_id", "user_id"])]),
    ("0003_event_is_online", [("add", "events_event", "is_online")]),
]

def migrate(schema, applied):
    for name, operations in MIGRATIONS:
        if name in applied:
            continue
        for op in operations:
            if op[0] == "create":
                schema[op[1]] = list(op[2])
            elif op[0] == "add":
                schema[op[1]].append(op[2])
        applied.append(name)          # like a row in django_migrations
        print(f"Applying events.{name}... OK")

schema, applied = {}, ["0001_initial"]
schema["events_event"] = ["id", "title", "slug"]   # this database already ran 0001
migrate(schema, applied)
migrate(schema, applied)                           # second run: nothing to do
print(schema)
```

## Step-by-step walkthrough

1. `makemigrations` noticed a new model and wrote `CreateModel`. It added a dependency on `0001_initial` (the
   ForeignKey targets `Event`) and on the user model.
2. `migrate` looked in `django_migrations`, saw 0002 missing, ran its SQL and recorded it. Running `migrate`
   again does nothing - exactly like the second call in the runnable example.
3. A data migration uses `apps.get_model()` so it sees the model *as it was at that point in history*, not the
   current class, which may have fields that do not exist yet.
4. `RunPython(forward, migrations.RunPython.noop)` makes the migration reversible:
   `python manage.py migrate events 0003` rolls back to 0003.
5. Adding a non-null field to a table with rows: `makemigrations` asks for a one-off default, or you give the
   field `default=...`. Otherwise the database could not fill existing rows.

## Common mistakes

* **`OperationalError: no such table` / `no such column`.** A migration was never created or never applied. Check
  with `showmigrations`, then run `makemigrations` and/or `migrate`.
* **Forgetting to commit migration files.** Your teammate's database never gets the change.
* **Editing a migration that has already been applied elsewhere.** Write a new migration instead.
* **Conflicting migrations** after merging branches (two leaf nodes). Use `makemigrations --merge` when the
  changes are independent.
* **Importing models directly in a data migration.** Use `apps.get_model()`.
* **Deleting migrations and the database to "fix" things.** Acceptable on day one of a toy project, never once
  real data exists.
* **`migrate --fake` as a shortcut.** It marks migrations applied without running them; use it only when the
  schema already matches, e.g. adopting an existing database.

## Mini assignment

Add `is_online = models.BooleanField(default=False)` to `Event`, run `makemigrations`, read the file, then
`sqlmigrate` and `migrate`. Roll back with `python manage.py migrate events 0002` and forward again. Then write a
data migration that sets `is_online=True` for events whose venue name contains "Zoom". In the runnable example,
add a migration `0004_event_capacity` and a `"remove"` operation type.

## Summary

* Migrations are version control for your schema: ordered, dependency-linked operation files in Git.
* `makemigrations` writes files from model changes; `migrate` applies them and records them in `django_migrations`.
* `showmigrations` and `sqlmigrate` let you inspect before you act.
* Data migrations use `RunPython` and `apps.get_model()`.
* "no such table" means not created/applied; "conflicting migrations" means two leaves - merge them.
* Next: collecting and validating user input with **forms**.
