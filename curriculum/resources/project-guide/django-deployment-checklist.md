---
id: django-deployment-checklist
title: Django Deployment Checklist
category: project-guide
tracks: [django]
languages: [python, bash]
summary: A step-by-step go-live checklist for Django 5.2 / DRF projects - settings, secrets, HTTPS, database, static and media files, Gunicorn/Uvicorn, nginx, Docker, Celery, logging, backups and the release procedure.
---

# Django Deployment Checklist

Use this list before the first launch and before every major release of a Django/DRF project (for example the
Campus Events API or your Student Management project). Tick every item; anything you skip should be a conscious,
written-down decision.

## 1. Settings and secrets

- [ ] Settings are split (`base.py`, `dev.py`, `test.py`, `prod.py`) and production runs with
      `DJANGO_SETTINGS_MODULE=config.settings.prod`.
- [ ] `DEBUG = False` - parsed from the environment correctly (`bool("False")` is `True`!).
- [ ] `SECRET_KEY` comes from the environment via `os.environ["DJANGO_SECRET_KEY"]` (no default), is at least 50 random
      characters and does not start with `django-insecure-`. Generate one with
      `python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"`.
- [ ] `ALLOWED_HOSTS` lists every real domain - never `["*"]`.
- [ ] `CSRF_TRUSTED_ORIGINS` contains full origins with scheme (`https://admin.example.org`) where needed.
- [ ] No secret is committed to git, baked into a Docker image or printed in logs. `.env` is in `.gitignore` and
      `.dockerignore`; `.env.example` documents every variable.
- [ ] `python manage.py check --deploy` reports no issues (run it in CI with production settings).

## 2. HTTPS and security headers

- [ ] TLS certificate installed (e.g. Let's Encrypt) and HTTP redirects to HTTPS.
- [ ] Behind a proxy: `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")` and the proxy sets that header.
- [ ] `SECURE_SSL_REDIRECT = True`, `SESSION_COOKIE_SECURE = True`, `CSRF_COOKIE_SECURE = True`.
- [ ] `SECURE_HSTS_SECONDS` set (start small, e.g. 3600, then raise to 31536000 once everything works).
- [ ] `X_FRAME_OPTIONS = "DENY"` (default) and `SECURE_CONTENT_TYPE_NOSNIFF = True` (default).
- [ ] CORS restricted to known frontends (`django-cors-headers` with `CORS_ALLOWED_ORIGINS`).
- [ ] DRF throttling on login/token endpoints; default permission class is not `AllowAny`.
- [ ] Admin URL protected (strong passwords, 2FA if possible, optionally a non-default path or IP allow-list).

## 3. Database

- [ ] PostgreSQL (not SQLite) configured from `DATABASE_URL`; `CONN_MAX_AGE`/`conn_max_age` and health checks set.
- [ ] The database user has only the privileges the app needs.
- [ ] `python manage.py migrate --noinput` is part of the release procedure and runs **once** per release, before
      the new code starts serving traffic.
- [ ] `python manage.py makemigrations --check --dry-run` passes in CI (no forgotten migrations).
- [ ] Automated backups are scheduled **and a restore has been tested**.
- [ ] Hot query paths have indexes; list endpoints have no N+1 queries (`assertNumQueries` tests).

## 4. Static and media files

- [ ] `STATIC_ROOT` is set to a folder that is not in `STATICFILES_DIRS`.
- [ ] `python manage.py collectstatic --noinput` runs at build/release time.
- [ ] WhiteNoise middleware directly after `SecurityMiddleware`, with
      `STORAGES["staticfiles"]["BACKEND"] = "whitenoise.storage.CompressedManifestStaticFilesStorage"` - or nginx/CDN
      serves `STATIC_ROOT`.
- [ ] Media uploads (`MEDIA_ROOT`) live on a persistent volume or object storage (S3-compatible), are served by
      nginx/the storage service - never by WhiteNoise - and upload size is limited (`client_max_body_size`,
      `DATA_UPLOAD_MAX_MEMORY_SIZE`).
- [ ] The admin is styled with `DEBUG=False` (quick sanity test).

## 5. Application server and reverse proxy

- [ ] Gunicorn (`config.wsgi:application`) or Gunicorn + `uvicorn_worker.UvicornWorker` / Uvicorn
      (`config.asgi:application`) - never `runserver`.
- [ ] Worker count sized (start with `2 x cores + 1` sync workers), `timeout` set, workers restarted by a process
      manager (systemd, supervisor, container platform).
- [ ] Gunicorn binds to `127.0.0.1` (bare server) or only to the container network; only nginx/the load balancer is
      public.
- [ ] nginx passes `Host`, `X-Forwarded-For` and `X-Forwarded-Proto`; has sensible timeouts and body-size limits.
- [ ] A health-check endpoint (e.g. `/healthz/` returning 200 after a cheap DB query) is configured in the load
      balancer or orchestrator.

## 6. Docker (if used)

- [ ] Slim, pinned base image (`python:3.12-slim`); dependencies installed before `COPY . .` for layer caching.
- [ ] `.dockerignore` excludes `.git`, virtualenvs, `.env`, media and local databases.
- [ ] Runs as a non-root user; `PYTHONUNBUFFERED=1` so logs appear immediately.
- [ ] Secrets injected at run time (env vars / secret store), not with `ENV` in the Dockerfile.
- [ ] Database and media use named volumes or managed services; `docker compose down -v` is never run on production.

## 7. Background jobs and Redis

- [ ] Celery workers (and exactly **one** beat process) run as separate services and are restarted on every deploy.
- [ ] Tasks take ids, are idempotent, enqueued with `transaction.on_commit`, and have retries with backoff and limits.
- [ ] Redis is on a private network, password-protected, with `maxmemory` and an eviction policy appropriate to its
      role (cache vs broker - use separate databases or instances).
- [ ] Production cache backend is Redis or Memcached, not `LocMemCache`.

## 8. Observability

- [ ] Logging goes to stdout/stderr (collected by the platform); `django.security` warnings are visible.
- [ ] Error tracking (e.g. Sentry) or `ADMINS` + e-mail for 500 errors is configured.
- [ ] Custom `404.html` and `500.html` templates exist and do not leak information.
- [ ] Basic metrics/alerts: response time, error rate, worker queue length, disk space, certificate expiry.

## 9. Release procedure

```bash
# 1. CI: tests, linters, makemigrations --check, check --deploy
python manage.py test
python manage.py makemigrations --check --dry-run
DJANGO_SETTINGS_MODULE=config.settings.prod python manage.py check --deploy

# 2. Build / install the new version
docker compose build            # or: pip install -r requirements.txt

# 3. Release steps (once)
python manage.py migrate --noinput
python manage.py collectstatic --noinput      # if not done at build time

# 4. Restart app servers and workers
sudo systemctl restart campus-gunicorn campus-celery    # or: docker compose up -d

# 5. Smoke test
curl -fsS https://campus-events.example.org/healthz/
curl -fsS https://campus-events.example.org/api/events/ | head -c 300
```

- [ ] Smoke test passed: home page, login, one read API call, one write API call, admin styled.
- [ ] Rollback plan written down (previous image tag / git tag, and whether the migration is reversible).

## 10. After go-live

- [ ] Watch error tracking and logs for the first hour.
- [ ] Confirm the first scheduled backup and the first beat-scheduled task ran.
- [ ] Record what you changed, which versions are deployed and any manual steps in `docs/DEPLOYMENT.md`.
