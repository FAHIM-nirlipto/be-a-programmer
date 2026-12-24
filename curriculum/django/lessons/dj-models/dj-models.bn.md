---
title: "Model ও Field"
objectives:
  - typed field-সহ Django model ক্লাস দিয়ে একটি ডেটাবেস টেবিল বর্ণনা করা।
  - CharField, TextField, SlugField, IntegerField, BooleanField, DateTimeField ও ForeignKey-এর মধ্যে সঠিকটি বেছে নেওয়া।
  - null, blank, default, unique, choices ও on_delete ভেবেচিন্তে ব্যবহার করা।
  - model-এ Meta option, constraint এবং একটি __str__ মেথড যোগ করা।
quiz:
  - question: কয়েক অনুচ্ছেদ লম্বা হতে পারে এমন ইভেন্ট বিবরণের জন্য কোন field type মানায়?
    options: ["CharField(max_length=200)", "TextField()", "SlugField()", "BinaryField()"]
    explanation: TextField-এর দৈর্ঘ্যের সীমা নেই এবং form-এ textarea হিসেবে দেখায়। CharField-এ সাধারণত max_length দিতে হয় এবং এটি ছোট লেখার জন্য।
  - question: blank=True আর null=True-এর পার্থক্য কী?
    options:
      - "দুটো একই জিনিস"
      - "blank validation-কে প্রভাবিত করে (form ফাঁকা রাখতে দিতে পারে); null ডেটাবেস column-এ NULL রাখতে দেয়"
      - "blank ডেটাবেসে NULL রাখতে দেয়; null ফাঁকা form গ্রহণ করে"
      - "প্রতিটি CharField-এ null=True দিতেই হয়"
    explanation: blank হলো validation-এর ব্যাপার, null হলো storage-এর। text field-এর বেলায় Django NULL-এর চেয়ে ফাঁকা স্ট্রিংসহ blank=True পছন্দ করে।
  - question: Django টেবিলের নাম দেয় <app_label>_<lowercase-এ model-এর নাম>। এটি কী প্রিন্ট করে?
    explanation: এটাই ডিফল্ট db_table; class Meta-তে db_table = "..." দিয়ে বদলানো যায়, তবে খুব কমই দরকার হয়।
  - question: Event.venue হলো ForeignKey(Venue, on_delete=models.PROTECT)। যে venue-তে এখনো ইভেন্ট আছে সেটি মুছতে গেলে কী হয়?
    options:
      - "ইভেন্টগুলোও মুছে যায়"
      - "ইভেন্টগুলোর venue NULL হয়ে যায়"
      - "ProtectedError ওঠে এবং কিছুই মোছে না"
      - "venue মুছে যায়, আর ইভেন্টে ভাঙা id থেকে যায়"
    explanation: রেফারেন্স করা row থাকা পর্যন্ত PROTECT delete আটকে রাখে। CASCADE ইভেন্টগুলো মুছে দিত; SET_NULL-এর জন্য null=True লাগত।
  - question: এটি কী প্রিন্ট করে?
    explanation: Django field-এর default=50 এর মতোই, caller কোনো মান না দিলে dataclass-এর default সেটি পূরণ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: choices লিস্ট জমা হওয়া মানের সাথে পড়ার উপযোগী একটি label জোড়া দেয়। লিস্টে নেই এমন মান, যেমন এখানে social, model validation-এ ব্যর্থ হয়; get_FOO_display() জমা থাকা মানের label ফেরত দেয়।
  - question: আপনি choices-এ নেই এমন category দিয়ে Event.objects.create(...) কল করলেন। কী হবে?
    options:
      - "ডেটাবেস সবসময় row-টি বাতিল করে"
      - "এটি save হয়ে যায়, কারণ choices যাচাই করে full_clean() ও form, save() নয়"
      - "Django নীরবে ডিফল্ট মান দিয়ে বদলে দেয়"
      - "সার্ভার বন্ধ হয়ে যায়"
    explanation: save() ও create() model validation চালায় না। full_clean() কল করুন, form ব্যবহার করুন, অথবা ডেটাবেসকেই ভুল মান ফিরিয়ে দিতে হলে একটি CheckConstraint যোগ করুন।
exercise:
  prompt: >
    `create_table_sql()` একটি সরল model বর্ণনাকে SQL-এ পরিণত করে, অনেকটা `python manage.py sqlmigrate` যেমন দেখায়।
    এটি এখন `unique` ও `null` option উপেক্ষা করে। এমন করুন যাতে unique field-এ ` UNIQUE` এবং যে field null রাখতে দেয় না
    তাতে ` NOT NULL` যোগ হয়, সেই ক্রমে (আগে NOT NULL), যেন প্রিন্ট হওয়া SQL হুবহু মেলে।
  hint: sql-এ লেখা জোড়ার জন্য দুটি if statement। কেবল spec.get("null") truthy হলেই field NULL রাখতে দেয়।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events-কে venue, ইভেন্ট আর কে কিসে রেজিস্টার করেছে তা মনে রাখতে হয় - এবং সার্ভার restart করার পরেও। তার মানে একটি
ডেটাবেস। Django **model** হলো একটি পাইথন ক্লাস, যা আপনার জমা রাখা এক ধরনের জিনিসকে বর্ণনা করে। এই একটিমাত্র বর্ণনা থেকে Django
টেবিল তৈরি করে (migration-এর মাধ্যমে), form-এর ইনপুট validate করে, admin পেজ বানায় এবং আপনার চালানো প্রতিটি SQL query তৈরি করে।
model ঠিক হলে বাকি app তার পিছু পিছু আসে; ভুল হলে মাসের পর মাস ডেটা ঠিক করার কাজ করতে হয়।

## সহজ ব্যাখ্যা

* **model** হলো `django.db.models.Model` থেকে inherit করা একটি ক্লাস। একটি model = একটি টেবিল।
* প্রতিটি **field** (class attribute) = একটি column। field-এর ক্লাস ঠিক করে column-এর type ও validation:
  `CharField` (ছোট লেখা, সাধারণত `max_length` লাগে), `TextField` (লম্বা লেখা), `SlugField` (URL-বান্ধব লেখা),
  `PositiveIntegerField`, `BooleanField`, `DateTimeField`, `DecimalField` (টাকা-পয়সা), `EmailField`...
* প্রতিটি **object** (instance) = একটি row।
* Django নিজে থেকেই একটি `id` primary key যোগ করে। তার type আসে settings-এর `DEFAULT_AUTO_FIELD` থেকে; নতুন project ব্যবহার
  করে `BigAutoField`।

গুরুত্বপূর্ণ field option:

| Option | অর্থ |
|---|---|
| `default=50` | কোনো মান না দিলে যেটি ব্যবহৃত হয় |
| `blank=True` | form ও `full_clean()` ফাঁকা মান গ্রহণ করে |
| `null=True` | ডেটাবেস column `NULL` গ্রহণ করে (text field-এ এড়িয়ে চলুন) |
| `unique=True` | ডেটাবেস ডুপ্লিকেট ফিরিয়ে দেয় |
| `choices=[...]` | মান একটি লিস্টে সীমাবদ্ধ; form দেখায় select box |
| `auto_now_add=True` | row তৈরির সময় একবার "এখন" বসিয়ে দেয় |

**ForeignKey** একটি row-কে আরেকটির সাথে যুক্ত করে ("প্রতিটি ইভেন্ট হয় একটি venue-তে")। এতে `on_delete` বাধ্যতামূলক, যা বলে দেয়
venue মুছলে ইভেন্টের কী হবে: `CASCADE` (সেটিও মোছো), `PROTECT` (অস্বীকার করো), `SET_NULL` (`null=True` লাগে), এবং আরও কয়েকটি।

## বাস্তব জীবনের উপমা

model হলো ক্যাম্পাস অফিসের রেজিস্ট্রেশন কার্ডের ছাপানো নমুনা: তাতে লেবেল দেওয়া ঘর আছে ("Title - সর্বোচ্চ 200 অক্ষর",
"Starts at - তারিখ ও সময়", "Venue - আমাদের কক্ষগুলোর একটি হতে হবে")। সেই কার্ডগুলো রাখার ফাইল ক্যাবিনেটের ড্রয়ারটি হলো টেবিল।
পূরণ করা প্রতিটি কার্ড একটি row। "ইভেন্টের কার্ডে অবশ্যই বিদ্যমান কক্ষের নাম থাকতে হবে, আর কোনো ইভেন্ট কক্ষটির দিকে তাকিয়ে
থাকলে সেই কক্ষের কার্ড ফেলে দেওয়া যাবে না" - এই নিয়মটিই `PROTECT`-সহ একটি foreign key।

## কোড উদাহরণ

```python norun
# events/models.py
from django.conf import settings
from django.db import models
from django.urls import reverse


class Venue(models.Model):
    name = models.CharField(max_length=120)
    building = models.CharField(max_length=120, blank=True)
    capacity = models.PositiveIntegerField()

    def __str__(self):
        return self.name


class Event(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    venue = models.ForeignKey(Venue, on_delete=models.PROTECT, related_name="events")
    starts_at = models.DateTimeField()
    capacity = models.PositiveIntegerField(default=50)
    is_published = models.BooleanField(default=False)
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="organized_events"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["starts_at"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("events:detail", kwargs={"slug": self.slug})


class Registration(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="registrations")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="registrations"
    )
    registered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["event", "user"], name="unique_registration"),
        ]

    def __str__(self):
        return f"{self.user} -> {self.event}"
```

```bash
python manage.py makemigrations events      # write events/migrations/0001_initial.py
python manage.py sqlmigrate events 0001     # show the SQL it will run (nothing is executed)
python manage.py migrate                    # create the tables
```

`sqlmigrate`-এর পেছনের ভাবনাটি, standard library-র SQLite দিয়ে রান-যোগ্য রূপে:

```python
import sqlite3

ddl = """
CREATE TABLE events_venue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(120) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity >= 0)
);
CREATE TABLE events_event (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(50) NOT NULL UNIQUE,
    capacity INTEGER NOT NULL DEFAULT 50,
    venue_id INTEGER NOT NULL REFERENCES events_venue(id)
);
"""
db = sqlite3.connect(":memory:")
db.executescript(ddl)
db.execute("INSERT INTO events_venue (name, capacity) VALUES ('Main Hall', 300)")
db.execute("INSERT INTO events_event (title, slug, venue_id) VALUES ('AI Meetup', 'ai-meetup', 1)")
print(db.execute("SELECT title, capacity, venue_id FROM events_event").fetchall())
try:
    db.execute("INSERT INTO events_event (title, slug, venue_id) VALUES ('Copy', 'ai-meetup', 1)")
except sqlite3.IntegrityError as exc:
    print("IntegrityError:", exc)
```

## ধাপে ধাপে বিশ্লেষণ

1. `Venue`-র কোনো সম্পর্ক নেই; `__str__` থাকায় shell ও admin-এ সেটি "Venue object (1)"-এর বদলে "Main Hall" দেখায়।
2. `Event.slug` হলো `unique=True`, তাই ডেটাবেস নিজেই দ্বিতীয় `ai-meetup` ফিরিয়ে দেয় - রান-যোগ্য উদাহরণটি আপনি যে
   `IntegrityError` পেতেন তা দেখায়।
3. `Event.venue` হয়ে যায় `venue_id` নামের একটি column। `related_name="events"` থাকায় অন্য দিক থেকে `venue.events.all()` লেখা
   যায় (পরের লেসনগুলোতে)।
4. `organizer` সরাসরি `User` import না করে `settings.AUTH_USER_MODEL`-কে নির্দেশ করে, তাই পরে project custom user model বসালেও
   কোড কাজ করতে থাকে।
5. `class Meta` টেবিল-স্তরের option রাখে: ডিফল্ট `ordering` এবং একটি `UniqueConstraint`, যা একজন ব্যবহারকারীকে একই ইভেন্টে দুবার
   রেজিস্টার করতে দেয় না - এটি কার্যকর করে ডেটাবেস, শুধু পাইথন নয়।
6. `get_absolute_url()` প্রতিটি ইভেন্টকে একটি canonical URL দেয়; template এবং admin-এর "View on site" এটি ব্যবহার করে।
7. `makemigrations` ও `migrate` না চালানো পর্যন্ত ডেটাবেসে কিছুই পৌঁছায় না।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি একটি unique column দেখিয়েছে। রেজিস্ট্রেশনের দরকার আরও বেশি: দুটি column যা **একসাথে** unique হবে, অনুমোদিত
মানের একটি লিস্ট, আর ইভেন্ট মুছলে রেজিস্ট্রেশনগুলোর কী হবে সেই সিদ্ধান্ত। একটি ডেটাবেস এই নিয়মগুলো এভাবে কার্যকর করে।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE event (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE registration (
    id INTEGER PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES event(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'waiting')),
    UNIQUE (event_id, username)
);
""")
db.execute("INSERT INTO event VALUES (1, 'AI Meetup'), (2, 'Robot Race')")

def register(event_id, username, status="confirmed"):
    try:
        db.execute("INSERT INTO registration (event_id, username, status) VALUES (?, ?, ?)",
                   (event_id, username, status))
        return "saved"
    except sqlite3.IntegrityError as exc:
        return str(exc).split(" constraint")[0] + " refused"

print(register(1, "rina"))
print(register(2, "rina"))
print(register(1, "rina"))
print(register(1, "sami", "maybe"))
print(register(9, "sami"))
db.execute("DELETE FROM event WHERE id = 1")
print(db.execute("SELECT event_id, username FROM registration").fetchall())
```

এখানে নতুন যা আছে:

* `UniqueConstraint(fields=["event", "user"])` যা তৈরি করে তা-ই হলো `UNIQUE (event_id, username)`। Rina দুটি আলাদা ইভেন্টে
  রেজিস্টার করতে পারে (`saved`, `saved`), কিন্তু একটিতে দুবার নয় (`UNIQUE refused`)।
* `CHECK` লিস্টের বাইরের মান ফিরিয়ে দিয়ে প্রিন্ট করে `CHECK refused`; আর foreign key অস্তিত্বহীন ইভেন্ট ফিরিয়ে দিয়ে প্রিন্ট করে
  `FOREIGN KEY refused`।
* ইভেন্ট 1 মুছলে তার রেজিস্ট্রেশনগুলোও মুছে যায়, তাই শেষ লাইনটি `[(2, 'rina')]`।
* আসল Django-র সাথে একটি পার্থক্য: `on_delete` সাধারণত টেবিলের `ON DELETE` clause নয়, Django নিজে পাইথনে কার্যকর করে, তবে আপনি
  যে ফল দেখেন তা একই।

## সাধারণ ভুলগুলো

* **`CharField`-এ `max_length` বাদ দেওয়া।** MySQL, MariaDB ও Oracle একটি system check error (`fields.E120`) দিয়ে তা ফিরিয়ে দেয়,
  অথচ PostgreSQL এবং Django 5.2 থেকে SQLite সীমাহীন column মেনে নেয় - তাই ডেটাবেস না বদলানো পর্যন্ত ভুলটি লুকিয়ে থাকতে পারে।
  ছোট লেখার একটি সীমা দিন।
* **text field-এ `null=True`।** তখন "মান নেই" হতে পারে `NULL` *অথবা* `""`। শুধু `blank=True` ব্যবহার করুন।
* **টাকার জন্য `FloatField` ব্যবহার।** ব্যবহার করুন `DecimalField(max_digits=..., decimal_places=2)`।
* **না ভেবে `CASCADE` বেছে নেওয়া।** একটি venue মুছলে পুরো সেমিস্টারের ইভেন্ট নীরবে মুছে যাওয়া উচিত নয়; এজন্যই Campus Events
  সেখানে `PROTECT` ব্যবহার করে।
* **model বদলে `makemigrations` না চালানো।** কোড আর ডেটাবেস আলাদা পথে চলে যায় এবং আপনি "no such column" error পান।
* **model-এ `settings.AUTH_USER_MODEL`-এর বদলে `django.contrib.auth.models.User` import করা।**

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **row গুনুন।** কোড উদাহরণে দুটি insert চেষ্টার পর `events_event`-এ কয়টি row আছে প্রিন্ট করুন। *প্রত্যাশিত:* `1`।
2. **টেবিলের নাম।** কুইজের `table_name` ফাংশনের ভাবনা দিয়ে app `events` ও model `Venue`-র ডিফল্ট টেবিল-নাম প্রিন্ট করুন।
   *প্রত্যাশিত:* `events_venue`।
3. **save-এর আগে validate।** `validate(event)` লিখুন, যা একটি dictionary-র জন্য error message-এর লিস্ট রিটার্ন করে: title ফাঁকা
   হলে `title required` এবং capacity 1-এর কম হলে `capacity must be positive`। `{"title": "", "capacity": 0}`-এর জন্য প্রিন্ট
   করুন। *প্রত্যাশিত:* `['title required', 'capacity must be positive']`।

কোনো `IntegrityError` আপনাকে চমকে দিলে তার message শেষ পর্যন্ত পড়ুন - SQLite constraint-এর ধরন এবং সাধারণত জড়িত column-গুলোর নাম
জানিয়ে দেয়।

## ছোট অ্যাসাইনমেন্ট

`Event`-এ `choices` (`talk`, `workshop`, `social`) ও ডিফল্ট `talk` সহ একটি `category` field এবং একটি ঐচ্ছিক `ticket_price`
`DecimalField` যোগ করুন। `makemigrations` ও `sqlmigrate` চালিয়ে SQL-টি পড়ুন। রান-যোগ্য উদাহরণে `events_event.capacity`-তে একটি
`CHECK` যোগ করুন এবং প্রমাণ করুন যে `-5` insert করলে `IntegrityError` আসে।

## সারসংক্ষেপ

* একটি model ক্লাস = একটি টেবিল; field = column; instance = row; `id` যোগ করে Django।
* field type ও option (`max_length`, `blank`, `null`, `default`, `unique`, `choices`) storage ও validation দুটোই বর্ণনা করে।
* `ForeignKey`-তে `on_delete` লাগে; `CASCADE`, `PROTECT` বা `SET_NULL` ভেবেচিন্তে বাছুন।
* ordering ও constraint-এর জন্য `Meta`, পড়ার উপযোগী অবজেক্টের জন্য `__str__`, ব্যবহারকারীর জন্য `AUTH_USER_MODEL`।
* এরপর এই row-গুলো **ORM** দিয়ে পড়বেন ও লিখবেন।
