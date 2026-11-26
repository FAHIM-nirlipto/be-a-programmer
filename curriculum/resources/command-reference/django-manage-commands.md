---
id: django-manage-commands
title: Django manage.py Command Reference
category: command-reference
tracks: [django]
languages: [bash, python]
summary: The django-admin and manage.py commands you use every day - project setup, migrations, users, static files, testing and debugging - with what each one really does.
---

# Django `manage.py` command reference

`django-admin` is installed with Django and works anywhere. `manage.py` is created inside every project and does the
same thing, **plus** it sets `DJANGO_SETTINGS_MODULE` to your project's settings first. Inside a project, always use
`python manage.py ...`. Examples use the Campus Events project (`campus` settings package, `events` app) and
Django 5.2 LTS; anything different in 6.x is noted.

Tip: `python manage.py help` lists every command, including the ones added by installed apps, and
`python manage.py help <command>` shows all options of one command.

## Starting a project

| Command | What it does |
|---|---|
| `python -m venv .venv` | Create a virtual environment (activate it with `source .venv/bin/activate` or `.venv\Scripts\activate`). |
| `python -m pip install "django~=5.2"` | Install the latest 5.2.x LTS release. Django 6.0 requires Python 3.12+. |
| `django-admin startproject campus .` | Create `manage.py` and the `campus/` settings package **in the current folder** (note the dot - without it you get an extra nested folder). |
| `python manage.py startapp events` | Create the `events/` app (models, views, admin, apps, tests, migrations). Then add `"events"` to `INSTALLED_APPS`. |
| `python manage.py runserver` | Development server on http://127.0.0.1:8000/ with auto-reload. Never use it in production. |
| `python manage.py runserver 0.0.0.0:8080` | Listen on all interfaces, port 8080 (for a phone on the same network - also add the host to `ALLOWED_HOSTS`). |
| `python manage.py check` | Run the system check framework (bad settings, model and admin mistakes) without starting the server. |
| `python manage.py check --deploy` | Extra security checks for production settings (`DEBUG`, `SECURE_*`, cookies, `SECRET_KEY`). |
| `python manage.py version` | Print the installed Django version. |

## Migrations

```text
models.py  --makemigrations-->  events/migrations/000N_*.py  --migrate-->  database tables
 (Python)                         (version-controlled files)              (+ row in django_migrations)
```

| Command | What it does |
|---|---|
| `python manage.py makemigrations` | Compare models with existing migration files and write new migration files for every app. |
| `python manage.py makemigrations events --name event_is_online` | Same, for one app, with a readable name. |
| `python manage.py makemigrations --check --dry-run` | Exit with an error if models changed but no migration was written (great in CI). |
| `python manage.py makemigrations --merge` | Create a merge migration when two branches produced conflicting leaf migrations. |
| `python manage.py makemigrations events --empty --name backfill_slugs` | Empty migration for hand-written `RunPython` / `RunSQL` data migrations. |
| `python manage.py migrate` | Apply every unapplied migration, in dependency order. |
| `python manage.py migrate events 0002` | Migrate the `events` app forwards or **backwards** to exactly migration 0002. |
| `python manage.py migrate events zero` | Unapply every migration of the app (drops its tables - development only). |
| `python manage.py migrate --plan` | Show what would run, without running it. |
| `python manage.py showmigrations` | List migrations per app; `[X]` applied, `[ ]` not applied. |
| `python manage.py sqlmigrate events 0002` | Print the SQL a migration would execute for your database. |
| `python manage.py squashmigrations events 0001 0010` | Combine a long chain of migrations into one. |
| `python manage.py migrate --fake events 0003` | Record a migration as applied **without** running it. Only when the schema already matches - misuse leads to "no such column" errors. |

### Reading common migration errors

| Error | Meaning | Fix |
|---|---|---|
| `no such table: events_registration` / `relation "..." does not exist` | Migration not applied, or never created. | `showmigrations`; then `makemigrations` and/or `migrate`. |
| `You have N unapplied migration(s)` (at start-up) | Migration files exist that the DB has not run. | `python manage.py migrate` |
| `Conflicting migrations detected; multiple leaf nodes` | Two migrations depend on the same parent (usually after merging branches). | `makemigrations --merge` if the changes are independent. |
| `It is impossible to add a non-nullable field ... without specifying a default` | New required field on a table that already has rows. | Give a one-off default at the prompt, add `default=`, or `null=True` then a data migration. |
| `NodeNotFoundError: Migration ... dependencies reference nonexistent parent node` | A migration file someone depends on was deleted or renamed. | Restore the file; never delete applied migrations. |

## Users and data

| Command | What it does |
|---|---|
| `python manage.py createsuperuser` | Interactive: create an admin user (`is_staff` + `is_superuser`). |
| `python manage.py changepassword rina` | Set a new password for a user. |
| `python manage.py shell` | Python REPL with Django set up. Since Django 5.2 it auto-imports your models (use `-v 2` to see what was imported). |
| `python manage.py dbshell` | Open your database's own client (`sqlite3`, `psql`...) with the project's credentials. |
| `python manage.py dumpdata events --indent 2 -o events.json` | Export data as JSON fixtures. |
| `python manage.py loaddata events.json` | Load fixtures (searches each app's `fixtures/` folder). |
| `python manage.py flush` | Delete all data but keep the tables (asks for confirmation). |
| `python manage.py clearsessions` | Remove expired sessions from the database session store. |

## Static and media files

| Command | What it does |
|---|---|
| `python manage.py collectstatic` | Copy every app's `static/` folder and `STATICFILES_DIRS` into `STATIC_ROOT` for production serving. Needs `STATIC_ROOT` set. |
| `python manage.py collectstatic --noinput --clear` | Same without the prompt, after emptying `STATIC_ROOT` (typical in deploy scripts). |
| `python manage.py findstatic css/site.css` | Show which source folder a static file would be taken from - great when the "wrong" file is served. |

Media files (user uploads under `MEDIA_ROOT`) have no management command; your web server or storage backend
serves them.

## Testing and debugging

| Command | What it does |
|---|---|
| `python manage.py test` | Discover and run tests (`test*.py`) using a fresh test database. |
| `python manage.py test events.tests.test_views` | Run one module (or `...TestCase.test_method` for one test). |
| `python manage.py test --parallel auto --keepdb` | Run in parallel processes and reuse the test database between runs. |
| `python manage.py diffsettings` | Show settings that differ from Django's defaults. |
| `python manage.py showmigrations --plan` | Show the full ordered plan, useful for dependency problems. |
| `python manage.py sendtestemail you@example.com` | Check that `EMAIL_*` settings work. |

## Writing your own command

```python norun
# events/management/commands/import_venues.py   (management/ and commands/ need __init__.py files)
from django.core.management.base import BaseCommand

from events.models import Venue


class Command(BaseCommand):
    help = "Create venues from a CSV-like list"

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true")

    def handle(self, *args, **options):
        venues = [("Main Hall", "A", 300), ("Lab 2", "C", 40)]
        for name, building, capacity in venues:
            if not options["dry_run"]:
                Venue.objects.get_or_create(name=name, defaults={"building": building, "capacity": capacity})
            self.stdout.write(f"venue {name}")
        self.stdout.write(self.style.SUCCESS("done"))
```

Run it with `python manage.py import_venues --dry-run`. Commands get settings, the app registry and argument
parsing for free - prefer them to stand-alone scripts, which fail with *ImproperlyConfigured: settings are not
configured*.
