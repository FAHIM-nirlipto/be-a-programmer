---
title: "SDLC এবং STLC: ডেলিভারিতে টেস্টিং কোথায় বসে"
objectives:
  - software development life cycle এর ধাপগুলো বর্ণনা করা এবং Waterfall, V-model ও Agile/Scrum এর তুলনা করা।
  - software testing life cycle ধরে এগোনো - analysis, planning, design, environment, execution, closure।
  - entry ও exit criteria লেখা এবং সেগুলো দিয়ে release এর সিদ্ধান্ত নেওয়া।
  - "\"shift-left\" testing এবং Agile টিমে টেস্টারের ভূমিকা ব্যাখ্যা করা।"
quiz:
  - question: V-model এ requirements analysis ধাপ থেকে কোন test level এর পরিকল্পনা করা হয়?
    options: ["Unit testing", "Integration testing", "Acceptance testing", "Smoke testing"]
    explanation: V এর বাম পাশের প্রতিটি development ধাপের সাথে ডান পাশের একটি test level জোড়া থাকে; requirements এর জোড়া হলো acceptance testing।
  - question: system test execution এর জন্য কোনটি যুক্তিসঙ্গত ENTRY criterion?
    options:
      - "সব defect বন্ধ হয়েছে"
      - "build টি test environment এ deploy হয়েছে, smoke test পাস করেছে এবং test data প্রস্তুত"
      - "product owner release অনুমোদন করেছেন"
      - "100% test case পাস করেছে"
    explanation: Entry criteria বলে কখন শুরু করা অর্থপূর্ণ। Exit criteria (যেমন pass rate ও কোনো খোলা critical বাগ না থাকা) বলে কখন থামা যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: 171 / 180 = 0.95, যা দশমিক ছাড়া percentage হিসেবে ফরম্যাট করা হয়েছে।
  - question: "\"shift-left\" বলতে কী বোঝায়?"
    options:
      - "টেস্টারদের অন্য টিমে সরানো"
      - "টেস্টিংয়ের কাজ আগে শুরু করা - requirement পর্যালোচনা, API টেস্ট এবং কোড লেখার সাথে সাথে যাচাই automate করা"
      - "শুধু release এর পরে টেস্ট করা"
      - "ডান থেকে বামে টেস্ট লেখা"
    explanation: সময়রেখায় আগে (বাম দিকে) সমস্যা খুঁজে পেলে সেটি ঠিক করা অনেক সস্তা হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: কিছুই ফেল করেনি, কিন্তু সব টেস্ট পাসও করেনি। "কোনো failure নেই" আর "কাজ শেষ" এক কথা নয়।
  - question: এইমাত্র একটি নতুন build deploy হলো। প্রথমে smoke test চালানোর উদ্দেশ্য কী?
    options:
      - "প্রমাণ করা যে পুরনো প্রতিটি ফিচার এখনও কাজ করে"
      - "দ্রুত যাচাই করা যে build টি বিস্তারিত টেস্ট করার মতো স্থিতিশীল কিনা"
      - "ভারী load এ সিস্টেম কেমন আচরণ করে তা মাপা"
      - "product owner এর অনুমোদন নেওয়া"
    explanation: smoke test হলো মৌলিক বিষয়গুলোর ছোট, দ্রুত যাচাই। পরিবর্তনের পর আগের ফিচার ঠিক আছে কিনা দেখা হলো regression testing।
exercise:
  prompt: >
    এই exit criteria দিয়ে `release_decision(stats)` সম্পূর্ণ করুন: pass rate (passed / executed) অন্তত 95%, কোনো খোলা
    critical defect নেই, এবং পরিকল্পিত সব high-priority test execute হয়েছে। রিটার্ন করুন "READY", অথবা "NOT READY: "
    এর পরে ব্যর্থ criteria গুলো "; " দিয়ে জোড়া।
  hint: "বার্তাগুলো একটি list এ জমা করুন; pass rate হলো stats['passed'] / stats['executed'] * 100, :.1f দিয়ে ফরম্যাট করা।"
---

## কেন এটা গুরুত্বপূর্ণ

টেস্টিং এমন কোনো ধাপ নয় যা "সময় থাকলে শেষে" হয়। টেস্টিং কোথায় আর কখন হচ্ছে তার উপরই নির্ভর করে বাগের খরচ কত হবে,
release কতটা অনুমানযোগ্য হবে, আর টিম প্রোডাক্টে কতটা আস্থা রাখবে। যে QA ইঞ্জিনিয়ার পুরো delivery life cycle বোঝেন,
তিনি planning meeting এ যোগ দিতে পারেন, অস্পষ্ট requirement নিয়ে প্রশ্ন তুলতে পারেন, আর প্রমাণ দিয়ে release এর
সিদ্ধান্তের পক্ষে-বিপক্ষে যুক্তি দিতে পারেন। ইন্টারভিউতে প্রায়ই জিজ্ঞেস করা হয় "STLC কী?" বা "Scrum এ টেস্টার হিসেবে
আপনি কীভাবে কাজ করেন?" - দেখার জন্য আপনি টেস্টিংকে ডেলিভারির অংশ হিসেবে বোঝেন কিনা, নাকি ডেভেলপার শেষ করার পর
এদিক-ওদিক ক্লিক করা হিসেবে।

## সহজ ব্যাখ্যা

**SDLC** (software development life cycle) বলে একটি সফটওয়্যার কীভাবে ধারণা থেকে production এ পৌঁছায়:
requirements -> design -> implementation -> testing -> deployment -> maintenance।

প্রচলিত মডেলগুলো:

* **Waterfall** - ধাপগুলো একটির পর একটি হয়। পরিকল্পনা সহজ, কিন্তু টেস্টিং আসে দেরিতে, তাই requirement এর defect ধরা পড়ে
  যখন সেটি ঠিক করা সবচেয়ে ব্যয়বহুল।
* **V-model** - Waterfall, তবে প্রতিটি development ধাপের জন্য একটি test level পরিকল্পনা করা থাকে:

```text
  Requirements --------------------------------> Acceptance testing
     System design --------------------------> System testing
        Architecture / module design -------> Integration testing
           Coding / units --------------> Unit testing
                         \______  ______/
                                \/  (build)
```

* **Agile (Scrum)** - ছোট sprint এ (1-4 সপ্তাহ) ছোট ছোট increment। টেস্টার টিমেরই অংশ: তারা user story পরিমার্জন করেন,
  product owner এর সাথে acceptance criteria ঠিক করেন, sprint এর ভেতরেই story টেস্ট করেন, regression যাচাই automate
  করেন, আর "Definition of Done" নির্ধারণে সাহায্য করেন।

**STLC** (software testing life cycle) হলো সেই প্রবাহের ভেতরে টেস্টিংয়ের কাজগুলো:

1. **Requirement analysis** - requirement পড়ুন ও প্রশ্ন করুন; কী কী টেস্ট করা যায় চিহ্নিত করুন; ঝুঁকি তালিকা করুন।
2. **Test planning** - scope, পদ্ধতি, tool, environment, ভূমিকা, সময়সূচি, entry ও exit criteria।
3. **Test design** - test scenario ও case (EP, BVA, decision table... ব্যবহার করে), test data, requirement পর্যন্ত
   traceability।
4. **Environment setup** - test server, ডেটাবেস, account, ডেটা; smoke test প্রমাণ করে environment কাজ করছে।
5. **Test execution** - টেস্ট চালান, ফল লিখুন, defect রিপোর্ট করুন, fix retest করুন, regression চালান।
6. **Test closure** - সারাংশ রিপোর্ট, metrics, শেখা বিষয়গুলো, test asset সংরক্ষণ।

**Entry criteria** বলে কোনো কাজ কখন শুরু করা যায় (build deploy হয়েছে, smoke test সবুজ, test data প্রস্তুত)। **Exit
criteria** বলে কখন থামা যায় (পরিকল্পিত টেস্ট চালানো হয়েছে, pass rate একটি সীমার উপরে, কোনো খোলা critical defect নেই,
জানা সমস্যাগুলো product owner মেনে নিয়েছেন)।

**Shift-left** মানে টেস্টিংকে আগে নিয়ে আসা: requirement পর্যালোচনা, UI তৈরির আগেই API টেস্ট, প্রতিটি commit এ
স্বয়ংক্রিয় যাচাই চালানো। **Shift-right** যোগ করে production এ টেস্টিং: monitoring, feature flag, canary release।

## বাস্তব জীবনের উপমা

Waterfall দিয়ে বাড়ি বানানো মানে বাড়ি শেষ হওয়ার পর পরিদর্শন করা: ভিত্তি ভুল হলে দেয়াল ভাঙতে হয়। V-model হলো প্রতিটি
নকশা আঁকার সময়ই তার পরিদর্শনের পরিকল্পনা করা: wiring ডিজাইন করার সময়ই বৈদ্যুতিক পরিদর্শনের checklist লেখা হয়। Agile হলো
একবারে একটি ঘর বানানো এবং পরের ঘর বানানোর আগে পরিবারকে এক সপ্তাহ সেই ঘরে থাকতে দেওয়া - সমস্যা দ্রুত এবং কম খরচে
ধরা পড়ে।

## কোড উদাহরণ

একটি traceability matrix requirement কে test case ও ফলাফলের সাথে যুক্ত করে। release meeting যে প্রশ্নগুলো করে, এটি তার
উত্তর দেয়: "প্রতিটি requirement কি টেস্ট হয়েছে? কোনগুলো ফেল করছে?"

```python
requirements = {
    "REQ-1": "User can register with email and password",
    "REQ-2": "User can log in",
    "REQ-3": "User can reset a forgotten password",
    "REQ-4": "Admin can deactivate a user",
}
test_cases = {
    "TC-01": ("REQ-1", "PASS"), "TC-02": ("REQ-1", "PASS"),
    "TC-03": ("REQ-2", "PASS"), "TC-04": ("REQ-2", "FAIL"),
    "TC-05": ("REQ-3", "NOT RUN"),
}

print(f"{'requirement':8} {'tests':>5} {'pass':>4} {'fail':>4}  status")
for req_id, title in requirements.items():
    results = [res for tc, (req, res) in test_cases.items() if req == req_id]
    passed, failed = results.count("PASS"), results.count("FAIL")
    if not results:
        status = "NOT COVERED"
    elif failed:
        status = "FAILING"
    elif passed == len(results):
        status = "OK"
    else:
        status = "INCOMPLETE"
    print(f"{req_id:11} {len(results):>5} {passed:>4} {failed:>4}  {status} - {title}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `requirements` আসে specification বা backlog এর user story থেকে।
2. প্রতিটি test case লিখে রাখে সে কোন requirement যাচাই করে আর তার সর্বশেষ ফল কী - আসল টিমে এটি থাকে কোনো test
   management tool এ (TestRail, Xray, Zephyr) কিংবা সাধারণ একটি spreadsheet এ।
3. প্রতিটি requirement এর জন্য লুপটি তার test result গুলো জড়ো করে।
4. status এর নিয়মগুলোই একজন test lead রিপোর্ট করেন: **NOT COVERED** (কোনো টেস্টই নেই - test design এ ফাঁক),
   **FAILING** (অন্তত একটি failure), **INCOMPLETE** (কিছু টেস্ট এখনও চালানো হয়নি) এবং **OK**।
5. চালিয়ে দেখুন: REQ-4 এর কোনো টেস্ট নেই, REQ-2 ফেল করছে আর REQ-3 চালানো হয়নি - তিনটি আলাদা ঝুঁকি, যার জন্য তিনটি
   আলাদা পদক্ষেপ দরকার (টেস্ট লেখা, বাগ ঠিক করা, execution শেষ করা)।
6. exit criteria র সাথে মিলিয়ে এই টেবিল "আমরা কি প্রস্তুত?" প্রশ্নকে অনুভূতি থেকে তথ্যভিত্তিক সিদ্ধান্তে পরিণত করে।

## আরেকটি উদাহরণ

আজ বৃহস্পতিবার, আগামীকাল release, আর টেস্টিংয়ের জন্য হাতে আছে 12 ঘণ্টা। এখন test planning মানে **risk-based testing**:
প্রতিটি ফিচারকে failure এর সম্ভাবনা গুণ failure এর প্রভাব দিয়ে নম্বর দিন, আর উপর থেকে শুরু করে সময় খরচ করুন।

```python
features = [
    # name, likelihood (1-5), impact (1-5), hours needed
    ("bKash payment",       4, 5, 6),
    ("Login",               2, 5, 3),
    ("Result PDF download", 3, 3, 4),
    ("Profile photo",       3, 1, 2),
    ("Dark mode",           2, 1, 2),
]
hours_left = 12

ranked = sorted(features, key=lambda f: f[1] * f[2], reverse=True)
for name, likelihood, impact, hours in ranked:
    if hours <= hours_left:
        hours_left -= hours
        decision = "test"
    else:
        decision = "skip - tell the product owner"
    print(f"{name:20} risk={likelihood * impact:2}  {decision}")
print("unused hours:", hours_left)
```

এখানে নতুন যা আছে:

* **Risk = likelihood x impact** টিমকে ক্রম ঠিক করার একটি যুক্তি দেয়, "তালিকায় যেটা আগে আছে সেটা" নয়।
* পেমেন্ট (20) আর login (10) টেস্ট হয়; PDF download (9) এর লাগে 4 ঘণ্টা অথচ বাকি মাত্র 3, তাই এটি বাদ যায় এবং জানানো হয়।
* Profile photo (3) এর ঝুঁকি অনেক কম হলেও সময়ে এঁটে যায়, তাই টেস্ট হয়। Dark mode আঁটে না, আর 1 ঘণ্টা অব্যবহৃত থাকে।
* শেষ লাইনটি `unused hours: 1`। বাদ দেওয়া টেস্ট একটি **দৃশ্যমান ঝুঁকি**, যা product owner মেনে নেবেন কি নেবেন না সেটি
  তার সিদ্ধান্ত; চুপচাপ বাদ দেওয়া কখনো চলবে না।

## সাধারণ ভুলগুলো

* **শুধু শেষে টেস্ট করা।** দেরিতে টেস্টিং মানে দেরিতে ধরা পড়া ব্যয়বহুল defect আর চেপে যাওয়া test ধাপ।
* **কোনো exit criteria না থাকা।** এগুলো ছাড়া টেস্টিং শেষ হয় deadline এলে, গুণমান জানা হলে নয়।
* **STLC এর ধাপগুলোকে কাগুজে কাজ ভাবা।** Agile এও ধাপগুলো ঘটে - শুধু হালকাভাবে, প্রতি sprint এ।
* **টেস্টারকে টিমের বাইরে রাখা।** build "দেয়ালের ওপারে" QA র দিকে ছুড়ে দিলে দেরি হয়; টেস্টারের জায়গা refinement ও
  planning এ।
* **traceability না থাকা।** requirement ও টেস্টের মধ্যে সংযোগ না থাকলে বলা যায় না কোনটি টেস্ট হয়নি।
* **smoke আর regression testing গুলিয়ে ফেলা।** Smoke = build আদৌ টেস্টযোগ্য কিনা তার দ্রুত যাচাই; regression = পরিবর্তনের
  পরও আগের ফিচারগুলো কাজ করছে কিনা নিশ্চিত করা।

## নিজে চেষ্টা করুন

তিনটি ছোট কাজ।

1. **STLC সাজান।** ক্রমানুসারে সাজান: execution, test design, closure, requirement analysis, environment setup, planning।
   *প্রত্যাশিত:* requirement analysis, planning, test design, environment setup, execution, closure।
2. **Entry নাকি exit?** (ক) test server এ smoke test পাস করেছে; (খ) কোনো critical defect খোলা নেই; (গ) test account
   প্রস্তুত; (ঘ) সব high-priority test চালানো হয়েছে। *প্রত্যাশিত:* (ক) entry, (খ) exit, (গ) entry, (ঘ) exit।
3. **ফাঁক বন্ধ করুন।** traceability উদাহরণে `"TC-06": ("REQ-4", "PASS")` যোগ করুন এবং TC-05 কে `"PASS"` করুন।
   *প্রত্যাশিত:* REQ-3 ও REQ-4 দেখাবে `OK`, REQ-2 তখনও `FAILING`।

"ready" বা "not ready" বলার সময় সবসময় তার পেছনের criterion টির নাম বলুন।

## ছোট অ্যাসাইনমেন্ট

*"একজন শিক্ষার্থী হিসেবে আমি আমার result card PDF আকারে download করতে পারি"* - এই ধরনের একটি user story নিন। লিখুন:
Given/When/Then আকারে তিনটি acceptance criteria; এটি টেস্ট করার entry ও exit criteria; acceptance criteria র সাথে
যুক্ত পাঁচটি test case; এবং একটি খোলা minor defect সহ execution শেষ হয়েছে ধরে নিয়ে ছোট একটি test summary। story টি
Definition of Done পূরণ করে কিনা সিদ্ধান্ত নিন এবং আপনার উত্তরের যুক্তি দিন।

## সারসংক্ষেপ

* SDLC ধারণা থেকে maintenance পর্যন্ত বিস্তৃত; Waterfall টেস্ট করে দেরিতে, V-model প্রতিটি ধাপের সাথে একটি test level
  জুড়ে দেয়, Agile প্রতি sprint এ টেস্ট করে।
* STLC: requirement analysis, planning, design, environment setup, execution, closure।
* Entry criteria ঠিক করে কখন শুরু, exit criteria কখন থামা - দুটোই পরিমাপযোগ্য হওয়া উচিত।
* Traceability requirement কে টেস্টের সাথে যুক্ত করে এবং ফাঁক ধরিয়ে দেয়।
* Shift-left: আগে এবং ধারাবাহিকভাবে টেস্ট করুন; টেস্টার ডেলিভারি টিমের পূর্ণ সদস্য।
