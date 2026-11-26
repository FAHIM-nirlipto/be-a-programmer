---
id: dj-deployment
title: "Deployment: Gunicorn, Uvicorn, nginx and WhiteNoise"
module: dj-deployment
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [dj-security]
objectives:
  - Explain why runserver is not for production and what a WSGI/ASGI application server does.
  - Run Django with Gunicorn (WSGI) or Gunicorn + Uvicorn workers (ASGI) and size the worker count.
  - Put nginx in front as a reverse proxy for TLS, buffering and media files.
  - Serve static files with collectstatic, STATIC_ROOT and WhiteNoise, and follow a repeatable release procedure.
challenges: [dj-deployment-ch-static-root, dj-security-ch-disallowed-host]
quiz:
  - type: choice
    question: Why must you not use python manage.py runserver in production?
    options:
      - "It cannot serve JSON"
      - "It is a development server: not security-audited, not tuned for performance or many concurrent clients, and it auto-reloads code"
      - "It only works on Windows"
      - "It needs DEBUG=False"
    answer: 1
    explanation: Django's own documentation says runserver is for development only. Production uses an application server such as Gunicorn or Uvicorn behind a reverse proxy.
  - type: output
    question: A common starting point for Gunicorn sync workers is (2 x CPU cores) + 1. What does this print?
    code: |
      for cores in (1, 2, 8):
          print(2 * cores + 1, end=" ")
      print()
    answer: "3 5 17"
    explanation: The formula is a starting point; measure memory and latency and adjust.
  - type: choice
    question: What does python manage.py collectstatic do?
    options:
      - "Compresses the database"
      - "Copies static files from every app and STATICFILES_DIRS into one folder, STATIC_ROOT, for the web server or WhiteNoise to serve"
      - "Uploads media files to S3"
      - "Runs migrations"
    answer: 1
    explanation: In production, static files are not served from app folders. collectstatic gathers them (and with a manifest storage adds hashed file names for caching).
  - type: choice
    question: You serve the ASGI application because the project uses async views and websockets elsewhere. Which command is right?
    options:
      - "gunicorn config.wsgi:application -k uvicorn_worker.UvicornWorker"
      - "gunicorn config.asgi:application -k uvicorn_worker.UvicornWorker"
      - "python manage.py runserver --asgi"
      - "uvicorn config.wsgi:application"
    answer: 1
    explanation: The ASGI entry point is config.asgi:application. Gunicorn manages processes and the Uvicorn worker class (package uvicorn-worker) speaks ASGI. Plain "uvicorn config.asgi:application --workers 4" also works.
exercise:
  prompt: >
    This helper generates the Gunicorn command for servers with different CPU counts. It uses `2 * cores` workers and
    binds to every network interface. Fix it to use the `(2 x cores) + 1` rule and bind only to `127.0.0.1:8000`, because
    nginx on the same machine is the only client that should reach Gunicorn.
  language: python
  starter: |
    def gunicorn_command(cores):
        workers = 2 * cores
        return f"gunicorn config.wsgi:application --workers {workers} --bind 0.0.0.0:8000"

    for cores in (1, 2, 4):
        print(gunicorn_command(cores))
  expectedOutput: |
    gunicorn config.wsgi:application --workers 3 --bind 127.0.0.1:8000
    gunicorn config.wsgi:application --workers 5 --bind 127.0.0.1:8000
    gunicorn config.wsgi:application --workers 9 --bind 127.0.0.1:8000
  hint: Add 1 to the worker formula and replace 0.0.0.0 with 127.0.0.1.
  solution: |
    def gunicorn_command(cores):
        workers = 2 * cores + 1
        return f"gunicorn config.wsgi:application --workers {workers} --bind 127.0.0.1:8000"

    for cores in (1, 2, 4):
        print(gunicorn_command(cores))
---

## Why it matters

Until now the Campus Events API lived on `http://127.0.0.1:8000`, served by `runserver`. Real students need it on
`https://campus-events.example.org`, 24 hours a day, surviving traffic spikes and restarts. Deployment is where many
junior developers get stuck: the app "works on my machine" but production shows unstyled pages, 400 errors or
502 Bad Gateway.

The classic Django production stack - an application server (Gunicorn or Uvicorn), a reverse proxy (nginx) and a
static-file strategy (WhiteNoise or nginx) - is well understood, cheap to run and still the default answer in
interviews and on virtual servers. Even on platforms that hide nginx, the same concepts apply.

## The simple explanation

Three layers, each with one job:

* **nginx (reverse proxy)** - faces the internet: terminates HTTPS, redirects HTTP to HTTPS, buffers slow clients,
  limits upload sizes, serves user-uploaded media, and forwards everything else to the app server.
* **Gunicorn / Uvicorn (application server)** - runs several Python processes (**workers**) that each load Django and
  handle requests. Django talks to them through **WSGI** (`config/wsgi.py`, synchronous) or **ASGI**
  (`config/asgi.py`, async-capable).
* **Django** - your code, with `DEBUG=False`, production settings, migrated database and collected static files.

**Static files** (CSS, JS, admin assets) are part of your code. `collectstatic` copies them into `STATIC_ROOT`;
**WhiteNoise** lets Django serve them efficiently with far-future cache headers and compression, so you do not need
extra nginx configuration for them. **Media files** (uploads) are user data and are served by nginx or object storage.

## Real-world analogy

Think of a busy restaurant. **nginx** is the host stand at the door: checks reservations (TLS), seats guests,
hands out the printed menus that never change (static files) and passes orders to the kitchen. **Gunicorn** is the
head chef managing a fixed team of cooks (**workers**); if one cook collapses, a replacement is hired. **Django** is
the recipe book every cook follows. You would never run a restaurant where the owner personally cooks every dish while
also answering the door - that is `runserver`.

## Visual explanation

```text
 browser --HTTPS:443--> nginx ------------------------------+
                         | /media/ -> /srv/campus/media     | (files on disk)
                         | everything else                  |
                         v                                  |
                  127.0.0.1:8000  gunicorn (master)         |
                                   |- worker 1: Django      |
                                   |- worker 2: Django      |-- PostgreSQL, Redis
                                   '- worker 3: Django      |
                                       WhiteNoise serves /static/ from STATIC_ROOT
```

## Code example

Production settings for static files with WhiteNoise (Django 4.2+ uses the `STORAGES` setting):

```python norun
# config/settings/prod.py
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",        # directly after SecurityMiddleware
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = Path("/srv/campus/media")

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}
```

Gunicorn configuration file:

```python norun
# gunicorn.conf.py
import multiprocessing

bind = "127.0.0.1:8000"
workers = multiprocessing.cpu_count() * 2 + 1
timeout = 30
accesslog = "-"
errorlog = "-"
# ASGI instead of WSGI:  pip install uvicorn-worker
# worker_class = "uvicorn_worker.UvicornWorker"   then run config.asgi:application
```

nginx site configuration:

```nginx
server {
    listen 80;
    server_name campus-events.example.org;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name campus-events.example.org;
    ssl_certificate     /etc/letsencrypt/live/campus-events.example.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/campus-events.example.org/privkey.pem;
    client_max_body_size 10M;

    location /media/ {
        alias /srv/campus/media/;
    }

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

The release procedure, every time:

```bash
git pull                                   # or deploy a new image / artefact
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py collectstatic --noinput
python manage.py check --deploy
sudo systemctl restart campus-gunicorn     # and restart Celery workers too
```

## Step-by-step walkthrough

1. `WhiteNoiseMiddleware` must come right after `SecurityMiddleware` so static requests are answered before sessions,
   CSRF and your views run.
2. `STATIC_ROOT` is the single folder `collectstatic` fills; without it `collectstatic` refuses to run.
3. `CompressedManifestStaticFilesStorage` writes gzip/brotli versions and hashed names such as
   `app.4f2a9c.css`, so browsers can cache them for a year and still get new versions after a deploy. With manifest
   storage, a template referencing a missing file raises an error - which catches typos before users do.
4. `bind = "127.0.0.1:8000"` keeps Gunicorn private; only nginx is exposed.
5. `workers = cores * 2 + 1` is a starting point for sync workers; each worker is a full process with its own memory.
   `timeout = 30` kills stuck workers.
6. nginx passes `Host` (checked against `ALLOWED_HOSTS`) and `X-Forwarded-Proto` (used by
   `SECURE_PROXY_SSL_HEADER`), redirects HTTP to HTTPS and serves media directly.
7. The release script runs `migrate` and `collectstatic` **before** restarting, so new code never runs against an old
   schema or missing assets. A process manager (systemd, supervisor, or the container platform) restarts crashed
   processes.

## Common mistakes

* **Unstyled admin after `DEBUG=False`** - Django stops serving static files itself; you forgot WhiteNoise/nginx or
  `collectstatic`.
* **Missing `STATIC_ROOT`** - `ImproperlyConfigured: You're using the staticfiles app without having set the
  STATIC_ROOT setting to a filesystem path.`
* **502 Bad Gateway** - nginx cannot reach Gunicorn: wrong port, Gunicorn crashed (check its log), or a worker timed
  out on a slow request.
* **Binding Gunicorn to `0.0.0.0`** on a public server, bypassing nginx and TLS.
* **Forgetting `migrate`** before starting the new version - `ProgrammingError: column ... does not exist`.
* **Serving media with WhiteNoise** - it only handles static files known at startup; uploads need nginx or object
  storage.

## Mini assignment

Deploy the Campus Events API to a small Linux VM (or a local VM/WSL): install PostgreSQL, Redis and nginx, create a
`systemd` unit for Gunicorn and one for the Celery worker, configure nginx with a self-signed certificate, run the
release procedure and confirm that the admin is styled, `/api/events/` works over HTTPS and `check --deploy` is clean.
Write the steps down as `docs/DEPLOYMENT.md`.

## Summary

* Production = nginx (TLS, proxy, media) + Gunicorn/Uvicorn workers + Django with `DEBUG=False`.
* WSGI entry `config.wsgi:application`; ASGI entry `config.asgi:application` with Uvicorn workers.
* `STATIC_ROOT` + `collectstatic` + WhiteNoise for static files; media is user data served separately.
* Release: install, migrate, collectstatic, check --deploy, restart app and workers.
* Next: **Docker**, to package the whole stack reproducibly.
