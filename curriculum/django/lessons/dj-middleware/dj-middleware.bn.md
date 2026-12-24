---
title: "Middleware: প্রতিটি রিকোয়েস্টের চারপাশের কোড"
objectives:
  - "\"onion\" model ব্যাখ্যা করা - রিকোয়েস্ট MIDDLEWARE লিস্ট ধরে নিচে নামে, রেসপন্স উপরে ফিরে আসে।"
  - Django-র ডিফল্ট MIDDLEWARE setting পড়া এবং তার ক্রম কেন গুরুত্বপূর্ণ তা ব্যাখ্যা করা।
  - get_response প্যাটার্ন দিয়ে function-based ও class-based middleware লেখা।
  - view কল না করেই রেসপন্স রিটার্ন করে রিকোয়েস্ট short-circuit করা।
quiz:
  - question: MIDDLEWARE = [A, B, C] হলে ব্রাউজারে ফেরার পথে রেসপন্স কোন ক্রমে পার হয়?
    options: ["A, B, C", "C, B, A", "শুধু C রেসপন্স দেখে", "ক্রমটি এলোমেলো"]
    explanation: রিকোয়েস্ট যায় A -> B -> C -> view; রেসপন্স গুটিয়ে আসে C -> B -> A, পেঁয়াজের স্তরের মতো।
  - question: SessionMiddleware কেন AuthenticationMiddleware-এর আগে থাকতেই হবে?
    options:
      - "বর্ণানুক্রম বাধ্যতামূলক"
      - "AuthenticationMiddleware request.session থেকে user id পড়ে, যা SessionMiddleware তৈরি করে"
      - "SessionMiddleware বেশি দ্রুত"
      - "এতে কিছু যায় আসে না"
    explanation: request.user session থেকে lazy ভাবে লোড হয়। request.session না থাকলে AuthenticationMiddleware ImproperlyConfigured তোলে এবং বলে তার session middleware দরকার।
  - question: এটি কী প্রিন্ট করে?
    explanation: A "A" যোগ করে B-কে কল করে, B "B" যোগ করে view-কে কল করে ("ABV"); ফেরার পথে B জোড়ে "b", তারপর A জোড়ে "a"।
  - question: একটি middleware get_response(request) কল করার আগেই HttpResponseForbidden() রিটার্ন করল। এরপর কী চলে?
    options:
      - "view তবুও চলে, তবে তার রেসপন্স বদলে দেওয়া হয়"
      - "view ও তার নিচের middleware বাদ পড়ে; উপরের middleware-গুলো তবুও 403 রেসপন্সটি process করে"
      - "সব middleware-এর রেসপন্স-কোড বাদ পড়ে"
      - "Django ImproperlyConfigured তোলে"
    explanation: আগেভাগে return করলে ভেতরের স্তরগুলো short-circuit হয়। রেসপন্স আগে চলে আসা স্তরগুলো ধরে বাইরে ফিরে যায়।
  - question: middleware-এর বাইরের factory অংশটি (def my_middleware(get_response) / __init__) কখন চলে?
    options: ["প্রতিটি রিকোয়েস্টে", "একবার, সার্ভার চালু হয়ে chain গড়ার সময়", "শুধু POST রিকোয়েস্টে", "প্রতিটি রেসপন্সের পরে"]
    explanation: Django start-up এ একবারই chain গড়ে। রিকোয়েস্ট প্রতি কাজ থাকে ভেতরের ফাংশনে বা __call__-এ।
  - question: এটি কী প্রিন্ট করে?
    explanation: inner view কল না করেই উত্তর দেয়, তাই "view" কখনো আসে না। outer তার উপরে, তাই short-circuit রেসপন্সের উপরেও get_response-এর পরের কোড চলে।
  - question: প্রতিটি IP address গত এক মিনিটে কয়টি রিকোয়েস্ট করেছে তা জমা রাখতে চান। production-এর Django middleware-এ কোথায় রাখা খারাপ?
    options:
      - "Redis এর মতো একটি shared cache"
      - "middleware instance-এর একটি attribute"
      - "ডেটাবেস"
      - "shared backend সহ Django-র cache framework"
    explanation: production-এ কয়েকটি worker process চলে, প্রতিটির নিজস্ব middleware instance থাকে, তাই self-এর counter প্রতিটিতে আলাদা এবং restart-এ হারিয়ে যায়। ভাগ করা state রাখতে হয় shared store-এ।
exercise:
  prompt: >
    `block_ip_middleware` শেষ করুন। `request["ip"]` যদি `BLOCKED`-এ থাকে, view কল **না করেই**
    `{"status": 403, "headers": {}, "body": "Forbidden"}` রিটার্ন করুন। নইলে view কল করে তার রেসপন্সে
    `"X-Served-By": "campus"` header যোগ করুন। শেষ লাইনটি প্রমাণ করে view মাত্র একবার চলেছে।
  hint: ভেতরের ফাংশনের একেবারে উপরে একটি if বসান যা 403-এর dict রিটার্ন করে; get_response-এর পর response["headers"]["X-Served-By"] = "campus" বসান।
---

## কেন এটা গুরুত্বপূর্ণ

কিছু কাজ **প্রতিটি** রিকোয়েস্টে হতেই হয়, কোন view সামলাচ্ছে তা যাই হোক: session লোড করা, `request.user` বের করা, CSRF token যাচাই,
security header যোগ করা, ধীর রিকোয়েস্ট log করা, অপব্যবহারকারী client আটকানো। এই কোড প্রতিটি view-তে কপি করলে রক্ষণাবেক্ষণ অসম্ভব
হতো। Django-র উত্তর হলো **middleware**: আপনার view-গুলোর চারপাশে জড়ানো ছোট ছোট স্তর। আপনি ইতিমধ্যেই এর সাতটির উপর নির্ভর করছেন -
প্রতিটি নতুন project `settings.py`-তে এগুলো তালিকাভুক্ত করে - আর আজ হোক কাল হোক "`request.user` নেই কেন?" বা "আমার header কোথায়
গেল?" ধরনের কোনো বাগ আপনাকে লিস্টটি মন দিয়ে পড়তে পাঠাবে।

## সহজ ব্যাখ্যা

middleware হলো এমন একটি ফাংশন, যা *পরের* handler-টি (`get_response`) পায় এবং নতুন একটি handler রিটার্ন করে, যেটি সেটিকে কল করার
**আগে** এবং/অথবা **পরে** কিছু করে:

```text
            request                                     response
  ব্রাউজার ----------> SecurityMiddleware ---------------------> ব্রাউজার
                        SessionMiddleware                ^
                          CsrfViewMiddleware             |
                            AuthenticationMiddleware     |
                              আপনার view ---------------/
```

* **ভেতরে ঢোকার** পথে middleware চলে `MIDDLEWARE`-এর ক্রমে, উপর থেকে নিচে।
* **বেরোনোর** পথে রেসপন্স সেগুলোর ভেতর দিয়ে যায় নিচ থেকে উপরে।
* একটি middleware `get_response` কল না করে নিজেই রেসপন্স রিটার্ন করতে পারে - তখন ভেতরের স্তর ও view কখনো চলে না। একে বলে
  **short-circuiting**; token না থাকলে `CsrfViewMiddleware` এটাই করে।

Django 5.2 project-এর ডিফল্ট লিস্ট:

```python norun
# campus/settings.py
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
```

ক্রমটি সাজসজ্জা নয়: authentication-এর session লাগে, messages-এর session লাগে, আর `request.user` পড়ে এমন যেকোনো কিছু থাকতে হবে
`AuthenticationMiddleware`-এর নিচে। Django 5.1 যোগ করেছে `django.contrib.auth.middleware.LoginRequiredMiddleware`, যা
`@login_not_required` চিহ্ন না থাকলে প্রতিটি view-তে লগইন বাধ্যতামূলক করে; এটি `AuthenticationMiddleware`-এর পরে আসতে হবে।

## বাস্তব জীবনের উপমা

বিমানবন্দরের নিরাপত্তার কথা ভাবুন। আপনার ব্যাগ নির্দিষ্ট ক্রমে কয়েকটি স্টেশন পার হয়: টিকিট যাচাই, পাসপোর্ট কন্ট্রোল, এক্স-রে, গেট।
প্রতিটি স্টেশন আপনাকে যেতে দিতে পারে অথবা সাথে সাথে ফেরত পাঠাতে পারে (short-circuit) - পাসপোর্ট ছাড়া কোনো যাত্রী গেট পর্যন্ত
পৌঁছায়ই না। নামার সময় উল্টো দিকে পার হন কাস্টমস ও ব্যাগেজ। টিকিট যাচাইয়ের আগে এক্স-রে বসালে পরিশ্রম নষ্ট; গেটের পরে পাসপোর্ট
কন্ট্রোল বসালে তা অকেজো। middleware-এর ক্রমের বেলায়ও তাই।

## কোড উদাহরণ

Campus Events-এর একটি আসল middleware, যা প্রতিটি রিকোয়েস্টে কত সময় লাগছে তা মাপে:

```python norun
# events/middleware.py
import logging
import time

logger = logging.getLogger(__name__)


class RequestTimingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response          # runs once, when the server starts

    def __call__(self, request):
        start = time.perf_counter()               # before the view
        response = self.get_response(request)
        elapsed_ms = (time.perf_counter() - start) * 1000   # after the view
        response["X-Elapsed-ms"] = f"{elapsed_ms:.1f}"
        if elapsed_ms > 500:
            logger.warning("Slow request %s %s: %.0f ms", request.method, request.path, elapsed_ms)
        return response
```

dotted path দিয়ে এটি register করুন, উপরের দিকে, যাতে প্রায় সবকিছু মাপে:

```python norun
MIDDLEWARE = [
    "events.middleware.RequestTimingMiddleware",
    "django.middleware.security.SecurityMiddleware",
    # ... the rest of the default list ...
]
```

একই প্যাটার্ন সাদা পাইথনে - রান করে লাইনগুলোর ক্রম লক্ষ করুন:

```python
def view(request):
    print("    view handles", request["path"])
    return {"status": 200, "headers": {}}

def logging_middleware(get_response):
    print("setup: logging")
    def middleware(request):
        print("logging: request in")
        response = get_response(request)
        print("logging: response out", response["status"])
        return response
    return middleware

def auth_middleware(get_response):
    print("setup: auth")
    def middleware(request):
        request["user"] = "rina" if request.get("cookie") == "sid-1" else "anonymous"
        print("  auth: user is", request["user"])
        if request["path"].startswith("/events/new/") and request["user"] == "anonymous":
            print("  auth: short-circuit")
            return {"status": 302, "headers": {"Location": "/accounts/login/"}}
        return get_response(request)
    return middleware

def build_handler(view, middleware_list):
    handler = view
    for factory in reversed(middleware_list):   # innermost first, like Django
        handler = factory(handler)
    return handler

handler = build_handler(view, [logging_middleware, auth_middleware])
handler({"path": "/events/", "cookie": "sid-1"})
handler({"path": "/events/new/"})
```

## ধাপে ধাপে বিশ্লেষণ

1. `build_handler` view-কে ভেতর থেকে বাইরের দিকে মোড়ায়: প্রথমে `auth_middleware(view)`, তারপর তার চারপাশে
   `logging_middleware(...)`। এ কারণেই setup লাইনে "auth" আগে ও "logging" পরে প্রিন্ট হয় - এবং এ কারণেই Django `MIDDLEWARE` উল্টো
   দিক থেকে হেঁটে chain গড়ে।
2. প্রথম রিকোয়েস্ট ঢোকে `logging`-এ, তারপর `auth`, তারপর view; বেরোনোর পথে কলের পরে কোড আছে কেবল `logging`-এর, তাই status সবার
   শেষে সেটিই প্রিন্ট করে।
3. দ্বিতীয় রিকোয়েস্টটি anonymous এবং লক্ষ্য `/events/new/`। `auth` view কল না করে 302 রিটার্ন করে - view-এর লাইন আর প্রিন্ট হয় না -
   তবু `logging` রেসপন্সটি দেখে, কারণ সেটি বাইরের স্তর।
4. `RequestTimingMiddleware`-এ `__init__` হলো একবারের setup আর `__call__` রিকোয়েস্ট প্রতি অংশ। রিকোয়েস্ট প্রতি state রাখুন local
   variable-এ, কখনো `self`-এ নয়: একই instance সব রিকোয়েস্ট সামলায়, সম্ভবত একসাথে কয়েকটি thread থেকে।
5. `response["X-Elapsed-ms"] = ...` Django-র `HttpResponse`-এ একটি HTTP header বসায়।
6. class-based middleware hook-ও সংজ্ঞায়িত করতে পারে: `process_view(request, view_func, view_args, view_kwargs)` চলে view কল হওয়ার
   ঠিক আগে, আর `process_exception(request, exception)` চলে view exception তুললে।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি স্তরগুলোর ক্রম দেখিয়েছে। এটি দেখায় নিজের state রাখা একটি স্তর, আর এমন আরেকটি স্তর যা view-এর **exception**-কে
পরিচ্ছন্ন রেসপন্সে পরিণত করে, যাতে বাইরের স্তরগুলো তখনও স্বাভাবিক ফলাফলই দেখে।

```python
def view(request):
    if request["path"] == "/broken/":
        raise ValueError("no such column")
    return {"status": 200, "headers": {}}

def request_id_middleware(get_response):
    counter = 0                                  # lives as long as the server process
    def middleware(request):
        nonlocal counter
        counter += 1
        request["id"] = f"req-{counter}"
        response = get_response(request)
        response["headers"]["X-Request-ID"] = request["id"]
        print(request["id"], request["path"], response["status"])
        return response
    return middleware

def rate_limit_middleware(get_response, limit=2):
    seen = {}
    def middleware(request):
        ip = request["ip"]
        seen[ip] = seen.get(ip, 0) + 1
        if seen[ip] > limit:
            return {"status": 429, "headers": {}}
        return get_response(request)
    return middleware

def errors_to_500(get_response):
    def middleware(request):
        try:
            return get_response(request)
        except Exception as exc:
            print("logged:", type(exc).__name__, exc)
            return {"status": 500, "headers": {}}
    return middleware

handler = request_id_middleware(rate_limit_middleware(errors_to_500(view)))
for ip, path in [("a", "/events/"), ("a", "/broken/"), ("a", "/events/"), ("b", "/events/")]:
    handler({"ip": ip, "path": path})
```

এখানে নতুন যা আছে:

* `request_id_middleware` সবচেয়ে বাইরের স্তর, তাই এটি **প্রতিটি** রেসপন্সে ছাপ দেয়, 429 ও 500 সহ। প্রথম লাইনটি
  `req-1 /events/ 200`।
* ভাঙা view-টি exception তোলে। সবচেয়ে ভেতরের স্তর `logged: ValueError no such column` log করে 500 রিটার্ন করে, তারপর প্রিন্ট হয়
  `req-2 /broken/ 500`। স্তরগুলোর মাঝে Django এই রূপান্তরটি আপনার হয়ে করে।
* `a` address থেকে তৃতীয় রিকোয়েস্টটি সীমা ছাড়িয়েছে: `req-3 /events/ 429`, এবং view কল হয় না। `b` address-এর গোনা আলাদা, তাই সে পায়
  `req-4 /events/ 200`।
* এই একক-process demo-তে counter ও `seen` dictionary ঠিক আছে। production-এ প্রতিটি worker process-এর নিজস্ব কপি থাকত, তাই ভাগ করা
  সীমা রাখতে হয় shared cache-এ।

## সাধারণ ভুলগুলো

* **ভুল অবস্থান।** `request.user` পড়ে এমন middleware `AuthenticationMiddleware`-এর উপরে রাখলে ব্যর্থ হয়
  *'WSGIRequest' object has no attribute 'user'* দিয়ে।
* **রেসপন্স রিটার্ন করতে ভুলে যাওয়া।** `__call__` যদি `return response` ছাড়া শেষ হয়, বাইরের স্তরগুলো পায় `None`, এবং রিকোয়েস্ট
  *'NoneType' object has no attribute 'status_code'* এর মতো একটি `AttributeError` দিয়ে ব্যর্থ হয়।
* **`self`-এ রিকোয়েস্টের ডেটা রাখা।** একটি middleware instance সবাই ভাগ করে; `self.user = request.user` save করলে একসাথে চলা
  রিকোয়েস্টগুলোর মধ্যে ডেটা ফাঁস হয়।
* **প্রতিটি রিকোয়েস্টে ভারী কাজ।** যেসব রিকোয়েস্টের দরকার নেই সেগুলোতেও middleware চলে। এখানে ডেটাবেস query আপনার traffic-কে গুণ
  করে - আগে `request.path` দিয়ে ছাঁকুন, অথবা logic-টি যে view-এর দরকার সেখানে সরান।
* **একটি view-এর প্রয়োজনে middleware ব্যবহার।** শুধু ইভেন্ট পেজগুলোর যাচাই দরকার হলে decorator বা mixin বেশি পরিষ্কার।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **ক্রম অদলবদল।** প্রথম প্রোগ্রামে `[auth_middleware, logging_middleware]` ব্যবহার করে cookie ছাড়া `/events/new/` চান।
   *প্রত্যাশিত:* কোনো `logging: request in` লাইন নেই, কারণ short-circuit তার উপরেই ঘটে।
2. **একটি header যোগ করুন।** প্রথম প্রোগ্রামের view-এর চারপাশে এমন middleware লিখুন যা
   `response["headers"]["X-Frame-Options"] = "DENY"` বসায়, এবং header-গুলো প্রিন্ট করুন।
   *প্রত্যাশিত:* `{'X-Frame-Options': 'DENY'}`।
3. **কিছু path বাদ দিন।** `rate_limit_middleware` এমনভাবে বদলান যাতে `/static/` দিয়ে শুরু হওয়া path কখনো গোনা না হয়, তারপর limit 2
   দিয়ে এমন তিনটি রিকোয়েস্ট ও একটি `/events/` রিকোয়েস্ট পাঠিয়ে প্রতিটির status প্রিন্ট করুন (view-ই উত্তর দিক)।
   *প্রত্যাশিত:* `200 200 200 200`।

আপনার middleware উপেক্ষিত হচ্ছে মনে হলে factory-তে এক লাইন প্রিন্ট করুন: সেটি কখনো না এলে middleware-টি chain গড়া লিস্টে নেই।

## ছোট অ্যাসাইনমেন্ট

আপনার project-এ `RequestTimingMiddleware` যোগ করুন, কয়েকটি পেজ খুলে ব্রাউজারের developer tools-এ (Network tab) `X-Elapsed-ms`
header দেখুন। তারপর একটি `MaintenanceModeMiddleware` লিখুন, যা `settings.MAINTENANCE_MODE` `True` হলে "Back soon" লেখাসহ 503 পেজ
রিটার্ন করে, তবে `/admin/` দিয়ে শুরু হওয়া path বাদে। লিস্টের উপরে, তারপর নিচে রেখে দেখুন এবং প্রতিটি অবস্থানে আর কোন কোন
middleware তখনও চলে তা ব্যাখ্যা করুন।

## সারসংক্ষেপ

* middleware প্রতিটি রিকোয়েস্টকে মোড়ায়: ঢোকার পথে `MIDDLEWARE` লিস্ট ধরে নিচে, বেরোনোর পথে আবার উপরে।
* প্যাটার্নটি হলো একটি factory, যা একবার `get_response` পায় এবং রিকোয়েস্ট প্রতি handler রিটার্ন করে।
* আগেভাগে রেসপন্স রিটার্ন করলে view ও ভেতরের middleware short-circuit হয়।
* ক্রম গুরুত্বপূর্ণ: authentication-এর আগে session, `request.user` ব্যবহারকারী সবকিছুর আগে authentication।
* এরপর: static file - CSS, JavaScript ও ছবি কীভাবে ব্রাউজারে পৌঁছায়।
