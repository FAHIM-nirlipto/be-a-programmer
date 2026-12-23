---
title: ওয়েব যেভাবে কাজ করে
objectives:
  - একটি URL টাইপ করা থেকে পেজ দেখা পর্যন্ত মাঝখানে কী কী ঘটে তা বর্ণনা করা।
  - URL-এর অংশগুলোর নাম বলা - scheme, host, port, path, query string এবং fragment।
  - ক্লায়েন্ট, সার্ভার, DNS এবং Django-র মতো একটি web framework-এর ভূমিকা ব্যাখ্যা করা।
  - HTTP status code-এর শ্রেণিগুলো (2xx, 3xx, 4xx, 5xx) পড়তে পারা এবং কোনটির দায় কার তা জানা।
quiz:
  - question: "https://campus.example.edu/events/?page=2#top এই URL-এর কোন অংশটি কখনোই সার্ভারে পাঠানো হয় না?"
    options: ["/events/", "page=2", "#top", "campus.example.edu"]
    explanation: "fragment (অর্থাৎ # এর পরের সবকিছু) ব্রাউজারের ভেতরেই থেকে যায়। পেজের নির্দিষ্ট একটি জায়গায় লাফ দিয়ে যেতে এটি ব্যবহার হয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: urlsplit একটি URL-কে নাম দেওয়া কয়েকটি টুকরোয় ভাগ করে। port একটি int-এ রূপান্তরিত হয়, path-এর স্ল্যাশগুলো থেকে যায়, আর query-র শুরুতে কোনো প্রশ্নবোধক চিহ্ন থাকে না।
  - question: একটি পেজ status 500 ফেরত দিল। সমস্যাটি সবচেয়ে সম্ভবত কার?
    options: ["ব্যবহারকারী ভুল URL টাইপ করেছেন", "সার্ভারের কোড ক্র্যাশ করেছে", "ব্রাউজারের cache পুরোনো", "ব্যবহারকারী লগইন করেননি"]
    explanation: 5xx কোডের অর্থ হলো একটি সঠিক রিকোয়েস্ট সামলাতে গিয়ে সার্ভার ব্যর্থ হয়েছে - সাধারণত সার্ভারের দিকের কোনো বাগ বা সার্ভিস বন্ধ থাকার কারণে।
  - question: DNS কোন কাজটি করে?
    options:
      - "এটি HTML-কে পিক্সেলে রেন্ডার করে"
      - "এটি campus.example.edu-র মতো host name-কে একটি IP address-এ রূপান্তর করে"
      - "এটি Django-র ডেটাবেস সংরক্ষণ করে"
      - "এটি রিকোয়েস্টকে encrypt করে"
    explanation: DNS হলো ইন্টারনেটের ফোন বুক। সংযোগ খোলার আগে ব্রাউজারকে অবশ্যই IP address জানতে হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: "parse_qs একটি key-এর সব মান একটি লিস্টে জমা করে। tag দুইবার এসেছে, তাই তার লিস্টে 2টি আইটেম; page একবার এসেছে, তাই তার লিস্ট ['2'] এবং 0 নম্বর আইটেমটি হলো স্ট্রিং 2।"
  - question: একটি ইভেন্ট পেজের HTML-এ 2টি stylesheet, 1টি script এবং 3টি ছবির উল্লেখ আছে, সবগুলো একই সার্ভারে। পুরো পেজটি দেখাতে ব্রাউজার মোট কয়টি HTTP রিকোয়েস্ট পাঠায় (কিছুই cache করা নেই)?
    options: ["1", "6", "7", "কয়টি DNS lookup লাগবে তার উপর নির্ভর করে"]
    explanation: একটি রিকোয়েস্ট HTML নিয়ে আসে, তারপর HTML-এ যে যে ফাইলের উল্লেখ আছে তার প্রতিটির জন্য ব্রাউজার আরও একটি করে রিকোয়েস্ট পাঠায় - 1 + 2 + 1 + 3 = 7। এর প্রতিটিই আলাদা একটি রিকোয়েস্ট/রেসপন্স রাউন্ড ট্রিপ।
exercise:
  prompt: >
    প্রোগ্রামটি stdin থেকে একটি URL পড়ে এবং চারটি লাইন প্রিন্ট করার কথা - `scheme`, `host`, `path` এবং `page`
    query parameter-এর মান (সেটি না থাকলে `1` প্রিন্ট করুন)। এই মুহূর্তে এটি পুরো URL-টিই প্রিন্ট করছে।
    `urllib.parse.urlsplit` এবং `parse_qs` ব্যবহার করে এটি ঠিক করুন।
  hint: "urlsplit(url) থেকে .scheme, .hostname, .path এবং .query পাওয়া যায়। parse_qs(query) লিস্টের একটি dict ফেরত দেয়, তাই .get(\"page\", [\"1\"])[0] ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

Django হলো এমন একটি টুল, যা ব্রাউজারের করা প্রশ্নের উত্তর দেয়। ভালো উত্তর লিখতে হলে আগে জানতে হবে প্রশ্নটি দেখতে
কেমন, কে প্রশ্ন করছে এবং উত্তরটি কোন পথে ফিরে যায়। যে ডেভেলপাররা এই ধাপটি এড়িয়ে যান, তাঁদের শেষ পর্যন্ত আন্দাজে
কাজ করতে হয়: একটি ফর্ম কেন "কিছুই করছে না", একটি পেজ কেন cache হয়ে আছে, কিংবা একটি redirect কেন অনন্তকাল ঘুরপাক
খাচ্ছে - তাঁরা বুঝতে পারেন না। আর যাঁরা পুরো রাউন্ড ট্রিপটি বোঝেন, তাঁরা এসব সমস্যা কয়েক মিনিটেই ডিবাগ করে ফেলেন।

এই পুরো ট্র্যাকজুড়ে আপনি **Campus Events** নামে একটি সাইট বানাবেন, যেখানে শিক্ষার্থীরা ইভেন্ট ঘুরে দেখে, সেগুলোতে
রেজিস্ট্রেশন করে এবং আয়োজকরা ভেন্যু পরিচালনা করেন। সেই সাইটের প্রতিটি ফিচার ভেতরে ভেতরে একটি ব্রাউজার ও একটি
সার্ভারের মধ্যে আরও একটি রাউন্ড ট্রিপ ছাড়া কিছু নয়। এই লেসনটি সেই মানচিত্র এঁকে দেয়, যা আপনি ট্র্যাকের বাকি অংশে
ব্যবহার করবেন।

## সহজ ব্যাখ্যা

ওয়েব হলো দুটি প্রোগ্রামের মধ্যে একটি কথোপকথন:

* **ক্লায়েন্ট (client)** - সাধারণত একটি ব্রাউজার, কখনো মোবাইল অ্যাপ বা কোনো স্ক্রিপ্ট - কিছু একটা *চায়*।
* **সার্ভার (server)** - কোথাও কোনো কম্পিউটারে চলতে থাকা একটি প্রোগ্রাম - *উত্তর দেয়*।

এই কথোপকথন **HTTP** (HyperText Transfer Protocol) নামের নির্দিষ্ট কিছু নিয়ম মেনে চলে। ক্লায়েন্ট একটি
**রিকোয়েস্ট (request)** পাঠায়; সার্ভার ঠিক একটি **রেসপন্স (response)** ফেরত পাঠায়। তারপর কথোপকথন শেষ। HTTP
*stateless*: সার্ভার আগের রিকোয়েস্টটি নিজে থেকে মনে রাখে না। (cookie ও session - যেগুলোর সাথে আপনার পরিচয় হবে
Authentication মডিউলে - হলো সেই কৌশল, যা দিয়ে এর উপরে স্মৃতি যোগ করা হয়।)

প্রতিটি রিকোয়েস্ট শুরু হয় একটি **URL** দিয়ে:

```text
 https://campus.example.edu:443/events/?page=2&sort=date#top
 \___/   \________________/\__/\______/\_______________/\__/
 scheme        host        port  path     query string  fragment
```

* **scheme** - কোন protocol: `http` নাকি `https` (encryption-এ মোড়ানো HTTP)।
* **host** - সার্ভারের নাম। DNS এটিকে একটি IP address-এ রূপান্তর করে।
* **port** - ওই মেশিনের কোন "দরজা"। https-এর জন্য ডিফল্ট 443, http-এর জন্য 80। Django-র development সার্ভার
  ব্যবহার করে 8000।
* **path** - আপনি কোন resource চান। Django-র URL routing প্রায় শুধু এই অংশটিই দেখে।
* **query string** - বাড়তি key=value অপশন, যেমন ফিল্টার বা পেজ নম্বর।
* **fragment** - পেজের ভেতরের একটি বুকমার্ক। এটি ব্রাউজার নিজের কাছে রাখে; সার্ভার কখনোই এটি দেখে না।

সার্ভার উত্তর দেয় একটি **status code**, কিছু **header** এবং সাধারণত একটি **body** (HTML, JSON, একটি ছবি...) দিয়ে।
status code-গুলোকে প্রথম অঙ্ক অনুযায়ী ভাগ করা হয়:

| শ্রেণি | অর্থ | পরিচিত উদাহরণ |
|---|---|---|
| 2xx | সফল | 200 OK, 201 Created |
| 3xx | অন্য কোথাও যান | 301 Moved Permanently, 302 Found |
| 4xx | ক্লায়েন্ট ভুলভাবে চেয়েছে | 400 Bad Request, 403 Forbidden, 404 Not Found |
| 5xx | সার্ভার ব্যর্থ হয়েছে | 500 Internal Server Error, 503 Service Unavailable |

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁর কথা ভাবুন। আপনি (ক্লায়েন্ট) মেনু পড়ে ওয়েটারের হাতে একটি অর্ডার স্লিপ দিলেন: *৭ নম্বর টেবিল, এক প্লেট
বিরিয়ানি, পেঁয়াজ ছাড়া*। স্লিপটির একটি নির্দিষ্ট ফরম্যাট আছে বলেই রান্নাঘর সেটি বুঝতে পারে - এটাই HTTP।
রেস্তোরাঁর ঠিকানা হলো host; টেবিল নম্বরটি অনেকটা path-এর মতো। রান্নাঘর (সার্ভার) রান্না করে একটি প্লেট ফেরত পাঠায়,
সাথে একটি চিরকুট: "এই নিন" (200), "আমরা ঠিকানা বদলেছি, আমাদের নতুন শাখায় যান" (301), "এই খাবারটি মেনুতে নেই"
(404), অথবা "চুলায় আগুন ধরে গেছে" (500)। প্লেট টেবিলে পৌঁছানোমাত্র ওয়েটার আপনাকে ভুলে যায় - যদি না আপনি প্রতিবার
অর্ডার দেওয়ার সময় নিজের লয়্যালটি কার্ডটি (একটি cookie) দেখান।

## ছবিতে ব্যাখ্যা

```text
  Browser                          DNS                      Server (Django)
     |  "where is campus.example.edu?"                         |
     |--------------------------->|                            |
     |<-------- 203.0.113.10 -----|                            |
     |                                                         |
     |  GET /events/?page=2 HTTP/1.1                           |
     |  Host: campus.example.edu                               |
     |-------------------------------------------------------->|
     |                                  web server -> Django   |
     |                                  URL routing -> view    |
     |                                  view -> database       |
     |  HTTP/1.1 200 OK                                        |
     |  Content-Type: text/html                                |
     |  <html>...list of events...</html>                      |
     |<--------------------------------------------------------|
     |  browser renders HTML, then requests CSS, JS, images    |
```

একবার একটি পেজ দেখা মানে প্রায়ই ডজন ডজন রিকোয়েস্ট: একটি HTML-এর জন্য, তারপর HTML-এ উল্লেখ করা প্রতিটি
stylesheet, script ও ছবির জন্য একটি করে।

## কোড উদাহরণ

পাইথনের standard library আপনার হয়ে URL খুলে আলাদা করে দিতে পারে। ব্রাউজার যখন Campus Events-এর কয়েকটি পেজ চায়
তখন সার্ভার কী "দেখে", এবং status code-গুলোকে কীভাবে শ্রেণিতে ভাগ করা যায় - এই প্রোগ্রামটি তা-ই দেখায়।

```python
from urllib.parse import urlsplit, parse_qs

def describe(url):
    p = urlsplit(url)
    port = p.port or (443 if p.scheme == "https" else 80)
    print(f"host={p.hostname} port={port} path={p.path}")
    if p.query:
        print("  query:", parse_qs(p.query))
    if p.fragment:
        print("  fragment (browser only):", p.fragment)

def status_class(code):
    if 200 <= code < 300:
        return "success"
    if 300 <= code < 400:
        return "redirect"
    if 400 <= code < 500:
        return "client error"
    if 500 <= code < 600:
        return "server error"
    return "unknown"

describe("https://campus.example.edu/events/?page=2&sort=date#top")
describe("http://localhost:8000/events/jazz-night/")

for code in (200, 302, 404, 500):
    print(code, status_class(code))
```

## ধাপে ধাপে বিশ্লেষণ

1. `urlsplit(url)` একটি ছোট অবজেক্ট ফেরত দেয়, যার মধ্যে থাকে `scheme`, `hostname`, `port`, `path`, `query` এবং
   `fragment`।
2. URL-এ port-এর উল্লেখ না থাকলে `p.port` হয় `None`, তাই কোডটি scheme অনুযায়ী ডিফল্ট মান ধরে নেয়: https-এর জন্য
   443, http-এর জন্য 80। লোকাল URL-টিতে port 8000 স্পষ্ট করে লেখা আছে - Django-র `runserver` এই port-ই ব্যবহার করে।
3. `parse_qs("page=2&sort=date")` ফেরত দেয় `{'page': ['2'], 'sort': ['date']}`। মানগুলো লিস্ট, কারণ একটি key
   একাধিকবার আসতে পারে (`?tag=music&tag=free`)। Django-র `request.GET` একই পরিস্থিতি সামলায় একটি `QueryDict` দিয়ে।
4. fragment `top` একটি সতর্কবার্তা সহ প্রিন্ট হয়, কারণ সত্যিকারের সার্ভার এটি কখনোই পেত না।
5. `status_class` কোডের প্রথম অঙ্কটি ব্যবহার করে। ডিবাগ করার সময় শুধু শ্রেণিটিই বলে দেয় কোথায় খুঁজতে হবে:
   4xx - ক্লায়েন্ট কী পাঠিয়েছে দেখুন; 5xx - সার্ভারের log দেখুন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা URL **ভেঙে আলাদা** করেছি। একটি ওয়েব অ্যাপ্লিকেশনকে URL **তৈরিও** করতে হয়: Campus Events
লিস্টের "পরের পেজ" লিংকে শিক্ষার্থীর আগে বেছে নেওয়া ফিল্টারগুলো ধরে রাখতে হবে, সার্চ বক্স এমন টেক্সট পাঠায় যাতে
স্পেস থাকে, আর একটি পেজের ভেতরের প্রতিটি লিংক লেখা হয় সেই পেজের সাপেক্ষে, যেখানে লিংকটি আছে। এই প্রোগ্রামটি
তিনটি কাজই করে।

```python
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit, urlunsplit

BASE = "https://campus.example.edu/events/"

def page_link(url, page):
    p = urlsplit(url)
    params = parse_qs(p.query)
    params["page"] = [str(page)]
    query = urlencode(params, doseq=True)
    return urlunsplit((p.scheme, p.netloc, p.path, query, ""))

current = BASE + "?tag=music&tag=free&page=2#top"
print(page_link(current, 3))
print(page_link(BASE, 2))

# values typed by a user must be encoded before they go into a URL
print(BASE + "?" + urlencode({"q": "jazz night", "venue": "Hall A&B"}))

# relative links are resolved against the URL of the current page
for href in ("jazz-night/", "../venues/", "/about/", "?page=5"):
    print(f"{href:12} -> {urljoin(BASE, href)}")
```

এখানে নতুন যা আছে:

* `page_link` **একটি** query parameter বদলায় এবং বাকিগুলো যেমন আছে তেমন রাখে। `parse_qs` লিস্টের একটি dict দেয়,
  আমরা `page` বদলে দিই, আর `urlencode(..., doseq=True)` লিস্টের প্রতিটি আইটেমকে আলাদা একটি `key=value` জোড়া
  হিসেবে আবার লিখে দেয়। আউটপুটের প্রথম দুই লাইন হলো `https://campus.example.edu/events/?tag=music&tag=free&page=3`
  এবং `https://campus.example.edu/events/?page=2` - `tag`-এর দুটি মানই টিকে থাকে, আর যে URL-এ কোনো query ছিল না
  সেটি স্রেফ একটি query পেয়ে যায়।
* `urlunsplit` হলো `urlsplit`-এর উল্টো। আমরা fragment-এর জায়গায় খালি স্ট্রিং দিই, তাই `#top` বাদ পড়ে যায় - এটি
  এমনিতেও কখনো সার্ভারে পৌঁছাত না।
* `urlencode` ব্যবহারকারীর লেখা টেক্সটকে URL-এর জন্য নিরাপদ করে। স্পেস হয়ে যায় `+`, আর `Hall A&B`-এর ভেতরের `&`
  হয়ে যায় `%26`, তাই তৃতীয় লাইনটি হলো `https://campus.example.edu/events/?q=jazz+night&venue=Hall+A%26B`।
  encoding না করলে সার্ভার `B`-কে তৃতীয় একটি parameter-এর শুরু বলে ধরে নিত।
* একটি লিংকের `href` নিয়ে ব্রাউজার যা করে, `urljoin` ঠিক সেটাই করে। `/events/` পেজে থাকলে `jazz-night/` নিয়ে যায়
  `/events/jazz-night/`-এ, `../venues/` এক ধাপ উপরে উঠে যায় `/venues/`-এ, `/about/` আবার host-এর root থেকে শুরু করে,
  আর `?page=5` path ঠিক রেখে শুধু query বদলায়: `https://campus.example.edu/events/?page=5`।

## সাধারণ ভুলগুলো

* **সার্ভার আপনাকে মনে রাখে ভেবে নেওয়া।** প্রতিটি HTTP রিকোয়েস্ট সম্পূর্ণ আলাদা। কোনো পেজ যদি লগইন করা ব্যবহারকারীকে
  "ভুলে যায়", তাহলে বুঝবেন cookie পাঠানো হয়নি অথবা session-এর মেয়াদ শেষ হয়ে গেছে।
* **path আর query গুলিয়ে ফেলা।** `/events/jazz/` এবং `/events/?name=jazz` দুটি আলাদা রিকোয়েস্ট। Django-র URL
  routing মেলায় path-এর সাথে; query string আলাদাভাবে আসে `request.GET`-এ।
* **সার্ভারে fragment আশা করা।** Django-র view-এ আপনি `#section` পড়তে পারবেন না।
* **প্রতিটি error-কে 500 হিসেবে দেখানো।** "ইভেন্ট পাওয়া যায়নি" বোঝাতে 500 ফেরত দিলে আসল অর্থটি ঢাকা পড়ে যায়। কোনো
  কিছু না থাকলে 404, নিষিদ্ধ হলে 403, ভুল ইনপুট হলে 400।
* **শেষের স্ল্যাশটি ভুলে যাওয়া।** ডিফল্টভাবে Django `/events`-কে `/events/`-এ redirect করে (`APPEND_SLASH` সেটিং),
  যা কেবল GET রিকোয়েস্টের ক্ষেত্রেই কাজ করে। স্ল্যাশ ছাড়া URL-এ POST করলে development-এ সেটি একটি RuntimeError
  দিয়ে ব্যর্থ হয়, যেখানে এই কারণটিই ব্যাখ্যা করা থাকে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **ডিফল্ট port।** `http://campus.example.edu/events/`-এর উপর `urlsplit` ব্যবহার করুন এবং ব্রাউজার আসলে যে port-এ
   সংযোগ করবে সেটি প্রিন্ট করুন (মনে রাখুন, URL-এ port লেখা না থাকলে `.port` হয় `None`)। *প্রত্যাশিত:* `80`।
2. **tag গুনুন।** `https://campus.example.edu/events/?tag=music&tag=free&tag=outdoor&page=2`-এর query string নিয়ে
   প্রিন্ট করুন এতে কয়টি `tag` মান আছে, তারপর মানগুলো `, ` দিয়ে জোড়া লাগিয়ে প্রিন্ট করুন। *প্রত্যাশিত:* `3` এবং
   `music, free, outdoor`।
3. **দায় কার?** `blame(code)` লিখুন, যা 4xx কোডের জন্য `client`, 5xx কোডের জন্য `server` এবং বাকি সবকিছুর জন্য
   `nobody` ফেরত দেয়; তারপর 200, 301, 403, 404, 500 ও 503-এর ফলাফল এক লাইনে প্রিন্ট করুন।
   *প্রত্যাশিত:* `nobody nobody client client server server`।

ফলাফল না মিললে `urlsplit` যে অবজেক্টটি ফেরত দেয় সেটি প্রিন্ট করুন এবং তার ফিল্ডগুলো একটি একটি করে পড়ুন - ভুলটি
প্রায় সবসময়ই হয় URL-এর কোন টুকরোটি ব্যবহার করেছেন তা নিয়ে।

## ছোট অ্যাসাইনমেন্ট

আপনার ব্রাউজারের developer tools খুলুন (F12), **Network** ট্যাবে যান এবং যেকোনো একটি ওয়েবসাইট লোড করুন। তিনটি
রিকোয়েস্ট বেছে নিয়ে প্রতিটির জন্য লিখে রাখুন: method, অংশে অংশে ভাগ করা পুরো URL, status code ও তার শ্রেণি, এবং
`Content-Type` রেসপন্স header। এরপর ওই সাইটে নেই এমন একটি পেজ লোড করুন এবং status code-টি টুকে রাখুন। সবশেষে কোড
উদাহরণটি এমনভাবে বাড়ান, যাতে `describe()` এটাও প্রিন্ট করে যে URL-টিতে কয়টি query parameter আছে।

## সারসংক্ষেপ

* ওয়েব হলো HTTP মেনে চলা একটি ক্লায়েন্ট ও একটি সার্ভারের মধ্যে রিকোয়েস্ট/রেসপন্সের কথোপকথন।
* একটি URL-এ থাকে scheme, host, port, path, query string ও fragment; শুধু fragment-ই ব্রাউজারে থেকে যায়।
* HTTP-তে কোনো কথা হওয়ার আগেই DNS host name-কে IP address-এ রূপান্তর করে।
* status code-এর শ্রেণি: 2xx সফল, 3xx redirect, 4xx ক্লায়েন্টের ভুল, 5xx সার্ভারের ভুল।
* Django থাকে সার্ভারের দিকে: এটি রিকোয়েস্ট গ্রহণ করে, path দেখে ঠিক করে কোন কোড চলবে এবং একটি রেসপন্স তৈরি
  করে। এরপর আপনি রিকোয়েস্ট ও রেসপন্সের কাঁচা টেক্সট দেখবেন।
