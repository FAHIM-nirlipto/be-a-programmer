---
title: requests দিয়ে API কল করা
objectives:
  - params, json, header ও timeout ব্যবহার করে requests দিয়ে GET ও POST request পাঠানো।
  - status_code, ok ও raise_for_status দিয়ে ফলাফল যাচাই করা এবং নিরাপদে JSON পড়া।
  - Session দিয়ে connection ও setting পুনঃব্যবহার করা এবং network exception সামলানো।
  - API কোডকে একটি ছোট client ক্লাস হিসেবে সাজানো, যা network ছাড়াই টেস্ট করা যায়।
quiz:
  - question: '`requests.get(url, params={"q": "red shoes", "page": 2})` কী পাঠায়?'
    options:
      - q ও page সহ একটি JSON body
      - সঠিকভাবে encode করা query string সহ URL, যেমন ?q=red+shoes&page=2
      - দুটি আলাদা request
      - q ও page নামের header
    explanation: params কে query string এ encode করা হয়, স্পেস ও বিশেষ অক্ষর escape করাসহ।
  - question: response.raise_for_status() কী করে?
    options:
      - সবসময় একটি exception তোলে
      - status code 4xx বা 5xx হলে requests.HTTPError তোলে, নাহলে কিছুই করে না
      - request আবার চেষ্টা করে
      - status প্রিন্ট করে
    explanation: requests নিজে থেকে error status code এ কিছু তোলে না; raise_for_status সেগুলোকে exception বানায়।
  - question: প্রতিটি requests কলে timeout থাকা উচিত কেন?
    options:
      - এতে request দ্রুত হয়
      - timeout না থাকলে সাড়া না দেওয়া সার্ভারের জন্য requests চিরকাল অপেক্ষা করে আপনার প্রোগ্রাম ঝুলিয়ে রাখতে পারে
      - HTTP এর নিয়মে এটি বাধ্যতামূলক
      - timeout শুধু POST এর জন্য
    explanation: requests এর কোনো ডিফল্ট timeout নেই। যেমন timeout=10 বা (connect, read) = (3.05, 10) ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: "& escape হয়ে %26 হয় এবং স্পেস হয় +, তাই মানটিকে separator এর সাথে গুলিয়ে ফেলার সুযোগ থাকে না।"
  - question: "requests.post এ `json=payload` আর `data=payload` এর পার্থক্য কী?"
    options:
      - কোনো পার্থক্য নেই
      - json= JSON এ serialise করে এবং Content-Type application/json সেট করে; dict সহ data= পাঠায় form-encoded field
      - data= শুধু GET এর জন্য
      - json= শুধু স্ট্রিং নেয়
    explanation: বেশিরভাগ REST API json= প্রত্যাশা করে। data= একটি HTML form submit এর অনুকরণ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: doseq=True দিলে লিস্টের প্রতিটি আইটেম আলাদা একটি key=value জোড়া হয়। requests ও params এর লিস্টকে একইভাবে encode করে।
  - question: আপনার API client এর টেস্ট internet এর উপর নির্ভর করতে পারবে না। সবচেয়ে পরিষ্কার উপায় কোনটি?
    options:
      - খুব লম্বা timeout দিয়ে আসল service কল করা
      - client কে একটি fake session দেওয়া, যার get() আগে থেকে সাজানো response ফেরত দেয়
      - requests ব্যবহার করে এমন কোড টেস্ট না করা
      - verify=False সেট করা
    explanation: session টি inject করা বলে একটি fake প্রয়োজনমতো যেকোনো status বা error ফেরত দিতে পারে, তাই বিরল ব্যর্থতাও দ্রুত ও বারবার একইভাবে টেস্ট করা যায়।
exercise:
  prompt: >
    HTTP কলটি inject করা থাকলে API client টেস্ট করা সবচেয়ে সহজ। `get_city_temp(fetch, city)` শেষ করুন:
    `https://api.example.com/weather?city=<encoded city>` দিয়ে `fetch(url)` কল করুন, যা `(status, body)` ফেরত দেয়।
    200 হলে JSON এর `temp` field থেকে `"<city>: <temp>C"` ফেরত দিন; নাহলে
    `"<city>: unavailable (<status>)"` ফেরত দিন।
  hint: '"https://api.example.com/weather?" + urlencode({"city": city}) দিয়ে URL বানান, তারপর status, body = fetch(url)।'
---

## কেন এটা গুরুত্বপূর্ণ

`urllib` কাজ করে, কিন্তু লিখতে অনেক কিছু লাগে: হাতে encoding, হাতে JSON, আর 200 নয় এমন প্রতিটি status এর জন্য exception।
third-party **requests** package ("HTTP for Humans") API কলকে ছোট ও পাঠযোগ্য করে দিয়েছে, এবং PyPI এর সবচেয়ে বেশি
ডাউনলোড হওয়া package গুলোর একটি হয়ে উঠেছে। স্ক্রিপ্ট, data pipeline, test suite ও backend service - সবখানে এটি পাবেন।
(নতুন প্রজেক্ট কখনো কখনো **httpx** ব্যবহার করে, যার API প্রায় হুবহু একই, সাথে async সমর্থন - এখানকার সবকিছু সেখানেও
খাটে।)

requests ভালোভাবে জানা মানে শুধু `requests.get(url).json()` নয়: production কোডে লাগে timeout, error handling, session,
authentication header এবং আসল internet এ না গিয়ে টেস্ট করা যায় এমন কোড।

## সহজ ব্যাখ্যা

* আপনার venv এ ইনস্টল করুন: `python -m pip install requests`।
* `requests.get(url, params=..., headers=..., timeout=...)` একটি GET পাঠায় এবং একটি **Response** ফেরত দেয়।
* `requests.post(url, json=payload, timeout=...)` body তে JSON পাঠায়।
* Response থেকে পাবেন `status_code`, `ok` (400 এর নিচের code এ True), `headers`, `text` (str হিসেবে body) এবং `json()`
  (JSON থেকে parse করা body)।
* `response.raise_for_status()` 4xx/5xx এ `requests.HTTPError` তোলে।
* network এর সমস্যায় `requests.ConnectionError` ও `requests.Timeout` এর মতো exception ওঠে; সবগুলোই
  `requests.RequestException` থেকে inherit করে।
* একটি **Session** অনেক request জুড়ে connection pool, cookie ও ডিফল্ট header ধরে রাখে - দ্রুততর ও গোছানো।

## বাস্তব জীবনের উপমা

`urllib` হলো হাতে আনুষ্ঠানিক চিঠি লেখা: খামে ঠিকানা লেখেন, কাগজ ভাঁজ করেন, ওজন করেন, টিকিট কেনেন। requests library হলো
কুরিয়ার সার্ভিসের কাউন্টার: পার্সেল আর ঠিকানা দেন, "ভঙ্গুর" এবং "10 মিনিটের মধ্যে পৌঁছান" (timeout) এ টিক দেন, আর মোড়ক,
রুট ও tracking তারাই সামলায়। Session হলো কুরিয়ারের সাথে একটি business account: আপনার ফেরত ঠিকানা আর payment তথ্য জমা
থাকে, তাই প্রতিটি চালান দ্রুত হয়।

## কোড উদাহরণ

```python norun
# python -m pip install requests
import requests

BASE = "https://api.github.com"

# 1. A simple GET with query parameters and a timeout
resp = requests.get(
    f"{BASE}/search/repositories",
    params={"q": "language:python stars:>50000", "per_page": 3},
    headers={"Accept": "application/vnd.github+json"},
    timeout=10,
)
resp.raise_for_status()                       # stop here on 4xx/5xx
for repo in resp.json()["items"]:
    print(repo["full_name"], repo["stargazers_count"])

# 2. A POST with a JSON body (httpbin echoes what it receives)
r = requests.post("https://httpbin.org/post", json={"product_id": 7, "qty": 2}, timeout=10)
print(r.status_code, r.json()["json"])


# 3. A small, testable client with a Session and error handling
class WeatherClient:
    def __init__(self, base_url: str, api_key: str, session: requests.Session | None = None):
        self.base_url = base_url.rstrip("/")
        self.session = session or requests.Session()
        self.session.headers.update({"Authorization": f"Bearer {api_key}", "Accept": "application/json"})

    def current(self, city: str) -> dict:
        try:
            r = self.session.get(f"{self.base_url}/current", params={"city": city}, timeout=(3.05, 10))
            r.raise_for_status()
        except requests.Timeout:
            raise RuntimeError(f"weather service timed out for {city}") from None
        except requests.HTTPError as e:
            if e.response.status_code == 404:
                raise LookupError(f"unknown city {city!r}") from e
            raise
        return r.json()
```

pure অংশগুলো - URL বানানো আর ফলাফল বোঝা - offline এই তৈরি ও টেস্ট করা যায়:

```python
from urllib.parse import urlencode, urlsplit, parse_qs

base = "https://api.example.com/v1/search"
params = {"q": "café & bakery", "page": 2, "tags": ["new", "open"]}
url = f"{base}?{urlencode(params, doseq=True)}"
print(url)

parts = urlsplit(url)
print(parts.netloc, parts.path)
print(parse_qs(parts.query))
```

## ধাপে ধাপে বিশ্লেষণ

1. `params=` থাকলে requests নিজেই query string বানায়: স্পেস, `>` ও `:` আপনার হয়ে encode হয়ে যায়। কখনো ব্যবহারকারীর
   ইনপুট হাতে URL এ জোড়া দেবেন না।
2. `timeout=10` requests কতক্ষণ অপেক্ষা করবে তা সীমিত করে। `(3.05, 10)` tuple দিয়ে connect ও read timeout আলাদা সেট
   করা যায়।
3. `raise_for_status()` 404 বা 500 কে exception বানায়, যাতে ভুল করে error page কে ডেটা হিসেবে parse করে না ফেলেন।
4. `resp.json()` body parse করে; body JSON না হলে `JSONDecodeError` (`ValueError` এর subclass) তোলে।
5. `json=` dict টি serialise করে এবং `Content-Type: application/json` স্বয়ংক্রিয়ভাবে সেট করে।
6. `WeatherClient` base URL, authentication ও error অনুবাদ এক জায়গায় রাখে। অ্যাপ্লিকেশনের বাকি অংশ
   `client.current("Dhaka")` কল করে এবং HTTP এর খুঁটিনাটির বদলে পায় একটি dict বা স্পষ্ট পাইথন exception
   (`LookupError`, `RuntimeError`)।
7. `session` parameter টি হলো **dependency injection**: টেস্টে একটি fake session দেওয়া যায় (অথবা `responses` /
   `requests-mock` এর মতো library), ফলে test suite কখনো আসল service কল করে না।
8. offline উদাহরণে `urlencode(..., doseq=True)` একটি লিস্টকে বারবার একই key তে পরিণত করে (`tags=new&tags=open`), আর
   `urlsplit` / `parse_qs` URL কে আবার খুলে ফেলে - আসলে কী পাঠানো হয়েছিল তা ডিবাগ করতে কাজে লাগে।

## আরেকটি উদাহরণ

সার্ভার কখনো কখনো অল্প সময়ের জন্য ব্যস্ত থাকে। একটি ভালো client এমন ব্যর্থতায় ক্রমশ বাড়তে থাকা বিরতি দিয়ে **আবার চেষ্টা
করে**, কিন্তু যে ভুল কখনোই সফল হবে না সেখানে সাথে সাথে হাল ছাড়ে। HTTP কলটি `fetch` হিসেবে inject করা, তাই পুরো আচরণটি
কোনো network ছাড়াই চলে ও টেস্ট করা যায়।

```python
import time

RETRYABLE = {429, 500, 502, 503, 504}


def get_with_retry(fetch, url, attempts=4, sleep=time.sleep):
    delay = 1
    for attempt in range(1, attempts + 1):
        status, body = fetch(url)
        print(f"attempt {attempt}: {status}")
        if status not in RETRYABLE or attempt == attempts:
            return status, body
        sleep(delay)
        delay *= 2


def make_fake(*statuses):
    replies = iter(statuses)
    return lambda url: (next(replies), "ok")


waits = []
print(get_with_retry(make_fake(503, 503, 200), "/rates", sleep=waits.append))
print("waited:", waits)
print(get_with_retry(make_fake(404, 200), "/nothing", sleep=waits.append))
```

এখানে নতুন যা আছে:

* শুধু `RETRYABLE` এর code গুলোই আবার চেষ্টা করা হয়। `404` সাথে সাথে ফেরত যায় - আবার জিজ্ঞেস করে লাভ নেই।
* প্রতিবার বিরতি দ্বিগুণ হয় (`1`, তারপর `2`): একে বলে **exponential backoff**, যা হিমশিম খাওয়া সার্ভারকে সামলে ওঠার
  সুযোগ দেয়।
* `sleep` ও একটি parameter। demo তে `waits.append` পাঠানো হয়েছে, তাই আসলে অপেক্ষা না করেই বিরতিগুলো রেকর্ড হয়।
* আউটপুট হলো `attempt 1: 503`, `attempt 2: 503`, `attempt 3: 200`, `(200, 'ok')`, `waited: [1, 2]`, তারপর
  `attempt 1: 404` ও `(404, 'ok')`। GET এর মতো নিরাপদ request এ এই pattern ব্যবহার করুন, POST এ চোখ বন্ধ করে নয়।

## সাধারণ ভুলগুলো

* **কোনো timeout নেই।** requests ডিফল্টে চিরকাল অপেক্ষা করে।
* `.json()` কল করার আগে **status যাচাই না করা।**
* কলের চারপাশে **সাধারণ `Exception` ধরে** আসল বাগ লুকিয়ে ফেলা। `requests.RequestException` (বা আরও নির্দিষ্ট subclass)
  ধরুন।
* হাজার হাজার request এর লুপে **প্রতি কলে নতুন Session বা শুধু `requests.get`** - connection পুনঃব্যবহার হয় না। একটি
  Session ব্যবহার করুন।
* source code এ **API key hard-code করা।** environment variable থেকে পড়ুন।
* SSL error থামাতে **`verify=False`**। এতে certificate যাচাই বন্ধ হয় এবং man-in-the-middle আক্রমণ সহজ হয় - বরং
  certificate এর সেটআপ ঠিক করুন।
* **non-idempotent POST** চোখ বন্ধ করে আবার পাঠিয়ে ডুপ্লিকেট order তৈরি করা। API সমর্থন করলে idempotency key ব্যবহার
  করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি Playground-এ চলে; তৃতীয়টির জন্য venv এ requests ও internet লাগে।

1. **query বানান।** `urlencode` দিয়ে `{"q": "rice & dal", "limit": 5}` encode করুন। *প্রত্যাশিত:*
   `q=rice+%26+dal&limit=5`।
2. **যে fake সবসময় ব্যর্থ।** সবসময় `503` ফেরত দেয় এমন fake ও `attempts=3` দিয়ে উদাহরণের `get_with_retry` কল করুন।
   *প্রত্যাশিত:* তিনটি attempt লাইন, রেকর্ড হওয়া বিরতি `[1, 2]` এবং শেষ status `503`।
3. **আসল একটি timeout।** `try` এর ভেতরে `requests.get("https://httpbin.org/delay/5", timeout=1)` কল করে
   `requests.Timeout` ধরুন। *প্রত্যাশিত:* প্রায় এক সেকেন্ড পরে traceback এর বদলে আপনার নিজের "timed out" বার্তা।

প্রতিটি ব্যর্থতা ইচ্ছে করে ঘটান - যে error handling কখনো চলতে দেখেননি তা শুধুই অনুমান।

## ছোট অ্যাসাইনমেন্ট

একটি venv এ requests ইনস্টল করে `github_stats.py` লিখুন, যা command line থেকে একটি GitHub username নিয়ে সেই user এর public
repo সংখ্যা ও সবচেয়ে বেশি star পাওয়া তিনটি repository প্রিন্ট করে (public `/users/<name>` ও `/users/<name>/repos` endpoint,
`params={"per_page": 100}` সহ ব্যবহার করুন)। সামলান: অজানা user (404), rate limiting (403/429 - `X-RateLimit-Reset` header
প্রিন্ট করুন), timeout এবং internet না থাকা। HTTP কলগুলো session নেয় এমন একটি client ক্লাসে সরান, আর একটি fake session
অবজেক্ট দিয়ে একটি টেস্ট লিখুন।

## সারসংক্ষেপ

* `requests.get/post(url, params=..., json=..., headers=..., timeout=...)` একটি Response ফেরত দেয়, যাতে আছে
  `status_code`, `ok`, `headers`, `text` ও `json()`।
* সবসময় timeout দিন ও status যাচাই করুন (`raise_for_status()`); `requests.RequestException` এর subclass ধরুন।
* বারবার কল, ডিফল্ট header ও connection পুনঃব্যবহারের জন্য `Session` ব্যবহার করুন।
* একটি API কে inject করা যায় এমন dependency সহ ছোট client ক্লাসে মুড়ে নিন, তাহলে টেস্ট করা সহজ হয়।
* এরপর: **async Python** দিয়ে একই সময়ে অনেক network কল করা।
