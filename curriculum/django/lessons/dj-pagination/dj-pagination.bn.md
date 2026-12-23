---
title: "Pagination: Page Number, Limit/Offset এবং Cursor"
objectives:
  - ব্যাখ্যা করা কেন list endpoint অবশ্যই paginate করতে হয় এবং রেসপন্সের প্রতিটি ফিল্ডের অর্থ কী।
  - PageNumberPagination গ্লোবালি কনফিগার করা এবং page_size_query_param ও max_page_size কাস্টমাইজ করা।
  - page-number, limit/offset এবং cursor pagination এর মধ্যে সঠিকটি বেছে নেওয়া।
  - get_paginated_response থেকে নিজের মতো paginated কাঠামো (যেমন content/page/size/totalElements) রিটার্ন করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: 20টি করে পেজে 41টি আইটেম রাখতে 3টি পেজ লাগে। পেজ 3 শুরু হয় ইনডেক্স 40 থেকে এবং তাতে শুধু শেষ আইটেমটিই থাকে।
  - question: "Django কেন এই সতর্কবার্তা দেয়: \"UnorderedObjectListWarning - Pagination may yield inconsistent results with an unordered object_list\"?"
    options:
      - "কারণ ordering ছাড়া কুয়েরিসেট ধীর হয়"
      - "কারণ ORDER BY না থাকলে ডেটাবেস প্রতিটি পেজের জন্য ভিন্ন ক্রমে row ফেরত দিতে পারে, ফলে আইটেম দুবার আসতে পারে বা হারিয়ে যেতে পারে"
      - "কারণ পেজের সাইজ খুব বড়"
      - "কারণ কুয়েরিসেটটি cache করা হয়নি"
    explanation: ORDER BY ছাড়া SQL ক্রমের কোনো নিশ্চয়তা দেয় না। paginate করা কুয়েরিসেট সবসময় একটি unique ও স্থির key দিয়ে সাজান (যেমন starts_at, id)।
  - question: যখন প্রতিনিয়ত নতুন ইভেন্ট যোগ হচ্ছে এবং টেবিলে লক্ষ লক্ষ row আছে, তখন কোন pagination স্টাইল সঠিক ও দ্রুত থাকে?
    options: ["PageNumberPagination", "LimitOffsetPagination", "CursorPagination", "কোনো pagination নয়"]
    explanation: CursorPagination OFFSET এর বদলে "WHERE key > last_seen" ব্যবহার করে, তাই নতুন row যোগ হলেও কোনো আইটেম বাদ পড়ে না বা দুবার আসে না, আর বাদ দেওয়া row গুলো স্ক্যানও করতে হয় না।
  - question: একটি ক্লায়েন্ট ?page=9 চাইল, কিন্তু পেজ আছে মাত্র 3টি। DRF এর PageNumberPagination কী রিটার্ন করে?
    options: ["শেষ পেজটি", "200 সহ একটি খালি লিস্ট", "404, সাথে detail 'Invalid page.'", "400 Bad Request"]
    explanation: "সীমার বাইরের পেজ চাইলে NotFound raise হয়, তাই ক্লায়েন্ট পায় 404 {\"detail\": \"Invalid page.\"}।"
  - question: একটি limit/offset রিকোয়েস্ট 7টি আইটেমের উপর ?limit=3&offset=6 চাইছে। এটি কী প্রিন্ট করে?
    explanation: offset 6 প্রথম ছয়টি আইটেম বাদ দেয়, তাই বাকি থাকে শুধু আইটেম 7। শেষ সীমা পেরিয়ে যাওয়া slice কেবল ছোট হয়ে যায়, আর 6 + 3 = 9 সংখ্যাটি 7 এর চেয়ে ছোট নয়, তাই পরের কোনো পেজ নেই।
  - question: একজন ব্যবহারকারী offset দিয়ে paginate করা একটি feed এর (নতুনটি আগে) পেজ 1 এ আছেন। তিনি পেজ 2 খোলার আগেই একদম উপরে একটি নতুন ইভেন্ট যোগ হলো। পেজ 2 এ তিনি কী দেখবেন?
    options:
      - "পেজ 1 এর শেষ আইটেমটি আবার, কারণ প্রতিটি row এক ঘর করে নিচে সরে গেছে"
      - "পেজ 2 ঠিক তেমনই, যেমনটি নতুন row যোগ হওয়ার আগে হতো"
      - "একটি 404, কারণ পেজের সীমানা বদলে গেছে"
      - "নতুন ইভেন্টটি, কারণ নতুন row সবসময় বর্তমান পেজে যায়"
    explanation: OFFSET অবস্থান গোনে, row নয়। সামনে একটি row যোগ হলে সবকিছু এক ঘর সরে যায়, তাই যে আইটেমটি পেজ 1 এর শেষে ছিল সেটিই পেজ 2 এর প্রথম আইটেম হয়ে যায়। cursor এর বদলে শেষ দেখা key মনে রাখে, তাই তার উপর এর কোনো প্রভাব পড়ে না।
exercise:
  prompt: >
    নিচের পেজ ক্যালকুলেটরটি সঠিক আইটেমগুলোই slice করে, কিন্তু মোট পেজ সংখ্যা হিসাব করে floor division দিয়ে,
    তাই 10টি করে পেজে 23টি ইভেন্টের বেলায় এটি দেখায় "of 2"। `total_pages` এমনভাবে ঠিক করুন যাতে এটি উপরের দিকে
    round করে (এবং খালি লিস্টেরও যেন একটি পেজ থাকে)।
  hint: math.ceil(len(items) / size) অথবা পূর্ণসংখ্যার কৌশল (len(items) + size - 1) // size দিয়ে উপরের দিকে round করুন, তারপর max(1, ...) ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

ডেভেলপমেন্টে বারোটি ইভেন্ট নিয়ে `GET /api/events/` দিব্যি কাজ করে। কিন্তু production এ বিশ্ববিদ্যালয়ের অতীত ও ভবিষ্যৎ
মিলিয়ে 18,000 ইভেন্ট আছে। সবগুলো এক রেসপন্সে পাঠানো মানে কয়েক মেগাবাইট JSON, serializer এর একটি ধীর লুপ, parse করতে
গিয়ে হ্যাং হয়ে যাওয়া একটি ফোন, আর এমন একটি ডেটাবেস যা প্রয়োজনের চেয়ে অনেক বেশি কাজ করছে। তাই প্রতিটি গুরুত্বপূর্ণ list
endpoint **paginate** করা থাকে: ক্লায়েন্ট একবারে একটি অংশ চায় এবং সাথে পরের অংশটি চাওয়ার মতো যথেষ্ট metadata পায়।

Pagination এর কিছু সুপরিচিত বাগও আছে - এক পেজ থেকে আরেক পেজে যেতে আইটেম দুবার আসা বা হারিয়ে যাওয়া - যেগুলো কেবল আসল
ডেটাতেই ধরা পড়ে। এর পেছনের হিসাব আর ordering এর নিয়মটি বুঝে নিলে আপনি এসব থেকে নিরাপদ থাকবেন।

## সহজ ব্যাখ্যা

Pagination একটি লম্বা, সাজানো লিস্টকে **পেজে** ভাগ করে। ক্লায়েন্ট বলে সে কোন পেজ চায়; সার্ভার সেই অংশটুকু আর সাথে
navigation এর ডেটা ফেরত দেয়। DRF এর সাথে তিনটি স্টাইল তৈরি অবস্থায় আসে:

| স্টাইল | ক্লায়েন্ট যা পাঠায় | ভেতরের SQL | কোথায় মানায় |
|---|---|---|---|
| `PageNumberPagination` | `?page=3&page_size=20` | `LIMIT 20 OFFSET 40` | চিরচেনা নম্বর দেওয়া পেজ |
| `LimitOffsetPagination` | `?limit=20&offset=40` | `LIMIT 20 OFFSET 40` | যেসব ক্লায়েন্ট offset ধরে চিন্তা করে |
| `CursorPagination` | `?cursor=cD0yMDI2...` | `WHERE starts_at > ... LIMIT 20` | infinite scroll, বিশাল বা ব্যস্ত টেবিল |

পেজ নম্বরের মূল হিসাব (পেজ শুরু হয় 1 থেকে):

```text
 total_pages = max(1, ceil(count / size))
 start       = (page - 1) * size          (0-based index of first item)
 end         = start + size               (exclusive, like a Python slice)
```

DRF এর ডিফল্ট page-number রেসপন্স দেখতে এমন:

```json
{"count": 57, "next": "http://api.test/api/events/?page=3", "previous": "http://api.test/api/events/?page=1",
 "results": [ ... 20 events ... ]}
```

## বাস্তব জীবনের উপমা

Pagination হলো **বই আকারে ছাপানো লাইব্রেরির ক্যাটালগ**। কেউ একটি অন্তহীন কাগজে সব ছাপে না; ক্যাটালগে নম্বর দেওয়া পাতা
থাকে, প্রতিটিতে বর্ণানুক্রমে 20টি বইয়ের নাম, আর নিচে লেখা থাকে "পরের অংশ ৪ নম্বর পাতায়"। বর্ণানুক্রমটি এখানে অপরিহার্য:
আপনার দুইবার আসার মাঝখানে লাইব্রেরিয়ান যদি তাকটি এলোমেলোভাবে নতুন করে সাজান, তাহলে ৪ নম্বর পাতায় ৩ নম্বর পাতার কিছু নাম
আবার আসতে পারে, কিংবা কিছু নাম একেবারেই বাদ পড়ে যেতে পারে। Cursor pagination হলো একটি **বুকমার্ক**:
"*Pride and Prejudice* এর পর থেকে চালিয়ে যান" - ক্যাটালগের শুরুতে নতুন বই যোগ হলেও এটি ঠিকই কাজ করে।

## ছবিতে ব্যাখ্যা

```text
 23 events, size = 10, ordered by starts_at, id

 index:  0 ........ 9 | 10 ....... 19 | 20 . 22
 page:        1       |       2       |   3
 slice:  [0:10]       | [10:20]       | [20:30] -> only 3 items

 off-by-one bug: [start : start + size + 1]
 page 1 -> items 1..11, page 2 -> items 11..21   (11 and 21 duplicated)
```

## কোড উদাহরণ

`settings.py` এ গ্লোবাল ডিফল্ট:

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

একটি কাস্টম ক্লাস, যা ক্লায়েন্টকে পেজের সাইজ বেছে নিতে দেয় (একটি সর্বোচ্চ সীমা সহ) এবং Student Management API এর
contract অনুযায়ী কাঠামো রিটার্ন করে (`content`, `page`, `size`, `totalElements`, `totalPages`, যেখানে `page` 0-based):

```python norun
# core/pagination.py
from rest_framework.pagination import PageNumberPagination, CursorPagination
from rest_framework.response import Response


class ContractPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "size"
    max_page_size = 100

    def get_page_number(self, request, paginator):
        # the contract uses 0-based ?page=0; DRF's paginator is 1-based
        raw = request.query_params.get(self.page_query_param, "0")
        return int(raw) + 1 if raw.isdigit() else raw

    def get_paginated_response(self, data):
        return Response({
            "content": data,
            "page": self.page.number - 1,
            "size": self.page.paginator.per_page,
            "totalElements": self.page.paginator.count,
            "totalPages": self.page.paginator.num_pages,
        })


class EventFeedPagination(CursorPagination):
    page_size = 20
    ordering = ("starts_at", "id")          # must be unique and unchanging
```

```python norun
# events/views.py
from rest_framework import viewsets
from core.pagination import EventFeedPagination
from .models import Event
from .serializers import EventSerializer


class EventFeedViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.select_related("venue")
    serializer_class = EventSerializer
    pagination_class = EventFeedPagination
```

## ধাপে ধাপে বিশ্লেষণ

1. `DEFAULT_PAGINATION_CLASS` + `PAGE_SIZE` প্রতিটি generic list view এবং ViewSet এর `list` action কে paginate করে।
   সাধারণ `APIView` নিজে থেকে paginate হয় না।
2. `page_size_query_param = "size"` থাকায় ক্লায়েন্ট `?size=50` চাইতে পারে; আর `max_page_size` আটকে দেয় `?size=1000000`।
3. ভেতরে ভেতরে DRF ব্যবহার করে Django এর `Paginator`, যা প্রথমে একটি `COUNT(*)` এবং তারপর একটি `LIMIT/OFFSET` কুয়েরি
   চালায়।
4. JSON এর কাঠামো কেমন হবে তা ঠিক করে `get_paginated_response`। আগে থেকে থাকা কোনো contract এর সাথে মেলাতে হলে এটিই
   override করতে হয়।
5. 0-based contract আর Django এর 1-based পেজের মধ্যে রূপান্তরটি ঠিক এক জায়গাতেই হয়, তাই off-by-one এর ঝুঁকিও ওই এক
   জায়গাতেই সীমাবদ্ধ থাকে।
6. `CursorPagination` এর জন্য এমন ফিল্ডের সমন্বয়ে `ordering` লাগে যা unique এবং অপরিবর্তনীয়। এটি সরাসরি ৭ নম্বর পেজে লাফ
   দিতে পারে না এবং মোট সংখ্যাও দেয় না, কিন্তু ব্যবহারকারী স্ক্রল করার সময় নতুন row যোগ হলেও কখনো একই আইটেম দুবার দেখায় না।
7. কোনো custom action এ একই ব্যবস্থা আবার কাজে লাগান `page = self.paginate_queryset(qs)` এবং
   `self.get_paginated_response(serializer.data)` দিয়ে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা DRF এর ক্লাসগুলো কনফিগার করেছি। এবারেরটি দেখায় cursor pagination আদৌ **কেন** আছে - আর তার জন্য
লাগছে শুধু পাইথনের লিস্ট: দিন অনুযায়ী সাজানো সাতটি ইভেন্ট, পেজের সাইজ 3, আর একজন আয়োজক যিনি একটি নতুন ইভেন্ট যোগ করেন
ঠিক তখন, যখন একজন শিক্ষার্থী পেজ 1 পড়ছেন। **Run** চাপুন এবং পেজ 2 এর জন্য দুই স্টাইল কী ফেরত দেয় তা মিলিয়ে দেখুন।

```python
events = [(day, f"E{day}") for day in range(1, 8)]     # (starts_on, title), ordered by day
SIZE = 3


def offset_page(rows, page):
    start = (page - 1) * SIZE
    return rows[start:start + SIZE]


def cursor_page(rows, after=None):
    rest = [r for r in rows if after is None or r[0] > after]
    page = rest[:SIZE]
    next_cursor = page[-1][0] if len(rest) > SIZE else None
    return page, next_cursor


def titles(page):
    return [title for _, title in page]


first_offset = offset_page(events, 1)
first_cursor, cursor = cursor_page(events)
print("page 1:", titles(first_offset), "cursor after day", cursor)

# while the user reads page 1, an organiser adds an event that sorts first
events = sorted(events + [(0, "NEW")])

print("offset page 2:", titles(offset_page(events, 2)))
second, cursor = cursor_page(events, after=cursor)
print("cursor page 2:", titles(second), "next cursor:", cursor)
third, cursor = cursor_page(events, after=cursor)
print("cursor page 3:", titles(third), "next cursor:", cursor)
```

এখানে নতুন যা আছে:

* `offset_page` ঠিক সেটাই করে যা `PageNumberPagination` ও `LimitOffsetPagination` করে: শুরু থেকে অবস্থান গোনে। নতুন
  row যোগ হওয়ার পর প্রতিটি row এক ঘর পিছিয়ে যায়, তাই পেজ 2 আবার `E3` দিয়েই শুরু হয়:
  `offset page 2: ['E3', 'E4', 'E5']` - অর্থাৎ ব্যবহারকারী আগেই দেখে ফেলেছেন এমন একটি আইটেম দ্বিতীয়বার এলো।
* `cursor_page` হলো `CursorPagination` এর পেছনের ধারণা: এটি **শেষ দেখা row এর key** (দিন 3) মনে রাখে এবং তার *পরের*
  row গুলো চায় - `WHERE starts_on > 3 LIMIT 3` এর লিস্ট সংস্করণ। সামনে নতুন row যোগ হলেও কিছুই বদলায় না:
  `cursor page 2: ['E4', 'E5', 'E6'] next cursor: 6`।
* আর কোনো row বাকি না থাকলে cursor হয় `None`, আর এ থেকেই ক্লায়েন্ট বোঝে যে থামতে হবে:
  `cursor page 3: ['E7'] next cursor: None`। কোথাও কোনো পেজ নম্বর নেই, মোট সংখ্যাও নেই - cursor pagination এ ঠিক
  এই ছাড়টুকুই দিতে হয়।
* আউটপুটের প্রথম লাইন হলো `page 1: ['E1', 'E2', 'E3'] cursor after day 3`: ডেটা না বদলালে দুই স্টাইলই একই পেজ ফেরত
  দেয়।
* key টি unique হতে হবে এবং বদলানো চলবে না। এখানে প্রতিটি ইভেন্টের দিন আলাদা; বাস্তব টেবিলে tie-breaker হিসেবে `id`
  যোগ করা হয়, আর সে কারণেই উপরের DRF ক্লাসটি `("starts_at", "id")` দিয়ে সাজায়।

## সাধারণ ভুলগুলো

* **ordering ছাড়া কুয়েরিসেট।** `order_by` না থাকলে এক রিকোয়েস্ট থেকে আরেক রিকোয়েস্টে পেজের সীমানা সরে যেতে পারে। unique
  কিছু দিয়ে সাজান, যেমন `("starts_at", "id")`।
* **off-by-one slice।** `items[start:start + size + 1]` কিংবা 1-based/0-based গুলিয়ে ফেললে প্রতি পেজে একটি করে আইটেম
  দুবার আসে বা বাদ পড়ে - ডিবাগিং মিশনটি দেখুন।
* `total_pages` হিসাব করতে **ceiling এর বদলে floor** ব্যবহার, যার ফলে শেষের আংশিক পেজটি আড়ালে থেকে যায়।
* **`max_page_size` না রাখা**, যা pagination কে denial-of-service এর একটি সুইচে পরিণত করে।
* **বিশাল টেবিলে গভীর OFFSET।** `OFFSET 900000` দিলে ডেটাবেসকে 900,000 row পার হতে হয়। feed ও export এর জন্য cursor
  pagination ব্যবহার করুন।
* বড় ও ফিল্টার করা টেবিলে **ব্যয়বহুল `COUNT(*)`**; cursor pagination অথবা count cache করার কথা ভাবুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এগুলোতে শুধু সাধারণ পাইথনই লাগে, তাই প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত
ফলাফলের সাথে মিলিয়ে দেখুন।

1. **পেজের হিসাব।** `count = 57` ও `size = 20` এর জন্য `total_pages` বের করুন, আর `page = 3` এর জন্য `start` ইনডেক্স
   এবং ওই পেজে কয়টি আইটেম থাকে তা বের করুন। *প্রত্যাশিত:* `3`, `40` এবং `17`।
2. **Limit/offset slice।** 1 থেকে 23 পর্যন্ত সংখ্যাগুলো একটি লিস্টে রাখুন এবং `limit_offset(items, limit, offset)`
   লিখুন, যা slice টি এবং পরের offset রিটার্ন করে (পরের পেজ না থাকলে `None`)। এটিকে `limit=10,
   offset=20` দিয়ে কল করুন। *প্রত্যাশিত:* `[21, 22, 23]` এবং `None`।
3. **cursor অনুসরণ করুন।** উপরের উদাহরণ থেকে `cursor_page` কপি করুন এবং একটি `while` লুপে এটিকে কল করুন - শুরু করুন
   `after=None` দিয়ে, আর ফেরত আসা cursor `None` হলে থামুন। যত title পাবেন সব জমা করুন। *প্রত্যাশিত:* 3টি
   রিকোয়েস্ট এবং `E1` থেকে `E7` পর্যন্ত 7টি title, প্রতিটি ঠিক একবার করে।

কোনো সংখ্যা এক কম বা এক বেশি এলে প্রতিটি পেজের `start` ও `end` প্রিন্ট করুন এবং ছবিতে ব্যাখ্যা অংশের চিত্রের সাথে মিলিয়ে
দেখুন - pagination এর বাগ প্রায় সবসময় পেজের সীমানাতেই লুকিয়ে থাকে।

## ছোট অ্যাসাইনমেন্ট

Campus Events এর registration লিস্টের জন্য `ContractPagination` চালু করুন। 45টি registration seed করুন, তারপর
`?page=0&size=20`, `?page=2&size=20`, `?page=3&size=20` এবং `?size=500` রিকোয়েস্ট করুন - প্রতিটি কলের আগে অনুমান করে নিন
`totalPages`, আইটেমের সংখ্যা এবং status code কত হবে। এরপর ইভেন্ট feed কে `CursorPagination` এ বদলে নিন, "স্ক্রল" করার
ফাঁকে একটি নতুন ইভেন্ট যোগ করুন এবং নিশ্চিত হোন যে কোনো আইটেম দুবার আসছে না।

## সারসংক্ষেপ

* প্রতিটি list endpoint paginate করুন; অংশটুকুর সাথে navigation এর metadata ফেরত দিন।
* `total_pages = max(1, ceil(count / size))`, `start = (page - 1) * size`, slice এর শেষ সীমা exclusive।
* সবসময় একটি স্থির ও unique key দিয়ে সাজান; পেজের সাইজে সর্বোচ্চ সীমা দিন।
* নম্বর দেওয়া UI এর জন্য page number, offset ধরে চিন্তা করা ক্লায়েন্টের জন্য limit/offset, আর feed ও বিশাল টেবিলের জন্য
  cursor।
* এরপর: **search**, যাতে ব্যবহারকারী ফিল্টার বাছাই না করে সরাসরি শব্দ টাইপ করতে পারেন।
