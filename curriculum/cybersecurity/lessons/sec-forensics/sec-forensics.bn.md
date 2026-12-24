---
title: "Digital forensics-এর ভিত্তি: প্রমাণ, hash ও timeline"
objectives:
  - "SHA-256 hash রেকর্ড করে ও আবার মিলিয়ে প্রমাণ করা যে evidence বদলায়নি।"
  - "chain-of-custody রেকর্ড রাখা, যাতে দেখা যায় কে, কখন, কেন evidence হাতে নিয়েছেন।"
  - "order of volatility অনুযায়ী evidence সংগ্রহ করা, যা আগে হারিয়ে যায় তা আগে।"
  - "ফাইলের সময় ও লগ থেকে timeline তৈরি করা এবং ঘড়ি ও time zone-এর সমস্যাসহ সেটিকে প্রশ্ন করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "b'abc'-এর SHA-256 শুরু হয় ba7816bf দিয়ে। একটি মাত্র space যোগ করলেই সম্পূর্ণ আলাদা hash আসে - এই সংবেদনশীলতার কারণেই integrity প্রমাণে hash কাজে লাগে।"
  - question: forensic analyst মূল disk-এ কাজ না করে যাচাই করা কপিতে কাজ করেন কেন?
    options:
      - "কপি পড়তে দ্রুত"
      - "analysis টুল ডেটা বদলে দিতে পারে (এমনকি access time-ও); অক্ষত মূলটি আর তার hash প্রমাণ করে evidence বদলায়নি"
      - "মূলটি সবসময় encrypted থাকে"
      - "মূলটি দেখার অনুমতি নেই"
    explanation: "মূলটি (আদর্শভাবে write blocker-এর মাধ্যমে) সংরক্ষণ করে hash নেওয়া হয়। analyst-রা এমন কপিতে কাজ করেন যার hash মেলে; কপি নষ্ট হলে নতুন একটি বানানো যায়।"
  - question: "rank-গুলো order of volatility মেনে চলে (1 = সবচেয়ে ক্ষণস্থায়ী)। এটি কী প্রিন্ট করে?"
    explanation: "মেশিন বন্ধ করলে memory আর চলমান network-এর অবস্থা উধাও হয়, তাই এগুলো আগে সংগ্রহ করা হয়।"
  - question: chain-of-custody রেকর্ডের উদ্দেশ্য কী?
    options:
      - "evidence encrypted অবস্থায় জমা রাখা"
      - "কে, কখন, কেন, কোন hash-সহ evidence হাতে নিয়েছেন তার প্রত্যেকটি লিখে রাখা, যাতে পরে তার integrity দেখানো যায়"
      - "আক্রমণকারীর IP address-এর তালিকা করা"
      - "hash-এর দরকার ঘুচিয়ে দেওয়া"
    explanation: "প্রতিটি মুহূর্তে evidence কার কাছে ছিল তা দেখাতে না পারলে যে কেউ দাবি করতে পারে সেটি বদলানো হয়েছে - আর রেকর্ডের hash প্রমাণ করে তা হয়নি।"
  - question: "জব্দ করা একটি laptop-এ একটি ফাইলের modification time 09:14, কিন্তু laptop-এর ঘড়ি 7 মিনিট এগিয়ে ছিল এবং UTC+6-এ সেট করা ছিল। পরিবর্তনের আসল UTC সময় কত?"
    options:
      - "09:14 UTC"
      - "03:07 UTC"
      - "03:14 UTC"
      - "15:07 UTC"
    explanation: "আগে ঘড়ির drift ঠিক করুন (09:14 - 7 মিনিট = local 09:07), তারপর UTC+6 থেকে UTC-তে নিন (09:07 - 6 ঘণ্টা = 03:07)। সিস্টেম acquire করার সময় drift ও time zone সবসময় লিখে রাখুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "ডেটা টুকরো টুকরো করে দিলেও একবারে দেওয়ার মতোই একই hash পাওয়া যায়। এ কারণেই অনেক বড় disk image খণ্ডে খণ্ডে hash করা যায়।"
  - question: আপনার working copy-র hash আর custody রেকর্ডের মানের সাথে মিলছে না। এটি আপনাকে কী জানায়?
    options:
      - "ঠিক কোন লাইনটি edit করা হয়েছে"
      - "কে ফাইলটি edit করেছে"
      - "acquire করা ডেটা থেকে এই ডেটা আলাদা, কিন্তু কী বদলেছে, কে বা কেন বদলেছে তা নয়"
      - "কিছুই না, কারণ hash প্রায়ই নিজে নিজে বদলায়"
    explanation: "mismatch কেবল পার্থক্য প্রমাণ করে। ওই কপি ব্যবহার বন্ধ করুন, সংরক্ষিত মূল থেকে নতুন যাচাই করা কপি বানান এবং কী ঘটল তা লিখে রাখুন।"
exercise:
  prompt: >
    স্ক্রিপ্টটির দুটি evidence ফাইলকে acquisition-এর সময় রেকর্ড করা hash-এর সাথে যাচাই করার কথা, কিন্তু এটি প্রতিটি ফাইলকে
    ALTERED বলছে। hashing ঠিক করুন, যাতে custody রেকর্ডে ব্যবহৃত একই algorithm (SHA-256, ছোট হাতের hex) ব্যবহার হয়।
  hint: "রেকর্ড করা hash-গুলো 64টি hex অক্ষর লম্বা - অর্থাৎ SHA-256, MD5 (32 অক্ষর) নয়। hashlib.sha256(...).hexdigest() ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

incident-এর পরে কেউ না কেউ জিজ্ঞেস করেনই: *ঠিক কী ঘটেছিল, আর আপনি কি তা প্রমাণ করতে পারেন?* ম্যানেজমেন্ট জানতে চায় কোন গ্রাহকরা
আক্রান্ত, আইনজীবীরা চান টেকসই প্রমাণ, আর security টিম চায় মূল কারণ। **Digital forensics** হলো digital evidence-এর সযত্ন সংগ্রহ ও
বিশ্লেষণ, যাতে উত্তরটি নির্ভরযোগ্য হয়।

মূল শব্দটি হলো *সযত্ন*। evidence ভঙ্গুর: মেশিন বন্ধ করলে memory হারায়, ফাইল খুললে তার access time বদলাতে পারে, আর লগের একটি নির্দোষ
"পরিষ্কার" ঠিক সেই লাইনটিই মুছে দেয় যেটি দরকার ছিল। আপনি যা বিশ্লেষণ করলেন তা যে সংগ্রহ করা জিনিসের হুবহু একই, সেটি দেখাতে না পারলে
আপনার সিদ্ধান্ত - যত বুদ্ধিদীপ্তই হোক - বাতিল করে দেওয়া যায়। আদালতের মামলার পূর্ণাঙ্গ forensic কাজ করেন প্রশিক্ষিত, প্রায়ই certified
বিশেষজ্ঞরা, তবে প্রতিটি defender ও ডেভেলপারের মূল বিষয়গুলো জানা উচিত, যাতে incident চলাকালে তাঁরা প্রমাণ নষ্ট না করেন।

forensic সংগ্রহ করা হয় কেবল সেসব সিস্টেমে যেগুলো আপনার বা যা পরীক্ষা করার অনুমতি আপনার আছে; অনুমতি ছাড়া অন্যের ডেটা জব্দ বা কপি করা
আপনার দেশের বলবৎ cyber আইনে নিজেই একটি অপরাধ।

## সহজ ব্যাখ্যা

চারটি ধারণা এই ক্ষেত্রের বেশিরভাগটা ধরে রাখে:

**1. hash দিয়ে integrity।** **SHA-256**-এর মতো cryptographic hash যেকোনো পরিমাণ ডেটাকে 64 অক্ষরের একটি আঙুলের ছাপে পরিণত করে। একটি
bit বদলালে ছাপটি পুরোপুরি বদলে যায়। তাই: evidence acquire করার মুহূর্তেই hash করুন, hash-টি লিখে রাখুন, আর প্রতিটি বিশ্লেষণের আগে ও
ফলাফল উপস্থাপনের আগে আবার hash করুন। একই hash = একই ডেটা। (security-র কাজে MD5 ও SHA-1 ভাঙা, কারণ এদের collision বানানো যায়;
SHA-256 ব্যবহার করুন।)

**2. Chain of custody।** প্রতিটি হস্তান্তরের লিখিত রেকর্ড: কে, কখন (UTC), কী করা হলো, কোথায় রাখা হলো, আর সেই মুহূর্তের hash। chain-এর
ফাঁক মানে আস্থার ফাঁক।

**3. Order of volatility।** যা আগে হারায় তা আগে সংগ্রহ করুন (RFC 3227 এই ক্রমটি বর্ণনা করে):

```text
 সবচেয়ে ক্ষণস্থায়ী                                                    সবচেয়ে স্থায়ী
 +-------------+  +----------------+  +-----------+  +--------+  +-------------+  +-----------+
 | CPU cache,  |->| RAM, চলমান     |->| temp file |->| disk   |->| remote log, |->| backup,   |
 | register    |  | process, net   |  | swap      |  | image  |  | SIEM ডেটা   |  | archive   |
 +-------------+  | connection     |  +-----------+  +--------+  +-------------+  +-----------+
                  +----------------+
   সেকেন্ড          power-off পর্যন্ত     মিনিট/ঘণ্টা     সংরক্ষণ করলে বছরের পর বছর
```

এ কারণেই "প্লাগ খুলে reimage করো" হলো ভুল প্রতিক্রিয়া - আপনি memory হারান, যেখানে থাকতে পারে কখনো disk না ছোঁয়া malware, আক্রমণকারীর
network connection আর decrypted key।

**4. Timeline বিশ্লেষণ।** আপনি প্রতিটি artefact-কে একটি UTC timeline-এ বসান: ফাইলের সময় (modified, accessed, changed / created - প্রায়ই
MAC times বলা হয়), লগের entry, ইমেইল header, browser history। তারপর প্রশ্ন করেন কোনটি আগে ঘটেছে আর কোনটি কিসের কারণ। ঘড়ি মিথ্যা বলে:
সংগ্রহের সময় প্রতিটি সিস্টেমের time zone ও clock drift লিখে রাখুন।

## বাস্তব জীবনের উপমা

অপরাধস্থলের একজন তদন্তকারীর কথা ভাবুন। বৃষ্টিতে পায়ের ছাপ (RAM) আগে ছবি তোলা হয়, কারণ এক ঘণ্টায় মুছে যাবে; আসবাব (disk) অপেক্ষা করতে
পারে। প্রতিটি জিনিস যায় label-সহ সিল করা, নম্বর দেওয়া ব্যাগে - কে সংগ্রহ করলেন, কখন, স্বাক্ষর - আর ব্যাগ হাতবদল হলেই label-এ আবার সই হয়।
সিল ভাঙা থাকলে আদালত জিনিসটি প্রত্যাখ্যান করতে পারে। SHA-256 hash হলো এমন এক digital সিল যা যে কেউ যাচাই করতে পারে, আর
chain-of-custody ফর্মটি হলো label।

## কোড উদাহরণ

acquisition-এর সময় evidence hash করুন, custody লগে লিখুন, আর বিশ্লেষণের আগে কপিগুলো যাচাই করুন।

```python
import hashlib
import json

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

# 1. Acquisition: copy the evidence and hash it immediately
evidence = b"Dec 23 02:14:09 web1 sshd[907]: Accepted password for root from 203.0.113.50 port 50133 ssh2\n"
acquired = sha256(evidence)

# 2. Chain of custody: every hand-over is written down with the hash
custody = [
    {"utc": "2026-12-23T03:15:00Z", "who": "Rina (IR lead)", "action": "copied auth.log from web1", "sha256": acquired},
    {"utc": "2026-12-23T04:02:00Z", "who": "Tamim (analyst)", "action": "received copy for analysis", "sha256": acquired},
]
print(json.dumps(custody[0], indent=1))

# 3. Verification: before analysis, and before the evidence is presented
working_copy = evidence
edited_copy = evidence.replace(b"203.0.113.50", b"198.51.100.23")   # someone "tidied" the log

for label, data in [("working copy", working_copy), ("edited copy", edited_copy)]:
    digest = sha256(data)
    status = "MATCH" if digest == custody[-1]["sha256"] else "MISMATCH - do not trust this copy"
    print(f"{label:<12} {digest[:16]}... {status}")
```

আউটপুট:

```text
{
 "utc": "2026-12-23T03:15:00Z",
 "who": "Rina (IR lead)",
 "action": "copied auth.log from web1",
 "sha256": "90e3fd3b0359ca4288ac8e9cd26c7c827d0b07e288c49eb382895566271d9202"
}
working copy 90e3fd3b0359ca42... MATCH
edited copy  bad72153bb035b9c... MISMATCH - do not trust this copy
```

আসল ফাইল খণ্ডে খণ্ডে hash করুন, যাতে 500 GB-র disk image পুরোটা memory-তে আঁটাতে না হয়। Python 3.11 থেকে `hashlib.file_digest`
কাজটি আপনার হয়ে করে দেয়:

```python norun
import hashlib

with open("disk.img", "rb") as f:          # needs a real file, so not run here
    print(hashlib.file_digest(f, "sha256").hexdigest())
```

## ধাপে ধাপে বিশ্লেষণ

1. `sha256()` কাজ করে **bytes** নিয়ে। লেখা আগে encode করতে হয়; ভিন্ন encoding বা line ending (`\r\n` বনাম `\n`) ভিন্ন hash দেয় - তাই
   সবসময় ঠিক মূল byte-গুলো hash করুন, "পরিষ্কার করা" সংস্করণ কখনো নয়।
2. hash হিসাব হয় **acquisition-এর সময়ই**, কেউ evidence খোলার আগে, এবং custody রেকর্ডে লেখা হয়।
3. প্রতিটি custody entry-তে hash-টি আবার থাকে। দুটি entry না মিললে আপনি ঠিক জানবেন কোন দুই হস্তান্তরের মাঝে evidence বদলেছে।
4. বিশ্লেষণের আগে কপিটি আবার hash করে শেষ রেকর্ড করা মানের সাথে মেলানো হয়। edit করা কপিতে শুধু একটি IP address বদলেছে, তবু তার
   আঙুলের ছাপ পুরো আলাদা - কারচুপি স্পষ্ট।
5. mismatch আপনাকে বলে না *কী* বদলেছে, শুধু বলে *কিছু একটা* বদলেছে। তখন আপনি সংরক্ষিত মূলে ফিরে গিয়ে নতুন, যাচাই করা কপি বানান।

## আরেকটি উদাহরণ

hash evidence ফাইলকে রক্ষা করে, কিন্তু **custody রেকর্ডটিকে** রক্ষা করবে কে? কেউ পুরোনো কোনো entry নতুন করে লিখে দিতে পারে। একটি উত্তর
হলো **hash chain**: প্রতিটি entry তার আগের entry-র hash রাখে, তাই অতীতে কিছু বদলালে তার পরের সংযোগটি ভেঙে যায়।

```python
import hashlib
import json

def entry_hash(entry):
    text = json.dumps(entry, sort_keys=True)          # same entry, same text
    return hashlib.sha256(text.encode()).hexdigest()

def add(chain, who, action):
    previous = entry_hash(chain[-1]) if chain else "start"
    chain.append({"who": who, "action": action, "previous": previous})

def first_broken_link(chain):
    for number in range(1, len(chain)):
        if chain[number]["previous"] != entry_hash(chain[number - 1]):
            return number + 1                         # entries are counted from 1
    return None

chain = []
add(chain, "Rina", "copied auth.log from web1")
add(chain, "Tamim", "received the copy")
add(chain, "Nadia", "analysed the copy")
print("broken at entry:", first_broken_link(chain))

chain[0]["who"] = "Someone else"                      # history is rewritten
print("broken at entry:", first_broken_link(chain))
```

এখানে নতুন যা আছে:

* প্রথমবার প্রিন্ট হয় `broken at entry: None`: প্রতিটি entry তার আগেরটির সাথে একমত।
* পুরোনো নাম বদলানোর পর প্রিন্ট হয় `broken at entry: 2`, কারণ entry 2 এখনো মূল entry 1-এর hash মনে রেখেছে।
* `sort_keys=True` গুরুত্বপূর্ণ। একই ডেটা সবসময় একই লেখায় রূপ নিতে হবে, নইলে অকারণেই hash আলাদা হয়ে যাবে।
* শুধু chain **শেষ** entry-কে রক্ষা করে না, আর যিনি পুরো রেকর্ড edit করতে পারেন তিনি প্রতিটি সংযোগ আবার হিসাব করে নিতে পারেন। সর্বশেষ
  hash-এর একটি কপি অন্য কোথাও রাখুন, যেমন স্বাক্ষরিত একটি নোটে বা দ্বিতীয় একজনের কাছে।

## সাধারণ ভুলগুলো

* **মূলটি বিশ্লেষণ করা** - আপনার চালানো প্রতিটি টুল সেটি বদলে দিতে পারে।
* evidence খোলা, কপি করে ঘোরানো বা "গোছানোর" পরে **দেরিতে hash করা**।
* নতুন evidence-এর কাজে **MD5 বা SHA-1 ব্যবহার**; SHA-256 ব্যবহার করুন (অনেক টিম বাড়তি নিশ্চয়তার জন্য দুটি hash রাখে)।
* **আগে reboot বা shut down করা** এবং memory, process ও network-এর অবস্থা হারানো।
* ভিন্ন মেশিনের timeline মেলানোর সময় **time zone ও clock drift উপেক্ষা করা**।
* **লিখে না রাখা ধাপ।** custody রেকর্ড বা case note-এ না থাকলে ঘটনাটি ঘটেনি বলেই ধরা হয়।
* **তাড়াহুড়ো করে সিদ্ধান্তে পৌঁছানো।** ফাইলের timestamp বলে কখন বদলেছে, কে বদলেছে তা নয় - আক্রমণকারী timestamp-ও বদলাতে পারে। স্বাধীন
  উৎস (কেন্দ্রীয় লগ, network রেকর্ড) দিয়ে মিলিয়ে নিন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। শুধু নিজের তৈরি লেখা ও ফাইল ব্যবহার করুন।

1. **আঙুলের ছাপ।** `b"hello"`-র SHA-256-এর প্রথম 8টি অক্ষর প্রিন্ট করুন। *প্রত্যাশিত:* `2cf24dba`।
2. **একটি অক্ষর।** `b"hello"` ও `b"Hello"`-র পুরো hash `==` দিয়ে তুলনা করে ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `False`।
3. **ঘড়ি ঠিক করুন।** UTC+6-এ সেট করা একটি laptop 3 মিনিট পিছিয়ে ছিল, আর একটি event-এর সময় দেখাচ্ছে 14:00। আসল UTC সময় বের করুন।
   *প্রত্যাশিত:* `08:03`।

custody রেকর্ডে যেমন লিখতেন, তেমনি করে প্রতিটি ধাপ কাজ করতে করতেই লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

নিজের কিছু ফাইলের (ছবি বা নোট) একটি ফোল্ডার নিন। এমন একটি স্ক্রিপ্ট লিখুন যা ফোল্ডারটি ঘুরে প্রতিটি ফাইলের জন্য
`<sha256>  <relative path>` প্রিন্ট করে (`sha256sum` যে format ব্যবহার করে) এবং আউটপুটটি manifest হিসেবে সেভ করে। একটি ফাইলের একটি byte
বদলান, একটি নতুন ফাইল যোগ করুন, আরেকটি মুছুন, তারপর স্ক্রিপ্টটি বাড়িয়ে ফোল্ডারকে manifest-এর সাথে মিলিয়ে OK / TAMPERED / MISSING /
UNEXPECTED জানান। সবশেষে manifest-টির জন্যই এক সারির একটি chain-of-custody রেকর্ড পূরণ করুন।

## সারসংক্ষেপ

* acquisition-এর সময় SHA-256 দিয়ে evidence hash করুন আর প্রতিবার ব্যবহারের আগে আবার যাচাই করুন; একটি bit বদলালেই hash বদলায়।
* chain-of-custody রেকর্ড প্রতিটি হস্তান্তর সময়, ব্যক্তি, কাজ ও hash-সহ লিখে রাখে।
* order of volatility মেনে সংগ্রহ করুন: disk-এর আগে memory ও চলমান অবস্থা, backup-এর আগে disk।
* যাচাই করা কপিতে কাজ করুন; মূলটি অক্ষত রাখুন।
* UTC-তে timeline বানান, drift ঠিক করুন, আর সিদ্ধান্ত টানার আগে artefact-গুলো মিলিয়ে নিন।
