---
id: dj-redis
title: "Redis for Django Developers"
module: dj-redis
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-celery]
objectives:
  - Explain what Redis is and why it is fast, and where it fits next to PostgreSQL in a Django stack.
  - Use the core data types - strings, hashes, lists, sets and sorted sets - and key expiry (EXPIRE/TTL).
  - Use Redis from Django as the cache backend, Celery broker and session store, and from redis-py directly.
  - Build atomic counters, rate limiters and leaderboards, and know Redis's durability trade-offs.
challenges: [dj-redis-ch-rate-limiter]
quiz:
  - type: choice
    question: Two Gunicorn workers increment the same counter at the same time. Why is INCR safe while GET-then-SET is not?
    options:
      - "INCR is faster"
      - "Redis executes each command atomically on a single thread, so INCR reads and writes in one step; GET-then-SET can interleave and lose an update"
      - "GET is cached"
      - "SET does not work on numbers"
    answer: 1
    explanation: Two clients can both GET 5 and both SET 6. INCR performs the read-modify-write inside Redis as one atomic command.
  - type: choice
    question: Which Redis data type fits "top 10 events by number of registrations"?
    options: ["String", "List", "Set", "Sorted set (ZINCRBY / ZREVRANGE)"]
    answer: 3
    explanation: A sorted set keeps members ordered by score; ZINCRBY adds to a score and ZREVRANGE returns the highest scores first.
  - type: output
    question: This imitates SET with an expiry and TTL. What does it print?
    code: |
      store = {}
      def setex(key, seconds, value, now):
          store[key] = (value, now + seconds)
      def ttl(key, now):
          if key not in store or store[key][1] <= now:
              return -2
          return store[key][1] - now
      setex("otp:rina", 300, "4821", now=1000)
      print(ttl("otp:rina", 1100), ttl("otp:rina", 1300), ttl("otp:tom", 1000))
    answer: "200 -2 -2"
    explanation: TTL returns the remaining seconds, and -2 when the key does not exist (or has expired). Real Redis returns -1 for a key without expiry.
  - type: choice
    question: Which statement about Redis persistence is correct?
    options:
      - "Redis never writes to disk"
      - "Redis keeps data in memory and can persist with RDB snapshots and/or an append-only file; still, treat a cache instance as disposable and keep the source of truth in your database"
      - "Redis is a drop-in replacement for PostgreSQL"
      - "Redis writes every command to disk before replying, by default"
    answer: 1
    explanation: Redis is memory-first. RDB and AOF reduce data loss, but for most Django apps Redis holds caches, queues and counters, not the primary records.
  - type: output
    question: This imitates a fixed-window rate limiter built on INCR (3 requests per 60 seconds). What does it print?
    code: |
      counts = {}
      def incr(key):
          counts[key] = counts.get(key, 0) + 1
          return counts[key]

      def allowed(user, now, limit=3, window=60):
          key = f"throttle:{user}:{now // window}"
          return incr(key) <= limit

      results = [allowed("rina", t) for t in (5, 20, 40, 55, 61)]
      print(results.count(True), results[3], results[4])
    answer: "4 False True"
    explanation: Seconds 5, 20, 40 and 55 all fall in window 0, so the counter reaches 4 and the fourth request is refused. Second 61 belongs to window 1, which has its own key starting at 1, so it is allowed - four requests pass in total.
  - type: choice
    question: A student double-clicks "Register" and two requests arrive at two workers at the same moment. Which single command lets exactly one of them continue?
    options:
      - "GET lock:register:7:rina, and SET it if the answer is empty"
      - "SET lock:register:7:rina 1 NX EX 10 - only the first caller gets OK, and the key cleans itself up after 10 seconds"
      - "EXPIRE lock:register:7:rina 10"
      - "KEYS lock:register:*"
    answer: 1
    explanation: SET with NX writes only when the key does not exist, and because one Redis command is atomic the two workers cannot both succeed. GET-then-SET leaves a gap in which both see "empty". EX makes sure a crashed worker cannot leave the lock behind forever.
exercise:
  prompt: >
    The registration leaderboard below imitates a Redis sorted set (`ZINCRBY` then `ZREVRANGE 0 2 WITHSCORES`). It
    prints the three events with the **fewest** registrations. Fix it so it prints the top three, highest score first.
  language: python
  starter: |
    scores = {}

    def zincrby(key, amount, member):
        scores[member] = scores.get(member, 0) + amount

    for event in ["robotics", "career", "robotics", "poetry", "hackathon",
                  "robotics", "career", "hackathon", "hackathon", "hackathon"]:
        zincrby("leaderboard:registrations", 1, event)

    top = sorted(scores.items(), key=lambda item: item[1])[:3]
    for rank, (member, score) in enumerate(top, start=1):
        print(rank, member, score)
  expectedOutput: |
    1 hackathon 4
    2 robotics 3
    3 career 2
  hint: Sort by score in descending order (reverse=True or a negative key) before taking the first three.
  solution: |
    scores = {}

    def zincrby(key, amount, member):
        scores[member] = scores.get(member, 0) + amount

    for event in ["robotics", "career", "robotics", "poetry", "hackathon",
                  "robotics", "career", "hackathon", "hackathon", "hackathon"]:
        zincrby("leaderboard:registrations", 1, event)

    top = sorted(scores.items(), key=lambda item: item[1], reverse=True)[:3]
    for rank, (member, score) in enumerate(top, start=1):
        print(rank, member, score)
---

## Why it matters

In the last three modules Redis appeared everywhere: as the **cache** backend, as the Celery **broker**, as the
place for rate-limit counters. Most Django production stacks are "Django + PostgreSQL + Redis". Knowing Redis beyond
"it is a cache" lets you build features cheaply - live seat counters, one-time codes that expire, leaderboards,
throttling - and lets you debug them when a key is missing or memory fills up.

## The simple explanation

**Redis** is an in-memory data structure server. You send it short commands over the network and it answers in
well under a millisecond, because all data lives in RAM and each command runs on a single thread, one after another
(which also makes each command **atomic**).

Every value lives under a **key** (a string such as `event:7:seats`). The value has a type:

| Type | Example commands | Campus Events use |
|---|---|---|
| String | `SET`, `GET`, `INCR`, `SETEX` | cached JSON, counters, one-time codes |
| Hash | `HSET`, `HGETALL` | a small object: `event:7 -> {title, seats}` |
| List | `LPUSH`, `BRPOP` | simple queues (Celery and RQ use lists) |
| Set | `SADD`, `SISMEMBER` | "students who already registered" |
| Sorted set | `ZINCRBY`, `ZREVRANGE` | leaderboards, scheduled jobs by timestamp |

Any key can expire: `EXPIRE key 60` (seconds), `PEXPIRE key 60000` (milliseconds), and `TTL key` shows the remaining
seconds (`-1` = no expiry, `-2` = no such key).

## Real-world analogy

PostgreSQL is the **filing cabinet** in the office: organised, durable, the official record - but you walk to it
and open drawers. Redis is the **whiteboard next to your desk**: incredibly quick to read and update, perfect for
"seats left right now" or "who is next in the queue", and some notes are written with a reminder to wipe them
after an hour (expiry). If the whiteboard is accidentally wiped you are annoyed, not ruined - the cabinet still
has the truth.

## Visual explanation

```text
                 +----------------------- Redis (RAM) ------------------------+
 Django cache -> | campus:1:event:7:v1          "{...json...}"   TTL 300       |
 Celery       -> | celery (list)                [msg, msg, msg]                |
 throttling   -> | throttle_user_42 (string)    "17"             TTL 60        |
 leaderboard  -> | leaderboard:registrations    {hackathon:4, robotics:3}      |
                 +-------------------------------------------------------------+
                   source of truth stays in PostgreSQL
```

## Code example

Start Redis for development (Docker is the easiest way on every OS):

```bash
docker run --name campus-redis -p 6379:6379 -d redis:7-alpine
docker exec -it campus-redis redis-cli
127.0.0.1:6379> SET greeting hello EX 60
127.0.0.1:6379> TTL greeting
127.0.0.1:6379> INCR event:7:views
```

Django settings that use Redis for cache, sessions and Celery:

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

Using redis-py directly for structures the cache API does not expose:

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

DRF's built-in throttling also stores its counters in the Django cache - Redis in production:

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

## Step-by-step walkthrough

1. Redis has numbered logical databases (`/0`, `/1`, `/2`). Using different numbers for broker, cache and custom
   data keeps `FLUSHDB` on the cache from deleting queued tasks.
2. `RedisCache` is built into Django since 4.0 and uses `redis-py` under the hood (`pip install redis`).
3. `SESSION_ENGINE = "...cache"` stores sessions only in Redis - fast, but a Redis restart logs everyone out. Use
   `cached_db` if that is unacceptable.
4. `decode_responses=True` returns `str` instead of `bytes`.
5. `zincrby` and `zrevrange` implement the leaderboard in two commands; each is atomic.
6. `set(..., ex=600)` stores a value with a 10-minute expiry in one command - no separate `EXPIRE` that could be
   skipped if the process crashes in between.
7. DRF throttles answer `429 Too Many Requests` with a `Retry-After` header when the counter exceeds the rate.

## Another worked example

The first example read and wrote keys one at a time. A very common real problem needs two Redis ideas together: a
student double-clicks "Register" and two requests arrive almost at once. `SET key value NX EX 10` ("set only if it
does not exist, and expire after 10 seconds") works as a short **lock**, and a set remembers who is already
registered. The tiny `FakeRedis` below imitates just those two commands so you can run the logic without a server.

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

What is new here:

* `set(..., nx=True, ex=10)` is the redis-py spelling of `SET key 1 NX EX 10`. It returns `True` for the first
  caller and `None` for everyone else while the key is alive - check and write happen in **one** atomic command,
  so two workers can never both get `True`.
* The expiry is the safety net: if the worker crashes after taking the lock, the key disappears by itself after 10
  seconds instead of blocking that student forever.
* `SADD` returns `1` when the member is new and `0` when it was already in the set, so one command both stores the
  registration and tells you whether it was a repeat. The lock stops the *double click*; the set stops the *second
  visit* a minute later.
* The key names carry the scope: `lock:register:7:rina` locks one student for one event, so `tom` is not blocked by
  `rina`.
* Output: `registered`, `duplicate click ignored`, then (11 seconds later, the lock has expired)
  `already registered`, and finally `registered` for tom.

## Common mistakes

* **Treating Redis as the primary database** for records you cannot lose.
* **Keys without expiry** that grow forever. Set a TTL on caches and temporary data and configure `maxmemory` with
  an eviction policy such as `allkeys-lru` for cache-only instances.
* **`KEYS *` in production** - it blocks the server while it scans everything; use `SCAN`.
* **Read-modify-write in Python** (`GET` then `SET`) instead of atomic commands (`INCR`, `HINCRBY`, `ZINCRBY`) or a
  Lua script / `MULTI` transaction.
* **Exposing Redis to the internet** without a password or firewall - it is a well-known attack target. Bind it to a
  private network.
* **Confusing seconds and milliseconds** - `EX`/`EXPIRE` use seconds, `PX`/`PEXPIRE` milliseconds.

## Try it yourself

Three short drills. You do not need a Redis server: imitate each command with a Python dict or set, as the quiz
and the example above do, run it in the Playground and compare with the expected result.

1. **View counter.** Write `incr(key)` that adds 1 to a counter stored in a dict and returns the new value. Call it
   5 times for `"event:7:views"` and 2 times for `"event:9:views"`, then print both counters on one line.
   *Expected:* `5 2`.
2. **Who checked in?** Imitate `SADD` and `SISMEMBER` with a Python `set`. Add `rina`, `tom`, `rina`, `mita`, `tom`
   to `"event:7:checked_in"`, then print the number of members and whether `karim` is a member.
   *Expected:* `3 False`.
3. **TTL with three answers.** Extend the `setex`/`ttl` pair from the quiz with a plain `set(key, value)` that stores
   a key **without** expiry, and make `ttl` return `-1` for such a key. At `now=1000` store `greeting` without
   expiry and `otp:rina` for 300 seconds. Print `ttl("greeting", 1250)`, `ttl("otp:rina", 1250)` and
   `ttl("otp:rina", 1300)`. *Expected:* `-1 50 -2`.

If you have Docker, repeat each drill in `redis-cli` with the real commands (`INCR`, `SADD`, `SCARD`, `SET ... EX`,
`TTL`) - seeing the same answers from the real server is what makes the commands stick.

## Mini assignment

Run Redis in Docker and, using `redis-cli`, model the Campus Events check-in: store a 6-digit code per registration
with a 10-minute expiry, increment a counter for each check-in, add checked-in student ids to a set and keep a sorted
set of check-ins per event. Then implement `record_registration` and `top_events` in Django and show the top three on
an API endpoint.

## Summary

* Redis is an in-memory, single-threaded data structure server: every command is atomic and very fast.
* Strings, hashes, lists, sets and sorted sets cover counters, objects, queues, membership and rankings.
* Expire temporary keys (`EX` seconds, `PX` milliseconds); keep the source of truth in PostgreSQL.
* Django uses Redis for cache, sessions, Celery and DRF throttling; redis-py for everything else.
* Next: **testing** the whole API with confidence.
