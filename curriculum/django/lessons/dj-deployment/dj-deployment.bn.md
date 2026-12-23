---
title: "Deployment: Gunicorn, Uvicorn, nginx এবং WhiteNoise"
objectives:
  - runserver কেন production-এর জন্য নয় এবং একটি WSGI/ASGI application server কী কাজ করে তা ব্যাখ্যা করা।
  - Gunicorn (WSGI) অথবা Gunicorn + Uvicorn worker (ASGI) দিয়ে Django চালানো এবং worker সংখ্যা ঠিক করা।
  - TLS, buffering ও media ফাইলের জন্য সামনে reverse proxy হিসেবে nginx বসানো।
  - collectstatic, STATIC_ROOT ও WhiteNoise দিয়ে static ফাইল পরিবেশন করা এবং বারবার একইভাবে করা যায় এমন একটি release পদ্ধতি অনুসরণ করা।
quiz:
  - question: production-এ python manage.py runserver ব্যবহার করা উচিত নয় কেন?
    options:
      - "এটি JSON পরিবেশন করতে পারে না"
      - "এটি একটি development সার্ভার: এর নিরাপত্তা অডিট করা হয়নি, পারফরম্যান্স বা একসাথে অনেক ক্লায়েন্টের জন্য এটি টিউন করা নয়, আর এটি কোড বদলালেই নিজে থেকে রিলোড হয়"
      - "এটি শুধু Windows-এ কাজ করে"
      - "এর জন্য DEBUG=False লাগে"
    explanation: Django-র নিজের ডকুমেন্টেশনেই বলা আছে runserver শুধু development-এর জন্য। production-এ reverse proxy-র পেছনে Gunicorn বা Uvicorn-এর মতো application server ব্যবহার করা হয়।
  - question: "Gunicorn sync worker-এর জন্য প্রচলিত শুরুর হিসাব হলো (2 x CPU core) + 1। এটি কী প্রিন্ট করে?"
    explanation: সূত্রটি কেবল শুরু করার একটি জায়গা; মেমোরি ও latency মেপে প্রয়োজনমতো বদলে নিন।
  - question: python manage.py collectstatic কী করে?
    options:
      - "ডেটাবেস কমপ্রেস করে"
      - "প্রতিটি app এবং STATICFILES_DIRS থেকে static ফাইলগুলো একটি ফোল্ডারে, অর্থাৎ STATIC_ROOT-এ কপি করে, যাতে ওয়েব সার্ভার বা WhiteNoise সেগুলো পরিবেশন করতে পারে"
      - "media ফাইল S3-তে আপলোড করে"
      - "migration রান করে"
    explanation: production-এ static ফাইল app ফোল্ডার থেকে পরিবেশন করা হয় না। collectstatic সেগুলো এক জায়গায় জড়ো করে (আর manifest storage থাকলে caching-এর জন্য ফাইলের নামে hash যোগ করে)।
  - question: প্রজেক্টের অন্য জায়গায় async view ও websocket ব্যবহার হয় বলে আপনি ASGI application পরিবেশন করছেন। কোন কমান্ডটি সঠিক?
    options:
      - "gunicorn config.wsgi:application -k uvicorn_worker.UvicornWorker"
      - "gunicorn config.asgi:application -k uvicorn_worker.UvicornWorker"
      - "python manage.py runserver --asgi"
      - "uvicorn config.wsgi:application"
    explanation: "ASGI-র entry point হলো config.asgi:application। Gunicorn প্রসেসগুলো পরিচালনা করে আর Uvicorn worker ক্লাস (প্যাকেজ uvicorn-worker) ASGI বোঝে। সরাসরি \"uvicorn config.asgi:application --workers 4\" চালালেও কাজ হয়।"
  - question: এটি এমন একটি release script-এর অনুকরণ, যা প্রথম ব্যর্থ ধাপেই থেমে যায়। এটি কী প্রিন্ট করে?
    explanation: check ধাপটি ব্যর্থ হলে লুপ break করে, তাই restart পর্যন্ত পৌঁছানোই হয় না। release script-কে প্রথম ব্যর্থতাতেই থামতে হবে - তাতে আধা-প্রস্তুত নতুন ভার্সনের বদলে পুরোনো ভার্সনটিই চলতে থাকে।
  - question: "একটি deploy-এর পর সাইটে \"502 Bad Gateway\" দেখাচ্ছে, অথচ nginx প্রসেস স্বাভাবিকভাবেই চলছে। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - "ব্রাউজারের cache ভরে গেছে"
      - "nginx Gunicorn-এর কাছ থেকে উত্তর পাচ্ছে না - সেটি চালু হতে গিয়ে ক্র্যাশ করেছে, অন্য port-এ শুনছে, অথবা কোনো worker টাইমআউট হয়েছে"
      - "collectstatic রান করা হয়নি"
      - "TLS সার্টিফিকেটের মেয়াদ শেষ হয়ে গেছে"
    explanation: "502 মানে nginx বলছে \"আমার পেছনের সার্ভার ঠিকমতো উত্তর দেয়নি\"। আগে Gunicorn-এর লগ আর তার bind address দেখুন। static ফাইল না থাকলে স্টাইলহীন পেজ বা 404 আসে, আর সার্টিফিকেটের মেয়াদ শেষ হলে ব্রাউজার সতর্কবার্তা দেখায় - 502 নয়।"
exercise:
  prompt: >
    এই হেল্পারটি ভিন্ন ভিন্ন CPU সংখ্যার সার্ভারের জন্য Gunicorn কমান্ড তৈরি করে। এটি `2 * cores` সংখ্যক worker
    ব্যবহার করছে এবং প্রতিটি network interface-এ bind করছে। এটি ঠিক করুন যাতে `(2 x cores) + 1` নিয়ম ব্যবহার হয় এবং
    শুধু `127.0.0.1:8000`-এ bind হয়, কারণ একই মেশিনের nginx-ই একমাত্র ক্লায়েন্ট যার Gunicorn পর্যন্ত পৌঁছানোর কথা।
  hint: worker-এর সূত্রে 1 যোগ করুন এবং 0.0.0.0-এর জায়গায় 127.0.0.1 বসান।
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন Campus Events API চলছিল `http://127.0.0.1:8000`-এ, `runserver` দিয়ে। আসল শিক্ষার্থীদের এটি দরকার
`https://campus-events.example.org`-এ, দিনে 24 ঘণ্টা, যেখানে হঠাৎ ট্রাফিক বেড়ে গেলে বা রিস্টার্ট হলেও সেটি টিকে থাকবে।
Deployment-এই অনেক জুনিয়র ডেভেলপার আটকে যান: অ্যাপটি "আমার মেশিনে তো চলে", কিন্তু production-এ দেখা যায় স্টাইলহীন পেজ,
400 error অথবা 502 Bad Gateway।

Django-র ক্লাসিক production stack - একটি application server (Gunicorn বা Uvicorn), একটি reverse proxy (nginx) এবং
static ফাইলের একটি কৌশল (WhiteNoise বা nginx) - সবার কাছে সুপরিচিত, চালাতে খরচ কম, আর ইন্টারভিউতে ও virtual server-এ
এখনো এটিই ডিফল্ট উত্তর। যেসব প্ল্যাটফর্ম nginx-কে আড়ালে রাখে, সেখানেও ধারণাগুলো একই থাকে।

## সহজ ব্যাখ্যা

তিনটি স্তর, প্রতিটির একটি করে কাজ:

* **nginx (reverse proxy)** - ইন্টারনেটের মুখোমুখি থাকে: HTTPS এখানেই শেষ হয় (TLS termination), HTTP-কে HTTPS-এ
  redirect করে, ধীরগতির ক্লায়েন্টদের buffer করে, আপলোডের আকার সীমিত রাখে, ব্যবহারকারীর আপলোড করা media পরিবেশন করে,
  আর বাকি সবকিছু app server-এর কাছে পাঠিয়ে দেয়।
* **Gunicorn / Uvicorn (application server)** - কয়েকটি পাইথন প্রসেস (**worker**) চালায়, যার প্রতিটি Django লোড করে
  রিকোয়েস্ট সামলায়। Django এদের সাথে কথা বলে **WSGI** (`config/wsgi.py`, synchronous) অথবা **ASGI**
  (`config/asgi.py`, async চালাতে সক্ষম) এর মাধ্যমে।
* **Django** - আপনার কোড, সাথে `DEBUG=False`, production settings, migrate করা ডেটাবেস এবং collect করা static ফাইল।

**Static ফাইল** (CSS, JS, admin-এর asset) আপনার কোডেরই অংশ। `collectstatic` সেগুলো `STATIC_ROOT`-এ কপি করে;
**WhiteNoise** থাকলে Django নিজেই সেগুলো দক্ষভাবে পরিবেশন করতে পারে - দীর্ঘমেয়াদি cache header ও compression সহ - ফলে
এগুলোর জন্য আলাদা nginx কনফিগারেশন লাগে না। **Media ফাইল** (আপলোড) হলো ব্যবহারকারীর ডেটা; এগুলো পরিবেশন করে nginx অথবা
object storage।

## বাস্তব জীবনের উপমা

একটি ব্যস্ত রেস্তোরাঁর কথা ভাবুন। **nginx** হলো দরজার অভ্যর্থনা ডেস্ক: রিজার্ভেশন যাচাই করে (TLS), অতিথিদের বসায়,
কখনো না বদলানো ছাপানো মেনু হাতে দেয় (static ফাইল) এবং অর্ডার রান্নাঘরে পাঠায়। **Gunicorn** হলো প্রধান শেফ, যিনি
নির্দিষ্ট সংখ্যক রাঁধুনির (**worker**) একটি দল পরিচালনা করেন; কোনো রাঁধুনি অসুস্থ হয়ে পড়লে তাঁর জায়গায় নতুন একজন নেওয়া
হয়। **Django** হলো রেসিপির বই, যা প্রত্যেক রাঁধুনি অনুসরণ করেন। এমন রেস্তোরাঁ আপনি কখনোই চালাবেন না যেখানে মালিক নিজেই
প্রতিটি পদ রান্না করছেন আবার দরজাও সামলাচ্ছেন - সেটাই হলো `runserver`।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

WhiteNoise দিয়ে static ফাইলের production settings (Django 4.2+ এ `STORAGES` সেটিং ব্যবহার হয়):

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

Gunicorn-এর কনফিগারেশন ফাইল:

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

nginx-এর site কনফিগারেশন:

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

release পদ্ধতি, প্রতিবার একইভাবে:

```bash
git pull                                   # or deploy a new image / artefact
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py collectstatic --noinput
python manage.py check --deploy
sudo systemctl restart campus-gunicorn     # and restart Celery workers too
```

## ধাপে ধাপে বিশ্লেষণ

1. `WhiteNoiseMiddleware` অবশ্যই `SecurityMiddleware`-এর ঠিক পরে বসবে, যাতে session, CSRF ও আপনার view চলার আগেই static
   রিকোয়েস্টের উত্তর দেওয়া হয়ে যায়।
2. `STATIC_ROOT` হলো সেই একমাত্র ফোল্ডার যা `collectstatic` ভরে; এটি না থাকলে `collectstatic` চলতেই রাজি হয় না।
3. `CompressedManifestStaticFilesStorage` ফাইলের gzip/brotli সংস্করণ এবং `app.4f2a9c.css`-এর মতো hash-যুক্ত নাম তৈরি করে,
   ফলে ব্রাউজার সেগুলো এক বছর cache করে রাখতে পারে, আবার deploy-এর পর নতুন সংস্করণও পেয়ে যায়। manifest storage থাকলে কোনো
   template যদি এমন ফাইলের কথা বলে যা নেই, তাহলে error ওঠে - ফলে টাইপের ভুল ব্যবহারকারীর চোখে পড়ার আগেই ধরা পড়ে।
4. `bind = "127.0.0.1:8000"` Gunicorn-কে প্রাইভেট রাখে; বাইরে উন্মুক্ত থাকে শুধু nginx।
5. `workers = cores * 2 + 1` হলো sync worker-এর জন্য শুরুর একটি হিসাব; প্রতিটি worker নিজস্ব মেমোরি সহ একটি পূর্ণাঙ্গ
   প্রসেস। `timeout = 30` আটকে যাওয়া worker-কে মেরে ফেলে।
6. nginx `Host` (যা `ALLOWED_HOSTS`-এর সাথে মিলিয়ে দেখা হয়) এবং `X-Forwarded-Proto` (যা `SECURE_PROXY_SSL_HEADER`
   ব্যবহার করে) পাঠিয়ে দেয়, HTTP-কে HTTPS-এ redirect করে এবং media সরাসরি পরিবেশন করে।
7. release script রিস্টার্টের **আগে** `migrate` ও `collectstatic` চালায়, তাই নতুন কোড কখনো পুরোনো schema বা অনুপস্থিত
   asset নিয়ে চলে না। একটি process manager (systemd, supervisor, অথবা container প্ল্যাটফর্ম) ক্র্যাশ করা প্রসেসগুলো আবার
   চালু করে দেয়।

## আরেকটি উদাহরণ

বিশ্লেষণের ৩ নম্বর ধাপে বলা হয়েছে, manifest storage ফাইলগুলোকে hash-যুক্ত নাম দেয়। ব্যাপারটি নিজের চোখে কাজ করতে দেখলে
বিশ্বাস করা সহজ হয়, তাই `CompressedManifestStaticFilesStorage` থাকলে `collectstatic` এবং `{% static %}` template tag
যা করে, তার একটি ছোট খাঁটি-পাইথন মডেল নিচে দেওয়া হলো। এখানে দুটি release তুলনা করা হয়েছে: দ্বিতীয়টিতে শুধু CSS ফাইলটি
বদলেছে।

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

এখানে নতুন যা আছে:

* hash হিসাব করা হয় ফাইলের **কনটেন্ট** থেকে, তারিখ বা ভার্সন নম্বর থেকে নয়। CSS বদলেছে, তাই তার URL-ও বদলেছে:
  `/static/css/app.945f4436.css -> /static/css/app.1e1324ee.css (changed)`। ব্রাউজার নতুন URL দেখে সাথে সাথে নতুন ফাইলটি
  ডাউনলোড করে - deploy-এর পর কাউকে আর "দয়া করে Ctrl+F5 চাপুন" বলতে হয় না।
* JavaScript ফাইলটি দুই release-এই হুবহু এক, তাই তার নামও একই থাকে:
  `/static/js/app.3f8c4101.js -> /static/js/app.3f8c4101.js (same URL, still cached)`। এ কারণেই WhiteNoise নিশ্চিন্তে
  ব্রাউজারকে বলতে পারে hash-যুক্ত ফাইল এক বছর cache করে রাখতে।
* **manifest** হলো সেই ডিকশনারি, যা template-এ আপনার লেখা নামকে (`css/app.css`) ডিস্কের hash-যুক্ত নামের সাথে মিলিয়ে
  দেয়। `collectstatic` চলার সময় Django এটি `STATIC_ROOT`-এর ভেতরে `staticfiles.json` ফাইলে লিখে রাখে।
* template-এ টাইপের ভুল হলে তা জোরেশোরেই ধরা পড়ে। শেষ লাইনটি প্রিন্ট করে
  `error: Missing staticfiles manifest entry for 'css/ap.css'` - আসল Django-ও ঠিক এই বার্তাই দেয়, আর এ কারণেই
  `collectstatic` চালাতে ভুলে গেলে নীরবে স্টাইলহীন পেজ না এসে 500 error দেখা যায়।

## সাধারণ ভুলগুলো

* **`DEBUG=False` করার পর স্টাইলহীন admin** - Django তখন নিজে static ফাইল পরিবেশন করা বন্ধ করে দেয়; আপনি WhiteNoise/nginx
  অথবা `collectstatic` ভুলে গেছেন।
* **`STATIC_ROOT` নেই** - `ImproperlyConfigured: You're using the staticfiles app without having set the
  STATIC_ROOT setting to a filesystem path.`
* **502 Bad Gateway** - nginx Gunicorn পর্যন্ত পৌঁছাতে পারছে না: ভুল port, Gunicorn ক্র্যাশ করেছে (তার লগ দেখুন), অথবা
  কোনো ধীর রিকোয়েস্টে একটি worker টাইমআউট হয়েছে।
* **পাবলিক সার্ভারে Gunicorn-কে `0.0.0.0`-এ bind করা**, যাতে nginx ও TLS-কে পাশ কাটিয়ে সরাসরি ঢোকা যায়।
* **নতুন ভার্সন চালুর আগে `migrate` ভুলে যাওয়া** - `ProgrammingError: column ... does not exist`।
* **WhiteNoise দিয়ে media পরিবেশন করা** - এটি শুধু সেই static ফাইলগুলো সামলায় যেগুলো চালু হওয়ার সময় জানা থাকে; আপলোডের
  জন্য nginx অথবা object storage লাগে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি Playground-এ চালানোর মতো ছোট পাইথন প্রোগ্রাম; তৃতীয়টি উপরের কনফিগারেশন ফাইলগুলো পড়ে বোঝার
অনুশীলন।

1. **ছোট সার্ভারের worker।** `workers(cores, memory_mb)` লিখুন, যা `2 * cores + 1` এবং `memory_mb // 150`-এর মধ্যে
   ছোটটি রিটার্ন করে (ধরে নিন একটি worker-এর প্রায় 150 MB লাগে)। `(2, 2048)`, `(4, 1024)` এবং `(1, 512)`-এর জন্য ফলাফল
   প্রিন্ট করুন। *প্রত্যাশিত:* `5 6 3` - দ্বিতীয় সার্ভারে সীমা ঠিক করছে মেমোরি, CPU নয়।
2. **যে release থেমে যায়।** release-এর পাঁচটি কমান্ড (`install`, `migrate`, `collectstatic`, `check`, `restart`) একটি
   লিস্টে রাখুন, সাথে একটি set `failing = {"collectstatic"}`। ধাপগুলোর উপর লুপ চালান, প্রতিটি সফল ধাপের জন্য
   `ok: <step>` প্রিন্ট করুন, আর প্রথম ব্যর্থ ধাপে `FAILED: <step> - release aborted` প্রিন্ট করে থেমে যান।
   *প্রত্যাশিত:* তিনটি লাইন - `ok: install`, `ok: migrate`, `FAILED: collectstatic - release aborted` - এবং কোনো
   `restart` নেই।
3. **একটি রিকোয়েস্টের পথ অনুসরণ করুন।** উপরের nginx কনফিগারেশন ধরে লিখে ফেলুন, ব্রাউজার থেকে ডিস্কের ফাইল পর্যন্ত
   `http://campus-events.example.org/media/posters/fair.png`-এর কী কী ঘটে। *প্রত্যাশিত:* port-80 সার্ভার `https://`
   URL-এ `301` উত্তর দেয়; port-443 সার্ভার `location /media/`-এর সাথে মেলে এবং nginx নিজেই
   `/srv/campus/media/posters/fair.png` পড়ে - Gunicorn ও Django রিকোয়েস্টটি দেখতেই পায় না।

কোনো deployment ঠিকমতো কাজ না করলে রিকোয়েস্ট যে পথে যায় সেই পথেই হাঁটুন - ব্রাউজার, nginx, Gunicorn, Django - এবং ওই
ক্রমেই প্রতিটি স্তরের লগ দেখুন। প্রথম যে স্তরে রিকোয়েস্টটির কোনো চিহ্ন নেই, সমস্যা সেখানেই।

## ছোট অ্যাসাইনমেন্ট

Campus Events API একটি ছোট Linux VM-এ (অথবা লোকাল VM/WSL-এ) deploy করুন: PostgreSQL, Redis ও nginx ইনস্টল করুন, Gunicorn-এর
জন্য একটি এবং Celery worker-এর জন্য একটি `systemd` unit তৈরি করুন, self-signed সার্টিফিকেট দিয়ে nginx কনফিগার করুন, release
পদ্ধতিটি চালান এবং নিশ্চিত হোন যে admin স্টাইলসহ দেখাচ্ছে, `/api/events/` HTTPS-এ কাজ করছে এবং `check --deploy` কোনো সমস্যা
দেখাচ্ছে না। ধাপগুলো `docs/DEPLOYMENT.md` নামে লিখে রাখুন।

## সারসংক্ষেপ

* Production = nginx (TLS, proxy, media) + Gunicorn/Uvicorn worker + `DEBUG=False` সহ Django।
* WSGI entry `config.wsgi:application`; Uvicorn worker সহ ASGI entry `config.asgi:application`।
* static ফাইলের জন্য `STATIC_ROOT` + `collectstatic` + WhiteNoise; media হলো ব্যবহারকারীর ডেটা, যা আলাদাভাবে পরিবেশন করা হয়।
* Release: install, migrate, collectstatic, check --deploy, তারপর app ও worker রিস্টার্ট।
* এরপর: **Docker**, পুরো stack-কে হুবহু পুনরুৎপাদনযোগ্যভাবে প্যাকেজ করার জন্য।
