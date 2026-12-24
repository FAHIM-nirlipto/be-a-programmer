---
title: "HTTP রিকোয়েস্ট ও রেসপন্স"
objectives:
  - একটি raw HTTP রিকোয়েস্ট ও রেসপন্স লাইন ধরে ধরে পড়া।
  - কাজ অনুযায়ী সঠিক মেথড বেছে নেওয়া - GET, POST, PUT, PATCH, DELETE।
  - header, ফাঁকা লাইন ও body ব্যাখ্যা করা, এবং Content-Type ও Location কী করে তা বলা।
  - raw HTTP-র সাথে Django-র HttpRequest ও HttpResponse অবজেক্টের সম্পর্ক বোঝা।
quiz:
  - question: একজন ছাত্র কোনো ইভেন্টে "Register" এ ক্লিক করল। ফর্মটির কোন মেথড ব্যবহার করা উচিত?
    options: ["GET", "POST", "HEAD", "OPTIONS"]
    explanation: রেজিস্টার করলে সার্ভারের ডেটা বদলায়। GET-কে অবশ্যই safe (কোনো side effect ছাড়া) হতে হবে, কারণ ব্রাউজার, crawler ও prefetcher যখন-তখন GET রিকোয়েস্ট আবার পাঠায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: request line-এ স্পেস দিয়ে আলাদা করা তিনটি অংশ থাকে। target-কে ? দিয়ে ভাগ করলে query string বাদ পড়ে।
  - question: একটি HTTP message-এ header ও body আলাদা হয় কী দিয়ে?
    options: ["একটি সেমিকোলন", "একটি ফাঁকা লাইন", "BODY শব্দটি", "একটি Content-Length header"]
    explanation: প্রথম ফাঁকা লাইনে (CRLF CRLF) header শেষ হয়। এর পরের সবকিছু body। body-তে কত byte আশা করতে হবে তা জানায় Content-Length।
  - question: একটি POST সফলভাবে ইভেন্ট তৈরি করার পর Django view-এর সাধারণত কী রিটার্ন করা উচিত?
    options:
      - "একই ফর্মসহ আবার 200"
      - "নতুন ইভেন্টের পেজে একটি redirect (302)"
      - "404, কারণ ইভেন্টটি আগে ছিল না"
      - "500, যাতে ব্রাউজার রিলোড করে"
    explanation: Post/Redirect/Get প্যাটার্ন ব্রাউজারকে একটি GET পেজে পাঠায়, ফলে রিফ্রেশ করলে ফর্ম দুবার সাবমিট হয় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: সাধারণ dict case-sensitive। HTTP header-এর নাম case-insensitive, এজন্যই Django দেয় request.headers, যা একটি case-insensitive mapping।
  - question: এটি কী প্রিন্ট করে?
    explanation: স্ট্রিংটিতে 4টি অক্ষর, কিন্তু UTF-8 এ é অক্ষরটি 2 byte নেয়, তাই encode করা body 5 byte লম্বা। Content-Length byte গোনে, এজন্য একে encode করা body থেকে হিসাব করতে হয়।
  - question: "একটি ব্রাউজার POST পাঠিয়ে `Location: /events/jazz-night/` header সহ `302 Found` পেল। এরপর সে কী করবে?"
    options:
      - "ফাঁকা পেজ দেখাবে, কারণ রেসপন্সে কোনো body নেই"
      - "একই POST আবার /events/jazz-night/ এ পাঠাবে"
      - "/events/jazz-night/ এ একটি নতুন GET রিকোয়েস্ট পাঠাবে এবং সেই রেসপন্সটি দেখাবে"
      - "ব্যবহারকারীকে ফর্ম সাবমিশন নিশ্চিত করতে বলবে"
    explanation: redirect মানে আরেকটি রিকোয়েস্ট করার নির্দেশ। 302 এর পর ব্রাউজার Location-টি GET দিয়ে আনে, তাই ব্যবহারকারী শেষে যে পেজ দেখে তা একটি GET-এর ফলাফল, আর ফর্ম আবার না পাঠিয়েই তা রিফ্রেশ করা যায়।
exercise:
  prompt: >
    `build_response(status, reason, body)` ফাংশনটি এমনভাবে লিখুন যাতে সেটি একটি raw HTTP/1.1 রেসপন্স স্ট্রিং রিটার্ন
    করে, যেখানে থাকবে `Content-Type: text/plain` header, সঠিক `Content-Length` header, একটি ফাঁকা লাইন এবং body।
    লাইনগুলো `\r\n` দিয়ে শেষ হয়। প্রোগ্রামটি `repr()` দিয়ে রেসপন্স প্রিন্ট করে, যাতে প্রতিটি অক্ষর দেখা যায়। starter
    কোডে header-গুলো দিতে ভুলে গেছে।
  hint: লাইনের একটি লিস্ট বানান - status line, দুটি header, তারপর একটি ফাঁকা স্ট্রিং - সেগুলো "\r\n" দিয়ে join করুন, তারপর আরও একটি "\r\n" ও body যোগ করুন। Content-Length হলো len(body.encode())।
---

## কেন এটা গুরুত্বপূর্ণ

Django HTTP-কে সহজ কিছু অবজেক্টের আড়ালে রাখে: `request.method`, `request.GET`, `request.POST`, `HttpResponse`,
`redirect()`। ব্যাপারটা চমৎকার - যতক্ষণ না কিছু ভেঙে যায়। "CSRF verification failed", দুবার সাবমিট হওয়া ফর্ম, HTML
ফেরত পাওয়া JSON client, ডেটা হারিয়ে ফেলা redirect - এই প্রতিটি বাগের ব্যাখ্যা পাওয়া যায় রিকোয়েস্ট বা রেসপন্সের আসল
লেখায়। সেই লেখা পড়তে পারলে আপনি বাগটাও পড়তে পারবেন।

## সহজ ব্যাখ্যা

একটি HTTP message আসলে **কড়া বিন্যাস মেনে চলা কিছু লেখা** মাত্র। একটি রিকোয়েস্ট দেখতে এরকম:

```text
POST /events/jazz-night/register/ HTTP/1.1        <- request line: METHOD TARGET VERSION
Host: campus.example.edu                          <- header: Name: value
Content-Type: application/x-www-form-urlencoded
Cookie: sessionid=abc123; csrftoken=xyz789
Content-Length: 34
                                                  <- ফাঁকা লাইন = header শেষ
csrfmiddlewaretoken=xyz789&seats=2                <- body (ঐচ্ছিক)
```

আর একটি রেসপন্স:

```text
HTTP/1.1 302 Found                                <- status line: VERSION CODE REASON
Location: /events/jazz-night/
Content-Length: 0

```

**মেথড** জানায় resource-টি নিয়ে আপনি কী করতে চান:

| মেথড | অর্থ | ডেটা বদলায়? | Campus Events-এর উদাহরণ |
|---|---|---|---|
| GET | পড়া | না (safe) | ইভেন্টের লিস্ট দেখানো |
| POST | জমা দেওয়া / তৈরি করা | হ্যাঁ | কোনো ইভেন্টে রেজিস্টার করা |
| PUT | পুরোটা প্রতিস্থাপন | হ্যাঁ (idempotent) | API: একটি ইভেন্ট প্রতিস্থাপন |
| PATCH | অংশবিশেষ বদলানো | হ্যাঁ | API: শুধু title বদলানো |
| DELETE | মুছে ফেলা | হ্যাঁ (idempotent) | API: একটি ইভেন্ট বাতিল |

*Idempotent* মানে "কাজটা দুবার করলেও ফল একবার করার মতোই"। HTML ফর্ম শুধু GET ও POST পাঠাতে পারে; PUT, PATCH ও DELETE
দেখবেন পরে Django REST Framework দিয়ে API বানানোর সময়।

**Header** বহন করে metadata। কয়েকটির সাথে আপনার বারবার দেখা হবে:

* `Host` - কোন সাইটকে চাওয়া হচ্ছে (একটি সার্ভার অনেক সাইট চালাতে পারে)। Django একে `ALLOWED_HOSTS`-এর সাথে মিলিয়ে দেখে।
* `Content-Type` - body-র ফরম্যাট: `text/html`, `application/json`, `multipart/form-data` (ফাইল আপলোড)।
* `Cookie` / `Set-Cookie` - stateless রিকোয়েস্টগুলোর মাঝে ব্রাউজার ও সার্ভার যেভাবে state ধরে রাখে।
* `Location` - একটি 3xx redirect কোথায় পাঠাচ্ছে।

## বাস্তব জীবনের উপমা

HTTP message হলো ডাকে পাঠানো চিঠি। **খামে** থাকে ঠিকানা আর ডাকটিকিট (request line ও header); ডাকঘর শুধু খামটাই পড়ে।
ভেতরে থাকে আসল **চিঠি** (body), যা শুধু প্রাপক পড়েন। মাঝের একটি ফাঁকা ভাঁজ দুটিকে আলাদা করে। GET হলো একটি পোস্টকার্ড,
যাতে লেখা "আপনার ক্যাটালগটা পাঠান"; POST হলো পূরণ করা আবেদনপত্রসহ একটি পার্সেল। আর redirect হলো এমন উত্তর: "আমরা ঠিকানা
বদলেছি - এই অন্য ঠিকানায় লিখুন"।

## কোড উদাহরণ

এই প্রোগ্রামটি একটি raw রিকোয়েস্ট parse করে, ঠিক যেমন ওয়েব সার্ভার Django-র হাতে দেওয়ার আগে করে, তারপর একটি redirect
রেসপন্স বানায় - অর্থাৎ সাদা লেখায় Post/Redirect/Get প্যাটার্ন।

```python
from urllib.parse import parse_qs

RAW = (
    "POST /events/jazz-night/register/ HTTP/1.1\r\n"
    "Host: campus.example.edu\r\n"
    "Content-Type: application/x-www-form-urlencoded\r\n"
    "Cookie: sessionid=abc123\r\n"
    "\r\n"
    "seats=2&note=front+row"
)

def parse_request(raw):
    head, _, body = raw.partition("\r\n\r\n")
    lines = head.split("\r\n")
    method, target, version = lines[0].split(" ")
    path, _, query = target.partition("?")
    headers = {}
    for line in lines[1:]:
        name, _, value = line.partition(":")
        headers[name.strip().lower()] = value.strip()
    form = parse_qs(body) if headers.get("content-type") == "application/x-www-form-urlencoded" else {}
    return {"method": method, "path": path, "query": parse_qs(query),
            "headers": headers, "form": form}

req = parse_request(RAW)
print(req["method"], req["path"])
print("host:", req["headers"]["host"])
print("form:", req["form"])

if req["method"] == "POST":
    response = "HTTP/1.1 302 Found\r\nLocation: /events/jazz-night/\r\nContent-Length: 0\r\n\r\n"
    print(response.split("\r\n")[0], "->", response.split("\r\n")[1])
```

## ধাপে ধাপে বিশ্লেষণ

1. `raw.partition("\r\n\r\n")` প্রথম ফাঁকা লাইনে ভাগ করে: আগের অংশটি head, পরেরটি body।
2. head-এর প্রথম লাইন হলো request line। স্পেস দিয়ে ভাগ করলে পাওয়া যায় মেথড, target ও HTTP version।
3. target-এ একটি query string থাকতে পারে; `partition("?")` path আর query আলাদা করে।
4. বাকি প্রতিটি লাইন `Name: value` আকারের। header-এর নাম case-insensitive বলে নামগুলো lowercase করে রাখা হয়।
5. ফর্মের body query string-এর মতোই `key=value&key=value` encoding ব্যবহার করে, আর `+` মানে স্পেস, তাই `parse_qs`
   `note=front+row` থেকে `['front row']` বের করে।
6. মেথডটি POST বলে "সার্ভার" একটি `Location` header সহ **302 Found** দিয়ে উত্তর দেয়। ব্রাউজার তখন সেই ঠিকানায় নতুন
   একটি GET করে।

Django-তে এই একই তথ্য আগে থেকেই parse হয়ে আপনার অপেক্ষায় থাকে:

```python norun
# events/views.py
from django.shortcuts import redirect, render

def register(request, slug):
    print(request.method)                  # "POST"
    print(request.path)                    # "/events/jazz-night/register/"
    print(request.headers["Host"])         # case-insensitive header access
    print(request.POST.get("seats"))       # "2" - always a string
    print(request.COOKIES.get("sessionid"))
    if request.method == "POST":
        # ... save the registration ...
        return redirect("events:detail", slug=slug)   # HttpResponseRedirect, status 302
    return render(request, "events/register.html", {"slug": slug})
```

## আরেকটি উদাহরণ

প্রথম উদাহরণটি সার্ভারের মতো করে একটি **রিকোয়েস্ট** পড়েছে। এবার ভূমিকা বদলান: এই প্রোগ্রামটি একটি খুদে "ব্রাউজার", যা
raw **রেসপন্স** পড়ে এবং আসল পেজে না পৌঁছানো পর্যন্ত redirect অনুসরণ করে। নকল সাইটটি চারটি URL চেনে; বাকি সবকিছু 404।

```python
SITE = {
    ("GET", "/events"): (301, {"Location": "/events/"}, ""),
    ("GET", "/events/"): (200, {"Content-Type": "text/html; charset=utf-8"}, "<h1>Events</h1>"),
    ("POST", "/events/jazz-night/register/"): (302, {"Location": "/events/jazz-night/"}, ""),
    ("GET", "/events/jazz-night/"): (200, {"Content-Type": "text/html; charset=utf-8"}, "<p>Café stage</p>"),
}
REASONS = {200: "OK", 301: "Moved Permanently", 302: "Found", 404: "Not Found"}

def serve(method, path):
    status, headers, body = SITE.get((method, path), (404, {"Content-Type": "text/plain"}, "Not Found"))
    lines = [f"HTTP/1.1 {status} {REASONS[status]}"]
    lines += [f"{name}: {value}" for name, value in headers.items()]
    lines.append(f"Content-Length: {len(body.encode('utf-8'))}")
    return "\r\n".join(lines) + "\r\n\r\n" + body

def browse(method, path):
    while True:
        head, _, body = serve(method, path).partition("\r\n\r\n")
        status_line, *header_lines = head.split("\r\n")
        headers = dict(line.split(": ", 1) for line in header_lines)
        print(method, path, "->", status_line[9:], "| length", headers["Content-Length"])
        if "Location" not in headers:
            return body
        method, path = "GET", headers["Location"]   # a redirect is always followed with GET here

browse("GET", "/events")
print(browse("POST", "/events/jazz-night/register/"))
browse("GET", "/nope/")
```

এখানে নতুন যা আছে:

* `serve` **যেকোনো** status-এর জন্য পূর্ণাঙ্গ রেসপন্স বানায়: status line, সেই পেজের header, একটি `Content-Length` এবং ফাঁকা
  লাইন। `SITE`-এ নেই এমন URL-এর বেলায় `Not Found` body সহ 404 দেয়।
* `browse` রিকোয়েস্টের বদলে রেসপন্স parse করে। head-এর প্রথম লাইনটি status line (`status_line[9:]` অংশটি `HTTP/1.1 ` কেটে
  ফেলে), বাকিগুলো header। `line.split(": ", 1)` শুধু **প্রথম** কোলনে ভাগ করে, তাই `text/html; charset=utf-8` এর মতো মান
  অখণ্ড থাকে।
* `Location` header আছে এমন রেসপন্স মানেই শেষ নয়: লুপ সেই ঠিকানায় নতুন রিকোয়েস্ট করে। প্রথম কলটি প্রিন্ট করে
  `GET /events -> 301 Moved Permanently | length 0` এবং তারপর `GET /events/ -> 200 OK | length 15` - নেটওয়ার্কে Django-র
  `APPEND_SLASH` redirect হুবহু এমনই দেখায়।
* দ্বিতীয় কলটি হলো ব্রাউজারের চোখে দেখা Post/Redirect/Get: `POST /events/jazz-night/register/ -> 302 Found |
  length 0`, তারপর `GET /events/jazz-night/ -> 200 OK | length 18`, আর শেষে body `<p>Café stage</p>`। এই body-তে 17টি
  অক্ষর কিন্তু 18 byte, কারণ UTF-8 এ `é` দুই byte নেয় - `Content-Length` **byte** গোনে।
* শেষ কলটি প্রিন্ট করে `GET /nope/ -> 404 Not Found | length 9`। কোনো `Location` নেই, তাই ব্রাউজার থেমে যায় এবং error
  পেজটি দেখাত।

## সাধারণ ভুলগুলো

* **GET দিয়ে ডেটা বদলানো।** GET-এ কাজ করে এমন একটি "delete" লিংক কোনো crawler, prefetch করা ব্রাউজার, এমনকি অন্য সাইটের
  একটি `<img>` tag-ও চালিয়ে দিতে পারে। side effect আছে এমন সবকিছুর জন্য POST ব্যবহার করুন।
* **সফল POST-এর পর 200 রিটার্ন করা।** পেজ রিফ্রেশ করলে ফর্ম আবার সাবমিট হয় - দুটি রেজিস্ট্রেশন। redirect করুন।
* **CSRF token ভুলে যাওয়া।** সঠিক token ছাড়া POST এলে Django-র `CsrfViewMiddleware` তা *403 Forbidden - CSRF verification
  failed. Request aborted.* দিয়ে ফিরিয়ে দেয়। প্রতিটি POST ফর্মের ভেতরে `{% csrf_token %}` রাখুন।
* **ফর্মের মানকে সংখ্যা ভাবা।** `request.POST["seats"]` হলো `"2"` স্ট্রিং। রূপান্তর ও validate করুন - অথবা আরও ভালো, কাজটা
  Django Form-কে করতে দিন।
* **JSON client-এর ডেটা request.POST-এ খোঁজা।** `request.POST`-এ শুধু form-encoded বা multipart ডেটা থাকে। JSON body থাকে
  `request.body`-তে (bytes), যা `json.loads` দিয়ে decode করতে হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি status line পড়ুন।** `"HTTP/1.1 404 Not Found"` কে তিন ভাগে ভাঙুন (`split(" ", 2)` ব্যবহার করুন, যাতে reason অংশটি
   একসাথে থাকে) এবং code-টি `int` হিসেবে ও reason-টি প্রিন্ট করুন। *প্রত্যাশিত:* `404 Not Found`।
2. **header গুনুন।** কোড উদাহরণের `RAW` রিকোয়েস্টটি নিয়ে প্রিন্ট করুন তাতে কয়টি header লাইন আছে এবং `Content-Type`
   header-এর মান কী। *প্রত্যাশিত:* `3` এবং `application/x-www-form-urlencoded`।
3. **safe কি না?** `is_safe(method)` লিখুন, যা শুধু `GET`, `HEAD` ও `OPTIONS`-এর জন্য (ছোট-বড় যেকোনো হাতের অক্ষরে) `True`
   রিটার্ন করে, এবং `get`, `POST`, `DELETE`, `HEAD`-এর ফলাফল এক লাইনে প্রিন্ট করুন।
   *প্রত্যাশিত:* `True False False True`।

ফলাফল না মিললে আগে `repr()` দিয়ে raw লেখাটি প্রিন্ট করুন - যে `\r\n` অক্ষরগুলো এমনিতে দেখা যায় না, চমকটা সাধারণত সেখানেই
লুকিয়ে থাকে।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি বাড়ান, যাতে `parse_request` cookie-গুলোও একটি dict হিসেবে রিটার্ন করে (`Cookie` header-কে `; ` দিয়ে, তারপর
`=` দিয়ে ভাগ করুন)। তারপর দ্বিতীয় একটি raw রিকোয়েস্ট লিখুন - `/events/?page=3&tag=music&tag=free` এ একটি GET - এবং সেটি
কয়টি tag চাইছে প্রিন্ট করুন। শেষে রেসপন্স বানানোর অংশটি বদলান, যাতে GET-এর উত্তরে ছোট একটি HTML body ও সঠিক
`Content-Length` সহ `200 OK` যায়।

## সারসংক্ষেপ

* রিকোয়েস্ট মানে: request line, header, ফাঁকা লাইন, ঐচ্ছিক body। রেসপন্স মানে: status line, header, ফাঁকা লাইন, body।
* পড়ার জন্য GET, বদলানোর জন্য POST; PUT/PATCH/DELETE API-র জন্য।
* `Host`, `Content-Type`, `Cookie` ও `Location` এর মতো header সেই metadata বহন করে, যা ওয়েবকে সচল রাখে।
* সফল POST-এর পর redirect করুন (Post/Redirect/Get)।
* Django এর সবটুকু parse করে `HttpRequest`-এ (`method`, `path`, `GET`, `POST`, `headers`, `COOKIES`, `body`) রাখে এবং আপনার
  `HttpResponse`-কে আবার raw লেখায় রূপান্তর করে।
