---
title: "Authentication: User, Password ও Session"
objectives:
  - authentication (আপনি কে?) আর authorization (আপনি কী করতে পারেন?)-এর পার্থক্য ব্যাখ্যা করা।
  - Django কীভাবে password-কে salted PBKDF2 hash হিসেবে রাখে এবং check_password কীভাবে যাচাই করে তা বর্ণনা করা।
  - django.contrib.auth.urls, LOGIN_URL ও LOGIN_REDIRECT_URL দিয়ে login ও logout যুক্ত করা।
  - "@login_required দিয়ে view রক্ষা করা এবং login() session-এর কী করে তা বোঝা।"
quiz:
  - question: auth_user-এর password column-এ Django কী জমা রাখে?
    options:
      - "SECRET_KEY দিয়ে encrypt করা password, যাতে দরকারে decrypt করা যায়"
      - "সাদা password, ডেটাবেস permission দিয়ে সুরক্ষিত"
      - "algorithm$iterations$salt$hash - একমুখী salted hash, যা থেকে password ফিরিয়ে আনা যায় না"
      - "salt ছাড়া password-এর MD5 hash"
    explanation: Django ডিফল্টভাবে PBKDF2-SHA256 দিয়ে hash করে এবং algorithm, iteration সংখ্যা, salt ও hash জমা রাখে। hashing একমুখী; লগইন যাচাই করতে টাইপ করা password একই salt দিয়ে আবার hash করে তুলনা করা হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: চারটি অংশ $ দিয়ে আলাদা করা। split("$", 3) সর্বোচ্চ তিনবার ভাগ করে, ফলে চারটি স্ট্রিং পাওয়া যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: compare_digest == এর মতোই ফল দেয়, তবে প্রথম অক্ষরে পার্থক্য হোক বা শেষ অক্ষরে, সময় নেয় সমান, যা timing attack ঠেকায়।
  - question: একজন anonymous ব্যবহারকারী @login_required দেওয়া একটি view খুলল। ডিফল্ট settings-এ কী হয়?
    options:
      - "403 Forbidden পেজ"
      - "যে পেজে যেতে চেয়েছিল তার সাথে /accounts/login/?next=/the/page/ এ redirect"
      - "404 Not Found পেজ"
      - "request.user-এ None বসিয়ে view চলে"
    explanation: login_required settings.LOGIN_URL-এ (ডিফল্ট /accounts/login/) redirect করে এবং ?next= জুড়ে দেয়, যাতে login view পরে ব্যবহারকারীকে ফেরত পাঠাতে পারে।
  - question: Django 5.0 থেকে বিল্ট-ইন LogoutView কীভাবে কল করতে হয়?
    options: ["GET লিংক দিয়ে", "{% csrf_token %}-সহ একটি POST form দিয়ে", "DELETE রিকোয়েস্ট দিয়ে", "যেকোনো মেথডেই চলে"]
    explanation: GET দিয়ে logout করা 4.1-এ deprecated এবং 5.0-এ বাদ দেওয়া হয়েছে, কারণ যেকোনো পেজ লুকানো image tag দিয়ে আপনাকে logout করিয়ে দিতে পারত। ছোট একটি POST form ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: দুটি slash দিয়ে শুরু হওয়া URL-এর http ছাড়াই একটি host থাকে। তাই open redirect ঠেকাতে next slash দিয়ে শুরু কিনা শুধু সেটুকু যাচাই করা যথেষ্ট নয়।
  - question: কেউ ডেটাবেসের একটি কপি চুরি করল, যাতে django_session টেবিল ও password column আছে। কোন কথাটি সঠিক?
    options:
      - "SECRET_KEY দিয়ে password-গুলো decrypt করা যাবে"
      - "password-গুলো hash-এর বিপরীতে একটি একটি করে অনুমান করতে হবে, তবে চুরি হওয়া সক্রিয় session key মেয়াদ শেষ না হওয়া পর্যন্ত ব্যবহার করা যেতে পারে"
      - "সবকিছু hash করা বলে কোনো ঝুঁকি নেই"
      - "salt থাকায় অনুমান করা অসম্ভব"
    explanation: salt ও অনেক iteration-সহ hashing অনুমানকে ধীর করে, অসম্ভব নয়। session key আলাদা ধরনের গোপন তথ্য, তাই ফাঁস হলে session-গুলো মুছে ফেলুন এবং দুর্বল password-ওয়ালা ব্যবহারকারীদের তা বদলাতে বলুন।
exercise:
  prompt: >
    simulated session-এর জন্য `login()` ও `logout()` সম্পূর্ণ করুন। `login`-কে অবশ্যই session key rotate করতে হবে
    (`session.cycle_key()` কল করুন, যা ডেটা রেখে দেয়) এবং তারপর user id-টি স্ট্রিং হিসেবে `"_auth_user_id"`-এর নিচে রাখতে হবে।
    `logout`-কে `session.flush()` দিয়ে সবকিছু মুছতে হবে। প্রত্যাশিত আউটপুট দেখায় login-এ key বদলায় এবং logout-এ পুরোনো ডেটা
    উধাও হয়।
  hint: login-এ দুটি লাইন লাগে - session.cycle_key() এবং str(user["id"]) রাখা। logout-এ শুধু session.flush()।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events-কে জানতে হয় **Register**-এ *কে* ক্লিক করছে: একটি রেজিস্ট্রেশন কোনো মানুষের, একটি ইভেন্ট তার organizer-এর, আর শুধু
organizer-ই সেটি সম্পাদনা করতে পারা উচিত। এই নিয়মগুলোর কোনোটি চালু হওয়ার আগে সাইটকে নির্ভরযোগ্যভাবে একটি প্রশ্নের উত্তর দিতে
হয়: **এই রিকোয়েস্টটি কার?** এটাই **authentication**। ভুল করলে account ফাঁস হয়; শূন্য থেকে নিজে বানাতে গেলে প্রায় নিশ্চিতভাবেই ভুল
করবেন। Django `django.contrib.auth`-এ যুদ্ধে পরীক্ষিত একটি system দেয়, আর Django developer-এর কাজ হলো সেটি সঠিকভাবে ব্যবহার করা।

## সহজ ব্যাখ্যা

শুনতে কাছাকাছি হলেও দুটি শব্দের অর্থ আলাদা:

* **Authentication** - *আপনি কে?* পরিচয় প্রমাণ করা, সাধারণত username ও password দিয়ে।
* **Authorization** - *আপনার কী করার অনুমতি আছে?* permission, পরের লেসনের বিষয়।

Django-র auth system দেয়:

| অংশ | কী করে |
|---|---|
| `User` model | username, email, password hash, `is_active`, `is_staff`, `is_superuser` |
| `authenticate(request, username=..., password=...)` | credential ঠিক হলে `User` রিটার্ন করে, নইলে `None` |
| `login(request, user)` | user id **session**-এ রাখে, যাতে পরের রিকোয়েস্টগুলো জানে কে |
| `logout(request)` | session মুছে ফেলে |
| `request.user` | বর্তমান `User`, অথবা `AnonymousUser` (`is_authenticated` হলো `False`) |
| `@login_required` / `LoginRequiredMixin` | anonymous দর্শককে login পেজে পাঠায় |

দুটি রিকোয়েস্টের মাঝে HTTP-র কোনো স্মৃতি থাকে না। সফল লগইনের পর Django একটি **session** তৈরি করে: `django_session` টেবিলে
`_auth_user_id` এর মতো ডেটাসহ একটি row, আর ব্রাউজারে একটি cookie (`sessionid`), যাতে থাকে শুধু এলোমেলো session key। এরপরের প্রতিটি
রিকোয়েস্ট cookie-টি ফেরত পাঠায়; `AuthenticationMiddleware` session পড়ে `request.user` বসিয়ে দেয়।

password **কখনো জমা রাখা হয় না**। Django রাখে `pbkdf2_sha256$<iterations>$<salt>$<hash>` এর মতো একটি স্ট্রিং: algorithm, hash
function কতবার চালানো হয়েছে, একটি এলোমেলো **salt** এবং ফলাফল। লগইন যাচাই করতে সে টাইপ করা password-কে একই salt ও iteration দিয়ে
আবার hash করে তুলনা করে। এলোমেলো salt থাকার মানে একই password-এর দুজন ব্যবহারকারী আলাদা hash পায়; বেশি iteration মানে ডেটাবেস
চুরি করা attacker-এর প্রতিটি অনুমান ধীর।

## বাস্তব জীবনের উপমা

ক্যাম্পাসের একটি উৎসবের কথা ভাবুন। গেটে একজন স্বেচ্ছাসেবক তালিকার সাথে আপনার student card মিলিয়ে দেখেন (authentication), তারপর
হাতে একটি রিস্টব্যান্ড পরিয়ে দেন (session cookie)। ভেতরে আর কেউ আপনার card দেখেন না - রিস্টব্যান্ডে একবার চোখ বোলান। ব্যান্ডে কোনো
ব্যক্তিগত তথ্য নেই, শুধু একটি নম্বর যা আয়োজকরা খুঁজে দেখতে পারেন। বেরোনোর সময় ব্যান্ডটি কেটে ফেলা হয় (logout)। আর গেটের তালিকায়
আপনার PIN থাকে না - থাকে শুধু তার এমন একটি ছাপ, যা থেকে PIN ফিরে পাওয়া যায় না।

## কোড উদাহরণ

Campus Events-এর settings ও URL (নতুন project-এ আগে থেকেই `django.contrib.auth`, `django.contrib.sessions` ও মানানসই middleware
থাকে):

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

account তৈরি করুন `python manage.py createsuperuser` দিয়ে, অথবা কোডে `User.objects.create_user("rina", password="...")` দিয়ে -
কখনোই `User.objects.create(password="...")` নয়, সেটি কাঁচা লেখাই জমা রাখবে।

`make_password` ও `check_password` যা করে, standard library-র রান-যোগ্য পাইথনে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `include("django.contrib.auth.urls")` `login`, `logout`, `password_change`, `password_reset` এর মতো নামওয়ালা route যোগ করে।
   আপনি শুধু `templates/registration/`-এ template দেন।
2. `LoginView` ব্যবহার করে `AuthenticationForm`, যা `authenticate()` কল করে। সফল হলে `login()` কল করে `next`-এ (যদি সেটি আপনার
   সাইটের নিরাপদ URL হয়) অথবা `LOGIN_REDIRECT_URL`-এ redirect করে।
3. `login()` `_auth_user_id` save করার আগে session key rotate করে। তা না হলে যে attacker আপনার ব্রাউজারে জানা একটি session id বসিয়ে
   রেখেছে সে আপনার পরিচয়ে লগইন হয়ে যেত - এটি **session fixation** attack। exercise-টি এটাই model করে।
4. `@login_required` `request.user.is_authenticated` যাচাই করে; anonymous ব্যবহারকারীকে
   `LOGIN_URL?next=/events/ai-meetup/register/`-এ redirect করে।
5. রান-যোগ্য কোডে `pbkdf2_hmac` HMAC-SHA256 `iterations` বার চালায়। salt-টি hash-এর পাশেই থাকে, কারণ এটি গোপন কিছু নয় - শুধু unique
   হলেই চলে।
6. `check_password` জমা থাকা salt ও iteration দিয়ে স্ট্রিংটি আবার বানায় এবং `hmac.compare_digest` দিয়ে তুলনা করে, যা সমান সময় নেয়।
   শেষ লাইনটি প্রিন্ট করে `False`: password একই, salt নতুন, hash আলাদা - ঠিক এজন্যই অভিন্ন password একে অন্যকে ফাঁস করে না।
7. Django hash upgrade-ও করতে পারে: জমা থাকা hash-এর iteration সংখ্যা বর্তমান ডিফল্টের চেয়ে কম হলে পরের সফল লগইনে সে নিঃশব্দে
   password আবার hash করে।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি password নিয়ে কাজ করেছে। password গৃহীত হওয়ার পর আরও দুটি কাজ হয়: সার্ভারকে রিকোয়েস্ট থেকে রিকোয়েস্টে
ব্যবহারকারীকে **মনে রাখতে** হয়, আর attacker-কে পেজ বেছে নেওয়ার সুযোগ না দিয়ে ব্যবহারকারীকে তার কাঙ্ক্ষিত পেজে পাঠাতে হয়।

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

এখানে নতুন যা আছে:

* cookie-তে থাকে শুধু একটি এলোমেলো key; user-এর নাম থাকে সার্ভারের `SESSIONS`-এ। প্রথম দুই লাইন
  `302 /events/ai-meetup/register/` এবং `rina AnonymousUser AnonymousUser`।
* `safe_next` কেবল এই সাইটের path গ্রহণ করে। চারটি ক্ষতিকর মানই `/events/` দিয়ে বদলে যায়। এটি শেখার সংস্করণ; আসল কোডে Django-র
  `url_has_allowed_host_and_scheme()` ব্যবহার করুন।
* logout সার্ভারের entry-টি মুছে দেয়, তাই cookie-র পুরোনো কপি অকেজো এবং শেষ লাইনটি `AnonymousUser`।
* অচেনা বা অনুপস্থিত cookie কোনো error নয়। এর মানে কেবল একজন anonymous দর্শক, এজন্যই `request.user` সবসময় থাকে।

## সাধারণ ভুলগুলো

* **কাঁচা password জমা রাখা।** `user.password = "secret"` বা `User.objects.create(password=...)` সাদা লেখা save করে, তারপর লগইন
  ব্যর্থ হয় কারণ `check_password` একটি hash আশা করে। `create_user()` ব্যবহার করুন, অথবা `user.set_password()`-এর পর
  `user.save()`।
* **লিংক দিয়ে logout।** `<a href="{% url 'logout' %}">` Django 5.x-এ 405 দেয়। POST form ব্যবহার করুন।
* **login form-এ `{% csrf_token %}` ভুলে যাওয়া** - পাবেন *CSRF verification failed*।
* **`request.user is not None` যাচাই করা।** এটি কখনো `None` হয় না; anonymous দর্শক পায় `AnonymousUser`।
  `request.user.is_authenticated` ব্যবহার করুন।
* **user model অনেক দেরিতে বদলানো।** বাড়তি user field লাগতে পারে মনে হলে প্রথম `migrate`-এর *আগেই*
  `AUTH_USER_MODEL = "accounts.User"` (`AbstractUser`-এর subclass) সেট করুন। পরে বদলানো কষ্টকর।
* **নিজের login কোডে `next`-কে চোখ বুজে বিশ্বাস করা।** query string-এর যেকোনো URL-এ redirect করলে open redirect তৈরি হয়। Django-র
  view-গুলো এটি `url_has_allowed_host_and_scheme()` দিয়ে যাচাই করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **অংশগুলো পড়ুন।** `make_password("abc", salt="s1", iterations=10)` দিয়ে একটি hash বানিয়ে স্ট্রিংটির দ্বিতীয় ও তৃতীয় অংশ প্রিন্ট
   করুন। *প্রত্যাশিত:* `10 s1`।
2. **একই salt, একই hash।** `make_password("abc", "s1", 10)` দুবার কল করে ফলাফল সমান কিনা প্রিন্ট করুন, তারপর salt `s1` ও `s2` দিয়ে
   আবার করুন। *প্রত্যাশিত:* `True`, তারপর `False`।
3. **তিনবারে lock।** `attempt(name, ok)` লিখুন, যা নাম প্রতি ব্যর্থ login গোনে এবং তিনটি ব্যর্থতা হয়ে গেলে `"locked"` রিটার্ন করে,
   নইলে `"ok"` বা `"wrong"`। `rina`-র জন্য `False` দিয়ে চারবার কল করুন।
   *প্রত্যাশিত:* `wrong`, `wrong`, `locked`, `locked`।

password যাচাই অপ্রত্যাশিতভাবে ব্যর্থ হলে জমা থাকা স্ট্রিংটি প্রিন্ট করে `$` চিহ্ন গুনুন - ভুল করে save হওয়া কাঁচা password-এ
একটিও থাকে না।

## ছোট অ্যাসাইনমেন্ট

আপনার Campus Events project-এ auth URL যোগ করুন, `templates/registration/login.html` ও `base.html`-এ POST logout form লিখুন, এবং
`register`-কে `@login_required` দিয়ে রক্ষা করুন। logout অবস্থায় register পেজে গিয়ে address bar-এর `?next=` মানটি লক্ষ করুন। তারপর
`python manage.py shell` খুলে `User.objects.get(username="...").password` চালান এবং `$` দিয়ে আলাদা চারটি অংশ চিহ্নিত করুন। শেষে
রান-যোগ্য উদাহরণে 100,000 ও 1,000,000 iteration-এর জন্য `make_password` কত সময় নেয় প্রিন্ট করুন (`time.perf_counter()`) এবং
এখানে ধীরগতি কেন একটি ফিচার তা এক বাক্যে লিখুন।

## সারসংক্ষেপ

* Authentication উত্তর দেয় *আপনি কে*; authorization উত্তর দেয় *আপনি কী করতে পারেন*।
* Django password নয়, রাখে `algorithm$iterations$salt$hash`, এবং আবার hash করে যাচাই করে।
* `login()` user id-কে session-এ লেখে (key rotate করে); `sessionid` cookie বহন করে শুধু key।
* ব্যবহার করুন `django.contrib.auth.urls`, `@login_required`, শুধু POST-এ logout এবং `create_user()` / `set_password()`।
* এরপর: ব্যবহারকারী *কে* তা জানার পর ঠিক করবেন সে *কী* করতে পারবে - permission ও authorization।
