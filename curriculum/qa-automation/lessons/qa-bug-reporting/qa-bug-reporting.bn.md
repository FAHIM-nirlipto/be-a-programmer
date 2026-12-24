---
title: "Bug Reporting: এমন রিপোর্ট যা দেখে ডেভেলপার কাজ করতে পারেন"
objectives:
  - সুনির্দিষ্ট title, steps to reproduce, expected ও actual result এবং প্রমাণসহ bug report লেখা।
  - severity (প্রভাব) আর priority (জরুরিত্ব) আলাদা করা এবং দুটোই যুক্তিসঙ্গতভাবে নির্ধারণ করা।
  - New থেকে Closed পর্যন্ত একটি defect এর life cycle অনুসরণ করা।
  - রিপোর্ট করার আগে বাগটিকে আলাদা করা (isolate) এবং ন্যূনতম ধাপে নামিয়ে আনা।
quiz:
  - question: কোন bug title টি সবচেয়ে কাজের?
    options:
      - "Checkout broken!!!"
      - "Bug in payment"
      - "Checkout: bKash payment of 0.50 BDT shows 'Payment failed' although the amount is charged"
      - "Please fix ASAP"
    explanation: ভালো title বলে দেয় কোথায়, কোন কাজ, কোন ডেটা আর কী ভুল হচ্ছে - রিপোর্ট না খুলেই কেউ সেটি triage করতে পারেন।
  - question: একটি ব্যাংকের ওয়েবসাইটের হোম পেজে কোম্পানির logo তে বানান ভুল। কোন জুটিটি সবচেয়ে মানানসই?
    options:
      - "Severity critical, priority low"
      - "Severity low, priority high"
      - "Severity high, priority low"
      - "Severity low, priority low"
    explanation: কার্যকারিতার ক্ষতি নেই (low severity), কিন্তু বিব্রতকর ও সবার চোখে পড়ে, তাই ব্যবসা চায় দ্রুত ঠিক হোক (high priority)।
  - question: এটি কী প্রিন্ট করে?
    explanation: খালি expected result এবং অনুপস্থিত environment - দুটোই রিপোর্টকে অসম্পূর্ণ করে।
  - question: একজন ডেভেলপার আপনার বাগটিকে "Cannot reproduce" চিহ্নিত করলেন। আপনার প্রথম কাজ কী?
    options:
      - "রাগ করে আবার reopen করা"
      - "environment এর পার্থক্য (build, browser, ডেটা, account role) যাচাই করা, পরিষ্কার অবস্থা থেকে আবার চেষ্টা করা, এবং বাদ পড়া তথ্য বা ভিডিও যোগ করা"
      - "বন্ধ করে দেওয়া"
      - "নতুন বাগ হিসেবে আবার রিপোর্ট করা"
    explanation: বেশিরভাগ "cannot reproduce" এর কারণ একটি বাদ পড়া precondition। সেটি খুঁজে বের করুন, লিখে রাখুন, আর ডেভেলপারের সাথে মিলে কাজ করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: lower() এর পর title এ "not working" আছে, আর এটি 21 অক্ষরের, তাই 20 এর চেয়ে ছোট নয়। শুধু দৈর্ঘ্য থাকলেই title সুনির্দিষ্ট হয় না।
  - question: "Login \"মাঝে মাঝে\" ফেল করে। রিপোর্ট করার আগে সবচেয়ে কাজের কী করা যায়?"
    options:
      - "title এ 'sometimes' শব্দটি দিয়ে সাথে সাথে রিপোর্ট করা"
      - "account, ডেটা, browser ও ধাপ বদলে দেখা কোন পরিস্থিতিতে ফেল করে, এবং কতবার ঘটে তা লিখে রাখা"
      - "যতক্ষণ না প্রতিবার ফেল করে ততক্ষণ অপেক্ষা করা"
      - "কেউ যেন তদন্ত করে সে জন্য severity critical করে দেওয়া"
    explanation: পরিস্থিতিটি খুঁজে পেলে মাঝে-মধ্যের অভিযোগ পুনরায় ঘটানো যায় এমন ধাপে পরিণত হয়। তবু যদি অনিয়মিতই থাকে, কত ঘন ঘন ঘটে তা লিখুন এবং প্রমাণ জুড়ে দিন।
exercise:
  prompt: >
    `validate(report)` সম্পূর্ণ করুন যাতে এটি সমস্যার একটি list রিটার্ন করে: প্রতিটি required ফিল্ড যা নেই বা খালি
    (REQUIRED এর ক্রমে), এবং steps এ 2টির কম entry থাকলে "steps must be numbered actions"। প্রোগ্রাম দুটি রিপোর্ট
    যাচাই করে।
  hint: "REQUIRED এর উপর লুপ চালান এবং not report.get(field) হলে f'missing {field}' যোগ করুন; তারপর len(report.get('steps', [])) < 2 যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

বাগ খুঁজে পাওয়া কাজের অর্ধেক মাত্র। রিপোর্ট অস্পষ্ট হলে ডেভেলপার সেটি আবার ঘটাতে পারেন না, বাগটি "আমার মেশিনে তো
চলছে" বলে ফেরত আসে, দিনের পর দিন নষ্ট হয় - কিংবা বাগটি বন্ধ হয়ে গিয়ে গ্রাহকের হাতে পৌঁছায়। পরিষ্কার রিপোর্ট দ্রুত
ঠিক হয়, ডেভেলপারদের আস্থা অর্জন করে, আর এমন একটি রেকর্ড রাখে যা থেকে পুরো টিম শিখতে পারে। অনেক hiring manager
ইন্টারভিউতে প্রার্থীকে bug report লিখতে বলেন, কারণ পাঁচ মিনিটেই বোঝা যায় মানুষটি কতটা যত্ন নিয়ে ভাবেন।

## সহজ ব্যাখ্যা

ভালো bug report চারটি প্রশ্নের উত্তর দেয়: **কী, কোথায়, কীভাবে, আর কতটা খারাপ**।

```text
 Title        Checkout: applying coupon SAVE10 twice doubles the discount
 ID / Build   BUG-1042  |  web 2.4.1 (staging), API 1.9.0
 Environment  Windows 11, Chrome 131; Android 14, Chrome mobile - both affected
 Preconditions Logged in as a customer with 2 items (total 1000 BDT) in the cart
 Steps        1. Open /cart
              2. Enter SAVE10 and press Apply
              3. Enter SAVE10 again and press Apply
 Expected     Second attempt shows "Coupon already applied"; total stays 900 BDT
 Actual       Total becomes 800 BDT; order can be placed at that price
 Frequency    Always (5/5)
 Severity     Major - direct revenue loss     Priority  High - live campaign this week
 Evidence     screen recording, network log (POST /api/cart/coupon returned 200 twice)
```

মূল ধারণাগুলো:

* **Title**: এলাকা + কাজ + পরিস্থিতি + ভুল ফল। এটি সার্চ করে পাওয়ার মতো এবং একা পড়েই বোঝার মতো হওয়া চাই।
* **Steps**: নম্বর দেওয়া, ন্যূনতম, একটি জানা অবস্থা থেকে শুরু। ব্যবহৃত test data হুবহু দিন।
* **Expected বনাম actual**: expected result আসে requirement থেকে, মতামত থেকে নয়।
* **প্রমাণ**: screenshot, screen recording, console error, network request, timestamp সহ log লাইন।
* **Isolation**: রিপোর্ট করার আগে সবচেয়ে কম কয়টি ধাপে এখনও ফেল করে তা বের করুন, এবং অন্য browser, ব্যবহারকারী বা ডেটা
  দিয়ে দেখুন - "শুধু + থাকা email এ ফেল করে" কথাটি "login মাঝে মাঝে ফেল করে" এর চেয়ে অনেক বেশি কাজের।

**Severity আর priority** দুটি আলাদা মাপকাঠি:

| | Low priority | High priority |
|---|---|---|
| **High severity** | কদাচিৎ ব্যবহৃত admin export এ ক্র্যাশ | সব ব্যবহারকারীর পেমেন্ট ফেল |
| **Low severity** | settings পেজের tooltip এ টাইপো | হোম পেজে কোম্পানির নামে বানান ভুল |

Severity (critical / major / minor / trivial) হলো প্রযুক্তিগত **প্রভাব**, সাধারণত QA ঠিক করেন। Priority (high / medium /
low) হলো ব্যবসায়িক **জরুরিত্ব**, সাধারণত product owner ঠিক করেন।

**defect life cycle** দেখায় একটি বাগ এখন কোন অবস্থায় আছে:

```text
 New -> Triaged/Open -> In Progress -> Fixed (Resolved) -> Ready for Retest -> Verified -> Closed
                 \-> Rejected / Duplicate / Won't Fix / Cannot Reproduce        |
                                                   Reopened <-------------------+ (retest fail করলে)
```

## বাস্তব জীবনের উপমা

bug report হলো ভালো একটি মেডিকেল referral চিঠির মতো। "রোগী ভালো বোধ করছেন না" লিখলে বিশেষজ্ঞকে আবার শূন্য থেকে শুরু
করতে হয়। "12 ঘণ্টা ধরে তলপেটের ডান দিকে তীব্র ব্যথা, হাঁটলে বাড়ে, জ্বর 38.5, white cell count বেশি, ultrasound সংযুক্ত"
লিখলে বিশেষজ্ঞ সাথে সাথে ব্যবস্থা নিতে পারেন। টেস্টার হলেন সাধারণ চিকিৎসক: নিখুঁতভাবে পর্যবেক্ষণ করুন, প্রাথমিক পরীক্ষা
করুন, প্রমাণ জুড়ে দিন, আর কারণের চিকিৎসা বিশেষজ্ঞকে (ডেভেলপার) করতে দিন।

## কোড উদাহরণ

অনেক টিম triage এ ঢোকার আগে bug report গুলো স্বয়ংক্রিয়ভাবে lint করে। এই checker টি প্রাথমিক নিয়মগুলো নিশ্চিত করে
এবং লেখার সাধারণ দুর্বলতাগুলো চিহ্নিত করে।

```python
REQUIRED = ["title", "environment", "steps", "expected", "actual", "severity", "priority"]
VAGUE_WORDS = {"broken", "doesn't work", "not working", "bug", "issue", "asap", "sometimes"}
SEVERITIES = {"critical", "major", "minor", "trivial"}

def lint(report):
    problems = []
    for field in REQUIRED:
        if not report.get(field):
            problems.append(f"missing {field}")
    title = report.get("title", "").lower()
    if len(title) < 20 or any(word in title for word in VAGUE_WORDS):
        problems.append("title is vague - say where, what and the wrong result")
    if len(report.get("steps") or []) < 2:
        problems.append("steps should be a numbered list of actions")
    if report.get("severity") and report["severity"] not in SEVERITIES:
        problems.append(f"unknown severity {report['severity']!r}")
    if report.get("expected") and report.get("expected") == report.get("actual"):
        problems.append("expected and actual are identical - is this a bug?")
    return problems

reports = [
    {"title": "Login doesn't work", "steps": ["login"], "actual": "error", "severity": "urgent"},
    {"title": "Login: email with '+' (rina+test@example.org) returns HTTP 500",
     "environment": "staging build 3.2.0, Firefox 133",
     "steps": ["Open /login", "Enter rina+test@example.org / valid password", "Press Log in"],
     "expected": "Dashboard opens", "actual": "Error page, HTTP 500 in network tab",
     "severity": "major", "priority": "high"},
]
for r in reports:
    issues = lint(r)
    print(r["title"][:40], "->", "OK" if not issues else "; ".join(issues))
```

## ধাপে ধাপে বিশ্লেষণ

1. `REQUIRED` এ আছে প্রতিটি রিপোর্টের আবশ্যিক ফিল্ডগুলো; খালি স্ট্রিংও অনুপস্থিত ধরা হয়, কারণ `not ""` হলো true।
2. 20 অক্ষরের ছোট বা অস্পষ্ট শব্দওয়ালা title চিহ্নিত হয় - "doesn't work" একটি অনুভূতি জানায়, আচরণ নয়।
3. মাত্র একটি "step" থাকলে সাধারণত বোঝা যায় রিপোর্টকারী আসল কাজগুলো বাদ দিয়েছেন।
4. Severity আসতে হবে সম্মত একটি স্কেল থেকে; "urgent" হলো priority র শব্দ, severity নয়।
5. expected ও actual হুবহু এক হলে বোঝা যায় রিপোর্টটি copy-paste করা।
6. প্রথম রিপোর্টটি বেশ কয়েকটি যাচাইয়ে ফেল করে; দ্বিতীয়টি সুনির্দিষ্ট: হুবহু ডেটা (`rina+test@...`), হুবহু environment,
   ন্যূনতম ধাপ, চোখে দেখা যায় এমন ফল (`HTTP 500`), আর কারণের ইঙ্গিতও দেয় - `+` অক্ষরটি।

## আরেকটি উদাহরণ

`rina.akter+test99@example.org` দিয়ে registration করলে HTTP 500 আসে। ঠিকানার কোন অংশটি আসলে দায়ী? রিপোর্ট লেখার আগে
আমরা ইনপুটটি ছোট করব: একবারে একটি অক্ষর সরান, আর failure টিকে থাকলেই কেবল সেই অপসারণ রাখুন।

```python
def register(email):
    """Stands in for the real application and returns an HTTP status."""
    local = email.split("@")[0]
    return 500 if "+" in local else 201

local, domain = "rina.akter+test99@example.org".split("@")
assert register(f"{local}@{domain}") == 500

smallest = local
shrunk = True
while shrunk:
    shrunk = False
    for i in range(len(smallest)):
        candidate = smallest[:i] + smallest[i + 1:]
        if candidate and register(f"{candidate}@{domain}") == 500:
            smallest = candidate
            shrunk = True
            break

print("smallest failing local part:", repr(smallest))
for email in ["rina@example.org", "a+b@example.org", "rina.akter99@example.org"]:
    print(f"{email:26} -> {register(email)}")
```

এখানে নতুন যা আছে:

* এটি একটি লুপ দিয়ে করা **isolation ও minimisation**। হাতে করলেও আপনি একই কাজ করেন: একটি ধাপ বা ডেটার একটি অংশ সরিয়ে
  দেখেন বাগটি টিকে থাকে কিনা।
* আউটপুটের প্রথম লাইন `smallest failing local part: '+'`, অর্থাৎ dot আর অঙ্কগুলো অপ্রাসঙ্গিক।
* তিনটি control ঠিকানা প্রিন্ট করে `201`, `500` ও `201`: `+` ছাড়া ঠিকানা কাজ করে, আর `+` থাকলেই ফেল করে।
* এখন title টি সুনির্দিষ্ট করা যায়: "Registration: email containing '+' returns HTTP 500"।

## সাধারণ ভুলগুলো

* **একটি রিপোর্টে কয়েকটি বাগ।** প্রতিটি defect এর আলাদা রিপোর্ট হবে, যাতে সেটি আলাদাভাবে ঠিক, retest ও বন্ধ করা যায়।
* **ডেটা ও environment বাদ দেওয়া।** কোন account, কোন build, কোন browser, কোন language setting?
* **পর্যবেক্ষণের বদলে মতামত।** "পেজটা ধীর আর বিশ্রী" -> "50টি প্রোডাক্টে সার্চের ফল আসতে 8-9 s লাগে (5 বার মাপা);
  requirement হলো 2 s এর কম"।
* **Severity ফুলিয়ে বলা।** সব কিছুকে critical বললে লেবেলটির আর কোনো অর্থ থাকে না।
* **fix এর পর retest না করা।** "Fixed" হলো একটি দাবি; "Verified" হলো প্রমাণ। আশপাশের ফিচারে regression হলো কিনা তাও দেখুন।
* **দোষ চাপানো।** লিখুন প্রোডাক্ট নিয়ে, মানুষ নিয়ে নয়। ডেভেলপারদের সাথে ভালো সম্পর্ক সবার কাজ দ্রুত করে।

## নিজে চেষ্টা করুন

তিনটি লেখার অনুশীলন।

1. **title ঠিক করুন।** এই তথ্যগুলো দিয়ে "Upload not working" আবার লিখুন: profile পেজ, 6 MB এর একটি JPG, পেজ সাদা হয়ে
   যায়, requirement বলে size error দেখাতে হবে। *প্রত্যাশিত:* এমন title যাতে এলাকা, কাজ, পরিস্থিতি ও ভুল ফল আছে, যেমন
   "Profile: uploading a 6 MB JPG shows a blank page instead of a size error"।
2. **তিনটি বাগের মান দিন।** (ক) একটি পুরনো export report, যা এ বছর কেউ ব্যবহার করেনি, অ্যাপ ক্র্যাশ করায়; (খ) campaign
   চলাকালে হোম পেজের banner এ ভুল তারিখ; (গ) কোনো ব্যবহারকারী login করতে পারছেন না। *প্রত্যাশিত:* (ক) high severity, low
   priority; (খ) low severity, high priority; (গ) critical severity, high priority।
3. **lint পাস করান।** নিজের বানানো একটি বাগের রিপোর্ট dictionary হিসেবে লিখে প্রথম কোড উদাহরণের `reports` এ যোগ করুন।
   *প্রত্যাশিত:* তার লাইনটি `-> OK` দিয়ে শেষ হবে।

নিজেকে জিজ্ঞেস করুন: যে ডেভেলপার এই স্ক্রিন কখনো দেখেননি, তিনি কি শুধু আপনার রিপোর্ট পড়ে বাগটি ঘটাতে পারবেন?

## ছোট অ্যাসাইনমেন্ট

একটি আসল বাগ খুঁজুন - কোনো public ওয়েবসাইট, মোবাইল অ্যাপ বা আপনার নিজের প্রজেক্টে - এবং উপরের template ব্যবহার করে
screen recording বা screenshot এবং network বা console এর প্রমাণসহ পূর্ণ রিপোর্ট লিখুন। তারপর title টি তিনবার নতুন করে
লিখুন, প্রতিবার আরও ছোট ও সুনির্দিষ্ট। শেষে রিপোর্টটি `lint` ফাংশনে চালিয়ে যত সমস্যা পায় সব ঠিক করুন।

## সারসংক্ষেপ

* রিপোর্টে দরকার সুনির্দিষ্ট title, environment, precondition, নম্বর দেওয়া steps, test data, expected ও actual result
  এবং প্রমাণ।
* রিপোর্ট করার আগে isolate ও ন্যূনতম করুন; কত ঘন ঘন ঘটে তা লিখুন।
* Severity মাপে প্রভাব; priority মাপে জরুরিত্ব - দুটো আলাদাভাবে ঠিক করা হয়।
* defect life cycle অনুসরণ করুন এবং fix সবসময় নিজে যাচাই করুন।
* অনুভূতি নয়, তথ্য - আর প্রতি রিপোর্টে একটি বাগ।
