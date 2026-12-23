---
title: "Test Design Technique চিট শিট"
summary: "Equivalence partitioning, boundary value, decision table, state transition, pairwise ও error guessing - প্রতিটির একটি করে সমাধান করা উদাহরণসহ।"
---

# Test Design Technique চিট শিট

সব ইনপুট টেস্ট করা আপনার পক্ষে সম্ভব নয়। এই technique-গুলো এমন অল্প কিছু টেস্ট বেছে দেয় যেগুলোতে defect ধরা পড়ার
সম্ভাবনা বেশি - এবং প্রতিটির পক্ষে দাঁড় করানোর মতো যুক্তিও দেয়। প্রত্যাশিত ফলাফল সবসময় **requirement** থেকে নিন, কোডের
বর্তমান আচরণ থেকে কখনো নয়।

## দ্রুত বাছাই

| পরিস্থিতি | Technique |
|---|---|
| range বা শ্রেণির মানবিশিষ্ট একটি field | Equivalence partitioning + boundary value |
| কয়েকটি শর্ত মিলে একটি ফলাফল ঠিক হয় | Decision table |
| আচরণ বর্তমান status-এর উপর নির্ভর করে | State transition testing |
| অনেকগুলো স্বাধীন option/configuration | Pairwise (all-pairs) |
| যেকোনো ফিচার, পদ্ধতিগত technique-গুলোর পরে | Error guessing / exploratory testing |

## 1. Equivalence partitioning (EP)

ইনপুটগুলোকে এমন দলে ভাগ করুন যেগুলোর প্রতি সিস্টেমের একই আচরণ করা উচিত; প্রতিটি দল থেকে একজন করে প্রতিনিধি টেস্ট করুন,
**invalid দলগুলোসহ**।

**উদাহরণ** - "Loan-এর মেয়াদ 6 থেকে 60 মাস হতে হবে (পূর্ণসংখ্যা)।"

| Partition | প্রতিনিধি | প্রত্যাশিত |
|---|---|---|
| range-এর নিচে (<= 5) | 3 | প্রত্যাখ্যাত |
| valid (6-60) | 24 | গৃহীত |
| range-এর উপরে (>= 61) | 90 | প্রত্যাখ্যাত |
| সংখ্যা নয় | "abc" | প্রত্যাখ্যাত |
| দশমিক | 12.5 | প্রত্যাখ্যাত |
| খালি | "" | প্রত্যাখ্যাত ("required") |

সহজে চোখে না পড়া partition-গুলো মনে রাখুন: খালি, শুধু whitespace, ভুল type, অতিরিক্ত লম্বা, বিশেষ অক্ষর, অন্য ভাষা (বাংলা
লেখা), negative zero, খুব বড় সংখ্যা।

## 2. Boundary value analysis (BVA)

defect জমে থাকে সীমানায় (`>` বনাম `>=`)। প্রতিটি সীমানার ঠিক উপরে এবং ঠিক বাইরে টেস্ট করুন।

* **Two-value BVA**: `min-1, min, max, max+1`
* **Three-value BVA**: `min-1, min, min+1, max-1, max, max+1`
* "1" মানে অর্থবহ সবচেয়ে ছোট ধাপ: পূর্ণসংখ্যার জন্য 1, টাকার জন্য 0.01, তারিখের জন্য 1 দিন, দৈর্ঘ্যের জন্য 1টি অক্ষর।

**উদাহরণ** - loan মেয়াদ 6-60: two-value -> 5, 6, 60, 61; three-value-তে যোগ হয় 7 আর 59।

**ভেতরের সীমানা**-গুলোর দিকে নজর রাখুন: "36 মাস পর্যন্ত সুদ 9% এবং তার উপরে 11%" থেকে 36/37 যোগ হয়।

```python
from decimal import Decimal

def bva(lo, hi, step):
    lo, hi, step = Decimal(lo), Decimal(hi), Decimal(step)
    return sorted({lo - step, lo, lo + step, hi - step, hi, hi + step})

print([str(v) for v in bva("6", "60", "1")])          # ['5', '6', '7', '59', '60', '61']
print([str(v) for v in bva("2.00", "4.00", "0.01")])  # CGPA: ['1.99', '2.00', '2.01', '3.99', '4.00', '4.01']
```

## 3. Decision table

শর্তগুলো (row), প্রাসঙ্গিক প্রতিটি combination (column) এবং প্রত্যাশিত action লিখুন। business rule-এর জন্য দারুণ; বাদ পড়া
ও পরস্পরবিরোধী rule সামনে আনে।

**উদাহরণ** - "Member-রা ফ্রি ডেলিভারি পান। Non-member-রা 1000 টাকা বা তার বেশি অর্ডারে ফ্রি ডেলিভারি পান। Coupon FREESHIP
যে কাউকে ফ্রি ডেলিভারি দেয়, তবে ভারী পণ্যে (20 kg-এর বেশি) নয়।"

| | R1 | R2 | R3 | R4 | R5 | R6 |
|---|---|---|---|---|---|---|
| Member? | Y | N | N | N | - | N |
| অর্ডার >= 1000? | - | Y | N | N | - | N |
| Coupon FREESHIP? | - | - | N | Y | Y | Y |
| ভারী (> 20 kg)? | N | N | - | N | Y | N |
| **ফ্রি ডেলিভারি** | Y | Y | N | Y | **?** | Y |

`-` মানে "যা-ই হোক, তাতে কিছু যায় আসে না"। R5 column এমন একটি ফাঁক দেখায় যার উত্তর requirement দেয় না: ভারী পণ্যসহ কোনো
member কি ফ্রি ডেলিভারি পাবেন? কোড লেখার আগে এই প্রশ্নটি তোলাই technique-টির আসল মূল্য। প্রতিটি column অন্তত একটি টেস্ট
হয়ে যায়।

## 4. State transition testing

state, event ও transition-এর মডেল বানান; প্রতিটি valid transition এবং গুরুত্বপূর্ণ invalid-গুলো টেস্ট করুন।

**উদাহরণ** - একটি অনলাইন অর্ডার:

```text
            pay              ship              deliver
   NEW ------------> PAID ----------> SHIPPED ----------> DELIVERED
    |                 |
    | cancel          | cancel (refund)
    v                 v
 CANCELLED <----------+
```

| টেস্ট | কোথা থেকে | Event | প্রত্যাশিত |
|---|---|---|---|
| T1 | NEW | pay | PAID |
| T2 | PAID | ship | SHIPPED |
| T3 | SHIPPED | deliver | DELIVERED |
| T4 | NEW | cancel | CANCELLED |
| T5 | PAID | cancel | CANCELLED + refund |
| T6 (invalid) | SHIPPED | cancel | প্রত্যাখ্যাত, state অপরিবর্তিত |
| T7 (invalid) | CANCELLED | pay | প্রত্যাখ্যাত |
| T8 (invalid) | NEW | ship | প্রত্যাখ্যাত |

Coverage-এর স্তর: প্রতিটি state-এ যাওয়া; প্রতিটি valid transition (0-switch); ঝুঁকিপূর্ণ flow-এর জন্য পরপর দুটি
transition-এর ধারা (1-switch)। চিরচেনা আরেকটি উদাহরণ: "3 বার লগইন ব্যর্থ হলে অ্যাকাউন্ট lock" (2 বার ব্যর্থ, 3 বার ব্যর্থ,
সফল লগইনে counter reset হওয়া টেস্ট করুন)।

## 5. Pairwise (all-pairs) testing

অনেক parameter-এর প্রতিটির কয়েকটি করে মান থাকলে সব combination টেস্ট করতে গেলে সংখ্যা বিস্ফোরিত হয় (3 ব্রাউজার x 3 OS x
2 ভাষা x 2 user role = 36)। বেশিরভাগ defect ঘটে একটি মান অথবা **দুটি** parameter-এর পারস্পরিক ক্রিয়ায়, তাই pairwise testing
অনেক কম টেস্টে মানগুলোর প্রতিটি জোড়া অন্তত একবার cover করে।

| # | ব্রাউজার | OS | ভাষা | Role |
|---|---|---|---|---|
| 1 | Chrome | Windows | English | Admin |
| 2 | Chrome | macOS | Bangla | User |
| 3 | Chrome | Android | English | User |
| 4 | Firefox | Windows | Bangla | User |
| 5 | Firefox | macOS | English | Admin |
| 6 | Firefox | Android | Bangla | Admin |
| 7 | Safari | Windows | English | User |
| 8 | Safari | macOS | Bangla | Admin |
| 9 | Safari | Android | Bangla | User |

36টির বদলে নয়টি row, আর প্রতিটি জোড়া (যেমন Firefox + Bangla, Android + Admin) অন্তত একবার আছে। টেবিলটি বানাতে একটি টুল
(PICT, allpairspy) ব্যবহার করুন, তারপর নির্দিষ্ট উচ্চ-ঝুঁকির combination হাতে যোগ করুন।

## 6. Error guessing ও checklist

অভিজ্ঞতা কাজে লাগিয়ে সেসব সম্ভাব্য ভুলকে লক্ষ্য করুন যা আনুষ্ঠানিক technique-গুলো মিস করতে পারে:

* খালি, null, শুধু whitespace এবং খুব লম্বা ইনপুট; শুরুতে/শেষে space
* বিশেষ অক্ষর: `' " < > & %`, emoji, বাংলা লেখা, ডান-থেকে-বাঁয়ের লেখা
* শূন্য, ঋণাত্মক, সর্বোচ্চ পূর্ণসংখ্যা, অনেক দশমিক স্থানসহ সংখ্যা
* তারিখ: 29 ফেব্রুয়ারি, মাসের শেষ, time zone, daylight saving, বছরের সীমানা
* submit-এ double-click, পেমেন্টের পর back বাটন, আপলোডের সময় refresh
* দুজন ইউজার একই রেকর্ড এডিট করছেন; ফর্মের মাঝখানে session-এর মেয়াদ শেষ
* ধীর বা বিচ্ছিন্ন নেটওয়ার্ক; সার্ভার error (500, timeout)
* permission: URL-এ অন্য ইউজারের id

## 7. টেস্ট কেস লেখা

| Field | উদাহরণ |
|---|---|
| ID / title | TC-LOAN-04 - 61 মাস মেয়াদ প্রত্যাখ্যাত হয় |
| Technique | BVA (উপরের সীমানা + 1) |
| Requirement | REQ-12 Loan মেয়াদ 6-60 মাস |
| Precondition | customer হিসেবে লগইন করা, loan ফর্মে আছেন |
| Step | 1. amount 50000 দিন 2. term 61 দিন 3. Calculate চাপুন |
| প্রত্যাশিত ফলাফল | "Term must be between 6 and 60 months" মেসেজ; কোনো offer দেখায় না |
| Priority | High |

## ডিজাইন শেষ করার আগে checklist

- [ ] প্রতিটি requirement-এর সাথে অন্তত একটি টেস্ট যুক্ত (traceability)
- [ ] প্রতিটি ইনপুটের valid **এবং** invalid partition আছে
- [ ] প্রতিটি সীমানা - ভেতরের সীমানাসহ - ঠিক উপরে ও ঠিক বাইরে টেস্ট করা হয়েছে
- [ ] সম্মিলিত শর্তের business rule-গুলোর decision table আছে
- [ ] status-নির্ভর ফিচারগুলোর valid ও invalid transition টেস্ট আছে
- [ ] প্রত্যাশিত ফলাফল requirement থেকে নেওয়া, আর অস্পষ্টতাগুলো প্রশ্ন আকারে তোলা হয়েছে
- [ ] সবচেয়ে ঝুঁকিপূর্ণ টেস্টগুলো automation-এর জন্য চিহ্নিত
