---
id: dj-security
title: "Security: Protecting a Django API"
module: dj-security
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [dj-testing]
objectives:
  - Explain the most common web attacks - XSS, CSRF, SQL injection, clickjacking, broken access control - and Django's defence for each.
  - Configure ALLOWED_HOSTS, CSRF_TRUSTED_ORIGINS, HTTPS, HSTS and secure cookies correctly.
  - Store passwords with Django's hashers and keep SECRET_KEY and other secrets out of the code.
  - Use python manage.py check --deploy, throttling and CORS settings to harden an API.
challenges: [dj-security-ch-disallowed-host, dj-security-ch-password-hashing]
quiz:
  - type: choice
    question: Which query is vulnerable to SQL injection?
    options:
      - "Event.objects.filter(title__icontains=q)"
      - "Event.objects.raw(\"SELECT * FROM events_event WHERE title = %s\", [q])"
      - "Event.objects.raw(f\"SELECT * FROM events_event WHERE title = '{q}'\")"
      - "Event.objects.extra(where=[\"title = %s\"], params=[q])"
    answer: 2
    explanation: Building SQL with an f-string puts user input inside the SQL text. The ORM and parameterised raw queries send the value separately.
  - type: choice
    question: With DEBUG=False, a request arrives with Host header evil.example.com, which is not in ALLOWED_HOSTS. What happens?
    options:
      - "The request is served normally"
      - "Django raises DisallowedHost and returns 400 Bad Request"
      - "Django redirects to the first allowed host"
      - "Django returns 403 Forbidden"
    answer: 1
    explanation: Host header validation protects against cache poisoning and password-reset link poisoning. The error is logged under django.security.DisallowedHost.
  - type: output
    question: What does this print?
    code: |
      import html
      print(html.escape('<img src=x onerror="steal()">'))
    answer: "&lt;img src=x onerror=&quot;steal()&quot;&gt;"
    explanation: Escaping turns markup characters into entities, so the browser shows the text instead of running it. Django templates do this automatically.
  - type: choice
    question: Does a DRF API that only uses JWT in the Authorization header need CSRF protection?
    options:
      - "Yes, always"
      - "Not for those requests - browsers do not attach the Authorization header automatically. CSRF matters when authentication is automatic, e.g. session cookies"
      - "No API ever needs CSRF"
      - "Only for GET requests"
    answer: 1
    explanation: CSRF abuses credentials the browser sends by itself (cookies). DRF enforces CSRF for SessionAuthentication, not for token or JWT authentication.
  - type: output
    question: What does this print?
    code: |
      allowed = ["campus-events.example.org", ".campus.edu"]
      def ok(host):
          return any(host == a or (a.startswith(".") and (host == a[1:] or host.endswith(a))) for a in allowed)
      print(ok("cse.campus.edu"), ok("campus.edu"), ok("evilcampus.edu"))
    answer: "True True False"
    explanation: A leading dot in ALLOWED_HOSTS matches the domain and its subdomains. evilcampus.edu does not end with .campus.edu, so it is refused.
  - type: choice
    question: A student calls GET /api/registrations/57/ and sees another student's registration. The request is authenticated. What is the flaw?
    options:
      - "SQL injection"
      - "Broken access control, because the queryset or object permission does not limit rows to the owner"
      - "Cross-site scripting"
      - "Clickjacking"
    answer: 1
    explanation: Being logged in is not enough. Scope get_queryset() to request.user or add an object permission, so that changing the id in the URL gains nothing.
exercise:
  prompt: >
    This home-made renderer puts event titles straight into HTML, so a title containing a script tag would run in
    every visitor's browser (stored XSS). Escape the title with the standard library before inserting it, like
    Django's template auto-escaping does.
  language: python
  starter: |
    def render_title(title):
        return f"<h1>{title}</h1>"

    for title in ["Robotics Fair", '<script>alert("hi")</script>', "Tom & Jerry Night"]:
        print(render_title(title))
  expectedOutput: |
    <h1>Robotics Fair</h1>
    <h1>&lt;script&gt;alert(&quot;hi&quot;)&lt;/script&gt;</h1>
    <h1>Tom &amp; Jerry Night</h1>
  hint: import html and wrap the title in html.escape(...).
  solution: |
    import html

    def render_title(title):
        return f"<h1>{html.escape(title)}</h1>"

    for title in ["Robotics Fair", '<script>alert("hi")</script>', "Tom & Jerry Night"]:
        print(render_title(title))
---

## Why it matters

The Campus Events API holds students' names, e-mail addresses and the events they attend, and organisers can create
pages that thousands of people view. A single mistake - an unescaped title, an `f`-string in a raw query, a missing
permission, `DEBUG=True` on the internet - can leak data or let an attacker act as another user. Security problems
are expensive, embarrassing and often legally reportable.

The good news: Django is secure by default in many ways. Most real-world incidents happen when developers switch a
protection off, bypass it, or forget a setting in production. This lesson maps each common attack to the Django
feature that stops it.

## The simple explanation

| Attack | What the attacker does | Django / DRF defence |
|---|---|---|
| **XSS** | injects `<script>` into a page others view | template auto-escaping; never `mark_safe` user input |
| **CSRF** | makes a logged-in user's browser send a hidden POST | `CsrfViewMiddleware`, CSRF token; DRF enforces it for session auth |
| **SQL injection** | puts SQL into input | ORM parameterises; use `params=` with `raw()` |
| **Clickjacking** | frames your site invisibly | `XFrameOptionsMiddleware` (`DENY` by default) |
| **Host header attacks** | sends a fake `Host` to poison links/caches | `ALLOWED_HOSTS` |
| **Broken access control** | changes an id in the URL | permissions + `get_queryset()` scoping |
| **Credential stuffing** | tries leaked passwords | password hashers, validators, throttling |
| **Sniffing** | reads traffic on public Wi-Fi | HTTPS, HSTS, secure cookies |

## Real-world analogy

Securing a web app is like securing a university building. The **front gate list** (`ALLOWED_HOSTS`) only admits
deliveries addressed to this building. **Visitor badges** that cannot be photocopied (CSRF tokens) prove a request
really came from your own forms. The **notice board behind glass** (auto-escaping) lets anyone pin a message but not
wire it to the fire alarm. **Room keys** per person (permissions) and a **guard who notices someone trying 500 keys**
(throttling) complete the picture. None of these is enough alone; together they are defence in depth.

## Visual explanation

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

## Code example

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

Safe and unsafe raw SQL side by side:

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

Check the configuration:

```bash
DJANGO_SETTINGS_MODULE=config.settings.prod python manage.py check --deploy
```

## Step-by-step walkthrough

1. `SECRET_KEY` signs sessions, password-reset tokens and (by default) Simple JWT tokens. Reading it from the
   environment with `os.environ[...]` makes the app refuse to start without it instead of silently using a default.
2. `ALLOWED_HOSTS` lists every domain the site answers to. With `DEBUG=False` any other `Host` gets a 400.
3. `CSRF_TRUSTED_ORIGINS` must include the scheme (`https://`) since Django 4.0, and is needed when a form or SPA on
   another origin posts with session cookies.
4. Behind nginx, Django sees plain HTTP; `SECURE_PROXY_SSL_HEADER` tells it to trust nginx's `X-Forwarded-Proto` so
   `request.is_secure()` and `SECURE_SSL_REDIRECT` work (only set it if the proxy always sets or strips that header).
5. HSTS tells browsers to use HTTPS only for a year. Start with a small value and increase once HTTPS works
   everywhere - a mistake is hard to undo.
6. Django hashes passwords with PBKDF2-SHA256 by default (Argon2 is available with `argon2-cffi`), with a random
   salt and a high iteration count, in the format `algorithm$iterations$salt$hash`.
7. `ScopedRateThrottle` with `throttle_scope = "login"` on the token view slows down password guessing.
8. `check --deploy` lists missing production settings - run it in CI against your production settings module.

## Another worked example

Password guessing against the login endpoint is slowed by throttling. This script shows how a sliding window limit of
five attempts per minute behaves, the idea behind DRF's rate throttle.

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

What is new here:

* The limit is counted per client, so one attacker does not block other students.
* A rejected attempt is not added to the history, which is also how DRF behaves.
* In production the history lives in a shared cache such as Redis, so that all processes see the same counts.
* The output shows five `200` answers at t=0 to t=20, then `429 retry in 35s` at t=25 and `429 retry in 30s` at
  t=30, then `200` for the student and `200` again for the attacker at t=61.

## Common mistakes

* **`DEBUG = True` in production** - error pages reveal settings, paths and SQL.
* **Committing `SECRET_KEY` or database passwords** to git. Rotate them if that happened.
* **`ALLOWED_HOSTS = ["*"]`** to "fix" a `DisallowedHost` error instead of listing the real domains.
* **`|safe`, `mark_safe` or `format_html` misuse** on user-provided content.
* **`@csrf_exempt` on session-authenticated views** to silence a 403.
* **Trusting client-side checks**, ids in URLs or `is_admin` flags sent in the request body.
* **Storing passwords with `hashlib.sha256(password)`** - fast, unsalted hashes are cracked in minutes.

## Try it yourself

Work with the throttle simulation and the escaping function from this lesson.

1. Change `LIMIT` to `2` and run the same loop.
   *Expected:* for the attacker only t=0 and t=5 get `200`, and every later attempt before t=60 gets `429`.
2. Run `html.escape("a < b & c")`.
   *Expected:* `a &lt; b &amp; c`.
3. Write `safe_next(url)` that allows only local paths for a redirect after login: it must start with one `/` and not
   with `//`. Test `/events/`, `//evil.example.com` and `https://evil.example.com`.
   *Expected:* `True`, `False`, `False`.

Django ships `url_has_allowed_host_and_scheme` for the third case; use it in real projects.

## Mini assignment

Run `python manage.py check --deploy` against your Campus Events settings and fix every warning by moving
values to environment variables and a production settings module. Then write tests proving: an anonymous `DELETE`
returns 401, a student cannot change another organiser's event (403), a title with `<script>` is returned escaped in
the HTML event page, and the login endpoint returns 429 on the sixth attempt within a minute.

## Summary

* Map each attack to its defence: escaping (XSS), CSRF tokens, parameterised SQL, X-Frame-Options, ALLOWED_HOSTS,
  permissions, hashed passwords, throttling and HTTPS.
* Production settings: `DEBUG=False`, secret from the environment, explicit hosts and trusted origins, secure cookies,
  HSTS, SSL redirect behind a proxy.
* Never build SQL or HTML from raw user input; never store plain or fast-hashed passwords.
* `check --deploy` is your checklist. Next: **deployment** with Gunicorn, Uvicorn, nginx and WhiteNoise.
