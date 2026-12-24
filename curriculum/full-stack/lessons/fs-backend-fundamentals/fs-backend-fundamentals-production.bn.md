---
title: "Validation, Error Handling, Logging এবং Configuration"
objectives:
  - প্রতিটি রিকোয়েস্ট body সার্ভারে যাচাই করা এবং 400 দিয়ে field অনুযায়ী error জানানো।
  - একটি কেন্দ্রীয় error handler-এ exception থেকে status code ঠিক করা, একই আকৃতির JSON সহ।
  - level ও request id সহ কাজের log লেখা, এবং তাতে secret ও ব্যক্তিগত ডেটা না রাখা।
  - environment variable থেকে নিরাপদ ডিফল্ট সহ configuration পড়া এবং আবশ্যক মান না থাকলে দ্রুত ব্যর্থ হওয়া।
quiz:
  - question: React form আগেই যাচাই করে email field খালি নয়। তবুও backend-কে কেন আবার যাচাই করতে হবে?
    options:
      - "করতে হবে না - দুবার validation করা পণ্ডশ্রম"
      - "যে কেউ curl বা script দিয়ে রিকোয়েস্ট পাঠাতে পারে, form পুরোপুরি এড়িয়ে"
      - "কারণ React validation শুধু Chrome-এ কাজ করে"
      - "কারণ ডেটাবেস খালি স্ট্রিং রাখতে পারে না"
    explanation: frontend validation ব্যবহারকারীর সুবিধার জন্য; backend validation সঠিকতা ও নিরাপত্তার জন্য। আপনার UI ছাড়াও API-তে পৌঁছানো যায়।
  - question: একটি service-এর গভীরে অপ্রত্যাশিত NullPointerException / TypeError হলো। client-এর কী পাওয়া উচিত?
    options:
      - "200, সাথে body-তে stack trace, যাতে frontend ডেভেলপার debug করতে পারে"
      - "সাধারণ বার্তা সহ 500, আর পুরো stack trace যাবে সার্ভার log-এ"
      - "400 Bad Request"
      - "কোনো response-ই না"
    explanation: stack trace আক্রমণকারীর কাছে ভেতরের খবর ফাঁস করে, আর ব্যবহারকারীর কাছে অর্থহীন। request id সহ বিস্তারিত log করুন; একই id সহ সাধারণ 500 দিন, যাতে support log-এর লাইনটি খুঁজে পায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: environment variable সবসময় স্ট্রিং। "10" * 2 স্ট্রিংটি দুবার লেখে। configuration পড়ার সময় int() দিয়ে রূপান্তর করুন।
  - question: নিচের কোনটি application log-এ লেখা নিরাপদ?
    options:
      - "ব্যর্থ login চেষ্টার ব্যবহারকারীর পাসওয়ার্ড"
      - "পুরো Authorization header"
      - "request id, route, status code এবং কত সময় লাগল"
      - "গ্রাহকের পুরো কার্ড নম্বর"
    explanation: log অনেকে পড়ে এবং দীর্ঘদিন থাকে। secret, token বা পুরো payment ডেটা কখনো log করবেন না; যা রিকোয়েস্ট অনুসরণে সাহায্য করে তা-ই log করুন।
  - question: production-এর ডেটাবেস পাসওয়ার্ড কোথায় রাখা উচিত?
    options:
      - "source code-এ hard-code করে"
      - "Git repository-তে commit করা config ফাইলে"
      - "environment variable বা secret manager-এ, যা অ্যাপ চালু হওয়ার সময় সরবরাহ করা হয়"
      - "frontend-এর .env ফাইলে"
    explanation: কোড শেয়ার হয় এবং চিরকাল version হয়ে থাকে; secret দিতে হবে runtime-এ। frontend bundle-এর সবকিছুই প্রকাশ্য।
  - question: এটি কী প্রিন্ট করে?
    explanation: comprehension secret লুকানো একটি নতুন dictionary বানায়। মূল ডেটা বদলায় না, তাই প্রোগ্রাম সেটি ব্যবহার করতে পারে, আর log করে কেবল নিরাপদ কপিটি।
  - question: production সার্ভারে একটি আবশ্যক environment variable নেই। অ্যাপ্লিকেশনের কী করা উচিত?
    options:
      - "তবুও চালু হওয়া এবং যে রিকোয়েস্টে দরকার সেখানে ব্যর্থ হওয়া"
      - "চালু হতে অস্বীকার করা এবং কোন variable নেই তা প্রিন্ট করা"
      - "ডেভেলপারের local মান ব্যবহার করা"
      - "একটি random মান বানানো"
    explanation: চালুর সময় ব্যর্থ হলে যিনি deploy করছেন তিনি সাথে সাথে টের পান। আধা-configure করা সার্ভার পরে ব্যবহারকারীর সামনে ব্যর্থ হয়।
exercise:
  prompt: >
    `load_config(env)` সম্পূর্ণ করুন। `PORT` পড়ুন int হিসেবে (ডিফল্ট 8000), `DEBUG` True হবে কেবল যেকোনো অক্ষর-ভঙ্গিতে
    "true", "1" বা "yes" হলে (ডিফল্ট False), আর `DATABASE_URL` আবশ্যক স্ট্রিং - না থাকলে বা খালি হলে
    `ValueError("DATABASE_URL is required")` raise করুন।
  hint: স্ট্রিংটি খালি নয় বলে bool("false") হলো True। env.get("DEBUG", "").lower()-কে গ্রহণযোগ্য শব্দের একটি set-এর সাথে তুলনা করুন, আর int(env.get("PORT", "8000")) ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনের layered সার্ভারটি ঠিকঠাক চলে, যদি সবাই ভদ্র আচরণ করে। production তেমন নয়। ব্যবহারকারী সংখ্যার field-এ emoji
paste করেন, script আধা-খালি JSON পাঠায়, সবচেয়ে খারাপ মুহূর্তে ডেটাবেস restart হয়, আর কেউ ভুল পাসওয়ার্ড দিয়ে deploy করে
বসে। চারটি অভ্যাস শখের সার্ভারকে একটি কোম্পানির চালানোর উপযোগী সার্ভার থেকে আলাদা করে: ইনপুট **validate** করা, এক জায়গায়
**error সামলানো**, যা ঘটল তা **log** করা, আর environment থেকে **configuration** পড়া। interviewer-রা চারটিই জিজ্ঞেস করেন,
কারণ আসল outage এখান থেকেই আসে।

## সহজ ব্যাখ্যা

**Validation** মানে কোনো কাজ করার *আগে* ইনপুটের আকৃতি ও বিষয়বস্তু যাচাই করা: আবশ্যক field আছে, type ঠিক, মান সীমার
মধ্যে। কিছু ভুল হলে প্রতিটি field-এর error সহ `400 Bad Request` দিন, যাতে form সঠিক input-এর পাশে বার্তা দেখাতে পারে।
validation থাকে প্রান্তে (controller বা DTO/serializer); গভীরতর business rule ("email আগে থেকেই registered" হলে `409`) থাকে
service-এ।

**Error handling** মানে প্রতিটি ব্যর্থতা একটি অনুমানযোগ্য response-এ পরিণত হওয়া। service অর্থবহ exception ছোঁড়ে
(`NotFoundError`, `ConflictError`); **একটি কেন্দ্রীয় handler** সেগুলোকে status code ও একই আকৃতির JSON-এ রূপ দেয়:

```text
{ "status": 404, "error": "Not Found", "message": "task 7 not found", "requestId": "r-1f3a" }
```

অজানা exception সাধারণ বার্তা সহ `500` হয়। Spring Boot এটি করে `@RestControllerAdvice` দিয়ে; Django REST Framework একটি
custom `EXCEPTION_HANDLER` দিয়ে; Express একটি error middleware দিয়ে।

**Logging** হলো সার্ভারের ডায়েরি। প্রতিটি লাইনে থাকে একটি **level** - `DEBUG` (ডেভেলপারের জন্য বিস্তারিত), `INFO`
(স্বাভাবিক ঘটনা, যেমন "order 42 created"), `WARNING` (অস্বাভাবিক কিন্তু সামলানো হয়েছে), `ERROR` (একটি রিকোয়েস্ট ব্যর্থ) -
এবং প্রাসঙ্গিক তথ্য, যেমন **request id**, যাতে অনেক লাইনের ভেতরে একটি রিকোয়েস্ট অনুসরণ করা যায়। log যায় standard
output-এ; platform সেগুলো সংগ্রহ করে।

**Configuration** - port, database URL, API key, feature flag - আপনার laptop, test সার্ভার ও production-এ ভিন্ন হয়, কিন্তু
কোড ভিন্ন হওয়া চলবে না। তাই কোড **environment variable** পড়ে, সঠিক type-এ রূপান্তর করে, ক্ষতিহীন setting-এ নিরাপদ ডিফল্ট
দেয়, আর আবশ্যক কিছু না থাকলে চালুর সময়েই **দ্রুত ব্যর্থ হয়**।

## বাস্তব জীবনের উপমা

হাসপাতালের reception একইভাবে কাজ করে। ডাক্তার দেখানোর আগে receptionist আপনার form যাচাই করেন: "জন্মতারিখ নেই", "ফোন
নম্বরে অক্ষর আছে" (validation, 400)। আপনি যে ডাক্তার চাইলেন তিনি সেখানে না থাকলে কাঁধ ঝাঁকানোর বদলে স্পষ্ট উত্তর পান (ম্যাপ
করা error, 404)। প্রতিটি সাক্ষাৎ ticket নম্বর সহ রেজিস্টারে লেখা হয় (request id সহ log লাইন), কিন্তু সেখানে কেউ আপনার কার্ডের
PIN লেখে না। আর একই হাসপাতাল software প্রতিটি শাখায় চলে; শুধু শাখার নাম-ঠিকানা আসে একটি settings শিট থেকে (environment
variable)।

## কোড উদাহরণ

চারটি ধারণাই দেখানো একটি ছোট Python রিকোয়েস্ট pipeline। এটি কেবল standard library দিয়ে চলে।

```python
import json
import logging
import os
import sys

# Configuration: from the environment, converted, with safe defaults.
os.environ.setdefault("APP_LOG_LEVEL", "INFO")
MAX_TITLE = int(os.environ.get("MAX_TITLE_LENGTH", "40"))
logging.basicConfig(stream=sys.stdout, level=os.environ["APP_LOG_LEVEL"],
                    format="%(levelname)s %(message)s")
log = logging.getLogger("tasks")


class NotFoundError(Exception):
    pass


TASKS = {1: {"id": 1, "title": "Buy milk"}}


def validate_task(body):
    errors = {}
    if not isinstance(body, dict):
        return {"body": "must be a JSON object"}
    title = body.get("title")
    if not isinstance(title, str) or not title.strip():
        errors["title"] = "is required"
    elif len(title.strip()) > MAX_TITLE:
        errors["title"] = f"must be at most {MAX_TITLE} characters"
    priority = body.get("priority", 3)
    if isinstance(priority, bool) or not isinstance(priority, int) or not 1 <= priority <= 5:
        errors["priority"] = "must be a whole number from 1 to 5"
    return errors


def get_task(task_id):
    if task_id not in TASKS:
        raise NotFoundError(f"task {task_id} not found")
    return TASKS[task_id]


def handle(request_id, method, raw_body=None, task_id=None):
    try:
        if method == "GET":
            return 200, get_task(task_id)
        body = json.loads(raw_body)
        errors = validate_task(body)
        if errors:
            log.info("%s validation failed fields=%s", request_id, sorted(errors))
            return 400, {"status": 400, "message": "Validation failed", "fieldErrors": errors}
        task = {"id": max(TASKS) + 1, "title": body["title"].strip()}
        TASKS[task["id"]] = task
        log.info("%s task created id=%s", request_id, task["id"])
        return 201, task
    except NotFoundError as e:
        log.warning("%s %s", request_id, e)
        return 404, {"status": 404, "message": str(e), "requestId": request_id}
    except Exception:
        log.exception("%s unexpected error", request_id)  # full traceback goes to the log only
        return 500, {"status": 500, "message": "Internal server error", "requestId": request_id}


print(handle("r-01", "POST", '{"title": "  Call Ayesha  ", "priority": 2}'))
print(handle("r-02", "POST", '{"title": "", "priority": "high"}'))
print(handle("r-03", "GET", task_id=99))
print(handle("r-04", "POST", "{not json"))
```

## ধাপে ধাপে বিশ্লেষণ

1. Configuration চালুর সময় একবার পড়া হয়। `MAX_TITLE_LENGTH` ঐচ্ছিক, তাই এর ডিফল্ট আছে; environment মান সবসময় স্ট্রিং
   বলে `int()` দিয়ে রূপান্তর করা হয়।
2. `logging.basicConfig` level সামনে রেখে log standard output-এ পাঠায়। ব্যস্ত সার্ভারে `APP_LOG_LEVEL`-কে `WARNING` করলে
   কোড না ছুঁয়েই `INFO` লাইনগুলো লুকিয়ে যায়।
3. `validate_task` প্রথম ভুলে থেমে না গিয়ে **সব** field error সংগ্রহ করে, যাতে ব্যবহারকারী একবারেই পুরো form ঠিক করতে পারেন।
   `bool` যাচাইটি খেয়াল করুন: Python-এ `True` একটি `int`, আর আপনি চান না `"priority": true` 1 হিসেবে পাশ করুক।
4. রিকোয়েস্ট `r-01` বৈধ: title trim হয় এবং 201 ফেরত আসে।
5. `r-02` দুটি field-এ validation-এ ব্যর্থ হয়ে `fieldErrors` সহ 400 পায়। ব্যবহারকারীর ইনপুট নয়, শুধু field-এর *নামগুলো* log
   হয়।
6. `r-03` "service" ফাংশনে `NotFoundError` raise করে; handler একে 404-এ রূপ দেয়।
7. `r-04` ভাঙা JSON পাঠায়। `json.loads` এমন exception তোলে যা কোড ধরে রাখেনি, তাই শেষ ভরসার শাখাটি পুরো traceback log করে
   (`log.exception`) এবং request id সহ সাধারণ 500 ফেরত দেয়। ভালো পরবর্তী সংশোধন হলো `json.JSONDecodeError` ধরে 400 দেওয়া -
   বিকৃত ইনপুট client-এর দোষ, সার্ভারের নয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি `handle` ফাংশনের ভেতরেই error ম্যাপ করা হয়েছিল। এবার আসল service-এ থাকা দুটি পুনর্ব্যবহারযোগ্য হাতিয়ার:
নিজের status code বহন করা **exception-এর একটি পরিবার**, আর একটি **redaction** ধাপ, যাতে secret কখনো log-এ না পৌঁছায়।

```python
SECRET_KEYS = {"password", "token", "authorization", "card_number"}


class ApiError(Exception):
    status = 500


class BadRequest(ApiError):
    status = 400


class Conflict(ApiError):
    status = 409


def redact(data):
    return {k: ("***" if k.lower() in SECRET_KEYS else v) for k, v in data.items()}


EMAILS = {"rina@example.org"}


def register(body):
    missing = [f for f in ("email", "password") if not body.get(f)]
    if missing:
        raise BadRequest("missing: " + ", ".join(missing))
    if body["email"] in EMAILS:
        raise Conflict("email already registered")
    EMAILS.add(body["email"])
    return 201


def run(body):
    print("LOG request", redact(body))
    try:
        return register(body), "created"
    except ApiError as e:
        return e.status, str(e)


print(run({"email": "karim@example.org", "password": "s3cret"}))
print(run({"email": "rina@example.org", "password": "x"}))
print(run({"email": "mitu@example.org"}))
```

এখানে নতুন যা আছে:

* প্রতিটি exception class নিজের status জানে, তাই **একটি** `except ApiError`-ই সবগুলো সামলায়। নতুন ধরনের error-এর জন্য শুধু
  একটি ছোট class লাগে।
* `redact` log-এর জন্য একটি নিরাপদ কপি বানায়। প্রথম রিকোয়েস্টটি log হয়
  `LOG request {'email': 'karim@example.org', 'password': '***'}` হিসেবে এবং ফেরত দেয় `(201, 'created')`।
* দ্বিতীয়টি ফেরত দেয় `(409, 'email already registered')` আর তৃতীয়টি `(400, 'missing: password')`, প্রতিটি নিজের
  `LOG request` লাইনের পরে।
* email ঠিকানাও ব্যক্তিগত ডেটা। আসল সিস্টেমে সাধারণত এর বদলে user id log করা হয়।

## সাধারণ ভুলগুলো

* **শুধু frontend-এ validate করা।** যেকোনো HTTP client আপনার form এড়িয়ে যেতে পারে।
* **client-কে stack trace ফেরত দেওয়া।** এতে ফাইলের path, library version ও SQL ফাঁস হয়। বরং log করুন।
* **সবকিছু ধরে 200 ফেরত দেওয়া।** গিলে ফেলা error নীরব ডেটা হারানো হয়ে যায়। ম্যাপ করুন, log করুন।
* level-ওয়ালা log-এর বদলে **production-এ রয়ে যাওয়া `print()` debugging**, অথবা request id ছাড়া log, যা মিলিয়ে দেখা যায় না।
* **secret বা ব্যক্তিগত ডেটা log করা** - পাসওয়ার্ড, token, পুরো কার্ড নম্বর, জাতীয় পরিচয়পত্র নম্বর।
* **env মান যে স্ট্রিং তা ভুলে যাওয়া।** Python-এ `bool("false")` হলো `True`, আর JavaScript-এ `"false"` truthy। স্পষ্টভাবে
  parse করুন।
* **Git-এ secret।** placeholder মান সহ একটি `.env.example` commit করুন, আর আসল `.env` রাখুন `.gitignore`-এ।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণগুলোর উপর কাজ করুন।

1. **অনুপস্থিত সব setting।** `check(env, names)` লিখুন, যা শুধু প্রথমটি নয়, অনুপস্থিত বা খালি সব নাম ফেরত দেয়।
   *প্রত্যাশিত:* খালি dictionary ও ঐ দুটি নাম দিলে `['DATABASE_URL', 'SECRET_KEY']`।
2. **নতুন ধরনের error।** status 403 সহ `Forbidden` যোগ করুন এবং email `@blocked.test` দিয়ে শেষ হলে raise করুন।
   *প্রত্যাশিত:* `except` block না বদলেই status `403`।
3. **আরও ভালো JSON error।** প্রথম উদাহরণে সাধারণ `except`-এর আগে `json.JSONDecodeError` ধরুন।
   *প্রত্যাশিত:* `r-04` রিকোয়েস্ট এখন `500`-এর বদলে `400` দেয়।

প্রতিটি বদলের পর log আউটপুট এমনভাবে পড়ুন যেন রাত ২টায় আপনি on-call-এ আছেন: কী হলো আর কোন রিকোয়েস্টে হলো, log কি তা বলছে?

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণের task API নিয়ে তিনটি জিনিস যোগ করুন: একই field যাচাই করে এমন একটি `PUT`, title আগে থেকে থাকলে raise হওয়া
`ConflictError` (409-এ ম্যাপ করা), আর environment থেকে পড়া `REQUIRE_AUTH` flag, যা ডিফল্টভাবে চালু। চারটি নমুনা রিকোয়েস্টের
প্রতিটির জন্য কোন log লাইনগুলো আশা করেন তা লিখে রাখুন - তারপর চালিয়ে মিলিয়ে দেখুন।

## সারসংক্ষেপ

* প্রতিটি রিকোয়েস্ট সার্ভারে validate করুন; field অনুযায়ী error সহ 400 দিন।
* service-এ অর্থবহ exception ছোঁড়ুন এবং **একটি** handler-এ একই আকৃতির JSON error-এ ম্যাপ করুন; অজানা error ভেতরের খবর ফাঁস
  না করে 500 হয়।
* level ও request id সহ log করুন; secret বা ব্যক্তিগত ডেটা কখনো log করবেন না।
* environment variable থেকে configuration পড়ুন, type রূপান্তর করুন, ক্ষতিহীন মানে ডিফল্ট দিন, আর আবশ্যক মান না থাকলে দ্রুত
  ব্যর্থ হোন।
