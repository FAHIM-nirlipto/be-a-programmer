---
title: "ORM Relation: ForeignKey, Reverse Lookup ও N+1"
objectives:
  - একটি ForeignKey সামনের দিকে (event.venue) ও পেছনের দিকে (venue.events.all()) অনুসরণ করা।
  - double underscore দিয়ে relation পেরিয়ে filter করা, যেমন venue__name বা registrations__user।
  - view ও template-এ N+1 query সমস্যা চেনা।
  - ForeignKey-র জন্য select_related এবং reverse ও many-to-many relation-এর জন্য prefetch_related দিয়ে তা ঠিক করা।
quiz:
  - question: Event-এ আছে venue = ForeignKey(Venue, related_name="events")। hall নামের একটি venue অবজেক্টের সব ইভেন্ট কীভাবে পাবেন?
    options: ["hall.event_set.all()", "hall.events.all()", "Event.objects.get(venue=hall)", "hall.venue.events"]
    explanation: related_name="events" reverse manager-এর নাম দেয়। related_name না থাকলে সেটি হতো hall.event_set।
  - question: কোন query "A" নামের ভবনে হওয়া ইভেন্টগুলো রিটার্ন করে?
    options:
      - "Event.objects.filter(venue.building=\"A\")"
      - "Event.objects.filter(venue__building=\"A\")"
      - "Event.objects.filter(building=\"A\")"
      - "Venue.objects.filter(events=\"A\")"
    explanation: double underscore relation অনুসরণ করে; JOIN-টি Django আপনার হয়ে যোগ করে।
  - question: অনুপস্থিত related object-এর প্রতিটি lookup-এ একটি করে query খরচ হয়। এটি কী প্রিন্ট করে?
    explanation: লিস্টের জন্য 1টি query + related object-গুলোর জন্য N টি = N+1।
  - question: কোন relation-এ কোন হাতিয়ারটি মানায়?
    options:
      - "reverse relation-এ select_related, ForeignKey-তে prefetch_related"
      - "ForeignKey/OneToOne-এ select_related (SQL JOIN), reverse FK ও ManyToMany-তে prefetch_related (IN সহ দ্বিতীয় একটি query)"
      - "দুটো হুবহু একই কাজ করে"
      - "SQLite-এ শুধু prefetch_related কাজ করে"
    explanation: select_related একই SELECT-এ join করে; prefetch_related প্রতি relation-এ একটি বাড়তি query চালায় এবং পাইথনে ফলাফল জোড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: একটিমাত্র IN query-র পর prefetch_related পাইথনে ঠিক এই grouping ধাপটিই করে।
  - question: '"many" দিকের relation-এ JOIN করলে row পুনরাবৃত্ত হয়। এটি কী প্রিন্ট করে?'
    explanation: ইভেন্ট 1 দুবার মেলে, কারণ তার দুটি রেজিস্ট্রেশন শর্ত পূরণ করে। ORM-এ .distinct() পুনরাবৃত্ত ইভেন্টটি বাদ দেয়।
  - question: একটি list পেজ শুধু ইভেন্টের title ও venue id প্রিন্ট করে। কোন কথাটি সঠিক?
    options:
      - "select_related(\"venue\") লাগবেই"
      - "event.venue_id ইভেন্টের row-তেই আছে, তাই বাড়তি query বা JOIN লাগে না"
      - "prefetch_related(\"venue_id\") লাগবেই"
      - "event.venue_id পড়তে ইভেন্ট প্রতি একটি query খরচ হয়"
    explanation: foreign key column-টি ইভেন্ট টেবিলেরই অংশ। event.venue.name এর মতো related object-এর কোনো field পড়লেই কেবল venue row লাগে।
exercise:
  prompt: >
    নিচের report প্রতিটি ইভেন্টের জন্য আলাদা করে registration লোড করে - একটি N+1 প্যাটার্ন - এবং `queries: 4` প্রিন্ট করে।
    `report()` নতুন করে লিখুন যাতে সেটি `event_id__in` filter দিয়ে (prefetch_related-এর মতো) **একটি** বাড়তি query-তে সব
    registration লোড করে, পাইথনে group করে, এবং একই লাইনগুলোর পর `queries: 2` প্রিন্ট করে।
  hint: আগে id-গুলো জড়ো করুন, query(REGISTRATIONS, event_id__in=ids) একবার কল করুন, setdefault দিয়ে event_id -> list আকারের একটি dict বানান, তারপর লুপে dict.get(id, []) ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তবের ডেটা পরস্পর যুক্ত: একটি ইভেন্ট হয় কোনো venue-তে, চালান একজন organizer, আর তার থাকে অনেক registration। ORM সাধারণ
attribute access দিয়েই আপনাকে এই সংযোগগুলো ধরে হাঁটতে দেয় - যা চমৎকার, আবার Django-র সবচেয়ে সাধারণ performance বাগের উৎসও।
development-এ যে পেজ 3টি query চালায়, production-এ সেটি 300টি চালাতে পারে, কারণ লুপের প্রতিটি `event.venue` চুপচাপ আবার
ডেটাবেসকে জিজ্ঞেস করে। recruiter ও senior reviewer-রা ঠিক এই **N+1 সমস্যা**-ই খোঁজেন, তাই এখনই একে চিনতে শিখুন।

## সহজ ব্যাখ্যা

**সামনের দিকে।** `Event.venue` একটি ForeignKey। `event.venue` রিটার্ন করে `Venue` অবজেক্টটি; Django প্রথমবার access করার সময়
সেটি লোড করে (একটি query) এবং সেই ইভেন্টে cache করে রাখে। `event.venue_id` হলো কাঁচা id, যাতে কোনো খরচ নেই।

**পেছনের দিকে।** প্রতিটি ForeignKey অন্য model-এ একটি **reverse manager**-ও তৈরি করে। Campus Events `related_name="events"`
ব্যবহার করে বলে venue-র আছে `venue.events.all()`; event-এর `event.registrations.all()` আর user-এর `user.registrations.all()`।
`related_name` ছাড়া নামগুলো হতো `event_set` ও `registration_set`।

**query-তে relation পেরিয়ে।** `filter()`-এর ভেতরে double underscore relation ধরে হাঁটে:

```python norun
Event.objects.filter(venue__name="Main Hall")                 # JOIN events_venue
Event.objects.filter(registrations__user__username="rina")     # events Rina registered for
Venue.objects.filter(events__is_published=True).distinct()     # venues with a published event
```

**N+1।** একটি query N টি ইভেন্ট আনে; তারপর লুপ প্রতিটি ইভেন্টের related object-এর জন্য আরও একটি করে query চালায়: মোট N+1।
সমাধানগুলো:

* `select_related("venue", "organizer")` - ForeignKey ও OneToOne-এর জন্য: একটি SQL **JOIN**, সবকিছু এক query-তে।
* `prefetch_related("registrations")` - reverse ForeignKey ও ManyToMany-র জন্য: `WHERE event_id IN (...)` সহ **একটি বাড়তি
  query**, তারপর Django পাইথনে row-গুলো ইভেন্টের সাথে মেলায়।

## বাস্তব জীবনের উপমা

আপনি একজন শিক্ষক, 30টি পরীক্ষার খাতা ফেরত দিচ্ছেন এবং প্রত্যেক ছাত্রের সিট নম্বর দরকার। N+1 হলো 30 বার অফিসে হেঁটে যাওয়া,
প্রতিবার একজন ছাত্রের খোঁজ চেয়ে। `select_related` হলো এমন একটি ক্লাস তালিকা পাওয়া, যাতে প্রতিটি নামের পাশে সিট নম্বর আগেই
ছাপানো। `prefetch_related` হলো 30টি নাম একটি স্লিপে লিখে অফিসে একবার যাওয়া, তারপর একগাদা কার্ড নিয়ে ফিরে সেগুলো সঠিক ডেস্কে
সাজিয়ে দেওয়া।

## কোড উদাহরণ

Campus Events-এর list view, আগে ও পরে:

```python norun
# events/views.py
from django.db.models import Count
from django.shortcuts import render

from .models import Event


def event_list(request):
    # Before: 1 query + 1 per event for venue + 1 per event for organizer
    # events = Event.objects.filter(is_published=True)

    events = (
        Event.objects.filter(is_published=True)
        .select_related("venue", "organizer")          # JOIN: venue and organizer in the same row
        .prefetch_related("registrations__user")       # 2 extra queries in total, not per event
        .annotate(num_registrations=Count("registrations"))
        .order_by("starts_at")
    )
    return render(request, "events/event_list.html", {"events": events})
```

shell-এ `from django.db import connection` ও `len(connection.queries)` দিয়ে (`DEBUG = True` থাকলে), অথবা Django Debug Toolbar
দিয়ে query-গুলো দেখতে পারেন। একই পরীক্ষা এখানে standard library-র SQLite দিয়ে, প্রতিটি statement গুনে:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE venue (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE event (id INTEGER PRIMARY KEY, title TEXT, venue_id INTEGER REFERENCES venue(id));
INSERT INTO venue VALUES (1, 'Main Hall'), (2, 'Lab 2');
INSERT INTO event VALUES (1, 'AI Meetup', 1), (2, 'Robot Race', 2), (3, 'Startup Fair', 1), (4, 'Chess Night', 2);
""")
count = 0
def run(sql, params=()):
    global count
    count += 1
    return db.execute(sql, params).fetchall()

# N+1: the default, lazy way
count = 0
for event_id, title, venue_id in run("SELECT id, title, venue_id FROM event"):
    venue = run("SELECT name FROM venue WHERE id = ?", (venue_id,))[0][0]
print("lazy loading:", count, "queries")

# select_related: one JOIN
count = 0
rows = run("SELECT event.title, venue.name FROM event JOIN venue ON venue.id = event.venue_id")
print("select_related:", count, "query", rows[0])

# prefetch_related style: one query for events, one IN query for venues
count = 0
events = run("SELECT id, title, venue_id FROM event")
ids = sorted({e[2] for e in events})
venues = dict(run(f"SELECT id, name FROM venue WHERE id IN ({','.join('?' * len(ids))})", ids))
print("prefetch:", count, "queries", [(t, venues[v]) for _, t, v in events][:2])
```

## ধাপে ধাপে বিশ্লেষণ

1. lazy লুপ ইভেন্টগুলোর জন্য 1টি এবং প্রতিটি ইভেন্টের venue-র জন্য 1টি query চালায়: 4টি ইভেন্টে 5টি query। 500টি ইভেন্ট হলে
   হতো 501টি।
2. JOIN-সংস্করণটি ডেটাবেসকে টেবিলগুলো মেলাতে বলে, ফলে সব ডেটা আসে এক result set-এ। `select_related("venue")` এটাই তৈরি করে।
   এটি শুধু "একটিমাত্র অবজেক্ট" relation-এ (ForeignKey, OneToOne) কাজ করে, কারণ "many" দিকে JOIN করলে ইভেন্টের row ডুপ্লিকেট হতো।
3. prefetch-সংস্করণটি ইভেন্ট যতই হোক ঠিক দুটি query চালায়: একটি ইভেন্টের জন্য, একটি `IN (...)` সহ দরকারি সব venue-র জন্য, তারপর
   একটি dict দিয়ে মেলায়। `registrations` এর মতো reverse relation ও ManyToMany field-এর জন্য Django-র `prefetch_related` একই কাজ
   করে।
4. আসল view-তে `annotate(num_registrations=Count("registrations"))` থাকায় template ইভেন্ট প্রতি কোনো query ছাড়াই সংখ্যা দেখাতে
   পারে - `{{ event.registrations.count }}`-এর বদলে `{{ event.num_registrations }}`।
5. prefetch করা ডেটা ব্যবহৃত হয় `.all()`-এ। prefetch করা relation-এ `.filter()` কল করলে একটি **নতুন** query শুরু হয়, তাই এর বদলে
   `Prefetch()` অবজেক্টে filter করুন (Database Optimization module-এর বিষয়)।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি query গুনেছে। এটি relation পেরিয়ে **সঠিক row** পাওয়া নিয়ে: কোন ইভেন্টে "r" দিয়ে শুরু নামের কারও
registration আছে, আর প্রতিটি ইভেন্টে কতজন রেজিস্টার করেছে, যাদের কেউ নেই সেগুলোসহ।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE event (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE registration (event_id INTEGER, username TEXT);
INSERT INTO event VALUES (1, 'AI Meetup'), (2, 'Robot Race'), (3, 'Chess Night');
INSERT INTO registration VALUES (1, 'rina'), (1, 'rafi'), (1, 'omar'), (2, 'rina');
""")

def titles(sql):
    return [row[0] for row in db.execute(sql)]

join = ("FROM event JOIN registration r ON r.event_id = event.id "
        "WHERE r.username LIKE 'r%' ORDER BY event.title")
print(titles("SELECT event.title " + join))
print(titles("SELECT DISTINCT event.title " + join))

COUNTS = """
SELECT event.title, COUNT(r.username)
FROM event LEFT JOIN registration r ON r.event_id = event.id
GROUP BY event.id ORDER BY event.id
"""
for title, total in db.execute(COUNTS):
    print(title, total)
print(len(db.execute(COUNTS.replace("LEFT JOIN", "JOIN")).fetchall()), "events with an inner join")
```

এখানে নতুন যা আছে:

* "many" দিকে join করলে মিলে যাওয়া প্রতিটি registration-এর জন্য ইভেন্টটি একবার করে আসে। প্রথম লাইনটি
  `['AI Meetup', 'AI Meetup', 'Robot Race']`। `DISTINCT` (ORM-এর `.distinct()`) দিলে প্রতিটি title একবার আসে:
  `['AI Meetup', 'Robot Race']`।
* `annotate(Count("registrations"))` যা তৈরি করে তা হলো `GROUP BY` ও `COUNT` সহ `LEFT JOIN`। পরের লাইনগুলো
  `AI Meetup 3`, `Robot Race 1` এবং `Chess Night 0`।
* `COUNT(r.username)` শুধু আসল registration গোনে; `COUNT(*)` ফাঁকা Chess Night-এর জন্য 1 দেখাত।
* সাধারণ (inner) `JOIN` registration-হীন ইভেন্ট চুপচাপ বাদ দেয়, তাই শেষ লাইনটি `2 events with an inner join`। report থেকে কোনো
  row রহস্যজনকভাবে হারিয়ে গেলে join-এর ধরন যাচাই করুন।

## সাধারণ ভুলগুলো

* **template-এ লুকানো N+1।** `{% for %}`-এর ভেতরে `{{ event.venue.name }}` পাইথনের সেই একই lazy access। প্রতিটি list পেজের query
  সংখ্যা যাচাই করুন।
* **`select_related("registrations")`।** এটি reverse relation বলে
  `FieldError: Invalid field name(s) given in select_related: 'registrations'` তোলে। `prefetch_related` ব্যবহার করুন।
* **`related_name` থাকা সত্ত্বেও `event_set` ব্যবহার।** `related_name` সেট করলে ডিফল্ট নামটি আর থাকে না।
* **multi-valued join থেকে ডুপ্লিকেট।** `filter(registrations__user__username__startswith="r")` একই ইভেন্ট কয়েকবার রিটার্ন করতে
  পারে; `.distinct()` যোগ করুন।
* **বেশি বেশি আনা।** যা কখনো দেখাবেন না এমন পাঁচটি relation join করলে query ধীর হয়। পেজে যা দেখায় শুধু তাই আনুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **সংখ্যাটি বাড়ান।** প্রথম প্রোগ্রামে `Lab 2`-তে হওয়া পঞ্চম একটি ইভেন্ট যোগ করে lazy লুপটি আবার চালান।
   *প্রত্যাশিত:* `lazy loading: 6 queries`।
2. **venue অনুযায়ী group।** একই টেবিল ব্যবহার করে একটি SQL query লিখুন, যা প্রতিটি venue-র নাম ও তার ইভেন্ট সংখ্যা প্রিন্ট করে।
   *প্রত্যাশিত:* `Main Hall 2` এবং `Lab 2 2` (মূল চারটি ইভেন্ট দিয়ে)।
3. **হাতে prefetch।** `(event_id, username)` জোড়ার একটি লিস্ট থেকে একটিমাত্র লুপ দিয়ে ইভেন্ট id থেকে ব্যবহারকারী সংখ্যার একটি
   dictionary বানান, `[(1, "a"), (2, "b"), (1, "c")]`-এর জন্য। *প্রত্যাশিত:* `{1: 2, 2: 1}`।

কোনো পেজ ধীর মনে হলে কিছু বদলানোর আগে তার query গুনুন - সংখ্যাটিই সাধারণত বলে দেয় কোন relation-টি ভুলে গেছেন।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি shell script দিয়ে 3টি venue, 20টি ইভেন্ট ও 50টি registration তৈরি করুন। shell-এ প্রতিটি ইভেন্টের venue-র নাম ও
registration সংখ্যা প্রিন্ট করা একটি লুপ render করার পর `len(connection.queries)` প্রিন্ট করুন - প্রথমে সাধারণ `filter()` দিয়ে,
তারপর `select_related` + `annotate` দিয়ে। রান-যোগ্য উদাহরণে একটি `organizer` টেবিল যোগ করে lazy লুপকে organizer-ও লোড করান:
চালানোর আগেই query সংখ্যা অনুমান করুন।

## সারসংক্ষেপ

* `event.venue` যায় সামনে; `venue.events.all()` `related_name` দিয়ে যায় পেছনে।
* `field__related_field` relation পেরিয়ে filter করে; JOIN লেখে Django।
* N+1 = লিস্টের জন্য একটি query + related ডেটার জন্য row প্রতি একটি; এটি লুকিয়ে থাকে লুপ ও template-এ।
* ForeignKey/OneToOne-এ `select_related` (JOIN), reverse FK ও ManyToMany-তে `prefetch_related` (IN সহ দ্বিতীয় query), গণনার
  জন্য `annotate(Count(...))`।
* এরপর: **migration**, এই model-গুলোর পেছনের টেবিল নিরাপদে বদলানোর উপায়।
