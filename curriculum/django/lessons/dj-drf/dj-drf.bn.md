---
title: "Django REST Framework: আপনার প্রথম JSON API"
objectives:
  - REST API কী এবং মোবাইল ও জাভাস্ক্রিপ্ট ক্লায়েন্টের জন্য একটি Django সাইটের কেন এটি দরকার তা ব্যাখ্যা করা।
  - Django REST Framework 3.16 ইনস্টল করা এবং INSTALLED_APPS-এ রেজিস্টার করা।
  - "@api_view, Request ও Response ব্যবহার করে একটি function-based API view লেখা।"
  - প্রতিটি পরিস্থিতির জন্য সঠিক HTTP status code (200, 201, 204, 400, 404) ফেরত দেওয়া।
quiz:
  - question: DRF-এর Response অবজেক্ট এমন কী করে যা সাধারণ JsonResponse করে না?
    options:
      - "এটি ডেটাকে render না করে রেখে দেয় এবং content negotiation-কে ঠিক করতে দেয় JSON, browsable HTML API নাকি অন্য কোনো renderer ব্যবহার হবে"
      - "এটি স্বয়ংক্রিয়ভাবে ডেটা ডেটাবেসে সেভ করে"
      - "এটি রেসপন্স বডি encrypt করে"
      - "কিছুই না, এটি শুধু আরেকটি নাম (alias)"
    explanation: Response পাইথন ডেটা ধরে রাখে এবং পরে content negotiation যে renderer বেছে নেয় সেটি দিয়ে render হয় (ক্লায়েন্টের জন্য JSON, browsable API-এর জন্য HTML)।
  - question: একটি ক্লায়েন্ট নতুন ইভেন্ট POST করল এবং সেটি সেভ হলো। API-এর কোন status code ফেরত দেওয়া উচিত?
    options: ["200 OK", "201 Created", "204 No Content", "302 Found"]
    explanation: 201 Created ক্লায়েন্টকে জানায় যে একটি নতুন resource এখন তৈরি হয়েছে। DRF-এ এটি status.HTTP_201_CREATED নামে পাওয়া যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: json.dumps একটি dict-কে JSON স্ট্রিংয়ে পরিণত করে; json.loads সেই স্ট্রিংকে আবার dict-এ পার্স করে। তারের দুই প্রান্তে DRF ঠিক এই কাজটিই করে।
  - question: আপনি একটি view-কে @api_view(["GET"]) দিয়ে decorate করলেন আর একটি ক্লায়েন্ট DELETE পাঠাল। কী ঘটবে?
    options:
      - "view-টি তবুও চলবে"
      - "DRF আপনার কোড না চালিয়েই 405 Method Not Allowed ফেরত দেবে"
      - "Django একটি 500 error তুলবে"
      - "DRF 404 ফেরত দেবে"
    explanation: api_view অনুমোদিত মেথডগুলোর তালিকা নেয়। অন্য যেকোনো মেথড স্বয়ংক্রিয়ভাবে Allow header সহ 405 পায়।
  - question: সেভ করার আগে একটি API view হাতে যে validation করে, এটি তা-ই। এটি কী প্রিন্ট করে?
    explanation: title-এ শুধু স্পেস আছে, তাই strip() করার পর খালি স্ট্রিং থাকে এবং একটি error জমা হয়। errors খালি নয় বলে view-টি 201 Created-এর বদলে 400 Bad Request দেয়।
  - question: "একটি ক্লায়েন্ট `GET /api/events/search/?min_capacity=abc` কল করল। কোন উত্তরটি ক্লায়েন্টের সবচেয়ে বেশি কাজে লাগবে?"
    options:
      - "খালি লিস্ট সহ 200 OK, কারণ কিছুই মেলেনি"
      - "400 Bad Request, সাথে এমন একটি বডি যা ভুল প্যারামিটারটির নাম বলে দেয়"
      - "500 Internal Server Error, কারণ int(\"abc\") ব্যর্থ হয়েছে"
      - "404 Not Found, কারণ URL-টি ভুল"
    explanation: URL-টি আছে এবং সার্ভারও সুস্থ - ভুল ইনপুট পাঠিয়েছে ক্লায়েন্ট। 400 এবং প্যারামিটারের নাম ধরে দেওয়া বার্তা ক্লায়েন্টকে ঠিক বলে দেয় কী ঠিক করতে হবে। খালি 200 বাগটিকে লুকিয়ে ফেলে, আর 500 দোষ চাপায় সার্ভারের ঘাড়ে।
exercise:
  prompt: >
    নিচের ছোট্ট router-টির একটি API view-এর মতো আচরণ করার কথা। stdin-এর প্রতিটি লাইনের (`METHOD PATH`) জন্য এটি
    status code প্রিন্ট করে। এই মুহূর্তে ইভেন্ট তৈরি করলে 200 আসে এবং মুছলেও 200 আসে। এমনভাবে ঠিক করুন যাতে
    POST /events দেয় `201`, বিদ্যমান ইভেন্টের DELETE /events/<id> দেয় `204`, না-থাকা id দেয় `404`, আর অন্য
    যেকোনো মেথড দেয় `405`।
  hint: মোছার আগে দেখে নিন int(parts[1]) events-এর কোনো key কি না; শেষ পর্যন্ত যা কিছুর সাথেই মেলেনি তা 405।
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন আপনার Django view-গুলো HTML পেজ ফেরত দিত। ব্রাউজারের জন্য সেটা একদম ঠিক আছে, কিন্তু Campus Events টিম এখন
চাইছে একটি **মোবাইল অ্যাপ**, আয়োজকদের জন্য একটি **React ড্যাশবোর্ড** এবং বিশ্ববিদ্যালয়ের নোটিশ বোর্ডের জন্য একটি
feed। এই ক্লায়েন্টগুলোর কেউই HTML চায় না। তারা চায় **ডেটা**, সাধারণত JSON, এবং চায় অনুমানযোগ্য URL, verb ও status
code। এই চুক্তিটির নামই **REST API**।

সাধারণ Django দিয়েও আপনি এটা বানাতে *পারতেন* (`JsonResponse`, `json.loads(request.body)`, হাতে লেখা চেক), আর একটি
endpoint-এর জন্য তাতে কোনো সমস্যা নেই। কিন্তু validation, authentication, permission, pagination ও documentation
সহ ত্রিশটি endpoint বানাতে গেলে শেষ পর্যন্ত আপনি নিজেই একটি framework নতুন করে আবিষ্কার করে ফেলতেন। **Django REST
Framework (DRF)** হলো সেই framework। Django-তে API বানানোর সবচেয়ে বহুল ব্যবহৃত উপায় এটিই, আর প্রায় প্রতিটি Django
চাকরির বিজ্ঞপ্তিতে এর উল্লেখ থাকে।

## সহজ ব্যাখ্যা

API হলো **প্রোগ্রামের জন্য একটি মেনু**। মেনুর প্রতিটি আইটেম একটি *endpoint*: একটি URL এবং একটি HTTP method।

| Method | URL | অর্থ |
|---|---|---|
| GET | `/api/events/` | ইভেন্টের তালিকা |
| POST | `/api/events/` | একটি ইভেন্ট তৈরি |
| GET | `/api/events/7/` | 7 নম্বর ইভেন্ট পড়া |
| PUT / PATCH | `/api/events/7/` | 7 নম্বর ইভেন্ট পুরো বদলানো / আংশিক আপডেট |
| DELETE | `/api/events/7/` | 7 নম্বর ইভেন্ট মুছে ফেলা |

DRF Django-র উপরে চারটি building block যোগ করে:

* **Request** - Django-র `HttpRequest`-কে মুড়ে রাখে। `request.data`-তে আগে থেকেই পার্স করা JSON বডি (বা form
  ডেটা) থাকে, আর `request.query_params` হলো `request.GET`-এর পরিচ্ছন্ন নাম।
* **Response** - সাধারণ পাইথন ডেটা (dict, list) নেয় এবং সেটিকে JSON হিসেবে render করে, অথবা URL-টি ব্রাউজারে
  খুললে বন্ধুসুলভ **browsable API** HTML পেজ হিসেবে দেখায়।
* **API view** - ফাংশনের জন্য `@api_view` এবং ক্লাসের জন্য `APIView`। এরা method চেক, authentication,
  permission, throttling সামলায় এবং exception-কে যথাযথ error রেসপন্সে পরিণত করে।
* **Serializer** (পরের মডিউল) - মডেল instance-কে JSON-এ রূপান্তর করে এবং আসা JSON যাচাই (validate) করে।

Django 5.2 LTS-এর পাশে এটি ইনস্টল করুন:

```bash
pip install "django>=5.2,<5.3" "djangorestframework>=3.16,<3.17"
```

## বাস্তব জীবনের উপমা

একটি রেস্টুরেন্টের কথা ভাবুন। কাস্টমার ভেতরে বসে খান বা ডেলিভারি অর্ডার করুন - রান্নাঘর (আপনার মডেল ও ডেটাবেস)
একই থাকে। Server-rendered Django হলো সেই **ওয়েটার**, যিনি ঘরে বসা অতিথিদের জন্য খাবার সুন্দর করে প্লেটে সাজিয়ে
দেন। আর API হলো **ডেলিভারি কাউন্টার**: একই খাবার এটি একটি নির্দিষ্ট মাপের বাক্সে, ছাপানো লেবেল (status code, JSON
বডি) লাগিয়ে তুলে দেয়, যাতে যেকোনো কুরিয়ার - ফোনের অ্যাপ, React পেজ, অন্য কোম্পানির সার্ভার - সেটি নিয়ে যেতে পারে।
DRF হলো সেই কাউন্টারের সরঞ্জাম: বাক্স, লেবেল প্রিন্টার এবং এমন একজন কর্মী যিনি মেনুতে নেই এমন অর্ডার ফিরিয়ে দেন।

## ছবিতে ব্যাখ্যা

```text
 Mobile app / React                Django + DRF
 ------------------   HTTP   -------------------------------------------------
 POST /api/events/  ------>  URLconf -> @api_view(["GET","POST"])
 {"title": "..."}            |  1. method allowed?        no -> 405
                             |  2. authenticated/allowed? no -> 401/403
                             |  3. request.data parsed    bad JSON -> 400
                             |  4. your code runs (validate, save)
 <------  201 Created        |  5. Response(data, status=201)
 {"id": 7, "title": "..."}   +-> renderer: JSON (or browsable HTML)
```

## কোড উদাহরণ

প্রথমে `settings.py`-তে DRF রেজিস্টার করুন এবং পুরো প্রজেক্টের জন্য যুক্তিসঙ্গত কিছু default ঠিক করে দিন:

```python norun
# config/settings.py
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "events",
]

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
}
```

Campus Events-এর মডেল (Models মডিউল থেকে) এবং দুটি function-based API view:

```python norun
# events/views.py
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Event


def event_to_dict(event):
    return {"id": event.id, "title": event.title, "starts_at": event.starts_at.isoformat(),
            "capacity": event.capacity}


@api_view(["GET", "POST"])
def event_list(request):
    if request.method == "GET":
        events = Event.objects.order_by("starts_at")
        return Response([event_to_dict(e) for e in events])

    title = request.data.get("title", "").strip()
    if not title:
        return Response({"title": ["This field is required."]}, status=status.HTTP_400_BAD_REQUEST)
    event = Event.objects.create(title=title, starts_at=request.data["starts_at"],
                                 capacity=request.data.get("capacity", 50))
    return Response(event_to_dict(event), status=status.HTTP_201_CREATED)


@api_view(["GET", "DELETE"])
def event_detail(request, pk):
    event = get_object_or_404(Event, pk=pk)          # DRF turns Http404 into a JSON 404
    if request.method == "DELETE":
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    return Response(event_to_dict(event))
```

```python norun
# events/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("api/events/", views.event_list, name="event-list"),
    path("api/events/<int:pk>/", views.event_detail, name="event-detail"),
]
```

একই "dict ঢোকে, JSON বের হয়" ধারণাটি আপনি শুধু standard library দিয়েই মডেল করতে পারেন - **Run** চাপুন:

```python
import json

incoming = '{"title": "Robotics Fair", "capacity": 80}'
data = json.loads(incoming)            # what request.data gives you
data["id"] = 1                         # pretend we saved it
print(201, json.dumps(data))           # what Response(..., status=201) sends
```

## ধাপে ধাপে বিশ্লেষণ

1. `INSTALLED_APPS`-এ `"rest_framework"` থাকলে browsable API-এর জন্য DRF-এর template ও static ফাইলগুলো চালু হয়।
2. `REST_FRAMEWORK` একটিমাত্র dict, যাতে DRF-এর সব সেটিংস থাকে। `IsAuthenticatedOrReadOnly` যে কাউকে পড়তে দেয়,
   কিন্তু লিখতে দেয় শুধু লগইন করা ব্যবহারকারীকে - শেখার সময়ের জন্য এটি একটি নিরাপদ default।
3. `@api_view(["GET", "POST"])` ফাংশনটিকে মুড়ে ফেলে। একটি `PUT` রিকোয়েস্ট কখনো আপনার কোড পর্যন্ত পৌঁছায় না; DRF
   নিজেই `405` উত্তর দেয়।
4. `request.data` পার্স হয় `Content-Type` header অনুযায়ী। JSON, form ডেটা আর multipart - সবই শেষ পর্যন্ত একটি
   dict-এর মতো অবজেক্ট হয়ে আসে, তাই কোনটি এসেছে তা নিয়ে আপনার কোডকে মাথা ঘামাতে হয় না।
5. `Response(list_of_dicts)`-এর default status `200`। `status` মডিউল magic number-এর বদলে `HTTP_201_CREATED`-এর
   মতো পড়তে সহজ constant দেয়।
6. `get_object_or_404` তোলে `Http404`; DRF-এর exception handler সেটিকে status 404 সহ
   `{"detail": "No Event matches the given query."}`-এ রূপান্তর করে। সাধারণ Django-তে এর বদলে আপনি একটি HTML পেজ
   পেতেন।
7. `DELETE` খালি বডি সহ `204 No Content` ফেরত দেয় - "কাজ হয়ে গেছে, দেখানোর কিছু নেই" বোঝানোর প্রচলিত উত্তর।
8. হাতে লেখা `event_to_dict` এবং হাতে করা `title` চেক - এই কষ্টের জায়গাগুলোই পরের মডিউল **serializer** দিয়ে দূর
   করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি তার ইনপুট পড়েছিল JSON **বডি** থেকে। `GET` রিকোয়েস্টের কোনো বডি থাকে না, তাই "শুধু বড় ইভেন্ট" বা
"সর্বোচ্চ 5টি ফলাফল"-এর মতো অপশনগুলো যায় **query string**-এ: `/api/events/search/?min_capacity=60&limit=1`। এই
read-only view-টি সেই প্যারামিটারগুলো যাচাই করে, ভুল হলে `400` উত্তর দেয় এবং লিস্টটিকে এমন একটি envelope-এ মুড়ে দেয়
যা মোট সংখ্যাটিও জানায়।

```python norun
# events/views.py (continued) - GET /api/events/search/?min_capacity=60&limit=1
@api_view(["GET"])
def event_search(request):
    errors = {}
    numbers = {"min_capacity": 0, "limit": 20}        # defaults when a parameter is absent
    for name in numbers:
        raw = request.query_params.get(name)
        if raw is None:
            continue
        if not raw.isdigit():
            errors[name] = ["Enter a whole number."]
        else:
            numbers[name] = int(raw)
    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    events = Event.objects.filter(capacity__gte=numbers["min_capacity"]).order_by("starts_at")
    page = events[:numbers["limit"]]
    return Response({
        "count": events.count(),
        "results": [event_to_dict(e) for e in page],
    })
```

এখানে নতুন যা আছে:

* `request.query_params`-এ `?`-এর পরের সবকিছু থাকে। এর মানগুলো **সবসময় স্ট্রিং** (`"60"`, `60` নয়), তাই view-টি
  নিজেই `isdigit()` দিয়ে চেক করে এবং `int()` দিয়ে রূপান্তর করে। প্যারামিটার না থাকলে `None` আসে এবং default মানটিই
  থেকে যায়।
* উত্তর দেওয়ার আগে সব সমস্যা একটি `errors` dict-এ জমা করা হয়। `?min_capacity=abc&limit=x` ফেরত দেয় status `400`
  এবং `{"min_capacity": ["Enter a whole number."], "limit": ["Enter a whole number."]}` - ক্লায়েন্ট এক দফাতেই দুটো
  ঠিক করে নিতে পারে।
* রেসপন্সটি একটি dict (একটি **envelope**), খালি লিস্ট নয়। `count` হলো ডেটাবেসে যতগুলো মিলেছে তার সংখ্যা, আর
  `results` শুধু যতটুকু চাওয়া হয়েছে সেই টুকরো (slice)।
* 80, 40 ও 120 capacity-র তিনটি ইভেন্ট থাকলে `?min_capacity=60&limit=1` ফেরত দেয় status `200`, সাথে `"count": 2`
  এবং এমন একটি `results` লিস্ট যাতে ঠিক একটি ইভেন্ট আছে - দুটি বড় ইভেন্টের মধ্যে যেটি আগে শুরু হয়।
* `urlpatterns`-এ এই route-টির জন্য কোনো বিশেষ অবস্থান লাগে না: `path("api/events/search/", views.event_search)`
  কখনো `api/events/<int:pk>/`-এর সাথে সংঘর্ষ বাধায় না, কারণ `search` কোনো integer নয়।

## সাধারণ ভুলগুলো

* **`INSTALLED_APPS`-এ `rest_framework` দিতে ভুলে যাওয়া।** JSON তখনও কাজ করে, কিন্তু browsable API ব্যর্থ হয়
  `TemplateDoesNotExist: rest_framework/api.html` দিয়ে।
* **`request.POST` বা `json.loads(request.body)` পড়া।** DRF-এ `request.data` ব্যবহার করুন; raw বডি দুবার পড়লে
  `RawPostDataException` ওঠে।
* **সবকিছুর জন্য 200 ফেরত দেওয়া।** ক্লায়েন্ট কোডের উপর নির্ভর করে: তৈরির পরে 201, মোছার পরে 204, ভুল ইনপুটে 400,
  না-থাকা অবজেক্টে 404। `{"error": ...}` সহ একটি 200 প্রতিটি HTTP library-র error handling ভেঙে দেয়।
* **মডেল instance ফেরত দেওয়া।** `Response(event)` ব্যর্থ হয়, কারণ মডেল অবজেক্ট JSON serialisable নয়। আগে সেটিকে
  রূপান্তর করুন (এখন হাতে, শিগগিরই serializer দিয়ে)।
* **trailing slash গুলিয়ে ফেলা।** Django-র `APPEND_SLASH` একটি POST-কে redirect করতে পারে না, তাই `api/events/`
  হিসেবে সংজ্ঞায়িত URL-এ `POST /api/events` (slash ছাড়া) পাঠালে DEBUG মোডে `RuntimeError` ওঠে। একটি স্টাইল বেছে নিন
  এবং সব জায়গায় সেটিই মেনে চলুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটির জন্য শুধু Playground-ই যথেষ্ট; তৃতীয়টির জন্য আপনার Campus Events প্রজেক্ট লাগবে।

1. **বডি ঢোকে, বডি বের হয়।** `'{"title": "Career Day", "capacity": 40}'` স্ট্রিংটি `json.loads` দিয়ে পার্স করুন,
   `"id": 2` যোগ করুন এবং status code `201`-এর পরে JSON টেক্সটটি প্রিন্ট করুন। *প্রত্যাশিত:*
   `201 {"title": "Career Day", "capacity": 40, "id": 2}`।
2. **status code বেছে নিন।** `status_for(method, found)` লিখুন, যা `GET`-এর জন্য `200`, `DELETE`-এর জন্য `204`
   এবং অন্য যেকোনো মেথডের জন্য `405` ফেরত দেয় - তবে `GET` বা `DELETE`-এর ক্ষেত্রে `found` যখনই `False`, তখন
   `404`। `("GET", True)`, `("DELETE", True)`, `("DELETE", False)` ও `("PUT", True)`-এর ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `200`, `204`, `404`, `405`।
3. **গণনার একটি endpoint।** `@api_view(["GET"])` দিয়ে `GET /api/events/count/` যোগ করুন যা ইভেন্টের সংখ্যা ফেরত
   দেয়, তারপর `curl -i` দিয়ে সেটি কল করুন। *প্রত্যাশিত:* status লাইন `HTTP/1.1 200 OK`, একটি
   `Content-Type: application/json` header এবং `{"count":2}`-এর মতো একটি বডি।

ফলাফল না মিললে আগে status লাইনটি পড়ুন - বডির একটি লাইন পড়ার আগেই সেটি বলে দেয় সমস্যাটি রিকোয়েস্টে (4xx) নাকি
আপনার কোডে (5xx)।

## ছোট অ্যাসাইনমেন্ট

একটি `GET /api/venues/` endpoint যোগ করুন যা প্রতিটি venue-কে `{"id", "name", "capacity"}` আকারে, নাম অনুযায়ী
সাজিয়ে ফেরত দেয়, এবং একটি `GET /api/venues/<id>/` endpoint যা না-থাকা id-র জন্য 404 ফেরত দেয়। browsable API
দেখতে দুটি URL-ই ব্রাউজারে খুলুন, তারপর `curl -i` দিয়ে সেগুলো কল করে status লাইন ও header-গুলো পড়ুন। সবশেষে list
URL-এ একটি `DELETE` পাঠান এবং নিশ্চিত হোন যে আপনি `Allow` header সহ `405` পাচ্ছেন।

## সারসংক্ষেপ

* একটি REST API resource-গুলোকে URL হিসেবে প্রকাশ করে এবং HTTP method ও status code-কে তার শব্দভান্ডার হিসেবে
  ব্যবহার করে।
* DRF 3.16 Django 5.2-এর উপরে যোগ করে `Request` (`request.data`, `request.query_params`), `Response`, API view
  এবং serializer।
* `@api_view([...])` মেথড সীমিত করে (নইলে 405) এবং authentication ও permission জুড়ে দেয়।
* `status` constant-গুলো ব্যবহার করুন: পড়ায় 200, তৈরিতে 201, মোছায় 204, ভুল ইনপুটে 400, না থাকলে 404।
* এরপর: **serializer**, যা হাতে লেখা dict রূপান্তর ও validation-এর জায়গা নেয়।
