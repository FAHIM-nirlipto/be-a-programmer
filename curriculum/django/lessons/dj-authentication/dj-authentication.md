---
id: dj-authentication
title: "Authentication: Users, Passwords and Sessions"
module: dj-authentication
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [dj-forms]
objectives:
  - Explain the difference between authentication (who are you?) and authorization (what may you do?).
  - Describe how Django stores passwords as salted PBKDF2 hashes and how check_password verifies them.
  - Wire up login and logout with django.contrib.auth.urls, LOGIN_URL and LOGIN_REDIRECT_URL.
  - Protect views with @login_required and understand what login() does to the session.
challenges: [dj-authentication-ch-verify-password]
quiz:
  - type: choice
    question: What does Django store in the password column of auth_user?
    options:
      - "The password encrypted with SECRET_KEY, so it can be decrypted when needed"
      - "The plain password, protected by database permissions"
      - "algorithm$iterations$salt$hash - a one-way salted hash that cannot be turned back into the password"
      - "An MD5 hash of the password without a salt"
    answer: 2
    explanation: Django hashes with PBKDF2-SHA256 by default and stores the algorithm, iteration count, salt and hash. Hashing is one-way; to check a login it hashes the typed password again with the same salt and compares.
  - type: output
    question: What does this print?
    code: |
      encoded = "pbkdf2_sha256$600000$Xk2pQ$c2VjcmV0aGFzaA=="
      algorithm, iterations, salt, digest = encoded.split("$", 3)
      print(algorithm, int(iterations) // 1000, salt)
    answer: "pbkdf2_sha256 600 Xk2pQ"
    explanation: The four parts are separated by $. split("$", 3) splits at most three times, giving four strings.
  - type: output
    question: What does this print?
    code: |
      import hmac
      print(hmac.compare_digest("abc", "abc"), hmac.compare_digest("abc", "abd"))
    answer: "True False"
    explanation: compare_digest returns the same result as ==, but it takes the same time whether the first or the last character differs, which prevents timing attacks.
  - type: choice
    question: An anonymous user opens a view decorated with @login_required. What happens with default settings?
    options:
      - "A 403 Forbidden page"
      - "A redirect to /accounts/login/?next=/the/page/ they wanted"
      - "A 404 Not Found page"
      - "The view runs with request.user set to None"
    answer: 1
    explanation: login_required redirects to settings.LOGIN_URL (default /accounts/login/) and adds ?next= so the login view can send the user back afterwards.
  - type: choice
    question: Since Django 5.0, how must the built-in LogoutView be called?
    options: ["With a GET link", "With a POST form that includes {% csrf_token %}", "With a DELETE request", "Any method works"]
    answer: 1
    explanation: Logging out through GET was deprecated in 4.1 and removed in 5.0, because any page could log you out with a hidden image tag. Use a small POST form.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlparse
      for url in ["/events/", "//evil.test/x"]:
          print(repr(urlparse(url).netloc), end=" ")
    answer: "'' 'evil.test'"
    explanation: A URL that starts with two slashes has a host, even without http. Checking only that next starts with a slash is therefore not enough to stop an open redirect.
  - type: choice
    question: Someone steals a copy of the database, including the django_session table and the password column. Which statement is correct?
    options:
      - "The passwords can be decrypted with SECRET_KEY"
      - "Passwords must be guessed one by one against the hashes, but a stolen live session key could be used until it expires"
      - "Nothing is at risk because everything is hashed"
      - "The salt makes guessing impossible"
    answer: 1
    explanation: Hashing with a salt and many iterations makes guessing slow, not impossible. Session keys are a different secret, so after a leak you should delete the sessions and ask users with weak passwords to change them.
exercise:
  prompt: >
    Complete `login()` and `logout()` for the simulated session. `login` must rotate the session key (call
    `session.cycle_key()`, which keeps the data) and then store the user id as a string under `"_auth_user_id"`.
    `logout` must wipe everything with `session.flush()`. The expected output shows the key changing on login and
    the old data disappearing on logout.
  language: python
  starter: |
    import itertools

    _keys = itertools.count(1)

    class Session:
        def __init__(self):
            self.key = f"s{next(_keys)}"
            self.data = {}

        def cycle_key(self):
            self.key = f"s{next(_keys)}"     # new key, same data

        def flush(self):
            self.data = {}
            self.key = f"s{next(_keys)}"     # new key, empty data

    def login(session, user):
        # TODO: rotate the key, then remember the user
        session.data["_auth_user_id"] = user["id"]

    def logout(session):
        # TODO: forget everything
        session.data.pop("_auth_user_id", None)

    def current_user(session):
        return session.data.get("_auth_user_id", "anonymous")

    s = Session()
    s.data["theme"] = "dark"
    print(s.key, current_user(s), s.data.get("theme"))
    login(s, {"id": 7, "username": "rina"})
    print(s.key, current_user(s), s.data.get("theme"))
    logout(s)
    print(s.key, current_user(s), s.data.get("theme"))
  expectedOutput: |
    s1 anonymous dark
    s2 7 dark
    s3 anonymous None
  hint: login needs two lines - session.cycle_key() and storing str(user["id"]). logout needs only session.flush().
  solution: |
    import itertools

    _keys = itertools.count(1)

    class Session:
        def __init__(self):
            self.key = f"s{next(_keys)}"
            self.data = {}

        def cycle_key(self):
            self.key = f"s{next(_keys)}"     # new key, same data

        def flush(self):
            self.data = {}
            self.key = f"s{next(_keys)}"     # new key, empty data

    def login(session, user):
        session.cycle_key()
        session.data["_auth_user_id"] = str(user["id"])

    def logout(session):
        session.flush()

    def current_user(session):
        return session.data.get("_auth_user_id", "anonymous")

    s = Session()
    s.data["theme"] = "dark"
    print(s.key, current_user(s), s.data.get("theme"))
    login(s, {"id": 7, "username": "rina"})
    print(s.key, current_user(s), s.data.get("theme"))
    logout(s)
    print(s.key, current_user(s), s.data.get("theme"))
---

## Why it matters

Campus Events needs to know *who* is clicking **Register**: a registration belongs to a person, an event belongs
to its organiser, and only the organiser should be able to edit it. Before any of those rules can work, the site
must reliably answer one question: **who is this request from?** That is **authentication**. Get it wrong and
you leak accounts; build it yourself from scratch and you will almost certainly get it wrong. Django ships a
battle-tested system in `django.contrib.auth`, and the job of a Django developer is to use it correctly.

## The simple explanation

Two words that sound alike but mean different things:

* **Authentication** - *who are you?* Proving identity, usually with a username and password.
* **Authorization** - *what are you allowed to do?* Permissions, covered in the next lesson.

Django's auth system gives you:

| Piece | What it does |
|---|---|
| `User` model | username, email, password hash, `is_active`, `is_staff`, `is_superuser` |
| `authenticate(request, username=..., password=...)` | returns the `User` if the credentials are right, else `None` |
| `login(request, user)` | stores the user id in the **session**, so later requests know who it is |
| `logout(request)` | wipes the session |
| `request.user` | the current `User`, or an `AnonymousUser` (`is_authenticated` is `False`) |
| `@login_required` / `LoginRequiredMixin` | sends anonymous visitors to the login page |

HTTP itself has no memory between requests. After a successful login Django creates a **session**: a row in the
`django_session` table holding data such as `_auth_user_id`, and a cookie (`sessionid`) in the browser holding
only the random session key. Every following request sends the cookie back; `AuthenticationMiddleware` reads the
session and fills in `request.user`.

Passwords are **never stored**. Django stores a string like
`pbkdf2_sha256$<iterations>$<salt>$<hash>`: the algorithm, how many times the hash function was repeated, a random
**salt**, and the result. To check a login it hashes the typed password again with the same salt and iterations
and compares. A random salt means two users with the same password get different hashes; many iterations make
each guess slow for an attacker who steals the database.

## Real-world analogy

Think of a campus festival. At the gate a volunteer checks your student card against the list (authentication)
and then puts a wristband on you (the session cookie). Inside, nobody checks your card again - they glance at the
wristband. The band itself contains no personal data, just a number the organisers can look up. When you leave,
the band is cut off (logout). And the gate list does not hold your PIN - only a fingerprint of it that cannot be
turned back into the PIN.

## Code example

Settings and URLs for Campus Events (a new project already has `django.contrib.auth`, `django.contrib.sessions`
and the matching middleware):

```python norun
# campus/settings.py
LOGIN_URL = "login"                    # name of the login route (default is "/accounts/login/")
LOGIN_REDIRECT_URL = "events:list"     # where to go after login when there is no ?next=
LOGOUT_REDIRECT_URL = "events:list"

# campus/urls.py
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("events/", include("events.urls")),
    path("accounts/", include("django.contrib.auth.urls")),   # login/, logout/, password_change/, password_reset/...
]
```

```python norun
# events/views.py
from django.contrib.auth.decorators import login_required

@login_required
def register(request, slug):
    event = get_object_or_404(Event, slug=slug, is_published=True)
    if request.method == "POST":
        Registration.objects.get_or_create(event=event, user=request.user)
        return redirect("events:detail", slug=event.slug)
    return render(request, "events/register_confirm.html", {"event": event})
```

```html
<!-- templates/registration/login.html  (the default template name LoginView looks for) -->
<form method="post">
  {% csrf_token %}
  {{ form.as_p }}
  <input type="hidden" name="next" value="{{ next }}">
  <button type="submit">Log in</button>
</form>

<!-- templates/base.html: logout must be a POST since Django 5.0 -->
{% if user.is_authenticated %}
  <form method="post" action="{% url 'logout' %}">{% csrf_token %}<button>Log out {{ user.username }}</button></form>
{% else %}
  <a href="{% url 'login' %}">Log in</a>
{% endif %}
```

Create accounts with `python manage.py createsuperuser`, or in code with `User.objects.create_user("rina",
password="...")` - never `User.objects.create(password="...")`, which would store the raw text.

What `make_password` and `check_password` do, in runnable standard-library Python:

```python
import base64
import hashlib
import hmac
import secrets

ITERATIONS = 100_000   # a teaching value; Django's default is much higher and grows each release

def make_password(raw, salt=None, iterations=ITERATIONS):
    salt = salt or secrets.token_hex(11)
    digest = hashlib.pbkdf2_hmac("sha256", raw.encode(), salt.encode(), iterations)
    b64 = base64.b64encode(digest).decode("ascii")
    return f"pbkdf2_sha256${iterations}${salt}${b64}"

def check_password(raw, encoded):
    algorithm, iterations, salt, _ = encoded.split("$", 3)
    candidate = make_password(raw, salt, int(iterations))
    return hmac.compare_digest(candidate.encode(), encoded.encode())

stored = make_password("campus-2026")
print(stored.split("$")[0], stored.split("$")[1])
print(check_password("campus-2026", stored))
print(check_password("Campus-2026", stored))
print(make_password("campus-2026") == stored)   # new random salt, different string
```

## Step-by-step walkthrough

1. `include("django.contrib.auth.urls")` adds named routes such as `login`, `logout`, `password_change` and
   `password_reset`. You only supply templates in `templates/registration/`.
2. `LoginView` uses `AuthenticationForm`, which calls `authenticate()`. On success it calls `login()` and redirects
   to `next` (if it is a safe URL on your site) or `LOGIN_REDIRECT_URL`.
3. `login()` rotates the session key before saving `_auth_user_id`. Without that, an attacker who planted a known
   session id in your browser would be logged in as you - a **session fixation** attack. The exercise models this.
4. `@login_required` checks `request.user.is_authenticated`; for anonymous users it redirects to
   `LOGIN_URL?next=/events/ai-meetup/register/`.
5. In the runnable code, `pbkdf2_hmac` repeats HMAC-SHA256 `iterations` times. The salt is stored next to the
   hash because it is not a secret - it only has to be unique.
6. `check_password` rebuilds the string with the stored salt and iterations and compares using
   `hmac.compare_digest`, which takes constant time. The last line prints `False`: same password, new salt,
   different hash - which is exactly why identical passwords do not reveal each other.
7. Django can also upgrade hashes: when the iteration count of a stored hash is lower than the current default,
   the next successful login re-hashes the password transparently.

## Another worked example

The first program dealt with passwords. After the password is accepted, two more things happen: the server has to
**remember** the user across requests, and it has to send them on to the page they originally wanted, without
letting an attacker choose that page.

```python
import secrets
from urllib.parse import urlparse

SESSIONS = {}                      # server side: session key -> data

def safe_next(url, default="/events/"):
    if not url or not url.startswith("/") or url.startswith("//") or "\\" in url:
        return default
    parts = urlparse(url)
    return default if parts.scheme or parts.netloc else url

def login_view(username, next_url=None):
    key = secrets.token_urlsafe(16)               # a new, unguessable key
    SESSIONS[key] = {"user": username}
    return {"status": 302, "Location": safe_next(next_url), "Set-Cookie": key}

def current_user(cookie):                          # what AuthenticationMiddleware does
    return SESSIONS.get(cookie, {}).get("user", "AnonymousUser")

response = login_view("rina", "/events/ai-meetup/register/")
cookie = response["Set-Cookie"]
print(response["status"], response["Location"])
print(current_user(cookie), current_user("guessed-key"), current_user(None))
for bad in ["https://evil.test/", "//evil.test/", "javascript:alert(1)", None]:
    print(repr(bad), "->", safe_next(bad))
del SESSIONS[cookie]                               # logout: forget on the server
print(current_user(cookie))
```

What is new here:

* The cookie holds only a random key; the user name stays in `SESSIONS` on the server. The first two lines are
  `302 /events/ai-meetup/register/` and `rina AnonymousUser AnonymousUser`.
* `safe_next` accepts only a path on this site. All four bad values are replaced by `/events/`. It is a teaching
  version; in real code use Django's `url_has_allowed_host_and_scheme()`.
* Logout deletes the entry on the server, so an old copy of the cookie is useless and the last line is
  `AnonymousUser`.
* An unknown or missing cookie is not an error. It simply means an anonymous visitor, which is why `request.user`
  always exists.

## Common mistakes

* **Storing raw passwords.** `user.password = "secret"` or `User.objects.create(password=...)` saves plain text,
  and logins then fail because `check_password` expects a hash. Use `create_user()` or `user.set_password()`
  followed by `user.save()`.
* **Logging out with a link.** `<a href="{% url 'logout' %}">` returns 405 in Django 5.x. Use a POST form.
* **Forgetting `{% csrf_token %}` in the login form** - you get *CSRF verification failed*.
* **Checking `request.user is not None`.** It is never `None`; anonymous visitors get an `AnonymousUser`. Use
  `request.user.is_authenticated`.
* **Changing the user model too late.** If you might need extra user fields, set `AUTH_USER_MODEL =
  "accounts.User"` (a subclass of `AbstractUser`) *before* the first `migrate`. Switching later is painful.
* **Trusting `next` blindly in your own login code.** Redirecting to any URL from the query string creates an open
  redirect. Django's views check it with `url_has_allowed_host_and_scheme()`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Read the parts.** Make a hash with `make_password("abc", salt="s1", iterations=10)` and print the second and
   third parts of the string. *Expected:* `10 s1`.
2. **Same salt, same hash.** Call `make_password("abc", "s1", 10)` twice and print whether the results are equal,
   then repeat with salts `s1` and `s2`. *Expected:* `True` and then `False`.
3. **Lock after three.** Write `attempt(name, ok)` that counts failed logins per name and returns `"locked"` once
   there have been three failures, otherwise `"ok"` or `"wrong"`. Call it four times for `rina` with `False`.
   *Expected:* `wrong`, `wrong`, `locked`, `locked`.

If a password check fails unexpectedly, print the stored string and count the `$` signs - a raw password saved by
mistake has none.

## Mini assignment

In your Campus Events project, add the auth URLs, write `templates/registration/login.html` and the POST logout
form in `base.html`, and protect `register` with `@login_required`. Visit the register page while logged out and
note the `?next=` value in the address bar. Then open `python manage.py shell`, run
`User.objects.get(username="...").password` and identify the four `$`-separated parts. Finally, in the runnable
example, print how long `make_password` takes for 100,000 and for 1,000,000 iterations (`time.perf_counter()`)
and write one sentence about why slowness is a feature here.

## Summary

* Authentication answers *who are you*; authorization answers *what may you do*.
* Django stores `algorithm$iterations$salt$hash`, never the password, and verifies by re-hashing.
* `login()` writes the user id into the session (rotating the key); the `sessionid` cookie carries only the key.
* Use `django.contrib.auth.urls`, `@login_required`, POST-only logout and `create_user()` / `set_password()`.
* Next: once you know *who* the user is, you decide *what* they may do - permissions and authorization.
