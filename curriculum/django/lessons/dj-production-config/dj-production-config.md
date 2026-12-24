---
id: dj-production-config
title: "Production Configuration: Settings, Environment Variables and the Go-Live Checklist"
module: dj-production-config
order: 1
difficulty: advanced
minutes: 45
language: python
prerequisites: [dj-docker]
objectives:
  - Split settings into base, development and production modules and select them with DJANGO_SETTINGS_MODULE.
  - Read configuration from environment variables with correct type casting and fail fast on missing secrets.
  - Configure the database from DATABASE_URL, logging to stdout and error reporting for production.
  - Walk through the DEBUG=False go-live checklist and automate it with manage.py check --deploy.
challenges: [dj-production-config-ch-env-settings]
quiz:
  - type: output
    question: What does this print?
    code: |
      value = "False"
      print(bool(value), value.lower() in ("1", "true", "yes", "on"))
    answer: "True False"
    explanation: Any non-empty string is truthy, so bool("False") is True. Environment variables are always strings and must be parsed explicitly.
  - type: choice
    question: Which file is the right home for DEBUG = True and the console e-mail backend?
    options:
      - "config/settings/base.py"
      - "config/settings/dev.py, which starts with from .base import *"
      - "config/settings/prod.py"
      - "The Dockerfile"
    answer: 1
    explanation: base.py holds what every environment shares; dev.py and prod.py import it and override only what differs.
  - type: choice
    question: Why use os.environ["DJANGO_SECRET_KEY"] (KeyError if missing) instead of os.environ.get("DJANGO_SECRET_KEY", "dev-secret") in production settings?
    options:
      - "It is faster"
      - "A missing secret should stop the deployment immediately instead of silently running with a publicly known default key"
      - "get() does not work with environment variables"
      - "Django requires KeyError"
    answer: 1
    explanation: Fail fast. A default secret in production lets anyone forge sessions, password-reset links and signed tokens.
  - type: choice
    question: What does python manage.py check --deploy do?
    options:
      - "Deploys the project to a server"
      - "Runs the system checks plus security checks for production settings, such as DEBUG, SECRET_KEY strength, HSTS, SSL redirect and secure cookies"
      - "Runs the test suite"
      - "Applies migrations"
    answer: 1
    explanation: The deploy checks (security.W0xx) flag common misconfigurations. Run them in CI against your production settings module.
  - type: output
    question: What does this print?
    code: |
      raw = " a.com, b.com ,,"
      print([h.strip() for h in raw.split(",") if h.strip()])
    answer: "['a.com', 'b.com']"
    explanation: Splitting leaves spaces and empty pieces, so each item is stripped and blank ones are skipped. This is what env_list does for ALLOWED_HOSTS.
  - type: choice
    question: A staging server has its own database and host names. How should it be configured?
    options:
      - "A new staging.py full of special cases"
      - "Use config.settings.prod with staging values in environment variables"
      - "Use dev.py with DEBUG = True"
      - "Edit base.py on the server by hand"
    answer: 1
    explanation: Staging must run the same code path as production, or it cannot catch production configuration bugs. Only the values differ.
exercise:
  prompt: >
    These settings read DEBUG from an environment dictionary with `bool(...)`, so `"False"` becomes `True` and
    production runs in debug mode. Write `env_bool(value)` that returns True only for `1`, `true`, `yes`, `on`
    (case-insensitive) and use it.
  language: python
  starter: |
    ENVIRONMENTS = {
        "prod": {"DJANGO_DEBUG": "False"},
        "dev": {"DJANGO_DEBUG": "true"},
        "ci": {},
    }

    for name, env in ENVIRONMENTS.items():
        DEBUG = bool(env.get("DJANGO_DEBUG", "False"))
        print(f"{name} DEBUG={DEBUG}")
  expectedOutput: |
    prod DEBUG=False
    dev DEBUG=True
    ci DEBUG=False
  hint: def env_bool(value) -> return value.strip().lower() in ("1", "true", "yes", "on").
  solution: |
    ENVIRONMENTS = {
        "prod": {"DJANGO_DEBUG": "False"},
        "dev": {"DJANGO_DEBUG": "true"},
        "ci": {},
    }

    def env_bool(value):
        return value.strip().lower() in ("1", "true", "yes", "on")

    for name, env in ENVIRONMENTS.items():
        DEBUG = env_bool(env.get("DJANGO_DEBUG", "False"))
        print(f"{name} DEBUG={DEBUG}")
---

## Why it matters

The `settings.py` that `startproject` generated is perfect for a laptop and dangerous on a server: `DEBUG = True`, a
`SECRET_KEY` that starts with `django-insecure-`, SQLite, an empty `ALLOWED_HOSTS`. Teams that edit this single file
by hand before every deployment eventually ship a debug page to the internet or commit the production database
password to git.

Professional projects separate **code** (identical everywhere) from **configuration** (different per environment) -
the idea popularised by the Twelve-Factor App. The same Docker image runs in development, staging and production; only
environment variables differ. This final module of the track pulls together everything from Security, Deployment and
Docker into a configuration you can trust.

## The simple explanation

Two techniques work together:

1. **Split settings** into modules:

```text
 config/settings/
   __init__.py
   base.py     shared: INSTALLED_APPS, MIDDLEWARE, DRF, templates, static paths
   dev.py      from .base import *   DEBUG=True, console e-mail, SQLite or local Postgres
   prod.py     from .base import *   DEBUG=False, security settings, logging, real e-mail
   test.py     from .base import *   fast password hasher, locmem cache, eager Celery
```

   `DJANGO_SETTINGS_MODULE=config.settings.prod` chooses the module.

2. **Read secrets and per-environment values from environment variables** (`DJANGO_SECRET_KEY`, `DATABASE_URL`,
   `REDIS_URL`, `DJANGO_ALLOWED_HOSTS`). Environment variables are **always strings**, so parse booleans, integers and
   lists explicitly, and crash early when a required one is missing.

## Real-world analogy

Your application is a **rental car model**: every car of that model is built identically at the factory (the image).
The **key fob and the rental agreement** (environment variables) are different for each customer - who may drive it,
which fuel card it uses. You would never weld a customer's credit-card number into the dashboard (secrets in code), and
the car refuses to start without a valid key (fail fast) instead of letting anybody drive away.

## Visual explanation

```text
 one image / one git commit
          |
          +-- dev:   DJANGO_SETTINGS_MODULE=config.settings.dev   .env on laptop
          +-- CI:    DJANGO_SETTINGS_MODULE=config.settings.test  CI variables
          '-- prod:  DJANGO_SETTINGS_MODULE=config.settings.prod  secret store -> container env
                         |
                         '-- manage.py check --deploy  ->  "System check identified no issues."
```

## Code example

```python norun
# config/settings/base.py
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent


def env_bool(name, default=False):
    return os.environ.get(name, str(default)).strip().lower() in ("1", "true", "yes", "on")


def env_list(name, default=""):
    return [item.strip() for item in os.environ.get(name, default).split(",") if item.strip()]


INSTALLED_APPS = [
    "django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "rest_framework", "django_filters", "events",
]
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
```

```python norun
# config/settings/dev.py
from .base import *  # noqa: F401,F403

DEBUG = True
SECRET_KEY = "dev-only-not-secret"
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
```

```python norun
# config/settings/prod.py
import os

import dj_database_url

from .base import *  # noqa: F401,F403
from .base import env_bool, env_list

DEBUG = env_bool("DJANGO_DEBUG", False)
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS")
CSRF_TRUSTED_ORIGINS = env_list("DJANGO_CSRF_TRUSTED_ORIGINS")

DATABASES = {"default": dj_database_url.config(conn_max_age=600, conn_health_checks=True)}

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env_bool("DJANGO_SECURE_SSL_REDIRECT", True)
SECURE_HSTS_SECONDS = int(os.environ.get("DJANGO_HSTS_SECONDS", "31536000"))
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "INFO"},
    "loggers": {"django.security": {"handlers": ["console"], "level": "WARNING", "propagate": False}},
}
```

```bash
# .env.example  (committed - documents the variables, contains no real secrets)
DJANGO_SETTINGS_MODULE=config.settings.prod
DJANGO_SECRET_KEY=change-me
DJANGO_ALLOWED_HOSTS=campus-events.example.org
DJANGO_CSRF_TRUSTED_ORIGINS=https://campus-events.example.org
DATABASE_URL=postgres://campus:password@db:5432/campus
REDIS_URL=redis://redis:6379

# generate a real secret key once:
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
DJANGO_SETTINGS_MODULE=config.settings.prod python manage.py check --deploy
```

## Step-by-step walkthrough

1. `base.py` contains everything shared. `BASE_DIR` goes up three levels because the file now lives one folder deeper
   than the original `settings.py` - a classic source of "templates not found" after splitting.
2. `env_bool` and `env_list` turn strings into real types; `bool("False")` would be `True`.
3. `dev.py` may hard-code harmless values; it is never used on a server.
4. `prod.py` uses `os.environ["DJANGO_SECRET_KEY"]`, so a missing secret raises `KeyError` at start-up - the deployment
   fails loudly instead of running insecurely.
5. `dj_database_url.config()` reads `DATABASE_URL` (`pip install dj-database-url`); `conn_max_age` reuses connections
   and `conn_health_checks` drops dead ones.
6. `LOGGING` sends logs to stdout, where Docker, systemd or the platform collects them. `django.security` warnings
   (such as `DisallowedHost`) stay visible.
7. `.env.example` documents every variable; the real `.env` is in `.gitignore` and `.dockerignore`.
8. `check --deploy` must report no issues before go-live, and should run in CI.

**The DEBUG=False go-live checklist**

* `DEBUG=False`; strong `SECRET_KEY` from the environment; `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` (with scheme) set.
* HTTPS everywhere: `SECURE_SSL_REDIRECT`, `SECURE_PROXY_SSL_HEADER` behind a proxy, HSTS, secure cookies.
* PostgreSQL via `DATABASE_URL`; migrations applied; backups scheduled and a restore tested.
* `STATIC_ROOT` + `collectstatic` + WhiteNoise/nginx; media on a volume or object storage.
* Gunicorn/Uvicorn behind nginx; Celery worker and a single beat process; Redis on a private network.
* Logging to stdout, error tracking (e.g. Sentry), `ADMINS` for error e-mails, a health-check endpoint.
* Custom 404/500 templates; `python manage.py check --deploy` clean; the test suite green.

## Another worked example

A deployment should report every configuration problem at once, not one crash at a time. This script validates a whole
environment before the application starts.

```python
REQUIRED = ["DJANGO_SECRET_KEY", "DATABASE_URL", "DJANGO_ALLOWED_HOSTS"]

def check_env(env):
    problems = [f"missing {name}" for name in REQUIRED if not env.get(name, "").strip()]
    if len(env.get("DJANGO_SECRET_KEY", "x" * 50)) < 50:
        problems.append("DJANGO_SECRET_KEY is shorter than 50 characters")
    if "*" in env.get("DJANGO_ALLOWED_HOSTS", ""):
        problems.append("DJANGO_ALLOWED_HOSTS must not contain *")
    timeout = env.get("DJANGO_HSTS_SECONDS", "31536000")
    if not timeout.isdigit():
        problems.append(f"DJANGO_HSTS_SECONDS is not a number: {timeout!r}")
    return problems

bad = {"DJANGO_SECRET_KEY": "dev", "DJANGO_ALLOWED_HOSTS": "*", "DJANGO_HSTS_SECONDS": "1y"}
good = {"DJANGO_SECRET_KEY": "s" * 50, "DATABASE_URL": "postgres://db/campus",
        "DJANGO_ALLOWED_HOSTS": "campus-events.example.org"}

for label, env in [("bad", bad), ("good", good)]:
    problems = check_env(env)
    print(label, "OK" if not problems else f"{len(problems)} problems")
    for problem in problems:
        print("  -", problem)
```

What is new here:

* Problems are collected in a list and reported together, which saves several failed deployments.
* It checks the quality of values, not only that they exist: length, a forbidden wildcard and a number format.
* The messages name the variable but never print the secret itself.
* The output is `bad 4 problems` with four lines (missing `DATABASE_URL`, short secret key, wildcard host, non-number
  HSTS value), then `good OK`.

## Going further

**Rotating the secret key without logging everyone out.** `SECRET_KEY` signs sessions, password-reset links and
messages. If it leaks you must change it - but changing it invalidates every signature at once. Since Django 4.1 you
can list old keys in `SECRET_KEY_FALLBACKS`: new signatures use the new key, old ones are still accepted until you
remove the fallback a few days later.

```python norun
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
SECRET_KEY_FALLBACKS = env_list("DJANGO_SECRET_KEY_FALLBACKS")   # old keys, comma-separated, removed later
```

**Secrets as files.** Docker Swarm and Kubernetes can mount secrets as files (`/run/secrets/db_password`) rather
than environment variables, which keeps them out of `docker inspect` output and crash dumps. A small helper that
reads `DJANGO_SECRET_KEY_FILE` when it exists and falls back to `DJANGO_SECRET_KEY` supports both styles without
changing the rest of your settings.

**Static files with the `STORAGES` setting.** Since Django 4.2 storage backends are configured in one dictionary.
In `prod.py` point the `"staticfiles"` entry at WhiteNoise's compressed manifest storage
(`whitenoise.storage.CompressedManifestStaticFilesStorage`) so file names contain a content hash and browsers can
cache them for a year. The manifest also makes a missing file fail loudly during `collectstatic` instead of
producing a broken page in production.

**Libraries.** `django-environ` and `environs` wrap the `env_bool`/`env_list` helpers you wrote by hand and add
parsing for URLs, JSON and durations. They are good choices for larger projects; writing the helpers yourself once
is still the best way to understand that every environment variable starts life as a plain string.

**Staging is production with smaller numbers.** A staging environment should use `config.settings.prod` with its
own environment values - not a third settings module full of special cases - otherwise it cannot catch the
configuration bugs it exists to catch.

## Common mistakes

* **`bool(os.environ.get("DEBUG"))`** - every non-empty string is `True`.
* **Defaults for secrets** in production settings (`get("SECRET_KEY", "dev")`).
* **Committing `.env`** or printing secrets in logs and error messages.
* **Forgetting to update `BASE_DIR`** after moving settings into a package.
* **Different code paths per environment** (`if ENV == "prod": ...` scattered in views) instead of different
  configuration values.
* **Never running `check --deploy`** until after the incident.
* **`ALLOWED_HOSTS = ["*"]`** "to make the error go away" - it disables Host-header validation, which protects
  password-reset links and cache keys from forged hosts.
* **`CSRF_TRUSTED_ORIGINS` without the scheme** (`campus-events.example.org` instead of
  `https://campus-events.example.org`). Since Django 4.0 the scheme is required and a system-check error (`4_0.E001`) stops the server from starting.
* **`SECURE_SSL_REDIRECT = True` behind a proxy without `SECURE_PROXY_SSL_HEADER`** - Django sees plain HTTP from
  nginx on every request and redirects forever. Only set the header when the proxy really overwrites it.
* **Turning on a year of HSTS on day one.** Start with a small `SECURE_HSTS_SECONDS` (for example 3600), confirm
  HTTPS works everywhere, then raise it; browsers remember the policy and cannot be told to forget it quickly.

## Try it yourself

Use the helpers from this lesson in a plain Python file.

1. Write `env_int(env, name, default)` and call it with `({"N": "8"}, "N", 3)` and `({}, "N", 3)`.
   *Expected:* `8` and `3`.
2. Call the `env_bool` logic with `" YES "`, `"0"` and `""`.
   *Expected:* `True`, `False`, `False`.
3. Add a rule to `check_env`: when `DJANGO_DEBUG` is true in any accepted spelling, report
   `DJANGO_DEBUG must be off in production`. Run it on the `good` environment plus `"DJANGO_DEBUG": "on"`.
   *Expected:* `good 1 problems` with that message.

Treat every value from the environment as untrusted text until you have parsed it.

## Mini assignment

Split the Campus Events settings into `base`, `dev`, `test` and `prod`. Move every secret and host name into
environment variables, add `.env.example`, and make `manage.py`, `wsgi.py`, `asgi.py` and Celery default to
`config.settings.dev` while production sets `DJANGO_SETTINGS_MODULE` explicitly. Add a CI step that runs
`check --deploy --fail-level WARNING` with production settings and dummy environment values.

## Summary

* Split settings into base/dev/test/prod; choose with `DJANGO_SETTINGS_MODULE`.
* Configuration comes from environment variables; parse types explicitly and fail fast on missing secrets.
* `DATABASE_URL`, logging to stdout and error tracking complete a production configuration.
* Use the go-live checklist and `check --deploy` before every launch.
* You now have the full path from a first DRF view to a secure, containerised, production-ready API.
