---
title: "Project, App এবং Settings"
objectives:
  - Django project আর Django app-এর পার্থক্য ব্যাখ্যা করা।
  - manage.py, settings.py, urls.py, wsgi.py ও asgi.py কী কাজে লাগে তা জানা।
  - startapp দিয়ে একটি app তৈরি করে INSTALLED_APPS-এ register করা।
  - settings-এর কারণে হওয়া ImproperlyConfigured error চেনা ও ঠিক করা।
quiz:
  - question: আপনি `python manage.py startapp events` চালালেন, কিন্তু Django তার মডেল বা template কিছুই খুঁজে পাচ্ছে না। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "app ফোল্ডারটির নাম events_app হতে হবে"
      - "events-কে INSTALLED_APPS-এ যোগ করা হয়নি"
      - "manage.py থাকতে হবে events ফোল্ডারের ভেতরে"
      - "app শুধু PostgreSQL-এর সাথে কাজ করে"
    explanation: Django শুধু INSTALLED_APPS-এ থাকা app থেকেই model, template, admin ও migration লোড করে।
  - question: manage.py চালালে কোন settings module ব্যবহার করতে হবে তা Django-কে কোন ফাইল জানায়?
    options: ["events/apps.py", "manage.py, via DJANGO_SETTINGS_MODULE", "campus/wsgi.py only", "requirements.txt"]
    explanation: manage.py `DJANGO_SETTINGS_MODULE` environment variable-এ "campus.settings" বসায় (সার্ভারের জন্য wsgi.py ও asgi.py-ও একই কাজ করে)।
  - question: এটি কী প্রিন্ট করে?
    explanation: setdefault কেবল key না থাকলেই মান বসায়, তাই প্রথম কলটিই জেতে। এ কারণেই আপনার shell-এ export করা variable manage.py-র মানকে ছাপিয়ে যায়।
  - question: wsgi.py আর asgi.py-র পার্থক্য কী?
    options:
      - "wsgi.py development-এর জন্য, asgi.py production-এর জন্য"
      - "এরা synchronous (WSGI) ও asynchronous (ASGI) সার্ভারের entry point"
      - "asgi.py শুধু admin-এর জন্য"
      - "wsgi.py ডেটাবেস configure করে"
    explanation: Gunicorn এর মতো production সার্ভার wsgi.py থেকে application import করে; Uvicorn বা Daphne এর মতো ASGI সার্ভার ব্যবহার করে asgi.py।
  - question: এটি কী প্রিন্ট করে?
    explanation: শেষ dot-এর পরের অংশ নেওয়া সাধারণ package নামের বেলায় কাজ করে, কিন্তু যে entry একটি AppConfig ক্লাসের নাম দেয় তার শেষে থাকে ক্লাসের নাম। আসল Django label পড়ে ক্লাস থেকে, যা এখানে events।
  - question: একটি প্রজেক্টে DEBUG = False, আর আপনি সেটি campus.example.edu domain দিয়ে খুলছেন, কিন্তু প্রতিটি পেজ 400 Bad Request দিচ্ছে। আগে কী যাচাই করবেন?
    options: ["ALLOWED_HOSTS", "DATABASES", "STATIC_URL", "app-এর admin.py"]
    explanation: Host header ALLOWED_HOSTS-এর লিস্টে না থাকলে Django রিকোয়েস্টটি ফিরিয়ে দেয়। সমাধান হলো domain নামটি সেই লিস্টে যোগ করা, DEBUG আবার চালু করা নয়।
exercise:
  prompt: >
    `check_settings(settings)` লিখুন, যা Django-র start-up যাচাইয়ের অনুকরণ করে। settings ঠিক থাকলে প্রিন্ট করবে `OK`।
    নইলে পাওয়া **প্রথম** সমস্যাটির জন্য `ImproperlyConfigured: <message>` প্রিন্ট করবে, এই ক্রমে যাচাই করে:
    (1) `SECRET_KEY` নেই বা ফাঁকা -> `The SECRET_KEY setting must not be empty.`;
    (2) `DEBUG` False এবং `ALLOWED_HOSTS` ফাঁকা -> `ALLOWED_HOSTS must not be empty when DEBUG is False.`;
    (3) `REQUIRED_APPS`-এর কোনো app `INSTALLED_APPS`-এ নেই -> `<app> is not in INSTALLED_APPS.`
  hint: "settings.get(\"SECRET_KEY\") ব্যবহার করুন, যাতে key না থাকলেও crash না করে, আর প্রথম সমস্যা প্রিন্ট করেই `return` করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি সদ্য তৈরি Django project-এই আধডজন ফাইল থাকে, আর বাস্তব project-এ থাকে ডজন ডজন app। কোন ফাইল কিসের দায়িত্বে তা না
জানলে প্রতিটি error message আপনাকে খুঁজে বেড়ানোর পেছনে লাগিয়ে দেবে। প্রথম কয়েক সপ্তাহের বেশিরভাগ "Django কাজ করছে না"
সমস্যা আসলে configuration-এর সমস্যা: app register করা হয়নি, settings module পাওয়া যাচ্ছে না, template ফোল্ডার ভুল জায়গায়।
এই লেসন আপনাকে পুরো ভবনটির নকশা হাতে দেবে।

## সহজ ব্যাখ্যা

Django দুটি ধারণাকে আলাদা রাখে:

* **project** হলো পুরো ওয়েবসাইটের configuration: settings, root URL map এবং সার্ভারের entry point। সাইট প্রতি থাকে একটি।
  আমাদেরটির নাম `campus`।
* **app** হলো স্বয়ংসম্পূর্ণ একটি ফিচার-প্যাকেজ: তার নিজের model, view, template, URL ও admin। একটি project-এ অনেক app থাকে।
  আমাদেরটি শুরু হয় `events` দিয়ে; পরে হয়তো যোগ করবেন `accounts` বা `payments`। ভালোভাবে বানানো app অন্য project-এও আবার
  ব্যবহার করা যায়।

`django-admin startproject campus .` এবং `python manage.py startapp events` চালানোর পর আপনি পাবেন:

```text
campus-events/
├── manage.py               এই project-এর command-line tool
├── campus/                 project package (configuration)
│   ├── __init__.py
│   ├── settings.py         সব settings: app, database, template, static file...
│   ├── urls.py             ROOT URLconf - প্রতিটি রিকোয়েস্টের প্রথম গন্তব্য
│   ├── wsgi.py             WSGI সার্ভারের entry point (Gunicorn, uWSGI)
│   └── asgi.py             ASGI সার্ভারের entry point (Uvicorn, Daphne)
└── events/                 একটি app (একটি ফিচার)
    ├── __init__.py
    ├── admin.py            admin সাইটে model register করা
    ├── apps.py             EventsConfig - app-এর configuration ক্লাস
    ├── migrations/         এই app-এর ডেটাবেস পরিবর্তনের ইতিহাস
    │   └── __init__.py
    ├── models.py           data model
    ├── tests.py            টেস্ট
    └── views.py            view
```

`startapp` কিন্তু `events/urls.py` বা `events/templates/` তৈরি করে **না** - সেগুলো আপনাকে নিজে যোগ করতে হয়।

`manage.py` হলো `django-admin`-এর উপর একটি পাতলা মোড়ক, যা আগে `DJANGO_SETTINGS_MODULE=campus.settings` environment
variable সেট করে, যাতে প্রতিটি কমান্ড জানে কোন project নিয়ে কাজ করছে।

## বাস্তব জীবনের উপমা

একটি বিশ্ববিদ্যালয় ক্যাম্পাস হলো **project**: তার এক সেট নিয়মকানুন (settings), মানচিত্রসহ একটি প্রধান ফটক (root `urls.py`),
আর মালপত্র ঢোকার নির্দিষ্ট প্রবেশপথ (wsgi/asgi)। বিভাগগুলো - লাইব্রেরি, স্পোর্টস, ইভেন্টস অফিস - হলো **app**। প্রতিটি
বিভাগের নিজস্ব কর্মী ও কক্ষ আছে, কিন্তু সে চালু হয় কেবল ক্যাম্পাস প্রশাসন তাকে **register** করলে (`INSTALLED_APPS`)।
register না হওয়া বিভাগের অফিস যত সুন্দরই হোক, একজন দর্শকও সেখানে পৌঁছাবে না।

## কোড উদাহরণ

app-টি register করুন এবং তার URL যুক্ত করুন। এই ফাইলগুলোর জন্য Django লাগে, তাই এখানে রান করা যায় না:

```python norun
# campus/settings.py (excerpt)
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = "django-insecure-change-me"   # read from an environment variable in production
DEBUG = True
ALLOWED_HOSTS = []                          # must list your domain(s) when DEBUG = False

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "events",                               # our app (or "events.apps.EventsConfig")
]

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],   # project-wide templates such as base.html
        "APP_DIRS": True,                   # also look in <app>/templates/
        "OPTIONS": {"context_processors": [
            "django.template.context_processors.request",
            "django.contrib.auth.context_processors.auth",
            "django.contrib.messages.context_processors.messages",
        ]},
    },
]

DATABASES = {
    "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}
}
```

```python norun
# campus/urls.py
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("events/", include("events.urls")),
]
```

Django-র configuration যাচাই, সাদা পাইথনে অনুকরণ করে - **Run** চাপুন:

```python
class ImproperlyConfigured(Exception):
    pass

SETTINGS = {
    "SECRET_KEY": "django-insecure-change-me",
    "DEBUG": False,
    "ALLOWED_HOSTS": [],
    "INSTALLED_APPS": ["django.contrib.auth", "django.contrib.contenttypes"],
}

def get_setting(name):
    try:
        return SETTINGS[name]
    except KeyError:
        raise ImproperlyConfigured(f"Requested setting {name}, but settings are not configured.")

def find_app(label):
    for dotted in get_setting("INSTALLED_APPS"):
        if dotted.split(".")[-1] == label:
            return dotted
    raise LookupError(f"No installed app with label '{label}'.")

print(find_app("auth"))
for action in (lambda: find_app("events"), lambda: get_setting("DATABASES")):
    try:
        action()
    except (LookupError, ImproperlyConfigured) as exc:
        print(type(exc).__name__ + ":", exc)

if not get_setting("DEBUG") and not get_setting("ALLOWED_HOSTS"):
    print("CommandError: You must set settings.ALLOWED_HOSTS if DEBUG is False.")
```

## ধাপে ধাপে বিশ্লেষণ

1. `INSTALLED_APPS` হলো dotted পাইথন path-এর একটি লিস্ট। একটি app-এর **label** ডিফল্টভাবে শেষ অংশটি:
   `django.contrib.auth`-এর label `auth`, `events`-এর label `events`। label দেখা যায়
   `python manage.py makemigrations events` এর মতো কমান্ডে।
2. `find_app("events")` ব্যর্থ হয় কারণ app-টি register করা হয়নি - ঠিক এই কারণেই app যোগ করার আগে
   `python manage.py makemigrations events` চালালে আসল Django বলে *LookupError: No installed app with label 'events'*।
3. `get_setting("DATABASES")` অস্তিত্বহীন একটি setting পড়ার অনুকরণ করে। আসল Django `ImproperlyConfigured` তোলে যখন
   settings আদৌ লোড করা যায় না - যেমন `DJANGO_SETTINGS_MODULE` সেট না করে কোনো script যখন model import করে।
4. শেষ যাচাইটি একটি আসল পাহারা: `DEBUG = False` আর ফাঁকা `ALLOWED_HOSTS` থাকলে `runserver`
   *CommandError: You must set settings.ALLOWED_HOSTS if DEBUG is False.* দিয়ে চালু হতে অস্বীকার করে।
5. আসল `settings.py`-তে `TEMPLATES["DIRS"]`-এ থাকে project-ব্যাপী ফোল্ডার, আর `APP_DIRS = True` থাকলে Django
   `events/templates/`-ও খোঁজে।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি install করা app খুঁজেছে। settings ফাইলের আরেকটি রোজকার কাজ হলো **environment variable** থেকে মান পড়া, যাতে
একই কোড ল্যাপটপে ও সার্ভারে নিরাপদে চলে। environment variable সবসময় স্ট্রিং, আর ফাঁদটা সেখানেই।

```python
def env_bool(env, name, default=False):
    value = env.get(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}

def env_list(env, name):
    return [item.strip() for item in env.get(name, "").split(",") if item.strip()]

def load_settings(env):
    debug = env_bool(env, "DJANGO_DEBUG")
    secret = env.get("DJANGO_SECRET_KEY", "dev-only-key" if debug else "")
    if not secret:
        raise ValueError("DJANGO_SECRET_KEY is required when DEBUG is off")
    return {"DEBUG": debug, "ALLOWED_HOSTS": env_list(env, "DJANGO_ALLOWED_HOSTS")}

laptop = {"DJANGO_DEBUG": "True"}
server = {"DJANGO_DEBUG": "False", "DJANGO_SECRET_KEY": "s3cr3t",
          "DJANGO_ALLOWED_HOSTS": "campus.example.edu, www.campus.example.edu"}

print(load_settings(laptop))
print(load_settings(server))
print(bool("False"), env_bool(server, "DJANGO_DEBUG"))
try:
    load_settings({})
except ValueError as exc:
    print("Error:", exc)
```

এখানে নতুন যা আছে:

* `env` সাধারণ একটি dictionary হিসেবে পাঠানো হয়েছে, যাতে প্রোগ্রামটি যেকোনো জায়গায় চলে। আসল `settings.py`-তে আপনি পড়বেন
  `os.environ` থেকে, `get`-এর বেলায় যার আচরণ একই।
* `bool("False")` হলো `True`, কারণ যেকোনো অ-ফাঁকা স্ট্রিংই true। লাইনটি প্রিন্ট করে `True False`: লেখাটিকে গ্রহণযোগ্য শব্দের
  একটি set-এর সাথে মিলিয়ে দেখাই সঠিক উপায়।
* `env_list` কমা দিয়ে আলাদা করা স্ট্রিংকে লিস্টে পরিণত করে এবং স্পেস ও ফাঁকা আইটেম বাদ দেয়। ল্যাপটপের লাইনটি
  `{'DEBUG': True, 'ALLOWED_HOSTS': []}` আর সার্ভারের লাইনটি
  `{'DEBUG': False, 'ALLOWED_HOSTS': ['campus.example.edu', 'www.campus.example.edu']}`।
* ডিফল্টটা নিরাপদ দিকে: কিছুই সেট না করলে `DEBUG` বন্ধ থাকে, আর secret না থাকলে প্রোগ্রাম থেমে যায় এই বার্তা দিয়ে:
  `Error: DJANGO_SECRET_KEY is required when DEBUG is off`।

## সাধারণ ভুলগুলো

* **app register করতে ভুলে যাওয়া।** model উপেক্ষিত হয়, `makemigrations` বলে "No changes detected", আর template পাওয়া যায় না।
* **বিদ্যমান কোনো module-এর নামে app-এর নাম রাখা।** `startapp test` বা `startapp django` পাইথন বা Django-র package-এর সাথে
  সংঘর্ষ ঘটায়; import করা যায় এমন module-এর সাথে মিলে যাওয়া নাম `startapp` গ্রহণই করে না।
* **ভুল ফোল্ডার থেকে manage.py চালানো।** যে ফোল্ডারে ফাইলটি আছে সেখান থেকেই (বা তার path দিয়ে) চালাতে হয়, নইলে পাইথন
  `campus.settings` import করতে পারে না।
* **secret কোডে লিখে রাখা।** আসল `SECRET_KEY` বা ডেটাবেস password Git-এ commit করা একটি security incident। এগুলো
  environment variable থেকে পড়ুন (Production Configuration-এ আলোচনা আছে)।
* **ভেতরে-ভেতরে project ফোল্ডারের বিভ্রান্তি।** `django-admin startproject campus` (dot ছাড়া) তৈরি করে
  `campus/campus/settings.py`। শেষের ` .` উপরে দেখানো বিন্যাসটি তৈরি করে। দুটোই কাজ করে; শুধু জেনে রাখুন আপনারটি কোনটি।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **App label।** `label(dotted)` লিখুন, যা একটি dotted path-এর শেষ অংশ রিটার্ন করে, এবং `django.contrib.sessions`-এর জন্য
   প্রিন্ট করুন। *প্রত্যাশিত:* `sessions`।
2. **register করা আছে কি?** কোড উদাহরণের `SETTINGS` dictionary ব্যবহার করে `is_installed(label)` লিখুন, যা `True` বা `False`
   রিটার্ন করে, এবং `contenttypes` ও `events`-এর ফলাফল এক লাইনে প্রিন্ট করুন। *প্রত্যাশিত:* `True False`।
3. **সব সমস্যা একসাথে।** exercise-এর `check_settings` বদলান, যাতে প্রথম সমস্যায় না থেমে সব সমস্যা একটি লিস্টে জমা করে, এবং
   ফাঁকা dictionary `{}`-এর জন্য সমস্যার সংখ্যা প্রিন্ট করুন। *প্রত্যাশিত:* `5` (ফাঁকা secret key, ফাঁকা `ALLOWED_HOSTS`
   এবং তিনটি অনুপস্থিত app)।

কোনো settings যাচাই অদ্ভুত আচরণ করলে মানটি তার `type()` সহ প্রিন্ট করুন - যেখানে boolean বা লিস্ট আশা করেছিলেন সেখানে
স্ট্রিং থাকলেই বেশিরভাগ চমকের ব্যাখ্যা মিলে যায়।

## ছোট অ্যাসাইনমেন্ট

`events` app তৈরি করুন, `INSTALLED_APPS`-এ যোগ করুন, `app_name = "events"` ও `urlpatterns = []` সহ একটি ফাঁকা
`events/urls.py` বানান, এবং `campus/urls.py` থেকে সেটি include করুন। `python manage.py check` চালান - এটি বলা উচিত
*System check identified no issues (0 silenced).* তারপর সাময়িকভাবে ফাঁকা `ALLOWED_HOSTS` সহ `DEBUG = False` সেট করে
`python manage.py runserver` চালান এবং error-টি পড়ুন। শেষে settings আগের অবস্থায় ফিরিয়ে দিন।

## সারসংক্ষেপ

* একটি **project** (configuration)-এর ভেতরে থাকে অনেক **app** (ফিচার)।
* `manage.py` `DJANGO_SETTINGS_MODULE` সেট করে কমান্ড চালায়; `wsgi.py`/`asgi.py` হলো সার্ভারের entry point।
* configure করা যায় এমন সবকিছু থাকে `settings.py`-তে; Django-র কাছে কোন app আছে তা ঠিক করে `INSTALLED_APPS`।
* project-এর `urls.py` হলো root URLconf; app পায় নিজের `urls.py`, যা `include()` দিয়ে যুক্ত হয়।
* `ImproperlyConfigured` এবং এ জাতীয় start-up error প্রায় সবসময় settings-এর কোনো ভুল নির্দেশ করে - ধীরে পড়ুন।
