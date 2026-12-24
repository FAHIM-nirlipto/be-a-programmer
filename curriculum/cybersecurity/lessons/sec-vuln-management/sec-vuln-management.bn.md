---
title: "Vulnerability management: scan, score, অগ্রাধিকার, ফিক্স ও যাচাই"
objectives:
  - "আবিষ্কার থেকে যাচাই করে বন্ধ করা পর্যন্ত vulnerability management lifecycle বর্ণনা করা।"
  - "একটি CVSS v3.1 vector স্ট্রিং পড়া এবং প্রতিটি base metric-এর মানে ব্যাখ্যা করা।"
  - "CVSS v4.0-তে কী বদলেছে এবং শুধু base score কেন অগ্রাধিকার নয় তা ব্যাখ্যা করা।"
  - "ফিক্সের তালিকা সাজাতে ও SLA ঠিক করতে EPSS, CISA KEV তালিকা ও asset-এর exposure-কে প্রেক্ষাপট হিসেবে ব্যবহার করা।"
quiz:
  - question: একটি scanner 400টি finding জানাল। কেউ patch শুরু করার আগে প্রথম কাজের পদক্ষেপ কোনটি?
    options:
      - "scanner যে ক্রমে প্রিন্ট করেছে সেই ক্রমে ঠিক করা"
      - "Triage: duplicate ও false positive সরানো, আক্রান্ত asset নিশ্চিত করা এবং exposure ও পরিচিত exploitation-এর মতো প্রেক্ষাপট জোড়া"
      - "CVSS 9.0-এর নিচের সবকিছুকে accepted risk ধরা"
      - "সংখ্যা না কমা পর্যন্ত scanner বারবার চালানো"
    explanation: "কাঁচা scanner আউটপুটে থাকে duplicate, false positive আর এমন asset-এর finding যা আর নেই-ই। Triage কোলাহলকে আসল, দায়িত্বপ্রাপ্ত সমস্যার তালিকায় পরিণত করে।"
  - question: CVSS v3.1 vector AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H-এ PR:N মানে কী?
    options:
      - "আক্রমণের আগে আক্রমণকারীর সিস্টেমে কোনো privilege লাগে না"
      - "vulnerability-টির এখনো কোনো patch নেই"
      - "আক্রমণে network ব্যবহার হয় না"
      - "কোনো ব্যক্তিগত রেকর্ড আক্রান্ত হয় না"
    explanation: "PR হলো Privileges Required। N (None) মানে authenticate না করা আক্রমণকারীও চেষ্টা করতে পারে, যা score বাড়ায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Roundup পরের দশমাংশে ওপরের দিকে তোলে (4.02 -> 4.1), কিন্তু floating-point-এর সামান্য কোলাহল (4.00000000001) উপেক্ষিত হয়, কারণ মানটি আগে পাঁচ দশমিকে round করা হয়।"
  - question: Finding A-র CVSS 9.8, আছে কেউ ব্যবহার করে না এমন একটি ভেতরের test সার্ভারে। Finding B-র CVSS 7.5, EPSS 0.91, CISA KEV-তে তালিকাভুক্ত এবং আছে public login সার্ভারে। সাধারণত কোনটি আগে ঠিক করা উচিত?
    options:
      - "A, কারণ 9.8 হলো 7.5-এর চেয়ে বড়"
      - "B, কারণ এটি বাস্তবে exploit হচ্ছে বলে জানা এবং internet-মুখী asset-এ আছে"
      - "কোনোটিই না, দুটিই 10-এর নিচে"
      - "যেটি সহজ"
    explanation: "CVSS base মাপে প্রযুক্তিগত severity, আপনার পরিবেশে ঝুঁকি নয়। পরিচিত exploitation আর internet exposure মিলে B-কে বেশি জরুরি করে।"
  - question: CVSS v4.0 সম্পর্কে কোন বক্তব্যটি সঠিক?
    options:
      - "এটি Scope metric সরিয়ে Attack Requirements (AT) যোগ করেছে"
      - "এটি নতুন নামে v3.1-এর একই সূত্র"
      - "এটি শুধু cloud সিস্টেমে খাটে"
      - "এটি severity-র বদলে হ্যাঁ/না ধরনের একটি exploit flag দিয়েছে"
    explanation: "v4.0 (FIRST, 2023) Scope বাদ দেয়, AT যোগ করে, আর impact-কে vulnerable system ও subsequent system-এ ভাগ করে। এর score আসে metric-গোষ্ঠীর একটি lookup থেকে, v3.1-এর সমীকরণ থেকে নয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রথম difference-এ থাকে আগে জানানো কিন্তু এখন আর নেই এমন finding। দ্বিতীয়টিতে থাকে পরের scan-এ নতুন দেখা দেওয়া finding।"
  - question: scanner চলার সময় সার্ভারটি বন্ধ ছিল বলে rescan-এ একটি finding নেই। এর status কী?
    options:
      - "Fixed, কারণ scanner আর জানাচ্ছে না"
      - "যাচাই হয়নি - সার্ভার চালু অবস্থায় আবার scan করতে হবে"
      - "False positive"
      - "Accepted risk"
    explanation: "যে মেশিন যাচাই-ই হয়নি তার নীরবতা কিছু প্রমাণ করে না। বন্ধ করতে এমন প্রমাণ লাগে যে যাচাইটি চলেছে এবং দুর্বলতাটি নেই।"
exercise:
  prompt: >
    `rating(score)` সম্পূর্ণ করুন, যাতে এটি একটি score-এর CVSS গুণগত severity ফেরত দেয়: 0.0 হলো NONE, 0.1-3.9 LOW,
    4.0-6.9 MEDIUM, 7.0-8.9 HIGH এবং 9.0-10.0 CRITICAL। প্রোগ্রামটি প্রতিটি score-এর জন্য এক লাইন প্রিন্ট করে।
  hint: "আগে বিশেষ ক্ষেত্র 0.0 যাচাই করুন, তারপর ক্রমানুসারে < 4.0, < 7.0 ও < 9.0-এর সাথে তুলনা করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিটি প্রতিষ্ঠান জানা দুর্বলতাসহ software চালায়। প্রতিদিন নতুন vulnerability প্রকাশ হয় - বছরে হাজার হাজার CVE রেকর্ড - আর কোনো টিমই
সব একবারে ঠিক করতে পারে না। আক্রমণকারীর সবচেয়ে নতুন বা সবচেয়ে চতুর বাগটি লাগে না; লাগে সেটি যা আপনি ভুলে গেছেন। বেশিরভাগ আসল breach
শুরু হয় এমন দুর্বলতা দিয়ে যা আগেই প্রকাশ্য ছিল এবং যার ফিক্সও ছিল। **Vulnerability management** হলো সেই দরজাগুলো বন্ধ করার নীরস,
শৃঙ্খলাবদ্ধ প্রক্রিয়া: দুর্বলতা খোঁজা, কোনগুলো বেশি জরুরি তা ঠিক করা, ফিক্স করা, আর ফিক্স যে হয়েছে তা প্রমাণ করা। security টিম, DevOps
ইঞ্জিনিয়ার ও auditor সবাই এই ভাষায় কথা বলেন, আর "আপনি vulnerability-র অগ্রাধিকার কীভাবে ঠিক করেন?" যেকোনো security পদের সবচেয়ে
প্রচলিত ইন্টারভিউ প্রশ্নগুলোর একটি।

## সহজ ব্যাখ্যা

Vulnerability management একবারের scan নয়, একটি চক্র:

```text
   +--------+    +--------+    +------------+    +-------+    +--------+
   |  SCAN  | -> | TRIAGE | -> | PRIORITISE | -> |  FIX  | -> | VERIFY |
   +--------+    +--------+    +------------+    +-------+    +--------+
       ^                                                          |
       +----------------------- পরের চক্র ------------------------+
```

1. **Scan / discover** - আগে নিজের asset জানুন (সার্ভার, container, laptop, library), তারপর dependency scanner, OS package audit,
   configuration যাচাই ও মানুষের রিপোর্ট দিয়ে দুর্বলতা খুঁজুন।
2. **Triage** - duplicate ও false positive সরান, version-টি সত্যিই আক্রান্ত কি না নিশ্চিত করুন, আর প্রতিটি finding-কে একজন **owner** দিন।
3. **Prioritise** - ক্রম ও সময়সীমা ঠিক করুন (একটি **SLA**, যেমন "internet-এ থাকা critical: 7 দিন")।
4. **Fix** - patch, upgrade, configuration বদল, অথবা সাময়িক **mitigation** (feature বন্ধ করা, firewall rule যোগ করা)। কদাচিৎ ব্যবসা
   আনুষ্ঠানিকভাবে ঝুঁকিটি **accept** করে, একটি নাম ও মেয়াদোত্তীর্ণের তারিখসহ।
5. **Verify** - আবার scan বা test করুন। ticket বন্ধ হয় তখন, যখন প্রমাণ বলে দুর্বলতাটি নেই; কেউ "আমি deploy করেছি" বললে নয়।

**CVSS** (Common Vulnerability Scoring System, রক্ষণাবেক্ষণ করে FIRST) প্রতিটি vulnerability-কে 0.0-10.0 severity score দেয়। বর্তমান version
**4.0** (2023), তবে advisory ও scanner-এ এখনো সবচেয়ে বেশি দেখবেন **3.1**, তাই দুটোই পড়তে পারা দরকার।

v3.1-এর একটি **vector স্ট্রিং**-এ আটটি base metric থাকে:

| Metric | যে প্রশ্নের উত্তর দেয় | মান (বেশি খারাপ -> ভালো) |
|---|---|---|
| AV Attack Vector | কোথা থেকে আক্রমণ করা যায়? | N network, A adjacent, L local, P physical |
| AC Attack Complexity | বিশেষ কোনো পরিস্থিতি লাগে? | L low, H high |
| PR Privileges Required | আক্রমণকারীর আগে থেকে account লাগবে? | N none, L low, H high |
| UI User Interaction | ভুক্তভোগীকে কিছু click করতে হবে? | N none, R required |
| S Scope | আক্রান্ত component-এর বাইরেও প্রভাব ফেলতে পারে? | C changed, U unchanged |
| C / I / A | confidentiality, integrity, availability-তে প্রভাব | H high, L low, N none |

`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`-এর score **9.8 (Critical)**: internet-এর যে কেউ, login ছাড়া, ভুক্তভোগীর কোনো কাজ ছাড়া, পূর্ণ প্রভাব।
PR বদলে L করলে নেমে আসে 8.8; সাথে AV-ও L করলে 7.8।

**CVSS v4.0** ধারণাটি রাখে কিন্তু খুঁটিনাটি বদলায়: Scope নেই, impact ভাগ হয়েছে **vulnerable system** (VC/VI/VA) ও **subsequent
system**-এ (SC/SI/SA), নতুন একটি **Attack Requirements** (AT) metric এসেছে, User Interaction হয়েছে None/Passive/Active, আর score আসে v3.1-এর
সমীকরণ থেকে নয়, একটি lookup টেবিল থেকে। v4.0 আরও জানায় score-এ কী কী ধরা হয়েছে: CVSS-B (শুধু base), CVSS-BT (base + threat), CVSS-BE এবং
CVSS-BTE।

base score হলো **severity**, **risk** নয়। সিদ্ধান্তের আগে প্রেক্ষাপট জুড়ুন:

* **EPSS** (Exploit Prediction Scoring System, এটিও FIRST-এর) - পরের 30 দিনে vulnerability-টি exploit হওয়ার 0 থেকে 1-এর মধ্যে একটি
  সম্ভাবনা।
* **CISA KEV** (Known Exploited Vulnerabilities তালিকা) - বাস্তবে exploit হওয়ার প্রমাণ আছে এমন vulnerability। KEV-তে থাকা "এখনই ফিক্স
  করুন" বলার জোরালো সংকেত।
* **আপনার পরিবেশ** - asset-টি কি internet-মুখী? এতে ব্যক্তিগত ডেটা আছে? কোনো compensating control আছে কি?

## বাস্তব জীবনের উপমা

স্কুল ভবনের একজন পরিদর্শকের কথা ভাবুন। পরিদর্শনে (scan) ধরা পড়ল 60টি সমস্যা। কয়েকটি একই ভাঙা তালা দুবার লেখা, আর একটি "অনুপস্থিত
fire exit" আসলে পর্দার আড়ালে (triage)। প্রতিদিন সকালে 800 শিক্ষার্থী যে প্রধান সিঁড়ি ব্যবহার করে তার নড়বড়ে রেলিং তালাবদ্ধ গুদামের ফাটা
টাইলের চেয়ে বেশি জরুরি, টাইলটি "দেখতে বেশি খারাপ" হলেও (প্রেক্ষাপট ধরে অগ্রাধিকার)। কেয়ারটেকার মেরামত করেন (fix), আর পরিদর্শক সই
দেওয়ার আগে ফিরে এসে কাজ দেখেন (verify)। CVSS হলো পরিদর্শকের severity মাপকাঠি; EPSS ও KEV হলো সেই রিপোর্ট যা বলে "ঠিক এই ধরনের রেলিং
অন্য স্কুলে ইতিমধ্যে ভেঙে পড়েছে"।

## কোড উদাহরণ

এই প্রোগ্রাম CVSS v3.1-এর আনুষ্ঠানিক rounding নিয়ম প্রয়োগ করে, তারপর শুধু score নয়, ঝুঁকি ধরে finding সাজায়। finding-গুলো চর্চার জন্য
বানানো উদাহরণ।

```python
import math

def roundup(value):
    """CVSS v3.1 Roundup: the smallest one-decimal number >= value, safe against float noise."""
    as_int = round(value * 100000)
    if as_int % 10000 == 0:
        return as_int / 100000.0
    return (math.floor(as_int / 10000) + 1) / 10.0

def rating(score):
    if score == 0.0:
        return "NONE"
    if score < 4.0:
        return "LOW"
    if score < 7.0:
        return "MEDIUM"
    if score < 9.0:
        return "HIGH"
    return "CRITICAL"

# Base score of AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H, step by step
iss = 1 - (1 - 0.56) * (1 - 0.56) * (1 - 0.56)          # impact sub-score
impact = 6.42 * iss                                     # Scope Unchanged
exploitability = 8.22 * 0.85 * 0.77 * 0.85 * 0.85       # AV:N AC:L PR:N UI:N
score = roundup(min(impact + exploitability, 10))
print(f"raw={impact + exploitability:.4f} score={score} {rating(score)}")

# (id, cvss, epss, in_kev, internet_facing)
findings = [
    ("VULN-1 report generator", 9.8, 0.02, False, False),
    ("VULN-2 login page library", 7.5, 0.91, True, True),
    ("VULN-3 image upload", 6.1, 0.15, False, True),
    ("VULN-4 admin tool", 8.8, 0.01, False, False),
]

def risk_key(finding):
    _, cvss, epss, in_kev, exposed = finding
    return (not in_kev, not exposed, -epss, -cvss)     # False sorts before True

for name, cvss, epss, in_kev, exposed in sorted(findings, key=risk_key):
    flags = ("KEV " if in_kev else "") + ("internet" if exposed else "internal")
    print(f"{name:28} CVSS {cvss:>4} {rating(cvss):8} EPSS {epss:.2f}  {flags}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `roundup` CVSS v3.1 specification-এর rounding ফাংশনটি বাস্তবায়ন করে। সাদামাটা `math.ceil(x * 10) / 10` ভুল উত্তর দিতে পারে যখন `4.0`-এর
   আড়ালে `4.000000000001`-এর মতো একটি float লুকিয়ে থাকে; আগে পাঁচ দশমিকে round করলে সেই কোলাহল সরে যায়।
2. base score-এর জন্য লাগে **impact sub-score** `ISS = 1 - (1-C)(1-I)(1-A)`, যেখানে High = 0.56। Scope Unchanged হলে impact হলো
   `6.42 x ISS`।
3. **Exploitability** হলো metric-এর weight দিয়ে `8.22 x AV x AC x PR x UI` (N = 0.85, L = 0.77, ...)।
4. score হলো `roundup(min(impact + exploitability, 10))`, যা প্রিন্ট করে `9.8 CRITICAL`। Scope Changed হলে impact-এর আলাদা সূত্র, বেশি PR
   weight আর 1.08 গুণক লাগে - চ্যালেঞ্জে আপনি সেটি বাস্তবায়ন করবেন।
5. `risk_key` একটি tuple ফেরত দেয়। পাইথন tuple সাজায় উপাদান ধরে ধরে, তাই আগে আসে KEV finding, তারপর internet-মুখীগুলো, তারপর বেশি EPSS,
   তারপর বেশি CVSS।
6. আউটপুটে VULN-2 (মাত্র 7.5, কিন্তু exploit হচ্ছে এবং public) সবার ওপরে, আর 9.8-এর ভেতরের finding-টি চলে যায় exposed upload বাগের নিচে।
   পুরো কথাটা এটাই: **প্রেক্ষাপট ক্রম বদলে দেয়**।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রাম ঠিক করেছিল কোনটি আগে ফিক্স হবে। এটি করে চক্রের শেষ ধাপ **verify**: কাজের আগের scan-এর সাথে পরের scan তুলনা করে। দ্বিতীয়
scan আসলে কোন কোন মেশিনে পৌঁছেছিল তাও সে মনে রাখে।

```python
before = {
    ("web-1", "VULN-2"),
    ("web-1", "VULN-3"),
    ("files-1", "VULN-1"),
    ("db-1", "VULN-4"),
}
after = {
    ("web-1", "VULN-3"),
    ("web-1", "VULN-7"),
}
scanned_after = {"web-1", "files-1"}                 # db-1 was not reachable

def status(finding):
    host, _ = finding
    if host not in scanned_after:
        return "NOT VERIFIED"
    if finding not in before:
        return "NEW"
    return "STILL OPEN" if finding in after else "FIXED"

results = {finding: status(finding) for finding in before | after}

for (host, vuln), state in sorted(results.items()):
    print(f"{host:<8} {vuln}  {state}")

fixed = sum(state == "FIXED" for state in results.values())
print(f"verified as fixed: {fixed} of {len(before)}")
```

এখানে নতুন যা আছে:

* একটি finding হলো host ও দুর্বলতার **জোড়া**। একই দুর্বলতা দুটি সার্ভারে মানে দুটি আলাদা কাজ।
* `before | after` দুটি সেট জুড়ে দেয়, তাই নতুন finding হারিয়ে যায় না।
* scan না হওয়া host-এর যাচাইটি আসে **সবার আগে**। সেটি না থাকলে কেউ দেখেইনি বলে `db-1  VULN-4` fixed হিসেবে রিপোর্ট হতো; প্রোগ্রাম এর জন্য
  প্রিন্ট করে `NOT VERIFIED`।
* বাকি সারিগুলো `files-1  VULN-1  FIXED`, `web-1    VULN-2  FIXED`, `web-1    VULN-3  STILL OPEN` এবং
  `web-1    VULN-7  NEW`।
* শেষ লাইনটি `verified as fixed: 2 of 4`, রিপোর্ট করার সৎ সংখ্যা।

## সাধারণ ভুলগুলো

* **CVSS base score-কেই অগ্রাধিকার ধরা।** এটি exploitation, exposure ও ব্যবসায়িক মূল্য উপেক্ষা করে।
* **version মেশানো।** v3.1-এর 9.8 আর v4.0-এর 9.3 তুলনাযোগ্য সংখ্যা নয়; কোন version ব্যবহার করলেন তা লিখে রাখুন।
* **asset inventory না থাকা।** কেউ যে সার্ভারের অস্তিত্বই জানে না তাকে scan বা patch করা যায় না।
* **যাচাই ছাড়া ticket বন্ধ করা।** rescan বা retest নিশ্চিত না করা পর্যন্ত "deployed" মানে "fixed" নয়।
* **চিরকালের জন্য risk accept করা।** একটি exception-এর দরকার একজন owner, একটি কারণ ও একটি মেয়াদোত্তীর্ণের তারিখ।
* সাধারণ rounding দিয়ে **হাতে score round করা**: CVSS সবসময় এক দশমিকে **ওপরের দিকে** round করে।
* **অনুমতি ছাড়া scan করা।** শুধু সেই সিস্টেম scan করুন যা আপনার, অথবা যা test করার লিখিত অনুমতি আছে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। নিজের কম্পিউটারে চালিয়ে প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি vector পড়ুন।** `AV:N/AC:L/PR:L/UI:R`-কে ভাগ করে একটি ডিকশনারি বানান এবং `PR` ও `UI`-এর মান প্রিন্ট করুন। *প্রত্যাশিত:* `L R`।
2. **সম্ভাবনা ধরে সাজান।** `[("A", 0.02), ("B", 0.91), ("C", 0.15)]`-কে EPSS অনুযায়ী বড় থেকে ছোট সাজিয়ে অক্ষরগুলো প্রিন্ট করুন।
   *প্রত্যাশিত:* `B C A`।
3. **severity ধরে গুনুন।** `9.8, 7.5, 6.1, 8.8` score-গুলোতে `rating` ও `Counter` ব্যবহার করুন। *প্রত্যাশিত:* একটি `CRITICAL`, দুটি `HIGH`
   এবং একটি `MEDIUM`।

শুধু একটি সংখ্যা কোনো পরিকল্পনা নয়, তাই প্রতিটি finding-কে একজন owner আর একটি তারিখ দিন।

## ছোট অ্যাসাইনমেন্ট

নিজের মেশিনে একটি virtual environment বানিয়ে ফেলে দেওয়ার মতো একটি চর্চার প্রজেক্টে দুই-তিনটি পুরোনো library version ইনস্টল করুন (যেমন
পুরোনো কোনো `requests` বা `Django` release)। সেই environment-এর ভেতরে `python -m pip install pip-audit` চালিয়ে তারপর `pip-audit` চালান।
প্রতিটি finding-এর জন্য একটি ছোট টেবিলে এক লাইন লিখুন: package, advisory id, CVSS (ও version), পাওয়া গেলে EPSS, CISA KEV-তে আছে কি না,
আপনার অগ্রাধিকার (P1-P4) এবং ফিক্স version। upgrade করুন, audit আবার চালান, আর পরিষ্কার "আগে/পরে" আউটপুট যাচাইয়ের প্রমাণ হিসেবে নোটে
পেস্ট করুন।

## সারসংক্ষেপ

* Vulnerability management একটি চক্র: scan, triage, অগ্রাধিকার, ফিক্স, যাচাই - তারপর আবার।
* CVSS দেয় 0.0-10.0 severity; v4.0 বর্তমান, v3.1 এখনো প্রচলিত, আর দুটি পরস্পর অদলবদলযোগ্য নয়।
* v3.1 vector-এ আটটি base metric: AV, AC, PR, UI, S, C, I, A; score সবসময় এক দশমিকে **ওপরের দিকে** round হয়।
* severity মানে risk নয়: কী আগে ফিক্স হবে তা ঠিক করে EPSS, CISA KEV ও asset-এর exposure।
* বন্ধ করার আগে প্রতিটি finding-এর দরকার একজন owner, একটি SLA ও যাচাইয়ের প্রমাণ।
