---
title: "Incident response: triage, containment ও শিক্ষা নেওয়া"
objectives:
  - "incident response lifecycle বর্ণনা করা এবং NIST SP 800-61 Rev. 3 কীভাবে এটিকে CSF 2.0-এর function-গুলোর সাথে বাঁধে তা বলা।"
  - "প্রভাব, ডেটার সংবেদনশীলতা, বিস্তার ও নিশ্চয়তা দেখে একটি alert-কে severity স্তরে triage করা।"
  - "containment, eradication ও recovery আলাদা করে চেনা এবং সঠিক প্রথম পদক্ষেপ বেছে নেওয়া।"
  - "নানা format-এর event থেকে UTC timeline তৈরি করা এবং time to detect ও time to contain হিসাব করা।"
  - "এমন blameless post-incident review চালানো যা থেকে ঠোস উন্নতি বেরিয়ে আসে।"
quiz:
  - question: "একটি laptop আক্রান্ত বলে নিশ্চিত হওয়া গেছে এবং সেটি একটি অচেনা সার্ভারের সাথে যোগাযোগ করছে। সঠিক প্রথম পদক্ষেপ কী?"
    options:
      - "সঙ্গে সঙ্গে operating system আবার ইনস্টল করা"
      - "contain করা: laptop-টি network থেকে বিচ্ছিন্ন করা (চালু রেখে), যাতে প্রমাণ ও memory রক্ষা পায়"
      - "post-incident রিপোর্ট লেখা"
      - "আক্রমণের বিস্তারিত জানিয়ে সব কর্মীকে ইমেইল করা"
    explanation: "containment ক্ষতি বাড়া থামায়। reimage করা হলো eradication/recovery, যা আসে পরে - আগে করলে আক্রমণকারী কত দূর গিয়েছিল তা জানার প্রমাণই নষ্ট হয়ে যায়।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "UTC+6-এ 08:00 মানে UTC 02:00, তাই b হলো 30 মিনিট পরে। aware datetime ভিন্ন offset-এও সঠিকভাবে বিয়োগ হয়।"
  - question: একটি post-incident review "blameless" হয় কিসে?
    options:
      - "কী ভুল হয়েছিল তা কাউকে বলতে দেওয়া হয় না"
      - "যিনি ভুল করেছেন তাঁকে শাস্তি না দিয়ে যে পরিস্থিতি ভুলটি হতে দিল (যাচাই না থাকা, অস্পষ্ট runbook) তা খোঁজা হয়"
      - "শুধু ম্যানেজাররা অংশ নেন"
      - "কারও দোষ না থাকলে review বাদ দেওয়া হয়"
    explanation: "শাস্তির ভয় থাকলে মানুষ তথ্য লুকায়। blameless review জিজ্ঞেস করে সিস্টেম কীভাবে একটি স্বাভাবিক মানবিক ভুলকে incident-এ পরিণত হতে দিল, আর সেটিই ঠিক করে।"
  - question: "NIST SP 800-61 Rev. 3 অনুযায়ী, incident-এর আগের কাজগুলো (প্রস্তুতি) CSF 2.0-এর কোন function-গুলোর আওতায় পড়ে?"
    options:
      - "Detect ও Respond"
      - "Govern, Identify ও Protect"
      - "শুধু Recover"
      - "কোনোটি নয় - Rev. 3 প্রস্তুতি বাদ দিয়েছে"
    explanation: "Rev. 3 প্রস্তুতিকে রাখে Govern, Identify ও Protect-এ; incident-টিকে Detect, Respond ও Recover-এ; আর শেখা বিষয়গুলো ফিরে যায় Identify-তে (উন্নতি)।"
  - question: সাজানো triage queue-তে কোন incident-টি সবার আগে থাকবে?
    explanation: "পাইথনের sort stable, তাই দুটি SEV1 incident-এর মধ্যে লিস্টে যেটি আগে ছিল (INC-2) সেটি আগেই থাকে।"
  - question: মধ্যরাতের ঠিক আগে একটি alert বাজল, আর ঠিক পরে host-টি বিচ্ছিন্ন করা হলো। এটি কী প্রিন্ট করে?
    explanation: "পুরো datetime-এ তারিখ থাকে, তাই মধ্যরাত পার হওয়া ঠিকভাবে সামলানো যায়। শুধু ঘড়ির সময় বিয়োগ করলে ঋণাত্মক সংখ্যা আসত।"
  - question: আপনার সার্ভিসের একটি API key একটি public repository-তে পাওয়া গেল। কোন পদক্ষেপটি containment?
    options:
      - "key-টি বাতিল করা, যাতে সেটি আর কাজ না করে"
      - "key-টি কীভাবে repository-তে গেল তা লিখে রাখা"
      - "build-এ একটি secret scanner যোগ করা"
      - "post-incident review করা"
    explanation: "containment এই মুহূর্তে আরও ক্ষতি থামায়। বাকি তিনটিও জরুরি, কিন্তু কোনোটিই আজ ফাঁস হওয়া key-র ব্যবহার আটকায় না।"
exercise:
  prompt: >
    নিচের স্ক্রিপ্টটি জানায় প্রতিটি incident contain করতে কত সময় লেগেছে, কিন্তু INC-102 দেখাচ্ছে ঋণাত্মক সংখ্যা। detection-এর
    সময়টি ঢাকার সময়ে (+06:00) রেকর্ড করা হয়েছিল। `minutes_between` ঠিক করুন যাতে সেটি UTC offset মানে, তারপর দশমিকের পর এক
    ঘরসহ mean time to contain প্রিন্ট করুন।
  hint: "স্ট্রিংটি কাটবেন না। datetime.fromisoformat() '+06:00' বোঝে এবং একটি aware datetime ফেরত দেয়; দুটি aware datetime বিয়োগ করলে আসল পার্থক্য পাওয়া যায়।"
---

## কেন এটা গুরুত্বপূর্ণ

আগে হোক বা পরে, প্রতিটি প্রতিষ্ঠানে incident ঘটে: phishing-এ হাতছাড়া পাসওয়ার্ড, ransomware সংক্রমণ, public repository-তে ফাঁস হওয়া
API key, ভুলভাবে configure করা storage bucket। একটি খারাপ দিন আর একটি বিপর্যয়ের পার্থক্য প্রায় কখনোই আক্রমণটি নিজে নয় - পার্থক্য হলো
টিম **কী করতে হবে তা জানত** কি না। পরিকল্পনা ছাড়া টিম chat-এ তর্ক করে, কেউ দেখার আগেই আক্রান্ত সার্ভার reinstall করে ফেলে (প্রমাণ নষ্ট
হয়), আইন বিভাগকে জানাতে ভুলে যায়, আর তিন মাস পরে একই incident আবার ঘটায়।

Incident response (IR) হলো এসব ঘটনা শান্ত, পুনরাবৃত্তিযোগ্য উপায়ে সামলানোর শৃঙ্খলা: ধরা, কতটা গুরুতর তা ঠিক করা, ক্ষতি থামানো, কারণ
সরানো, সেবা ফিরিয়ে আনা এবং শেখা। এটি security-র সবচেয়ে প্রচলিত entry-level চাকরিগুলোরও একটি - SOC analyst-রা প্রতিদিন alert triage
করেন।

## সহজ ব্যাখ্যা

**event** হলো লক্ষ করা যায় এমন যেকোনো কিছু (একটি লগইন, একটি আটকানো packet)। **incident** হলো এমন event যা সত্যিই confidentiality,
integrity বা availability-র ক্ষতি করে - বা ক্ষতির হুমকি দেয় - কিংবা কোনো security policy ভাঙে। বেশিরভাগ alert শেষ পর্যন্ত incident *নয়*;
সেটি দ্রুত ঠিক করাও কাজের অংশ।

চিরায়ত lifecycle-এ (NIST SP 800-61 Rev. 2 থেকে, যা এখনো সব জায়গায় পড়ানো হয়) চারটি ধাপ। **NIST SP 800-61 Rev. 3** (2025) একই
কাজগুলো রাখে, তবে সাজায় **CSF 2.0-এর ছয়টি function** ঘিরে। ফলে incident response তাকে তুলে রাখা আলাদা কোনো পরিকল্পনা না হয়ে দৈনন্দিন
risk management-এর অংশ হয়ে যায়:

```text
   আগে                             চলাকালে                             পরে
 +--------------------+   +-------------------------------+   +-------------------+
 | প্রস্তুতি          |   | ধরা ও বিশ্লেষণ                |   | incident-পরবর্তী  |
 | (CSF: GOVERN,      |-->| (CSF: DETECT)                 |-->| কাজ               |
 |  IDENTIFY, PROTECT)|   | Containment, eradication,     |   | (CSF: IDENTIFY -  |
 |  পরিকল্পনা, ভূমিকা,|   |  recovery (CSF: RESPOND,      |   |  উন্নতি)          |
 |  logging, backup   |   |  RECOVER)                     |   |  শেখা বিষয়       |
 +--------------------+   +-------------------------------+   +-------------------+
          ^                                                             |
          +---------------------- উন্নতিগুলো ফিরে যায় -------------------+
```

**Triage** severity ঠিক করে। সাধারণ প্রশ্ন: আক্রান্ত asset কতটা গুরুত্বপূর্ণ? সংবেদনশীল (ব্যক্তিগত, আর্থিক) ডেটা জড়িত কি? এটি কি ছড়াচ্ছে?
নিশ্চিত, নাকি শুধু সন্দেহ? উত্তরই ঠিক করে সাড়ার গতি: SEV1 রাত 3টায় on-call টিমকে জাগায়; SEV4 অপেক্ষা করে পরের কর্মদিবসের জন্য।

তারপর তিনটি আলাদা কাজ, যা নতুনেরা প্রায়ই গুলিয়ে ফেলেন:

* **Containment** - *এখনই* রক্তক্ষরণ থামানো: একটি host বিচ্ছিন্ন করা, একটি account বন্ধ করা, একটি IP আটকানো, একটি token বাতিল করা।
* **Eradication** - কারণ সরানো: malware মুছে ফেলা, vulnerability বন্ধ করা, আক্রমণকারীর account-গুলো সরানো।
* **Recovery** - নিরাপদে স্বাভাবিকে ফেরা: পরিষ্কার backup থেকে restore করা, আক্রমণকারী ফিরে আসে কি না কড়া নজর রাখা।

পুরোটা জুড়ে চলে **যোগাযোগ**: সিদ্ধান্ত নেওয়ার একজন incident lead, timestamp-সহ লিখিত action log, স্বাভাবিক chat বা ইমেইল আক্রান্ত হয়ে
থাকতে পারলে আলাদা কোনো মাধ্যম, যাঁর জানা দরকার শুধু তাঁকেই জানানো, এবং শুরুতেই আইন বিভাগ/ম্যানেজমেন্টকে যুক্ত করা, কারণ আইন ও চুক্তি
অনুযায়ী নির্দিষ্ট সময়সীমার মধ্যে নিয়ন্ত্রক সংস্থা বা গ্রাহকদের জানানো বাধ্যতামূলক হতে পারে।

## বাস্তব জীবনের উপমা

রেস্তোরাঁর রান্নাঘরে আগুন। **প্রস্তুতি** হলো দেয়ালে ঝোলানো extinguisher আর তা চালাতে শেখা কর্মী। **ধরা** হলো smoke alarm।
**Containment** হলো দরজা বন্ধ করা আর গ্যাস বন্ধ করা - জ্বলতে থাকা অবস্থায় দেয়াল রং করা নয়। **Eradication** হলো আগুন পুরোপুরি নিভেছে
তা নিশ্চিত করা আর ত্রুটিপূর্ণ fryer-টি খুঁজে বের করা। **Recovery** হলো পরিষ্কার করে সাবধানে আবার খোলা। **post-incident review** জিজ্ঞেস
করে "fryer-টির servicing হয়নি কেন, আর alarm বাজতে পাঁচ মিনিট লাগল কেন?" - "দোষটা কার?" নয়, কারণ চাকরি যাওয়ার ভয়ে থাকা বাবুর্চি
আপনাকে বলবেন না যে তেল থেকে গতকালই ধোঁয়া উঠছিল।

## কোড উদাহরণ

তদন্তকারী প্রথমে যা বানান তা হলো **timeline**। প্রতিটি সিস্টেম নিজের format ও time zone-এ লগ করে, তাই সবকিছু UTC-তে রূপান্তর করে সাজানো
হয়, আর মূল metric-গুলো তখন আপনা থেকেই বেরিয়ে আসে।

```python
from datetime import datetime, timezone

# Evidence gathered from four systems, each with its own clock format
events = [
    ("2026-12-23T08:41:00+06:00", "EDR",          "alert: powershell spawned by invoice.exe on HR-07", "detect"),
    ("2026-12-23T02:05:00Z",      "mail gateway", "phishing email delivered to hr mailbox",          "start"),
    ("2026-12-23T09:10:00+06:00", "SOC",          "HR-07 isolated from the network",                 "contain"),
    ("2026-12-23T02:31:00Z",      "web proxy",    "HR-07 downloaded invoice.zip",                    ""),
    ("2026-12-23T03:40:00+00:00", "IT",           "HR-07 reimaged, hr password reset, MFA enforced",  "recover"),
]

timeline = sorted(
    (datetime.fromisoformat(ts).astimezone(timezone.utc), source, text, tag)
    for ts, source, text, tag in events
)

for when, source, text, tag in timeline:
    print(f"{when:%Y-%m-%d %H:%M}Z  {source:<12}  {text}")

first = {tag: when for when, _, _, tag in reversed(timeline) if tag}   # earliest time per tag
print("time to detect :", first["detect"] - first["start"])
print("time to contain:", first["contain"] - first["detect"])
print("time to recover:", first["recover"] - first["start"])
```

আউটপুট:

```text
2026-12-23 02:05Z  mail gateway  phishing email delivered to hr mailbox
2026-12-23 02:31Z  web proxy     HR-07 downloaded invoice.zip
2026-12-23 02:41Z  EDR           alert: powershell spawned by invoice.exe on HR-07
2026-12-23 03:10Z  SOC           HR-07 isolated from the network
2026-12-23 03:40Z  IT            HR-07 reimaged, hr password reset, MFA enforced
time to detect : 0:36:00
time to contain: 0:29:00
time to recover: 1:35:00
```

## ধাপে ধাপে বিশ্লেষণ

1. কাঁচা event-গুলো ইচ্ছা করেই এলোমেলো ক্রমে আছে এবং তিন ধরনের offset ব্যবহার করে: `Z`, `+00:00` ও ঢাকার `+06:00`। ইনপুটের সংখ্যা দেখে
   মনে হয় EDR alert (08:41) এসেছে phishing ইমেইলের *ছয় ঘণ্টা পরে* - যা ভুল।
2. `datetime.fromisoformat` (Python 3.11+ `Z` suffix বোঝে) **aware** datetime তৈরি করে, আর `.astimezone(timezone.utc)` সেগুলোকে একই
   ঘড়িতে আনে। tuple সাজানো হয় প্রথম উপাদান অর্থাৎ সময় ধরে।
3. সাজানো গল্পটি এখন পড়া যায়: ইমেইল পৌঁছাল, 26 মিনিট পরে ফাইল download হলো, তার 10 মিনিট পরে alert।
4. `reversed(...)` আর একটি dict comprehension মিলে প্রতিটি tag-এর **সবচেয়ে আগের** সময়টি রাখে (পরের লেখা আগেরটিকে চাপা দেয়, আর আমরা
   নতুন থেকে পুরোনোর দিকে ঘুরছি)।
5. aware datetime বিয়োগ করলে `timedelta` পাওয়া যায়: time to detect 36 মিনিট, time to contain 29 মিনিট। টিমগুলো উন্নতি হচ্ছে কি না দেখতে
   এগুলোর হিসাব রাখে (প্রায়ই mean time to detect / respond, MTTD / MTTR হিসেবে)।

## আরেকটি উদাহরণ

timeline বলেছিল একটি laptop-এর গল্প। পরের প্রশ্ন হলো **scope (বিস্তার কতটা)**: একই আক্রমণকারী কি আর কিছুতে হাত দিয়েছে? responder-রা
ইতিমধ্যে পাওয়া সূত্রগুলো, যাদের বলে **indicators of compromise**, নিয়ে প্রতিটি মেশিনের লগে খোঁজেন।

```python
INDICATORS = {
    "domain": "files.invoice-check.example",
    "ip": "203.0.113.99",
    "file": "invoice.exe",
}

LOGS = {
    "HR-07":  ["GET http://files.invoice-check.example/invoice.zip", "process start invoice.exe"],
    "HR-09":  ["GET http://intranet.local/leave-form", "process start excel.exe"],
    "FIN-02": ["connect 203.0.113.99:443", "process start outlook.exe"],
    "DEV-11": [],
}

def scope(logs, indicators):
    report = {}
    for host, lines in sorted(logs.items()):
        if not lines:
            report[host] = "NO LOGS - cannot say"
            continue
        hits = sorted(kind for kind, value in indicators.items()
                      if any(value.lower() in line.lower() for line in lines))
        report[host] = "affected: " + ", ".join(hits) if hits else "no indicator seen"
    return report

for host, verdict in scope(LOGS, INDICATORS).items():
    print(f"{host:<7} {verdict}")
```

এখানে নতুন যা আছে:

* খোঁজা হয় **প্রতিটি** মেশিনে, শুধু যেটি alert দিয়েছিল সেটিতে নয়। প্রিন্ট হয় `HR-07   affected: domain, file` এবং
  `FIN-02  affected: ip`, অর্থাৎ finance-এর একটি কম্পিউটারও এখন contain করতে হবে।
* `DEV-11  NO LOGS - cannot say` মানে পরিষ্কার নয়। যে মেশিনের লগ নেই তাকে অন্য উপায়ে যাচাই করতে হয়।
* `HR-09   no indicator seen` কথাটি সাবধানে লেখা: জানা সূত্রগুলো পাওয়া যায়নি, তার মানে এই নয় যে কিছুই ঘটেনি।
* দুই দিকই ছোট হাতের অক্ষরে আনা হয়, কারণ domain বা ফাইলের নাম ভিন্ন বড়-ছোট অক্ষরে লেখা থাকতে পারে।
* তদন্ত চলাকালে indicator-এর তালিকা বড় হলে খোঁজাটি আবার শুরু থেকে চালান।

## সাধারণ ভুলগুলো

* **আগে প্রমাণ নষ্ট করা।** memory, লগ ও disk image সংগ্রহের আগেই reboot বা reimage করা।
* আক্রমণকারীর নিয়ন্ত্রণে থাকা মেইল সিস্টেমে incident নিয়ে আলোচনা করে **তাকে সতর্ক করে দেওয়া**।
* **খুব কম contain করা** - একটি account বন্ধ করলেন, অথচ আক্রমণকারীর হাতে আরও তিনটি account ও একটি চুরি করা API key।
* **একক lead না থাকা।** পাঁচজন সিদ্ধান্ত নিলে আসলে কেউই নিচ্ছে না।
* timeline-এ **time zone মিশিয়ে ফেলা**, যা কারণ আর ফলাফল উল্টে দেয়।
* সেবা ফিরে এলেই **review বাদ দেওয়া**; তখন একই দুর্বলতা পরের incident ঘটায়।
* **দোষারোপ।** link-এ click করা কর্মীকে শাস্তি দিলে নিশ্চিত থাকুন, পরের জন আর জানাবেন না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোনো আসল সিস্টেম লাগবে না।

1. **UTC-তে নিন।** পাইথনে `2026-12-23T23:30:00+06:00`-কে UTC-তে রূপান্তর করে শুধু সময়টি `HH:MM` আকারে প্রিন্ট করুন।
   *প্রত্যাশিত:* `17:30`।
2. **ধাপটির নাম বলুন।** প্রতিটি কাজকে containment, eradication বা recovery হিসেবে চিহ্নিত করুন: চুরি হওয়া account বন্ধ করা, malware সরানো,
   পরিষ্কার backup থেকে ডেটাবেস restore করা। *প্রত্যাশিত:* containment, eradication, recovery।
3. **Mean ও median।** তিনটি incident contain করতে লেগেছে `20`, `40` ও `90` মিনিট। পাইথনের `statistics` মডিউল দিয়ে mean ও median প্রিন্ট
   করুন। *প্রত্যাশিত:* mean `50` এবং median `40`।

সময়ের যেকোনো হিসাবে বিয়োগ করার আগে দেখে নিন দুটি মানেই offset আছে কি না।

## ছোট অ্যাসাইনমেন্ট

"একজন কর্মী জানালেন তিনি একটি ভুয়া login পেজে নিজের পাসওয়ার্ড টাইপ করেছেন" - এর জন্য এক পৃষ্ঠার একটি runbook লিখুন। তালিকা করুন: কাকে
জানানো হবে, triage-এর প্রশ্নগুলো, containment-এর ধাপ (পাসওয়ার্ড reset, session ও token বাতিল, MFA ও mail-forwarding rule যাচাই),
timeline-এর জন্য কোন কোন লগ আনতে হবে, incident কখন বন্ধ হবে, আর blameless review-এর তিনটি প্রশ্ন। একজন বন্ধুকে কর্মীর ভূমিকায় রেখে
tabletop exercise হিসেবে অনুশীলন করুন।

## সারসংক্ষেপ

* IR বিশৃঙ্খলাকে পুনরাবৃত্তিযোগ্য প্রক্রিয়ায় বদলায়: প্রস্তুতি, ধরা ও বিশ্লেষণ, contain, eradicate, recover, শেখা।
* NIST SP 800-61 Rev. 3 (2025) এই কাজগুলোকে CSF 2.0 function-এ (Govern, Identify, Protect, Detect, Respond, Recover) সাজায়।
* asset-এর গুরুত্ব, ডেটার সংবেদনশীলতা, বিস্তার ও নিশ্চয়তা দেখে triage করুন; severity সাড়ার গতি ঠিক করে।
* আগে contain করুন আর প্রমাণ রক্ষা করুন; পরিধি বোঝার পর eradicate ও recover করুন।
* timeline বানান UTC-তে, time to detect/contain মাপুন, আর এমন blameless review করুন যা মানুষ নয়, সিস্টেম ঠিক করে।
