---
title: "Logging, monitoring ও detection rule"
objectives:
  - "একটি অ্যাপ্লিকেশনকে কোন কোন security event লগ করতে হবে - আর কোন ডেটা লগে কখনো আসা চলবে না - তা ঠিক করা।"
  - "sshd ধাঁচের authentication লগের লাইন পড়া এবং রেগুলার এক্সপ্রেশন দিয়ে ইউজার, source IP ও ফলাফল বের করা।"
  - "threshold আর time window-ভিত্তিক detection rule লেখা, যেমন \"W সেকেন্ডের মধ্যে একই IP থেকে N-টি ব্যর্থ লগইন\"।"
  - "alert fatigue ব্যাখ্যা করা এবং rule এমনভাবে tune করা যাতে alert বিরল, নির্দিষ্ট ও করণীয়-সহ হয়।"
quiz:
  - question: নিচের কোন তথ্যটি অ্যাপ্লিকেশন লগে কখনোই লেখা যাবে না?
    options:
      - "ব্যর্থ লগইনের ইউজারনেম"
      - "রিকোয়েস্টের source IP address"
      - "ব্যবহারকারীর টাইপ করা পাসওয়ার্ড, কিংবা পুরো session token"
      - "UTC-তে timestamp"
    explanation: "লগ অনেকে পড়ে এবং অনেক সিস্টেমে কপি হয়। লগে পাসওয়ার্ড বা সচল token থাকলে লগের প্রতিটি পাঠক সম্ভাব্য account-চোর হয়ে যায়। লগইন ব্যর্থ হয়েছে সেটুকু লিখুন, secret-টি কখনো নয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "most_common(1) সবচেয়ে ঘন ঘন আসা একটি মাত্র আইটেমকে (item, count) tuple হিসেবে একটি লিস্টে ফেরত দেয়; [0] সেই tuple-টি নেয়।"
  - question: "একটি rule সবচেয়ে নতুন event-এ (t=140) শেষ হওয়া 60 সেকেন্ডের window-এর ভেতরের ব্যর্থতা গোনে। এটি কী প্রিন্ট করে?"
    explanation: "140-এর চেয়ে বড়জোর 60 সেকেন্ড পুরোনো event-গুলোই টিকে থাকে, তাই 0, 20 ও 50 window থেকে বাদ পড়ে।"
  - question: "আপনার SOC দিনে 4,000টি \"failed login\" alert পায় এবং analyst-রা সেগুলো উপেক্ষা করা শুরু করেছেন। সবচেয়ে ভালো প্রথম পদক্ষেপ কী?"
    options:
      - "alert rule-টি মুছে দেওয়া, যাতে কেউ বিরক্ত না হয়"
      - "rule tune করা: অল্প সময়ের মধ্যে একই উৎস থেকে কয়েকটি ব্যর্থতায় alert দেওয়া, আর পরে সফল লগইন হলে severity বাড়ানো"
      - "আরও বেশি লোকের কাছে alert পাঠানো"
      - "ডিস্কের জায়গা বাঁচাতে authentication logging বন্ধ করা"
    explanation: "alert fatigue সারে rule-কে নির্দিষ্ট ও করণীয়-সহ করলে, দৃষ্টি সরিয়ে ফেললে নয়। কাঁচা লগ রেখে দিন; alert বাজুক শুধু সেই প্যাটার্নে যেখানে মানুষের দরকার।"
  - question: সার্ভারের কেন UTC-তে (অথবা স্পষ্ট offset-সহ) timestamp লগ করা উচিত?
    options:
      - "UTC timestamp ছোট হয়"
      - "যাতে ভিন্ন time zone-এর সার্ভারের event-গুলো একটি সঠিক timeline-এ সাজানো যায়"
      - "কারণ লগে local time বেআইনি"
      - "UTC লগকে encrypt করে"
    explanation: "তদন্তের সময় আপনি অনেক মেশিনের লগ একত্র করেন। সময়ের একটি সাধারণ মাপকাঠি না থাকলে কোনটি আগে ঘটেছে তা অনুমানের বিষয় হয়ে যায়।"
  - question: ঢাকার একটি সার্ভার তার local time ও offset-সহ একটি ব্যর্থ লগইন লগ করে। এটি কী প্রিন্ট করে?
    explanation: "+06:00 মানে local ঘড়ি UTC থেকে ছয় ঘণ্টা এগিয়ে, তাই ঢাকার 08:14 হলো UTC-তে 02:14।"
  - question: "নিচের কোনটি সবচেয়ে বেশি অগ্রাধিকার পাওয়া উচিত?"
    options:
      - "09:00-এ পরিচিত একজন ব্যবহারকারীর একটি ব্যর্থ লগইন"
      - "এক IP থেকে ত্রিশটি ব্যর্থ লগইন, সবই আটকে গেছে"
      - "এক IP থেকে ত্রিশটি ব্যর্থ লগইনের পর একটি admin account-এ সফল লগইন"
      - "একজন ব্যবহারকারীর তাঁর স্বাভাবিক ঠিকানা থেকে সফল লগইন"
    explanation: "শুধু ব্যর্থতা মানে চেষ্টা হয়েছে। তার পরের সফলতা ইঙ্গিত দেয় চেষ্টাটি কাজে লেগেছে, তাও এমন account-এ যা সবচেয়ে বেশি ক্ষতি করতে পারে।"
exercise:
  prompt: >
    `safe_event(event)` সম্পূর্ণ করুন, যাতে এটি event ডিকশনারির এমন একটি কপি ফেরত দেয় যেখানে প্রতিটি সংবেদনশীল field
    (`password`, `token`, `secret`, `api_key`, `authorization`)-এর জায়গায় `[REDACTED]` লেখা থাকে। বাকি field-গুলো যেমন
    আছে তেমনই থাকবে, আর মূল ডিকশনারি বদলানো যাবে না।
  hint: "একটি নতুন dict বানান: {k: ('[REDACTED]' if k.lower() in SENSITIVE else v) for k, v in event.items()}। মান নয়, key যাচাই করুন - 'password_reset' একটি নিরীহ event-এর নাম।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি গুরুতর breach রিপোর্টে একই দুঃখের বাক্য থাকে: *"কেউ টের পাওয়ার আগে আক্রমণকারী কয়েক সপ্তাহ ভেতরে ছিল।"*
প্রতিরোধ কখনো কখনো ব্যর্থ হবেই - পাসওয়ার্ড আবার ব্যবহার হয়, কোনো dependency-তে নতুন CVE আসে, কোনো ডেভেলপার একটি bucket ভুলভাবে
configure করেন। ঘটনাটি ছোট থাকবে নাকি বিপর্যয় হবে তা ঠিক করে **আপনি কত দ্রুত টের পান**। আপনি শুধু তাই টের পেতে পারেন যা লিখে
রাখেন, আর লিখে রাখেন শুধু তাই যা লিখে রাখার পরিকল্পনা করেছিলেন।

এ কারণেই OWASP তার Top 10-এ *Logging and Alerting Failures* রেখেছে: যে অ্যাপ্লিকেশন ব্যর্থ লগইন, permission প্রত্যাখ্যান ও admin-এর
কাজ লগ করে না সেটি অন্ধ, আর যে অ্যাপ্লিকেশন সবকিছু লগ করে কিন্তু কখনো alert দেয় না সেটিও সমান অন্ধ - দশ লাখ লাইন কেউ হাতে পড়ে
না। এই লেসনে আপনি দুটি দিকই শিখবেন: **কী লগ করবেন** এবং **লগকে কীভাবে এমন অল্প কিছু alert-এ রূপ দেবেন যা নিয়ে একজন মানুষ কাজ
করতে পারেন**।

সব উদাহরণে documentation-এর জন্য সংরক্ষিত IP address (`203.0.113.x`, `198.51.100.x`, RFC 5737 অনুযায়ী) এবং আপনার নিজের নমুনা
ডেটা ব্যবহার করা হয়েছে। শুধু সেসব সিস্টেমের লগই বিশ্লেষণ করুন যেগুলো আপনার বা যা monitor করার অনুমতি আপনার আছে।

## সহজ ব্যাখ্যা

**লগ** হলো event-এর একটি append-only ডায়েরি: *কে* *কী* করল, *কখন*, *কোথা থেকে*, আর *অনুমতি পেল কি না*।

**এই security event-গুলো লগ করুন:**

* Authentication: লগইন সফল ও ব্যর্থ, logout, MFA ব্যর্থতা, পাসওয়ার্ড reset চাওয়া/সম্পন্ন, account lockout।
* Authorisation: access প্রত্যাখ্যান (403), অন্য ব্যবহারকারীর ডেটায় পৌঁছানোর চেষ্টা।
* Admin ও বেশি গুরুত্বের কাজ: role পরিবর্তন, refund, ডেটা export, configuration পরিবর্তন।
* আক্রমণের মতো দেখায় এমন input validation ব্যর্থতা, আর অপ্রত্যাশিত সার্ভার error।

**প্রতিটি entry-তে লাগবে:** UTC timestamp, event-এর ধরন, user id (অথবা "anonymous"), source IP, resource, ফলাফল, এবং একটি request বা
correlation id, যাতে একটি রিকোয়েস্টকে কয়েকটি সার্ভিস জুড়ে অনুসরণ করা যায়। প্রতি লাইনে একটি JSON object-এর মতো গোছানো format
খোলা লেখার চেয়ে অনেক সহজে সার্চ করা যায়।

**কখনো লগ করবেন না:** পাসওয়ার্ড (ভুল পাসওয়ার্ডও নয় - একটি টাইপো প্রায়ই আসল পাসওয়ার্ড থেকে মাত্র এক অক্ষর দূরে), session id,
access বা refresh token, API key, পুরো card number, এবং দরকারের চেয়ে বেশি ব্যক্তিগত ডেটা। কোনো মান secret হলে লিখুন *সেটি ছিল*
(`"token": "[REDACTED]"`), মানটি কখনো নয়।

**Monitoring** হলো লগ স্বয়ংক্রিয়ভাবে পড়া। **detection rule** একটি ছোট প্রোগ্রাম যা বলে "এই প্যাটার্ন দেখা দিলে alert দাও"। সবচেয়ে
প্রচলিত গঠন হলো **threshold + window + group-by**: একই IP থেকে (group-by) 60 সেকেন্ডের মধ্যে (window) 5টি ব্যর্থ লগইন
(threshold)।

```text
   app / sshd / firewall          log pipeline              detection             মানুষ
  +---------------------+     +-------------------+     +---------------+     +-----------+
  | Failed password ... | --> | সংগ্রহ, parse,    | --> | rule: >=4 fail| --> | on-call   |
  | Accepted key ...    |     | UTC + host যোগ    |     | per IP / 60 s |     | analyst   |
  +---------------------+     +-------------------+     +---------------+     +-----------+
         events                 কেন্দ্রীয় storage         alert (অল্প!)        সিদ্ধান্ত
```

## বাস্তব জীবনের উপমা

ঢাকার কোনো আবাসিক ভবনের নিরাপত্তারক্ষীর কথা ভাবুন। **ভিজিটর খাতা** হলো লগ: নাম, ফ্ল্যাট নম্বর, ঢোকার সময়, বের হওয়ার সময়। সারাদিন
কেউ খাতাটি বারবার পড়ে না - তাতে কোনো লাভ নেই। বরং রক্ষীর মাথায় কয়েকটি সহজ নিয়ম থাকে: "একই অচেনা লোক দশ মিনিটে পাঁচটি আলাদা
ফ্ল্যাটে যেতে চাইল" অথবা "রাত 3টায় কেউ সই না করেই ঢুকল" - আর কেবল *তখনই* তিনি ম্যানেজারকে ফোন করেন। প্রতিটি অতিথির জন্য ফোন করলে
ম্যানেজার ফোন ধরাই বন্ধ করে দিতেন। এটাই **alert fatigue**, আর এ কারণেই ভালো rule নির্দিষ্ট হয়।

## কোড উদাহরণ

sshd ধাঁচের authentication লগের জন্য একটি ছোট detector। এটি প্রতিটি লাইন parse করে, IP অনুযায়ী সাম্প্রতিক ব্যর্থতাগুলো রাখে,
window-এর ভেতরে কোনো IP threshold ছুঁলে একবার alert দেয়, আর সেই IP-ই পরে সফলভাবে লগইন করলে মাত্রা বাড়ায় - পাসওয়ার্ড অনুমান কাজে
লেগেছে তার চিরচেনা লক্ষণ।

```python
import re
from collections import defaultdict
from datetime import datetime

AUTH_LOG = """\
Dec 23 02:14:01 web1 sshd[901]: Failed password for invalid user admin from 203.0.113.50 port 50122 ssh2
Dec 23 02:14:03 web1 sshd[901]: Failed password for invalid user admin from 203.0.113.50 port 50124 ssh2
Dec 23 02:14:04 web1 sshd[903]: Failed password for root from 203.0.113.50 port 50126 ssh2
Dec 23 02:14:06 web1 sshd[905]: Failed password for root from 203.0.113.50 port 50130 ssh2
Dec 23 02:14:09 web1 sshd[907]: Accepted password for root from 203.0.113.50 port 50133 ssh2
Dec 23 08:30:12 web1 sshd[1220]: Accepted publickey for rina from 198.51.100.23 port 61001 ssh2
Dec 23 09:02:44 web1 sshd[1301]: Failed password for nadia from 198.51.100.40 port 40211 ssh2
"""

LINE = re.compile(
    r"^(?P<ts>\w{3} [ \d]\d \d\d:\d\d:\d\d) \S+ sshd\[\d+\]: "
    r"(?P<result>Failed|Accepted) (?P<method>password|publickey) for "
    r"(?:invalid user )?(?P<user>\S+) from (?P<ip>\S+) port \d+"
)
THRESHOLD = 4      # failures ...
WINDOW = 60        # ... within this many seconds

failures = defaultdict(list)   # ip -> datetimes of recent failures
alerted = set()

for line in AUTH_LOG.splitlines():
    m = LINE.match(line)
    if not m:
        continue                                   # not an auth line we understand
    when = datetime.strptime("2026 " + m["ts"], "%Y %b %d %H:%M:%S")
    ip = m["ip"]
    if m["result"] == "Failed":
        recent = [t for t in failures[ip] if (when - t).total_seconds() <= WINDOW]
        recent.append(when)
        failures[ip] = recent
        if len(recent) >= THRESHOLD and ip not in alerted:
            alerted.add(ip)
            print(f"ALERT brute force: {len(recent)} failures from {ip} by {when:%H:%M:%S}")
    elif ip in alerted:
        print(f"CRITICAL: {m['user']} logged in from {ip} after a brute-force alert at {when:%H:%M:%S}")
```

আউটপুট:

```text
ALERT brute force: 4 failures from 203.0.113.50 by 02:14:06
CRITICAL: root logged in from 203.0.113.50 after a brute-force alert at 02:14:09
```

## ধাপে ধাপে বিশ্লেষণ

1. **অনুমান নয়, parse করুন।** রেগুলার এক্সপ্রেশনটি দরকারি প্রতিটি অংশের নাম দেয় (`ts`, `result`, `user`, `ip`)।
   `(?:invalid user )?` "for root" এবং "for invalid user admin" দুটিই সামলায় - দ্বিতীয়টির মানে account-টি আদৌ নেই, যা
   স্বয়ংক্রিয় অনুমানের জোরালো ইঙ্গিত।
2. **বাদ পড়া বছরটি যোগ করুন।** চিরায়ত syslog লাইনে বছর ও time zone থাকে না। আসল pipeline ingest করার সময় দুটিই যোগ করে; এখানে
   আমরা সামনে 2026 জুড়ে দিয়েছি। ঠিক এ কারণেই লেসনটি UTC-তে ISO 8601 timestamp লগ করতে বলে।
3. **Sliding window।** প্রতিটি ব্যর্থতায় আমরা একই IP-র শুধু সেই ব্যর্থতাগুলো রাখি যেগুলো বড়জোর `WINDOW` সেকেন্ড পুরোনো, তারপর
   নতুনটি যোগ করি। পুরোনোগুলো ঝরে যায়, তাই এক সপ্তাহে ছড়ানো দশটি টাইপো কখনো alert হয়ে ওঠে না।
4. **একবারই alert।** `alerted` সেটটি চতুর্থ, পঞ্চম ও পঞ্চাশতম ব্যর্থতায় rule-কে আবার বাজতে দেয় না। একটি ঘটনায় একটি alert,
   বন্যা নয়।
5. **Correlate করুন।** সদ্য brute force করা IP থেকে একটি সফল লগইন ব্যর্থতাগুলোর চেয়ে অনেক বেশি গুরুত্বপূর্ণ, তাই সেটি উঁচু
   severity (`CRITICAL`) পায়। 09:02-এ Nadia-র একটিমাত্র টাইপোতে কিছুই হয় না - এটাই সঠিক আচরণ।

## আরেকটি উদাহরণ

ওপরের detector লগইন নজরে রেখেছিল। যে আক্রমণকারী ইতিমধ্যে লগইন করে ফেলেছে সে আলাদা ধরনের ছাপ রাখে: সে অন্যের রেকর্ড খোলার চেষ্টা
করে। এই rule গোছানো JSON লগের লাইন পড়ে এবং একজন ব্যবহারকারী **কয়েকটি আলাদা** রেকর্ডে প্রত্যাখ্যাত হলে alert দেয়।

```python
import json
from collections import defaultdict

APP_LOG = """\
{"ts": "2026-12-23T03:00:01Z", "user": "u17", "path": "/orders/501", "status": 200}
{"ts": "2026-12-23T03:00:05Z", "user": "u17", "path": "/orders/502", "status": 403}
{"ts": "2026-12-23T03:00:06Z", "user": "u17", "path": "/orders/503", "status": 403}
{"ts": "2026-12-23T03:00:07Z", "user": "u22", "path": "/orders/777", "status": 403}
{"ts": "2026-12-23T03:00:08Z", "user": "u22", "path": "/orders/777", "status": 403}
{"ts": "2026-12-23T03:00:09Z", "user": "u22", "path": "/orders/777", "status": 403}
not a json line
{"ts": "2026-12-23T03:00:12Z", "user": "u17", "path": "/orders/504", "status": 403}
"""

denied = defaultdict(set)      # user -> different paths that were refused
alerted = set()
bad_lines = 0

for line in APP_LOG.splitlines():
    try:
        event = json.loads(line)
    except json.JSONDecodeError:
        bad_lines += 1
        continue
    if event["status"] != 403:
        continue
    user = event["user"]
    denied[user].add(event["path"])
    if len(denied[user]) >= 3 and user not in alerted:
        alerted.add(user)
        print(f"ALERT probing: {user} refused on {len(denied[user])} records at {event['ts']}")

print("unreadable lines:", bad_lines)
```

এখানে নতুন যা আছে:

* **JSON lines** থাকলে কোনো রেগুলার এক্সপ্রেশন রক্ষণাবেক্ষণ করতে হয় না: প্রতিটি field-এর নাম আগে থেকেই আছে।
* rule-টি `set` দিয়ে **আলাদা আলাদা** রেকর্ড গোনে। `u22` একই order-এ তিনবার প্রত্যাখ্যাত হয়েছে, হয়তো কোনো পেজ নিজে নিজে reload
  হচ্ছে, তাই কিছু বাজে না। `u17` তিনটি আলাদা order-এ প্রত্যাখ্যাত, যা id অনুমান করার মতো দেখায়।
* একমাত্র alert-টি হলো `ALERT probing: u17 refused on 3 records at 2026-12-23T03:00:12Z`।
* ভাঙা একটি লাইন যেন detector থামিয়ে না দেয়, তবে সেটি চুপচাপ ফেলে না দিয়ে **গোনা** হয়। শেষ লাইনে প্রিন্ট হয়
  `unreadable lines: 1`, আর এই সংখ্যা হঠাৎ বেড়ে গেলে সেটি আলাদাভাবে খতিয়ে দেখার মতো।
* এই ছোট সংস্করণে কোনো time window নেই। আসল ট্রাফিকে ধারণাটি ব্যবহারের আগে একটি যোগ করুন।

## সাধারণ ভুলগুলো

* **secret লগ করা।** request body লগ করা middleware, যা `{"password": "..."}` সোজা লগে ঢেলে দেয়। key দেখে redact করুন।
* **time zone না থাকা।** UTC আর UTC+6-এর সার্ভার মেশালে মনে হয় আক্রমণকারী পৌঁছানোর আগেই কাজ করেছে।
* **অনন্তকাল গোনা।** window ছাড়া rule ("মোট 5টি ব্যর্থতা") প্রতিটি পুরোনো account-এ alert দেয়। ঠিক এই বাগটি আপনি একটি চ্যালেঞ্জে
  ঠিক করবেন।
* **সবকিছুতে alert।** হাজার হাজার কম গুরুত্বের alert analyst-দের "dismiss" চাপতে অভ্যস্ত করে। প্রতিটি alert-এর বলা উচিত: কী ঘটেছে,
  আমরা কতটা নিশ্চিত, এবং analyst-এর পরের কাজ কী।
* **আক্রমণকারী বদলাতে পারে এমন লগ।** লগ শুধু আক্রান্ত সার্ভারেই থাকলে আক্রমণকারী তা মুছে ফেলে। সীমিত access-এর একটি কেন্দ্রীয়
  append-only store-এ পাঠিয়ে দিন।
* **rule পরীক্ষা না করা।** চ্যালেঞ্জের টেস্টের মতো জানা ভালো ও জানা খারাপ নমুনা লগ খাইয়ে দেখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। শুধু নিজের নমুনা ডেটা ব্যবহার করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **উৎস ধরে গুনুন।** `Counter` দিয়ে `["198.51.100.7", "203.0.113.5", "198.51.100.7"]` গুনে সবচেয়ে বেশি আসা address ও তার সংখ্যা
   প্রিন্ট করুন। *প্রত্যাশিত:* `('198.51.100.7', 2)`।
2. **card number ঢেকে দিন।** `mask(card)` লিখুন যা শেষ চারটি বাদে প্রতিটি অক্ষরকে `*` করে দেয়, আর বানানো নম্বর
   `"4111111111111111"` দিয়ে কল করুন। *প্রত্যাশিত:* `************1111`।
3. **মুহূর্তটি খুঁজুন।** একটি rule-এর দরকার 60 সেকেন্ডের মধ্যে 4টি ব্যর্থতা। ব্যর্থতাগুলো আসে `0, 10, 20, 100, 105, 110, 115`
   সেকেন্ডে। rule-টি প্রথম কোন সেকেন্ডে বাজে তা প্রিন্ট করুন। *প্রত্যাশিত:* `115`।

প্রতিটি rule-এর জন্য এমন একটি নমুনা রাখুন যাতে সেটি অবশ্যই বাজবে, আর একটি যাতে কিছুতেই বাজবে না।

## ছোট অ্যাসাইনমেন্ট

ওপরের লগটি নিয়ে detector-এ দ্বিতীয় একটি rule যোগ করুন: **password spraying** - পাঁচ মিনিটের মধ্যে একটি IP *তিন বা ততোধিক আলাদা
ইউজারনেমে* ব্যর্থ হচ্ছে (lockout এড়াতে আক্রমণকারী অনেক account-এ একটি প্রচলিত পাসওয়ার্ড চেষ্টা করে)। এমন ছয়টি নমুনা লগ লাইন লিখুন
যাতে এটি বাজা উচিত আর চারটি যাতে বাজা উচিত নয়, এবং প্রতিটি IP-র জন্য কোন rule বেজেছে তা প্রিন্ট করুন। তারপর প্রতিটি rule বাজলে
analyst-এর কী করা উচিত তা দুই বাক্যে লিখুন।

## সারসংক্ষেপ

* authentication, authorisation ব্যর্থতা, admin-এর কাজ ও error লগ করুন - UTC সময়, ইউজার, IP, ফলাফল ও request id-সহ - সম্ভব হলে
  গোছানো JSON lines হিসেবে।
* পাসওয়ার্ড, token, key বা card number কখনো লগ করবেন না; field-এর নাম দেখে redact করুন।
* detection rule সাধারণত threshold + time window + group-by key, আর একটি ঘটনায় একবারই alert দেওয়া উচিত।
* সম্পর্কিত event (ব্যর্থতার পর সফলতা) একক event-এর চেয়ে বেশি severity পাওয়ার যোগ্য।
* নির্দিষ্ট, পরীক্ষিত ও করণীয়-সহ rule দিয়ে alert fatigue সামলান - logging বন্ধ করে কখনো নয়।
