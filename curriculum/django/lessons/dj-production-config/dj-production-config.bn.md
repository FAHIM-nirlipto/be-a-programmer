---
title: "Production Configuration: Settings, Environment Variable ও Go-Live Checklist"
objectives:
  - settings-কে base, development ও production মডিউলে ভাগ করা এবং DJANGO_SETTINGS_MODULE দিয়ে বেছে নেওয়া।
  - সঠিক type casting সহ environment variable থেকে configuration পড়া এবং secret না থাকলে সাথে সাথে থেমে যাওয়া (fail fast)।
  - DATABASE_URL থেকে ডেটাবেস কনফিগার করা, stdout-এ logging ও production-এর error reporting সেটআপ করা।
  - DEBUG=False go-live checklist ধরে ধরে যাওয়া এবং manage.py check --deploy দিয়ে তা স্বয়ংক্রিয় করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: যেকোনো অ-খালি স্ট্রিং truthy, তাই bool("False") হলো True। environment variable সবসময় স্ট্রিং, তাই স্পষ্টভাবে parse করতে হয়।
  - question: DEBUG = True আর console ইমেইল backend-এর সঠিক ঠিকানা কোন ফাইল?
    options:
      - "config/settings/base.py"
      - "config/settings/dev.py, যা from .base import * দিয়ে শুরু হয়"
      - "config/settings/prod.py"
      - "Dockerfile"
    explanation: সব environment যা ভাগ করে নেয় তা থাকে base.py-তে; dev.py ও prod.py সেটি import করে শুধু আলাদা অংশগুলো override করে।
  - question: 'production settings-এ os.environ.get("DJANGO_SECRET_KEY", "dev-secret")-এর বদলে os.environ["DJANGO_SECRET_KEY"] (না থাকলে KeyError) কেন?'
    options:
      - "এটি বেশি দ্রুত"
      - "secret না থাকলে সর্বজনবিদিত ডিফল্ট key নিয়ে চুপচাপ চলার বদলে deployment সাথে সাথে থেমে যাওয়া উচিত"
      - "get() environment variable-এ কাজ করে না"
      - "Django-র KeyError লাগে"
    explanation: fail fast। production-এ ডিফল্ট secret থাকলে যে কেউ session, password-reset লিংক ও সই করা token জাল করতে পারে।
  - question: python manage.py check --deploy কী করে?
    options:
      - "প্রজেক্টটি একটি সার্ভারে deploy করে"
      - "system check-এর সাথে production settings-এর security যাচাই চালায়, যেমন DEBUG, SECRET_KEY-র শক্তি, HSTS, SSL redirect ও secure cookie"
      - "test suite চালায়"
      - "migration প্রয়োগ করে"
    explanation: deploy check-গুলো (security.W0xx) প্রচলিত ভুল কনফিগারেশন ধরে। আপনার production settings মডিউলের বিরুদ্ধে CI-তে চালান।
  - question: এটি কী প্রিন্ট করে?
    explanation: ভাগ করলে space আর ফাঁকা অংশ থেকে যায়, তাই প্রতিটি আইটেম strip করা হয় ও ফাঁকাগুলো বাদ পড়ে। env_list ALLOWED_HOSTS-এর জন্য ঠিক এটাই করে।
  - question: একটি staging সার্ভারের নিজস্ব ডেটাবেস ও host name আছে। সেটি কীভাবে কনফিগার করা উচিত?
    options:
      - "বিশেষ শর্তে ভরা নতুন একটি staging.py"
      - "environment variable-এ staging-এর মান দিয়ে config.settings.prod ব্যবহার করা"
      - "DEBUG = True সহ dev.py ব্যবহার করা"
      - "সার্ভারে গিয়ে হাতে base.py এডিট করা"
    explanation: staging-কে production-এর একই code path চালাতে হবে, নয়তো সে production-এর configuration বাগ ধরতে পারবে না। আলাদা হবে শুধু মানগুলো।
exercise:
  prompt: >
    এই settings গুলো `bool(...)` দিয়ে একটি environment dictionary থেকে DEBUG পড়ে, তাই `"False"` হয়ে যায় `True` আর production
    debug মোডে চলে। এমন একটি `env_bool(value)` লিখুন যা শুধু `1`, `true`, `yes`, `on`-এর জন্য (case-insensitive) True রিটার্ন করে,
    এবং সেটি ব্যবহার করুন।
  hint: 'def env_bool(value) -> return value.strip().lower() in ("1", "true", "yes", "on")।'
---

## কেন এটা গুরুত্বপূর্ণ

`startproject` যে `settings.py` বানায় তা ল্যাপটপের জন্য দারুণ, কিন্তু সার্ভারে বিপজ্জনক: `DEBUG = True`, `django-insecure-` দিয়ে
শুরু হওয়া `SECRET_KEY`, SQLite, খালি `ALLOWED_HOSTS`। যেসব টিম প্রতি deployment-এর আগে এই একটি ফাইল হাতে বদলায়, তারা একদিন না
একদিন internet-এ debug পেজ ছেড়ে দেয় বা production ডেটাবেসের password git-এ commit করে ফেলে।

পেশাদার প্রজেক্টে **কোড** (সব জায়গায় অভিন্ন) আর **configuration** (environment ভেদে আলাদা) আলাদা রাখা হয় - ধারণাটি
Twelve-Factor App জনপ্রিয় করেছে। একই Docker image development, staging ও production-এ চলে; পার্থক্য শুধু environment variable-এ।
এই track-এর শেষ মডিউলটি Security, Deployment ও Docker-এর সবকিছু একসাথে করে এমন একটি configuration দাঁড় করায়, যার উপর ভরসা করা যায়।

## সহজ ব্যাখ্যা

দুটি কৌশল একসাথে কাজ করে:

1. **settings ভাগ করুন** মডিউলে:

```text
 config/settings/
   __init__.py
   base.py     সবার জন্য: INSTALLED_APPS, MIDDLEWARE, DRF, templates, static path
   dev.py      from .base import *   DEBUG=True, console ইমেইল, SQLite বা local Postgres
   prod.py     from .base import *   DEBUG=False, security settings, logging, আসল ইমেইল
   test.py     from .base import *   দ্রুত password hasher, locmem cache, eager Celery
```

   `DJANGO_SETTINGS_MODULE=config.settings.prod` মডিউলটি বেছে নেয়।

2. **secret ও environment-ভেদে বদলানো মান environment variable থেকে পড়ুন** (`DJANGO_SECRET_KEY`, `DATABASE_URL`,
   `REDIS_URL`, `DJANGO_ALLOWED_HOSTS`)। environment variable **সবসময় স্ট্রিং**, তাই boolean, integer ও লিস্ট স্পষ্টভাবে parse
   করুন, আর প্রয়োজনীয় কোনোটি না থাকলে শুরুতেই থেমে যান।

## বাস্তব জীবনের উপমা

আপনার অ্যাপ্লিকেশন হলো একটি **ভাড়ার গাড়ির মডেল**: সেই মডেলের প্রতিটি গাড়ি কারখানায় হুবহু একইভাবে বানানো (image)। **চাবি আর ভাড়ার
চুক্তিপত্র** (environment variable) প্রতিটি গ্রাহকের আলাদা - কে চালাতে পারবে, কোন fuel card ব্যবহার করবে। আপনি কখনো গ্রাহকের
credit card নম্বর dashboard-এ ঝালাই করে বসাবেন না (কোডে secret), আর বৈধ চাবি ছাড়া গাড়ি স্টার্টই নেয় না (fail fast), যাতে যে কেউ
চালিয়ে নিয়ে যেতে না পারে।

## ছবিতে ব্যাখ্যা

```text
 একটি image / একটি git commit
          |
          +-- dev:   DJANGO_SETTINGS_MODULE=config.settings.dev   ল্যাপটপে .env
          +-- CI:    DJANGO_SETTINGS_MODULE=config.settings.test  CI variable
          '-- prod:  DJANGO_SETTINGS_MODULE=config.settings.prod  secret store -> container env
                         |
                         '-- manage.py check --deploy  ->  "System check identified no issues."
```

## কোড উদাহরণ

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

## ধাপে ধাপে বিশ্লেষণ

1. `base.py`-তে থাকে সবার জন্য যা প্রযোজ্য। `BASE_DIR` তিন স্তর উপরে যায়, কারণ ফাইলটি এখন আসল `settings.py`-র চেয়ে এক ফোল্ডার
   গভীরে - ভাগ করার পর "templates not found" হওয়ার চিরচেনা কারণ।
2. `env_bool` আর `env_list` স্ট্রিংকে আসল type-এ বদলায়; `bool("False")` হতো `True`।
3. `dev.py`-তে নিরীহ মান হার্ড-কোড করা যায়; এটি কখনো সার্ভারে ব্যবহৃত হয় না।
4. `prod.py` `os.environ["DJANGO_SECRET_KEY"]` ব্যবহার করে, তাই secret না থাকলে চালুর সময়ই `KeyError` ওঠে - deployment অনিরাপদভাবে
   চলার বদলে জোরে ব্যর্থ হয়।
5. `dj_database_url.config()` `DATABASE_URL` পড়ে (`pip install dj-database-url`); `conn_max_age` connection পুনরায় ব্যবহার করে আর
   `conn_health_checks` মরা connection ফেলে দেয়।
6. `LOGGING` log পাঠায় stdout-এ, যেখান থেকে Docker, systemd বা platform সেগুলো সংগ্রহ করে। `django.security` সতর্কবার্তা (যেমন
   `DisallowedHost`) দৃশ্যমান থাকে।
7. `.env.example` প্রতিটি variable নথিভুক্ত করে; আসল `.env` থাকে `.gitignore` ও `.dockerignore`-এ।
8. go-live-এর আগে `check --deploy`-কে কোনো সমস্যা না পাওয়ার রিপোর্ট দিতে হবে, আর এটি CI-তে চলা উচিত।

**DEBUG=False go-live checklist**

* `DEBUG=False`; environment থেকে আসা শক্ত `SECRET_KEY`; `ALLOWED_HOSTS` ও `CSRF_TRUSTED_ORIGINS` (scheme সহ) সেট।
* সর্বত্র HTTPS: `SECURE_SSL_REDIRECT`, proxy-র পেছনে `SECURE_PROXY_SSL_HEADER`, HSTS, secure cookie।
* `DATABASE_URL` দিয়ে PostgreSQL; migration প্রয়োগ করা; backup শিডিউল করা এবং restore পরীক্ষিত।
* `STATIC_ROOT` + `collectstatic` + WhiteNoise/nginx; media একটি volume বা object storage-এ।
* nginx-এর পেছনে Gunicorn/Uvicorn; Celery worker ও একটিমাত্র beat প্রসেস; private network-এ Redis।
* stdout-এ logging, error tracking (যেমন Sentry), error ইমেইলের জন্য `ADMINS`, একটি health-check endpoint।
* custom 404/500 টেমপ্লেট; `python manage.py check --deploy` পরিষ্কার; test suite সবুজ।

## আরেকটি উদাহরণ

একটি deployment-এর উচিত configuration-এর সব সমস্যা একবারেই জানানো, একটি করে ক্র্যাশ নয়। এই স্ক্রিপ্টটি অ্যাপ্লিকেশন চালুর আগে পুরো
environment যাচাই করে।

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

এখানে নতুন যা আছে:

* সমস্যাগুলো একটি লিস্টে জমা করে একসাথে জানানো হয়, যা কয়েকটি ব্যর্থ deployment বাঁচায়।
* শুধু মান আছে কি না নয়, মানের গুণও যাচাই হয়: দৈর্ঘ্য, নিষিদ্ধ wildcard আর সংখ্যার ফরম্যাট।
* বার্তাগুলো variable-এর নাম বলে, কিন্তু secret নিজে কখনো প্রিন্ট করে না।
* আউটপুট হলো `bad 4 problems` সহ চারটি লাইন (`DATABASE_URL` নেই, ছোট secret key, wildcard host, সংখ্যা নয় এমন HSTS মান), তারপর
  `good OK`।

## আরও গভীরে

**সবাইকে লগআউট না করে secret key বদলানো।** `SECRET_KEY` session, password-reset লিংক ও message সই করে। ফাঁস হলে বদলাতেই হবে - কিন্তু
বদলালে সব signature একসাথে বাতিল হয়ে যায়। Django 4.1 থেকে পুরোনো key গুলো `SECRET_KEY_FALLBACKS`-এ রাখা যায়: নতুন signature নতুন
key দিয়ে হয়, আর কয়েক দিন পর fallback সরানো পর্যন্ত পুরোনোগুলোও গ্রহণ করা হয়।

```python norun
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
SECRET_KEY_FALLBACKS = env_list("DJANGO_SECRET_KEY_FALLBACKS")   # old keys, comma-separated, removed later
```

**ফাইল হিসেবে secret।** Docker Swarm ও Kubernetes environment variable-এর বদলে secret-কে ফাইল হিসেবে (`/run/secrets/db_password`)
mount করতে পারে, যাতে সেগুলো `docker inspect`-এর আউটপুট আর crash dump-এ না আসে। একটি ছোট helper, যা `DJANGO_SECRET_KEY_FILE` থাকলে
সেটি পড়ে আর না থাকলে `DJANGO_SECRET_KEY`-তে ফিরে যায়, বাকি settings না বদলেই দুটি ধরনই সমর্থন করে।

**`STORAGES` সেটিং দিয়ে static ফাইল।** Django 4.2 থেকে storage backend একটি dictionary-তে কনফিগার করা হয়। `prod.py`-তে
`"staticfiles"` entry-টিকে WhiteNoise-এর compressed manifest storage (`whitenoise.storage.CompressedManifestStaticFilesStorage`)-এ
দিন, যাতে ফাইলের নামে কনটেন্টের hash থাকে আর ব্রাউজার এক বছর cache করতে পারে। manifest-এর কারণে হারানো ফাইল production-এ ভাঙা পেজ
বানানোর বদলে `collectstatic`-এর সময়ই জোরে ব্যর্থ হয়।

**Library।** `django-environ` ও `environs` আপনার হাতে লেখা `env_bool`/`env_list` helper মুড়ে দেয়, আর URL, JSON ও duration parse করা
যোগ করে। বড় প্রজেক্টের জন্য ভালো পছন্দ; তবে প্রতিটি environment variable যে শুরুতে সাধারণ স্ট্রিং, তা বোঝার সেরা উপায় এখনো একবার
নিজে helper গুলো লেখা।

**Staging হলো ছোট সংখ্যার production।** staging environment-এ নিজস্ব environment মান সহ `config.settings.prod` ব্যবহার করা উচিত -
বিশেষ শর্তে ভরা তৃতীয় কোনো settings মডিউল নয় - নয়তো যে configuration বাগ ধরার জন্য এটি আছে, সেটিই ধরতে পারবে না।

## সাধারণ ভুলগুলো

* **`bool(os.environ.get("DEBUG"))`** - প্রতিটি অ-খালি স্ট্রিংই `True`।
* production settings-এ **secret-এর ডিফল্ট মান** (`get("SECRET_KEY", "dev")`)।
* **`.env` commit করা** বা log ও error বার্তায় secret প্রিন্ট করা।
* settings-কে package-এ সরানোর পর **`BASE_DIR` হালনাগাদ করতে ভুলে যাওয়া**।
* আলাদা configuration মানের বদলে **environment ভেদে আলাদা code path** (view-গুলোতে ছড়ানো `if ENV == "prod": ...`)।
* ঘটনা ঘটার আগে পর্যন্ত **কখনো `check --deploy` না চালানো**।
* "error টা সরাতে" **`ALLOWED_HOSTS = ["*"]`** - এতে Host-header যাচাই বন্ধ হয়ে যায়, যা password-reset লিংক ও cache key-কে নকল host
  থেকে বাঁচায়।
* **scheme ছাড়া `CSRF_TRUSTED_ORIGINS`** (`https://campus-events.example.org`-এর বদলে `campus-events.example.org`)। Django 4.0 থেকে
  scheme বাধ্যতামূলক, আর একটি system-check error (`4_0.E001`) সার্ভার চালু হতে দেয় না।
* **`SECURE_PROXY_SSL_HEADER` ছাড়া proxy-র পেছনে `SECURE_SSL_REDIRECT = True`** - Django প্রতিটি রিকোয়েস্টে nginx থেকে সাধারণ HTTP
  দেখে আর অনন্তকাল redirect করে। proxy সত্যিই header-টি overwrite করলে তবেই সেটি সেট করুন।
* **প্রথম দিনেই এক বছরের HSTS চালু করা।** ছোট `SECURE_HSTS_SECONDS` (যেমন 3600) দিয়ে শুরু করুন, সব জায়গায় HTTPS চলছে নিশ্চিত হোন,
  তারপর বাড়ান; ব্রাউজার policy মনে রাখে, আর তাকে তাড়াতাড়ি ভুলতে বলা যায় না।

## নিজে চেষ্টা করুন

এই লেসনের helper গুলো একটি সাধারণ পাইথন ফাইলে ব্যবহার করুন।

1. `env_int(env, name, default)` লিখে `({"N": "8"}, "N", 3)` ও `({}, "N", 3)` দিয়ে কল করুন।
   *প্রত্যাশিত:* `8` ও `3`।
2. `env_bool`-এর লজিকটি `" YES "`, `"0"` ও `""` দিয়ে কল করুন।
   *প্রত্যাশিত:* `True`, `False`, `False`।
3. `check_env`-এ একটি নিয়ম যোগ করুন: `DJANGO_DEBUG` যেকোনো গ্রহণযোগ্য বানানে true হলে
   `DJANGO_DEBUG must be off in production` জানান। `good` environment-এর সাথে `"DJANGO_DEBUG": "on"` যোগ করে চালান।
   *প্রত্যাশিত:* বার্তাটিসহ `good 1 problems`।

environment থেকে আসা প্রতিটি মানকে parse না করা পর্যন্ত অবিশ্বস্ত টেক্সট ধরে নিন।

## ছোট অ্যাসাইনমেন্ট

Campus Events-এর settings `base`, `dev`, `test` ও `prod`-এ ভাগ করুন। প্রতিটি secret ও host name environment variable-এ সরান,
`.env.example` যোগ করুন, আর `manage.py`, `wsgi.py`, `asgi.py` ও Celery-র ডিফল্ট করুন `config.settings.dev`, যখন production স্পষ্টভাবে
`DJANGO_SETTINGS_MODULE` সেট করবে। production settings ও নকল environment মান দিয়ে `check --deploy --fail-level WARNING` চালায় এমন
একটি CI step যোগ করুন।

## সারসংক্ষেপ

* settings-কে base/dev/test/prod-এ ভাগ করুন; `DJANGO_SETTINGS_MODULE` দিয়ে বেছে নিন।
* configuration আসে environment variable থেকে; type স্পষ্টভাবে parse করুন আর secret না থাকলে সাথে সাথে থামুন।
* `DATABASE_URL`, stdout-এ logging ও error tracking একটি production configuration সম্পূর্ণ করে।
* প্রতিটি launch-এর আগে go-live checklist আর `check --deploy` ব্যবহার করুন।
* প্রথম DRF view থেকে নিরাপদ, container-এ চলা, production-এর জন্য প্রস্তুত API পর্যন্ত পুরো পথটি এখন আপনার জানা।
