---
id: fund-http-json
title: HTTP, HTTPS আর JSON
objectives:
  - method, path, header, body আর status code-সহ একটি HTTP রিকোয়েস্ট ও রেসপন্স বর্ণনা করতে পারা।
  - কোনো কাজের জন্য সঠিক HTTP method (GET, POST, PUT, PATCH, DELETE) বেছে নিতে পারা।
  - HTTPS, HTTP-র ওপর কী যোগ করে তা ব্যাখ্যা করতে পারা।
  - JSON পড়া ও লেখা, আর json মডিউল দিয়ে সেটাকে Python ডেটায় এবং উল্টো দিকে বদলানো।
quiz:
  - question: একটা মোবাইল অ্যাপ সার্ভারে নতুন অর্ডার তৈরি করতে চায়। কোন HTTP method সবচেয়ে উপযুক্ত?
    options: ["GET", "POST", "DELETE", "HEAD"]
    explanation: নতুন কিছু তৈরি করতে POST সার্ভারে ডেটা পাঠায়। GET শুধু পড়ে, DELETE মুছে ফেলে।
  - question: সার্ভার 404 স্ট্যাটাস দিয়ে উত্তর দিল। এর মানে কী?
    options:
      - "সবকিছু ঠিকঠাক হয়েছে"
      - "সার্ভার ক্র্যাশ করেছে"
      - "চাওয়া resource-টি পাওয়া যায়নি"
      - "আগে লগইন করতে হবে"
    explanation: 4xx কোড মানে ক্লায়েন্ট ভুল কিছু চেয়েছে; 404 হলো "Not Found"। ক্র্যাশ হলে 500, লগইন না থাকলে 401।
  - question: এটা কী প্রিন্ট করে?
    explanation: json.loads JSON টেক্সটকে Python dict বানায়, আর age আসল সংখ্যা হিসেবে আসে, তাই 21 + 1 = 22।
  - question: এটা কী প্রিন্ট করে?
    explanation: json.dumps Python-এর True-কে JSON-এর true (ছোট হাতের) আর খালি লিস্টকে [] হিসেবে লেখে।
  - question: HTTPS-এর S কী যোগ করে?
    options:
      - "গতি - পেজ দ্বিগুণ দ্রুত লোড হয়"
      - "encryption, আর আপনি যে আসল সার্ভারের সাথেই কথা বলছেন তার যাচাই"
      - "JSON-এর সাপোর্ট"
      - "কিছুই না, এটা শুধু নতুন একটা নাম"
    explanation: HTTPS, HTTP-কে TLS-এর ভেতরে মুড়ে দেয়, যা traffic encrypt করে আর certificate দিয়ে সার্ভারের পরিচয় প্রমাণ করে।
  - question: এটা কী প্রিন্ট করে?
    explanation: অ্যারেটা দুটো dict-ওয়ালা লিস্ট হয়, index 1 মানে দ্বিতীয় আইটেম, আর JSON-এর null হয় Python-এর None।
  - question: একজন ক্লায়েন্ট POST রিকোয়েস্ট পাঠাল, যার body-র JSON ভাঙা। একটা ভালো API কোন status code দেবে?
    options: ["200 OK", "400 Bad Request", "404 Not Found", "301 Moved Permanently"]
    explanation: ভুলটা ক্লায়েন্টের পাঠানো জিনিসে, তাই এটা 4xx এরর, আর 400 মানে রিকোয়েস্টটাই খারাপ।
---

## কেন এটা গুরুত্বপূর্ণ

পেশাদার ডেভেলপারের লেখা প্রায় প্রতিটি প্রোগ্রাম নেটওয়ার্কের মাধ্যমে অন্য কোনো প্রোগ্রামের সাথে কথা বলে। ব্যাংকিং অ্যাপ সার্ভারের
কাছে আপনার ব্যালান্স চায়, আবহাওয়ার widget কোনো API-র কাছে আজকের পূর্বাভাস চায়, আর আপনার বানানো ব্যাকএন্ড প্রতি মিনিটে এমন
হাজার হাজার প্রশ্নের উত্তর দেবে। প্রায় সবাই যে ভাষায় কথা বলে তা হলো **HTTP**, আর যে ডেটা সবচেয়ে বেশি আদান-প্রদান হয় তা
**JSON**। এই দুটো বুঝলে আপনি যেকোনো API documentation পড়তে পারবেন, ব্রাউজারের Network ট্যাবে "আমার পেজ খালি কেন?" ধরনের
সমস্যা ডিবাগ করতে পারবেন, আর পরে আপনার career path-এ Java, Python বা JavaScript দিয়ে নিজের ব্যাকএন্ড বানাতে পারবেন।

## সহজ ব্যাখ্যা

**HTTP** (HyperText Transfer Protocol) হলো ঠিক দুই পালার একটি কথোপকথনের নিয়ম:

1. **ক্লায়েন্ট** (ব্রাউজার, মোবাইল অ্যাপ, স্ক্রিপ্ট) একটি **রিকোয়েস্ট** পাঠায়।
2. **সার্ভার** একটি **রেসপন্স** ফেরত পাঠায়।

তারপর কথোপকথন শেষ। HTTP *stateless*: সার্ভার দুই রিকোয়েস্টের মাঝে আপনাকে আপনাআপনি মনে রাখে না। লগইন কাজ করে প্রতিটি
রিকোয়েস্টের সাথে একটা token বা cookie পাঠিয়ে।

একটি **রিকোয়েস্টে** থাকে:

* একটি **method** - ক্রিয়াপদ, আপনি কী করতে চান (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
* একটি **URL / path** - বিশেষ্য, কোন জিনিসটার কথা বলছেন (`/api/students/7`)
* **header** - বাড়তি লেবেল, যেমন `Content-Type: application/json` বা `Authorization: Bearer abc123`
* ঐচ্ছিক **body** - যে ডেটা পাঠাচ্ছেন, সাধারণত POST, PUT আর PATCH-এর সাথে

একটি **রেসপন্সে** থাকে:

* একটি **status code** - তিন অঙ্কের সংখ্যা, যা জানায় কেমন হলো
* **header** - যেমন আবার `Content-Type`
* একটি **body** - ডেটা, প্রায়ই JSON বা HTML

| Method | অর্থ | উদাহরণ |
|---|---|---|
| `GET` | কিছু পড়া | `GET /api/students` |
| `POST` | নতুন কিছু তৈরি করা | `POST /api/students`, body-তে নতুন student |
| `PUT` | কিছু পুরোপুরি বদলে দেওয়া | `PUT /api/students/7` |
| `PATCH` | কিছুর একটা অংশ বদলানো | `PATCH /api/students/7`, সাথে `{"phone": "..."}` |
| `DELETE` | কিছু মুছে ফেলা | `DELETE /api/students/7` |

Status code পরিবার আকারে আসে: **2xx** সফল (`200 OK`, `201 Created`, `204 No Content`), **3xx** redirect
(`301 Moved Permanently`), **4xx** ক্লায়েন্টের ভুল (`400 Bad Request`, `401 Unauthorized`, `403 Forbidden`,
`404 Not Found`), **5xx** সার্ভার ব্যর্থ (`500 Internal Server Error`, `503 Service Unavailable`)।

**HTTPS** হলো **TLS** নামের একটা encrypted টানেলের ভেতর দিয়ে পাঠানো HTTP। মাঝখানের যে কেউ (ক্যাফের Wi-Fi, আপনার ইন্টারনেট
প্রোভাইডার) শুধু এলোমেলো byte দেখে, আর সার্ভার একটা **certificate** দেখিয়ে প্রমাণ করে সে সত্যিই `yourbank.com`। আজকাল প্রতিটি
আসল ওয়েবসাইটের HTTPS ব্যবহার করা উচিত।

**JSON** (JavaScript Object Notation) হলো গোছানো ডেটার জন্য সাদা টেক্সটের একটা ফরম্যাট। এতে মাত্র ছয় ধরনের মান থাকে: object
`{ }`, array `[ ]`, ডাবল quotes-এ স্ট্রিং, সংখ্যা, `true`/`false`, আর `null`।

## বাস্তব জীবনের উপমা

রেস্টুরেন্টের কাউন্টারে অর্ডার দেওয়ার কথা ভাবুন। আপনি (ক্লায়েন্ট) ক্যাশিয়ারকে একটা লেখা অর্ডার স্লিপ দেন: *method* হলো "আমি অর্ডার
করতে চাই" (POST), *path* হলো "বার্গার মেনু", *header* হলো "takeaway" আর "কার্ডে দাম দেব"-এর মতো নোট, আর *body* হলো আইটেমের
তালিকা। রান্নাঘর (সার্ভার) রসিদসহ একটা ট্রে ফেরত দেয়: রসিদের status লাইনে লেখা "অর্ডার রেডি" (200) বা "ওই আইটেম শেষ" (404), আর
ট্রে-টাই হলো body। আপনি চলে গেলে ক্যাশিয়ার আপনাকে মনে রাখেন না - পরেরবার আবার loyalty card দেখাতে হয়। এটাই statelessness।
আর HTTPS হলো একই লেনদেন, কিন্তু সিল করা খামের ভেতরে, যা শুধু আপনি আর রান্নাঘর খুলতে পারেন।

## ছবিতে ব্যাখ্যা

```text
  CLIENT (browser / app)                         SERVER (api.school.example)
  +----------------------------+                 +-----------------------------+
  | GET /api/students/7 HTTP/1.1|  ---request-->  | find student 7 in database  |
  | Host: api.school.example    |                 |                             |
  | Accept: application/json    |                 |                             |
  +----------------------------+                 +-----------------------------+
                                  <--response---
  +--------------------------------------------------------------+
  | HTTP/1.1 200 OK                                              |
  | Content-Type: application/json                               |
  |                                                              |
  | {"id": 7, "name": "Rina", "courses": ["Math", "Physics"]}    |
  +--------------------------------------------------------------+
```

## কোড উদাহরণ

Python-এর standard library-তে `json` মডিউল আছে। নিচের প্রোগ্রামটা দুই পক্ষের ভূমিকাই পালন করে: ক্লায়েন্ট যে JSON body পাঠাবে
তা বানায়, তারপর একটা রেসপন্স body "গ্রহণ করে" পড়ে।

```python
import json

# 1. A client prepares a POST body: Python dict -> JSON text
new_student = {"name": "Karim", "age": 19, "active": True, "phone": None}
body = json.dumps(new_student)
print("Request body:", body)

# 2. The server answers with JSON text
response_text = '''
{
  "id": 42,
  "name": "Karim",
  "courses": ["Math", "Physics"],
  "address": {"city": "Dhaka", "zip": "1207"}
}
'''

# 3. The client turns the JSON text back into Python data
student = json.loads(response_text)
print("Type after loads:", type(student).__name__)
print("Id:", student["id"])
print("First course:", student["courses"][0])
print("City:", student["address"]["city"])
print("Number of courses:", len(student["courses"]))

# 4. Pretty-print for humans (useful when debugging)
print(json.dumps(student["address"], indent=2))
```

আর সত্যিই সার্ভার কল করলে একই ধারণাটা দেখতে এমন। এতে নেটওয়ার্ক লাগে, তাই এখানে চালানো যায় না:

```python norun
import json
import urllib.request

with urllib.request.urlopen("https://api.example.com/students/42") as resp:
    print(resp.status)                       # e.g. 200
    print(resp.headers["Content-Type"])      # e.g. application/json
    student = json.loads(resp.read().decode("utf-8"))
    print(student["name"])
```

## ধাপে ধাপে বিশ্লেষণ

1. `json.dumps(new_student)` ("dump string") ডিকশনারিকে JSON টেক্সট বানায়। আউটপুটে লক্ষ করুন Python-এর `True` হয়ে যায় `true`
   আর `None` হয় `null` - JSON-এর নিজস্ব বানান আছে।
2. `response_text` কেবল একটা স্ট্রিং। parse না করা পর্যন্ত Python জানতে পারে না `"id"` একটা key - ওগুলো শুধুই ক্যারেক্টার।
3. `json.loads(response_text)` ("load string") টেক্সটটা parse করে। JSON object হয় `dict`, array হয় `list`, সংখ্যা হয় `int` বা
   `float`।
4. `student["courses"][0]` কাঠামোর ভেতরে হাঁটে: প্রথমে `courses` key, তারপর সেই লিস্টের প্রথম উপাদান।
5. `student["address"]["city"]` একটা nested object পড়ে - JSON object-এর ভেতরে অন্য object থাকতে পারে।
6. `json.dumps(..., indent=2)` লাইন ব্রেক আর স্পেস যোগ করে। byte বাঁচাতে সার্ভার ঠাসা JSON পাঠায়; মানুষ পড়ে indent করা রূপটা।
7. `norun` উদাহরণে `urlopen` একটা সত্যিকারের `GET` রিকোয়েস্ট পাঠায়। `resp.status` হলো status code, আর `resp.read()` body-কে
   byte আকারে ফেরত দেয়, যা আমরা টেক্সটে decode করে তারপর parse করি।

## আরেকটি উদাহরণ

আপনি একটা ছোট to-do API-র সার্ভার অংশ লিখছেন। ভালো আর খারাপ রিকোয়েস্টের জন্য সঠিক status code বেছে দিতে হবে, এমনকি body যখন
বৈধ JSON নয় তখনও।

```python
import json

todos = {1: "Buy milk"}

def handle(method, path, body=""):
    if path == "/api/todos" and method == "POST":
        try:
            data = json.loads(body)
        except json.JSONDecodeError:
            return 400, {"error": "body is not valid JSON"}
        if "title" not in data:
            return 400, {"error": "title is required"}
        new_id = max(todos, default=0) + 1
        todos[new_id] = data["title"]
        return 201, {"id": new_id, "title": data["title"]}
    if path == "/api/todos/1" and method == "DELETE":
        if todos.pop(1, None) is None:
            return 404, {"error": "not found"}
        return 204, None
    return 404, {"error": "not found"}

requests = [
    ("POST", "/api/todos", '{"title": "Call mum"}'),
    ("POST", "/api/todos", "{title: oops}"),
    ("DELETE", "/api/todos/1", ""),
    ("DELETE", "/api/todos/1", ""),
]
for method, path, body in requests:
    status, answer = handle(method, path, body)
    print(method, status, json.dumps(answer))
```

এখানে নতুন যা আছে:

* `try` / `except json.JSONDecodeError` খারাপ ইনপুট ধরে ফেলে, তাই সার্ভার ক্র্যাশ না করে `400` দিয়ে উত্তর দেয়।
* `201 Created` জানায় নতুন কিছু এখন তৈরি হয়েছে, আর body তার id ফেরত দেয়।
* `204 No Content` মানে "কাজ হয়ে গেছে, ফেরত পাঠানোর কিছু নেই"।
* একই জিনিস দুবার মুছতে গেলে দ্বিতীয়বার `404`, কারণ সেটা আগেই চলে গেছে।
* আউটপুট হলো `POST 201 {"id": 2, "title": "Call mum"}`, `POST 400 {"error": "body is not valid JSON"}`,
  `DELETE 204 null` আর `DELETE 404 {"error": "not found"}`।

## সাধারণ ভুলগুলো

* **JSON-এ single quote।** `{'name': 'Rina'}` বৈধ Python হলেও **অবৈধ JSON**। JSON-এর স্ট্রিং আর key সবসময় ডাবল quotes-এ।
* **শেষে বাড়তি কমা।** `[1, 2, 3,]` `json.loads` বাতিল করে `JSONDecodeError` দিয়ে।
* **JSON টেক্সটকে dict ভাবা।** `response_text["id"]` ব্যর্থ হয়, কারণ স্ট্রিং ডিকশনারি নয়। আগে `json.loads` দিয়ে parse করুন।
* **ডেটা বদলাতে GET ব্যবহার।** GET রিকোয়েস্টের কখনো কিছু মোছা বা বদলানো উচিত নয়। ব্রাউজার, cache আর search engine-এর crawler
  ইচ্ছেমতো GET বারবার পাঠায়।
* **status code উপেক্ষা করা।** অনেক নতুন শিক্ষার্থী status 200 ছিল কিনা না দেখেই body পড়েন। 500 পেজেও প্রায়ই body থাকে - একটা
  এরর মেসেজ, আপনার ডেটা নয়।
* **401 আর 403 গুলিয়ে ফেলা।** 401 মানে "আমি জানি না আপনি কে - লগইন করুন"। 403 মানে "আপনি কে জানি, কিন্তু আপনার অনুমতি নেই"।
* **সাধারণ HTTP-তে পাসওয়ার্ড পাঠানো।** HTTPS ছাড়া একই নেটওয়ার্কের যে কেউ সেটা পড়তে পারে।

```python norun
import json
json.loads("{'name': 'Rina'}")   # json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes
```

## নিজে চেষ্টা করুন

আরেকটি উদাহরণের কোডটা বাড়ান আর status code যাচাই করুন।

1. `{"name": "x"}` body দিয়ে একটা `POST` পাঠান।
   *প্রত্যাশিত:* `400`, সাথে `title is required`।
2. কোনো কোড যোগ করার আগে `GET /api/todos` পাঠান।
   *প্রত্যাশিত:* `404`।
3. একটা শাখা যোগ করুন, যাতে `GET /api/todos` `200` আর সব to-do ফেরত দেয়, তারপর সেই রিকোয়েস্টটা সবার আগে পাঠান।
   *প্রত্যাশিত:* `GET 200 {"1": "Buy milk"}` (JSON-এর key সবসময় স্ট্রিং)।

আগে status code ঠিক করুন, তারপর সেটা তৈরি করার কোড লিখুন।

## ছোট অ্যাসাইনমেন্ট

Chrome, Edge বা Firefox-এ যেকোনো ওয়েবসাইট খুলুন, **F12** চাপুন, **Network** ট্যাব বেছে পেজটা রিলোড করুন। তিনটি আলাদা সারিতে
ক্লিক করে প্রতিটির জন্য লিখুন: method, URL, status code আর রেসপন্সের `Content-Type`। অন্তত একটা রেসপন্স খুঁজে বের করুন যার ধরন
`application/json`, আর *Preview* ট্যাবে তার body দেখুন।

তারপর একটা ছোট Python প্রোগ্রাম লিখুন, যা আপনার প্রিয় বইয়ের একটা JSON বর্ণনা (title, author, year, তিনটি genre-র লিস্ট, আর
একটা `available` flag) স্ট্রিং হিসেবে রাখে, `json.loads` দিয়ে parse করে, প্রিন্ট করে "<title> by <author> (<year>)", আর তার
পরে genre-র সংখ্যা।

## সারসংক্ষেপ

* HTTP হলো রিকোয়েস্ট/রেসপন্স কথোপকথন: ভেতরে যায় method + path + header + body, বেরিয়ে আসে status code + header + body।
* GET পড়ে, POST তৈরি করে, PUT বদলে দেয়, PATCH অংশ আপডেট করে, DELETE মোছে।
* Status পরিবার: 2xx সফল, 3xx redirect, 4xx ক্লায়েন্টের ভুল, 5xx সার্ভারের ব্যর্থতা।
* HTTPS = TLS-এর ভেতরে HTTP: encrypted, আর সার্ভার certificate দিয়ে নিজের পরিচয় প্রমাণ করে।
* JSON হলো object, array, string, number, boolean আর null-ওয়ালা টেক্সট; Python-এ `json.loads` আর `json.dumps` ব্যবহার করুন।
* এরপর এক স্তর নিচে তাকাবেন: IP অ্যাড্রেস, DNS আর port দিয়ে রিকোয়েস্ট সার্ভারকে খুঁজেই পায় কীভাবে।
