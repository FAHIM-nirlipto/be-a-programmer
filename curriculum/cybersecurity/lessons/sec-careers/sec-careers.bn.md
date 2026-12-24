---
title: "Security career: ভূমিকা, বৈধ lab, certification ও পড়ার পরিকল্পনা"
objectives:
  - "SOC analyst, application security engineer, penetration tester ও cloud security engineer প্রতিদিন কী করেন তা বর্ণনা করা।"
  - "নিজের virtual machine, local দুর্বল অ্যাপ ও capture-the-flag event দিয়ে বৈধভাবে দক্ষতা গড়া।"
  - "certification-কে ঐচ্ছিক সংকেত হিসেবে দেখা এবং লক্ষ্য ভূমিকার সাথে মিললে তবেই একটি বেছে নেওয়া।"
  - "সাপ্তাহিক সময়ের বাজেটকে একটি বাস্তবসম্মত পড়ার পরিকল্পনা ও portfolio-তে রূপ দেওয়া।"
quiz:
  - question: "একটি চাকরির বিজ্ঞাপনে লেখা \"SIEM alert monitor করা, phishing রিপোর্ট triage করা, নিশ্চিত incident escalate করা, shift-এ কাজ\"। এটি কোন ভূমিকা?"
    options: ["Penetration tester", "SOC analyst (tier 1)", "Cloud architect", "Compliance auditor"]
    explanation: "alert triage, phishing রিপোর্ট ও escalation হলো একজন security operations centre analyst-এর দিনের মূল কাজ।"
  - question: ওয়েব অ্যাপ্লিকেশনে আক্রমণ চর্চার কোন উপায়টি বৈধ?
    options:
      - "নিজের laptop-এ container-এ OWASP Juice Shop-এর মতো ইচ্ছাকৃতভাবে দুর্বল অ্যাপ চালানো"
      - "আপনি সেখানকার শিক্ষার্থী বলে কলেজের student portal test করা"
      - "ট্রাফিক কম থাকে বলে রাতে কোনো এলোমেলো দোকানের ওয়েবসাইট scan করা"
      - "বন্ধু chat-এ \"সমস্যা নেই\" বলার পর তাঁর কোম্পানির সাইট test করা"
    explanation: "চর্চা করুন শুধু সেই সিস্টেমে যা আপনার, অথবা যা test করার লিখিত অনুমতি মালিক দিয়েছেন। local দুর্বল অ্যাপটি আপনার। শিক্ষার্থী হওয়া, রাতের নিরিবিলি সময় বা বন্ধুর chat মেসেজ কোনো authorisation নয়।"
  - question: শুরুর দিকে certification নিয়ে ভাবার সবচেয়ে সৎ উপায় কোনটি?
    options:
      - "প্রতিটি security চাকরির জন্য এগুলো বাধ্যতামূলক"
      - "এগুলো ঐচ্ছিক সংকেত, কিছু পদে HR filter পার হতে সাহায্য করতে পারে; দক্ষতা, প্রজেক্ট ও পরিষ্কার write-up বেশি গুরুত্বপূর্ণ"
      - "যত বেশি থাকবে, আপনি তত senior"
      - "এগুলোর কোনো মূল্য নেই"
    explanation: "কিছু নিয়োগদাতা (এবং অনেক সরকারি ও ব্যাংকের পদ) নির্দিষ্ট certificate ধরে বাছাই করে, তাই ভেবেচিন্তে বেছে নেওয়া একটি certificate সাহায্য করতে পারে - কিন্তু কাজটি করতে পারা ও তা দেখাতে পারার বিকল্প হয় না।"
  - question: আপনার হাতে 320 ঘণ্টার পড়া আছে এবং সপ্তাহে 12 ঘণ্টা পড়তে পারেন। এটি কী প্রিন্ট করে?
    explanation: "320 / 12 = 26.67। শেষ করতে 27 সপ্তাহ লাগবে; floor division (//) বলে 26, যা শেষ অংশটিকে পরিকল্পনার বাইরে রেখে দিত।"
  - question: কয়েকটি চাকরির বিজ্ঞাপনের দক্ষতা গোনা হলো। এটি কী প্রিন্ট করে?
    explanation: "most_common(2) সবচেয়ে ঘন ঘন আসা দুটি আইটেম সংখ্যাসহ ফেরত দেয়। যে দক্ষতাগুলো বারবার আসে সেগুলোই আগে শেখার।"
  - question: চলমান একটি CTF-এর একটি challenge আপনি সমাধান করলেন, আর নিয়ম বলছে শেষ হওয়ার আগে কোনো write-up নয়। portfolio-র জন্য কী করবেন?
    options:
      - "এখনই প্রকাশ করা, কারণ আগের write-up বেশি পাঠক পায়"
      - "নিজের কাছে নোট রাখা এবং event শেষ হওয়ার পর প্রকাশ করা"
      - "অন্য নামে প্রকাশ করা"
      - "শুধু অন্য টিমগুলোকে পাঠানো"
    explanation: "rules of engagement মেনে চলা কাজেরই অংশ। নিয়ম ভাঙা write-up নিয়োগদাতাকে আপনার সম্পর্কে ভুল বার্তা দেয়।"
  - question: আপনি একজন ডেভেলপার, কোড পড়তে ভালোবাসেন এবং security-তে যেতে চান। কোন প্রথম লক্ষ্য ভূমিকাটি আপনার বর্তমান কাজের ওপর সবচেয়ে সরাসরি দাঁড়ায়?
    options:
      - "Application security engineer"
      - "Data centre electrician"
      - "Digital marketing specialist"
      - "কোনোটিই না - ডেভেলপারদের শূন্য থেকে আবার শুরু করতে হয়"
    explanation: "AppSec-এর কাজ হলো কোড ও ডিজাইন review করা এবং ডেভেলপারদের তা ঠিক করতে সাহায্য করা, তাই প্রোগ্রামিংয়ের অভিজ্ঞতা প্রথম দিন থেকেই কাজে লাগে।"
exercise:
  prompt: >
    Cyber Security track প্রায় 320 ঘণ্টার। সপ্তাহে 12 ঘণ্টা আর 6 ঘণ্টা করে পড়লে কয়টি পূর্ণ সপ্তাহ লাগবে তা প্রোগ্রামটির প্রিন্ট
    করার কথা - আংশিক ব্যবহৃত সপ্তাহও একটি সপ্তাহ। হিসাবটি ঠিক করুন।
  hint: "floor division নিচের দিকে round করে। math.ceil(TOTAL_HOURS / per_week) ব্যবহার করুন, অথবা পূর্ণসংখ্যার কৌশল -(-a // b)।"
---

## কেন এটা গুরুত্বপূর্ণ

"Cyber security" কোনো একটি চাকরি নয়। এটি চাকরির একটি পরিবার, যেখানে আলাদা আলাদা দক্ষতা, আলাদা স্বভাব আর আলাদা দৈনন্দিন রুটিন লাগে। যাঁরা
একবারে "পুরো hacking" শিখতে চান তাঁরা সাধারণত ক্লান্ত হয়ে ছেড়ে দেন, আর যাঁরা একটি লক্ষ্য ভূমিকা বেছে নিয়ে বৈধ lab-এ মানানসই দক্ষতা গড়েন
এবং portfolio-তে তা দেখান, তাঁরা চাকরি পান। বাংলাদেশের ব্যাংক, টেলিকম, mobile financial service, software রপ্তানিকারক ও সরকারি প্রতিষ্ঠান,
আর বিদেশের remote নিয়োগদাতা - সবাই security-র লোক নেয়, কিন্তু নেয় নির্দিষ্ট ভূমিকার জন্য। এই লেসন প্রধান ভূমিকাগুলোর মানচিত্র দেয় এবং
আপনাকে পরিকল্পনা করতে সাহায্য করে।

## সহজ ব্যাখ্যা

চারটি প্রচলিত entry ও mid-level ভূমিকা:

| ভূমিকা | দিনটি কেমন | মূল দক্ষতা |
|---|---|---|
| **SOC analyst** | SIEM-এ alert দেখা, phishing রিপোর্ট triage করা, "আসল না false positive" ঠিক করা, incident escalate করা, প্রায়ই shift-এ | লগ, networking, Windows/Linux-এর ভিত্তি, ঠান্ডা মাথায় গোছানো চিন্তা, পরিষ্কার নোট |
| **Application security (AppSec) engineer** | কোড ও ডিজাইন review, code scanner চালানো, নতুন feature-এর threat model, ডেভেলপারদের শেখানো, ফিক্স করা বা পথ দেখানো | প্রোগ্রামিং, web security, OWASP ঝুঁকি, threat modelling, কূটনীতি |
| **Penetration tester** | অ্যাপ, network বা cloud-এর অনুমোদিত, scope-বাঁধা test; তারপর finding, ঝুঁকি ও ফিক্সসহ রিপোর্ট | networking, web, Linux, scripting, methodology, রিপোর্ট লেখা |
| **Cloud security engineer** | IAM permission ও configuration review, pipeline সুরক্ষিত করা, guardrail বসানো, cloud alert-এ সাড়া | একটি cloud platform গভীরভাবে, IAM, infrastructure as code, automation |

অন্য পথের মধ্যে আছে incident response ও digital forensics, threat intelligence, governance/risk/compliance (GRC) এবং security engineering
(ভেতরের টুল বানানো)। যে ডেভেলপার নিরাপদ কোড লেখেন তিনিও security-র কাজই করছেন - আর AppSec-এ যাওয়ার সবচেয়ে স্বাভাবিক পথ তাঁরই।

**বৈধ চর্চার lab।** যা কিছু চর্চা করবেন তা হতে হবে আপনার নিজের সিস্টেমে, অথবা যা test করার লিখিত অনুমতি আপনার আছে তাতে। অনুমতিহীন access
বাংলাদেশে (বলবৎ cyber আইন Cyber Security Act 2026 অনুযায়ী - সর্বশেষ পাঠটি দেখে নিন) এবং বেশিরভাগ দেশে অপরাধ। ভালো, বৈধ উপায়গুলো:

* host-only network-এ **নিজের virtual machine** (VirtualBox, VMware, Hyper-V, WSL), যাতে lab-এর ট্রাফিক অন্য কারও কাছে পৌঁছাতে না পারে।
* **নিজের মেশিনে চালানো ইচ্ছাকৃতভাবে দুর্বল অ্যাপ**, যেমন container-এ OWASP Juice Shop বা DVWA।
* **Capture-the-flag (CTF) event** ও training platform, যারা নিজেদের target দেয় এবং নিয়মে বলে দেয় কীসে আক্রমণ করা যাবে - সেই নিয়ম পড়ুন
  এবং তার ভেতরে থাকুন।
* **Bug bounty programme**, পরে, এবং শুধু প্রতিটি programme-এর প্রকাশিত scope-এর ভেতরে।

```text
   +------------------- আপনার laptop --------------------+
   |   host-only network (internet-এ যাওয়ার রাস্তা নেই)   |
   |   +-------------+            +------------------+   |
   |   | attacker VM | ---------> | vulnerable VM    |   |
   |   | (tools)     |            | (Juice Shop/DVWA)|   |
   |   +-------------+            +------------------+   |
   +------------------------------------------------------+
```

**Certification** ঐচ্ছিক সংকেত, প্রবেশপত্র নয়। কিছু নিয়োগদাতা ও HR filter এগুলো খোঁজে: entry-level সাধারণ (যেমন CompTIA Security+ বা ISC2-এর
Certified in Cybersecurity), হাতে-কলমে offensive (যেমন OffSec-এর OSCP) এবং cloud provider-দের security certificate। যে ভূমিকায় আবেদন করছেন তার
সাথে মিললে তবেই একটি বেছে নিন, অফিসিয়াল সাইটে বর্তমান syllabus ও দাম দেখে নিন, আর multiple-choice পরীক্ষার পড়াকে কখনো কিছু বানানোর জায়গা
দখল করতে দেবেন না।

**portfolio** যেকোনো certificate-এর চেয়ে ভালোভাবে দক্ষতা প্রমাণ করে: আপনার লেখা একটি টুল-সহ public repository (যেমন এই track-এর log
analyser), সমাধান করা CTF challenge-এর write-up (নিয়মে চাইলে event শেষ হওয়ার পর), আর আপনার বানানো কোনো অ্যাপের আগে/পরে security review।

## বাস্তব জীবনের উপমা

security career ডাক্তারি পেশার মতো। একজন general practitioner, একজন জরুরি বিভাগের ডাক্তার, একজন সার্জন ও একজন জনস্বাস্থ্য কর্মকর্তা সবাই
"ডাক্তারি করেন", কিন্তু তাঁদের দিন খুব আলাদা। শিক্ষার্থীরা চর্চা করেন মডেলে আর তত্ত্বাবধানে থাকা রোগীতে, রাস্তার অচেনা মানুষের ওপর কখনো নয় -
আপনার lab হলো সেই মডেল। certificate হলো বাড়তি ছোট কোর্সের মতো: CV-তে কাজে লাগে, কিন্তু কোনো হাসপাতাল শুধু certificate দেখে সার্জন নেয় না;
তারা কাজ দেখতে চায়।

## কোড উদাহরণ

এই track-এর একটি study planner। সাপ্তাহিক সময়ের একটি নির্দিষ্ট বাজেটে প্রতিটি stage কোন সপ্তাহে শেষ হবে তা এটি দেখায়:

```python
import math

STAGES = [
    ("Security Foundations", 60),
    ("Cryptography and Identity", 60),
    ("Web Application Security", 80),
    ("Defence, Detection and Response", 70),
    ("Professional Security Practice", 50),
]

def plan(hours_per_week):
    total = 0
    week = 0
    for name, hours in STAGES:
        total += hours
        week = math.ceil(total / hours_per_week)
        print(f"  week {week:>3}: finish {name}")
    return week

for weekly in (10, 6):
    print(f"{weekly} hours per week:")
    print(f"  done in {plan(weekly)} weeks")
```

## ধাপে ধাপে বিশ্লেষণ

1. `STAGES`-এ এই track-এর পাঁচটি stage সৎ ঘণ্টা-অনুমানসহ আছে, যাদের যোগফল track-এর 320 ঘণ্টা।
2. `plan` ঘণ্টার একটি চলতি `total` রাখে। প্রতিটি stage-এর পর হিসাব করে কোন সপ্তাহে সেই মোট পূরণ হয়।
3. `math.ceil` ওপরের দিকে round করে: কোনো stage একটি সপ্তাহের 2 ঘণ্টায় গিয়ে শেষ হলেও সেই সপ্তাহটি লাগে। নিচের দিকে round করলে পরিকল্পনা আসলের
   চেয়ে ছোট দেখাত - পরিকল্পনা ভেস্তে যাওয়ার একটি সাধারণ কারণ।
4. সপ্তাহে 10 ঘণ্টায় track-টি লাগে 32 সপ্তাহ; 6 ঘণ্টায় 54 সপ্তাহ - প্রায় এক বছর। দুটোই ঠিক আছে। তৃতীয় সপ্তাহে ছেড়ে দেওয়া উচ্চাভিলাষী
   পরিকল্পনার চেয়ে যে পরিকল্পনা আপনি ধরে রাখেন সেটিই ভালো।
5. এটিকে বাড়ান: সাপ্তাহিক একটি "portfolio-র ঘণ্টা", প্রতিটি stage-এর পর একটি review-র সপ্তাহ, আর শেষে ইন্টারভিউ প্রস্তুতির দুই সপ্তাহের একটি
   sprint যোগ করুন।

## আরেকটি উদাহরণ

planner-টি উত্তর দেয় "কত দিন লাগবে?"। এটি উত্তর দেয় "আগে কী শিখব?"। আপনার লক্ষ্য ভূমিকার কয়েকটি চাকরির বিজ্ঞাপনে চাওয়া দক্ষতাগুলো নিন,
গুনুন, আর যা আপনি ইতিমধ্যে দেখাতে পারেন তা বাদ দিন। এখানকার বিজ্ঞাপনগুলো বানানো।

```python
from collections import Counter

ADVERTS = [
    {"linux", "networking", "logs", "siem"},
    {"logs", "siem", "english report writing", "windows"},
    {"networking", "logs", "linux", "english report writing"},
]
I_CAN_SHOW = {"networking", "python"}

demand = Counter(skill for advert in ADVERTS for skill in advert)
gaps = [(skill, count) for skill, count in demand.items() if skill not in I_CAN_SHOW]
gaps.sort(key=lambda item: (-item[1], item[0]))

for skill, count in gaps:
    note = "learn first" if count >= 2 else "later"
    print(f"{skill:<23} {count} of {len(ADVERTS)}  {note}")

print("not asked for here:", sorted(I_CAN_SHOW - set(demand)))
```

এখানে নতুন যা আছে:

* প্রতিটি বিজ্ঞাপন একটি **set**, তাই একটি বিজ্ঞাপন কোনো দক্ষতা বারবার লিখলেও সেটি একবারই গোনা হয়।
* sort key `(-count, skill)` সবচেয়ে চাওয়া দক্ষতাটি আগে রাখে, আর সমান হলে বর্ণক্রমে মীমাংসা করে।
* `logs` আসে সবার আগে, `3 of 3` নিয়ে। `english report writing`, `linux` ও `siem` আসে `2 of 3` নিয়ে, এগুলোও `learn first` চিহ্নিত, আর
  `windows` অপেক্ষা করতে পারে।
* শেষ লাইনটি `not asked for here: ['python']`। এতে পাইথন অকেজো হয়ে যায় না, তবে এই ইন্টারভিউটি সেটি দিয়ে পাওয়া যাবে না।
* "দেখাতে পারি" হলো সৎ মাপকাঠি: শুধু পড়েছেন এমন কিছু এখনো এমন দক্ষতা নয় যা portfolio প্রমাণ করে।

## সাধারণ ভুলগুলো

* **ভিত্তি না শিখে টুল জমানো।** পঞ্চাশটি টুলের নাম জানার চেয়ে networking, Linux, HTTP আর একটি প্রোগ্রামিং language ভালো করে বোঝা বেশি মূল্যবান।
* **অনুমতি ছাড়া আসল সিস্টেমে চর্চা।** এটি শুরুর আগেই career শেষ করে দিতে পারে - আর এটি বেআইনি।
* **Certificate জমানো।** পাঁচটি entry-level certificate আর কোনো প্রজেক্ট নেই - এমন CV একটি certificate ও শক্ত portfolio-র চেয়ে দুর্বল।
* **লেখাকে অবহেলা।** প্রতিটি security ভূমিকাতেই লিখতে হয়: ticket, incident-এর নোট, রিপোর্ট। পরিষ্কার ইংরেজি একটি মূল দক্ষতা।
* **নিজের developer পটভূমি আড়াল করা।** কোড পড়তে ও লিখতে পারা AppSec ও cloud security-তে বড় সুবিধা।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। যাচাই করার আগে উত্তরগুলো লিখে ফেলুন।

1. **কত সপ্তাহ?** একটি পরিকল্পনায় 150 ঘণ্টা, আর আপনি সপ্তাহে 8 ঘণ্টা পড়তে পারেন। পূর্ণ সপ্তাহের সংখ্যা প্রিন্ট করুন। *প্রত্যাশিত:* `19`।
2. **ভূমিকাটির নাম বলুন।** "security বাগের জন্য pull request review করা, নতুন feature-এর threat model করা এবং ডেভেলপারদের coach করা।"
   *প্রত্যাশিত:* application security (AppSec) engineer।
3. **বৈধ না অবৈধ?** নিজের laptop-এ container-এ Juice Shop; লিখিত অনুমতি ছাড়া নিয়োগদাতার সার্ভারে port scan; দুর্বল দেখায় এমন কোনো এলোমেলো
   ওয়েবসাইট test করা। *প্রত্যাশিত:* বৈধ, অবৈধ, অবৈধ।

প্রতি মাসে পরিকল্পনাটি আবার দেখুন, আর আপনার আসল সময় বদলালে তারিখগুলোও বদলান।

## ছোট অ্যাসাইনমেন্ট

একটি লক্ষ্য ভূমিকা বেছে নিন। লিখে ফেলুন: এর তিনটি চাকরির বিজ্ঞাপন (local বা remote) ও সেগুলোর সাধারণ দক্ষতা, সেই দক্ষতা আর আপনার দক্ষতার
ফাঁক, নিজের মেশিনে যে lab বানাবেন, আর একটি portfolio প্রজেক্ট। তারপর আপনার আসল সাপ্তাহিক ঘণ্টা দিয়ে ওপরের planner (অথবা চ্যালেঞ্জ) ব্যবহার
করে তারিখ ঠিক করুন, আর পরিকল্পনাটি এমন জায়গায় রাখুন যেখানে প্রতি সপ্তাহে চোখে পড়বে।

## সারসংক্ষেপ

* security-তে অনেক ভূমিকা; SOC analyst, AppSec engineer, penetration tester ও cloud security engineer হলো ভিন্ন ভিন্ন দৈনন্দিন কাজের প্রচলিত
  শুরুর জায়গা।
* চর্চা করুন শুধু নিজের সিস্টেম, local দুর্বল অ্যাপ, CTF আর scope-ভুক্ত bug bounty-তে।
* certification ঐচ্ছিক সংকেত - লক্ষ্য ভূমিকার সাথে মেলে এমন একটি বাছুন; প্রজেক্ট ও write-up বেশি গুরুত্বপূর্ণ।
* বাস্তবসম্মত, ওপরের দিকে round করা সাপ্তাহিক পরিকল্পনা আর একটি public portfolio পড়ার সময়কে চাকরিতে রূপ দেয়।
