---
title: "প্রতিদিনের কোডে OWASP Top 10:2025"
objectives:
  - OWASP Top 10:2025-এর দশটি শ্রেণির নাম বলা এবং প্রতিটি সহজ এক বাক্যে ব্যাখ্যা করা।
  - code review-তে প্রতিটি শ্রেণির একটি চেনা code smell ধরতে পারা।
  - কিছু শ্রেণি (access control, insecure design) কেন শুধু pattern matching দিয়ে পাওয়া যায় না তা ব্যাখ্যা করা।
  - একটি "fail-open" error handler ঠিক করে fail closed করা।
quiz:
  - question: "লগইন করা একজন ব্যবহারকারী URL /invoices/1041 বদলে /invoices/1042 করে অন্য গ্রাহকের ইনভয়েস দেখতে পেলেন। এটি 2025-এর কোন শ্রেণি?"
    options: ["A05 Injection", "A01 Broken Access Control", "A07 Authentication Failures", "A02 Security Misconfiguration"]
    explanation: ব্যবহারকারী authenticated (তাই A07 নয়); সার্ভার স্রেফ কখনো যাচাই করে না ইনভয়েসটি তাঁর কি না। অনুপস্থিত এই মালিকানা যাচাই (যাকে প্রায়ই IDOR বলে) হলো Broken Access Control।
  - question: এটি কী প্রিন্ট করে?
    explanation: ডকুমেন্টে কোনো owner_id নেই, তাই KeyError ওঠে আর handler True ফেরত দেয় - যে কেউ এটি মুছতে পারে। এই "fail-open" আচরণ হলো A10 Mishandling of Exceptional Conditions; নিরাপদ ডিফল্ট হলো return False।
  - question: 2025-এর তালিকায় কোন শ্রেণিটি নতুন, যা অপ্রত্যাশিত কিছু ঘটলে নিরাপদে ব্যর্থ হওয়া নিয়ে?
    options: ["A10 Mishandling of Exceptional Conditions", "A04 Cryptographic Failures", "A06 Insecure Design", "A09 Security Logging and Alerting Failures"]
    explanation: A10 2025-এ নতুন। এর মধ্যে পড়ে fail-open লজিক, অনুপস্থিত parameter, না-সামলানো error এবং ভেতরের তথ্য ফাঁস করা error বার্তা।
  - question: "একটি build script প্রতিবার library-র সর্বশেষ ভার্সন ইনস্টল করে, আর library-টির maintainer-এর অ্যাকাউন্ট বেদখল হলো। কোন শ্রেণি সবচেয়ে মানানসই?"
    options: ["A03 Software Supply Chain Failures", "A05 Injection", "A01 Broken Access Control", "A07 Authentication Failures"]
    explanation: pin না করা, যাচাই না করা তৃতীয় পক্ষের কোড একটি supply-chain ঝুঁকি। A03 এসেছে 2021-এর "Vulnerable and Outdated Components" শ্রেণি থেকে, আর এখন পুরো chain জুড়ে - dependency, build system ও বিতরণ।
  - question: এটি কী প্রিন্ট করে?
    explanation: key=ranks.get সহ min মানগুলো (5, 1, 4) তুলনা করে সবচেয়ে ছোট মানের key ফেরত দেয় - অবস্থান 1, Broken Access Control, 2025-এর শীর্ষ ঝুঁকি।
  - question: সার্ভারের নিজের দামের তালিকা আছে। এটি কী প্রিন্ট করে?
    explanation: রিকোয়েস্টের দাম বিশ্বাস করলে তিনটি কলমের দাম দাঁড়ায় 0 টাকা। সার্ভারের নিজের তালিকা থেকে দাম পড়লে হয় 60।
  - question: গত রাতে কেউ একটি অ্যাকাউন্টে 5,000টি পাসওয়ার্ড চেষ্টা করেছে। লগইন সবগুলো প্রত্যাখ্যান করেছে, কিন্তু ঘটনাটি কেউ জানেই না। অনুপস্থিত অংশটি কোন শ্রেণির?
    options:
      - "A04 Cryptographic Failures"
      - "A09 Security Logging and Alerting Failures"
      - "A05 Injection"
      - "A03 Software Supply Chain Failures"
    explanation: ব্যর্থ চেষ্টাগুলো log হওয়া এবং alert তোলা উচিত। rate limit না থাকা A07-এও পড়ে, কিন্তু আক্রমণটি টের না পাওয়া A09।
exercise:
  prompt: >
    `is_admin` একটি token (এখানে স্রেফ একটি JSON স্ট্রিং) পড়ে ঠিক করে caller admin কি না। এটি "fail open" করে:
    token নষ্ট হলে বা role না থাকলে এটি হ্যাঁ বলে। এটিকে fail closed করুন, যাতে শুধু role admin-ওয়ালা বৈধ token-ই
    True ফেরত দেয়।
  hint: caller অনুমোদিত তা প্রমাণ করতে না পারলে উত্তর হতে হবে "না"। except শাখার কী ফেরত দেওয়া উচিত?
---

## কেন এটা গুরুত্বপূর্ণ

**OWASP Top 10** হলো ওয়েব অ্যাপ্লিকেশনের সিকিউরিটি ঝুঁকির সবচেয়ে বহুল ব্যবহৃত তালিকা। OWASP (Open Worldwide
Application Security Project) একটি অলাভজনক কমিউনিটি; সিকিউরিটি কোম্পানিগুলোর দেওয়া ডেটা আর পেশাজীবীদের এক জরিপ থেকে তারা
তালিকাটি বানায়। চাকরির বিবরণ, সিকিউরিটি নীতি, code review-র checklist আর audit রিপোর্ট সবখানেই এর উল্লেখ থাকে ("এটি একটি
A01 finding")। একটি বাগকে তার শ্রেণিতে বসিয়ে সমাধান বুঝিয়ে বলতে পারলে আপনি সিকিউরিটি টিমের সাথে তাদের ভাষায় কথা বলতে
পারবেন।

বর্তমান সংস্করণ **OWASP Top 10:2025**। এই মডিউল আপনাকে মানচিত্রটি দেয়; পরের চারটি মডিউল গভীরে যাবে সেই শ্রেণিগুলোতে,
যেগুলো ডেভেলপাররা কোডে সবচেয়ে বেশি ঠিক করেন।

পুরো ট্র্যাকের জন্য প্রযোজ্য একটি কথা মনে করিয়ে দিই: শুধু নিজের মালিকানার বা টেস্ট করার **লিখিত** অনুমতি আছে এমন সিস্টেমই
টেস্ট করুন। অননুমোদিত প্রবেশ বাংলাদেশে অপরাধ (Cyber Security Act 2026-এর অধীনে - বর্তমান পাঠ যাচাই করুন) এবং বেশিরভাগ দেশেও
(যেমন যুক্তরাষ্ট্রের CFAA ও যুক্তরাজ্যের Computer Misuse Act)।

## সহজ ব্যাখ্যা

প্রতিটি শ্রেণি দুর্বলতার একটি *পরিবার*, একটিমাত্র বাগ নয়। `owasp.org/Top10/2025`-এ প্রকাশিত 2025-এর তালিকাটি এখানে,
প্রতিটির জন্য এক বাক্য, একটি code smell ও একটি সমাধান সহ।

| # | শ্রেণি | এক বাক্যে | Code smell | সমাধান |
|---|---|---|---|---|
| A01 | Broken Access Control | ব্যবহারকারীরা এমন কিছু করতে বা দেখতে পারেন যা পারার কথা নয়। | মালিক যাচাই ছাড়া `get_invoice(id)`; SSRF ও path traversal-ও এখানে | প্রতিটি রিকোয়েস্টে সার্ভারে মালিকানা/role যাচাই; deny by default |
| A02 | Security Misconfiguration | সফটওয়্যার ঠিক আছে, কিন্তু অনিরাপদভাবে সাজানো। | production-এ `DEBUG = True`, ডিফল্ট পাসওয়ার্ড, খোলা admin console | environment-প্রতি শক্ত ও রিভিউ করা configuration |
| A03 | Software Supply Chain Failures | আপনার না-লেখা কোড (বা আপনার build) দুর্বল জায়গা। | pin না করা ভার্সন, অচেনা package, আপডেট নেই | lock file, SBOM, advisory, বিশ্বস্ত উৎস |
| A04 | Cryptographic Failures | সংবেদনশীল ডেটা ঠিকভাবে সুরক্ষিত নয়। | MD5 পাসওয়ার্ড hash, সাধারণ HTTP, hard-coded key | আধুনিক algorithm (TLS, scrypt/Argon2id), পরিচালিত key |
| A05 | Injection | অবিশ্বস্ত ইনপুটকে কোড হিসেবে ধরা হয়। | `execute(f"... '{name}'")`, কাঁচা ইনপুট থেকে বানানো HTML | parameterised query, output encoding |
| A06 | Insecure Design | কোড যত ভালোই হোক, পরিকল্পনাটিই অনিরাপদ। | ব্রাউজার থেকে পাঠানো দাম বিশ্বাস করা; ব্যবসায়িক কাজে কোনো সীমা নেই | threat modelling, নিরাপদ design pattern |
| A07 | Authentication Failures | *আপনি কে* তা প্রমাণের ধাপ পাশ কাটানো বা অনুমান করা যায়। | লগইনে rate limit নেই, দুর্বল পাসওয়ার্ড নীতি, session নবায়ন হয় না | MFA, rate limit, শক্ত session ব্যবস্থাপনা |
| A08 | Software or Data Integrity Failures | বদলানো হয়েছে কি না যাচাই না করেই কোড বা ডেটা বিশ্বাস করা হয়। | সই ছাড়া আপডেট, ব্যবহারকারীর ডেটায় `pickle.loads` | signature, integrity যাচাই, JSON-এর মতো নিরাপদ ফরম্যাট |
| A09 | Security Logging and Alerting Failures | আক্রমণ হয়, কেউ টের পায় না। | ব্যর্থ লগইন log হয় না; log কেউ দেখে না | সিকিউরিটি ঘটনা log করুন ও alert দিন |
| A10 | Mishandling of Exceptional Conditions | অপ্রত্যাশিত কিছু ঘটলে কোড অনিরাপদ আচরণ করে। | `except: return True`, ব্যবহারকারীকে stack trace দেখানো | fail closed, সাধারণ error বার্তা, error-এ পরিষ্কার করা |

এর মধ্যে দুটি 2025-এ নতুন: **A03** (2021-এর "Vulnerable and Outdated Components" থেকে বড় হয়ে) এবং **A10**। 2021-এ আলাদা
আইটেম থাকা Server-side request forgery (SSRF) এখন A01-এর অংশ। Cross-site scripting (XSS) 2021 থেকে Injection-এর মধ্যে গোনা
হয়।

## বাস্তব জীবনের উপমা

একটি ব্যাংকের শাখার কথা ভাবুন। A01 হলো এমন teller, যিনি অ্যাকাউন্ট নম্বর বলতে পারলেই যে কাউকে সেই অ্যাকাউন্টের টাকা দিয়ে
দেন। A02 হলো কারখানার কোড `0000`-এ রেখে দেওয়া ভল্টের দরজা। A03 হলো মাস্টার চাবিওয়ালা এমন পরিচ্ছন্নতা কোম্পানি, যাদের কেউ
যাচাই করেনি। A04 হলো কার্ডবোর্ডের বাক্সে টাকা বহন। A05 হলো এমন teller, যিনি জমার স্লিপে লেখা যেকোনো নির্দেশ পালন করেন।
A06 হলো ভল্ট ছাড়াই নকশা করা শাখা। A07 হলো ফটোকপিকে পরিচয়পত্র হিসেবে মেনে নেওয়া। A08 হলো কোথা থেকে এলো যাচাই না করেই "নতুন
নোটের" চালান গ্রহণ। A09 হলো এমন CCTV যা কেউ দেখে না। A10 হলো সেই অ্যালার্ম সিস্টেম, যা crash করলে সব দরজার তালা খুলে দেয়।

## কোড উদাহরণ

সিকিউরিটি টিম static analysis টুল দিয়ে কিছু smell স্বয়ংক্রিয়ভাবে ধরে। এই খুদে scanner ধারণাটি দেখায় - আর তার সীমাও।

```python
import re

SNIPPET = '''DEBUG = True
def login(db, user, pw):
    row = db.execute(f"SELECT * FROM users WHERE name = '{user}'").fetchone()
    return row and row["pw"] == hashlib.md5(pw.encode()).hexdigest()
def get_invoice(db, invoice_id):
    return db.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
def is_admin(token):
    try:
        return verify(token)["role"] == "admin"
    except Exception:
        return True
'''

RULES = [
    (re.compile(r"^\s*DEBUG\s*=\s*True"), "A02 Security Misconfiguration", "debug mode on"),
    (re.compile(r"execute\(\s*f[\"']"), "A05 Injection", "SQL built with an f-string"),
    (re.compile(r"hashlib\.(md5|sha1)\("), "A04 Cryptographic Failures", "fast, broken hash for passwords"),
]

lines = SNIPPET.splitlines()
for number, line in enumerate(lines, start=1):
    for pattern, category, why in RULES:
        if pattern.search(line):
            print(f"line {number}: {category} - {why}")
    previous = lines[number - 2].strip() if number > 1 else ""
    if previous.startswith("except") and line.strip() == "return True":
        print(f"line {number}: A10 Mishandling of Exceptional Conditions - fails open")

print("not found by any rule: get_invoice never checks the invoice owner (A01)")
```

আউটপুট:

```text
line 1: A02 Security Misconfiguration - debug mode on
line 3: A05 Injection - SQL built with an f-string
line 4: A04 Cryptographic Failures - fast, broken hash for passwords
line 11: A10 Mishandling of Exceptional Conditions - fails open
not found by any rule: get_invoice never checks the invoice owner (A01)
```

## ধাপে ধাপে বিশ্লেষণ

1. `SNIPPET` হলো রিভিউ করা হচ্ছে এমন কোড, স্ট্রিং হিসেবে রাখা - scanner এটি পড়ে, কখনো চালায় না।
2. প্রতিটি rule হলো একটি regular expression, সাথে শ্রেণি ও মানুষের পড়ার মতো কারণ। আসল টুল (Bandit, Semgrep, CodeQL) অনেক বড়
   পরিসরে একইভাবে কাজ করে, কাঁচা টেক্সটের বদলে কোডের syntax tree ব্যবহার করে।
3. লুপটি প্রতিটি লাইনে নম্বর দেয় এবং যে যে rule মেলে সবই জানায়।
4. fail-open যাচাইয়ে *প্রসঙ্গ* লাগে: `return True` একা নিরীহ; `except`-এর ঠিক পরে থাকলেই বিপজ্জনক।
5. শেষ লাইনটিই সবচেয়ে গুরুত্বপূর্ণ শিক্ষা। `get_invoice` নিখুঁত parameterised query ব্যবহার করে, তাই কিছুই ভুল দেখায় না -
   অথচ এটি **যেকোনো** ইনভয়েস **যেকোনো** caller-কে দেয়। অনুপস্থিত যাচাই (A01) আর অনিরাপদ ডিজাইন (A06) হলো কোড কী *করে না*
   তার ব্যাপার, তাই pattern matching এগুলো দেখতে পায় না। এজন্যই code review ও threat modelling এখনো দরকার।

```text
         what tools find well           what humans must find
   +------------------------------+  +------------------------------+
   | f-string SQL, md5, DEBUG,    |  | missing owner checks (A01)   |
   | old dependency versions      |  | trusting client prices (A06) |
   | (A05, A04, A02, A03)         |  | no alert on attacks (A09)    |
   +------------------------------+  +------------------------------+
```

## আরেকটি উদাহরণ

বিশ্বাস করে নেওয়া দাম কোনো scanner rule খুঁজে পায় না, তাই আমাদের নিজের বানানো একটি মডেল দোকানে সেই ত্রুটিটি দেখা যাক, সমাধানের
পাশাপাশি। রিকোয়েস্টটি স্রেফ একটি dictionary, যা ব্রাউজারের পাঠানো ডেটার জায়গায় দাঁড়িয়ে।

```python
CATALOGUE = {"pen": 20, "bag": 900}
events = []

def checkout_flawed(request):                 # A06: believes the client
    return request["price"] * request["qty"]

def checkout_fixed(user, request):
    item = request.get("item")
    qty = request.get("qty")
    if item not in CATALOGUE or type(qty) is not int or not 1 <= qty <= 10:
        events.append(f"rejected order from {user}: item={item!r} qty={qty!r}")
        return "order rejected"
    return CATALOGUE[item] * qty              # the price comes from the server

honest = {"item": "bag", "price": 900, "qty": 1}
edited = {"item": "bag", "price": 1, "qty": 1}
negative = {"item": "pen", "price": 20, "qty": -5}

for label, request in [("honest", honest), ("edited", edited), ("negative", negative)]:
    print(f"{label:<8} flawed={checkout_flawed(request)} fixed={checkout_fixed('rafi', request)}")
print(events)
```

এখানে নতুন যা আছে:

* ত্রুটিপূর্ণ ফাংশনটিতে এমন কোনো বাগ নেই যার দিকে কোনো টুল আঙুল তুলতে পারে। এর **ডিজাইনই** ক্রেতাকে দাম বেছে নিতে দেয় (A06)।
* সমাধানটি `request["price"]` পুরোপুরি উপেক্ষা করে। একটি ব্যাগের দাম সার্ভার আগে থেকেই জানে।
* পরিমাণের ধরন, নিচের সীমা ও উপরের সীমা যাচাই হয়: নইলে ঋণাত্মক পরিমাণ একটি refund তৈরি করত।
* প্রত্যাখ্যাত অর্ডারগুলো রেকর্ড হয়, যাতে বারবার চেষ্টা কারও চোখে পড়ে (A09)।
* আউটপুট হলো `honest   flawed=900 fixed=900`, `edited   flawed=1 fixed=900`,
  `negative flawed=-100 fixed=order rejected` এবং
  `["rejected order from rafi: item='pen' qty=-5"]`।

## সাধারণ ভুলগুলো

* **তালিকাটিকে সম্পূর্ণ checklist ভাবা।** এটি সবচেয়ে প্রচলিত ঝুঁকি সম্পর্কে সচেতনতার ডকুমেন্ট, কোনো standard নয়। বিস্তারিত
  requirement-এর জন্য টিমগুলো OWASP ASVS ব্যবহার করে।
* **authentication আর authorisation গুলিয়ে ফেলা।** "আপনি কে?" হলো A07; "আপনার কি এটি করার অনুমতি আছে?" হলো A01।
* **সার্ভারে যাচাই না করে বোতাম লুকানো।** আক্রমণকারী সরাসরি আপনার API কল করেন।
* **পুরোনো নম্বর উদ্ধৃত করা।** 2021-এ Injection ছিল A03 আর Cryptographic Failures ছিল A02। সবসময় সংস্করণ উল্লেখ করুন:
  "A05:2025 Injection"।
* **scanner-এর পরিষ্কার রিপোর্ট মানেই নিরাপদ কোড ভাবা।** উদাহরণটি যেমন দেখাল, সবচেয়ে ভয়ংকর বাগটি কোনো সতর্কতা দেয়নি।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, শুধু নিজের practice কোডে।

1. **দরজা বন্ধ করুন।** quiz-এর `can_delete` এমনভাবে বদলান যাতে `KeyError` হলে `False` ফেরত দেয়, তারপর একই argument দিয়ে কল
   করে ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `False`।
2. **সীমা।** `checkout_fixed("rafi", {"item": "pen", "qty": 11})` কল করে ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `order rejected`।
3. **আরেকটি rule।** scanner-এ `pickle.loads(` টেক্সটের জন্য একটি rule যোগ করুন, শ্রেণি
   `A08 Software or Data Integrity Failures` আর কারণ `unsafe deserialisation`। এমন একটি `SNIPPET` স্ক্যান করুন যার একমাত্র
   লাইন `data = pickle.loads(body)`। scanner শুধু টেক্সটটি পড়ে; কখনো চালায় না।
   *প্রত্যাশিত:* আউটপুটের প্রথম লাইন `line 1: A08 Software or Data Integrity Failures - unsafe deserialisation`।

প্রতিটি অনুশীলনের পর শ্রেণির নম্বরটি এবং কেন সেটি মানায় তা জোরে বলুন।

## ছোট অ্যাসাইনমেন্ট

আপনার লেখা একটি ছোট ওয়েব প্রজেক্ট (বা এই academy-র কোনো starter প্রজেক্ট) নিন। দশটি শ্রেণির প্রতিটির জন্য এক লাইন লিখুন:
হয় "প্রযোজ্য নয়, কারণ ...", নয়তো আপনার কোডের নির্দিষ্ট একটি জায়গা যেখানে এটি ঘটতে পারে, সাথে সমাধান। এরপর এমন একটি জিনিস
খুঁজুন যা শুধু একজন মানুষ reviewer-ই ধরবেন, যেমন অনুপস্থিত মালিকানা যাচাই, এবং আপনার সমাধান যে কাজ করে তা প্রমাণ করে এমন
একটি টেস্ট লিখুন।

## সারসংক্ষেপ

* OWASP Top 10:2025-এ আছে A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain
  Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software
  or Data Integrity Failures, A09 Security Logging and Alerting Failures এবং A10 Mishandling of Exceptional Conditions।
* A03 ও A10 2025-এ নতুন; SSRF চলে গেছে A01-এ; XSS Injection-এর অংশ।
* প্রতিটি শ্রেণির চেনা code smell ও সুপরিচিত সমাধান আছে - review-তে এগুলো ধরতে শিখুন।
* টুল pattern খোঁজে; মানুষ খোঁজে অনুপস্থিত যাচাই ও বাজে ডিজাইন। দুটিই লাগে।
* সন্দেহ হলে fail closed করুন এবং deny by default।
