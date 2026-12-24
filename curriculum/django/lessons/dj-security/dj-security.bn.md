---
title: "Security: একটি Django API সুরক্ষা"
objectives:
  - সবচেয়ে প্রচলিত web আক্রমণ - XSS, CSRF, SQL injection, clickjacking, broken access control - এবং প্রতিটির বিরুদ্ধে Django-র প্রতিরক্ষা ব্যাখ্যা করা।
  - ALLOWED_HOSTS, CSRF_TRUSTED_ORIGINS, HTTPS, HSTS ও secure cookie সঠিকভাবে কনফিগার করা।
  - Django-র hasher দিয়ে password রাখা এবং SECRET_KEY ও অন্যান্য secret কোডের বাইরে রাখা।
  - python manage.py check --deploy, throttling ও CORS সেটিং দিয়ে API শক্ত করা।
quiz:
  - question: কোন কুয়েরিটি SQL injection-এর ঝুঁকিতে আছে?
    options:
      - "Event.objects.filter(title__icontains=q)"
      - "Event.objects.raw(\"SELECT * FROM events_event WHERE title = %s\", [q])"
      - "Event.objects.raw(f\"SELECT * FROM events_event WHERE title = '{q}'\")"
      - "Event.objects.extra(where=[\"title = %s\"], params=[q])"
    explanation: f-string দিয়ে SQL বানালে ব্যবহারকারীর ইনপুট SQL টেক্সটের ভেতরে ঢুকে যায়। ORM আর parameterised raw query মানটি আলাদাভাবে পাঠায়।
  - question: DEBUG=False অবস্থায় evil.example.com Host header সহ একটি রিকোয়েস্ট এল, যা ALLOWED_HOSTS-এ নেই। কী হবে?
    options:
      - "রিকোয়েস্টটি স্বাভাবিকভাবে পরিবেশিত হবে"
      - "Django DisallowedHost তুলে 400 Bad Request রিটার্ন করবে"
      - "Django প্রথম অনুমোদিত host-এ redirect করবে"
      - "Django 403 Forbidden রিটার্ন করবে"
    explanation: Host header যাচাই cache poisoning আর password-reset লিংক poisoning থেকে বাঁচায়। error-টি django.security.DisallowedHost-এর অধীনে log হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: escaping markup অক্ষরগুলোকে entity বানায়, তাই ব্রাউজার টেক্সটটি চালানোর বদলে দেখায়। Django টেমপ্লেট এটি নিজে থেকেই করে।
  - question: যে DRF API শুধু Authorization header-এ JWT ব্যবহার করে, তার কি CSRF সুরক্ষা লাগে?
    options:
      - "হ্যাঁ, সবসময়"
      - "ওই রিকোয়েস্টগুলোর জন্য লাগে না - ব্রাউজার Authorization header নিজে থেকে যোগ করে না। authentication স্বয়ংক্রিয় হলে, যেমন session cookie, তখনই CSRF গুরুত্বপূর্ণ"
      - "কোনো API-রই কখনো CSRF লাগে না"
      - "শুধু GET রিকোয়েস্টের জন্য"
    explanation: CSRF সেই credential-এর অপব্যবহার করে যা ব্রাউজার নিজেই পাঠায় (cookie)। DRF CSRF প্রয়োগ করে SessionAuthentication-এ, token বা JWT authentication-এ নয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: ALLOWED_HOSTS-এ সামনের dot ডোমেইন ও তার subdomain দুটোই মেলায়। evilcampus.edu .campus.edu দিয়ে শেষ হয় না, তাই প্রত্যাখ্যাত।
  - question: একজন ছাত্র GET /api/registrations/57/ কল করে আরেকজন ছাত্রের registration দেখতে পেল। রিকোয়েস্টটি authenticated। দুর্বলতাটি কী?
    options:
      - "SQL injection"
      - "Broken access control, কারণ queryset বা object permission row-গুলোকে মালিকের মধ্যে সীমিত করে না"
      - "Cross-site scripting"
      - "Clickjacking"
    explanation: শুধু লগইন থাকাই যথেষ্ট নয়। get_queryset()-কে request.user-এ সীমিত করুন বা object permission যোগ করুন, যাতে URL-এর id বদলে কিছুই পাওয়া না যায়।
exercise:
  prompt: >
    হাতে বানানো এই renderer ইভেন্টের title সরাসরি HTML-এ বসিয়ে দেয়, তাই script ট্যাগ থাকা title প্রতিটি ভিজিটরের ব্রাউজারে চলবে
    (stored XSS)। Django-র টেমপ্লেট auto-escaping যেমন করে, সেভাবে বসানোর আগে standard library দিয়ে title-টি escape করুন।
  hint: import html করুন এবং title-কে html.escape(...) দিয়ে মুড়ে দিন।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events API-তে আছে ছাত্রদের নাম, ইমেইল ঠিকানা আর তারা কোন ইভেন্টে যায় সেই তথ্য, আর আয়োজকেরা এমন পেজ বানান যা হাজার
হাজার মানুষ দেখে। একটিমাত্র ভুল - escape না করা title, raw query-তে `f`-string, বাদ পড়া permission, internet-এ `DEBUG=True` - ডেটা
ফাঁস করতে পারে বা আক্রমণকারীকে অন্যের হয়ে কাজ করতে দিতে পারে। নিরাপত্তার সমস্যা ব্যয়বহুল, বিব্রতকর এবং প্রায়ই আইনত
রিপোর্ট করতে হয়।

ভালো খবর: Django অনেক দিক থেকে ডিফল্টেই নিরাপদ। বাস্তবের বেশিরভাগ ঘটনা ঘটে তখন, যখন ডেভেলপার কোনো সুরক্ষা বন্ধ করে দেন, পাশ
কাটান, বা production-এ কোনো সেটিং ভুলে যান। এই লেসন প্রতিটি প্রচলিত আক্রমণকে সেটি থামানো Django ফিচারের সাথে মিলিয়ে দেখায়।

## সহজ ব্যাখ্যা

| আক্রমণ | আক্রমণকারী কী করে | Django / DRF-এর প্রতিরক্ষা |
|---|---|---|
| **XSS** | অন্যরা দেখে এমন পেজে `<script>` ঢোকায় | টেমপ্লেট auto-escaping; ব্যবহারকারীর ইনপুটে কখনো `mark_safe` নয় |
| **CSRF** | লগইন করা ব্যবহারকারীর ব্রাউজার দিয়ে লুকানো POST পাঠায় | `CsrfViewMiddleware`, CSRF token; session auth-এ DRF তা প্রয়োগ করে |
| **SQL injection** | ইনপুটে SQL ঢোকায় | ORM parameterise করে; `raw()`-এ `params=` ব্যবহার করুন |
| **Clickjacking** | আপনার সাইট অদৃশ্য frame-এ রাখে | `XFrameOptionsMiddleware` (ডিফল্ট `DENY`) |
| **Host header আক্রমণ** | লিংক/cache বিষাক্ত করতে নকল `Host` পাঠায় | `ALLOWED_HOSTS` |
| **Broken access control** | URL-এর id বদলায় | permission + `get_queryset()` দিয়ে সীমা |
| **Credential stuffing** | ফাঁস হওয়া password চেষ্টা করে | password hasher, validator, throttling |
| **Sniffing** | public Wi-Fi-তে ট্রাফিক পড়ে | HTTPS, HSTS, secure cookie |

## বাস্তব জীবনের উপমা

web app সুরক্ষা করা একটি বিশ্ববিদ্যালয় ভবন সুরক্ষার মতো। **সামনের গেটের তালিকা** (`ALLOWED_HOSTS`) শুধু এই ভবনের ঠিকানায় আসা
ডেলিভারি ঢুকতে দেয়। **ফটোকপি করা যায় না এমন visitor badge** (CSRF token) প্রমাণ করে রিকোয়েস্টটি সত্যিই আপনার নিজের form থেকে
এসেছে। **কাচের পেছনের নোটিশ বোর্ড** (auto-escaping) যে কেউ বার্তা সাঁটতে দেয়, কিন্তু সেটিকে fire alarm-এর সাথে জুড়তে দেয় না।
প্রত্যেকের আলাদা **ঘরের চাবি** (permission) আর **500টি চাবি চেষ্টা করছে এমন কাউকে লক্ষ করা প্রহরী** (throttling) ছবিটা পূর্ণ করে।
এর কোনোটিই একা যথেষ্ট নয়; একসাথে মিলে এরা defence in depth (স্তরে স্তরে প্রতিরক্ষা)।

## ছবিতে ব্যাখ্যা

```text
 internet --HTTPS--> nginx --> SecurityMiddleware (SSL redirect, HSTS, nosniff)
                               CommonMiddleware / ALLOWED_HOSTS check  -> 400 DisallowedHost
                               CsrfViewMiddleware                      -> 403 CSRF failed
                               AuthenticationMiddleware
                               XFrameOptionsMiddleware (response header)
                     DRF view: authentication -> permissions -> throttling (429)
                               serializer validation -> ORM (parameterised SQL)
                     template / JSON rendering (escaped output)
```

## কোড উদাহরণ

```python norun
# config/settings/prod.py
import os

DEBUG = False
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]                 # fail fast if missing
ALLOWED_HOSTS = ["campus-events.example.org", "api.campus-events.example.org"]
CSRF_TRUSTED_ORIGINS = ["https://campus-events.example.org"]  # scheme is required

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")  # nginx terminates TLS
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = 60 * 60 * 24 * 365
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_CONTENT_TYPE_NOSNIFF = True                          # default True since Django 3.0
X_FRAME_OPTIONS = "DENY"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 10}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

REST_FRAMEWORK = {
    "DEFAULT_THROTTLE_CLASSES": ["rest_framework.throttling.ScopedRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {"login": "5/min"},
}

CORS_ALLOWED_ORIGINS = ["https://campus-events.example.org"]  # django-cors-headers, never "*" with cookies
```

নিরাপদ আর অনিরাপদ raw SQL পাশাপাশি:

```python norun
# events/reports.py
from django.db import connection


def events_by_title_unsafe(q):
    with connection.cursor() as cur:
        cur.execute(f"SELECT id FROM events_event WHERE title = '{q}'")    # NEVER do this
        return cur.fetchall()


def events_by_title_safe(q):
    with connection.cursor() as cur:
        cur.execute("SELECT id FROM events_event WHERE title = %s", [q])  # driver escapes the value
        return cur.fetchall()
```

কনফিগারেশন যাচাই:

```bash
DJANGO_SETTINGS_MODULE=config.settings.prod python manage.py check --deploy
```

## ধাপে ধাপে বিশ্লেষণ

1. `SECRET_KEY` session, password-reset token এবং (ডিফল্টে) Simple JWT token সই করে। `os.environ[...]` দিয়ে environment থেকে পড়লে
   এটি না থাকলে app চুপচাপ কোনো ডিফল্ট ব্যবহার না করে চালুই হয় না।
2. `ALLOWED_HOSTS`-এ সাইট যেসব ডোমেইনে সাড়া দেয় তার সবগুলো থাকে। `DEBUG=False` হলে অন্য যেকোনো `Host` 400 পায়।
3. Django 4.0 থেকে `CSRF_TRUSTED_ORIGINS`-এ scheme (`https://`) থাকতেই হবে; অন্য origin-এর form বা SPA যখন session cookie সহ POST
   করে তখন এটি লাগে।
4. nginx-এর পেছনে Django সাধারণ HTTP দেখে; `SECURE_PROXY_SSL_HEADER` তাকে বলে nginx-এর `X-Forwarded-Proto` বিশ্বাস করতে, যাতে
   `request.is_secure()` ও `SECURE_SSL_REDIRECT` কাজ করে (proxy যদি সবসময় header-টি নিজে সেট বা মুছে দেয় তবেই এটি সেট করুন)।
5. HSTS ব্রাউজারকে এক বছর শুধু HTTPS ব্যবহার করতে বলে। ছোট মান দিয়ে শুরু করুন এবং সব জায়গায় HTTPS ঠিকঠাক চললে বাড়ান - ভুল হলে
   তা ফেরানো কঠিন।
6. Django ডিফল্টে PBKDF2-SHA256 দিয়ে password hash করে (`argon2-cffi` থাকলে Argon2 পাওয়া যায়), random salt আর অনেক বেশি iteration
   সহ, `algorithm$iterations$salt$hash` ফরম্যাটে।
7. token view-তে `throttle_scope = "login"` সহ `ScopedRateThrottle` password অনুমান করা ধীর করে দেয়।
8. `check --deploy` বাদ পড়া production সেটিংগুলো তালিকা করে - CI-তে আপনার production settings মডিউলের বিরুদ্ধে এটি চালান।

## আরেকটি উদাহরণ

login endpoint-এ password অনুমানের আক্রমণ throttling দিয়ে ধীর করা হয়। এই স্ক্রিপ্টটি প্রতি মিনিটে পাঁচবারের sliding window সীমা
কীভাবে কাজ করে তা দেখায়, যা DRF-এর rate throttle-এর পেছনের ধারণা।

```python
LIMIT = 5
WINDOW = 60
history = {}

def allow(client, now):
    recent = [t for t in history.get(client, []) if now - t < WINDOW]
    if len(recent) >= LIMIT:
        history[client] = recent
        return f"429 retry in {WINDOW - (now - recent[0])}s"
    recent.append(now)
    history[client] = recent
    return "200"

for second in [0, 5, 10, 15, 20, 25, 30]:
    print(f"t={second:>2} attacker {allow('10.0.0.9', second)}")
print("t=30 student ", allow("10.0.0.7", 30))
print("t=61 attacker", allow("10.0.0.9", 61))
```

এখানে নতুন যা আছে:

* সীমা গোনা হয় প্রতি ক্লায়েন্টে আলাদা, তাই একজন আক্রমণকারী অন্য ছাত্রদের আটকাতে পারে না।
* প্রত্যাখ্যাত চেষ্টা history-তে যোগ হয় না; DRF-ও এভাবেই কাজ করে।
* production-এ history থাকে Redis-এর মতো shared cache-এ, যাতে সব প্রসেস একই গণনা দেখে।
* আউটপুটে t=0 থেকে t=20 পর্যন্ত পাঁচটি `200`, তারপর t=25-এ `429 retry in 35s` ও t=30-এ `429 retry in 30s`, তারপর ছাত্রের জন্য
  `200` এবং t=61-এ আক্রমণকারীর জন্য আবার `200`।

## সাধারণ ভুলগুলো

* **production-এ `DEBUG = True`** - error পেজ সেটিং, path আর SQL ফাঁস করে দেয়।
* `SECRET_KEY` বা ডেটাবেসের password **git-এ commit করা**। ঘটে থাকলে সেগুলো rotate করুন।
* আসল ডোমেইনগুলো না লিখে `DisallowedHost` error "ঠিক করতে" **`ALLOWED_HOSTS = ["*"]`** দেওয়া।
* ব্যবহারকারীর দেওয়া কনটেন্টে **`|safe`, `mark_safe` বা `format_html`-এর ভুল ব্যবহার**।
* 403 চুপ করাতে **session-authenticated view-তে `@csrf_exempt`** দেওয়া।
* **client-side যাচাই**, URL-এর id বা request body-তে পাঠানো `is_admin` flag বিশ্বাস করা।
* **`hashlib.sha256(password)` দিয়ে password রাখা** - দ্রুত, salt ছাড়া hash কয়েক মিনিটেই ভাঙা যায়।

## নিজে চেষ্টা করুন

এই লেসনের throttle simulation আর escaping ফাংশন নিয়ে কাজ করুন।

1. `LIMIT` বদলে `2` করে একই লুপ চালান।
   *প্রত্যাশিত:* আক্রমণকারীর জন্য শুধু t=0 ও t=5 পাবে `200`, আর t=60-এর আগের পরবর্তী সব চেষ্টা পাবে `429`।
2. `html.escape("a < b & c")` চালান।
   *প্রত্যাশিত:* `a &lt; b &amp; c`।
3. `safe_next(url)` লিখুন, যা লগইনের পর redirect-এর জন্য শুধু local path অনুমোদন করে: একটি `/` দিয়ে শুরু হতে হবে, `//` দিয়ে নয়।
   `/events/`, `//evil.example.com` ও `https://evil.example.com` পরীক্ষা করুন।
   *প্রত্যাশিত:* `True`, `False`, `False`।

তৃতীয় ক্ষেত্রের জন্য Django-তে `url_has_allowed_host_and_scheme` আছে; আসল প্রজেক্টে সেটিই ব্যবহার করুন।

## ছোট অ্যাসাইনমেন্ট

আপনার Campus Events settings-এর বিরুদ্ধে `python manage.py check --deploy` চালান এবং মানগুলো environment variable ও একটি production
settings মডিউলে সরিয়ে প্রতিটি সতর্কবার্তা ঠিক করুন। তারপর টেস্ট লিখে প্রমাণ করুন: anonymous `DELETE` 401 দেয়, একজন ছাত্র অন্য
আয়োজকের ইভেন্ট বদলাতে পারে না (403), `<script>` থাকা title HTML ইভেন্ট পেজে escape হয়ে ফেরে, আর login endpoint এক মিনিটের ভেতর
ষষ্ঠ চেষ্টায় 429 দেয়।

## সারসংক্ষেপ

* প্রতিটি আক্রমণকে তার প্রতিরক্ষার সাথে মেলান: escaping (XSS), CSRF token, parameterised SQL, X-Frame-Options, ALLOWED_HOSTS,
  permission, hashed password, throttling ও HTTPS।
* production সেটিং: `DEBUG=False`, environment থেকে secret, স্পষ্ট host ও trusted origin, secure cookie, HSTS, proxy-র পেছনে SSL
  redirect।
* ব্যবহারকারীর কাঁচা ইনপুট দিয়ে কখনো SQL বা HTML বানাবেন না; plain বা দ্রুত-hash করা password কখনো রাখবেন না।
* `check --deploy` আপনার checklist। এরপর: Gunicorn, Uvicorn, nginx ও WhiteNoise দিয়ে **deployment**।
