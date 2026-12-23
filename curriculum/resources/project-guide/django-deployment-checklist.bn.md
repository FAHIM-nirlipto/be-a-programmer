---
title: "Django Deployment চেকলিস্ট"
summary: "Django 5.2 / DRF প্রজেক্ট live করার ধাপে ধাপে চেকলিস্ট - settings, secret, HTTPS, ডেটাবেস, static ও media ফাইল, Gunicorn/Uvicorn, nginx, Docker, Celery, logging, backup এবং release পদ্ধতি।"
---

# Django Deployment চেকলিস্ট

Django/DRF প্রজেক্টের (যেমন Campus Events API বা আপনার Student Management প্রজেক্ট) প্রথম launch-এর আগে এবং প্রতিটি বড়
release-এর আগে এই তালিকাটি ব্যবহার করুন। প্রতিটি আইটেমে tick দিন; যা বাদ দেবেন, তা যেন ভেবেচিন্তে নেওয়া এবং লিখে রাখা
সিদ্ধান্ত হয়।

## 1. Settings ও secret

- [ ] Settings ভাগ করা আছে (`base.py`, `dev.py`, `test.py`, `prod.py`) এবং production চলে
      `DJANGO_SETTINGS_MODULE=config.settings.prod` দিয়ে।
- [ ] `DEBUG = False` - environment থেকে সঠিকভাবে parse করা হয়েছে (`bool("False")` কিন্তু `True`!)।
- [ ] `SECRET_KEY` আসে environment থেকে `os.environ["DJANGO_SECRET_KEY"]` দিয়ে (কোনো ডিফল্ট ছাড়া), অন্তত 50টি random
      অক্ষরের এবং `django-insecure-` দিয়ে শুরু হয় না। এটি দিয়ে একটি তৈরি করুন:
      `python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"`।
- [ ] `ALLOWED_HOSTS`-এ প্রতিটি আসল domain আছে - কখনোই `["*"]` নয়।
- [ ] যেখানে দরকার, `CSRF_TRUSTED_ORIGINS`-এ scheme সহ পুরো origin আছে (`https://admin.example.org`)।
- [ ] কোনো secret git-এ commit করা নেই, Docker image-এ গেঁথে দেওয়া নেই বা log-এ প্রিন্ট হয় না। `.env` আছে `.gitignore` ও
      `.dockerignore`-এ; `.env.example`-এ প্রতিটি ভেরিয়েবল নথিভুক্ত।
- [ ] `python manage.py check --deploy` কোনো সমস্যা দেখায় না (CI-তে production settings দিয়ে চালান)।

## 2. HTTPS ও security header

- [ ] TLS certificate বসানো আছে (যেমন Let's Encrypt) এবং HTTP থেকে HTTPS-এ redirect হয়।
- [ ] proxy-র পেছনে থাকলে: `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")` এবং proxy সেই header-টি বসায়।
- [ ] `SECURE_SSL_REDIRECT = True`, `SESSION_COOKIE_SECURE = True`, `CSRF_COOKIE_SECURE = True`।
- [ ] `SECURE_HSTS_SECONDS` সেট করা (ছোট থেকে শুরু করুন, যেমন 3600, সব ঠিকঠাক চললে 31536000-এ বাড়ান)।
- [ ] `X_FRAME_OPTIONS = "DENY"` (ডিফল্ট) এবং `SECURE_CONTENT_TYPE_NOSNIFF = True` (ডিফল্ট)।
- [ ] CORS শুধু পরিচিত frontend-গুলোতে সীমাবদ্ধ (`django-cors-headers` ও `CORS_ALLOWED_ORIGINS`)।
- [ ] login/token endpoint-এ DRF throttling আছে; ডিফল্ট permission class `AllowAny` নয়।
- [ ] Admin URL সুরক্ষিত (শক্ত password, সম্ভব হলে 2FA, চাইলে ডিফল্ট নয় এমন path বা IP allow-list)।

## 3. ডেটাবেস

- [ ] `DATABASE_URL` থেকে PostgreSQL (SQLite নয়) configure করা; `CONN_MAX_AGE`/`conn_max_age` ও health check সেট করা।
- [ ] ডেটাবেস user-এর শুধু অ্যাপের যতটুকু দরকার ততটুকুই privilege আছে।
- [ ] `python manage.py migrate --noinput` release পদ্ধতির অংশ এবং প্রতি release-এ **একবার** চলে, নতুন কোড traffic নেওয়া
      শুরু করার আগে।
- [ ] CI-তে `python manage.py makemigrations --check --dry-run` pass করে (কোনো migration ভুলে যাওয়া হয়নি)।
- [ ] স্বয়ংক্রিয় backup নির্ধারণ করা আছে **এবং restore করে পরীক্ষা করা হয়েছে**।
- [ ] বেশি ব্যবহৃত query path-গুলোতে index আছে; list endpoint-এ কোনো N+1 কুয়েরি নেই (`assertNumQueries` টেস্ট)।

## 4. Static ও media ফাইল

- [ ] `STATIC_ROOT` এমন একটি ফোল্ডারে সেট করা যা `STATICFILES_DIRS`-এ নেই।
- [ ] build/release-এর সময় `python manage.py collectstatic --noinput` চলে।
- [ ] `SecurityMiddleware`-এর ঠিক পরেই WhiteNoise middleware, সাথে
      `STORAGES["staticfiles"]["BACKEND"] = "whitenoise.storage.CompressedManifestStaticFilesStorage"` - অথবা nginx/CDN
      `STATIC_ROOT` পরিবেশন করে।
- [ ] Media upload (`MEDIA_ROOT`) থাকে persistent volume বা object storage-এ (S3-compatible), পরিবেশন করে
      nginx/storage service - কখনোই WhiteNoise নয় - এবং upload-এর আকার সীমিত (`client_max_body_size`,
      `DATA_UPLOAD_MAX_MEMORY_SIZE`)।
- [ ] `DEBUG=False` অবস্থায় admin-এর styling ঠিক আছে (দ্রুত একটি sanity test)।

## 5. Application server ও reverse proxy

- [ ] Gunicorn (`config.wsgi:application`) অথবা Gunicorn + `uvicorn_worker.UvicornWorker` / Uvicorn
      (`config.asgi:application`) - কখনোই `runserver` নয়।
- [ ] Worker-এর সংখ্যা ঠিক করা (শুরুতে `2 x cores + 1` sync worker), `timeout` সেট করা, process manager (systemd,
      supervisor, container platform) worker restart করে।
- [ ] Gunicorn bind করে `127.0.0.1`-এ (bare server) বা শুধু container network-এ; public থাকে কেবল nginx/load balancer।
- [ ] nginx `Host`, `X-Forwarded-For` ও `X-Forwarded-Proto` পাঠায়; যুক্তিসংগত timeout ও body-size limit আছে।
- [ ] load balancer বা orchestrator-এ একটি health-check endpoint configure করা (যেমন `/healthz/`, যা একটি সস্তা DB
      কুয়েরির পরে 200 দেয়)।

## 6. Docker (ব্যবহার করলে)

- [ ] ছোট, version pin করা base image (`python:3.12-slim`); layer cache-এর জন্য `COPY . .`-এর আগে dependency install।
- [ ] `.dockerignore` বাদ দেয় `.git`, virtualenv, `.env`, media ও local ডেটাবেস।
- [ ] non-root user হিসেবে চলে; `PYTHONUNBUFFERED=1`, যাতে log সাথে সাথে দেখা যায়।
- [ ] Secret inject করা হয় run time-এ (env var / secret store), Dockerfile-এ `ENV` দিয়ে নয়।
- [ ] ডেটাবেস ও media ব্যবহার করে named volume বা managed service; production-এ `docker compose down -v` কখনো চালানো হয় না।

## 7. Background job ও Redis

- [ ] Celery worker (এবং ঠিক **একটি** beat process) আলাদা service হিসেবে চলে এবং প্রতি deploy-এ restart হয়।
- [ ] Task id নেয়, idempotent, `transaction.on_commit` দিয়ে enqueue হয়, এবং backoff ও limit সহ retry আছে।
- [ ] Redis private network-এ, password-সুরক্ষিত, তার ভূমিকা অনুযায়ী `maxmemory` ও eviction policy সেট করা (cache বনাম
      broker - আলাদা database বা instance ব্যবহার করুন)।
- [ ] Production-এর cache backend হলো Redis বা Memcached, `LocMemCache` নয়।

## 8. Observability

- [ ] Log যায় stdout/stderr-এ (platform সংগ্রহ করে); `django.security` warning দেখা যায়।
- [ ] Error tracking (যেমন Sentry) অথবা 500 error-এর জন্য `ADMINS` + e-mail configure করা।
- [ ] Custom `404.html` ও `500.html` template আছে এবং কোনো তথ্য ফাঁস করে না।
- [ ] মৌলিক metric/alert: response time, error rate, worker queue-এর দৈর্ঘ্য, disk space, certificate-এর মেয়াদ।

## 9. Release পদ্ধতি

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

- [ ] Smoke test pass করেছে: home page, login, একটি read API call, একটি write API call, admin-এর styling।
- [ ] Rollback plan লিখে রাখা (আগের image tag / git tag, এবং migration-টি reversible কি না)।

## 10. Go-live-এর পরে

- [ ] প্রথম এক ঘণ্টা error tracking ও log-এ নজর রাখুন।
- [ ] প্রথম নির্ধারিত backup এবং beat-এ নির্ধারিত প্রথম task চলেছে কি না নিশ্চিত করুন।
- [ ] কী বদলালেন, কোন কোন version deploy হয়েছে এবং হাতে করা কোনো ধাপ থাকলে তা `docs/DEPLOYMENT.md`-এ লিখে রাখুন।
