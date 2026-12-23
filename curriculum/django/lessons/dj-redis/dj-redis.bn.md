---
title: "Django ডেভেলপারদের জন্য Redis"
objectives:
  - Redis কী এবং কেন এত দ্রুত তা ব্যাখ্যা করা, আর Django stack-এ PostgreSQL-এর পাশে এর জায়গা কোথায় তা বোঝা।
  - মূল data type গুলো - string, hash, list, set ও sorted set - এবং key-র মেয়াদ (EXPIRE/TTL) ব্যবহার করা।
  - Django থেকে Redis-কে cache backend, Celery broker ও session store হিসেবে, এবং redis-py দিয়ে সরাসরি ব্যবহার করা।
  - atomic counter, rate limiter ও leaderboard তৈরি করা, এবং Redis-এর durability-র trade-off গুলো জানা।
quiz:
  - question: দুটি Gunicorn worker একই সময়ে একই counter বাড়াচ্ছে। INCR কেন নিরাপদ, অথচ GET-এর পর SET নয়?
    options:
      - "INCR বেশি দ্রুত"
      - "Redis প্রতিটি কমান্ড একটিমাত্র thread-এ atomic ভাবে চালায়, তাই INCR এক ধাপেই পড়ে ও লেখে; GET-এর পর SET মাঝখানে জড়িয়ে গিয়ে একটি update হারিয়ে ফেলতে পারে"
      - "GET cache করা থাকে"
      - "SET সংখ্যার উপর কাজ করে না"
    explanation: দুটি ক্লায়েন্টই GET করে 5 পেতে পারে এবং দুজনেই SET করতে পারে 6। INCR পড়া-বদলানো-লেখার পুরো কাজটি Redis-এর ভেতরে একটিমাত্র atomic কমান্ড হিসেবে করে।
  - question: "\"রেজিস্ট্রেশনের সংখ্যা অনুযায়ী সেরা 10টি ইভেন্ট\" - এর জন্য Redis-এর কোন data type মানানসই?"
    options: ["String", "List", "Set", "Sorted set (ZINCRBY / ZREVRANGE)"]
    explanation: sorted set তার member গুলোকে score অনুযায়ী সাজিয়ে রাখে; ZINCRBY একটি score-এ যোগ করে আর ZREVRANGE সবচেয়ে বেশি score আগে ফেরত দেয়।
  - question: এটি মেয়াদসহ SET এবং TTL-এর অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: TTL বাকি থাকা সেকেন্ড ফেরত দেয়, আর key না থাকলে (বা মেয়াদ শেষ হয়ে গেলে) দেয় -2। আসল Redis মেয়াদ ছাড়া key-র জন্য -1 ফেরত দেয়।
  - question: Redis-এর persistence নিয়ে কোন বক্তব্যটি সঠিক?
    options:
      - "Redis কখনো ডিস্কে লেখে না"
      - "Redis ডেটা মেমোরিতে রাখে এবং RDB snapshot এবং/অথবা append-only file দিয়ে সংরক্ষণ করতে পারে; তবুও cache instance-কে ফেলে দেওয়ার মতো জিনিস হিসেবে ধরুন এবং আসল তথ্য (source of truth) আপনার ডেটাবেসেই রাখুন"
      - "Redis হুবহু PostgreSQL-এর বিকল্প হিসেবে বসানো যায়"
      - "Redis ডিফল্টভাবে উত্তর দেওয়ার আগে প্রতিটি কমান্ড ডিস্কে লেখে"
    explanation: Redis আগে মেমোরি, পরে ডিস্ক। RDB ও AOF ডেটা হারানোর ঝুঁকি কমায়, কিন্তু বেশিরভাগ Django অ্যাপে Redis-এ থাকে cache, queue আর counter - মূল রেকর্ড নয়।
  - question: এটি INCR দিয়ে তৈরি একটি fixed-window rate limiter-এর অনুকরণ (প্রতি 60 সেকেন্ডে 3টি রিকোয়েস্ট)। এটি কী প্রিন্ট করে?
    explanation: 5, 20, 40 ও 55 সেকেন্ড - সবগুলোই window 0-তে পড়ে, তাই counter 4-এ পৌঁছায় এবং চতুর্থ রিকোয়েস্টটি প্রত্যাখ্যাত হয়। 61 সেকেন্ড পড়ে window 1-এ, যার নিজের আলাদা key আছে এবং সেটি 1 থেকে শুরু হয়, তাই এটি অনুমতি পায় - মোট চারটি রিকোয়েস্ট পার হয়।
  - question: "একজন শিক্ষার্থী \"Register\" বাটনে ডাবল-ক্লিক করল এবং দুটি রিকোয়েস্ট একই মুহূর্তে দুটি worker-এর কাছে পৌঁছাল। কোন একটিমাত্র কমান্ড ঠিক একটিকেই এগোতে দেয়?"
    options:
      - "GET lock:register:7:rina, এবং উত্তর ফাঁকা হলে সেটি SET করা"
      - "SET lock:register:7:rina 1 NX EX 10 - শুধু প্রথম জনই OK পায়, আর key টি 10 সেকেন্ড পরে নিজে থেকেই মুছে যায়"
      - "EXPIRE lock:register:7:rina 10"
      - "KEYS lock:register:*"
    explanation: "NX সহ SET শুধু তখনই লেখে যখন key টি নেই, আর Redis-এর একটি কমান্ড atomic বলে দুটি worker একসাথে সফল হতে পারে না। GET-এর পর SET করলে মাঝখানে একটি ফাঁক থাকে, যেখানে দুজনেই \"ফাঁকা\" দেখে। EX নিশ্চিত করে যে crash করা কোনো worker lock টি চিরকালের জন্য ফেলে রেখে যেতে পারবে না।"
exercise:
  prompt: >
    নিচের রেজিস্ট্রেশন leaderboard টি Redis-এর একটি sorted set-এর অনুকরণ (`ZINCRBY` তারপর `ZREVRANGE 0 2 WITHSCORES`)।
    এটি সবচেয়ে **কম** রেজিস্ট্রেশন হওয়া তিনটি ইভেন্ট প্রিন্ট করছে। এমনভাবে ঠিক করুন যাতে এটি সেরা তিনটি প্রিন্ট করে,
    সবচেয়ে বেশি score আগে।
  hint: প্রথম তিনটি নেওয়ার আগে score অনুযায়ী বড় থেকে ছোট ক্রমে সাজান (reverse=True অথবা ঋণাত্মক key)।
---

## কেন এটা গুরুত্বপূর্ণ

গত তিনটি মডিউলে Redis সব জায়গায় হাজির ছিল: **cache** backend হিসেবে, Celery-র **broker** হিসেবে, rate-limit counter
রাখার জায়গা হিসেবে। বেশিরভাগ Django production stack-ই আসলে "Django + PostgreSQL + Redis"। Redis-কে "এটা একটা cache"-এর
চেয়ে একটু বেশি চিনলে আপনি অল্প খরচে অনেক ফিচার বানাতে পারবেন - লাইভ সিট counter, মেয়াদ শেষ হয়ে যাওয়া one-time code,
leaderboard, throttling - আর কোনো key হারিয়ে গেলে বা মেমোরি ভরে গেলে সেগুলো ডিবাগও করতে পারবেন।

## সহজ ব্যাখ্যা

**Redis** হলো একটি in-memory data structure সার্ভার। আপনি নেটওয়ার্কের মাধ্যমে একে ছোট ছোট কমান্ড পাঠান, আর এটি এক
মিলিসেকেন্ডেরও অনেক কম সময়ে উত্তর দেয় - কারণ সব ডেটা থাকে RAM-এ এবং প্রতিটি কমান্ড একটিমাত্র thread-এ একটার পর একটা
চলে (এ কারণেই প্রতিটি কমান্ড **atomic**)।

প্রতিটি মান থাকে একটি **key**-র নিচে (`event:7:seats`-এর মতো একটি স্ট্রিং)। মানটির একটি type থাকে:

| Type | উদাহরণ কমান্ড | Campus Events-এ ব্যবহার |
|---|---|---|
| String | `SET`, `GET`, `INCR`, `SETEX` | cache করা JSON, counter, one-time code |
| Hash | `HSET`, `HGETALL` | ছোট একটি অবজেক্ট: `event:7 -> {title, seats}` |
| List | `LPUSH`, `BRPOP` | সাধারণ queue (Celery ও RQ list ব্যবহার করে) |
| Set | `SADD`, `SISMEMBER` | "যে শিক্ষার্থীরা আগেই রেজিস্ট্রেশন করেছে" |
| Sorted set | `ZINCRBY`, `ZREVRANGE` | leaderboard, timestamp অনুযায়ী নির্ধারিত job |

যেকোনো key-র মেয়াদ শেষ হতে পারে: `EXPIRE key 60` (সেকেন্ড), `PEXPIRE key 60000` (মিলিসেকেন্ড), আর `TTL key` দেখায় কত
সেকেন্ড বাকি আছে (`-1` = কোনো মেয়াদ নেই, `-2` = এমন কোনো key নেই)।

## বাস্তব জীবনের উপমা

PostgreSQL হলো অফিসের **ফাইলের আলমারি**: গোছানো, টেকসই, অফিসিয়াল রেকর্ড - কিন্তু আপনাকে হেঁটে গিয়ে ড্রয়ার খুলতে হয়।
Redis হলো **আপনার ডেস্কের পাশের হোয়াইটবোর্ড**: পড়া ও বদলানো অবিশ্বাস্য রকম দ্রুত, "এই মুহূর্তে কয়টি সিট বাকি" বা
"লাইনে এরপর কে" - এ ধরনের তথ্যের জন্য একদম উপযুক্ত, আর কিছু নোটের পাশে লেখা থাকে "এক ঘণ্টা পরে মুছে ফেলো" (expiry)।
হোয়াইটবোর্ড ভুল করে মুছে গেলে আপনি বিরক্ত হবেন, কিন্তু সর্বনাশ হবে না - আসল তথ্য তো আলমারিতেই আছে।

## ছবিতে ব্যাখ্যা

```text
                 +----------------------- Redis (RAM) ------------------------+
 Django cache -> | campus:1:event:7:v1          "{...json...}"   TTL 300       |
 Celery       -> | celery (list)                [msg, msg, msg]                |
 throttling   -> | throttle_user_42 (string)    "17"             TTL 60        |
 leaderboard  -> | leaderboard:registrations    {hackathon:4, robotics:3}      |
                 +-------------------------------------------------------------+
                   source of truth stays in PostgreSQL
```

## কোড উদাহরণ

ডেভেলপমেন্টের জন্য Redis চালু করুন (সব OS-এ সবচেয়ে সহজ উপায় Docker):

```bash
docker run --name campus-redis -p 6379:6379 -d redis:7-alpine
docker exec -it campus-redis redis-cli
127.0.0.1:6379> SET greeting hello EX 60
127.0.0.1:6379> TTL greeting
127.0.0.1:6379> INCR event:7:views
```

cache, session ও Celery-র জন্য Redis ব্যবহার করা Django settings:

```python norun
# config/settings.py
import os

REDIS_URL = os.environ.get("REDIS_URL", "redis://127.0.0.1:6379")

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": f"{REDIS_URL}/1",
    }
}
SESSION_ENGINE = "django.contrib.sessions.backends.cache"   # sessions in Redis
CELERY_BROKER_URL = f"{REDIS_URL}/0"                       # separate database number
```

cache API যেসব structure সামনে আনে না, সেগুলোর জন্য সরাসরি redis-py ব্যবহার:

```python norun
# events/leaderboard.py
import redis
from django.conf import settings

r = redis.Redis.from_url(f"{settings.REDIS_URL}/2", decode_responses=True)
BOARD = "leaderboard:registrations"


def record_registration(event_id):
    r.zincrby(BOARD, 1, f"event:{event_id}")


def top_events(n=10):
    return r.zrevrange(BOARD, 0, n - 1, withscores=True)


def issue_checkin_code(registration_id, code):
    r.set(f"checkin:{registration_id}", code, ex=600)    # valid for 10 minutes
```

DRF-এর বিল্ট-ইন throttling-ও তার counter গুলো Django cache-এ রাখে - production-এ যা Redis:

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {"anon": "60/min", "user": "600/min"},
}
```

## ধাপে ধাপে বিশ্লেষণ

1. Redis-এ নম্বর দেওয়া logical ডেটাবেস আছে (`/0`, `/1`, `/2`)। broker, cache ও নিজস্ব ডেটার জন্য আলাদা নম্বর ব্যবহার
   করলে cache-এ `FLUSHDB` চালালেও queue-তে থাকা task গুলো মুছে যায় না।
2. `RedisCache` Django 4.0 থেকে বিল্ট-ইন, আর ভেতরে ভেতরে এটি `redis-py` ব্যবহার করে (`pip install redis`)।
3. `SESSION_ENGINE = "...cache"` session গুলো শুধু Redis-এ রাখে - দ্রুত, কিন্তু Redis রিস্টার্ট হলে সবাই লগআউট হয়ে যায়।
   এটা মেনে নেওয়া না গেলে `cached_db` ব্যবহার করুন।
4. `decode_responses=True` দিলে `bytes`-এর বদলে `str` ফেরত আসে।
5. `zincrby` ও `zrevrange` দুটি কমান্ডেই leaderboard তৈরি করে ফেলে; প্রতিটিই atomic।
6. `set(..., ex=600)` এক কমান্ডেই 10 মিনিটের মেয়াদসহ একটি মান রাখে - আলাদা কোনো `EXPIRE` লাগে না, যা মাঝপথে প্রসেস
   crash করলে বাদ পড়ে যেতে পারত।
7. counter নির্ধারিত হার ছাড়িয়ে গেলে DRF throttle `Retry-After` header সহ `429 Too Many Requests` উত্তর দেয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা একটি একটি করে key পড়েছি ও লিখেছি। বাস্তবের খুব পরিচিত একটি সমস্যায় Redis-এর দুটি ধারণা একসাথে লাগে:
একজন শিক্ষার্থী "Register" বাটনে ডাবল-ক্লিক করল এবং দুটি রিকোয়েস্ট প্রায় একই সাথে এসে পৌঁছাল। `SET key value NX EX 10`
("key টি না থাকলেই কেবল সেট করো, আর 10 সেকেন্ড পরে মেয়াদ শেষ করো") একটি স্বল্পস্থায়ী **lock** হিসেবে কাজ করে, আর একটি set
মনে রাখে কে কে আগেই রেজিস্ট্রেশন করেছে। নিচের ছোট্ট `FakeRedis` শুধু এই দুটি কমান্ডের অনুকরণ করে, যাতে সার্ভার ছাড়াই আপনি
লজিকটি রান করতে পারেন।

```python
class FakeRedis:
    def __init__(self):
        self.strings = {}       # key -> (value, expires_at)
        self.sets = {}
        self.now = 0

    def set(self, key, value, nx=False, ex=None):
        old = self.strings.get(key)
        alive = old is not None and (old[1] is None or old[1] > self.now)
        if nx and alive:
            return None         # NX: only set if the key does Not eXist
        self.strings[key] = (value, self.now + ex if ex else None)
        return True

    def sadd(self, key, member):
        members = self.sets.setdefault(key, set())
        added = member not in members
        members.add(member)
        return int(added)


r = FakeRedis()

def register(student, event):
    if not r.set(f"lock:register:{event}:{student}", "1", nx=True, ex=10):
        return "duplicate click ignored"
    added = r.sadd(f"event:{event}:students", student)
    return "registered" if added else "already registered"

print(register("rina", 7))
print(register("rina", 7))
r.now += 11
print(register("rina", 7))
print(register("tom", 7))
```

এখানে নতুন যা আছে:

* `set(..., nx=True, ex=10)` হলো `SET key 1 NX EX 10`-এর redis-py রূপ। key টি যতক্ষণ বেঁচে আছে, প্রথম জন পায় `True`
  আর বাকি সবাই পায় `None` - যাচাই করা আর লেখা ঘটে **একটিমাত্র** atomic কমান্ডে, তাই দুটি worker কখনোই একসাথে `True`
  পেতে পারে না।
* মেয়াদটি হলো নিরাপত্তার জাল: lock নেওয়ার পর worker crash করলেও key টি 10 সেকেন্ড পরে নিজে থেকেই মুছে যায়, ওই
  শিক্ষার্থীকে চিরকালের জন্য আটকে রাখে না।
* member নতুন হলে `SADD` ফেরত দেয় `1`, আর আগে থেকেই set-এ থাকলে `0` - ফলে একটি কমান্ডই রেজিস্ট্রেশনটি সংরক্ষণ করে এবং
  জানিয়ে দেয় এটি পুনরাবৃত্তি ছিল কি না। lock থামায় *ডাবল-ক্লিক*; set থামায় এক মিনিট পরের *দ্বিতীয় চেষ্টা*।
* key-র নামেই তার পরিধি বলা আছে: `lock:register:7:rina` একটি ইভেন্টের জন্য একজন শিক্ষার্থীকেই lock করে, তাই `rina`-র
  কারণে `tom` আটকে যায় না।
* আউটপুট: `registered`, `duplicate click ignored`, তারপর (11 সেকেন্ড পরে, lock-এর মেয়াদ শেষ) `already registered`,
  এবং সবশেষে tom-এর জন্য `registered`।

## সাধারণ ভুলগুলো

* যেসব রেকর্ড হারানো চলবে না, সেগুলোর জন্য **Redis-কে মূল ডেটাবেস হিসেবে ব্যবহার করা**।
* **মেয়াদ ছাড়া key**, যা অনন্তকাল ধরে বাড়তেই থাকে। cache ও সাময়িক ডেটায় TTL দিন, আর শুধু cache-এর জন্য ব্যবহৃত
  instance-এ `allkeys-lru`-র মতো eviction policy সহ `maxmemory` কনফিগার করুন।
* **production-এ `KEYS *`** - সবকিছু স্ক্যান করার সময় এটি সার্ভারকে আটকে রাখে; `SCAN` ব্যবহার করুন।
* atomic কমান্ড (`INCR`, `HINCRBY`, `ZINCRBY`) অথবা Lua script / `MULTI` transaction-এর বদলে **পাইথনে
  read-modify-write** (`GET` তারপর `SET`) করা।
* পাসওয়ার্ড বা firewall ছাড়া **Redis-কে ইন্টারনেটে উন্মুক্ত করে রাখা** - এটি আক্রমণকারীদের খুব পরিচিত লক্ষ্য। একে
  private নেটওয়ার্কে bind করুন।
* **সেকেন্ড আর মিলিসেকেন্ড গুলিয়ে ফেলা** - `EX`/`EXPIRE` সেকেন্ডে কাজ করে, `PX`/`PEXPIRE` মিলিসেকেন্ডে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Redis সার্ভার লাগবে না: কুইজ ও উপরের উদাহরণের মতো প্রতিটি কমান্ডকে পাইথনের dict বা set দিয়ে অনুকরণ
করুন, Playground-এ রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **ভিউ counter।** `incr(key)` লিখুন, যা একটি dict-এ রাখা counter-এ 1 যোগ করে নতুন মানটি ফেরত দেয়। `"event:7:views"`-এর
   জন্য 5 বার এবং `"event:9:views"`-এর জন্য 2 বার কল করুন, তারপর দুটি counter এক লাইনে প্রিন্ট করুন।
   *প্রত্যাশিত:* `5 2`।
2. **কে কে চেক-ইন করেছে?** পাইথনের `set` দিয়ে `SADD` ও `SISMEMBER`-এর অনুকরণ করুন। `"event:7:checked_in"`-এ `rina`,
   `tom`, `rina`, `mita`, `tom` যোগ করুন, তারপর member-এর সংখ্যা এবং `karim` member কি না তা প্রিন্ট করুন।
   *প্রত্যাশিত:* `3 False`।
3. **তিন রকম উত্তরের TTL।** কুইজের `setex`/`ttl` জোড়াটির সাথে একটি সাধারণ `set(key, value)` যোগ করুন, যা key-কে মেয়াদ
   **ছাড়া** রাখে, এবং এমন key-র জন্য `ttl` যেন `-1` ফেরত দেয়। `now=1000`-এ `greeting` মেয়াদ ছাড়া এবং `otp:rina`
   300 সেকেন্ডের জন্য রাখুন। প্রিন্ট করুন `ttl("greeting", 1250)`, `ttl("otp:rina", 1250)` এবং
   `ttl("otp:rina", 1300)`। *প্রত্যাশিত:* `-1 50 -2`।

Docker থাকলে প্রতিটি অনুশীলন `redis-cli`-তে আসল কমান্ড দিয়ে (`INCR`, `SADD`, `SCARD`, `SET ... EX`, `TTL`) আবার করুন -
আসল সার্ভার থেকে একই উত্তর পেলে তবেই কমান্ডগুলো মাথায় গেঁথে যায়।

## ছোট অ্যাসাইনমেন্ট

Docker-এ Redis চালান এবং `redis-cli` ব্যবহার করে Campus Events-এর চেক-ইন মডেল করুন: প্রতিটি রেজিস্ট্রেশনের জন্য 10 মিনিটের
মেয়াদসহ একটি 6 অঙ্কের code রাখুন, প্রতিটি চেক-ইনের জন্য একটি counter বাড়ান, চেক-ইন করা শিক্ষার্থীদের id একটি set-এ যোগ
করুন এবং প্রতিটি ইভেন্টের চেক-ইনের একটি sorted set রাখুন। তারপর Django-তে `record_registration` ও `top_events`
ইমপ্লিমেন্ট করুন এবং একটি API endpoint-এ সেরা তিনটি দেখান।

## সারসংক্ষেপ

* Redis একটি in-memory, single-threaded data structure সার্ভার: প্রতিটি কমান্ড atomic এবং খুব দ্রুত।
* String, hash, list, set ও sorted set দিয়ে counter, অবজেক্ট, queue, membership ও ranking - সবই সামলানো যায়।
* সাময়িক key-তে মেয়াদ দিন (`EX` সেকেন্ড, `PX` মিলিসেকেন্ড); আসল তথ্য (source of truth) PostgreSQL-এ রাখুন।
* Django cache, session, Celery ও DRF throttling-এর জন্য Redis ব্যবহার করে; বাকি সবকিছুর জন্য redis-py।
* এরপর: পুরো API-কে আত্মবিশ্বাসের সাথে **টেস্ট** করা।
