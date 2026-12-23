---
title: "Search: SearchFilter, Ordering এবং Full-Text Search"
objectives:
  - DRF এর SearchFilter ও search_fields দিয়ে একটি ViewSet এ free-text search যোগ করা।
  - একাধিক শব্দের search এ কোন কোন row মিলবে তা আগে থেকে বলতে পারা (শব্দগুলোর মধ্যে AND, ফিল্ডগুলোর মধ্যে OR)।
  - "^, = ও $ prefix ব্যবহার করা এবং relation পেরিয়ে search করা।"
  - কখন PostgreSQL full-text search বা আলাদা search engine এ যেতে হবে তা জানা।
quiz:
  - question: "search_fields = [\"title\", \"venue__name\"] এবং ক্লায়েন্ট পাঠাল ?search=main fair। কোন ইভেন্টটি মিলবে?"
    options:
      - "যেকোনো ইভেন্ট যার title বা venue তে 'main' আছে অথবা 'fair' আছে"
      - "এমন ইভেন্ট যেখানে প্রতিটি শব্দ ('main' এবং 'fair') title অথবা venue এর নামে আছে"
      - "শুধু সেই ইভেন্ট যার title হুবহু 'main fair'"
      - "শুধু সেসব ইভেন্ট যাদের title এ 'main fair' কথাটি একসাথে আছে"
    explanation: SearchFilter কুয়েরিটিকে term এ ভাগ করে। প্রতিটি term কে অন্তত একটি ফিল্ডে মিলতে হবে - term গুলোর মধ্যে AND, ফিল্ডগুলোর মধ্যে OR।
  - question: "search_fields = [\"^title\"] এ prefix টি কী বদলে দেয়?"
    options: ["case-sensitive মিল", "icontains এর বদলে istartswith", "হুবহু মিল", "regular expression দিয়ে মিল"]
    explanation: "^ = istartswith, = = iexact, $ = iregex, @ = full-text search (শুধু PostgreSQL)। prefix না থাকলে = icontains।"
  - question: SearchFilter যেভাবে term আলাদা করে, এটি তারই অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: কমা ও whitespace দুটোই term আলাদা করে; খালি টুকরোগুলো বাদ যায়, আর মেলানো হয় case-insensitive ভাবে।
  - question: "\"registrations__student__username\" এর মতো বহু-মানের relation পেরিয়ে search করলে একই ইভেন্ট একাধিকবার আসতে পারে কেন?"
    options:
      - "কারণ SearchFilter এ বাগ আছে"
      - "কারণ JOIN প্রতিটি মিলে যাওয়া registration এর জন্য একটি করে row তৈরি করে; এ ক্ষেত্রে duplicate সরাতে DRF distinct() যোগ করে"
      - "কারণ search কুয়েরিসেটকে উপেক্ষা করে"
      - "pagination এর কারণে"
    explanation: to-many relation এ JOIN করলে row এর সংখ্যা বহুগুণ হয়ে যায়। SearchFilter to-many lookup চিনে নিয়ে distinct() প্রয়োগ করে, বড় টেবিলে যার একটা খরচ আছে।
  - question: "প্রথম লিস্টটি \"title\" (icontains) এর, দ্বিতীয়টি \"^title\" (istartswith) এর অনুকরণ। এটি কী প্রিন্ট করে?"
    explanation: "robot শব্দটি আছে Robotics Fair, Microbots Demo ও Robot Wars এর ভেতরে, কিন্তু এটি দিয়ে শুরু হয় শুধু Robotics Fair ও Robot Wars। ^ prefix কম, কিন্তু বেশি নির্ভুল ফলাফল দেয়।"
  - question: "search_fields = [\"title\", \"=category\"] এবং একটি ইভেন্টের category হলো \"arts\"। একজন ব্যবহারকারী ?search=art পাঠালেন, আর শব্দটি title এ নেই। ইভেন্টটি পাওয়া যায় না কেন?"
    options:
      - "কারণ = থাকায় category এর lookup হয় iexact, তাই term টিকে পুরো মান 'arts' এর সমান হতে হবে"
      - "কারণ SearchFilter case-sensitive"
      - "কারণ search term এ কমপক্ষে চারটি অক্ষর থাকতে হয়"
      - "কারণ term টি quote এর ভেতরে না থাকলে = ফিল্ডগুলো উপেক্ষা করা হয়"
    explanation: "= prefix ওই ফিল্ডটিকে icontains থেকে iexact এ বদলে দেয়। 'art' হলো 'arts' এর একটি অংশমাত্র, তাই category মেলে না; ব্যবহারকারীকে পুরো কোডটি টাইপ করতে হবে, নয়তো আপনাকে prefix টি বাদ দিতে হবে।"
exercise:
  prompt: >
    এই search ফাংশনটির আচরণ DRF এর SearchFilter এর মতো হওয়ার কথা: কুয়েরিটিকে শব্দে ভাগ করবে এবং একটি ইভেন্ট তখনই
    রাখবে যখন **প্রতিটি** শব্দ (case-insensitive ভাবে) তার title **অথবা** venue তে আছে। এখন এটি পুরো কথাটিকে
    একসাথে শুধু title এর ভেতরে খোঁজে। ঠিক করুন।
  hint: কুয়েরিটিকে শব্দে ভাগ করুন, তারপর ব্যবহার করুন all(any(word in field.lower() for field in (title, venue)) for word in words)।
---

## কেন এটা গুরুত্বপূর্ণ

ক্লায়েন্ট যখন সুনির্দিষ্ট শর্ত জানে - কোনো venue এর id, তারিখের একটি সীমা - তখন ফিল্টার দারুণ কাজ করে। কিন্তু বাস্তবের
ব্যবহারকারীরা শব্দ টাইপ করেন: *"robotics"*, *"main hall friday"*, *"poetry"*। Campus Events অ্যাপে একটি search বক্স
দরকার, আর আয়োজকদের ড্যাশবোর্ডে শিক্ষার্থীর নাম বা ই-মেইল দিয়ে একটি registration খুঁজে বের করার ব্যবস্থা দরকার।

DRF এর `SearchFilter` দুই লাইনেই একটি কার্যকর search দিয়ে দেয়, আর এর মেলানোর নিয়মগুলো ঠিকঠাক জানা থাকলে আপনি একজন
product manager কে বুঝিয়ে বলতে পারবেন কেন "main fair" লিখলে Main Hall এর Robotics Fair টি পাওয়া যায়। আবার এর
সীমাবদ্ধতা জানা থাকলে বুঝবেন কখন সত্যিকারের full-text search এ যাওয়ার সময় হয়েছে।

## সহজ ব্যাখ্যা

`SearchFilter` একটি query parameter পড়ে, ডিফল্টভাবে `?search=...`, এবং:

1. লেখাটিকে whitespace ও কমা ধরে **term** এ ভাগ করে (DRF 3.15+ `"quoted phrases"` কেও একসাথে রাখে)।
2. প্রতিটি term এর জন্য আপনার `search_fields` জুড়ে একটি OR তৈরি করে:
   `title icontains term OR venue__name icontains term`।
3. term গুলোকে AND দিয়ে জোড়া দেয়: প্রতিটি term কে কোথাও না কোথাও মিলতেই হবে।

ফিল্ডের আগে prefix বসালে lookup বদলে যায়:

| Prefix | Lookup | উদাহরণ |
|---|---|---|
| (নেই) | `icontains` | `"title"` |
| `^` | `istartswith` | `"^title"` |
| `=` | `iexact` | `"=category"` |
| `$` | `iregex` | `"$title"` |
| `@` | full-text search (PostgreSQL) | `"@description"` |

এর সহোদর `OrderingFilter` পড়ে `?ordering=-starts_at,title`, ফলে search এর ফলাফল ক্লায়েন্ট নিজের মতো করে সাজাতে পারে।

## বাস্তব জীবনের উপমা

SearchFilter হলো **কার্ড ইনডেক্স হাতে একজন লাইব্রেরিয়ান**। আপনি বললেন "main fair"। লাইব্রেরিয়ান প্রতিটি কার্ড দেখেন:
"main" শব্দটি কি শিরোনামে বা অবস্থানে আছে? "fair" শব্দটি কি শিরোনামে বা অবস্থানে আছে? যেসব কার্ডে দুটো শব্দই কোথাও না
কোথাও পাওয়া যায়, কেবল সেগুলোই বাছাইয়ের স্তূপে ওঠে। তিনি বোঝেন না যে "fairs" আর "fair" একই শব্দ, কিংবা "robot" এর সাথে
"robotics" এর সম্পর্ক আছে - তার জন্য আরও বুদ্ধিমান একজন সহকারী লাগে, আর full-text search engine গুলো ঠিক সেটাই।

## ছবিতে ব্যাখ্যা

```text
 ?search=main fair        search_fields = ["title", "venue__name"]

 terms:  "main"                    AND   "fair"
          |                               |
   title icontains "main"          title icontains "fair"
          OR                              OR
   venue__name icontains "main"    venue__name icontains "fair"

 Robotics Fair @ Main Hall   -> main: venue yes, fair: title yes  -> MATCH
 Hackathon     @ Main Hall   -> main: venue yes, fair: no         -> no
```

## কোড উদাহরণ

```python norun
# events/views.py
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .filters import EventFilter
from .models import Event
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.select_related("venue").order_by("starts_at", "id")
    serializer_class = EventSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EventFilter
    search_fields = ["title", "description", "venue__name", "=category"]
    ordering_fields = ["starts_at", "title", "capacity"]
    ordering = ["starts_at"]
```

আপনার API অন্য নামের parameter ব্যবহার করলে এই ঐচ্ছিক সেটিংসগুলো কাজে লাগবে:

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "SEARCH_PARAM": "q",           # ?q=robotics instead of ?search=robotics
    "ORDERING_PARAM": "sort",
}
```

ডেটা যখন বাড়ে এবং ব্যবহারকারীরা stemming ও ranking আশা করেন, তখন পরের ধাপ হলো PostgreSQL full-text search:

```python norun
# events/search.py
from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector

from .models import Event


def ranked_search(text):
    vector = SearchVector("title", weight="A") + SearchVector("description", weight="B")
    query = SearchQuery(text, search_type="websearch")
    return (Event.objects.annotate(rank=SearchRank(vector, query))
            .filter(rank__gte=0.1).order_by("-rank"))
```

মেলানোর নিয়মটিই, সাধারণ পাইথনে - **Run** চাপুন:

```python
import re

events = [("Robotics Fair", "Main Hall"), ("Hackathon", "Main Hall"), ("Poetry Night", "Library Hall")]
terms = [t.lower() for t in re.split(r"[\s,]+", "main, FAIR") if t]
for title, venue in events:
    hit = all(any(t in f.lower() for f in (title, venue)) for t in terms)
    print(title, hit)
```

## ধাপে ধাপে বিশ্লেষণ

1. `filter_backends` এই view এর জন্য গ্লোবাল ডিফল্টকে সরিয়ে দেয়, তাই যে তিনটি backend চান তার সবগুলোই লিখুন।
2. backend গুলো একই কুয়েরিসেটের উপর ক্রমানুসারে চলে: django-filter ছোট করে, search আরও ছোট করে, ordering সাজায়।
3. `search_fields` এ `__` দিয়ে relation অনুসরণ করা যায়। `venue__name` এ search করলে একটি JOIN যোগ হয়; to-many relation
   এর বেলায় duplicate row সরাতে `distinct()` ও যোগ হয়।
4. `"=category"` ব্যবহার করে `iexact`, যা ছোট কোডের জন্য একদম মানানসই - সেখানে আংশিক মিল কেবল অপ্রয়োজনীয় ফলাফলই বাড়াত।
5. আগে থেকে থাকা কোনো contract এর সাথে মেলাতে হলে `SEARCH_PARAM` বদলানো কাজে লাগে (Student Management API ব্যবহার করে
   `?search=` - অর্থাৎ ডিফল্টটিই)।
6. PostgreSQL এর উদাহরণটি একটি weighted vector তৈরি করে, যাতে title এ পাওয়া মিল description এ পাওয়া মিলের উপরে থাকে;
   `websearch` Google এর মতো syntax গ্রহণ করে, যেমন `"robotics fair" -cancelled`।
7. `icontains` হয়ে যায় `LIKE '%term%'` (বা PostgreSQL এ `ILIKE`), যা **সাধারণ B-tree index ব্যবহার করতে পারে না**। কয়েক
   হাজার row তে এতে সমস্যা নেই; কিন্তু লক্ষ লক্ষ row তে এটি একটি full table scan।

## আরেকটি উদাহরণ

উপরের Run ব্লকটি প্রতিটি ফিল্ডেই `icontains` ব্যবহার করেছে। বাস্তবের `search_fields` এ নানা prefix মিশে থাকে, আর ক্লায়েন্ট
সাধারণত ফলাফলটি সাজিয়েও নেয়। `search_fields = ["^title", "=category", "venue__name"]` ও সাথে `?ordering=` এর এই
মডেলটি দেখায়, ফিল্ডভেদে আলাদা lookup থাকলে কোন কোন ইভেন্ট পাওয়া যাবে তা কীভাবে বদলে যায়।

```python
EVENTS = [
    ("Robotics Fair", "tech", "Main Hall"),
    ("Robot Wars Final", "tech", "Sports Arena"),
    ("Career Fair", "career", "Main Hall"),
    ("Tech Talk: Microbots", "tech", "Library Hall"),
    ("Poetry Night", "arts", "Library Hall"),
]
# the same idea as search_fields = ["^title", "=category", "venue__name"]
LOOKUPS = [
    (0, lambda value, term: value.startswith(term)),    # ^  istartswith
    (1, lambda value, term: value == term),             # =  iexact
    (2, lambda value, term: term in value),             #    icontains
]
SORT_KEYS = {"title": 0, "category": 1, "venue": 2}


def search(query, ordering="title"):
    terms = query.lower().split()
    hits = [row for row in EVENTS
            if all(any(test(row[i].lower(), t) for i, test in LOOKUPS) for t in terms)]
    reverse = ordering.startswith("-")
    hits.sort(key=lambda row: row[SORT_KEYS[ordering.lstrip("-")]], reverse=reverse)
    return [row[0] for row in hits]


print(search("robot"))
print(search("tech"))
print(search("tech hall", ordering="-title"))
print(search("fair"))
print(search("art"))
```

এখানে নতুন যা আছে:

* প্রতিটি ফিল্ডের **নিজস্ব পরীক্ষা** আছে, ঠিক `search_fields` এর prefix এর মতো। `search("robot")` প্রিন্ট করে
  `['Robot Wars Final', 'Robotics Fair']`: "Tech Talk: Microbots" এর ভেতরে "robot" আছে বটে, কিন্তু এটি দিয়ে *শুরু*
  হয় না, তাই `^title` একে বাদ দেয়।
* `search("tech")` প্রিন্ট করে `['Robot Wars Final', 'Robotics Fair', 'Tech Talk: Microbots']`। প্রথম দুটি মেলে
  `=category` এর মাধ্যমে (category হুবহু `tech`), তৃতীয়টি মেলে দুইভাবে - যেকোনো একটি ফিল্ডে একবার মিললেই যথেষ্ট।
* term গুলো এখনো AND দিয়েই যুক্ত: `search("tech hall", ordering="-title")` শুধু সেই tech ইভেন্টগুলো রাখে যাদের venue এর
  নামে "hall" আছে, এবং প্রিন্ট করে `['Tech Talk: Microbots', 'Robotics Fair']`। শুরুর `-` চিহ্নটি সাজানোর ক্রম উল্টে
  দেয় - `?ordering=-title` এর জন্য `OrderingFilter` ও এই একই রীতি মানে।
* কড়া lookup ব্যবহারকারীকে চমকে দিতে পারে। `search("fair")` প্রিন্ট করে `[]`, কারণ কোনো title ই "fair" দিয়ে শুরু হয় না,
  আর `search("art")` প্রিন্ট করে `[]`, কারণ `=category` এর দরকার পুরো মান `arts`। prefix বেছে নিন মানুষ আসলে যেভাবে
  টাইপ করে তা ভেবে, কোনটা দেখতে গোছানো লাগে তা ভেবে নয়।
* search ফলাফল ছোট করে, ordering শুধু সাজায়: ধাপ দুটি আলাদা, আর সে কারণেই DRF এগুলোকে দুটি আলাদা backend হিসেবে দেয়।

## সাধারণ ভুলগুলো

* **শব্দগুলোর মধ্যে OR আশা করা।** "robotics poetry" লিখলে সেই ইভেন্টগুলো আসে যাদের মধ্যে দুটো শব্দই আছে - সাধারণত কিছুই
  আসে না।
* বড় টেবিলে **বিশাল text কলামে icontains দিয়ে search করা।** full-text search (GIN index সহ PostgreSQL `SearchVector`)
  অথবা OpenSearch/Meilisearch এর মতো আলাদা engine ব্যবহার করুন।
* **`search_fields` এ সংবেদনশীল ফিল্ড যোগ করা** - `registrations__student__email` এ search করার সুযোগ দিলে যে কেউ
  যাচাই করে নিতে পারে কোনো ই-মেইল ঠিকানা নিবন্ধিত আছে কি না।
* override করার সময় **`filter_backends` এর ক্রম বা উপাদান ভুলে যাওয়া**: শুধু `SearchFilter` লিখলে আপনার ফিল্টারগুলো
  নিঃশব্দে বন্ধ হয়ে যায়।
* **search এর ফলাফলে ordering না থাকা**, যা pagination এর সাথে মিলে অস্থির পেজ তৈরি করে।

## নিজে চেষ্টা করুন

সাধারণ পাইথনে তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি শব্দ, সব ফিল্ড।** কোড উদাহরণের Run ব্লকে কুয়েরিটি `"main, FAIR"` থেকে বদলে `"hall"` করুন।
   *প্রত্যাশিত:* তিনটি লাইনই শেষ হয় `True` দিয়ে, কারণ প্রতিটি venue এর নামেই "hall" আছে।
2. **আগে অনুমান, পরে রান।** উপরের উদাহরণের `search` ফাংশন দিয়ে `search("main")` এর ফলাফল কী হবে তা রান করার আগেই
   অনুমান করুন। *প্রত্যাশিত:* `['Career Fair', 'Robotics Fair']` - "main" পাওয়া যায় শুধু venue এর নামে, আর
   ডিফল্ট ordering হলো title অনুযায়ী।
3. **AND এর বদলে OR।** উপরের উদাহরণে `search_any(query)` নামে একটি ফাংশন যোগ করুন, যা **অন্তত একটি** term মিললেই
   ইভেন্টটি রাখে (বাইরের `all` এর জায়গায় `any` বসান)। `search("poetry career")` এর সাথে
   `search_any("poetry career")` তুলনা করুন। *প্রত্যাশিত:* `[]` এবং `['Career Fair', 'Poetry Night']`।

কোনো ফলাফল দেখে অবাক হলে একবারে একটি term কে একটি ফিল্ডের সাথে মিলিয়ে দেখুন, লাইব্রেরিয়ান যেভাবে একটি একটি করে কার্ড দেখেন।
বাস্তবের কোনো `?search=` রিকোয়েস্ট ডিবাগ করারও এটিই সবচেয়ে দ্রুত উপায়।

## ছোট অ্যাসাইনমেন্ট

Campus Events API তে `search_fields = ["title", "description", "venue__name", "=category"]` যোগ করুন। দশটি ইভেন্ট seed
করুন এবং ছয়টি search এর একটি টেবিল লিখুন (একটি শব্দ, দুটি শব্দ, একটি category কোড, এমন একটি শব্দ যা শুধু কোনো venue এর
নামেই আছে, দুটি ভিন্ন ফিল্ডে থাকা একটি term, ছোট-বড় হাতের অক্ষর মেশানো একটি term) - সাথে লিখুন কোন ফলাফল আপনি *আশা করছেন*।
এবার সেগুলো রান করুন, আর কোথাও অবাক হলে AND/OR এর নিয়ম দিয়ে তা ব্যাখ্যা করুন।

## সারসংক্ষেপ

* `SearchFilter` `?search=` কে term এ ভাগ করে; প্রতিটি term কে অন্তত একটি ফিল্ডে মিলতে হয় (OR গুলোর AND)।
* Prefix: কিছু না থাকলে = `icontains`, `^` দিয়ে শুরু, `=` হুবহু, `$` regex, `@` PostgreSQL full-text।
* `filter_backends` এ `DjangoFilterBackend`, `SearchFilter` ও `OrderingFilter` একসাথে ব্যবহার করুন।
* `LIKE '%x%'` বড় ডেটায় টেকে না; ডেটা আর প্রত্যাশা বাড়লে full-text search এ চলে যান।
* পরের ধাপ: **production Django**, যার শুরু ডেটাবেস অপ্টিমাইজেশন দিয়ে।
