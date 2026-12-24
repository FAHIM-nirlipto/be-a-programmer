---
title: "Database Optimization: N+1 কুয়েরি, select_related ও prefetch_related"
objectives:
  - DRF serializer-এ N+1 কুয়েরি সমস্যা চেনা এবং একটি endpoint কয়টি কুয়েরি চালায় তা গোনা।
  - select_related (forward FK/one-to-one) ও prefetch_related (reverse FK/many-to-many) দিয়ে সমস্যাটি সমাধান করা।
  - প্রতি row-এর count-এর বদলে annotate(Count(...)) ব্যবহার করা এবং only(), values() ও exists() দিয়ে কম ডেটা আনা।
  - assertNumQueries ও django-debug-toolbar দিয়ে কুয়েরি মাপা এবং বেশি ব্যবহৃত filter-এর জন্য index যোগ করা।
quiz:
  - question: "Event-এ আছে venue = ForeignKey(Venue) আর Registration-এ আছে event = ForeignKey(Event, related_name='registrations')। কোন relation-এর জন্য কোন কলটি মানায়?"
    options:
      - "prefetch_related('venue') ও select_related('registrations')"
      - "select_related('venue') ও prefetch_related('registrations')"
      - "দুটোতেই select_related"
      - "দুটোতেই prefetch_related অসম্ভব"
    explanation: select_related একক মানের relation SQL JOIN দিয়ে ধরে। reverse foreign key আর many-to-many বহু-মানের, সেগুলোর জন্য prefetch_related লাগে (একটি বাড়তি কুয়েরি, জোড়া লাগে পাইথনে)।
  - question: একটি list endpoint 50টি ইভেন্ট serialize করে। প্রতিটি ইভেন্ট তার venue-র নাম দেখায় (select_related নেই) এবং obj.registrations.count() দিয়ে registration-এর সংখ্যা। কয়টি কুয়েরি চলে (pagination-এর COUNT বাদ দিয়ে)?
    explanation: তালিকার জন্য একটি কুয়েরি, তারপর প্রতি ইভেন্টে venue-র জন্য একটি আর count-এর জন্য একটি - চিরচেনা N+1 প্যাটার্ন, তাও দুবার।
  - question: আপনি Event.objects.prefetch_related("registrations") লিখলেন, কিন্তু serializer তবুও obj.registrations.count() কল করে ... এটি কি ডেটাবেসে যায়?
    options:
      - "হ্যাঁ, সবসময়"
      - "না - prefetch করা relation-এ count() cache করা লিস্ট ব্যবহার করে। কিন্তু filter() করলে আবার কুয়েরি যাবে"
      - "শুধু PostgreSQL-এ"
      - "শুধু DEBUG=True হলে"
    explanation: all() ও count()-এর মতো method prefetch cache ব্যবহার করে; related manager-এ .filter() বা .order_by() কল করলে নতুন কুয়েরি তৈরি হয় এবং cache উপেক্ষিত হয়।
  - question: '"এই ছাত্রের এই ইভেন্টে কোনো registration আছে কি?" - এর উত্তর দেওয়ার সবচেয়ে সস্তা উপায় কোনটি?'
    options:
      - "len(Registration.objects.filter(...)) > 0"
      - "Registration.objects.filter(...).count() > 0"
      - "Registration.objects.filter(...).exists()"
      - "list(Registration.objects.all())"
    explanation: exists() SELECT 1 ... LIMIT 1 তৈরি করে এবং row লোড বা গোনার বদলে প্রথম মিলেই থেমে যায়।
  - question: এটি prefetch_related-এর কুয়েরি সংখ্যা অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: prefetch-এ লাগে তালিকার জন্য একটি আর প্রতি relation-এ একটি কুয়েরি, ইভেন্ট যতই হোক। প্রতিটি relation lazy ভাবে লোড করলে প্রতি ইভেন্টে প্রতি relation-এ একটি করে কুয়েরি লাগে।
  - question: একটি export-এ 500,000 ইভেন্টের শুধু id আর title দরকার। কোন queryset-টি ভালো পছন্দ?
    options:
      - "Event.objects.all(), তারপর obj.id ও obj.title পড়া"
      - "Event.objects.values_list('id', 'title').iterator(chunk_size=2000)"
      - "Event.objects.prefetch_related('title')"
      - "list(Event.objects.select_related('venue'))"
    explanation: values_list model অবজেক্টের বদলে ছোট tuple দেয়, আর iterator() সেগুলো টুকরো টুকরো করে আনে, তাই memory কম লাগে।
exercise:
  prompt: >
    নিচের নকল ডেটাবেসটি কুয়েরি গোনে। লুপটি প্রতিটি ইভেন্টের venue আলাদা করে আনে, তাই 5টি ইভেন্টে 6টি কুয়েরি লাগে। batch
    method `venues_in(ids)` একবার ব্যবহার করুন (prefetch_related-এর মতো), যাতে একই লাইনগুলো প্রিন্ট হয় আর মোট হয়
    `queries: 2`।
  hint: আগে events থেকে আলাদা আলাদা venue id জড়ো করুন, একবার db.venues_in(...) কল করুন, তারপর লুপের ভেতরে ফেরত পাওয়া dict থেকে নাম খুঁজুন।
---

## কেন এটা গুরুত্বপূর্ণ

12টি ইভেন্ট থাকা অবস্থায় Campus Events-এর list endpoint আপনার ল্যাপটপে চোখের পলকে সাড়া দিত। production-এ, page size 50-এ, একই
endpoint নেয় 1.8 সেকেন্ড, আর প্রতিদিন সকালে ছাত্ররা app খুললেই ডেটাবেসের CPU গ্রাফ লাফিয়ে ওঠে। আপনার চোখে পড়া কোডে কিছুই
"ভুল" নেই: serializer নিরীহভাবে `event.venue.name` আর `event.registrations.count()` পড়ছে। অথচ ওই প্রতিটি লাইন চুপচাপ
**প্রতি ইভেন্টে একটি করে SQL কুয়েরি** চালায়।

এটাই **N+1 কুয়েরি সমস্যা** - Django ও DRF অ্যাপ্লিকেশনে performance-এর সবচেয়ে সাধারণ বাগ, আর ইন্টারভিউয়ারদের প্রিয় প্রশ্ন।
একবার চোখে পড়লে ঠিক করতে সাধারণত এক লাইনই লাগে।

## সহজ ব্যাখ্যা

Django queryset **lazy**, আর সম্পর্কিত অবজেক্ট লোড হয় **প্রথমবার ব্যবহারের সময়**। তাই:

```text
 events = Event.objects.all()[:50]     -> 1টি কুয়েরি  (তালিকা)
 for e in events: e.venue.name         -> 50টি কুয়েরি (প্রতিটিতে একটি venue)
 for e in events: e.registrations.count() -> 50টি কুয়েরি
                                          = 101টি কুয়েরি
```

হাতিয়ারগুলো:

| সমস্যা | হাতিয়ার | SQL-এ প্রভাব |
|---|---|---|
| forward FK / one-to-one (`event.venue`) | `select_related("venue")` | JOIN সহ একটি কুয়েরি |
| reverse FK / many-to-many (`event.registrations.all()`) | `prefetch_related("registrations")` | `WHERE event_id IN (...)` সহ +1 কুয়েরি |
| প্রতি row-এর aggregate (`registrations.count()`) | `annotate(n=Count("registrations"))` | তালিকার কুয়েরির ভেতরেই `COUNT ... GROUP BY` |
| অনেক বেশি কলাম | `only("id", "title")`, `values()` | সরু `SELECT` |
| "আদৌ আছে কি?" | `exists()` | `SELECT 1 ... LIMIT 1` |
| ধীর filter | `Meta.indexes` / `db_index=True` | পুরো scan-এর বদলে index lookup |

## বাস্তব জীবনের উপমা

আপনি 50টি রেসিপির বাজার করছেন। N+1 পদ্ধতি: রেসিপি 1 পড়লেন, তার উপকরণ আনতে দোকানে গেলেন, ফিরলেন, রেসিপি 2 পড়লেন, আবার
দোকানে... মোট 51 বার যাতায়াত। `prefetch_related` হলো আগে সব রেসিপি পড়ে **একটি বাজারের ফর্দ** বানিয়ে একবারেই যাওয়া।
`select_related` হলো এমন meal kit অর্ডার করা যেখানে প্রতিটি রেসিপি কার্ডের সাথে উপকরণ আগে থেকেই বাঁধা। `annotate(Count(...))`
হলো দোকানকে বলা প্রতিটি রেসিপিতে কয়টি জিনিস লাগে তা জানাতে, জিনিসগুলো না পাঠিয়েই।

## ছবিতে ব্যাখ্যা

```text
 সাদামাটা:                     select_related + annotate:     prefetch_related:
 SELECT * FROM event          SELECT event.*, venue.*,       SELECT * FROM event LIMIT 50
 SELECT * FROM venue id=1       COUNT(reg.id) AS n           SELECT * FROM registration
 SELECT * FROM venue id=2     FROM event                       WHERE event_id IN (1..50)
 ... x50                      JOIN venue ...
 SELECT COUNT(*) reg ... x50  LEFT JOIN registration ...     পাইথন memory-তে জোড়া লাগায়
 = 101 কুয়েরি                GROUP BY event.id  = 1 কুয়েরি    = 2 কুয়েরি
```

## কোড উদাহরণ

ধীর ভার্সন:

```python norun
# events/serializers.py  (slow)
from rest_framework import serializers
from .models import Event


class EventSerializer(serializers.ModelSerializer):
    venue_name = serializers.CharField(source="venue.name", read_only=True)
    registration_count = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "venue_name", "registration_count"]

    def get_registration_count(self, obj):
        return obj.registrations.count()          # one query per event
```

ঠিক করা ভার্সন - serializer একটি annotation পড়ে, ViewSet একটি দক্ষ queryset বানায়:

```python norun
# events/serializers.py  (fast)
class EventSerializer(serializers.ModelSerializer):
    venue_name = serializers.CharField(source="venue.name", read_only=True)
    registration_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "venue_name", "registration_count"]
```

```python norun
# events/views.py
from django.db.models import Count, Prefetch
from rest_framework import viewsets

from .models import Event, Registration
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EventSerializer

    def get_queryset(self):
        return (Event.objects
                .select_related("venue")
                .annotate(registration_count=Count("registrations"))
                .order_by("starts_at", "id"))
```

```python norun
# events/models.py - indexes for the filters used on every request
from django.db import models


class Event(models.Model):
    title = models.CharField(max_length=120)
    starts_at = models.DateTimeField()
    venue = models.ForeignKey("Venue", on_delete=models.PROTECT, related_name="events")
    is_published = models.BooleanField(default=False)

    class Meta:
        indexes = [models.Index(fields=["is_published", "starts_at"], name="event_pub_start_idx")]
```

টেস্ট দিয়ে প্রমাণ:

```python norun
# events/tests/test_queries.py
from django.urls import reverse
from rest_framework.test import APITestCase


class EventListQueryTests(APITestCase):
    def test_list_uses_constant_queries(self):
        make_events(30)                       # helper creating events, venues, registrations
        with self.assertNumQueries(2):        # 1 COUNT for pagination + 1 list query
            self.client.get(reverse("event-list"))
```

## ধাপে ধাপে বিশ্লেষণ

1. `select_related("venue")` একটি JOIN যোগ করে, তাই serializer যখন `venue.name` পড়ে তখন `event.venue` আগে থেকেই ভরা থাকে -
   বাড়তি কোনো কুয়েরি নেই।
2. `annotate(registration_count=Count("registrations"))` একই SQL-এ `GROUP BY` দিয়ে সংখ্যাটি হিসাব করে। serializer field-এর
   নাম annotation-এর সাথে মেলে, তাই এটি শুধু attribute-টি পড়ে।
3. registration-গুলোই যদি দরকার হয় (যেমন একটি nested লিস্ট), ব্যবহার করুন
   `prefetch_related(Prefetch("registrations", queryset=Registration.objects.select_related("student")))` - ছাত্রসহ
   registration-এর জন্য একটিমাত্র কুয়েরি।
4. `order_by("starts_at", "id")` pagination স্থির রাখে (আগের মডিউল)।
5. composite index সবচেয়ে প্রচলিত filter-এর সাথে মেলে (`starts_at` অনুযায়ী সাজানো `is_published=True`)।
6. `assertNumQueries` performance-কে টেস্টে পরিণত করে: পরে কেউ queryset না বদলে `obj.venue.city.name` যোগ করলে টেস্টটি
   চালানো SQL-এর তালিকাসহ ব্যর্থ হয়।
7. development-এ `django-debug-toolbar` (HTML view) অথবা `django.db.backends`-কে DEBUG level-এ log করলে প্রতিটি কুয়েরি দেখা
   যায়; `DEBUG=True` থাকলে `connection.queries`-এও সেগুলো থাকে।

## আরেকটি উদাহরণ

organizer-এর একটি report-এ প্রতিটি venue আর তার ইভেন্টের সংখ্যা দরকার। প্রথম ভাবনাটি প্রতি venue-তে একবার করে ডেটাবেসে জিজ্ঞেস
করে। এই স্ক্রিপ্টটি আসল SQLite ডেটাবেস দিয়ে সেটিকে একটিমাত্র `GROUP BY` কুয়েরির সাথে তুলনা করে, যা `annotate(Count())` তৈরি
করে।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE venue (id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE event (id INTEGER PRIMARY KEY, venue_id INTEGER);
    INSERT INTO venue VALUES (1, 'Main Hall'), (2, 'Lab 2'), (3, 'Cafe');
    INSERT INTO event (venue_id) VALUES (1), (1), (1), (2);
""")
queries = []
db.set_trace_callback(queries.append)

slow = [(name, db.execute("SELECT COUNT(*) FROM event WHERE venue_id = ?", (vid,)).fetchone()[0])
        for vid, name in db.execute("SELECT id, name FROM venue ORDER BY id").fetchall()]
print(slow, "queries:", len(queries))

queries.clear()
fast = db.execute("""
    SELECT v.name, COUNT(e.id) FROM venue v LEFT JOIN event e ON e.venue_id = v.id
    GROUP BY v.id ORDER BY v.id
""").fetchall()
print(fast, "queries:", len(queries))
```

এখানে নতুন যা আছে:

* `set_trace_callback` প্রতিটি SQL statement লিখে রাখে, Django-র `connection.queries`-এর মতোই ধারণা।
* `LEFT JOIN` ইভেন্ট ছাড়া venue-ও রাখে, তাই `Cafe` দেখায় 0। inner join সেটিকে চুপচাপ বাদ দিত।
* `COUNT(e.id)` শুধু আসল মিলগুলো গোনে, আর `COUNT(*)` খালি venue-র জন্যও 1 দেখাত।
* আউটপুট হলো `[('Main Hall', 3), ('Lab 2', 1), ('Cafe', 0)] queries: 4`, তারপর একই লিস্ট `queries: 1` সহ।

## আরও গভীরে

**Django যে SQL লেখে তা পড়ুন।** `print(queryset.query)` একটি queryset-এর SQL দেখায় (কাজের, যদিও parameter গুলো ডেটাবেস যেভাবে
দেখে ঠিক সেভাবে quote করা থাকে না), আর `queryset.explain()` ডেটাবেসের কাছে তার query plan চায়। PostgreSQL-এ
`explain(analyze=True)` সত্যিই কুয়েরিটি চালিয়ে সময় জানায়; বড় টেবিলে যেখানে `Index Scan` আশা করেছিলেন সেখানে `Seq Scan` আছে কি
না দেখুন।

**filter ও নাম সহ Prefetch।** serializer-এর যখন শুধু *কিছু* সম্পর্কিত row দরকার, prefetch-কে নিজের queryset দিন এবং নতুন একটি
attribute-এ রাখুন, যাতে সাধারণ `registrations` manager-এর সাথে সংঘর্ষ না হয়:

```python norun
from django.db.models import Prefetch

events = Event.objects.prefetch_related(
    Prefetch(
        "registrations",
        queryset=Registration.objects.filter(status="confirmed").select_related("student"),
        to_attr="confirmed_registrations",          # a plain Python list on each event
    )
)
for event in events:
    names = [r.student.name for r in event.confirmed_registrations]   # no extra queries
```

**কম আনুন, কম লিখুন।** 200,000 row-এর CSV export-এ `values_list("id", "title")` model অবজেক্ট বানানো এড়ায়, আর
`.iterator(chunk_size=2000)` সব memory-তে ধরে না রেখে row গুলো stream করে। লেখার দিকে, `bulk_create()` একটি statement-এ অনেক row
ঢোকায়, আর `Event.objects.filter(pk=pk).update(seats_left=F("seats_left") - 1)` দুটি রিকোয়েস্টের মধ্যে read-modify-write race
ছাড়াই ডেটাবেসের ভেতরে counter বদলায়।

**Caching শেষ ধাপ, প্রথম নয়।** 101 কুয়েরির endpoint-এর সামনে cache বসালে cache ঠান্ডা থাকা বা ডেটা বদলানো পর্যন্ত সমস্যাটা শুধু
লুকিয়ে থাকে। আগে কুয়েরি ঠিক করুন; সংখ্যাগুলো তবুও দাবি করলে পরে cache করুন (Redis মডিউল দেখুন)।

## সাধারণ ভুলগুলো

* **reverse relation-এ select_related** - `select_related("registrations")` তোলে `FieldError: Invalid field
  name(s) given in select_related`।
* serializer-এ **prefetch করা relation filter করা** (`obj.registrations.filter(...)`) - প্রতি row-এ নতুন কুয়েরি। বরং
  `Prefetch(..., queryset=..., to_attr="confirmed")` ব্যবহার করুন।
* **আলাদা দুটি to-many relation-এর `Count` annotation একসাথে করা**, যা row গুণ করে দিয়ে ভুল সংখ্যা দেয়;
  `Count(..., distinct=True)` বা subquery ব্যবহার করুন।
* যেখানে `exists()`-ই যথেষ্ট সেখানে **`len(queryset)` বা `queryset.count() > 0`** লেখা।
* **অন্ধভাবে optimise করা।** আগে মাপুন (কুয়েরি সংখ্যা ও সময়), সবচেয়ে বড় অপরাধীটি ঠিক করুন, আবার মাপুন।
* **প্রতিটি কলামে index দেওয়া** - প্রতিটি index লেখা ধীর করে আর ডিস্ক খায়। যা দিয়ে filter আর sort করেন শুধু তাতেই index দিন।
* **`only()`-র পর এমন serializer যা deferred field পড়ে।** `Event.objects.only("id", "title")`-এর সাথে serializer যদি
  `starts_at`-ও আউটপুট করে, তাহলে বাদ পড়া field-টি **প্রতি row-এ** একটি করে কুয়েরিতে লোড হয় - optimise করতে গিয়ে আপনি নিজেই
  নতুন একটি N+1 বানালেন। `only()`-কে serializer-এর field-এর সাথে মিলিয়ে রাখুন, নয়তো বাদ দিন।
* **sorting বা filtering-এর JOIN relation-টিও লোড করে ভাবা।** `order_by("venue__name")` বা `filter(venue__city="Dhaka")` SQL-এর
  ভেতরে venue টেবিল join করে, কিন্তু `event.venue` **পূরণ করে না**। পরে `event.venue.name` পড়লে তবুও প্রতি ইভেন্টে একটি কুয়েরি
  লাগে; শুধু `select_related("venue")` venue-র কলামগুলো ফলাফলে আনে।
* **list endpoint ঠিক করে detail endpoint ভুলে যাওয়া।** ViewSet-এ `retrieve()` একই `get_queryset()` ব্যবহার করে, এটা সাহায্য
  করে - কিন্তু যেসব custom `@action` method নিজের queryset বানায় তাদেরও একই যত্ন দরকার।

## নিজে চেষ্টা করুন

উপরের আরেকটি উদাহরণের SQLite স্ক্রিপ্টটি বদলান।

1. ইভেন্ট ছাড়া আরও দুটি venue যোগ করে আবার চালান।
   *প্রত্যাশিত:* প্রথম ভার্সন জানাবে `queries: 6`, আর দ্বিতীয়টি তখনও `queries: 1`।
2. দ্বিতীয় কুয়েরিতে `LEFT JOIN`-এর বদলে `JOIN` লিখুন।
   *প্রত্যাশিত:* ইভেন্ট ছাড়া venue গুলো ফলাফল থেকে উধাও হবে।
3. `db.execute("EXPLAIN QUERY PLAN SELECT * FROM event WHERE venue_id = 1").fetchall()` প্রিন্ট করুন, তারপর
   `CREATE INDEX event_venue ON event (venue_id)` চালিয়ে plan-টি আবার প্রিন্ট করুন।
   *প্রত্যাশিত:* প্রথম plan-এ থাকবে `SCAN event`, দ্বিতীয়টিতে index ব্যবহারসহ `SEARCH event USING`।

প্রতিটি পরিবর্তনের আগে ও পরে মাপুন; অনুমান কোনো পরিমাপ নয়।

## ছোট অ্যাসাইনমেন্ট

5টি ও 30টি ইভেন্ট দিয়ে `GET /api/events/`-এর একটি query-count টেস্ট যোগ করে দেখান যে সংখ্যাটি একই থাকে। তারপর একটি
`/api/venues/` endpoint যোগ করুন, যা প্রতিটি venue-র সাথে `event_count` আর পরবর্তী তিনটি ইভেন্টের title দেখায়, এবং `annotate` ও
`Prefetch(..., to_attr=...)` দিয়ে সেটিকে সর্বোচ্চ 3টি কুয়েরিতে নামান।

## সারসংক্ষেপ

* N+1 = তালিকার জন্য একটি কুয়েরি আর প্রতিটি lazy ভাবে লোড হওয়া relation-এর জন্য প্রতি row-এ একটি।
* forward FK/one-to-one-এ `select_related` (JOIN); reverse FK/M2M-এ `prefetch_related` (একটি বাড়তি কুয়েরি)।
* `annotate(Count(...))` প্রতি row-এর `count()`-এর জায়গা নেয়; `exists()`, `only()` ও `values()` কম ডেটা আনে।
* উন্নতিটি `assertNumQueries` দিয়ে পাকা করুন; বেশি ব্যবহৃত filter-এ index যোগ করুন।
* এরপর: **signals**, Django-র built-in event hook।
