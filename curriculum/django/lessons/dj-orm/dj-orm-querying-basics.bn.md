---
title: "ORM-এর মূল বিষয়: row তৈরি ও query করা"
objectives:
  - Model.objects দিয়ে row তৈরি, পড়া, হালনাগাদ ও মোছা।
  - filter(), exclude(), order_by() ও slicing chain করা, এবং QuerySet কেন lazy তা ব্যাখ্যা করা।
  - __gte, __icontains ও __in এর মতো field lookup ব্যবহার করা।
  - get() আর filter().first()-এর পার্থক্য বোঝা এবং DoesNotExist / MultipleObjectsReturned সামলানো।
quiz:
  - question: "এই লাইনটি কখন ডেটাবেসে যায়? `qs = Event.objects.filter(is_published=True).order_by(\"starts_at\")`"
    options:
      - "সাথে সাথে, filter-এর জন্য একবার ও order_by-এর জন্য একবার"
      - "সাথে সাথে, একবার"
      - "এখনো না - কেবল qs evaluate হলে, যেমন লুপ চালালে, step সহ slice করলে, len() বা list() করলে"
      - "কখনোই না; start-up এর সময়ই QuerySet মেমোরিতে cache হয়ে থাকে"
    explanation: QuerySet lazy। chain করলে শুধু query-টি গঠিত হয়; evaluate হলে একটি SQL statement চলে।
  - question: Event.objects.get(slug="ai-meetup") কোনো row পেল না। কী হবে?
    options: ["None রিটার্ন করে", "Event.DoesNotExist তোলে", "ফাঁকা একটি QuerySet রিটার্ন করে", "row-টি তৈরি করে"]
    explanation: get() ঠিক একটি row আশা করে। শূন্য row হলে DoesNotExist, দুই বা তার বেশি হলে MultipleObjectsReturned। এর বদলে filter(...).first() রিটার্ন করে None।
  - question: এটি কী প্রিন্ট করে?
    explanation: এটি হাতে লেখা filter(capacity__gte=100).order_by("-capacity")।
  - question: কোন lookup এমন ইভেন্ট খুঁজে বের করে যার title-এ যেকোনো হাতের অক্ষরে "python" আছে?
    options: ["title__contains=\"python\"", "title__icontains=\"python\"", "title=\"%python%\"", "title__startswith=\"python\""]
    explanation: শুরুর i মানে case-insensitive। বেশিরভাগ ডেটাবেসে contains case-sensitive।
  - question: এটি কী প্রিন্ট করে?
    explanation: query-র রেসিপি হাতে রাখতে কোনো খরচ নেই; চালালেই তবে গোনা শুরু - ঠিক evaluate না হওয়া QuerySet-এর মতো।
  - question: এটি কী প্রিন্ট করে?
    explanation: QuerySet-এর slicing একই সংখ্যা ব্যবহার করে। qs[:3] হয় LIMIT 3 আর qs[3:6] হয় LIMIT 3 OFFSET 3, তাই ডেটাবেস শুধু সেই row-গুলোই রিটার্ন করে।
  - question: আপনার শুধু জানা দরকার অন্তত একটি published ইভেন্ট আছে কিনা। কোনটি সবচেয়ে ভালো?
    options:
      - "len(Event.objects.filter(is_published=True)) > 0"
      - "Event.objects.filter(is_published=True).exists()"
      - "list(Event.objects.filter(is_published=True))"
      - "Event.objects.get(is_published=True)"
    explanation: exists() row লোড না করেই ডেটাবেসকে হ্যাঁ/না জিজ্ঞেস করে। len() ও list() প্রতিটি row লোড করে, আর একাধিক থাকলে get() error তোলে।
exercise:
  prompt: >
    নিচের খুদে `QuerySet` ক্লাসটি হুবহু মিল দিয়ে `filter()` সমর্থন করে। `exclude(**kwargs)` (যেসব row সব শর্ত মেলে **না**
    সেগুলো রাখুন) এবং `order_by(field)` যোগ করুন, যেখানে শুরুতে `-` মানে বড় থেকে ছোট। chain করা যায় বলে প্রতিটি মেথডকে
    একটি **নতুন** QuerySet রিটার্ন করতে হবে। তখন প্রোগ্রামটি প্রত্যাশিত title-গুলো প্রিন্ট করবে।
  hint: exclude হলো _match-এর আগে `not` বসানো filter। order_by-এর জন্য field.lstrip("-") দিয়ে "-" ছেঁটে ফেলুন এবং sorted()-এ reverse=field.startswith("-") দিন।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার model টেবিল বর্ণনা করে; সেগুলো আসলে ব্যবহার করেন **ORM** (object-relational mapper) দিয়ে। Campus Events-এর প্রতিটি পেজ
ডেটাবেসকে কিছু না কিছু জিজ্ঞেস করে: "published ইভেন্ট, সবার আগে যেটি হবে সেটি প্রথমে", "এই slug-এর ইভেন্ট", "কতজন রেজিস্টার
করেছে"। ORM থাকলে প্রশ্নগুলো লেখেন পাইথনে, Django আপনার ডেটাবেসের জন্য (development-এ SQLite, production-এ PostgreSQL) সঠিক,
parameterised SQL লেখে এবং ফেরত দেয় model অবজেক্ট। আপনার পাইথন কোন SQL তৈরি করে - এবং কখন চলে - তা জানাই দ্রুত সাইট আর ধীর
সাইটের পার্থক্য।

## সহজ ব্যাখ্যা

প্রতিটি model পায় `objects` নামের একটি **manager**। query-র প্রবেশদ্বার এটিই:

| আপনি লেখেন | অর্থ |
|---|---|
| `Event.objects.all()` | সব row |
| `Event.objects.filter(is_published=True)` | সব শর্ত মেলে এমন row (SQL-এর `WHERE`) |
| `Event.objects.exclude(capacity__lt=10)` | যেসব row *মেলে না* |
| `.order_by("starts_at")` / `.order_by("-starts_at")` | ছোট থেকে বড় / বড় থেকে ছোট |
| `[:5]` | `LIMIT 5` |
| `Event.objects.get(slug="ai-meetup")` | ঠিক একটি অবজেক্ট, নইলে exception |
| `.first()`, `.count()`, `.exists()` | একটি অবজেক্ট বা `None`, একটি সংখ্যা, একটি boolean |

`filter`, `exclude` ও `order_by` রিটার্ন করে একটি **QuerySet** - এমন query-র বর্ণনা যা এখনো চলেনি। আপনি chain করেই যেতে পারেন।
SQL চলে কেবল যখন আপনি **evaluate** করেন: তার উপর লুপ চালান, `list()`, `len()`, `bool()` কল করেন, অথবা একটিমাত্র আইটেম চান।

শর্ত লেখা হয় **field lookup** দিয়ে: `field__lookup=value`। `capacity__gte=100` মানে `capacity >= 100`;
`title__icontains="ai"` হলো case-insensitive "contains"; আরও আছে `starts_at__year=2026`, `slug__in=[...]`,
`description__isnull=True` এবং অনেক কিছু। শুধু `field=value` মানে `field__exact=value`।

## বাস্তব জীবনের উপমা

QuerySet হলো লাইব্রেরি ডেস্কে পূরণ করা একটি অনুরোধ স্লিপ: "রোবোটিক্সের বই, 2020-এর পরে প্রকাশিত, নতুনগুলো আগে, শুধু প্রথম
পাঁচটি"। স্লিপে আরও শর্ত লিখতে কোনো খরচ নেই, লাইব্রেরিয়ান এখনো কোথাও হাঁটেননি। আপনি স্লিপটি তার হাতে দিলে (evaluate) তবেই তিনি
তাকের কাছে যান - একবার - এবং ফিরে আসেন স্লিপে যা লেখা ঠিক তাই নিয়ে।

## কোড উদাহরণ

`python manage.py shell`-এ এগুলো চেষ্টা করুন:

```python norun
from django.utils import timezone
from events.models import Event, Venue

# CREATE
hall = Venue.objects.create(name="Main Hall", building="A", capacity=300)
event = Event(title="AI Meetup", slug="ai-meetup", venue=hall,
              starts_at=timezone.now(), organizer_id=1)
event.save()                                   # INSERT

# READ
upcoming = (Event.objects
            .filter(is_published=True, starts_at__gte=timezone.now())
            .exclude(title__icontains="cancelled")
            .order_by("starts_at"))[:10]
print(upcoming.query)                          # the SQL, without running it
for e in upcoming:                             # SQL runs here, once
    print(e.title, e.starts_at)

one = Event.objects.get(slug="ai-meetup")      # DoesNotExist / MultipleObjectsReturned
maybe = Event.objects.filter(slug="nope").first()   # None

# UPDATE
one.capacity = 80
one.save(update_fields=["capacity"])           # UPDATE one row
Event.objects.filter(venue=hall).update(is_published=True)   # one UPDATE for many rows

# DELETE
Event.objects.filter(slug="old-party").delete()
```

একই "এখন গড়ো, পরে চালাও" আচরণ সাদা পাইথনে, চলা "SQL" গোনার একটি counter সহ:

```python
class LazyQuery:
    executed = 0

    def __init__(self, rows, steps=()):
        self.rows, self.steps = rows, steps

    def filter(self, **cond):
        step = lambda rs: [r for r in rs if all(r[k] == v for k, v in cond.items())]
        return LazyQuery(self.rows, self.steps + (step,))

    def order_by(self, field):
        step = lambda rs: sorted(rs, key=lambda r: r[field.lstrip("-")], reverse=field.startswith("-"))
        return LazyQuery(self.rows, self.steps + (step,))

    def __iter__(self):
        LazyQuery.executed += 1          # evaluation = one round trip to the database
        result = self.rows
        for step in self.steps:
            result = step(result)
        return iter(result)

events = [
    {"title": "AI Meetup", "capacity": 120, "is_published": True},
    {"title": "Robot Race", "capacity": 40, "is_published": True},
    {"title": "Secret Draft", "capacity": 10, "is_published": False},
]
qs = LazyQuery(events).filter(is_published=True).order_by("-capacity")
print("queries so far:", LazyQuery.executed)
print([e["title"] for e in qs])
print("queries so far:", LazyQuery.executed)
```

## ধাপে ধাপে বিশ্লেষণ

1. `Venue.objects.create(...)` এক কলেই অবজেক্ট বানায় ও save করে (`INSERT`)।
2. শুধু `Event(...)` একটি পাইথন অবজেক্ট বানায়; `save()` সেটি লেখে। বিদ্যমান row-র বেলায় `save()` হয়ে যায় `UPDATE`;
   `update_fields` সেটিকে শুধু বদলানো column-গুলোতে সীমিত রাখে।
3. `upcoming` chain-টি `WHERE ... AND NOT (... LIKE ...) ORDER BY ... LIMIT 10` সহ একটি query গড়ে।
   `print(upcoming.query)` সেটি না চালিয়েই দেখায়।
4. `for` লুপ QuerySet-টি evaluate করে: একটি SQL statement, ফলাফল সেই QuerySet অবজেক্টে cache হয়।
5. `get()` হলো "অবশ্যই ঠিক একটি থাকবে" পরিস্থিতির জন্য (unique slug); "হয়তো একটিও নেই" স্বাভাবিক হলে `filter().first()` ব্যবহার
   করুন।
6. `QuerySet.update()` ও `QuerySet.delete()` এক statement-এ অনেক row নিয়ে কাজ করে - এরা প্রতিটি অবজেক্টের `save()` মেথড ডাকে না।
7. সাদা পাইথনের model-এ `filter` ও `order_by` কেবল ধাপগুলো টুকে রাখে; list comprehension যখন query-টির উপর লুপ চালায়, তখনই counter
   0 থেকে 1 হয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি দেখিয়েছে query **কখন** চলে। এটি দেখায় **কী** পাঠানো হয়। এটি `capacity__gte=100` এর মতো keyword lookup-কে
placeholder-সহ SQL-এ পরিণত করে - যে কাজটি ORM আপনার হয়ে করে - এবং আসল একটি SQLite ডেটাবেসে চালায়।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE event (title TEXT, capacity INTEGER)")
db.executemany("INSERT INTO event VALUES (?, ?)",
               [("AI Meetup", 120), ("Robot Race", 40), ("Python Night", 200)])

LOOKUPS = {
    "exact": ("= ?", lambda v: v),
    "gte": (">= ?", lambda v: v),
    "lt": ("< ?", lambda v: v),
    "icontains": ("LIKE ?", lambda v: f"%{v}%"),     # SQLite LIKE ignores ASCII case
}

def filter_events(**conditions):
    clauses, params = [], []
    for key, value in conditions.items():
        field, _, lookup = key.partition("__")
        operator, prepare = LOOKUPS[lookup or "exact"]
        clauses.append(f"{field} {operator}")
        params.append(prepare(value))
    sql = "SELECT title FROM event WHERE " + " AND ".join(clauses) + " ORDER BY title"
    print(sql, params)
    return [row[0] for row in db.execute(sql, params)]

print(filter_events(capacity__gte=100))
print(filter_events(title__icontains="python", capacity__lt=500))
print(filter_events(title="'; DROP TABLE event; --"))
print(db.execute("SELECT COUNT(*) FROM event").fetchone()[0])
```

এখানে নতুন যা আছে:

* `partition("__")` `capacity__gte`-কে field ও lookup-এ ভাগ করে; `__` ছাড়া key মানে `exact`।
* SQL-এর লেখা আর মানগুলো আলাদা আলাদা যায়। প্রথম কলটি প্রিন্ট করে
  `SELECT title FROM event WHERE capacity >= ? ORDER BY title [100]` এবং তারপর `['AI Meetup', 'Python Night']`। দুটি শর্ত
  `AND` দিয়ে জোড়া হয় এবং দ্বিতীয় ফলাফল `['Python Night']`।
* ক্ষতিকর title-টি কেবল একটি মান, তাই কিছুর সাথে মেলে না (`[]`) এবং টেবিল অক্ষত থাকে: শেষ লাইনটি `3`। ORM ঠিক এভাবেই আপনাকে
  SQL injection থেকে রক্ষা করে।
* আসল কোনো library কখনো ব্যবহারকারীর ইনপুট থেকে **field-এর নাম** বানাবে না, কারণ সেগুলো SQL লেখার ভেতরে বসে। Django প্রতিটি
  field-এর নাম model-এর সাথে মিলিয়ে দেখে এবং অজানা নামে `FieldError` তোলে।

## সাধারণ ভুলগুলো

* **`get()` `None` রিটার্ন করবে ভাবা।** এটি exception তোলে; view-তে `get_object_or_404` ব্যবহার করুন।
* **lookup-এ SQL-এর মতো `=` বা `>` দিয়ে তুলনা:** `filter(capacity > 100)` একটি পাইথন error। লিখুন `capacity__gt=100`।
* **দুবার evaluate করা।** `if qs.count(): for e in qs:` দুটি query চালায়; `if qs:`-এর পর লুপ দিলে cache আবার ব্যবহৃত হয়। row যখন
  কখনোই লাগবে না তখন `.exists()` ব্যবহার করুন।
* **`save()` ভুলে যাওয়া।** `event.title` বদলালে save না করা পর্যন্ত ডেটাবেসে কিছুই হয় না।
* **naive datetime ব্যবহার।** `USE_TZ = True` (ডিফল্ট) থাকলে `datetime.now()` নয়, `django.utils.timezone.now()` ব্যবহার করুন, নইলে
  Django naive datetime নিয়ে সতর্ক করে।
* **negative indexing।** `qs[-1]` সমর্থিত নয়; ব্যবহার করুন `order_by("-field").first()` বা `.last()`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **আরও একটি lookup।** `LOOKUPS`-এ `gt` যোগ করে `filter_events(capacity__gt=120)` প্রিন্ট করুন।
   *প্রত্যাশিত:* SQL লাইনটি, তারপর `['Python Night']`।
2. **প্রথমটি অথবা None।** `first(rows)` লিখুন, যা প্রথম আইটেম বা `None` রিটার্ন করে, এবং `[]` ও `["a", "b"]`-এর জন্য এক লাইনে
   প্রিন্ট করুন। *প্রত্যাশিত:* `None a`।
3. **কড়া get।** `get(rows)` লিখুন, যা একমাত্র আইটেমটি রিটার্ন করে, ফাঁকা লিস্টে `LookupError("does not exist")` এবং দুই বা তার
   বেশি হলে `LookupError("multiple objects")` তোলে। `try`-এর ভেতরে `[]` দিয়ে কল করে message প্রিন্ট করুন।
   *প্রত্যাশিত:* `does not exist`।

কোনো query অদ্ভুত কিছু রিটার্ন করলে ডেটা দেখার আগে SQL ও parameter প্রিন্ট করুন - Django-তে সেটি
`print(queryset.query)`।

## ছোট অ্যাসাইনমেন্ট

Django shell-এ দুটি venue ও পাঁচটি ইভেন্ট তৈরি করুন (দুটি unpublished)। query লিখুন: শুরুর সময় অনুযায়ী সাজানো published ইভেন্ট;
"Main Hall"-এ অন্তত 100 capacity-র ইভেন্ট; যেকোনো হাতের অক্ষরে title-এ "night" আছে এমন ইভেন্ট; এবং unpublished ইভেন্টের সংখ্যা।
প্রতিটি evaluate করার আগে `.query` প্রিন্ট করে SQL-টি পাইথনের সাথে মিলিয়ে দেখুন। রান-যোগ্য উদাহরণে একটি `exclude()` ধাপ যোগ করুন
এবং যাচাই করুন counter এখনো মাত্র একবার execution দেখাচ্ছে।

## সারসংক্ষেপ

* `Model.objects` হলো প্রবেশদ্বার: `all`, `filter`, `exclude`, `order_by`, `get`, `create`, `update`, `delete`।
* QuerySet lazy ও chain করা যায়; QuerySet evaluate হলে SQL একবার চলে।
* field lookup (`__gte`, `__icontains`, `__in`, `__year`...) শর্ত প্রকাশ করে; সাধারণ `=` মানে `exact`।
* শূন্য বা একাধিক row-তে `get()` exception তোলে; `filter().first()` রিটার্ন করে `None`।
* এরপর query-র বন্যায় না ভেসে model-গুলোর মধ্যকার সম্পর্ক অনুসরণ করবেন।
