---
id: dj-project-structure
title: Projects, Apps and Settings
module: dj-project-structure
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [dj-intro]
objectives:
  - Explain the difference between a Django project and a Django app.
  - Know what manage.py, settings.py, urls.py, wsgi.py and asgi.py are for.
  - Create an app with startapp and register it in INSTALLED_APPS.
  - Recognise and fix ImproperlyConfigured errors caused by settings.
challenges: [dj-project-structure-ch-improperly-configured]
quiz:
  - type: choice
    question: You ran `python manage.py startapp events` but Django never finds its models or templates. What is the most likely cause?
    options:
      - "The app folder must be called events_app"
      - "events was not added to INSTALLED_APPS"
      - "manage.py must be inside the events folder"
      - "Apps only work with PostgreSQL"
    answer: 1
    explanation: Django only loads models, templates, admin and migrations from apps listed in INSTALLED_APPS.
  - type: choice
    question: Which file tells Django which settings module to use when you run manage.py?
    options: ["events/apps.py", "manage.py, via DJANGO_SETTINGS_MODULE", "campus/wsgi.py only", "requirements.txt"]
    answer: 1
    explanation: manage.py sets the DJANGO_SETTINGS_MODULE environment variable to "campus.settings" (wsgi.py and asgi.py do the same for servers).
  - type: output
    question: What does this print?
    code: |
      import os
      os.environ.setdefault("DJANGO_SETTINGS_MODULE", "campus.settings")
      os.environ.setdefault("DJANGO_SETTINGS_MODULE", "other.settings")
      print(os.environ["DJANGO_SETTINGS_MODULE"])
    answer: "campus.settings"
    explanation: setdefault only sets the value if the key is missing, so the first call wins. This is why an exported variable in your shell overrides the one in manage.py.
  - type: choice
    question: What is the difference between wsgi.py and asgi.py?
    options:
      - "wsgi.py is for development, asgi.py for production"
      - "They are entry points for synchronous (WSGI) and asynchronous (ASGI) servers"
      - "asgi.py is only for the admin"
      - "wsgi.py configures the database"
    answer: 1
    explanation: Production servers such as Gunicorn import application from wsgi.py; ASGI servers such as Uvicorn or Daphne use asgi.py.
exercise:
  prompt: >
    Write `check_settings(settings)` that mimics Django's start-up checks. It must print `OK` when the settings are
    fine. Otherwise print `ImproperlyConfigured: <message>` for the FIRST problem found, checking in this order:
    (1) `SECRET_KEY` missing or empty -> `The SECRET_KEY setting must not be empty.`;
    (2) `DEBUG` is False and `ALLOWED_HOSTS` is empty -> `ALLOWED_HOSTS must not be empty when DEBUG is False.`;
    (3) an app in `REQUIRED_APPS` missing from `INSTALLED_APPS` -> `<app> is not in INSTALLED_APPS.`
  language: python
  starter: |
    REQUIRED_APPS = ["django.contrib.auth", "django.contrib.contenttypes", "events"]

    def check_settings(settings):
        print("OK")

    check_settings({"SECRET_KEY": "dev", "DEBUG": True, "ALLOWED_HOSTS": [],
                    "INSTALLED_APPS": REQUIRED_APPS})
    check_settings({"SECRET_KEY": "", "DEBUG": True, "ALLOWED_HOSTS": [], "INSTALLED_APPS": []})
    check_settings({"SECRET_KEY": "x", "DEBUG": False, "ALLOWED_HOSTS": [], "INSTALLED_APPS": REQUIRED_APPS})
    check_settings({"SECRET_KEY": "x", "DEBUG": False, "ALLOWED_HOSTS": ["campus.example.edu"],
                    "INSTALLED_APPS": ["django.contrib.auth", "django.contrib.contenttypes"]})
  expectedOutput: |
    OK
    ImproperlyConfigured: The SECRET_KEY setting must not be empty.
    ImproperlyConfigured: ALLOWED_HOSTS must not be empty when DEBUG is False.
    ImproperlyConfigured: events is not in INSTALLED_APPS.
  hint: Use settings.get("SECRET_KEY") so a missing key does not crash, and `return` right after printing the first problem.
  solution: |
    REQUIRED_APPS = ["django.contrib.auth", "django.contrib.contenttypes", "events"]

    def check_settings(settings):
        if not settings.get("SECRET_KEY"):
            print("ImproperlyConfigured: The SECRET_KEY setting must not be empty.")
            return
        if not settings.get("DEBUG") and not settings.get("ALLOWED_HOSTS"):
            print("ImproperlyConfigured: ALLOWED_HOSTS must not be empty when DEBUG is False.")
            return
        for app in REQUIRED_APPS:
            if app not in settings.get("INSTALLED_APPS", []):
                print(f"ImproperlyConfigured: {app} is not in INSTALLED_APPS.")
                return
        print("OK")

    check_settings({"SECRET_KEY": "dev", "DEBUG": True, "ALLOWED_HOSTS": [],
                    "INSTALLED_APPS": REQUIRED_APPS})
    check_settings({"SECRET_KEY": "", "DEBUG": True, "ALLOWED_HOSTS": [], "INSTALLED_APPS": []})
    check_settings({"SECRET_KEY": "x", "DEBUG": False, "ALLOWED_HOSTS": [], "INSTALLED_APPS": REQUIRED_APPS})
    check_settings({"SECRET_KEY": "x", "DEBUG": False, "ALLOWED_HOSTS": ["campus.example.edu"],
                    "INSTALLED_APPS": ["django.contrib.auth", "django.contrib.contenttypes"]})
---

## Why it matters

A fresh Django project already contains half a dozen files, and a real one has dozens of apps. If you do not know
which file is responsible for what, every error message sends you hunting. Most "Django is not working" problems
in the first weeks are actually configuration problems: an app not registered, a settings module not found, a
template folder in the wrong place. This lesson gives you the floor plan of the building.

## The simple explanation

Django separates two ideas:

* A **project** is the whole website's configuration: settings, the root URL map and server entry points. You
  have one per site. Ours is called `campus`.
* An **app** is a self-contained feature package: its models, views, templates, URLs and admin. A project has
  many apps. Ours starts with `events`; later you might add `accounts` or `payments`. A well-made app can even be
  reused in another project.

After `django-admin startproject campus .` and `python manage.py startapp events` you have:

```text
campus-events/
├── manage.py               command-line tool for THIS project
├── campus/                 the project package (configuration)
│   ├── __init__.py
│   ├── settings.py         all settings: apps, database, templates, static files...
│   ├── urls.py             the ROOT URLconf - first stop for every request
│   ├── wsgi.py             entry point for WSGI servers (Gunicorn, uWSGI)
│   └── asgi.py             entry point for ASGI servers (Uvicorn, Daphne)
└── events/                 an app (a feature)
    ├── __init__.py
    ├── admin.py            register models with the admin site
    ├── apps.py             EventsConfig - the app's configuration class
    ├── migrations/         database change history for this app
    │   └── __init__.py
    ├── models.py           data models
    ├── tests.py            tests
    └── views.py            views
```

`startapp` does **not** create `events/urls.py` or `events/templates/` - you add those yourself.

`manage.py` is a thin wrapper around `django-admin` that first sets the environment variable
`DJANGO_SETTINGS_MODULE=campus.settings`, so every command knows which project it works on.

## Real-world analogy

A university campus is the **project**: it has one set of rules (settings), one main gate with a map
(root `urls.py`) and official entrances for deliveries (wsgi/asgi). Departments - Library, Sports, Events Office -
are the **apps**. Each department has its own staff and rooms, but it only operates once the campus administration
has **registered** it (`INSTALLED_APPS`). An unregistered department can have a beautiful office and still never
receive a single visitor.

## Code example

Register the app and wire its URLs. These files need Django, so they are not runnable here:

```python norun
# campus/settings.py (excerpt)
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = "django-insecure-change-me"   # read from an environment variable in production
DEBUG = True
ALLOWED_HOSTS = []                          # must list your domain(s) when DEBUG = False

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "events",                               # our app (or "events.apps.EventsConfig")
]

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],   # project-wide templates such as base.html
        "APP_DIRS": True,                   # also look in <app>/templates/
        "OPTIONS": {"context_processors": [
            "django.template.context_processors.request",
            "django.contrib.auth.context_processors.auth",
            "django.contrib.messages.context_processors.messages",
        ]},
    },
]

DATABASES = {
    "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}
}
```

```python norun
# campus/urls.py
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("events/", include("events.urls")),
]
```

Django's configuration checks, simulated in plain Python - press **Run**:

```python
class ImproperlyConfigured(Exception):
    pass

SETTINGS = {
    "SECRET_KEY": "django-insecure-change-me",
    "DEBUG": False,
    "ALLOWED_HOSTS": [],
    "INSTALLED_APPS": ["django.contrib.auth", "django.contrib.contenttypes"],
}

def get_setting(name):
    try:
        return SETTINGS[name]
    except KeyError:
        raise ImproperlyConfigured(f"Requested setting {name}, but settings are not configured.")

def find_app(label):
    for dotted in get_setting("INSTALLED_APPS"):
        if dotted.split(".")[-1] == label:
            return dotted
    raise LookupError(f"No installed app with label '{label}'.")

print(find_app("auth"))
for action in (lambda: find_app("events"), lambda: get_setting("DATABASES")):
    try:
        action()
    except (LookupError, ImproperlyConfigured) as exc:
        print(type(exc).__name__ + ":", exc)

if not get_setting("DEBUG") and not get_setting("ALLOWED_HOSTS"):
    print("CommandError: You must set settings.ALLOWED_HOSTS if DEBUG is False.")
```

## Step-by-step walkthrough

1. `INSTALLED_APPS` is a list of dotted Python paths. The **label** of an app is, by default, the last part:
   `django.contrib.auth` has label `auth`, `events` has label `events`. Labels appear in commands such as
   `python manage.py makemigrations events`.
2. `find_app("events")` fails because the app was never registered - the same reason real Django says
   *LookupError: No installed app with label 'events'* when you run `python manage.py makemigrations events`
   before adding it.
3. `get_setting("DATABASES")` mimics accessing a setting that does not exist. Real Django raises
   `ImproperlyConfigured` when settings cannot be loaded at all - for example when a script imports models without
   `DJANGO_SETTINGS_MODULE` set.
4. The last check reproduces a real guard: with `DEBUG = False` and an empty `ALLOWED_HOSTS`, `runserver` refuses
   to start with *CommandError: You must set settings.ALLOWED_HOSTS if DEBUG is False.*
5. In the real `settings.py`, `TEMPLATES["DIRS"]` holds project-wide folders and `APP_DIRS = True` makes Django
   search `events/templates/` too.

## Common mistakes

* **Forgetting to register the app.** Models are ignored, `makemigrations` says "No changes detected" and templates
  are not found.
* **Naming the app after an existing module.** `startapp test` or `startapp django` clashes with Python or Django
  packages; `startapp` refuses names that conflict with an importable module.
* **Running manage.py from the wrong folder.** It must be run from the folder that contains it (or with its path),
  otherwise Python cannot import `campus.settings`.
* **Hard-coding secrets.** Committing a real `SECRET_KEY` or database password to Git is a security incident. Read
  them from environment variables (covered in Production Configuration).
* **The nested project folder confusion.** `django-admin startproject campus` (no dot) creates
  `campus/campus/settings.py`. The trailing ` .` creates the layout shown above. Both work; just know which you have.

## Mini assignment

Create the `events` app, add it to `INSTALLED_APPS`, create an empty `events/urls.py` with
`app_name = "events"` and `urlpatterns = []`, and include it from `campus/urls.py`. Run
`python manage.py check` - it should report *System check identified no issues (0 silenced).* Then temporarily
set `DEBUG = False` with empty `ALLOWED_HOSTS`, run `python manage.py runserver`, and read the error. Restore the
settings afterwards.

## Summary

* One **project** (configuration) contains many **apps** (features).
* `manage.py` sets `DJANGO_SETTINGS_MODULE` and runs commands; `wsgi.py`/`asgi.py` are server entry points.
* `settings.py` holds everything configurable; `INSTALLED_APPS` decides which apps exist for Django.
* `urls.py` in the project is the root URLconf; apps get their own `urls.py` and are connected with `include()`.
* `ImproperlyConfigured` and similar start-up errors almost always point to a settings mistake - read them slowly.
