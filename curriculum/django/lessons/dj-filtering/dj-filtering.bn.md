---
title: "django-filter দিয়ে API-র ফলাফল Filter করা"
objectives:
  - filtering কেন সার্ভারে হওয়া উচিত এবং query parameter দিয়ে কীভাবে তা প্রকাশ করা হয় তা ব্যাখ্যা করা।
  - django-filter ইনস্টল করে DRF-এ DjangoFilterBackend চালু করা।
  - সাধারণ সমতার জন্য filterset_fields আর range ও custom নিয়মের জন্য একটি FilterSet ক্লাস লেখা।
  - ordering ও ব্যবহারকারী-নির্ভর get_queryset-এর সাথে filtering নিরাপদে জোড়া।
quiz:
  - question: django-filter-এর জন্য INSTALLED_APPS-এ কোন entry লাগে?
    options: ["django_filter", "django_filters", "rest_framework.filters", "filters"]
    explanation: প্যাকেজ ইনস্টল হয় django-filter নামে, কিন্তু app label হলো django_filters (বহুবচন)।
  - question: একটি ক্লায়েন্ট venue-তে NumberFilter থাকা FilterSet-এ ?venue=abc পাঠাল। DRF কী রিটার্ন করবে?
    options:
      - "সব ইভেন্টসহ 200"
      - "venue-র error সহ 400 Bad Request"
      - "500 Internal Server Error"
      - "404 Not Found"
    explanation: DjangoFilterBackend filter form যাচাই করে; অবৈধ ইনপুট ValidationError তোলে, যা field error সহ 400 হয়ে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: parse_qs একই key বারবার এলে লিস্টে জমা করে এবং keep_blank_values=True না দিলে ফাঁকা মান বাদ দেয় - django-filter-ও যেমন খালি filter মান উপেক্ষা করে।
  - question: '"একজন ছাত্র শুধু নিজের registration দেখবে" - এই নিয়ম কোথায় প্রয়োগ করবেন?'
    options:
      - "ক্লায়েন্ট চাইলে পাঠাতে পারে এমন একটি filter-এ, ?student=me"
      - "get_queryset()-এ, যাতে filter শুধু আগে থেকেই নিরাপদ queryset-কে আরও সংকুচিত করে"
      - "React frontend-এ"
      - "serializer-এর to_representation-এ"
    explanation: filter হলো ক্লায়েন্টের ঐচ্ছিক ইনপুট। নিরাপত্তার নিয়ম থাকে get_queryset-এ; filter backend এরপর সেই queryset-কে আরও ছোট করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: ordering-এর whitelist অচেনা field সরিয়ে দেয়। নাম যাচাইয়ের সময় সামনের minus উপেক্ষা করা হয়, তাই -capacity অনুমোদিত আর password বাদ।
  - question: একটি API filterset_fields = ["is_free"] ব্যবহার করে। একজন ছাত্র get_queryset() দিয়ে বানানো নিজের registration তালিকায় ?is_free=true যোগ করল। কোন row ফিরবে?
    options:
      - "সব ছাত্রের বিনামূল্যের registration"
      - "শুধু ওই ছাত্রের সেই registration গুলো যেগুলো বিনামূল্যেরও, কারণ filter নিরাপদ queryset-কে সংকুচিত করে"
      - "সব registration, কারণ filter get_queryset-কে প্রতিস্থাপন করে"
      - "কিছুই না, কারণ filter আর get_queryset একসাথে চলে না"
    explanation: আগে get_queryset() চলে, filter backend তার ফলাফল ছোট করে, তাই filter কখনো ব্যবহারকারীর দেখার পরিধি বাড়াতে পারে না।
exercise:
  prompt: >
    এই ফাংশনটি ইভেন্টের একটি লিস্টে query-string filter প্রয়োগ করে। এটি `venue` আর `starts_after` সমর্থন করে, কিন্তু
    `min_capacity` উপেক্ষা করে। ওই filter-টি যোগ করুন (capacity মানটির সমান বা বেশি) যাতে আউটপুট মেলে।
  hint: venue-র মতো একই প্যাটার্ন অনুসরণ করুন - মানটিকে int() দিয়ে রূপান্তর করুন এবং যেসব ইভেন্টের capacity (index 4) তার সমান বা বেশি সেগুলো রাখুন।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events-এর ডেটাবেসে শিগগিরই হাজার হাজার ইভেন্ট জমবে। মোবাইল app-এর home screen চায় "আগামী সপ্তাহে Main Hall-এর
ইভেন্ট", organizer dashboard চায় "আমার বিনামূল্যের ইভেন্ট", আর নোটিশ বোর্ড চায় "আজ যা যা শুরু হচ্ছে"। API যদি শুধু
`GET /api/events/` দেয়, তাহলে প্রতিটি ক্লায়েন্ট সব ডাউনলোড করে JavaScript-এ filter করে - ফোনে ধীর, সার্ভারের জন্য ব্যয়বহুল, আর
pagination যোগ হলে তো অসম্ভব, কারণ ক্লায়েন্ট কখনো এক পেজের বেশি দেখে না।

query parameter দিয়ে সার্ভারে filter করা - `/api/events/?venue=2&is_free=true` - এটাই প্রচলিত সমাধান। DRF প্রজেক্টে এর জন্য
কার্যত মানদণ্ড library হলো **django-filter**: declarative, যাচাইসহ, আর browsable API-তে নথিভুক্ত।

## সহজ ব্যাখ্যা

**filter** হলো এমন একটি নিয়ম, যা কোনো query parameter অনুযায়ী queryset-কে সংকুচিত করে। আপনি ঘোষণা করেন *কোন* parameter গুলো
আছে, আর django-filter সেগুলোকে ORM lookup-এ বদলায়:

| Query parameter | যে ORM lookup হয়ে যায় |
|---|---|
| `?venue=2` | `.filter(venue=2)` |
| `?is_free=true` | `.filter(is_free=True)` |
| `?starts_after=2026-05-01` | `.filter(starts_at__gte=...)` |
| `?min_capacity=100` | `.filter(capacity__gte=100)` |

হাতে `request.query_params.get(...)` লেখার চেয়ে এটি তিনটি কারণে ভালো:

* **Validation** - `?venue=abc` `ValueError` দিয়ে ক্র্যাশ না করে পরিষ্কার একটি 400 দেয়।
* **খালি মান উপেক্ষা** - `?venue=` মানে শুধু "venue-র কোনো filter নেই"।
* **নথি** - browsable API একটি form সহ *Filters* বাটন দেখায়।

ইনস্টল করে backend চালু করুন:

```bash
pip install "django-filter>=24.3"
```

## বাস্তব জীবনের উপমা

filtering হলো **ট্রেনের টিকিট বুকিং সাইটের search form**: কোথা থেকে, কোথায়, তারিখ, শ্রেণি। আপনি দেশের সব ট্রেনের সময়সূচি
ডাউনলোড করে নিজে ঘাঁটেন না; বুকিং অফিসকে আপনার শর্ত বলেন, আর সে শুধু মিলে যাওয়া ট্রেনগুলো ফেরত দেয়। তারিখের ঘরে
"31 February" লিখলে অফিস ভেঙে পড়ে না, form ভদ্রভাবে তা প্রত্যাখ্যান করে। আর আপনি যা-ই লিখুন, যে ট্রেন বুক করার অনুমতি আপনার
নেই তা অফিস কখনো দেখায় না - ওই নিয়মটা থাকে কাউন্টারের পেছনে (`get_queryset`), form-এ নয়।

## ছবিতে ব্যাখ্যা

```text
 GET /api/events/?venue=2&min_capacity=100&ordering=starts_at

 get_queryset()            -> Event.objects.filter(is_published=True)       আগে নিরাপত্তা
     |
 DjangoFilterBackend       -> .filter(venue=2, capacity__gte=100)          ক্লায়েন্টের শর্ত
     |
 OrderingFilter            -> .order_by("starts_at")
     |
 pagination -> serializer -> JSON
```

## কোড উদাহরণ

```python norun
# config/settings.py
INSTALLED_APPS += ["django_filters"]

REST_FRAMEWORK = {
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.OrderingFilter",
    ],
}
```

সাধারণ সমতার filter-এর দ্রুত উপায়:

```python norun
# events/views.py
from rest_framework import viewsets
from .models import Event
from .serializers import EventSerializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.filter(is_published=True).select_related("venue")
    serializer_class = EventSerializer
    filterset_fields = ["venue", "is_free", "category"]
    ordering_fields = ["starts_at", "capacity"]
    ordering = ["starts_at"]
```

range ও custom নিয়মের জন্য একটি `FilterSet` ক্লাস:

```python norun
# events/filters.py
import django_filters
from django.utils import timezone

from .models import Event


class EventFilter(django_filters.FilterSet):
    starts_after = django_filters.DateFilter(field_name="starts_at", lookup_expr="date__gte")
    starts_before = django_filters.DateFilter(field_name="starts_at", lookup_expr="date__lte")
    min_capacity = django_filters.NumberFilter(field_name="capacity", lookup_expr="gte")
    venue_name = django_filters.CharFilter(field_name="venue__name", lookup_expr="icontains")
    upcoming = django_filters.BooleanFilter(method="filter_upcoming")

    class Meta:
        model = Event
        fields = ["venue", "is_free", "category"]

    def filter_upcoming(self, queryset, name, value):
        now = timezone.now()
        return queryset.filter(starts_at__gte=now) if value else queryset.filter(starts_at__lt=now)
```

```python norun
# events/views.py (replace filterset_fields)
from .filters import EventFilter

class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.filter(is_published=True).select_related("venue")
    serializer_class = EventSerializer
    filterset_class = EventFilter
    ordering_fields = ["starts_at", "capacity"]
    ordering = ["starts_at"]
```

## ধাপে ধাপে বিশ্লেষণ

1. `DEFAULT_FILTER_BACKENDS` প্রতিটি generic view ও ViewSet-এ প্রযোজ্য। কোনো view নিজের `filter_backends` লিস্ট দিয়ে এটি
   override করতে পারে।
2. `filterset_fields` প্রতিটি field-এর জন্য হুবহু-মিল filter বানায়। foreign key সম্পর্কিত id নেয় (`?venue=2`)।
3. `DateFilter(field_name="starts_at", lookup_expr="date__gte")` সহজ parameter `starts_after`-কে
   `starts_at__date__gte` lookup-এ মেলায়। parameter-এর নাম আপনার public API - পড়তে সহজ নাম বেছে নিন।
4. `CharFilter(..., lookup_expr="icontains")` `venue__name` দিয়ে relation ধরে এগোয়; serialize করতে বাড়তি কুয়েরি যাতে না লাগে
   সে জন্য `select_related("venue")` যোগ করুন।
5. parameter থাকলে `method="filter_upcoming"` পরিষ্কার করা মান (`True`/`False`) দিয়ে আপনার method কল করে।
6. `OrderingFilter` `?ordering=-capacity` পড়ে। সবসময় `ordering_fields` সেট করুন; নয়তো ক্লায়েন্ট যেকোনো serializer field দিয়ে
   সাজাতে পারে, আপনি যা চাননি সেগুলোসহ।
7. filter শুধু `queryset`/`get_queryset()` যা দেয় তাকে **ছোট** করতে পারে, তাই দৃশ্যমানতার নিয়ম সেখানেই থাকে।

## আরেকটি উদাহরণ

নোটিশ বোর্ড একই সাথে একটি search বক্স আর একটি sort মেনু দেয়। এই স্ক্রিপ্টটি free-text search (DRF-এর `SearchFilter`-এর মতো)
আর whitelist করা `ordering` parameter একসাথে জোড়ে।

```python
from urllib.parse import parse_qs

EVENTS = [
    {"title": "Robotics Fair", "venue": "Main Hall", "capacity": 120},
    {"title": "Career Day", "venue": "Auditorium", "capacity": 300},
    {"title": "Robot Race", "venue": "Lab 2", "capacity": 40},
]
ALLOWED_ORDERING = {"title", "capacity"}

def list_events(query):
    params = {k: v[0] for k, v in parse_qs(query).items()}
    rows = EVENTS
    for term in params.get("search", "").lower().split():
        rows = [e for e in rows if term in e["title"].lower() or term in e["venue"].lower()]
    order = params.get("ordering", "title")
    if order.lstrip("-") not in ALLOWED_ORDERING:
        order = "title"
    rows = sorted(rows, key=lambda e: e[order.lstrip("-")], reverse=order.startswith("-"))
    return [e["title"] for e in rows]

for query in ["search=robot&ordering=-capacity", "ordering=venue", "search=hall+fair"]:
    print(query, "->", list_events(query))
```

এখানে নতুন যা আছে:

* একাধিক search শব্দ AND দিয়ে জোড়া হয়, আর প্রতিটি শব্দ search field-গুলোর যেকোনোটিতে মিলতে পারে।
* whitelist-এর বাইরের field উপেক্ষা করে ডিফল্ট ক্রম ব্যবহার হয়, তাই কেউ লুকানো ডেটা ধরে সাজাতে পারে না।
* query string-এ `+` মানে space, আর `parse_qs` তা decode করে।
* আউটপুট হলো `search=robot&ordering=-capacity -> ['Robotics Fair', 'Robot Race']`, তারপর
  `ordering=venue -> ['Career Day', 'Robot Race', 'Robotics Fair']`, তারপর
  `search=hall+fair -> ['Robotics Fair']`।

## আরও গভীরে

**ক্লাস ছাড়াই একটি field-এ কয়েকটি lookup।** `filterset_fields` একটি dictionary-ও নেয়, পূর্ণ `FilterSet` লাগার আগে প্রায়ই এটুকুই
যথেষ্ট:

```python norun
filterset_fields = {
    "capacity": ["gte", "lte"],        # ?capacity__gte=100&capacity__lte=300
    "category": ["exact", "in"],       # ?category__in=tech,arts
    "is_free": ["exact"],
}
```

তৈরি হওয়া parameter-এর নামে double underscore থাকে (`capacity__gte`)। ভেতরের tool-এর জন্য তা ঠিক আছে, কিন্তু public API-তে
`FilterSet`-এ আপনার বেছে নেওয়া সহজ নাম (`min_capacity`) নথিভুক্ত করা সহজ, আর পরে model field-এর নাম বদলালেও সেগুলো অপরিবর্তিত
রাখা যায়।

**"এগুলোর যেকোনোটি" ধরনের মান।** মোবাইলের filter screen-এ প্রায়ই কয়েকটি venue টিক দেওয়া যায়। `BaseInFilter`-কে একটি typed
filter-এর সাথে জুড়ুন, যাতে comma দিয়ে আলাদা করা প্রতিটি মান যাচাই হয়:

```python norun
class NumberInFilter(django_filters.BaseInFilter, django_filters.NumberFilter):
    pass


class EventFilter(django_filters.FilterSet):
    venues = NumberInFilter(field_name="venue", lookup_expr="in")   # ?venues=2,5
```

**Filtering বনাম searching।** django-filter হলো নির্দিষ্ট অর্থওয়ালা *সুগঠিত* শর্তের জন্য (venue, তারিখের range, বিনামূল্যে না
paid)। DRF-এর নিজের `SearchFilter` (`search_fields = ["title", "venue__name"]`, `?search=robot`) একটিমাত্র free-text বক্সের
জন্য। অনেক endpoint দুটোই ব্যবহার করে: search বক্স টেক্সট দিয়ে সংকুচিত করে, filter panel তথ্য দিয়ে।

**filter-এর টেস্ট।** filter আপনার public contract-এর অংশ, তাই এর টেস্ট রাখুন: তিনটি ইভেন্ট বানান, `APIClient` দিয়ে
`/api/events/?min_capacity=100` কল করুন, আর ফেরত আসা id গুলো assert করুন - সাথে অবৈধ মানে 400 ফেরে এমন একটি টেস্টও। কেউ কোনো
দিন parameter-এর নাম বদলে চুপচাপ app ভেঙে দিলে এই টেস্টগুলোই তা ধরে ফেলে।

## সাধারণ ভুলগুলো

* `INSTALLED_APPS`-এ **`"django_filter"` লেখা** - app-এর নাম `django_filters`।
* custom `get_queryset` সহ, `queryset` attribute ছাড়া **`filterset_fields` ব্যবহার করা** ঠিক আছে, কিন্তু router-এর `basename`
  ভুলে যাওয়া ঠিক নয় (ViewSets দেখুন)।
* **filter-কে authorisation ভাবা।** `?organizer=me` একটি সুবিধা মাত্র; সার্ভারকে তবুও ডেটা সীমিত করতে হবে।
* `int(request.query_params["venue"])` দিয়ে **হাতে মান parse করা** - একটি খারাপ মানেই view 500 দিয়ে ক্র্যাশ করে।
* বড় টেবিলে **index ছাড়া কলাম দিয়ে filter করা।** প্রতি রিকোয়েস্টে filter হয় এমন field-এ `db_index=True` বা `Meta.indexes` যোগ
  করুন (Database Optimization-এ আরও)।
* **ডিফল্ট ordering ভুলে যাওয়া**, যা pagination করা ফলাফলকে অস্থির করে (পরের মডিউল)।
* একটি view-তে **`filter_backends = [SearchFilter]` সেট করে** ভাবা `?venue=2` কেন কাজ বন্ধ করল। view-এর `filter_backends`
  ডিফল্ট লিস্টকে *প্রতিস্থাপন* করে, যোগ করে না - তাই view-এর দরকারি সব backend লিখুন।
* **many-to-many পেরিয়ে filter করলে ডুপ্লিকেট row** (যেমন কয়েকটি tag থাকা ইভেন্টে `?tag=ai`)। ওই filter-এ `distinct=True` দিন
  বা filter method-এ `.distinct()` কল করুন।
* **`?is_free=yes` কাজ করবে ভাবা।** DRF সংস্করণের `BooleanFilter` `true` আর `false` বোঝে; `yes`-এর মতো বানানকে "কোনো filter
  নেই" ধরা হয়, তাই ক্লায়েন্ট চুপচাপ সব ইভেন্ট পায়। আপনার frontend টিমের জন্য গ্রহণযোগ্য মানগুলো নথিতে লিখে রাখুন।

## নিজে চেষ্টা করুন

উপরের আরেকটি উদাহরণের `list_events` ফাংশনটি ব্যবহার করুন।

1. `list_events("search=lab")` কল করুন।
   *প্রত্যাশিত:* `['Robot Race']`।
2. `list_events("ordering=capacity")` কল করুন।
   *প্রত্যাশিত:* `['Robot Race', 'Robotics Fair', 'Career Day']`।
3. একটি `min_capacity` parameter যোগ করুন যা খারাপ ইনপুটে `"min_capacity: Enter a number."` error বার্তা রিটার্ন করে, তারপর
   `list_events("min_capacity=lots")` কল করুন।
   *প্রত্যাশিত:* `ValueError`-এ ক্র্যাশ না করে বার্তাটি পাওয়া যাবে।

প্রতিটি filter-কে ছোট একটি ধাপ রাখুন, যা শুধু আগের ফলাফলকে সংকুচিত করে।

## ছোট অ্যাসাইনমেন্ট

`starts_after`, `starts_before`, `min_capacity`, `venue_name` ও `is_free` সহ একটি `EventFilter` যোগ করুন। একজন মোবাইল ডেভেলপার
ব্যবহার করতে পারেন এমন পাঁচটি URL এবং আপনার sample ডেটায় প্রত্যাশিত ফলাফলের সংখ্যা লিখুন, তারপর প্রতিটি কল করুন। শেষে
`?min_capacity=lots` আর `?starts_after=2026-02-30` পাঠিয়ে 400 রেসপন্সগুলো পড়ুন।

## সারসংক্ষেপ

* filter query parameter-কে যাচাই করা ORM lookup-এ বদলায়; খালি মান উপেক্ষা করা হয়।
* সমতার জন্য `filterset_fields`, বাকি সবের জন্য `lookup_expr` ও `method` সহ একটি `FilterSet`।
* স্পষ্ট `ordering_fields` whitelist আর ডিফল্ট `ordering` সহ `OrderingFilter`।
* নিরাপত্তার নিয়ম থাকে `get_queryset()`-এ; filter শুধু সেই ফলাফল ছোট করে।
* এরপর: **pagination**, যাতে filter করা ফলাফলও সামলানো যায় এমন পেজে আসে।
