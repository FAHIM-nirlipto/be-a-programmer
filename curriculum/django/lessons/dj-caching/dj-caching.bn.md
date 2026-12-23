---
title: "Caching: Django-র cache framework দিয়ে দ্রুততর রেসপন্স"
objectives:
  - cache কী, hit, miss, TTL ও eviction বলতে কী বোঝায় এবং কখন caching করা লাভজনক তা ব্যাখ্যা করা।
  - local-memory ও Redis backend দিয়ে CACHES কনফিগার করা।
  - low-level API (get, set, get_or_set, delete) এবং cache_page দিয়ে per-view caching ব্যবহার করা।
  - cache key ও invalidation কৌশল এমনভাবে ডিজাইন করা যাতে ব্যবহারকারী বেশিক্ষণ পুরোনো (stale) ডেটা না দেখেন।
quiz:
  - question: Django-র cache API-তে cache.set(key, value, timeout) এর timeout আর্গুমেন্টটি কোন এককে দেওয়া হয়?
    options: ["মিলিসেকেন্ড", "সেকেন্ড", "মিনিট", "ঘণ্টা"]
    explanation: Django-র cache timeout সেকেন্ডে হয়। timeout=None দিলে চিরকালের জন্য cache হয়, আর timeout=0 দিলে সাথে সাথেই মেয়াদ শেষ হয়ে যায়।
  - question: চারটি Gunicorn worker থাকলে production-এ LocMemCache কেন খারাপ পছন্দ?
    options:
      - "এটি ডেটাবেসের চেয়ে ধীর"
      - "প্রতিটি worker process-এর নিজস্ব আলাদা মেমরি থাকে, তাই চারটি cache-এ চার রকম তথ্য থাকে এবং এক process-এর invalidation অন্যগুলোতে পৌঁছায় না"
      - "এটি dictionary রাখতে পারে না"
      - "এর জন্য Redis লাগে"
    explanation: Local memory প্রতিটি process-এর জন্য আলাদা। Redis বা Memcached-এর মতো shared backend ব্যবহার করলে সব worker একই ডেটা দেখে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি key-র প্রথম কলটি miss, তখন মানটি হিসাব করা হয়; event 1 এর বাকি চারটি কল hit।
  - question: একজন organiser ইভেন্টের title বদলানোর পরেও cache করা event detail-এ পুরোনো title দেখাচ্ছে। সবচেয়ে পরিচ্ছন্ন সমাধান কোনটি?
    options:
      - "Caching বন্ধ করে দেওয়া"
      - "ইভেন্ট save হলে cache key মুছে ফেলা (বা নতুন মান দিয়ে overwrite করা), যেমন update view বা post_save receiver-এ, এবং নিরাপত্তা-জাল হিসেবে একটি যুক্তিসঙ্গত TTL রাখা"
      - "timeout এক বছর করে দেওয়া"
      - "প্রতিবার edit-এর পর সার্ভার restart করা"
    explanation: write-এর সময় স্পষ্ট invalidation, সাথে এমন একটি TTL যা ডেটা কতক্ষণ পুরোনো থাকতে পারে তার সীমা বেঁধে দেয় - এটাই প্রচলিত প্যাটার্ন।
  - question: এটি cache.get_or_set এবং তার পরে একটি invalidation-এর অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: দ্বিতীয় কলটি hit, তাই compute না ডেকেই পুরোনো 40 ফেরত আসে। key মুছে ফেলার (invalidation) পরেই কেবল পরের কলটি miss হয় এবং নতুন 39 জমা রাখে।
  - question: "একজন ডেভেলপার `GET /api/me/registrations/` এ `cache_page(300)` যোগ করলেন, যেটি লগইন করা শিক্ষার্থীর নিজের registration গুলো ফেরত দেয়। সবচেয়ে সম্ভাব্য ফলাফল কী?"
    options:
      - "কিছুই বদলাবে না, কারণ cache_page authenticated রিকোয়েস্ট উপেক্ষা করে"
      - "প্রথম শিক্ষার্থীর রেসপন্স URL-এর অধীনে জমা হবে এবং পাঁচ মিনিটের মধ্যে একই URL-এ কল করা অন্য শিক্ষার্থীদেরও সেটিই দেওয়া হবে"
      - "Django চালু হওয়ার সময়ই error দেবে"
      - "প্রত্যেক শিক্ষার্থী একটি খালি লিস্ট পাবে"
    explanation: cache_page তার key বানায় URL (এবং Vary-তে উল্লেখ করা header) থেকে, user থেকে নয়। per-user রেসপন্সের জন্য এমন key দরকার যার মধ্যে user আছে - low-level API দিয়ে user:<id>:registrations এর মতো key-তে cache করুন, অথবা Authorization header বা cookie-র উপর vary করুন।
exercise:
  prompt: >
    এই ছোট TTL cache প্রতিটি মানের সাথে একটি expiry time জমা রাখে, কিন্তু `get` সেটি কখনো যাচাই করে না, ফলে seat count
    চিরকাল cache হয়ে থাকে। `get` এমনভাবে ঠিক করুন যাতে `now >= expires_at` হলে এটি `None` ফেরত দেয় (এবং entry টি
    মুছে ফেলে)।
  hint: now কে expires_at এর সাথে তুলনা করুন; মেয়াদ শেষ হয়ে থাকলে del self.data[key] করে None ফেরত দিন।
---

## কেন এটা গুরুত্বপূর্ণ

যেদিন সকালে Career Fair-এর registration খোলে, দশ মিনিটের মধ্যে 4,000 শিক্ষার্থী events পেজ refresh করে। প্রতিটি
রিকোয়েস্ট একই কুয়েরিগুলো চালায় - published events, venues, কয়টি seat বাকি - এবং একই উত্তর পায়। ডেটাবেস হাজার হাজার
বার হুবহু একই কাজ করে, আর রেসপন্স টাইম বাড়তেই থাকে। একটি **cache** উত্তরটি একবার জমা রাখে এবং পরের কয়েক সেকেন্ড বা
মিনিট ধরে সেটি মেমরি থেকেই পরিবেশন করে।

ওয়েব পারফরম্যান্সে কম খরচে বড় লাভের অন্যতম উপায় হলো caching। আবার সেই বিখ্যাত রসিকতার উৎসও এটিই - কম্পিউটার
সায়েন্সের দুটি কঠিন সমস্যা হলো জিনিসের নাম দেওয়া এবং **cache invalidation**। আপনার দুই দিকই জানা দরকার: জিনিসকে
দ্রুত করা এবং সেটিকে সঠিক রাখা।

## সহজ ব্যাখ্যা

cache হলো একটি দ্রুত key-value store, যা ধীর কাজের সামনে বসে থাকে।

* **Hit** - key টি cache-এ আছে: জমা রাখা মানটি সাথে সাথে ফেরত দাও।
* **Miss** - key টি নেই বা মেয়াদ শেষ: ধীর কাজটি করো, ফলাফল জমা রাখো, তারপর ফেরত দাও।
* **TTL (timeout)** - একটি মান কতক্ষণ বেঁচে থাকতে পারবে। Django এখানে **সেকেন্ড** ব্যবহার করে।
* **Eviction** - মেমরি ভরে গেলে cache কিছু entry ফেলে দেয়, সাধারণত যেগুলো **সবচেয়ে কম সম্প্রতি ব্যবহৃত (LRU)**।
* **Invalidation** - মূল ডেটা বদলে যাওয়ায় একটি key মুছে ফেলা বা overwrite করা।

Django-র cache framework একাধিক backend-এর উপর একটিই API দেয়:

| Backend | ব্যবহার |
|---|---|
| `django.core.cache.backends.locmem.LocMemCache` | development, টেস্ট (প্রতি process-এ আলাদা) |
| `django.core.cache.backends.redis.RedisCache` | production, সব worker মিলে ভাগ করে (Django 4.0 থেকে built-in) |
| `django.core.cache.backends.memcached.PyMemcacheCache` | Memcached সহ production |
| `django.core.cache.backends.dummy.DummyCache` | caching বন্ধ রাখে কিন্তু API ঠিকই থাকে |

## বাস্তব জীবনের উপমা

cache হলো একটি ক্যাফের **"আজকের স্পেশাল" বোর্ড**। প্রতিবার গ্রাহক জিজ্ঞেস করলে শেফের কাছে গিয়ে "আজকের স্যুপ কী?"
জানতে চাওয়ার বদলে ওয়েটার সকালে একবারই উত্তরটি বোর্ডে লিখে রাখেন। গ্রাহকেরা বোর্ড পড়ে নেন (hit)। বোর্ডে লেখা থাকে
"বিকেল ৩টা পর্যন্ত প্রযোজ্য" (TTL)। স্যুপ ফুরিয়ে গেলে শেফ ৩টা পর্যন্ত অপেক্ষা না করে সাথে সাথে সেটি মুছে দেন
(invalidation)। বোর্ড ভরে গেলে সবচেয়ে পুরোনো যে আইটেমটির কথা আর কেউ জিজ্ঞেস করে না, সেটিই আগে মোছা হয় (LRU
eviction)।

## ছবিতে ব্যাখ্যা

```text
 GET /api/events/7/
        |
        v
 cache.get("event:7:v1") --hit--> return cached JSON  (~1 ms)
        |
       miss
        v
 query DB + serialize (~40 ms) --> cache.set("event:7:v1", data, 300) --> return
                                         ^
 PUT /api/events/7/ --save--> cache.delete("event:7:v1")   (invalidation on write)
```

## কোড উদাহরণ

```python norun
# config/settings.py
import os

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": os.environ.get("REDIS_URL", "redis://127.0.0.1:6379/1"),
        "TIMEOUT": 300,                  # default timeout in seconds
        "KEY_PREFIX": "campus",
    }
}
```

একটি ব্যয়বহুল মানের low-level caching, সাথে write-এর সময় invalidation:

```python norun
# events/services.py
from django.core.cache import cache

from .models import Event

SEATS_TTL = 60  # seconds


def seats_key(event_id):
    return f"event:{event_id}:seats_left"


def seats_left(event_id):
    def compute():
        event = Event.objects.only("capacity").get(pk=event_id)
        return event.capacity - event.registrations.count()
    return cache.get_or_set(seats_key(event_id), compute, SEATS_TTL)


def invalidate_seats(event_id):
    cache.delete(seats_key(event_id))
```

একটি public, anonymous endpoint-এর জন্য per-view caching:

```python norun
# events/views.py
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.views.decorators.vary import vary_on_headers
from rest_framework import viewsets

from .models import Venue
from .serializers import VenueSerializer


@method_decorator(cache_page(60 * 15), name="list")
@method_decorator(vary_on_headers("Accept-Language"), name="list")
class VenueViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Venue.objects.order_by("name")
    serializer_class = VenueSerializer
```

## ধাপে ধাপে বিশ্লেষণ

1. `CACHES["default"]` ঠিক করে কোন backend ব্যবহার হবে। একাধিক প্রজেক্ট একই Redis সার্ভার ব্যবহার করলে `KEY_PREFIX`
   তাদের key গুলোকে আলাদা রাখে; আপনি নিজে timeout না দিলে `TIMEOUT` হলো ডিফল্ট মান।
2. Key গুলো **namespace করা স্ট্রিং**: `event:7:seats_left`। ভালো key-তে সেই সবকিছু থাকে যার উপর মানটি নির্ভর করে
   (id, ভাষা, আর ব্যবহারকারীভেদে আলাদা হলে user বা role)।
3. `cache.get_or_set(key, callable, timeout)` cache করা মানটি ফেরত দেয়, না থাকলে `compute` ডাকে, ফলাফল জমা রাখে এবং
   ফেরত দেয় - চিরচেনা read-through প্যাটার্ন, এক লাইনে।
4. একটি registration তৈরি বা বাতিল হওয়ার পর `invalidate_seats` ডাকা হয় (service ফাংশন থেকে, অথবা Signals মডিউলের
   মতো `post_save`/`post_delete` receiver থেকে)।
5. `cache_page(60 * 15)` পুরো HTTP রেসপন্সটি 15 মিনিটের জন্য cache করে; `method_decorator(..., name="list")` একটি
   function decorator-কে ViewSet-এর একটি নির্দিষ্ট action-এ প্রয়োগ করে।
6. `vary_on_headers("Accept-Language")` প্রতিটি ভাষার জন্য আলাদা কপি জমা রাখে। যে রেসপন্স লগইন করা ব্যবহারকারীর উপর
   নির্ভর করে, সেখানে session বা `Authorization` header-এর উপর vary না করে কখনো `cache_page` ব্যবহার করবেন না -
   নইলে একজনের ডেটা আরেকজনের কাছে চলে যাবে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রতিটি ইভেন্টের জন্য একটি করে সংখ্যা cache করা হয়েছিল। এখানে cache করা মানটি **ভাষার** উপরও নির্ভর
করে, আর আমরা জানতে চাই cache আসলেই কাজে লাগছে কি না। read-through প্যাটার্নের এই সাধারণ পাইথন মডেলটি hit ও miss
গোনে, key-র মধ্যে ভাষা রাখে এবং write-এর সময় ঠিক একটি key invalidate করে - **Run** চাপুন।

```python
cache = {}
stats = {"hit": 0, "miss": 0}
events = {7: {"en": "Career Fair", "bn": "Career Mela"}}     # the "database"


def event_key(event_id, lang):
    return f"event:{event_id}:{lang}:v1"


def get_title(event_id, lang):
    key = event_key(event_id, lang)
    if key in cache:
        stats["hit"] += 1
        return cache[key]
    stats["miss"] += 1
    value = events[event_id][lang]          # the slow query
    cache[key] = value
    return value


def rename_event(event_id, lang, title):
    events[event_id][lang] = title
    cache.pop(event_key(event_id, lang), None)      # invalidate on write


for lang in ["en", "bn", "en", "en", "bn"]:
    get_title(7, lang)
print(stats, sorted(cache))

rename_event(7, "en", "Career Fair 2026")
print(get_title(7, "en"), "|", get_title(7, "bn"))
ratio = stats["hit"] / (stats["hit"] + stats["miss"])
print(stats, f"hit ratio {ratio:.0%}")
```

এখানে নতুন যা আছে:

* **মানটি যা যা কিছুর উপর নির্ভর করে, তার সবই key-তে আছে।** `event:7:en:v1` আর `event:7:bn:v1` দুটি আলাদা entry,
  তাই ইংরেজি পাঠক কখনো বাংলা title পান না। পাঁচবার পড়লে দুটি miss (প্রতি ভাষায় প্রথমবার পড়া) আর তিনটি hit হয়:
  প্রথম যে লাইনটি প্রিন্ট হয় তা হলো `{'hit': 3, 'miss': 2} ['event:7:bn:v1', 'event:7:en:v1']`।
* **Invalidation নির্দিষ্ট লক্ষ্যে হয়।** `rename_event` শুধু ইংরেজি key টি সরায়। পরের ইংরেজি read টি miss হয়ে নতুন
  title লোড করে, অথচ বাংলা read টি তখনও hit: `Career Fair 2026 | Career Mela`।
* **Hit ratio মাপুন।** শেষ লাইনটি `{'hit': 4, 'miss': 3} hit ratio 57%`। যে cache-এর hit ratio কম, সেটি তেমন কাজ
  না বাঁচিয়েই মেমরি খরচ করে আর জটিলতা বাড়ায় - production-এ একই সংখ্যাগুলো আপনি Redis থেকে পড়বেন
  (`keyspace_hits` / `keyspace_misses`)।
* **`v1` suffix টি একটি version।** নতুন release-এ cache করা মানের গঠন বদলে গেলে `v2` তে চলে যান - হাতে কিছু না
  মুছেই পুরোনো সব entry একসাথে উপেক্ষিত হয়ে যাবে।

## সাধারণ ভুলগুলো

* **সময়ের একক গুলিয়ে ফেলা।** Django-র timeout সেকেন্ডে; `time.time()` সেকেন্ডে; কিন্তু জাভাস্ক্রিপ্টের `Date.now()`
  এবং `PEXPIRE` এর মতো অনেক Redis কমান্ড মিলিসেকেন্ড ব্যবহার করে। 1000 গুণের এই গরমিল "এক মিনিট"-কে "সতেরো ঘণ্টা"
  বানিয়ে দেয়।
* **per-user ডেটা একটি shared key-তে cache করা**, ফলে এক শিক্ষার্থীর registration আরেকজনের কাছে ফাঁস হয়ে যায়।
* **Invalidation না থাকা**, ফলে edit গুলো কয়েক মিনিট পরে "এলোমেলোভাবে" দেখা দেয়। write-এর সময় key মুছুন; TTL
  থাকুক নিরাপত্তা-জাল হিসেবে।
* **একাধিক process সহ production-এ LocMemCache** - প্রতিটির cache আলাদা এবং পরস্পর অসঙ্গত।
* **Cache stampede**: একটি জনপ্রিয় (hot) key-র মেয়াদ শেষ হলো আর 500টি রিকোয়েস্ট একসাথে সেটি নতুন করে হিসাব করতে
  লাগল। TTL-এ সামান্য random তারতম্য রাখুন, lock ব্যবহার করুন, অথবা background-এ refresh করুন।
* **সবকিছু cache করা।** যা ব্যয়বহুল *এবং* ঘন ঘন পড়া হয়, সেটিই cache করুন; আগে ও পরে মেপে দেখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি সাধারণ পাইথন দিয়ে Playground-এই চলে; তৃতীয়টির জন্য আপনার Django প্রজেক্ট লাগবে।

1. **ধীর কলগুলো গুনুন।** একটি dictionary-র উপর `get_or_set(key, compute)` লিখুন, আর এমন একটি `compute` ফাংশন লিখুন
   যা প্রতিবার চলার সময় একটি counter বাড়ায়। `get_or_set("venues", compute)` দশবার ডেকে counter টি প্রিন্ট করুন।
   *প্রত্যাশিত:* `1`।
2. **Key ডিজাইন করুন।** উপরের উদাহরণ থেকে `event_key` ও `get_title` কপি করুন, খালি cache ও নতুন stats দিয়ে শুরু
   করুন, id `8` দিয়ে দ্বিতীয় একটি ইভেন্ট যোগ করুন এবং দুটি ইভেন্টই দুই ভাষায়, প্রতিটি দুবার করে পড়ুন। `len(cache)` ও
   stats প্রিন্ট করুন। *প্রত্যাশিত:* `4`টি entry, `{'hit': 4, 'miss': 4}`।
3. **TTL শেষ হতে দেখুন।** `python manage.py shell` এ `cache.set("demo", 1, 5)` চালান, তারপর সাথে সাথে একবার এবং ছয়
   সেকেন্ড পরে আরেকবার `cache.get("demo")` চালান। *প্রত্যাশিত:* প্রথমবার `1`, দ্বিতীয়বার `None`।

কোনো ফলাফল দেখে অবাক হলে, যে key টি পড়ছেন আর যে key-তে লিখছেন - দুটিই প্রিন্ট করে দেখুন। cache-এর বেশিরভাগ বাগের
কারণ হলো সামান্য আলাদা দুটি key।

## ছোট অ্যাসাইনমেন্ট

low-level API দিয়ে `GET /api/events/<id>/` কে `event:<id>:v1` key-তে পাঁচ মিনিটের জন্য cache করুন। `perform_update`
ও `perform_destroy` এ সেটি invalidate করুন। দুটি টেস্ট লিখুন: দ্বিতীয় GET শূন্যটি কুয়েরি চালায়
(`assertNumQueries(0)`), এবং একটি PUT-এর পরে GET নতুন title ফেরত দেয়। টেস্ট settings-এ `LocMemCache` ব্যবহার করুন।

## সারসংক্ষেপ

* cache গতির বিনিময়ে মেমরি খরচ করে: hit দ্রুত, আর miss হলে কাজটি করে ফলাফল জমা রাখা হয়।
* Django-র timeout **সেকেন্ডে**; `None` = চিরকাল, `0` = cache কোরো না।
* production-এ Redis বা Memcached ব্যবহার করুন; LocMemCache প্রতিটি process-এ আলাদা।
* write-এর সময় invalidate করুন, key-তে version দিন, per-user ডেটা কখনো একটি key-র অধীনে ভাগাভাগি করবেন না।
* এরপর: **background jobs** ধীর কাজকে রিকোয়েস্টের বাইরেই সরিয়ে নেয়।
