---
title: "Test Case ডিজাইন: Equivalence Partitioning এবং Boundary Value"
objectives:
  - ইনপুটকে valid ও invalid equivalence partition এ ভাগ করা।
  - কোনো range এর boundary value বের করা (two-value ও three-value BVA)।
  - কৌশলগুলো একত্র করে expected result সহ ছোট কিন্তু শক্তিশালী একগুচ্ছ test case বানানো।
  - এত পরিষ্কারভাবে test case লেখা যাতে যে কেউ (বা যেকোনো যন্ত্র) সেটি চালাতে পারে।
quiz:
  - question: একটি ফিল্ড 18 থেকে 60 বছর বয়স গ্রহণ করে। পূর্ণসংখ্যার বয়সের জন্য কয়টি equivalence partition আছে?
    options: ["1", "2", "3", "61"]
    explanation: "তিনটি: 18 এর নিচে (invalid), 18-60 (valid), 60 এর উপরে (invalid)। প্রতিটি থেকে একটি মান পুরো partition এর প্রতিনিধিত্ব করে।"
  - question: এটি কী প্রিন্ট করে (18-60 range এর two-value boundary analysis)?
    explanation: প্রতিটি boundary টেস্ট করা হয় তার উপরের মান এবং অন্য পাশের সবচেয়ে কাছের মান দিয়ে।
  - question: boundary value এত বেশি defect ধরে কেন?
    options:
      - "boundary তে প্রোগ্রাম ধীরে চলে"
      - "ডেভেলপাররা প্রায়ই >= এর জায়গায় > লেখেন (বা উল্টোটা), তাই off-by-one ভুল ঠিক প্রান্তেই দেখা দেয়"
      - "boundary গুলো এলোমেলো"
      - "ডেটাবেস boundary value প্রত্যাখ্যান করে"
    explanation: off-by-one ধরনের তুলনার ভুল সবচেয়ে সাধারণ defect গুলোর একটি, আর শুধু boundary ইনপুটই সেগুলো প্রকাশ করে।
  - question: "একটি password 8-64 অক্ষরের হতে হবে। দৈর্ঘ্যের নিয়মের জন্য কোন সেটটি সবচেয়ে ভালো ন্যূনতম test set?"
    options:
      - "10, 20, 30 অক্ষর"
      - "7, 8, 64, 65 অক্ষর"
      - "শুধু 0 এবং 1000 অক্ষর"
      - "শুধু 8 অক্ষর"
    explanation: two-value BVA valid range এর দুই প্রান্ত এবং সবচেয়ে কাছের invalid মানগুলো ঢেকে ফেলে; মাঝের মানগুলো তেমন কিছু যোগ করে না।
  - question: এটি কী প্রিন্ট করে (5-10 range এর three-value boundary value)?
    explanation: three-value analysis দুই প্রান্তেই boundary, তার ঠিক বাইরের মান এবং ঠিক ভেতরের মান নেয়।
  - question: "500.00 টাকা থেকে ফ্রি ডেলিভারি শুরু হয় এবং দামে দুই দশমিক ঘর আছে। boundary এর ঠিক নিচের সবচেয়ে কাছের মান কোনটি?"
    options: ["499", "499.90", "499.99", "500.01"]
    explanation: সবচেয়ে কাছের প্রতিবেশী নির্ভর করে precision এর উপর। দুই দশমিক ঘরে সবচেয়ে ছোট ধাপ 0.01।
exercise:
  prompt: >
    "0 থেকে 2 বছর ফ্রি; junior টিকিট 3 থেকে 12 বছর (দুটোই সহ); 0 এর নিচে বা 120 এর উপরে invalid; বাকি সবার regular
    টিকিট" - এই নিয়মের জন্য `classify(age)` সম্পূর্ণ করুন। এরপর প্রোগ্রাম একটি boundary-value test table চালায় এবং
    প্রতিটি case এর ফল প্রিন্ট করে।
  hint: "আগে invalid যাচাই করুন (age < 0 অথবা age > 120), তারপর age <= 2, তারপর age <= 12।"
---

## কেন এটা গুরুত্বপূর্ণ

যে ফর্ম ফিল্ড 1 থেকে 1000 পর্যন্ত সংখ্যা নেয়, তার হাজারেরও বেশি valid ইনপুট আর অগণিত invalid ইনপুট সম্ভব। সবগুলো
টেস্ট করা যায় না, আর এলোমেলো মান দিয়ে টেস্ট করলে সময় নষ্ট হয়। **test design technique** আপনাকে এমন একটি ছোট ইনপুট
সেট দেয় যার defect খুঁজে পাওয়ার সম্ভাবনা সবচেয়ে বেশি, সাথে *কেন* এই ইনপুটগুলো বাছা হলো তার স্পষ্ট যুক্তি।
Equivalence partitioning এবং boundary value analysis এই দুটি কৌশল আপনি প্রতিটি কর্মদিবসে ব্যবহার করবেন, আর প্রায় প্রতিটি
QA ইন্টারভিউতে সাথে সাথে এগুলো প্রয়োগ করে দেখাতে বলা হয়।

## সহজ ব্যাখ্যা

**Equivalence partitioning (EP)** সব সম্ভাব্য ইনপুটকে এমন গ্রুপে (partition) ভাগ করে যেগুলোর সাথে সিস্টেমের একইভাবে
আচরণ করার কথা। একটি গ্রুপের একটি মান কাজ করলে বাকিগুলোও সম্ভবত করবে, তাই আপনি **প্রতি partition এ একটি প্রতিনিধি**
টেস্ট করেন - **invalid** partition গুলোসহ।

উদাহরণ নিয়ম: *একটি ডেলিভারি অ্যাপ 0 kg এর বেশি এবং 20 kg পর্যন্ত ওজনের অর্ডার নেয়।*

```text
        invalid            valid                  invalid
   ... -2  -1   0 | 0.1 ......... 10 ......... 20 | 20.1  21  25 ...
   <----- P1 ---->|<------------ P2 ------------->|<------ P3 ------>
   প্রতিনিধি: -1             প্রতিনিধি: 10              প্রতিনিধি: 25
```

সংখ্যারেখায় নেই এমন partition নিয়েও ভাবুন: খালি ইনপুট, অঙ্কের জায়গায় অক্ষর, যেখানে পূর্ণসংখ্যা দরকার সেখানে দশমিক,
বিশাল বড় সংখ্যা।

**Boundary value analysis (BVA)** প্রতিটি partition এর প্রান্তে মনোযোগ দেয়, কারণ ডেভেলপাররা সেখানেই off-by-one ভুল
করেন (`>=` এর জায়গায় `>`)।

* **Two-value BVA**: প্রতিটি boundary এর জন্য boundary র উপরের মান এবং অন্য পাশের সবচেয়ে কাছের মান টেস্ট করুন। পূর্ণসংখ্যার
  range 1-1000 এর জন্য: `0, 1, 1000, 1001`।
* **Three-value BVA**: ঠিক ভেতরের মানটিও টেস্ট করুন: `0, 1, 2, 999, 1000, 1001`। ঝুঁকিপূর্ণ লজিকে এটি ব্যবহার করুন।

"সবচেয়ে কাছের মান" নির্ভর করে precision এর উপর: পূর্ণসংখ্যার জন্য +/-1; দুই দশমিক ঘরের টাকার জন্য +/-0.01; তারিখের
জন্য এক দিন।

**দুটো একসাথে**: প্রতি partition এ একটি টেস্ট (EP) + boundary value (BVA) + অভিজ্ঞতা থেকে জানা বিশেষ মান (খালি, শূন্য,
সর্বোচ্চ দৈর্ঘ্য)। প্রতিটি test case এর **expected result** আসে requirement থেকে, কখনোই কোডের বর্তমান আচরণ থেকে নয়।

## বাস্তব জীবনের উপমা

শিশুর তাপমাত্রা দেখতে গিয়ে ডাক্তারকে প্রতিটি সম্ভাব্য দশমিক মান পরীক্ষা করতে হয় না। তিনি অর্থপূর্ণ গ্রুপগুলো জানেন:
খুব কম, স্বাভাবিক, জ্বর, বিপজ্জনক জ্বর। প্রতি গ্রুপে একটি রিডিং বলে দেয় থার্মোমিটার আর তার বিচার কেমন আচরণ করছে। তবে
প্রান্তের কাছে তিনি বাড়তি নজর দেন - 37.4 বনাম 37.5 ডিগ্রি - কারণ প্রান্তে ছোট একটা ভুল রোগ নির্ণয়ই বদলে দেয়।
partition হলো সেই গ্রুপগুলো; boundary হলো সেই প্রান্ত যেখানে ভুলের গুরুত্ব সবচেয়ে বেশি।

## কোড উদাহরণ

একটি বাস্তবসম্মত নিয়মের পূর্ণ test design, একটি implementation এর বিরুদ্ধে চালানো হয়েছে:

> *মোবাইল রিচার্জের পরিমাণ 20 থেকে 1000 টাকার মধ্যে পূর্ণসংখ্যা হতে হবে। 500 বা তার বেশি হলে 2% বোনাস (পূর্ণ টাকায়
> নিচের দিকে round করা)।*

```python
def recharge(amount):
    if not isinstance(amount, int) or isinstance(amount, bool):
        return "error: whole taka only"
    if amount < 20 or amount > 1000:
        return "error: out of range"
    bonus = amount * 2 // 100 if amount >= 500 else 0
    return amount + bonus

# EP: below range | 20-499 (no bonus) | 500-1000 (bonus) | above range | not a whole number
# BVA (two-value) on every boundary: 19/20, 499/500, 1000/1001
tests = [
    ("EP below range",          5,      "error: out of range"),
    ("BVA just below min",     19,      "error: out of range"),
    ("BVA min",                20,      20),
    ("EP no-bonus partition", 250,      250),
    ("BVA last without bonus", 499,     499),
    ("BVA first with bonus",  500,      510),
    ("EP bonus partition",    750,      765),
    ("BVA max",              1000,      1020),
    ("BVA just above max",   1001,      "error: out of range"),
    ("EP not whole number",  50.5,      "error: whole taka only"),
    ("EP wrong type",        "100",     "error: whole taka only"),
]

for name, value, expected in tests:
    actual = recharge(value)
    status = "PASS" if actual == expected else "FAIL"
    print(f"{status}  {name:24s} input={value!r:7} expected={expected!r} actual={actual!r}")
```

## ধাপে ধাপে বিশ্লেষণ

1. নিয়মটি পড়ে প্রতিটি **partition** তালিকা করুন: 20 এর নিচে, 20-499, 500-1000, 1000 এর উপরে, এবং "পূর্ণসংখ্যা নয়"।
   বোনাস নিয়মটি 500 তে একটি বাড়তি অভ্যন্তরীণ boundary তৈরি করে - শুধু range দেখলে সহজেই চোখ এড়িয়ে যায়।
2. প্রতিটি boundary (20, 500, 1000) এর জন্য boundary র **উপরের** মান এবং ঠিক **বাইরের** সবচেয়ে কাছের মান নিন: 19/20,
   499/500, 1000/1001।
3. প্রতিটি partition এর মাঝ থেকে একটি প্রতিনিধি (250, 750) এবং type partition গুলোর প্রতিনিধি (50.5 ও "100" স্ট্রিং)
   যোগ করুন।
4. প্রতিটি expected result **requirement থেকে** হিসাব করুন: 500 পায় 2% বোনাস 10, তাই 510; 1000 পায় 20, তাই 1020।
5. প্রতিটি টেস্টের নাম দিন সে কোন কৌশল ও কোন partition ঢাকছে তা অনুযায়ী - reviewer রা তখন এক নজরে coverage বুঝতে পারেন।
6. হাজার হাজার এলোমেলো ইনপুট যা ঢাকত না, এগারোটি টেস্ট তা ঢেকে ফেলে। কোডে `amount >= 500` বদলে `amount > 500` করে আবার
   চালান: ঠিক "BVA first with bonus" টেস্টটিই ফেল করবে। এটাই BVA এর শক্তি।

## আরেকটি উদাহরণ

boundary শুধু কোনো সংখ্যার range এই থাকে না। এবার ইনপুট হলো **তারিখ**, তাই boundary র সবচেয়ে কাছের প্রতিবেশী এক দিন
দূরে, আর আমরা একটি কুপনের মেয়াদের দুই প্রান্তেই three-value analysis ব্যবহার করব।

```python
from datetime import date, timedelta

START = date(2026, 6, 1)
END = date(2026, 6, 10)

def coupon_status(order_day):
    """Requirement: the coupon works from 1 June to 10 June 2026, both days included."""
    if order_day < START:
        return "not started"
    if order_day >= END:
        return "expired"
    return "valid"

one_day = timedelta(days=1)
cases = [
    (START - one_day, "not started"),
    (START,           "valid"),
    (START + one_day, "valid"),
    (END - one_day,   "valid"),
    (END,             "valid"),
    (END + one_day,   "expired"),
]
for day, expected in cases:
    actual = coupon_status(day)
    mark = "PASS" if actual == expected else "FAIL"
    print(f"{mark}  {day.isoformat()}  expected={expected:11} actual={actual}")
```

এখানে নতুন যা আছে:

* তারিখের precision এক দিন, তাই পূর্ণসংখ্যার ক্ষেত্রে `1` যে ভূমিকা রেখেছিল এখানে `timedelta(days=1)` সেই ভূমিকা রাখে।
* case গুলো একটি একটি করে টাইপ না করে **boundary থেকে** (`START`, `END`) বানানো হয়েছে।
* পাঁচটি লাইনে `PASS`; শুধু একটি ফেল করে:
  `FAIL  2026-06-10  expected=valid       actual=expired`।
* defect টি হলো যেখানে requirement এর দরকার `>` সেখানে `>=`: গ্রাহক অফারের শেষ দিনটি হারান। মেয়াদের মাঝের কোনো তারিখ
  দিয়ে টেস্ট করলে এটি কখনোই ধরা পড়ত না।

## সাধারণ ভুলগুলো

* **invalid partition ভুলে যাওয়া।** বাস্তবের অর্ধেক defect আসে এমন ইনপুট থেকে যা ডেভেলপার ভাবেননি।
* **শুধু মাঝের মান টেস্ট করা।** প্রতিটি তুলনা অপারেটর ভুল থাকলেও 250 আর 750 পাস করে যায়।
* **লুকানো boundary বাদ পড়া।** অভ্যন্তরীণ নিয়ম (500 থেকে বোনাস, 80 পয়েন্ট থেকে ছাড়) valid range এর ভেতরেই boundary
  তৈরি করে।
* **ভুল precision।** দুই দশমিক ঘরের দামে 100.00 এর প্রতিবেশী 99.99, 99 নয়।
* **কোড থেকে expected result বের করা।** কোডই ভুল হতে পারে; সঠিক উত্তরের উৎস হলো requirement।
* **একই partition বারবার টেস্ট করা।** একই partition এ 30, 40 আর 50 টেস্ট করলে সময় বাড়ে, তথ্য বাড়ে না।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন। আগে কাগজে মানগুলো লিখুন।

1. **Quantity ফিল্ড।** একটি cart 1 থেকে 10 পর্যন্ত পূর্ণসংখ্যার quantity নেয়। partition এবং two-value boundary value
   গুলো তালিকা করুন। *প্রত্যাশিত:* 3টি partition (1 এর নিচে, 1-10, 10 এর উপরে) এবং মান `0, 1, 10, 11`।
2. **Username এর দৈর্ঘ্য।** একটি username এ 3 থেকে 15 অক্ষর লাগে। three-value BVA এর দৈর্ঘ্যগুলো তালিকা করুন।
   *প্রত্যাশিত:* `2, 3, 4, 14, 15, 16`।
3. **defect সরান।** কুপন কোডে `>=` ঠিক করে `>` করুন এবং চালান। তারপর `<` বদলে `<=` করুন, আর চালানোর আগে অনুমান করুন কোন
   case ফেল করবে। *প্রত্যাশিত:* প্রথমে ছয়টিই `PASS`, পরে শুধু `2026-06-01` ফেল করবে।

কোনো প্রান্ত অন্তর্ভুক্ত কিনা requirement এ বলা না থাকলে expected result লেখার আগে জিজ্ঞেস করুন।

## ছোট অ্যাসাইনমেন্ট

একটি বিশ্ববিদ্যালয়ের পোর্টাল course registration গ্রহণ করে যদি শিক্ষার্থী **অন্তত 30 credit** শেষ করে থাকেন, তার CGPA
**2.00 থেকে 4.00 এর মধ্যে (দুটোই সহ)** হয় (দুই দশমিক ঘর), এবং তিনি এই semester এ **12 থেকে 21 credit** নেন। তিনটি ইনপুটের
প্রতিটির partition ও boundary value লিখুন (মনে রাখবেন CGPA এর precision 0.01)। তারপর কোড উদাহরণের মতো Python এর tuple
এর একটি list হিসেবে test case লিখুন এবং সেগুলো চালানোর জন্য একটি `can_register(...)` ফাংশন বানান।

## সারসংক্ষেপ

* Equivalence partitioning: একইভাবে বিবেচিত প্রতিটি ইনপুট গ্রুপের একটি প্রতিনিধি - valid ও invalid দুটোই।
* Boundary value analysis: প্রতিটি প্রান্তের উপরে ও ঠিক বাইরে (two-value), অথবা ঠিক ভেতরেও (three-value) টেস্ট করুন।
* অভ্যন্তরীণ boundary এবং সংখ্যা নয় এমন partition (খালি, ভুল type, অতিরিক্ত লম্বা) খুঁজুন।
* expected result আসে requirement থেকে, কখনোই implementation থেকে নয়।
* ভেবেচিন্তে বাছা এক ডজন টেস্ট শত শত এলোমেলো টেস্টের চেয়ে ভালো।
