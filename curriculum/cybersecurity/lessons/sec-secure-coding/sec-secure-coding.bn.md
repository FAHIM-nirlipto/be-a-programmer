---
title: "Secure Coding: allow-list, path traversal, সীমা, secret ও error"
objectives:
  - "block-list-এর বদলে allow-list (fullmatch রেগুলার এক্সপ্রেশন, নির্দিষ্ট সেট, রেঞ্জ) দিয়ে ইনপুট যাচাই করা।"
  - "path normalise করে এবং সেটি base directory-র ভেতরেই আছে তা প্রমাণ করে path traversal ঠেকানো।"
  - "আকার ও পূর্ণসংখ্যার সীমা আরোপ করা, যাতে ইনপুট মেমরি শেষ করতে বা ব্যবসার নিয়ম ভাঙতে না পারে।"
  - "secret সোর্স কোডের বাইরে রাখা এবং ব্যবহারকারীকে নিরাপদ, সাধারণ error মেসেজ দেখানো।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রতিটি .. একটি করে directory ওপরে ওঠে। /srv/uploads থেকে দুই ধাপ ওপরে গেলে / পাওয়া যায়, তাই তথাকথিত \"upload\" আসলে সিস্টেমের পাসওয়ার্ড ফাইল - এটাই path traversal।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "re.match শুধু চায় প্যাটার্নটি শুরুতে মিলুক। \"bob\" মিলে যায়, বাকিটা উপেক্ষিত হয়। যাচাইয়ের জন্য re.fullmatch ব্যবহার করুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "str.isdigit অনেক Unicode অঙ্ককেই গ্রহণ করে (এখানে একটি superscript দুই এবং একটি Arabic-Indic তিন)। কড়াভাবে শুধু ASCII সংখ্যা চাইলে re.fullmatch(r\"[0-9]+\") আর দৈর্ঘ্যের সীমা দিয়ে যাচাই করুন।"
  - question: "কোনো path /srv/uploads-এর ভেতরে আছে কি না যাচাই করতে full_path.startswith(base)-এর চেয়ে posixpath.commonpath কেন বেশি নিরাপদ?"
    options:
      - "startswith ধীর"
      - "startswith /srv/uploads-old/secret.txt-ও গ্রহণ করত, যার লেখার শুরুটা একই হলেও সেটি আলাদা directory"
      - "commonpath ফাইলের permission-ও যাচাই করে"
      - "কোনো পার্থক্য নেই"
    explanation: "লেখার মিল আর directory-র সীমানা এক জিনিস নয়। commonpath পুরো path component ধরে তুলনা করে, তাই /srv/uploads-old যে /srv/uploads-এর বাইরে তা ঠিকই ধরা পড়ে।"
  - question: ইউজারনেমটি নেই বলে লগইন ব্যর্থ হলো। HTTP রেসপন্সে কী বলা উচিত?
    options:
      - "User 'rafi' not found in table users (SQL: SELECT ...)"
      - "Invalid username or password"
      - "ব্যবহারকারীর সুবিধার জন্য পুরো Python traceback"
      - "Username exists but password is wrong"
    explanation: "সাধারণ একটি মেসেজ আক্রমণকারীকে জানতে দেয় না কোন কোন ইউজারনেম আছে, আর ভেতরের খবরও ফাঁস করে না। বিস্তারিত যায় সার্ভার লগে, ব্যবহারকারীর কাছে নয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "$ স্ট্রিংয়ের একেবারে শেষের newline-এর ঠিক আগেও মিলে যায়, তাই প্রথম যাচাইটি শেষের newline ঢুকতে দেয়। fullmatch চায় প্যাটার্নটি প্রতিটি অক্ষর ঢেকে ফেলুক।"
  - question: "আপনি খেয়াল করলেন গত মাসে একটি API key repository-তে commit হয়ে গেছে। নতুন একটি commit-এ লাইনটি মাত্র মুছে দিলেন। আর কী করতেই হবে?"
    options:
      - "কিছু না - লাইনটি কোড থেকে চলে গেছে"
      - "key rotate করা: নতুন key বানানো, পুরোনোটি বাতিল করা এবং নতুনটি কোডের বাইরে রাখা"
      - "ভেরিয়েবলের নাম বদলানো যাতে কেউ চিনতে না পারে"
      - "সোর্স ফাইলটি .gitignore-এ যোগ করা"
    explanation: "পুরোনো commit-এ key-টি এখনো আছে, আর repository-র কপি যার কাছে আছে সে হয়তো ইতিমধ্যে পেয়ে গেছে। বাতিল করলেই কেবল ফাঁস হওয়া মানটি অকেজো হয়।"
exercise:
  prompt: >
    `parse_quantity` একটি ফর্ম থেকে অর্ডারের পরিমাণ নেয়। ব্যবসার নিয়ম: 1 থেকে 100-এর মধ্যে পূর্ণসংখ্যা, সাধারণ ASCII
    অঙ্ক, কোনো ফাঁকা জায়গা বা চিহ্ন নয়। বর্তমান সংস্করণটি int()-এর ওপর ভরসা করে, তাই 101, বিশাল সংখ্যা ও " 7" মেনে নেয়।
    এটিকে কড়া করুন: বৈধ হলে int ফেরত দিন, নইলে "rejected" স্ট্রিং।
  hint: "রূপান্তরের আগে গঠন যাচাই করুন: re.fullmatch(r\"[0-9]{1,3}\", text) দৈর্ঘ্যও বেঁধে দেয়। তারপর রূপান্তর করে 1 <= value <= 100 যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

injection আর XSS বিখ্যাত, কিন্তু আসল ক্ষতির অনেকটাই আসে চুপচাপ ধরনের ভুল থেকে: এমন download endpoint যা সার্ভারের যেকোনো
ফাইল দিয়ে দেয়, পরিমাণের ঘর যা ঋণাত্মক পাঁচ মেনে নেয়, public repository-তে commit করা API key, কিংবা এমন error পেজ যা
ডেটাবেসের পাসওয়ার্ড ছাপিয়ে দেয়। এর কোনোটির জন্যই চতুর আক্রমণকারী লাগে না - শুধু এমন কেউ লাগে যে আপনার অপ্রত্যাশিত ইনপুট
পাঠায়। Secure coding হলো সেই অভ্যাস, যেখানে আপনি **ঠিক কী কী** গ্রহণ করবেন তা নির্দিষ্ট করেন, আর বাকি সবকিছুতে নিরাপদভাবে
ব্যর্থ হন।

এই কৌশলগুলো চর্চা করুন শুধু নিজের কোড ও সিস্টেমে, অথবা লিখিত অনুমতি নিয়ে।

## সহজ ব্যাখ্যা

**1. block-list নয়, allow-list।** block-list ("`<script>`, `../`, `DROP` বাতিল করো") প্রতিটি খারাপ ইনপুটের নাম বলতে চায় - যা
অসম্ভব। allow-list *ভালো* ইনপুটগুলোর নাম বলে আর বাকি সব ফিরিয়ে দেয়: ইউজারনেম হলো `a-z`, `0-9` বা `_`-এর 3-20টি অক্ষর;
sort order হলো `asc` বা `desc`; বয়স 13-120। পাইথনে `re.fullmatch` (`re.match` নয়, সেটি শুধু শুরুটা দেখে), নির্দিষ্ট সেট
এবং রেঞ্জ যাচাই ব্যবহার করুন। যাচাই করুন **সার্ভারে**; ব্রাউজারের যাচাই শুধু সুবিধার জন্য।

**2. Path traversal।** ব্যবহারকারী ফাইলের নাম বেছে দিতে পারলে `../` দিয়ে সে নির্ধারিত ফোল্ডার থেকে বেরিয়ে যেতে পারে। নিরাপদ
প্যাটার্ন: base আর ব্যবহারকারীর path জুড়ুন, **normalise** করুন (`.` ও `..` মিটিয়ে ফেলুন), তারপর পুরো path component ধরে তুলনা
করে প্রমাণ করুন ফলাফলটি এখনো base-এর ভেতরে। absolute path, backslash ও NUL অক্ষরও বাতিল করুন। আরও ভালো হয় ব্যবহারকারীর দেওয়া
নাম একদমই ব্যবহার না করলে: random id দিয়ে ফাইল রাখুন আর আসল নামটি ডেটাবেসে রাখুন।

```text
base      /srv/app/uploads
input     reports/../../../etc/passwd
joined    /srv/app/uploads/reports/../../../etc/passwd
normpath  /etc/passwd             <- base-এর বাইরে -> বাতিল
```

**3. সীমা।** প্রতিটি ইনপুটের একটি সর্বোচ্চ মাত্রা দরকার: স্ট্রিংয়ের দৈর্ঘ্য, আইটেমের সংখ্যা, ফাইলের আকার, সংখ্যার রেঞ্জ।
পাইথনের int কখনো overflow হয় না, কিন্তু অন্য সিস্টেমে (ডেটাবেস, জাভা সার্ভিস, C library) হয়, আর 10 MB-র একটি "নাম" তবু মেমরি
শেষ করে দিতে বা লগ ভরিয়ে ফেলতে পারে।

**4. Secret।** পাসওয়ার্ড, API key ও signing key-র জায়গা সোর্স কোডে নয় - Git এগুলো চিরকাল মনে রাখে। এগুলো environment variable
বা secret manager থেকে পড়ুন, আর কোনো key কখনো commit হয়ে থাকলে সেটি rotate করুন।

**5. Error।** ব্যবহারকারী পাবে ছোট, সাধারণ একটি মেসেজ (সাথে একটি reference id); বিস্তারিত - stack trace, কুয়েরি, ইনপুট - যাবে
সার্ভার লগে। বিস্তারিত error আক্রমণকারীকে আপনার সিস্টেমের মানচিত্র আঁকতে সাহায্য করে (2025 সালের OWASP তালিকায় A10), আর
"user exists but password is wrong" ধরনের মেসেজ বলে দেয় কোন অ্যাকাউন্টগুলো আসল।

## বাস্তব জীবনের উপমা

অফিসের দরজার নিরাপত্তারক্ষীর কাছে আজকের প্রত্যাশিত অতিথিদের একটি তালিকা থাকে (allow-list)। দেশের সব অপরাধীর তালিকা তিনি রাখেন
না (block-list)। কোনো অতিথি যদি "5 নম্বর রুম - না, আসলে 5 নম্বর রুমের পেছনের ঘরটা, দেয়াল ভেদ করে" চান, রক্ষী শুধু প্রথম শব্দটি
না শুনে ফ্লোর প্ল্যানে চূড়ান্ত গন্তব্যটি মিলিয়ে দেখেন। আর কিছু গোলমাল হলে অতিথিকে বলেন "দয়া করে রিসেপশনে অপেক্ষা করুন" -
মাস্টার চাবি কোথায় থাকে তা নয়।

## কোড উদাহরণ

```python
import os
import posixpath
import re
import secrets

USERNAME = re.compile(r"[a-z0-9_]{3,20}")

def valid_username(name):
    return USERNAME.fullmatch(name) is not None

def safe_join(base, user_path):
    base = posixpath.normpath(base)
    if "\x00" in user_path or "\\" in user_path or user_path.startswith("/"):
        return None
    full = posixpath.normpath(posixpath.join(base, user_path))
    if full == base or posixpath.commonpath([base, full]) != base:
        return None
    return full

SERVER_LOG = []

def handle_request(action):
    try:
        if action == "crash":
            raise RuntimeError("db password=hunter2 rejected by 10.0.0.5")
        return "200 OK"
    except Exception as exc:
        ref = secrets.token_hex(4)
        SERVER_LOG.append(f"ref={ref} {exc!r}")          # full detail stays on the server
        return f"500 Something went wrong. Reference: {ref}"

for name in ["rafi_01", "Rafi", "bob<script>", "ab"]:
    print("username", repr(name), valid_username(name))

for path in ["reports/q1.pdf", "../../etc/passwd", "a/../../uploads-old/x", "/etc/passwd"]:
    print("path", repr(path), "->", safe_join("/srv/app/uploads", path))

print(handle_request("ok"))
print(handle_request("crash").startswith("500 Something went wrong"), "| log entries:", len(SERVER_LOG))

api_key = os.environ.get("PAYMENT_API_KEY")       # never: api_key = "sk_live_..."
print("payment key configured:", api_key is not None)
```

## ধাপে ধাপে বিশ্লেষণ

1. `valid_username` ব্যবহার করে `fullmatch`, তাই `bob<script>` ব্যর্থ হয় (`re.match` হলে পাস করে যেত), `Rafi`-ও ব্যর্থ হয়
   (allow-list-এ বড় হাতের অক্ষর নেই)। `{3,20}` হলো দৈর্ঘ্যের সীমা।
2. `safe_join` base-কেও normalise করে, তাই configuration-এ শেষে একটি slash থাকলেও যাচাই ভাঙে না।
3. কোনো path logic শুরুর আগেই absolute path, backslash (Windows ধাঁচের separator) ও NUL byte বাতিল হয়।
4. `posixpath.join` + `normpath` নিছক স্ট্রিং লজিকে `..` অংশগুলো মিটিয়ে ফেলে - কোনো ফাইলে হাত পড়ে না।
5. `commonpath([base, full]) != base` ধরে ফেলে `../../etc/passwd` এবং ধূর্ত `a/../../uploads-old/x` দুটিকেই। দ্বিতীয়টি হয়ে যায়
   `/srv/app/uploads-old/x`: এর শুরুর *অক্ষরগুলো* base-এর মতো হলেও এটি আলাদা directory।
6. `handle_request` দেখায় error-এর প্যাটার্ন: ব্যবহারকারী একটি random reference id-সহ সাধারণ মেসেজ পায়; exception-এর লেখাটি
   (যাতে এখানে একটি পাসওয়ার্ড ও ভেতরের IP আছে) শুধু সার্ভার লগে লেখা হয়।
7. API key পড়া হয় environment থেকে। সেটি না থাকলে অ্যাপের চালু হতে অস্বীকার করা উচিত - অর্থাৎ fail closed।

আসল সার্ভারে যাচাইয়ের আগে symbolic link-ও মিটিয়ে নেবেন (চূড়ান্ত path-এ `os.path.realpath`), কারণ upload ফোল্ডারের ভেতরের কোনো
link বাইরে কোথাও দেখিয়ে থাকতে পারে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একবারে একটি মান যাচাই হয়েছে। আসল endpoint পায় একগুচ্ছ parameter, যেমন sort field, দিক আর পেজের আকারসহ একটি
প্রোডাক্ট সার্চ। এই validator পুরো গুচ্ছটি দেখে: অচেনা নাম ফিরিয়ে দেয়, প্রতিটি চেনা নামের নিজস্ব নিয়ম আছে, আর যা আসেনি তার
জায়গায় নিরাপদ ডিফল্ট বসে।

```python
import re

SORT_FIELDS = {"name", "price", "created_at"}
ORDERS = {"asc", "desc"}
ALLOWED = {"sort", "order", "size"}

def parse_search(params):
    unknown = set(params) - ALLOWED
    if unknown:
        return None, "unknown parameter: " + ", ".join(sorted(unknown))
    sort = params.get("sort", "name")
    if sort not in SORT_FIELDS:
        return None, "invalid sort"
    order = params.get("order", "asc")
    if order not in ORDERS:
        return None, "invalid order"
    size = params.get("size", "20")
    if not re.fullmatch(r"[0-9]{1,3}", size) or not 1 <= int(size) <= 100:
        return None, "invalid size"
    return {"sort": sort, "order": order, "size": int(size)}, None

requests = [
    {},
    {"sort": "price", "order": "desc", "size": "50"},
    {"sort": "price; DROP TABLE products"},
    {"size": "100000"},
    {"sort": "name", "is_admin": "true"},
]
for params in requests:
    value, error = parse_search(params)
    print(value if error is None else "400 " + error)
```

এখানে নতুন যা আছে:

* **sort field**-কে কুয়েরি parameter হিসেবে ডেটাবেসে পাঠানো যায় না, তাই ডেভেলপাররা এটি সরাসরি SQL-এর লেখায় বসিয়ে দিতে
  প্রলুব্ধ হন। নির্দিষ্ট সেট সেই ফাঁক বন্ধ করে: কেবল তিনটি চেনা শব্দই পার হতে পারে।
* **অচেনা parameter উপেক্ষা না করে ফিরিয়ে দেওয়া হয়।** বাড়তি `is_admin` কখনো এমন কোডে পৌঁছাতে পারে না যা সব parameter
  অবজেক্টে কপি করে।
* **ডিফল্টগুলো নিরাপদ মান**, তাই খালি রিকোয়েস্টেও একটি সীমা থাকে। প্রথম লাইনে প্রিন্ট হয়
  `{'sort': 'name', 'order': 'asc', 'size': 20}`, তারপর `{'sort': 'price', 'order': 'desc', 'size': 50}`।
* তিনটি খারাপ রিকোয়েস্ট প্রিন্ট করে `400 invalid sort`, `400 invalid size` এবং `400 unknown parameter: is_admin`।
  প্রতিটি মেসেজ কী ভুল ছিল তা বলে, কিন্তু কোনো SQL, path বা stack trace দেখায় না।

## সাধারণ ভুলগুলো

* পুরো স্ট্রিংকে না বেঁধে **`re.match` বা `re.search` দিয়ে যাচাই করা**।
* path component তুলনা না করে **`startswith(base)` দিয়ে যাচাই**।
* **যাচাইয়ের পরে decode করা।** path যদি URL-encoded (`..%2F`) হয়ে আসে, আগে decode করুন, তারপর যাচাই।
* সংখ্যার জন্য **`str.isdigit()`-এ ভরসা** - এটি superscript ও অ-ASCII অঙ্কও গ্রহণ করে।
* কোডে **"সাময়িক" secret বা Git-এ commit করা `.env` ফাইল।** এগুলো `.gitignore`-এ দিন এবং একটি secret scanner চালান।
* **ক্লায়েন্টকে `str(exception)` ফেরত দেওয়া।** এতে SQL, ফাইলের path, hostname বা secret থাকতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি নিজের কম্পিউটারে চালিয়ে প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নির্দিষ্ট সেট।** `valid_order(text)` লিখুন যা শুধু `asc` ও `desc` গ্রহণ করে। `"asc"`, `"ASC"` এবং `"desc; drop"`-এর
   ফলাফল এক লাইনে প্রিন্ট করুন। *প্রত্যাশিত:* `True False False`।
2. **নিজের path যাচাইকে খুঁচিয়ে দেখুন।** কোড উদাহরণ থেকে `safe_join` কপি করে base `/srv/app/uploads` আর path
   `a/./b/../c.txt` ও `.` দিয়ে কল করুন। *প্রত্যাশিত:* `/srv/app/uploads/a/c.txt`, তারপর `None`।
3. **কড়া বয়স যাচাই।** শুধু ASCII অঙ্কে 13 থেকে 120-এর পূর্ণসংখ্যার জন্য `valid_age(text)` লিখুন। `"13"`, `"120"`, `"121"`,
   `"١٣"` (Arabic-Indic অঙ্ক) এবং `"13\n"`-এর ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:*
   `True True False False False`।

প্রতিটি নিয়মের জন্য সীমার ঠিক ভেতরের একটি আর ঠিক বাইরের একটি মান পরীক্ষা করুন।

## ছোট অ্যাসাইনমেন্ট

নিজের প্রজেক্টের একটি ফর্ম বা API endpoint বেছে নিন। প্রতিটি field-এর জন্য একটি allow-list নিয়ম (টাইপ, দৈর্ঘ্য, অক্ষর, রেঞ্জ)
লিখুন, সার্ভারে তা বাস্তবায়ন করুন, এবং সীমানাগুলোর (সবচেয়ে ছোট, সবচেয়ে লম্বা, একটি বেশি) আর অন্তত একটি ক্ষতিকর মানের জন্য
টেস্ট যোগ করুন। তারপর repository-র ইতিহাসে commit হওয়া secret খুঁজুন (Windows-এ `git log -p | findstr
/i "password key secret"`) এবং যা পাবেন তা environment variable-এ সরান।

## সারসংক্ষেপ

* `re.fullmatch`, নির্দিষ্ট সেট ও রেঞ্জ দিয়ে তৈরি allow-list প্রতিবারই block-list-কে হারায়।
* path traversal ঠেকান: absolute path ও অদ্ভুত অক্ষর বাতিল করুন, normalise করুন, তারপর `commonpath` দিয়ে যাচাই করুন।
* প্রতিটি ইনপুটে সীমা দিন: দৈর্ঘ্য, সংখ্যা, আকার ও সংখ্যার রেঞ্জ।
* secret আসে environment বা secret manager থেকে, কখনো সোর্স কোড থেকে নয়।
* ব্যবহারকারীকে reference id-সহ সাধারণ error দেখান; বিস্তারিত রাখুন সার্ভার লগে।
