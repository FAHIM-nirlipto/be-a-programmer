---
title: HTTP ও API
objectives:
  - একটি HTTP request ও response বর্ণনা করা - method, URL, header, body ও status code।
  - REST convention ব্যাখ্যা করা এবং কোনো কাজের জন্য সঠিক method ও status code বেছে নেওয়া।
  - json module দিয়ে JSON response parse ও যাচাই করা এবং error response সামলানো।
  - urllib বা requests এর মতো library আপনার হয়ে কী করে দেয় তা বোঝা।
quiz:
  - question: REST API তে নতুন একটি resource তৈরি করা উচিত কোন HTTP method দিয়ে?
    options: ["GET", "POST", "DELETE", "HEAD"]
    explanation: একটি collection এ POST (POST /api/orders) নতুন আইটেম তৈরি করে। GET পড়ে, PUT/PATCH update করে, DELETE মুছে।
  - question: একটি API status 404 ফেরত দিল। এর মানে কী?
    options:
      - সার্ভার crash করেছে
      - চাওয়া resource টি পাওয়া যায়নি
      - আপনি login করেননি
      - request সফল হয়েছে কিন্তু কোনো body নেই
    explanation: 4xx মানে client ভুল কিছু চেয়েছে; 404 বিশেষভাবে বোঝায় not found। 401 হলো unauthenticated, 5xx সার্ভারের error, 204 হলো body ছাড়া সাফল্য।
  - question: এটি কী প্রিন্ট করে?
    explanation: JSON এর null হয়ে যায় None, true হয় True, আর array হয় লিস্ট।
  - question: কোন status code range মানে "request ঠিক থাকলেও সার্ভার ব্যর্থ হয়েছে"?
    options: ["2xx", "3xx", "4xx", "5xx"]
    explanation: 5xx (500, 502, 503, 504) হলো সার্ভার পক্ষের error; বেশিরভাগ 4xx error এর মতো নয়, এগুলো পরে আবার চেষ্টা করা প্রায়ই সার্থক।
  - question: POST request এ Content-Type header এর কাজ কী?
    options:
      - সার্ভারকে জানায় request body কোন ফরম্যাটে আছে, যেমন application/json
      - response এর ভাষা ঠিক করে
      - body encrypt করে
      - শুধু GET এর জন্য দরকার
    explanation: body কীভাবে parse করবে তা সার্ভার Content-Type দেখে ঠিক করে। আপনি কোন ফরম্যাটে উত্তর চান তা জানায় Accept।
  - question: এটি কী প্রিন্ট করে?
    explanation: urlencode স্পেসকে + করে এবং & কে %26 হিসেবে escape করে, ফলে মানটিকে দ্বিতীয় একটি parameter বলে ভুল করার সুযোগ থাকে না।
  - question: একজন client POST /v1/orders পাঠাল এবং কোনো response আসার আগেই network timeout হলো। না ভেবে আবার request পাঠানো ঝুঁকিপূর্ণ কেন?
    options:
      - POST request কখনো দুবার পাঠানো যায় না
      - সার্ভার হয়তো ইতিমধ্যে order তৈরি করে ফেলেছে, তাই আবার পাঠালে ডুপ্লিকেট হতে পারে
      - দ্বিতীয় request সবসময় 404 দেবে
      - timeout হলে client চিরতরে block হয়ে যায়
    explanation: timeout থেকে জানা যায় না সার্ভার কাজটি করেছে কিনা। GET আবার পাঠানো নিরাপদ; POST এর জন্য API গুলো প্রায়ই একটি idempotency key দেয়, যাতে সার্ভার পুনরাবৃত্তি চিনতে পারে।
exercise:
  prompt: >
    `raw` স্ট্রিংটি একটি সাধারণ API response body। `json.loads` দিয়ে parse করুন, user এর সংখ্যা প্রিন্ট করুন, তারপর
    প্রতিটি active user এর নাম বড় হাতের অক্ষরে, তারপর `page 1 of 3`।
  hint: data = json.loads(raw)। লিস্টটি data["data"] তে; pagination আছে data["meta"] তে।
---

## কেন এটা গুরুত্বপূর্ণ

আধুনিক সফটওয়্যার হলো পরস্পরের সাথে কথা বলা প্রোগ্রামের একটি network। আপনার weather অ্যাপ একটি weather service কে
জিজ্ঞেস করে; অনলাইন দোকান জিজ্ঞেস করে payment provider কে; Django backend উত্তর দেয় React frontend কে; একটি ডেটা
স্ক্রিপ্ট প্রতিদিন সকালে exchange rate টেনে আনে। এই প্রায় সব কথাবার্তাই হয় **HTTP** দিয়ে, আর প্রোগ্রামগুলো **API**
(Application Programming Interface) প্রকাশ করে, যা সাধারণত **JSON** আদান-প্রদান করে।

পাইথন ডেভেলপার হিসেবে আপনি API **ব্যবহার** করবেন (অন্যের service কল করা) এবং **বানাবেনও** (Django REST Framework,
FastAPI, Flask)। দুই ক্ষেত্রেই API ডকুমেন্টেশন পড়া ও ব্যর্থ কল ডিবাগ করার মতো করে request, response, status code ও
JSON বুঝতে হবে।

## সহজ ব্যাখ্যা

HTTP এর কথোপকথন সবসময় **একটি request, একটি response**।

**Request** (client -> server):

* **Method** - আপনি কী করতে চান: `GET` (পড়া), `POST` (তৈরি), `PUT` (প্রতিস্থাপন), `PATCH` (আংশিক update), `DELETE`
  (মুছে ফেলা)।
* **URL** - কোন resource: `https://api.example.com/v1/orders/42?expand=items`। `?` এর পরের অংশটি হলো **query string**
  (key=value জোড়া)।
* **Header** - metadata: `Accept: application/json`, `Content-Type: application/json`,
  `Authorization: Bearer <token>`।
* **Body** (ঐচ্ছিক) - ডেটা, সাধারণত JSON, POST/PUT/PATCH এর জন্য।

**Response** (server -> client):

* **Status code** - সংখ্যা আকারে ফলাফল:

| Range | অর্থ | সাধারণ code |
|---|---|---|
| 2xx | সাফল্য | 200 OK, 201 Created, 204 No Content |
| 3xx | অন্য জায়গায় যান | 301/302 redirect, 304 Not Modified |
| 4xx | client এর ভুল | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable, 429 Too Many Requests |
| 5xx | সার্ভারের ব্যর্থতা | 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Timeout |

* **Header** - `Content-Type`, `Location` (তৈরি হওয়া resource টি কোথায়), `Retry-After`...
* **Body** - ডেটা অথবা error এর বিবরণ।

**REST** হলো বহুল ব্যবহৃত একটি স্টাইল: URL *জিনিসের* নাম বলে (`/orders`, `/orders/42`), আর method বলে *কী করতে হবে*।

## বাস্তব জীবনের উপমা

রেস্তোরাঁয় অর্ডার দেওয়া। আপনি (client) waiter (HTTP) কে একটি অর্ডার slip দেন: কী চান (method + URL), "পেঁয়াজ ছাড়া,
কার্ডে দেব" এর মতো নোট (header) এবং হয়তো বাড়তি বিবরণ (body)। রান্নাঘর (server) পাঠায় একটি প্লেট আর সাথে waiter এর একটি
কথা: "এই নিন" (200), "আপনার নতুন reservation যোগ করেছি" (201), "ওই পদটি আমাদের নেই" (404), "রান্নাঘরে আগুন, পরে আসুন"
(503)। আর **menu** হলো API ডকুমেন্টেশন।

## ছবিতে ব্যাখ্যা

```text
 POST /v1/orders HTTP/1.1                         HTTP/1.1 201 Created
 Host: api.shop.example                           Content-Type: application/json
 Content-Type: application/json                   Location: /v1/orders/42
 Authorization: Bearer eyJhbGciOi...
                                          ---->   {"id": 42, "status": "pending",
 {"product_id": 7, "qty": 2}              <----    "total": 1300}
```

## কোড উদাহরণ

network এর অংশটির internet লাগে, তাই এটি না চালিয়ে দেখানো হলো। `urllib.request` আছে standard library তে; পরের লেসনে
আরও সহজ `requests` package ব্যবহার করা হবে।

```python norun
import json
import urllib.request

req = urllib.request.Request(
    "https://api.github.com/repos/python/cpython",
    headers={"Accept": "application/json", "User-Agent": "be-a-programmer-demo"},
)
with urllib.request.urlopen(req, timeout=10) as resp:     # raises HTTPError for 4xx/5xx
    print(resp.status, resp.headers["Content-Type"])
    data = json.load(resp)
print(data["full_name"], data["stargazers_count"])
```

যে অংশটি আপনি সবচেয়ে বেশি লিখবেন - response কে নিরাপদ পাইথন ডেটায় রূপান্তর - তা যেকোনো জায়গায় চলে:

```python
import json
from http import HTTPStatus

responses = [
    (200, '{"id": 42, "status": "paid", "items": [{"sku": "PEN", "qty": 2}]}'),
    (404, '{"error": "order not found"}'),
    (500, "<html>Internal Server Error</html>"),
]

for status, body in responses:
    reason = HTTPStatus(status).phrase
    if 200 <= status < 300:
        order = json.loads(body)
        qty = sum(item["qty"] for item in order.get("items", []))
        print(f"{status} {reason}: order {order['id']} is {order['status']} ({qty} items)")
    else:
        try:
            message = json.loads(body).get("error", "unknown error")
        except json.JSONDecodeError:
            message = "non-JSON error body"
        kind = "client error" if status < 500 else "server error - retry later"
        print(f"{status} {reason}: {message} [{kind}]")

payload = {"product_id": 7, "qty": 2, "note": None}
print(json.dumps(payload))             # what you would send as the request body
```

## ধাপে ধাপে বিশ্লেষণ

1. `urllib` উদাহরণে `Request` URL আর header একসাথে বাঁধে। `urlopen` একটি GET পাঠায় (body না থাকলে এটিই ডিফল্ট) এবং
   `with` এ ব্যবহারযোগ্য একটি response অবজেক্ট ফেরত দেয়। সবসময় **timeout** দিন - না দিলে ঝুলে থাকা সার্ভার আপনার
   প্রোগ্রামকে চিরতরে আটকে রাখতে পারে।
2. `json.load(resp)` body stream কে dict ও list এ parse করে।
3. চালানো যায় এমন অংশটিতে প্রতিটি tuple একটি response এর অনুকরণ: status code ও body টেক্সট।
4. `HTTPStatus(status).phrase` `404` কে `Not Found` বানায় - standard library প্রতিটি অফিসিয়াল code চেনে।
5. 2xx এর ক্ষেত্রে আমরা JSON parse করে field পড়ি। `order.get("items", [])` key না থাকলেও crash না করে চালিয়ে যায়।
6. error এর ক্ষেত্রে আমরা JSON parse করার *চেষ্টা* করি, কারণ অনেক API `{"error": ...}` ফেরত দেয়, কিন্তু proxy বা crash করা
   সার্ভার HTML ও ফেরত দিতে পারে। `json.JSONDecodeError` ধরলে প্রোগ্রাম সচল থাকে এবং message টি কাজে লাগে।
7. আমরা 4xx (আপনার request ঠিক করুন - আবার চেষ্টা করে লাভ নেই) কে 5xx (সার্ভারের সমস্যা - backoff সহ আবার চেষ্টা করুন)
   থেকে আলাদা করি।
8. `json.dumps` request body এর জন্য পাইথনকে JSON বানায়: `None` হয় `null`, `True` হয় `true`।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল **client** পক্ষ। এবার **server** পক্ষ থেকে দেখুন: একটি method আর path পেলে API এর কোন status code ও body
ফেরত দেওয়া উচিত? ছোট এই in-memory "orders API" কোনো network ব্যবহার করে না, তাই আপনি এটি চালিয়ে REST convention গুলো
সাধারণ পাইথন হিসেবে দেখতে পারেন।

```python
import json

orders = {1: {"id": 1, "item": "tea"}}


def handle(method, path, body=None):
    parts = path.strip("/").split("/")
    if parts[0] != "orders":
        return 404, {"error": "unknown resource"}
    if len(parts) == 1 and method == "POST":
        data = json.loads(body or "{}")
        if "item" not in data:
            return 422, {"error": "item is required"}
        new_id = max(orders, default=0) + 1
        orders[new_id] = {"id": new_id, "item": data["item"]}
        return 201, orders[new_id]
    if len(parts) == 2 and method in ("GET", "DELETE"):
        order_id = int(parts[1])
        if order_id not in orders:
            return 404, {"error": "order not found"}
        if method == "GET":
            return 200, orders[order_id]
        del orders[order_id]
        return 204, None
    return 405, {"error": "method not allowed"}


print(handle("POST", "/orders", '{"item": "rice"}'))
print(handle("POST", "/orders", "{}"))
print(handle("GET", "/orders/2"))
print(handle("DELETE", "/orders/2"))
print(handle("GET", "/orders/2"))
print(handle("PUT", "/orders"))
```

এখানে নতুন যা আছে:

* **URL বেছে নেয় resource** (`/orders` বা `/orders/2`) আর **method বেছে নেয় কাজ**।
* তৈরি করলে নতুন অবজেক্টসহ `201` উত্তর যায়; মুছলে কোনো body ছাড়া `204`।
* গঠন ঠিক কিন্তু একটি field নেই এমন request পায় `422`; URL যে method সমর্থন করে না সেটি পায় `405`।
* আউটপুট হলো `(201, {'id': 2, 'item': 'rice'})`, `(422, {'error': 'item is required'})`,
  `(200, {'id': 2, 'item': 'rice'})`, `(204, None)`, `(404, {'error': 'order not found'})` এবং
  `(405, {'error': 'method not allowed'})`।

## সাধারণ ভুলগুলো

* **প্রতিটি response 200 ধরে নেওয়া** এবং চোখ বন্ধ করে body parse করা। আগে status দেখুন।
* network কলে **কোনো timeout না দেওয়া।**
* **বাইরের JSON এর গঠনে ভরসা করা।** key না থাকতে পারে বা `null` হতে পারে; ব্যবহারের আগে যাচাই করুন।
* **secret URL এ রাখা** (`?api_key=...`), যেখানে সেগুলো log এ চলে যায়। header ব্যবহার করুন।
* **`+` দিয়ে হাতে query string বানানো** - মানের ভেতরের স্পেস ও `&` সেটি ভেঙে দেয়। `urllib.parse.urlencode` ব্যবহার করুন।
* **সবকিছু আবার চেষ্টা করা**, এমনকি কখনো সফল হবে না এমন 400 ও 401 error ও, অথবা ডুপ্লিকেট তৈরি করতে পারে এমন POST
  request আবার পাঠানো।
* **401 আর 403 গুলিয়ে ফেলা**: 401 মানে "আপনি কে?" (credential নেই বা ভুল), 403 মানে "আপনাকে চিনি, কিন্তু আপনার অনুমতি
  নেই"।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। সবগুলোই internet ছাড়া Playground-এ চলে।

1. **status এর নাম বলুন।** `HTTPStatus(code).phrase` দিয়ে `201`, `401` ও `503` এর phrase প্রিন্ট করুন। *প্রত্যাশিত:*
   `Created`, `Unauthorized`, `Service Unavailable`।
2. **URL খুলে দেখুন।** `urllib.parse` এর `urlsplit` ও `parse_qs` দিয়ে
   `https://api.example.com/v1/orders?status=paid&page=3` এর path ও query প্রিন্ট করুন। *প্রত্যাশিত:* `/v1/orders` এবং
   `{'status': ['paid'], 'page': ['3']}`।
3. **আবার চেষ্টা করবেন, নাকি না?** `should_retry(method, status)` লিখুন যা শুধু `429` বা যেকোনো `5xx` status সহ `GET` এর
   জন্য `True` দেয়। *প্রত্যাশিত:* `("GET", 503)` দেয় `True`, `("GET", 404)` দেয় `False`, `("POST", 503)` দেয় `False`।

বাস্তব API ডকুমেন্টেশন পড়ুন একই তিনটি প্রশ্ন নিয়ে: কোন method, কোন URL, কোন status code?

## ছোট অ্যাসাইনমেন্ট

authentication ছাড়া একটি public API (যেমন public holiday বা exchange rate API) বেছে নিয়ে তার ডকুমেন্টেশন পড়ুন। দুটি
endpoint এর জন্য লিখুন: method, URL, query parameter, একটি উদাহরণ response এবং সম্ভাব্য error code গুলো। তারপর একটি pure
function `summarise(status: int, body: str) -> str` লিখুন যা উদাহরণের মতোই সাফল্য, JSON error ও non-JSON error সামলায়, এবং
হাতে লেখা তিনটি response স্ট্রিং দিয়ে টেস্ট করুন।

## সারসংক্ষেপ

* HTTP = request (method, URL, header, ঐচ্ছিক body) + response (status, header, body)।
* REST: URL এ বিশেষ্য, ক্রিয়া হলো method; 2xx সাফল্য, 4xx client error, 5xx server error।
* `json.loads`/`json.dumps` দিয়ে JSON মেলে পাইথনের dict, list, str, int/float, `True`/`False` ও `None` এর সাথে।
* status যাচাই করুন, timeout দিন, JSON এর গঠন যাচাই করুন এবং non-JSON error body সামলান।
* এরপর: **requests** library দিয়ে এই সব কাজ আরামে করা।
