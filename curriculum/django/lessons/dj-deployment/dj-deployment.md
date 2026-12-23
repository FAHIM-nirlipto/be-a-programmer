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
  - type: output
    question: This mimics a release script that stops at the first failing step. What does it print?
    code: |
      steps = ["migrate", "collectstatic", "check", "restart"]
      done = []
      for step in steps:
          if step == "check":
              print("stop at", step)
              break
          done.append(step)
      print(done)
    answer: |
      stop at check
      ['migrate', 'collectstatic']
    explanation: The loop breaks when the check step fails, so restart is never reached. A release script must stop at the first failure - the old version keeps running instead of a half-prepared new one.
  - type: choice
    question: After a deploy the site shows "502 Bad Gateway", but the nginx process is running normally. What is the most likely cause?
    options:
      - "The browser cache is full"
      - "nginx cannot get an answer from Gunicorn - it crashed on start, listens on another port, or a worker timed out"
      - "collectstatic was not run"
      - "The TLS certificate has expired"
    answer: 1
    explanation: 502 is nginx saying "the server behind me did not answer properly". Look at the Gunicorn log and its bind address first. Missing static files give unstyled pages or 404s, and an expired certificate gives a browser warning - not a 502.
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

## Another worked example

Step 3 of the walkthrough said that manifest storage gives files hashed names. That idea is easier to trust once you
have seen it work, so here is a small pure-Python model of what `collectstatic` and the `{% static %}` template tag do
with `CompressedManifestStaticFilesStorage`. Two releases are compared: in the second one only the CSS file changed.

```python
import hashlib

def hashed_name(path, content):
    digest = hashlib.md5(content.encode()).hexdigest()[:8]
    stem, ext = path.rsplit(".", 1)
    return f"{stem}.{digest}.{ext}"

def collectstatic(sources):
    """Mimics manifest storage: returns {original name: hashed name}."""
    return {path: hashed_name(path, content) for path, content in sources.items()}

def static(manifest, path):
    if path not in manifest:
        raise ValueError(f"Missing staticfiles manifest entry for '{path}'")
    return "/static/" + manifest[path]

release_1 = {"css/app.css": "body { color: black; }", "js/app.js": "console.log('v1');"}
release_2 = {"css/app.css": "body { color: navy; }", "js/app.js": "console.log('v1');"}

m1 = collectstatic(release_1)
m2 = collectstatic(release_2)
for path in release_1:
    changed = "changed" if m1[path] != m2[path] else "same URL, still cached"
    print(static(m1, path), "->", static(m2, path), f"({changed})")

try:
    static(m2, "css/ap.css")
except ValueError as error:
    print("error:", error)
```

What is new here:

* The hash is calculated from the file's **content**, not from the date or a version number. The CSS changed, so its
  URL changed: `/static/css/app.945f4436.css -> /static/css/app.1e1324ee.css (changed)`. Browsers see a new URL
  and download the new file immediately - no "please press Ctrl+F5" after a deploy.
* The JavaScript file is identical in both releases, so it keeps its name:
  `/static/js/app.3f8c4101.js -> /static/js/app.3f8c4101.js (same URL, still cached)`. That is why WhiteNoise can
  safely tell browsers to cache hashed files for a year.
* The **manifest** is the dictionary that maps the name you write in a template (`css/app.css`) to the hashed name on
  disk. Django writes it to `staticfiles.json` inside `STATIC_ROOT` during `collectstatic`.
* A typo in a template is caught loudly. The last line prints
  `error: Missing staticfiles manifest entry for 'css/ap.css'` - the same message real Django raises, and the reason
  a forgotten `collectstatic` shows up as a 500 error instead of a silently unstyled page.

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

## Try it yourself

Three short drills. The first two are small Python programs for the Playground; the third is a reading exercise on
the configuration files above.

1. **Workers for a small server.** Write `workers(cores, memory_mb)` that returns the smaller of `2 * cores + 1` and
   `memory_mb // 150` (assume one worker needs about 150 MB). Print the result for `(2, 2048)`, `(4, 1024)` and
   `(1, 512)`. *Expected:* `5 6 3` - on the second server memory, not CPU, is the limit.
2. **A release that stops.** Put the five release commands (`install`, `migrate`, `collectstatic`, `check`,
   `restart`) in a list and a set `failing = {"collectstatic"}`. Loop over the steps, print `ok: <step>` for each
   successful one, and on the first failing step print `FAILED: <step> - release aborted` and stop. *Expected:* three
   lines - `ok: install`, `ok: migrate`, `FAILED: collectstatic - release aborted` - and no `restart`.
3. **Follow one request.** Using the nginx configuration above, write down what happens to
   `http://campus-events.example.org/media/posters/fair.png` from the browser to the file on disk. *Expected:* the
   port-80 server answers `301` to the `https://` URL; the port-443 server matches `location /media/` and nginx itself
   reads `/srv/campus/media/posters/fair.png` - Gunicorn and Django never see the request.

When a deployment misbehaves, walk the same path as the request - browser, nginx, Gunicorn, Django - and check the log
of each layer in that order. The first layer that has no record of the request is where the problem sits.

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
