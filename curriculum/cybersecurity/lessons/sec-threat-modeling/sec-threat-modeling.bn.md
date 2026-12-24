---
title: "Data-flow diagram ও STRIDE দিয়ে threat modelling"
objectives:
  - "external entity, process, data store, data flow ও trust boundary-সহ একটি data-flow diagram (DFD) আঁকা।"
  - "ডিজাইনের প্রতিটি অংশের জন্য সঠিক threat-প্রশ্ন বের করতে STRIDE per element প্রয়োগ করা।"
  - "প্রতিটি STRIDE category-কে তা যে security property ভাঙে তার সাথে ও প্রচলিত mitigation-এর সাথে মেলানো।"
  - "trust boundary পার হওয়া flow-এর threat-গুলোকে অগ্রাধিকার দেওয়া এবং সিদ্ধান্তগুলো threat model-এ লিখে রাখা।"
quiz:
  - question: "একটি API কল করছেন কে তা ঠিক করতে ব্রাউজারের পাঠানো X-User-Id header-এর ওপর ভরসা করে। এটি কোন STRIDE category?"
    options:
      - "Tampering"
      - "Spoofing"
      - "Denial of service"
      - "Repudiation"
    explanation: "যে কেউ যেকোনো header পাঠাতে পারে, তাই যে কোনো caller নিজেকে যে কোনো ব্যবহারকারী বলে দাবি করতে পারে। অন্য কেউ সাজা হলো Spoofing; সমাধান আসল authentication (যাচাই করা session বা signed token)।"
  - question: data-flow diagram-এ trust boundary কোথায় বসে?
    options:
      - "কোডের প্রতিটি ফাংশনের চারপাশে"
      - "যেখানে ডেটা ভিন্ন মাত্রার আস্থা বা নিয়ন্ত্রণের অংশগুলোর মধ্যে যায় - যেমন ব্রাউজার থেকে সার্ভার, বা অ্যাপ থেকে third-party API"
      - "শুধু ডেটাবেসের চারপাশে"
      - "DFD-তে trust boundary আঁকা হয় না"
    explanation: "trust boundary চিহ্নিত করে কোথায় অনুমানগুলো বদলে যায়। এটি পার হওয়া ডেটাকে authenticate, validate এবং প্রায়ই encrypt করতে হয় - বেশিরভাগ threat থাকে সেখানেই।"
  - question: "STRIDE per element ব্যবহার করে (entity = S R, process = ছয়টিই, flow = T I D) এটি কী প্রিন্ট করে?"
    explanation: "2 + 6 + 3 + 3 = 14টি threat-প্রশ্ন এই ছোট diagram-এর জন্য ভেবে দেখতে হবে।"
  - question: কোন mitigation Repudiation-এর সবচেয়ে ভালো সমাধান?
    options:
      - "ডেটাবেস encrypt করা"
      - "tamper-resistant audit log, যা authenticated পরিচয়ের সাথে বেঁধে লিখে রাখে কে কখন কী করল"
      - "rate limiting"
      - "আরও বড় সার্ভার"
    explanation: "Repudiation মানে প্রমাণ করার কিছু নেই বলে কেউ কোনো কাজ অস্বীকার করতে পারে। নির্ভরযোগ্য audit trail (আর বেশি গুরুত্বের কাজে signature) সেই প্রমাণ দেয়।"
  - question: প্রথম threat model করার সবচেয়ে ভালো সময় কখন?
    options:
      - "penetration test-এ সমস্যা ধরা পড়ার পরে"
      - "ডিজাইনের সময়, বেশিরভাগ কোড লেখার আগে - এবং ডিজাইন বদলালে আবার"
      - "সিস্টেম production-এ যাওয়ার পরেই কেবল"
      - "কখনোই না; scanner নিজেই ডিজাইনের ত্রুটি খুঁজে পায়"
    explanation: "ডিজাইনের ত্রুটি whiteboard-এই সবচেয়ে সস্তায় ঠিক হয়। scanner কোডের বাগ খুঁজে পায়, কিন্তু অনুপস্থিত authorisation বা ভুল জায়গায় বসানো trust boundary খুব কমই ধরে।"
  - question: প্রতিটি flow-র সাথে একটি flag আছে যা বলে সেটি trust boundary পার হয় কি না। এটি কী প্রিন্ট করে?
    explanation: "যে দুটি flow আস্থার এক এলাকা ছেড়ে আরেক এলাকায় যায় সেগুলোই আগে review করতে হয়। বাইরের SMS provider-কে কল করাও ব্রাউজারের মতোই একটি boundary।"
  - question: টিম ঠিক করল কম প্রভাবের একটি threat আপাতত মেনে নিয়েই চলবে। threat model-এ কী লেখা থাকা উচিত?
    options:
      - "কিছু না - তালিকা ছোট রাখতে threat-টি মুছে দিন"
      - "Accepted, সাথে কারণ, কে মেনে নিলেন এবং কবে আবার দেখা হবে"
      - "Mitigated, যাতে রিপোর্ট সম্পূর্ণ দেখায়"
      - "শুধু STRIDE অক্ষরটি"
    explanation: "ঝুঁকি মেনে নেওয়া একটি সত্যিকারের সিদ্ধান্ত। দায়িত্বপ্রাপ্ত ব্যক্তি ও review-র তারিখসহ লেখা থাকলে সিস্টেম বা threat বদলালে পরে সেটিকে প্রশ্ন করা যায়।"
exercise:
  prompt: >
    প্রতিটি STRIDE category একটি security property ভাঙে: Spoofing - authenticity, Tampering - integrity,
    Repudiation - non-repudiation, Information disclosure - confidentiality, Denial of service - availability,
    Elevation of privilege - authorisation। নিচের PROPERTY টেবিলটি এলোমেলো হয়ে আছে। ঠিক করুন, যাতে প্রোগ্রামটি প্রতিটি
    finding-এর জন্য সঠিক property প্রিন্ট করে।
  hint: "শুধু T, R, I ও D entry-গুলো ভুল। Tampering ভাঙে integrity, information disclosure ভাঙে confidentiality।"
---

## কেন এটা গুরুত্বপূর্ণ

এ পর্যন্ত দেখা বেশিরভাগ security কাজ সমস্যার পরে প্রতিক্রিয়া দেখায়: scanner একটি CVE খুঁজে পায়, লগে brute force আক্রমণ দেখা যায়, একটি
incident সামলাতে হয়। **Threat modelling** এর উল্টো - এটি সমস্যা খুঁজে পায় *কোডে জন্মানোর আগেই*। আপনি একটি ডিজাইনের দিকে তাকিয়ে
নিয়ম ধরে ধরে প্রশ্ন করেন, "এখানে কী কী ভুল হতে পারে?"

সবচেয়ে খারাপ কিছু বাগ আদৌ কোড লেখার ভুল নয়, **ডিজাইনের ত্রুটি**: এমন API যা ক্লায়েন্টের কথায় বিশ্বাস করে সে কে, internet থেকে পৌঁছানো
যায় এমন admin panel, এমন payment flow যেখানে কে refund অনুমোদন করল তার কোনো রেকর্ড নেই। কোনো linter এগুলো ধরে না। whiteboard-এ এক
ঘণ্টার একটি threat-modelling সেশন ধরতে পারে, আর diagram-এর একটি বাক্স ঠিক করার খরচ চালু সিস্টেমের architecture বদলানোর তুলনায় প্রায়
কিছুই না। এ কারণেই OWASP Top 10-এ "Insecure Design" নিজে একটি category, আর অনেক কোম্পানি নতুন সার্ভিস চালুর আগে threat model
বাধ্যতামূলক করে।

## সহজ ব্যাখ্যা

Threat modelling চারটি প্রশ্নের উত্তর দেয় (Adam Shostack-এর জনপ্রিয় করা কাঠামো):

1. **আমরা কী বানাচ্ছি?** - আঁকুন।
2. **কী কী ভুল হতে পারে?** - STRIDE ব্যবহার করুন।
3. **এ নিয়ে আমরা কী করব?** - প্রতিটি threat mitigate, accept, transfer বা avoid করুন।
4. **কাজটা কি ভালোভাবে করলাম?** - review করুন, test করুন, ডিজাইন বদলালে হালনাগাদ করুন।

**ধাপ 1: data-flow diagram (DFD)**, পাঁচ ধরনের আকৃতি দিয়ে:

* **External entity** - আপনার নিয়ন্ত্রণের বাইরের কোনো ব্যক্তি বা সিস্টেম (শিক্ষার্থীর ব্রাউজার, payment provider)।
* **Process** - আপনার চালানো কোড (Exam API, একটি worker)।
* **Data store** - ডেটা যেখানে জমা থাকে (ডেটাবেস, file bucket, লগ)।
* **Data flow** - বাকিগুলোর মধ্যে ডেটার চলাচল (একটি HTTPS রিকোয়েস্ট, একটি SQL কুয়েরি)।
* **Trust boundary** - একটি কাটা রেখা, যেখানে আস্থার মাত্রা বদলায় (internet থেকে সার্ভার, অ্যাপ থেকে third party)।

```text
                     :  trust boundary (internet | আমাদের সার্ভার)
  +-----------------+ :                         +-----------------+
  | Student browser |==:===== HTTPS =========>  |   (Exam API)    |
  |  external entity| :  answers, session cookie|     process     |
  +-----------------+ :                         +--------+--------+
                     :                                   | SQL
                     :                                   v
                     :                          ===================
                     :                            Answers DB (store)
                     :                          ===================
```

**ধাপ 2: STRIDE** - threat-এর ছয়টি category, প্রতিটি একটি security property-র উল্টো:

| অক্ষর | Threat | যে property ভাঙে | প্রচলিত mitigation |
|---|---|---|---|
| S | Spoofing - অন্য কেউ বা অন্য কিছু সাজা | Authenticity | শক্ত authentication, MFA, signed token, TLS certificate |
| T | Tampering - ডেটা বা কোড বদলানো | Integrity | Validation, সার্ভার-সাইড যাচাই, HMAC/signature, access control |
| R | Repudiation - করা কাজ অস্বীকার | Non-repudiation | পরিচয়ের সাথে বাঁধা audit log, signature |
| I | Information disclosure - ডেটা ফাঁস | Confidentiality | Encryption, least privilege, সাধারণ error মেসেজ |
| D | Denial of service - অচল করে দেওয়া | Availability | Rate limit, quota, timeout, আকারের সীমা |
| E | Elevation of privilege - বাড়তি ক্ষমতা পাওয়া | Authorisation | সার্ভার-সাইড authorisation যাচাই, least privilege |

**STRIDE per element** বলে কোন আকৃতিতে কোন অক্ষর খাটে: external entity-কে spoof করা যায় এবং সে কাজ অস্বীকার করতে পারে (S, R); process
ছয়টিরই মুখে; data store-এ T, I, D (store নিজেই audit log *হলে* সাথে R); data flow-তে T, I, D। যেসব flow **trust boundary পার হয়** সেগুলো
আগে review করা হয়।

## বাস্তব জীবনের উপমা

নতুন একটি ব্যাংক শাখা খোলার আগে security টিম ফ্লোর প্ল্যান ধরে হাঁটে - তৈরি ভবন ধরে নয়। কে কোন দরজা দিয়ে ঢোকেন (entity)? টাকা ও কাগজপত্র
কোথায় নাড়াচাড়া হয় (process)? vault কোথায় (store)? কোন করিডোর দিয়ে টাকা যায়, আর তার কোনগুলো সর্বসাধারণের এলাকা পেরোয় (boundary পার হওয়া
flow)? প্রতিটি জায়গায় তাঁরা একই checklist ধরে প্রশ্ন করেন: কেউ কি কর্মী সেজে আসতে পারে, ভেতরের জিনিস বদলে দিতে পারে, টাকা তোলা অস্বীকার
করতে পারে, যা দেখা উচিত নয় তা দেখতে পারে, প্রবেশপথ আটকাতে পারে, কিংবা vault ঘরে ঢুকতে পারে? কাগজে দরজা সরাতে কোনো খরচ নেই; কংক্রিট
জমার পরে সরানোতে আছে।

## কোড উদাহরণ

DFD-কে ডেটা হিসেবে ধরুন আর checklist-টি প্রোগ্রামকে বানাতে দিন, যাতে কোনো অংশ বাদ না পড়ে।

```python
STRIDE = {
    "S": ("Spoofing", "Can someone pretend to be this?"),
    "T": ("Tampering", "Can someone change it without permission?"),
    "R": ("Repudiation", "Can someone deny doing it, because nothing proves it?"),
    "I": ("Information disclosure", "Can data leak to someone who should not see it?"),
    "D": ("Denial of service", "Can someone make it unavailable?"),
    "E": ("Elevation of privilege", "Can someone gain rights they should not have?"),
}
APPLIES = {                      # STRIDE-per-element
    "entity": "SR",
    "process": "STRIDE",
    "store": "TID",
    "flow": "TID",
}

# The DFD of a small online exam system, written as data
dfd = [
    ("entity", "Student browser", False),
    ("process", "Exam API", False),
    ("store", "Answers DB", False),
    ("flow", "Student browser -> Exam API", True),     # crosses the internet/server boundary
    ("flow", "Exam API -> Answers DB", False),
]

total = 0
for kind, name, crosses in dfd:
    letters = APPLIES[kind]
    total += len(letters)
    mark = "  <-- crosses trust boundary, review first" if crosses else ""
    print(f"{kind:<7} {name}: {' '.join(letters)}{mark}")

print("threats to consider:", total)
letter = "R"
print(f"{letter} = {STRIDE[letter][0]}: {STRIDE[letter][1]}")
```

আউটপুট:

```text
entity  Student browser: S R
process Exam API: S T R I D E
store   Answers DB: T I D
flow    Student browser -> Exam API: T I D  <-- crosses trust boundary, review first
flow    Exam API -> Answers DB: T I D
threats to consider: 17
R = Repudiation: Can someone deny doing it, because nothing proves it?
```

## ধাপে ধাপে বিশ্লেষণ

1. `STRIDE` প্রতিটি category-কে সহজ ভাষার একটি প্রশ্নসহ রাখে - meeting-এ অংশ ধরে ধরে আপনি আসলে এই প্রশ্নটিই করেন।
2. `APPLIES` STRIDE per element-কে কোডে ধরে। এখানে স্ট্রিং চমৎকার কাজ করে: `"TID"` তিনটি অক্ষর, `len("TID")` হলো 3।
3. DFD হলো `(kind, name, crosses_boundary)`-এর একটি লিস্ট। diagram-কে ডেটা হিসেবে লেখা মানে এটি কোডের পাশে repository-তে থাকতে পারে
   এবং pull request-এ review হতে পারে।
4. লুপটি প্রতিটি অংশের অক্ষর প্রিন্ট করে ও গোনে: পাঁচটি অংশে 17টি প্রশ্ন। কিছুর উত্তর হবে "আগেই mitigate করা আছে" - সেটিও কারণসহ লিখে
   রাখুন।
5. ব্রাউজার থেকে API-র flow-টি চিহ্নিত, কারণ এটি trust boundary পার হয়: এখানে আগে দেখুন TLS (I), উত্তর ও সময়সীমার সার্ভার-সাইড যাচাই (T),
   আর rate limiting (D)।
6. তারপর প্রতিটি আসল threat-এর জন্য একটি সিদ্ধান্ত লিখুন: **mitigate** (একটি control যোগ করা), **accept** (কেন, তা লিখে রাখা),
   **transfer** (যেমন কোনো provider-এর কাছে) অথবা **avoid** (feature-টি সরিয়ে ফেলা)।

## আরেকটি উদাহরণ

ওপরের প্রোগ্রাম প্রশ্ন তৈরি করে। meeting-এর পরে কাউকে নিশ্চিত করতে হয় প্রতিটি উত্তর একটি সিদ্ধান্তে পৌঁছেছে। এই checker একটি ছোট
**threat register** পড়ে এবং অসমাপ্ত সারিগুলোর তালিকা দেয়।

```python
DECISIONS = {"mitigate", "accept", "transfer", "avoid"}

register = [
    {"id": "TM-1", "threat": "student changes the deadline field", "decision": "mitigate",
     "owner": "Rina", "note": "server checks its own clock"},
    {"id": "TM-2", "threat": "student denies submitting", "decision": "mitigate",
     "owner": "", "note": "audit log"},
    {"id": "TM-3", "threat": "flood of uploads", "decision": "later",
     "owner": "Tamim", "note": ""},
    {"id": "TM-4", "threat": "SMS provider sees phone numbers", "decision": "accept",
     "owner": "Nadia", "note": ""},
]

def problems(row):
    found = []
    if row["decision"] not in DECISIONS:
        found.append(f"unknown decision '{row['decision']}'")
    if not row["owner"]:
        found.append("no owner")
    if row["decision"] == "accept" and not row["note"]:
        found.append("accepted without a reason")
    return found

open_rows = 0
for row in register:
    issues = problems(row)
    if issues:
        open_rows += 1
        print(f"{row['id']} {row['threat']}: {'; '.join(issues)}")
print(f"{open_rows} of {len(register)} rows need work")
```

এখানে নতুন যা আছে:

* এটি চতুর্থ প্রশ্ন **"কাজটা কি ভালোভাবে করলাম?"**-কে আংশিক স্বয়ংক্রিয় করে: প্রোগ্রাম একটি mitigation ভালো কি না বিচার করতে পারে না,
  তবে কেউ শেষ করেনি এমন সারি খুঁজে বের করতে পারে।
* `TM-1` সম্পূর্ণ, তাই প্রিন্ট হয় না।
* আউটপুটের লাইনগুলো `TM-2 ... : no owner`, `TM-3 ... : unknown decision 'later'` এবং
  `TM-4 ... : accepted without a reason`, তারপর `3 of 4 rows need work`।
* `later` কোনো সিদ্ধান্ত নয়। কেবল চারটি চেনা শব্দ অনুমোদন করলে কোনো threat চিরকাল ঝুলিয়ে রাখা যায় না।
* register যেহেতু ডেটা, তাই pull request-এ model বদলালেই একই যাচাই চালানো যায়।

## সাধারণ ভুলগুলো

* **অনেক দেরিতে model করা** - release-এর পরে, যখন পরিবর্তন ব্যয়বহুল।
* **trust boundary ছাড়া diagram।** এগুলো না থাকলে অবিশ্বস্ত ডেটা কোথা দিয়ে ঢোকে তা দেখা যায় না।
* **সিদ্ধান্ত ছাড়া threat-এর তালিকা।** প্রতিটি threat-এর একজন owner আর একটি mitigate/accept/transfer/avoid ফলাফল দরকার।
* **ক্লায়েন্টকে বিশ্বাস করা।** hidden field, header ও JavaScript যাচাই সবই আক্রমণকারীর হাতে।
* **নীরস store-গুলো ভুলে যাওয়া** - লগ, backup ও cache-এ মূল ডেটাবেসের মতোই সংবেদনশীল ডেটা থাকে।
* **একবার করে ফেলে রাখা model।** ডিজাইন বদলালে (নতুন third party, নতুন ডেটা, নতুন role) model-ও বদলাতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম ও তৃতীয়টির জন্য কাগজ-কলমই যথেষ্ট।

1. **কোন কোন অক্ষর?** audit log নয় এমন একটি data store-কে STRIDE per element কোন STRIDE অক্ষরগুলো দেয় তা লিখুন। *প্রত্যাশিত:* `T I D`।
2. **প্রশ্নগুলো গুনুন।** একটি diagram-এ 1টি external entity, 2টি process, 1টি data store ও 3টি data flow। প্রশ্নের সংখ্যা হিসাব করুন,
   তারপর `APPLIES` টেবিল দিয়ে মিলিয়ে দেখুন। *প্রত্যাশিত:* `26`।
3. **threat-টির নাম বলুন।** প্রতিটির STRIDE category দিন: একজন ব্যবহারকারী রিকোয়েস্টের ভেতরে দাম বদলে দেন; কে refund অনুমোদন করল তা কোথাও
   লেখা থাকে না; একটি স্ক্রিপ্ট মিনিটে 10,000টি account খোলে। *প্রত্যাশিত:* Tampering, Repudiation, Denial of service।

দুটি অক্ষর খাটে মনে হলে আগে প্রশ্ন করুন কোন security property-টি ভাঙছে।

## ছোট অ্যাসাইনমেন্ট

আপনার চেনা কোনো অ্যাপের DFD আঁকুন, যেমন একটি স্কুলের ফলাফল portal: অভিভাবকদের ব্রাউজার, একটি results API, একটি admin panel, একটি
ডেটাবেস, একটি backup bucket ও একটি SMS provider। trust boundary-গুলো চিহ্নিত করুন। আপনার diagram-এ উদাহরণের প্রোগ্রামটি চালান, তারপর
boundary পার হওয়া তিনটি flow-র জন্য প্রযোজ্য প্রতিটি STRIDE অক্ষরে একটি করে সুনির্দিষ্ট threat আর একটি করে mitigation লিখুন। শেষে threat,
সিদ্ধান্ত (mitigate/accept/transfer/avoid) ও owner-এর একটি টেবিল করুন।

## সারসংক্ষেপ

* Threat modelling নিয়ম ধরে "কী ভুল হতে পারে?" প্রশ্ন করে ডিজাইনের ত্রুটি আগেভাগে খুঁজে পায়।
* DFD দেখায় entity, process, store, flow ও তাদের মাঝের trust boundary।
* STRIDE = Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege -
  যথাক্রমে authenticity, integrity, non-repudiation, confidentiality, availability ও authorisation-এর উল্টো।
* STRIDE per element বলে কোথায় কোন প্রশ্ন করবেন; boundary পার হওয়া flow আগে।
* প্রতিটি threat একটি লিখিত সিদ্ধান্তে শেষ হয়, আর ডিজাইন বদলালেই model হালনাগাদ হয়।
