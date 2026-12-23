---
title: Migrations
objectives:
  - migration ফাইল কী এবং ডেটাবেস schema-র কেন version control দরকার তা ব্যাখ্যা করা।
  - makemigrations, migrate, showmigrations ও sqlmigrate সঠিক ক্রমে ব্যবহার করা।
  - default দিয়ে নিরাপদে একটি non-nullable ফিল্ড যোগ করা এবং একটি সহজ data migration লেখা।
  - "\"no such table\", apply না হওয়া migration এবং migration conflict-এর কারণ খুঁজে বের করা।"
quiz:
  - question: আপনি Event-এ একটি ফিল্ড যোগ করেছেন। কোন ক্রমে কমান্ড চালালে ডেটাবেস আপডেট হবে?
    options:
      - "python manage.py migrate, তারপর makemigrations"
      - "python manage.py makemigrations, তারপর python manage.py migrate"
      - "python manage.py runserver - এটি নিজে থেকেই migrate করে"
      - "python manage.py syncdb"
    explanation: makemigrations আপনার মডেলের পরিবর্তন থেকে একটি migration ফাইল লেখে; migrate যেসব migration ফাইল এখনো apply হয়নি সেগুলো ডেটাবেসে apply করে। syncdb অনেক ভার্সন আগেই বাদ দেওয়া হয়েছে।
  - question: কোন কোন migration একটি ডেটাবেসে apply হয়েছে, Django তা কোথায় লিখে রাখে?
    options:
      - "settings.py ফাইলে"
      - "ওই ডেটাবেসেরই django_migrations টেবিলে"
      - "migration ফাইলের নামের মধ্যে"
      - "__pycache__ ফোল্ডারে"
    explanation: apply হওয়া প্রতিটি migration হলো django_migrations টেবিলের একটি সারি (app, নাম, apply হওয়ার সময়)। এভাবেই showmigrations জানে কোনটির পাশে [X] বসাতে হবে।
  - question: এটি কী প্রিন্ট করে?
    explanation: python manage.py showmigrations events-এর আউটপুট দেখতে ঠিক এরকম। দুটি migration এখনো migrate-এর অপেক্ষায় আছে।
  - question: "দুটি branch-এই আলাদাভাবে একটি করে 0003 migration তৈরি হয়েছে, দুটিই 0002-এর উপর নির্ভর করে। migrate বলছে \"Conflicting migrations detected\"। দুটি যদি ভিন্ন ভিন্ন ফিল্ড বদলায়, সাধারণত সমাধান কী?"
    options:
      - "db.sqlite3 মুছে ফেলা"
      - "python manage.py makemigrations --merge"
      - "python manage.py migrate --fake"
      - "একটি ফাইলের নাম বদলে 0004 করা"
    explanation: merge migration দুটি leaf-এর উপরই নির্ভর করে এবং এতে কোনো operation থাকে না, ফলে graph-এ আবার একটিই leaf থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: migration হলো operation-এর একটি ক্রমানুসারী তালিকা; সেগুলো ক্রম ধরে আবার চালালে বর্তমান schema পাওয়া যায়।
  - question: একটি migration যখন 50 এককালীন default দিয়ে non-null ফিল্ড capacity যোগ করে, তখন টেবিলে আগে থেকেই দুটি সারি আছে। এটি কী প্রিন্ট করে?
    explanation: default একবারই ব্যবহৃত হয় - migration চলার সময় যে সারিগুলো ছিল সেগুলো পূরণ করতে। পরে তৈরি হওয়া সারি নিজের মান নিজেই নিয়ে আসে। এ কারণেই ডেটা আছে এমন টেবিলে non-null ফিল্ড যোগ করতে default লাগে।
  - question: "একটি data migration-এ `from events.models import Event` লেখা আছে এবং আজ সেটি ঠিকঠাক চলেছে। ছয় মাস পরে একদম নতুন ডেটাবেসে সেটি \"no such column: events_event.ticket_price\" দিয়ে ক্র্যাশ করল। কেন?"
    options:
      - "একটি প্রজেক্টের জীবনে data migration মাত্র একবারই চলতে পারে"
      - "import করা ক্লাসটি আজকের মডেল, যাতে পরের migration-এ যোগ হওয়া ফিল্ডও আছে; ইতিহাসের ওই মুহূর্তে কলামটি তখনো তৈরিই হয়নি"
      - "RunPython-এর ডেটাবেসে কুয়েরি করার অনুমতি নেই"
      - "django_migrations টেবিল ভরে গেছে"
    explanation: নতুন ডেটাবেসে migration গুলো একদম শুরু থেকে আবার চলে, তাই পুরোনো data migration টি এমন সময়ে চলে যখন টেবিলে শুধু পুরোনো কলামগুলোই আছে। apps.get_model() ওই migration-এর সময়কার মডেল ফেরত দেয়, ফলে তার কুয়েরিতে শুধু সেই কলামগুলোই থাকে যেগুলো তখন আছে।
exercise:
  prompt: >
    `makemigrations` শেষ migration-এ লিখে রাখা ফিল্ডগুলোর সাথে models.py-এর ফিল্ডগুলো তুলনা করে operation লেখে।
    `diff(old, new)` ইমপ্লিমেন্ট করুন, যা operation স্ট্রিং ফেরত দেবে: যেসব ফিল্ড শুধু `new`-তে আছে তাদের জন্য
    `AddField(<name>)` (`new`-এর ক্রমে), তারপর যেসব ফিল্ড শুধু `old`-এ আছে তাদের জন্য `RemoveField(<name>)`
    (`old`-এর ক্রমে), তারপর যেসব ফিল্ড দুটিতেই আছে কিন্তু টাইপ বদলেছে তাদের জন্য `AlterField(<name>)` (`new`-এর
    ক্রমে)। লিস্ট খালি হলে `No changes detected` প্রিন্ট করুন।
  hint: dict-এর key গুলোর উপর তিনটি list comprehension - `name not in old`, `name not in new`, এবং `name in old and old[name] != new[name]`।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার মডেল সারাক্ষণ বদলায়: Campus Events-এ যোগ হবে registration, একটি `is_online` ফ্ল্যাগ, টিকিটের দাম, পোস্টার।
ডেটাবেসের টেবিলগুলোকেও তাদের সাথে বদলাতে হবে - আপনার ল্যাপটপে, সহকর্মীর ল্যাপটপে, টেস্ট সার্ভারে এবং production-এ,
আর প্রতিটিতে আছে আলাদা আলাদা ডেটা। টেবিল মুছে নতুন করে বানালে আসল ব্যবহারকারীদের registration মুছে যাবে।
Django-র সমাধান হলো **migration**: version control-এ রাখা, বারবার চালানো যায় এমন নির্দেশনা, যা যেকোনো ডেটাবেসকে
ডেটা না হারিয়ে "পুরোনো schema" থেকে "নতুন schema"-তে নিয়ে যায়। ইন্টারভিউয়াররা খুব আগ্রহ নিয়ে জিজ্ঞেস করেন আপনি
কোনো migration সমস্যা কীভাবে সমাধান করেছিলেন, কারণ এই সমস্যায় সবাই একবার না একবার পড়ে।

## সহজ ব্যাখ্যা

* একটি **migration** হলো `events/migrations/` ফোল্ডারের একটি পাইথন ফাইল (`0001_initial.py`,
  `0002_registration.py`...)। এতে থাকে **operation**-এর একটি তালিকা, যেমন `CreateModel`, `AddField`, `AlterField`,
  `RemoveField`, `RunPython`।
* প্রতিটি migration তার **dependency** গুলো উল্লেখ করে (যে migration গুলো এর আগে চলতেই হবে)। সব মিলিয়ে এরা একটি
  graph তৈরি করে।
* `python manage.py makemigrations` আপনার বর্তমান মডেলের সাথে বিদ্যমান migration ফাইলগুলোতে বর্ণিত অবস্থার তুলনা
  করে এবং একটি নতুন ফাইল **লেখে**। এটি ডেটাবেসে হাত দেয় না।
* `python manage.py migrate` যেসব migration এখনো apply হয়নি সেগুলো dependency-র ক্রম মেনে **apply করে** এবং
  প্রতিটিকে `django_migrations` টেবিলে লিখে রাখে।
* `showmigrations` ফাইলগুলোর তালিকা দেখায় `[X]` (apply হয়েছে) বা `[ ]` চিহ্ন দিয়ে; `sqlmigrate events 0002` দেখায়
  একটি migration কোন SQL চালাবে।

migration ফাইল কোডই: যে মডেল পরিবর্তন থেকে এগুলো তৈরি হয়েছে, তার সাথে একসাথে Git-এ commit করুন।

## বাস্তব জীবনের উপমা

একটি ভবনের সংস্কার-খাতার কথা ভাবুন। ভবনটিকে (ডেটাবেস) কখনোই গোড়া থেকে নতুন করে বানানো হয় না; বরং প্রতিটি পরিবর্তন
একটি নম্বর দেওয়া কার্যাদেশ হিসেবে লেখা থাকে: "1: নিচতলা তৈরি করো", "2: 3 নম্বর রুমে একটি registration ডেস্ক বসাও",
"3: দরজা চওড়া করো"। প্রতিটি কার্যাদেশে বলা থাকে আগের কোন কোন কার্যাদেশ শেষ হওয়া চাই। নতুন একটি শাখা অফিস বানাতে
হলে শুরু থেকে সব কার্যাদেশ অনুসরণ করলেই হয়, আর পুরোনো অফিস শুধু সেগুলোই করে যেগুলোতে তার লগ বইয়ে
(`django_migrations`) এখনো টিক পড়েনি।

## কোড উদাহরণ

`events/models.py`-তে `Registration` যোগ করার পর:

```bash
python manage.py makemigrations events
#   Migrations for 'events':
#     events/migrations/0002_registration.py
#       + Create model Registration
python manage.py sqlmigrate events 0002    # inspect the SQL (optional)
python manage.py migrate
#   Applying events.0002_registration... OK
python manage.py showmigrations events
#   events
#    [X] 0001_initial
#    [X] 0002_registration
```

তৈরি হওয়া ফাইলটি (সংক্ষেপিত):

```python norun
# events/migrations/0002_registration.py
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("events", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Registration",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("registered_at", models.DateTimeField(auto_now_add=True)),
                ("event", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                                            related_name="registrations", to="events.event")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                                           related_name="registrations", to=settings.AUTH_USER_MODEL)),
            ],
            options={"constraints": [models.UniqueConstraint(fields=("event", "user"), name="unique_registration")]},
        ),
    ]
```

একটি **data migration** ডেটা পূরণ করে বা ঠিক করে। `python manage.py makemigrations events --empty --name fill_slugs`
দিয়ে একটি খালি migration তৈরি করুন এবং তাতে একটি ফাংশন যোগ করুন:

```python norun
# events/migrations/0004_fill_slugs.py
from django.db import migrations
from django.utils.text import slugify


def fill_slugs(apps, schema_editor):
    Event = apps.get_model("events", "Event")      # historical model, not a direct import
    for event in Event.objects.filter(slug=""):
        event.slug = slugify(event.title)
        event.save(update_fields=["slug"])


class Migration(migrations.Migration):
    dependencies = [("events", "0003_event_is_online")]
    operations = [migrations.RunPython(fill_slugs, migrations.RunPython.noop)]
```

মূল ধারণাটি, রান করার মতো করে: operation গুলো আবার চালানো এবং একটি "applied" লগ রাখা।

```python
MIGRATIONS = [
    ("0001_initial", [("create", "events_event", ["id", "title", "slug"])]),
    ("0002_registration", [("create", "events_registration", ["id", "event_id", "user_id"])]),
    ("0003_event_is_online", [("add", "events_event", "is_online")]),
]

def migrate(schema, applied):
    for name, operations in MIGRATIONS:
        if name in applied:
            continue
        for op in operations:
            if op[0] == "create":
                schema[op[1]] = list(op[2])
            elif op[0] == "add":
                schema[op[1]].append(op[2])
        applied.append(name)          # like a row in django_migrations
        print(f"Applying events.{name}... OK")

schema, applied = {}, ["0001_initial"]
schema["events_event"] = ["id", "title", "slug"]   # this database already ran 0001
migrate(schema, applied)
migrate(schema, applied)                           # second run: nothing to do
print(schema)
```

## ধাপে ধাপে বিশ্লেষণ

1. `makemigrations` একটি নতুন মডেল লক্ষ্য করে `CreateModel` লিখেছে। এটি `0001_initial`-এর উপর (কারণ ForeignKey টি
   `Event`-কে নির্দেশ করে) এবং user মডেলের উপর dependency যোগ করেছে।
2. `migrate` `django_migrations` টেবিলে দেখেছে 0002 নেই, তাই তার SQL চালিয়ে সেটি লিখে রেখেছে। আবার `migrate`
   চালালে কিছুই হয় না - রান করার মতো উদাহরণটির দ্বিতীয় কলের মতোই।
3. data migration `apps.get_model()` ব্যবহার করে, যাতে সে মডেলটিকে *ইতিহাসের ওই মুহূর্তে যেমন ছিল* তেমনই দেখে,
   বর্তমান ক্লাসটিকে নয় - কারণ বর্তমান ক্লাসে এমন ফিল্ড থাকতে পারে যা তখনো তৈরিই হয়নি।
4. `RunPython(forward, migrations.RunPython.noop)` migration টিকে reversible করে:
   `python manage.py migrate events 0003` চালালে 0003-এ ফিরে যাওয়া (rollback) যায়।
5. সারি আছে এমন টেবিলে non-null ফিল্ড যোগ করলে: `makemigrations` একটি এককালীন default চায়, নয়তো আপনি ফিল্ডে
   `default=...` দিয়ে দেন। তা না হলে ডেটাবেস বিদ্যমান সারিগুলো পূরণ করতে পারত না।

## আরেকটি উদাহরণ

প্রথম রান করার মতো উদাহরণটি শুধু সামনের দিকে এগিয়েছে। আসল প্রজেক্টে **পেছনেও** যেতে হয়: যে পরিবর্তনটি ভুল প্রমাণিত
হয়েছে তা ফিরিয়ে নিতে আপনি `python manage.py migrate events 0001` চালান। এই নকশাটি দেখায় একটি target দিলে
`migrate` কী করে: প্রতিটি operation তার উল্টোটা জানে, এবং migration গুলো ফিরিয়ে নেওয়া হয় সবচেয়ে নতুনটি থেকে শুরু করে।

```python
MIGRATIONS = [
    ("0001_initial", ("create", "events_event", ["id", "title"])),
    ("0002_event_capacity", ("add", "events_event", "capacity")),
    ("0003_event_is_online", ("add", "events_event", "is_online")),
]

def forward(schema, op):
    kind, table, arg = op
    if kind == "create":
        schema[table] = list(arg)
    else:
        schema[table].append(arg)

def backward(schema, op):                        # the exact opposite of forward
    kind, table, arg = op
    if kind == "create":
        del schema[table]
    else:
        schema[table].remove(arg)

def migrate(schema, applied, target):
    names = [name for name, _ in MIGRATIONS]
    wanted = names[: names.index(target) + 1]    # everything up to and including the target
    for name, op in MIGRATIONS:                  # forwards: oldest first
        if name in wanted and name not in applied:
            forward(schema, op)
            applied.append(name)
            print(f"Applying events.{name}... OK")
    for name, op in reversed(MIGRATIONS):        # backwards: newest first
        if name not in wanted and name in applied:
            backward(schema, op)
            applied.remove(name)
            print(f"Unapplying events.{name}... OK")

schema, applied = {}, []
migrate(schema, applied, "0003_event_is_online")
migrate(schema, applied, "0001_initial")
print(schema, applied)
migrate(schema, applied, "0002_event_capacity")
print(schema)
```

এখানে নতুন যা আছে:

* `migrate` একটি **target** নেয়। target হলো সেই শেষ migration যেটি apply অবস্থায় থেকে যাবে - `migrate events 0001`
  মানে "0001-এর ঠিক পরের অবস্থায় যাও", "0001 ফিরিয়ে নাও" নয়।
* প্রতিটি operation-এর একটি উল্টো কাজ আছে: `AddField` ফিরিয়ে নেওয়া হয় কলামটি সরিয়ে, `CreateModel` ফিরিয়ে নেওয়া হয়
  টেবিলটি drop করে। schema operation-এর ক্ষেত্রে Django এই উল্টো কাজগুলো নিজেই জানে; কিন্তু `RunPython`-এর জন্য
  উল্টো ফাংশনটি আপনাকেই দিতে হয়, আর সে কারণেই উপরের data migration টি `migrations.RunPython.noop` পাঠায়।
* rollback করার সময় তালিকাটি `reversed(...)` দিয়ে পার হওয়া হয়: 0002-এর আগে 0003 ফিরিয়ে নেওয়া হয়, কারণ পরের একটি
  migration আগের কোনোটির উপর নির্ভর করতে পারে। দ্বিতীয় কলটি প্রিন্ট করে
  `Unapplying events.0003_event_is_online... OK` এবং তারপর `Unapplying events.0002_event_capacity... OK`।
* একটি কলাম rollback করলে **তার ডেটা মুছে যায়**। দ্বিতীয় কলের পর আউটপুট হয়
  `{'events_event': ['id', 'title']} ['0001_initial']`; আবার সামনের দিকে migrate করলে কলামটি ফিরে আসে, কিন্তু তাতে
  যে মানগুলো ছিল সেগুলো আর ফেরে না।
* পুরো আউটপুট হলো তিনটি `Applying` লাইন, দুটি `Unapplying` লাইন, ওই অবস্থার লাইনটি, তারপর
  `Applying events.0002_event_capacity... OK` এবং `{'events_event': ['id', 'title', 'capacity']}`।

## সাধারণ ভুলগুলো

* **`OperationalError: no such table` / `no such column`।** কোনো migration তৈরিই করা হয়নি বা apply করা হয়নি।
  `showmigrations` দিয়ে দেখে নিন, তারপর `makemigrations` এবং/অথবা `migrate` চালান।
* **migration ফাইল commit করতে ভুলে যাওয়া।** আপনার সহকর্মীর ডেটাবেসে পরিবর্তনটি কখনোই পৌঁছায় না।
* **অন্য কোথাও আগেই apply হয়ে গেছে এমন migration এডিট করা।** বরং একটি নতুন migration লিখুন।
* **branch merge করার পর conflicting migration** (দুটি leaf node)। পরিবর্তনগুলো পরস্পর থেকে স্বাধীন হলে
  `makemigrations --merge` ব্যবহার করুন।
* **data migration-এ সরাসরি মডেল import করা।** `apps.get_model()` ব্যবহার করুন।
* **সব "ঠিক করতে" migration আর ডেটাবেস মুছে ফেলা।** খেলনা প্রজেক্টের প্রথম দিনে চলতে পারে, কিন্তু আসল ডেটা
  একবার এসে গেলে আর কখনোই নয়।
* **শর্টকাট হিসেবে `migrate --fake`।** এটি migration না চালিয়েই সেগুলোকে apply হয়েছে বলে চিহ্নিত করে; schema আগে থেকেই
  মিলে গেলে তবেই ব্যবহার করুন, যেমন বিদ্যমান একটি ডেটাবেসকে প্রজেক্টে নিয়ে আসার সময়।

## নিজে চেষ্টা করুন

রান করার মতো দুটি নকশার উপর তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে
মিলিয়ে দেখুন।

1. **একদম নতুন ডেটাবেস।** "কোড উদাহরণ" অংশের রান করার মতো উদাহরণটিতে `schema, applied = {}, []` দিয়ে শুরু করুন
   এবং যে লাইনটি হাতে করে `events_event` তৈরি করে সেটি মুছে দিন। *প্রত্যাশিত:* প্রথম কলে তিনটি `Applying` লাইন,
   দ্বিতীয় কলে কিছুই না, এবং দুটি টেবিলসহ একটি schema: `events_event`-এ আছে
   `['id', 'title', 'slug', 'is_online']`।
2. **নিজের `showmigrations`।** উপরের উদাহরণটির জন্য `showmigrations(applied)` লিখুন, যা প্রতিটি migration-এর জন্য
   `[X]` বা `[ ]` সহ একটি করে লাইন প্রিন্ট করে। খালি ডেটাবেসে `migrate(schema, applied, "0002_event_capacity")`
   চালানোর পর এটি কল করুন। *প্রত্যাশিত:* `[X] 0001_initial`, `[X] 0002_event_capacity`,
   `[ ] 0003_event_is_online`।
3. **reversible rename।** `"rename"` নামে একটি operation যোগ করুন, যার আর্গুমেন্ট `("title", "name")`-এর মতো একটি
   জোড়া; `forward` ও `backward`-কে এটি সামলাতে শেখান (কলামটি যেন একই অবস্থানে থাকে), এবং `0004_rename_title`
   যোগ করুন। 0004 পর্যন্ত migrate করে কলামগুলো প্রিন্ট করুন, 0003-এ ফিরে গিয়ে আবার প্রিন্ট করুন। *প্রত্যাশিত:*
   `['id', 'name', 'capacity', 'is_online']` এবং তারপর `['id', 'title', 'capacity', 'is_online']`।

ফলাফল না মিললে প্রতিটি কলের পর `applied` প্রিন্ট করুন - ডেটাবেস কোন কোন migration চালিয়েছে বলে মনে করছে তা চোখে
দেখতে পেলেই migration নিয়ে বেশিরভাগ বিভ্রান্তি কেটে যায়।

## ছোট অ্যাসাইনমেন্ট

`Event`-এ `is_online = models.BooleanField(default=False)` যোগ করুন, `makemigrations` চালান, ফাইলটি পড়ুন, তারপর
`sqlmigrate` ও `migrate` চালান। `python manage.py migrate events 0002` দিয়ে rollback করুন এবং আবার সামনে এগিয়ে
যান। এরপর একটি data migration লিখুন যা যেসব event-এর venue-র নামে "Zoom" আছে তাদের `is_online=True` করে দেয়।
রান করার মতো উদাহরণটিতে `0004_event_capacity` নামে একটি migration এবং `"remove"` নামে একটি operation টাইপ যোগ
করুন।

## সারসংক্ষেপ

* migration হলো আপনার schema-র version control: Git-এ রাখা, ক্রমানুসারী, dependency দিয়ে যুক্ত operation ফাইল।
* `makemigrations` মডেলের পরিবর্তন থেকে ফাইল লেখে; `migrate` সেগুলো apply করে এবং `django_migrations`-এ লিখে রাখে।
* `showmigrations` ও `sqlmigrate` দিয়ে কিছু করার আগে দেখে নেওয়া যায়।
* data migration ব্যবহার করে `RunPython` এবং `apps.get_model()`।
* "no such table" মানে তৈরি বা apply হয়নি; "conflicting migrations" মানে দুটি leaf - সেগুলো merge করুন।
* এরপর: **form** দিয়ে ব্যবহারকারীর ইনপুট সংগ্রহ ও যাচাই করা।
