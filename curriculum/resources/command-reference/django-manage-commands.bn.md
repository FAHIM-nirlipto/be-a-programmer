---
title: "Django manage.py কমান্ড রেফারেন্স"
summary: "প্রতিদিন ব্যবহারের django-admin ও manage.py কমান্ড - প্রজেক্ট সেটআপ, migration, ইউজার, static ফাইল, টেস্টিং ও ডিবাগিং - এবং প্রতিটি আসলে কী করে।"
---

# Django `manage.py` কমান্ড রেফারেন্স

`django-admin` Django-র সাথে ইনস্টল হয় এবং যেকোনো জায়গায় কাজ করে। `manage.py` প্রতিটি প্রজেক্টের ভেতরে তৈরি হয় এবং একই
কাজ করে, **তার সাথে** আগে `DJANGO_SETTINGS_MODULE`-কে আপনার প্রজেক্টের settings-এ সেট করে নেয়। প্রজেক্টের ভেতরে সবসময়
`python manage.py ...` ব্যবহার করুন। উদাহরণগুলোতে Campus Events প্রজেক্ট (`campus` settings package, `events` app) এবং
Django 5.2 LTS ব্যবহার করা হয়েছে; 6.x-এ কিছু ভিন্ন হলে তা উল্লেখ করা আছে।

টিপ: `python manage.py help` সব কমান্ডের তালিকা দেখায়, ইনস্টল করা app-গুলো যেগুলো যোগ করেছে সেগুলোসহ, আর
`python manage.py help <command>` একটি কমান্ডের সব option দেখায়।

## প্রজেক্ট শুরু করা

| কমান্ড | কী করে |
|---|---|
| `python -m venv .venv` | একটি virtual environment তৈরি করে (`source .venv/bin/activate` বা `.venv\Scripts\activate` দিয়ে activate করুন)। |
| `python -m pip install "django~=5.2"` | সর্বশেষ 5.2.x LTS রিলিজ ইনস্টল করে। Django 6.0-এর জন্য পাইথন 3.12+ লাগে। |
| `django-admin startproject campus .` | **বর্তমান ফোল্ডারে** `manage.py` এবং `campus/` settings package তৈরি করে (ডটটি খেয়াল করুন - এটি না দিলে বাড়তি একটি nested ফোল্ডার হয়)। |
| `python manage.py startapp events` | `events/` app তৈরি করে (models, views, admin, apps, tests, migrations)। এরপর `INSTALLED_APPS`-এ `"events"` যোগ করুন। |
| `python manage.py runserver` | auto-reload সহ http://127.0.0.1:8000/-এ development server চালায়। production-এ কখনো ব্যবহার করবেন না। |
| `python manage.py runserver 0.0.0.0:8080` | সব interface-এ port 8080-তে শোনে (একই নেটওয়ার্কের ফোন থেকে দেখার জন্য - host-টি `ALLOWED_HOSTS`-এও যোগ করুন)। |
| `python manage.py check` | সার্ভার চালু না করেই system check framework চালায় (ভুল settings, model ও admin-এর ভুল)। |
| `python manage.py check --deploy` | production settings-এর জন্য বাড়তি সিকিউরিটি যাচাই (`DEBUG`, `SECURE_*`, cookie, `SECRET_KEY`)। |
| `python manage.py version` | ইনস্টল করা Django ভার্সন প্রিন্ট করে। |

## Migration

```text
models.py  --makemigrations-->  events/migrations/000N_*.py  --migrate-->  database tables
 (পাইথন)                          (version control-এ রাখা ফাইল)             (+ django_migrations-এ row)
```

| কমান্ড | কী করে |
|---|---|
| `python manage.py makemigrations` | model-গুলো আগের migration ফাইলের সাথে মিলিয়ে সব app-এর জন্য নতুন migration ফাইল লেখে। |
| `python manage.py makemigrations events --name event_is_online` | একই কাজ, তবে একটি app-এর জন্য, পাঠযোগ্য একটি নাম দিয়ে। |
| `python manage.py makemigrations --check --dry-run` | model বদলেছে অথচ migration লেখা হয়নি - এমন হলে error দিয়ে বের হয় (CI-তে দারুণ কাজে লাগে)। |
| `python manage.py makemigrations --merge` | দুটি branch থেকে পরস্পরবিরোধী leaf migration তৈরি হলে একটি merge migration বানায়। |
| `python manage.py makemigrations events --empty --name backfill_slugs` | হাতে লেখা `RunPython` / `RunSQL` ডেটা migration-এর জন্য খালি migration। |
| `python manage.py migrate` | প্রয়োগ না হওয়া প্রতিটি migration dependency-র ক্রম অনুযায়ী প্রয়োগ করে। |
| `python manage.py migrate events 0002` | `events` app-কে সামনে বা **পেছনে** নিয়ে ঠিক migration 0002-এ আনে। |
| `python manage.py migrate events zero` | app-টির সব migration ফিরিয়ে নেয় (টেবিলগুলো মুছে যায় - শুধু development-এ)। |
| `python manage.py migrate --plan` | না চালিয়ে দেখায় কী কী চলবে। |
| `python manage.py showmigrations` | app অনুযায়ী migration-এর তালিকা; `[X]` প্রয়োগ হয়েছে, `[ ]` হয়নি। |
| `python manage.py sqlmigrate events 0002` | আপনার ডেটাবেসের জন্য migration-টি যে SQL চালাবে তা প্রিন্ট করে। |
| `python manage.py squashmigrations events 0001 0010` | লম্বা migration chain-কে একটিতে মিলিয়ে ফেলে। |
| `python manage.py migrate --fake events 0003` | **না চালিয়েই** migration-টি প্রয়োগ হয়েছে বলে রেকর্ড করে। শুধু তখনই, যখন schema আগে থেকেই মিলছে - ভুল ব্যবহারে "no such column" error আসে। |

### প্রচলিত migration error পড়া

| Error | অর্থ | সমাধান |
|---|---|---|
| `no such table: events_registration` / `relation "..." does not exist` | migration প্রয়োগ হয়নি, বা তৈরিই হয়নি। | `showmigrations`; তারপর `makemigrations` এবং/অথবা `migrate`। |
| `You have N unapplied migration(s)` (start-up-এ) | এমন migration ফাইল আছে যা ডেটাবেসে চালানো হয়নি। | `python manage.py migrate` |
| `Conflicting migrations detected; multiple leaf nodes` | দুটি migration একই parent-এর উপর নির্ভরশীল (সাধারণত branch merge করার পর)। | পরিবর্তনগুলো স্বাধীন হলে `makemigrations --merge`। |
| `It is impossible to add a non-nullable field ... without specifying a default` | আগে থেকে row আছে এমন টেবিলে নতুন required field। | prompt-এ একবারের একটি default দিন, `default=` যোগ করুন, অথবা `null=True` করে পরে একটি data migration লিখুন। |
| `NodeNotFoundError: Migration ... dependencies reference nonexistent parent node` | কেউ নির্ভর করে এমন একটি migration ফাইল মুছে বা rename করা হয়েছে। | ফাইলটি ফিরিয়ে আনুন; প্রয়োগ হওয়া migration কখনো মুছবেন না। |

## ইউজার ও ডেটা

| কমান্ড | কী করে |
|---|---|
| `python manage.py createsuperuser` | interactive: একটি admin ইউজার তৈরি করে (`is_staff` + `is_superuser`)। |
| `python manage.py changepassword rina` | কোনো ইউজারের নতুন পাসওয়ার্ড সেট করে। |
| `python manage.py shell` | Django সেটআপ করা পাইথন REPL। Django 5.2 থেকে এটি আপনার model-গুলো নিজে import করে নেয় (কী import হলো দেখতে `-v 2`)। |
| `python manage.py dbshell` | প্রজেক্টের credential দিয়ে ডেটাবেসের নিজস্ব client (`sqlite3`, `psql`...) খোলে। |
| `python manage.py dumpdata events --indent 2 -o events.json` | ডেটা JSON fixture হিসেবে export করে। |
| `python manage.py loaddata events.json` | fixture লোড করে (প্রতিটি app-এর `fixtures/` ফোল্ডার খোঁজে)। |
| `python manage.py flush` | সব ডেটা মোছে কিন্তু টেবিল রাখে (নিশ্চিতকরণ চায়)। |
| `python manage.py clearsessions` | ডেটাবেস session store থেকে মেয়াদোত্তীর্ণ session সরায়। |

## Static ও media ফাইল

| কমান্ড | কী করে |
|---|---|
| `python manage.py collectstatic` | প্রতিটি app-এর `static/` ফোল্ডার ও `STATICFILES_DIRS` থেকে ফাইল production-এ serve করার জন্য `STATIC_ROOT`-এ কপি করে। `STATIC_ROOT` সেট থাকা লাগবে। |
| `python manage.py collectstatic --noinput --clear` | `STATIC_ROOT` খালি করার পর, কোনো prompt ছাড়া একই কাজ (deploy script-এ সাধারণত এটি থাকে)। |
| `python manage.py findstatic css/site.css` | কোনো static ফাইল কোন source ফোল্ডার থেকে নেওয়া হবে তা দেখায় - "ভুল" ফাইল serve হলে খুব কাজের। |

media ফাইলের (`MEDIA_ROOT`-এর নিচে ইউজারের আপলোড) জন্য কোনো management command নেই; আপনার ওয়েব সার্ভার বা storage backend
সেগুলো serve করে।

## টেস্টিং ও ডিবাগিং

| কমান্ড | কী করে |
|---|---|
| `python manage.py test` | নতুন একটি test database ব্যবহার করে টেস্ট (`test*.py`) খুঁজে চালায়। |
| `python manage.py test events.tests.test_views` | একটি module চালায় (অথবা একটি টেস্টের জন্য `...TestCase.test_method`)। |
| `python manage.py test --parallel auto --keepdb` | parallel process-এ চালায় এবং এক run থেকে আরেক run-এ test database পুনঃব্যবহার করে। |
| `python manage.py diffsettings` | Django-র default থেকে ভিন্ন settings-গুলো দেখায়। |
| `python manage.py showmigrations --plan` | ক্রম অনুযায়ী পুরো plan দেখায়; dependency সমস্যায় কাজে লাগে। |
| `python manage.py sendtestemail you@example.com` | `EMAIL_*` settings কাজ করছে কিনা যাচাই করে। |

## নিজের কমান্ড লেখা

```python norun
# events/management/commands/import_venues.py   (management/ and commands/ need __init__.py files)
from django.core.management.base import BaseCommand

from events.models import Venue


class Command(BaseCommand):
    help = "Create venues from a CSV-like list"

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true")

    def handle(self, *args, **options):
        venues = [("Main Hall", "A", 300), ("Lab 2", "C", 40)]
        for name, building, capacity in venues:
            if not options["dry_run"]:
                Venue.objects.get_or_create(name=name, defaults={"building": building, "capacity": capacity})
            self.stdout.write(f"venue {name}")
        self.stdout.write(self.style.SUCCESS("done"))
```

`python manage.py import_venues --dry-run` দিয়ে এটি চালান। কমান্ডগুলো বিনা খাটুনিতেই settings, app registry ও argument
parsing পেয়ে যায় - তাই আলাদা স্বতন্ত্র script-এর বদলে এগুলোকেই বেছে নিন; স্বতন্ত্র script
*ImproperlyConfigured: settings are not configured* দিয়ে ব্যর্থ হয়।
