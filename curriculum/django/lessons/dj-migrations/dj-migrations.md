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
  - type: output
    question: A table already has two rows when a migration adds the non-null field capacity with a one-off default of 50. What does this print?
    code: |
      rows = [{"id": 1, "title": "Hack Night"}, {"id": 2, "title": "Career Fair"}]

      def add_field(rows, name, default):
          for row in rows:
              row[name] = default

      add_field(rows, "capacity", 50)
      rows.append({"id": 3, "title": "Robotics Demo", "capacity": 120})
      print([row["capacity"] for row in rows])
    answer: "[50, 50, 120]"
    explanation: The default is used once, to fill the rows that existed when the migration ran. Rows created afterwards bring their own value. That is why a non-null field on a table with data needs a default.
  - type: choice
    question: "A data migration contains `from events.models import Event` and worked today. Six months later it crashes on a fresh database with \"no such column: events_event.ticket_price\". Why?"
    options:
      - "Data migrations can only run once in the lifetime of a project"
      - "The imported class is today's model, with fields that later migrations add; at this point in history the column does not exist yet"
      - "RunPython is not allowed to query the database"
      - "The django_migrations table is full"
    answer: 1
    explanation: A fresh database replays migrations from the start, so the old data migration runs while the table still has the old columns. apps.get_model() returns the model as it was at that migration, so its queries only mention columns that exist.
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

## Another worked example

The first runnable example only moved forwards. Real projects also move **backwards**: you run
`python manage.py migrate events 0001` to undo a change that turned out wrong. This sketch shows what `migrate`
does with a target: every operation knows its opposite, and migrations are undone newest first.

```python
MIGRATIONS = [
    ("0001_initial", ("create", "events_event", ["id", "title"])),
    ("0002_event_capacity", ("add", "events_event", "capacity")),
    ("0003_event_is_online", ("add", "events_event", "is_online")),
]

def forward(schema, op):
    kind, table, arg = op
    if kind == "create":
        schema[table] = list(arg)
    else:
        schema[table].append(arg)

def backward(schema, op):                        # the exact opposite of forward
    kind, table, arg = op
    if kind == "create":
        del schema[table]
    else:
        schema[table].remove(arg)

def migrate(schema, applied, target):
    names = [name for name, _ in MIGRATIONS]
    wanted = names[: names.index(target) + 1]    # everything up to and including the target
    for name, op in MIGRATIONS:                  # forwards: oldest first
        if name in wanted and name not in applied:
            forward(schema, op)
            applied.append(name)
            print(f"Applying events.{name}... OK")
    for name, op in reversed(MIGRATIONS):        # backwards: newest first
        if name not in wanted and name in applied:
            backward(schema, op)
            applied.remove(name)
            print(f"Unapplying events.{name}... OK")

schema, applied = {}, []
migrate(schema, applied, "0003_event_is_online")
migrate(schema, applied, "0001_initial")
print(schema, applied)
migrate(schema, applied, "0002_event_capacity")
print(schema)
```

What is new here:

* `migrate` takes a **target**. The target is the last migration that should stay applied - `migrate events 0001`
  means "go to the state right after 0001", not "undo 0001".
* Every operation has a reverse: `AddField` is undone by removing the column, `CreateModel` by dropping the
  table. Django knows these reverses for schema operations; for `RunPython` you must supply the reverse function
  yourself, which is why the data migration above passes `migrations.RunPython.noop`.
* Rolling back walks the list with `reversed(...)`: 0003 is undone before 0002, because a later migration may
  depend on an earlier one. The second call prints `Unapplying events.0003_event_is_online... OK` and then
  `Unapplying events.0002_event_capacity... OK`.
* Rolling back a column **deletes its data**. After the second call the output is
  `{'events_event': ['id', 'title']} ['0001_initial']`; migrating forwards again brings the column back, but not
  the values that were in it.
* The full output is three `Applying` lines, the two `Unapplying` lines, that state line, then
  `Applying events.0002_event_capacity... OK` and `{'events_event': ['id', 'title', 'capacity']}`.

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

## Try it yourself

Three short drills on the two runnable sketches. Write each one in the Playground, run it, and compare with the
expected result.

1. **A brand-new database.** In the runnable example of the "Code example" section, start with
   `schema, applied = {}, []` and delete the line that creates `events_event` by hand. *Expected:* three
   `Applying` lines for the first call, nothing for the second, and a schema with both tables:
   `events_event` has `['id', 'title', 'slug', 'is_online']`.
2. **Your own `showmigrations`.** For the worked example above, write `showmigrations(applied)` that prints one
   line per migration with `[X]` or `[ ]`. Call it after `migrate(schema, applied, "0002_event_capacity")` on an
   empty database. *Expected:* `[X] 0001_initial`, `[X] 0002_event_capacity`, `[ ] 0003_event_is_online`.
3. **A reversible rename.** Add an operation kind `"rename"` whose argument is a pair such as
   `("title", "name")`, teach `forward` and `backward` to handle it (keep the column in the same position), and
   add `0004_rename_title`. Migrate to 0004, print the columns, migrate back to 0003, print again. *Expected:*
   `['id', 'name', 'capacity', 'is_online']` and then `['id', 'title', 'capacity', 'is_online']`.

If a result differs, print `applied` after every call - most migration confusion disappears once you can see
which migrations the database believes it has run.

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
