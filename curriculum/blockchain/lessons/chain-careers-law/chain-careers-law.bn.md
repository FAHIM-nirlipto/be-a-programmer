---
title: "Blockchain কাজে ক্যারিয়ার, আইন ও নৈতিকতা"
objectives:
  - blockchain-এর role-গুলোকে দক্ষতার সাথে মেলানো এবং লক্ষ্য হিসেবে একটি বেছে নেওয়া।
  - বড় বড় দাবি না করে সতর্ক কাজের প্রমাণ দেয় এমন portfolio বানানো।
  - developer-দের লক্ষ্য করে চালানো প্রচলিত চাকরি ও বিনিয়োগ প্রতারণা চিনতে পারা।
  - virtual currency বিষয়ে Bangladesh Bank-এর প্রকাশিত অবস্থান তারিখসহ বলা, আর পরিবর্তন কীভাবে যাচাই করতে হয় তা জানা।
  - কখন আইনজীবীর পরামর্শ নিতে হবে আর কখন কাজ ফিরিয়ে দিতে হবে তা ঠিক করা।
quiz:
  - question: কোন portfolio item একজন নিয়োগকর্তাকে সবচেয়ে বেশি জানায়?
    options:
      - "একটি wallet-এর screenshot"
      - "mainnet-এ আপনার চালু করা বিশটি token-এর তালিকা, প্রতিটির holder সংখ্যা আর trading volume-সহ"
      - "README, invariant, gas report আর জানা সীমাবদ্ধতাসহ testnet-এ টেস্ট করা একটি contract"
      - "expert লেখা একটি certificate"
    explanation: এটি যাচাই করা যায়, আর আপনি ব্যর্থতা নিয়ে কীভাবে ভাবেন তা দেখায়।
  - question: একজন "recruiter" একটি repository পাঠিয়ে interview-এর আগে সেটি আপনার কম্পিউটারে রান করতে বললেন। সবচেয়ে ভালো প্রথম পদক্ষেপ কী?
    options:
      - "আপনার মূল মেশিনে রান করবেন না। official সাইট থেকে কোম্পানিটি যাচাই করুন, কোড পড়ুন, আর এগোলে key নেই এমন একটি আলাদা মেশিন ব্যবহার করুন"
      - "দ্রুত রান করুন, কারণ দেরিতে উত্তর দেওয়া অপেশাদার দেখায়"
      - "যে laptop-এ আপনার wallet আছে সেখানে রান করুন, কারণ blockchain-এর কাজে wallet লাগে, তবে প্রোগ্রাম চালু হওয়ামাত্র ইন্টারনেট বিচ্ছিন্ন করুন"
    explanation: ভুয়া interview task দিয়ে key আর password চুরি করা হয়। package install করাই কোড execute করতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "\"guaranteed প্রতি মাসে 20%\" হলে এক বছরে টাকা প্রায় নয় গুণ হয়ে যেত। এ ধরনের নিশ্চিত return প্রতারণার জোরালো লক্ষণ।"
  - question: এই লেসনে বর্ণিত October 2026-এর circular পর্যন্ত, virtual asset বিষয়ে Bangladesh Bank-এর circular অনুযায়ী তাদের অবস্থান কী?
    options:
      - "সেগুলো legal tender"
      - "software developer যে কেউ সেগুলো trade করতে পারে"
      - "অঙ্ক ছোট হলে অনুমোদিত"
      - "সেগুলো পাওয়ার জন্য transaction, এবং সেগুলো exchange, transfer বা trade করতে সাহায্য করে এমন সেবা অনুমোদিত নয়, আর এই নিষেধাজ্ঞা বলবৎ আছে"
    explanation: 2022-এর circular নিষেধাজ্ঞাটি দেয় আর October 2026-এর circular বলে তা বলবৎ আছে। সব সময় বর্তমান লেখাটি পড়ুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: কথোপকথন শেষ করার জন্য একটি stop fact-ই যথেষ্ট, বাকি তথ্যগুলো যতই নিরীহ দেখাক।
  - question: একজন client বললেন, "আইনে test network-এর কথা নেই, তাই আসল টাকার আসল trading service-ও ঠিক আছে।" যুক্তিসঙ্গত উত্তর কী?
    options:
      - "রাজি হওয়া, কারণ যা উল্লেখ নেই তা-ই অনুমোদিত"
      - "একটি বিষয়ে নীরবতা অন্য বিষয়ের অনুমতি নয়; circular-গুলো transaction আর exchange বা trading-এ সাহায্য সীমিত করে, তাই আগে আইনি পরামর্শ দরকার"
      - "service-টিকে decentralised বলা হলে রাজি হওয়া"
    explanation: প্রকাশিত লেখাগুলো virtual asset পাওয়া এবং সেগুলো exchange, transfer বা trade করতে সাহায্য করাকে আওতায় নেয়। আসল টাকার service ঠিক সেটাই যা নিয়ে তারা বলে।
exercise:
  prompt: >
    এই checklist একটি item থাকলেই repository-কে ready ধরে। এটি বদলান যাতে প্রতিটি প্রয়োজনীয় item থাকতেই হয়, আর যেগুলো নেই
    সেগুলো `REQUIRED`-এর ক্রমে প্রিন্ট করুন।
  hint: "repo-তে নেই এমন item-গুলোর একটি লিস্ট বানান। লিস্টটি খালি হলে repository ready।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনি এখন contract বানাতে ও টেস্ট করতে পারেন। এরপর যা আসে তা ততটা কারিগরি নয়: কোন কাজ করবেন, কার জন্য, আর কোন নিয়মের অধীনে।
এই ক্ষেত্রে গুরুত্বের সাথে কাজ করা engineering টিম আছে, আবার অস্বাভাবিক রকম বেশি প্রতারণাও আছে, যার কিছু সৎ developer-দেরই
নিয়োগ দেয়। আইন দেশভেদে আলাদা, আর বদলায়। ভালো developer "আমি এটা বানাব না" বলতে পারেন এবং কেন তা ব্যাখ্যা করতে পারেন।

এই লেসন সাধারণ তথ্য দেয়। এটি আইনি, কর বা বিনিয়োগ পরামর্শ নয়।

## সহজ ব্যাখ্যা

চারটি প্রশ্ন আপনাকে বেশিরভাগ ঝামেলা থেকে দূরে রাখবে:

```text
   একটি offer বা idea এল
            |
   1. এটি কি সৎ?          কে টাকা হারাতে পারে? তাদের সত্য বলা হচ্ছে?       -- না --> ফিরিয়ে দিন
            |
   2. এটি কি আসল?        মানুষ, contract আর পারিশ্রমিক যাচাই করা যায়?     -- না --> থামুন, যাচাই করুন
            |
   3. আমি যেখানে থাকি       বর্তমান নিয়ম আমার, user-দের আর payment
      সেখানে কি বৈধ?        সম্পর্কে কী বলে?                              -- নিশ্চিত নই --> আইনজীবীকে জিজ্ঞেস করুন
            |
   4. আমি কি এটা নিরাপদে   টেস্ট, review, সীমা, আগেভাগে আসল টাকা নয়?        -- না --> লিখিতভাবে জানান
      করতে পারি?
            |
        এগিয়ে যান
```

### Role

| Role | রোজকার কাজ | দক্ষতার ভালো প্রমাণ |
|---|---|---|
| Smart contract developer | Solidity, টেস্ট, deployment | invariant-সহ টেস্ট করা একটি contract |
| dApp / full-stack developer | frontend, wallet, indexer, API | প্রতিটি transaction state সামলায় এমন একটি অ্যাপ |
| Security reviewer | কোড পড়া, finding লেখা | অনুশীলনের contract নিয়ে স্পষ্ট report |
| Protocol বা node engineer | client, networking, consensus | open-source client-এ contribution, প্রায়ই Go বা Rust-এ |
| Infrastructure / data engineer | node, indexer, monitoring | reorg-safe একটি indexer |

এই দক্ষতাগুলো একটি মাত্র শিল্পে আটকে নেই। সতর্ক টেস্টিং, API design, security review আর distributed system সাধারণ software
টিমেও চাওয়া হয়। এগুলো ভালো করে শিখুন, তাহলে কোন বছরের কী ফ্যাশন তার উপর আপনাকে নির্ভর করতে হবে না।

### বাংলাদেশের নিয়ম

নিচের তথ্য Bangladesh Bank-এর নিজস্ব নথি থেকে নেওয়া। যাচাই করা হয়েছে **23 December 2026**-এ।

* **15 September 2022 তারিখের FE Circular No. 24** বলে, virtual asset বা virtual currency পাওয়ার জন্য বাংলাদেশে, বাংলাদেশ থেকে
  বা বাংলাদেশে পাঠানো transaction Bangladesh Bank **অনুমোদন করে না**। সেগুলো exchange, transfer বা trade-এর সাথে যুক্ত ব্যবসা
  বা কার্যক্রমে কোনো ধরনের সহায়তাও অনুমোদন করে না। এটি বাংলাদেশের সব ব্যক্তি ও প্রতিষ্ঠানকে বিরত থাকতে বলে, আর লঙ্ঘনকে
  Foreign Exchange Regulation Act, 1947-এর ব্যত্যয় হিসেবে বর্ণনা করে।
* **29 October 2026 তারিখের FEPD-2 Circular No. 09**, বৈদেশিক মুদ্রা বিষয়ক একটি সমন্বিত circular, তার Part H-এ এ কথা আবার বলে
  এবং জানায় যে নিষেধাজ্ঞাগুলো **বলবৎ আছে**। circular-টি বলে, এটি তার তারিখ থেকে এক বছর বৈধ।
* 30 January 2026-এ Dhaka Tribune ব্যাংকের মুখপাত্রের বরাতে জানায়, ব্যাংক "এই মুহূর্তে" cryptocurrency নিয়ে ইতিবাচকভাবে ভাবছে
  না, এবং ভবিষ্যতে এটা বদলাতে পারে।

**এই নিয়ম বদলাতে পারে। কাজ করার আগে Bangladesh Bank-এর ওয়েবসাইটে (bb.org.bd) বর্তমান লেখাটি পড়ুন।**

একজন developer-এর জন্য এর মানে কী? নিচের বিষয়গুলো সতর্ক অভ্যাস, আইনি মতামত নয়:

* 2022-এর লেখাটি শুধু কেনা নয়, exchange, transfer বা trading-এ *সহায়তাকেও* আওতায় নেয়। কোনো client যদি exchange, wallet
  service বা trading tool চায়, রাজি হওয়ার **আগেই** আইনি পরামর্শ নিন।
* লেখা দুটিতে Solidity শেখা বা test network ব্যবহার নিয়ে কিছু বলা নেই। সেই নীরবতা অনুমতি নয়। অনুশীলন সীমিত রাখুন local chain আর
  বিনামূল্যের testnet token-এ, যেগুলোর কোনো অভিপ্রেত মূল্য নেই, আর কখনো কিছু কেনা-বেচা করবেন না।
* কিছু testnet faucet আগে আসল cryptocurrency রাখতে বলে। সেগুলো ব্যবহার করবেন না। local chain-এ কোনো faucet লাগে না।
* cryptocurrency-তে পারিশ্রমিক নেওয়া মানে একটি virtual asset পাওয়া। ব্যাংক বা অন্য বৈধ মাধ্যমে সাধারণ মুদ্রায় payment চান, আর কর
  নিয়ে একজন accountant-কে জিজ্ঞেস করুন।
* আপনি অন্য দেশে থাকলে, আপনার দেশের একই তথ্যগুলো খুঁজে বের করুন: নিয়ন্ত্রক সংস্থা, নথি, তার তারিখ।

## বাস্তব জীবনের উপমা

একজন electrician-এর কথা ভাবুন। তার জোড়া দিতে জানা কেবল শুরু। পেশাদার ব্যক্তি স্থানীয় safety code-ও মানেন, নতুন সংস্করণের খবর
রাখেন, প্রতিবেশীর মিটারে বাড়ির সংযোগ দিতে অস্বীকার করেন, আর কাজে সই করেন। গ্রাহক যদি বলেন "সবাই করে, কেউ দেখে না", সেটা কাজটি
করার কারণ নয়। সেটা গ্রাহক সম্পর্কে একটি তথ্য।

## কোড উদাহরণ

একটি সরল অভ্যাস হলো প্রতিটি offer একই তালিকা দিয়ে যাচাই করা, যাতে উত্তেজনা বা চাপ আপনার বিচার বদলাতে না পারে।

```python
STOP = {
    "asks for seed phrase": "nobody honest needs it",
    "pay before you start": "employers pay you, not the reverse",
    "guaranteed returns": "no honest investment can promise this",
    "hidden owner powers": "users would be misled",
}
CHECK = {
    "run our repository": "use an isolated machine without keys",
    "paid only in crypto": "check the law and ask for a bank payment",
    "no written contract": "ask for scope, price and ownership in writing",
    "exchange or trading feature": "ask a lawyer first",
}

def screen(name, facts):
    stops = [f for f in facts if f in STOP]
    checks = [f for f in facts if f in CHECK]
    unknown = [f for f in facts if f not in STOP and f not in CHECK]
    verdict = "STOP" if stops else "CHECK FIRST" if checks else "NO FLAG FOUND"
    print(f"{name}: {verdict}")
    for fact in stops + checks:
        print(f"  - {fact}: {STOP.get(fact) or CHECK.get(fact)}")
    for fact in unknown:
        print(f"  - {fact}: not on the list, think about it yourself")

screen("Token launch", ["guaranteed returns", "hidden owner powers", "paid only in crypto"])
screen("Interview task", ["run our repository"])
screen("University certificate registry", ["public tender"])
```

## ধাপে ধাপে বিশ্লেষণ

1. `STOP`-এ থাকে সেই তথ্যগুলো যা কথোপকথন শেষ করে দেয়। একটিই যথেষ্ট, তাই offer-এর ভালো দিকগুলো আর গুরুত্ব পায় না।
2. `CHECK`-এ থাকে এমন তথ্য, যা সৎ হতে পারে, কিন্তু আগে আপনার কিছু কাজ দরকার।
3. client ভালো টাকা দিলেও token launch থামানো হয়। "Hidden owner powers" মানে contract user-দের token freeze করতে বা নিয়ে নিতে
   পারে, আর কেউ তাদের তা জানায়নি।
4. interview task-এর ক্ষেত্রে প্রত্যাখ্যানের বদলে একটি নিরাপদ পদ্ধতি দেওয়া হয়।
5. "NO FLAG FOUND" আর "নিরাপদ" এক জিনিস নয়। তালিকা শুধু সেটুকুই জানে যা আপনি তাতে রেখেছেন, তাই অজানা তথ্যগুলোও প্রিন্ট হয়।

### developer-দের লক্ষ্য করে প্রতারণা

* **ভুয়া interview।** clone করার একটি প্রজেক্ট বা install করার একটি "video tool"-এ key, cookie আর password চুরির কোড থাকে।
* **"Support" কর্মী**, যারা আগে থেকে যোগাযোগ করে seed phrase বা "wallet validation" চায়।
* **"trading bot" contract-ওয়ালা tutorial**, যা আপনার deposit লেখকের কাছে পাঠায়। deploy করার আগে প্রতিটি লাইন পড়ুন।
* **deposit দাবি করা paid task**, যা ছাড়া নাকি আয় তোলা যায় না।
* **আপনার wallet-এ অচেনা token**, সাথে একটি লিংক। ওয়েবসাইটটি একটি বিপজ্জনক approval চায়।

### কোডে নৈতিকতা

owner কী করতে পারে, কী ভুল হতে পারে, আর কী কখনো টেস্ট হয়নি, তা লিখে রাখুন। কোনো বন্ধু একবার দেখেছে বলে "audited" লিখবেন না।
public chain-এ ব্যক্তিগত ডেটা রাখবেন না, কারণ আপনি তা মুছতে পারবেন না। আর এই track-এর প্রথম প্রশ্নটি আবার করুন: এর কি আদৌ
blockchain লাগবে? client-কে জানানো যে একটি সাধারণ ডেটাবেসই যথেষ্ট, আপনার করতে পারা সবচেয়ে মূল্যবান কাজগুলোর একটি।

### পরের তিন মাসের পরিকল্পনা

1. crowdfunding প্রজেক্টটি শেষ করে একটি testnet-এ deploy করুন।
2. আপনার নিজের ত্রুটিপূর্ণ contract-এর একটি security review লিখুন।
3. কোনো open-source tool-এ একটি ছোট, কাজের contribution করুন, যেমন documentation সংশোধন বা একটি টেস্ট।
4. কারও live contract-কে আক্রমণ না করে, সহজ ভাষায় প্রকাশ্যে একটি bug ব্যাখ্যা করুন।
5. সাধারণ software role-এও আবেদন করুন, আর একই প্রজেক্টগুলো দেখান।

## আরেকটি উদাহরণ

একজন client লিখলেন: "আমাদের training centre-এর জন্য একটি certificate registry বানান। payment দেব ব্যাংকে।" red flag-এর তালিকার
বদলে এই মডেল চারটি প্রশ্ন **ক্রমানুসারে** যাচাই করে, আর প্রথম যে উত্তরটি স্পষ্ট হ্যাঁ নয় সেখানেই থামে।

```python
QUESTIONS = [
    ("honest", "refuse"),
    ("real", "stop and verify"),
    ("lawful", "ask a lawyer"),
    ("safe", "say so in writing"),
]


def decide(answers):
    for key, action in QUESTIONS:
        answer = answers.get(key, "unsure")
        if answer != "yes":
            return f"{action} (question '{key}' is {answer})"
    return "go ahead"


offer = {"honest": "yes", "real": "unsure", "lawful": "yes", "safe": "no"}
print(decide(offer))

offer["real"] = "yes"                      # company and contact verified
print(decide(offer))

offer["safe"] = "yes"                      # tests, review and no personal data on chain
print(decide(offer))

print(decide({"honest": "no", "real": "yes", "lawful": "yes", "safe": "yes"}))
print(decide({"honest": "yes", "real": "yes"}))
```

এখানে নতুন যা আছে:

* ক্রমটি গুরুত্বপূর্ণ। বাকি সব ঠিক দেখালেও অসৎ offer ফিরিয়ে দেওয়া হয়।
* উত্তর না থাকলে তাকে `unsure` ধরা হয়, হ্যাঁ নয়। আইন নিয়ে নীরবতা অনুমতি নয়।
* ফলাফলে সেই প্রশ্নের নাম থাকে যেটি offer-টি আটকেছে, তাই আপনি জানেন এরপর কী করতে হবে।
* একই offer আটকানো থেকে গৃহীত হয় কেবল যখন আপনি আসল কাজ করেছেন, যেমন কোম্পানিটি যাচাই করা।
* আউটপুট হলো `stop and verify (question 'real' is unsure)`, `say so in writing (question 'safe' is no)`, `go ahead`,
  `refuse (question 'honest' is no)` আর `ask a lawyer (question 'lawful' is unsure)`, প্রতি লাইনে একটি।

## সাধারণ ভুলগুলো

* **সোশ্যাল মিডিয়ায় আইনি পরামর্শ চাওয়া।** নিয়ন্ত্রক সংস্থার নথি পড়ুন, তারিখটি লিখে রাখুন, তারপর একজন পেশাদারকে জিজ্ঞেস করুন।
* **আসল সম্পদ আর development একই মেশিনে রাখা।**
* **লিখিত শর্ত আর আইনি পরামর্শ ছাড়া বেতনের বদলে কোনো token-এর অংশ নিতে রাজি হওয়া।**
* **নিজের পরিচয় গোপন রেখে অচেনা মানুষের জন্য কাজ করা** আর ভাবা যে এটা আপনাকে সুরক্ষা দেয়। তবুও আপনি দায়ী হতে পারেন।
* **যে দক্ষতা নেই তা দাবি করা।** security-র কাজে একটি মিথ্যা "ঠিক আছে" অনেক মানুষের ক্ষতি করতে পারে।

## নিজে চেষ্টা করুন

উপরের `screen` আর `decide` ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. `screen("Audit helper", ["no written contract"])` কল করুন। *Expected:* `Audit helper: CHECK FIRST`, তারপর একটি লাইন, যা
   scope, দাম আর মালিকানা লিখিতভাবে চাইতে বলে।
2. `decide({})` কল করুন। *Expected:* `refuse (question 'honest' is unsure)`, কারণ এখনো কিছুই যাচাই হয়নি।
3. একজন client বাংলাদেশের user-দের জন্য একটি token exchange বানাতে বলছেন এবং crypto-তে payment দিতে চান। তিন বাক্যে উত্তর লিখুন।
   *Expected:* এমন একটি উত্তর, যা কাজ শুরু করে না, বর্তমান Bangladesh Bank circular-এর কথা উল্লেখ করে, আর পরের কোনো পদক্ষেপের
   আগে আইনি পরামর্শ চায়।

প্রত্যাখ্যান ছোট আর ভদ্র রাখুন। "না" বলতে আপনাকে তর্কে জিততে হয় না।

## ছোট অ্যাসাইনমেন্ট

Bangladesh Bank-এর ওয়েবসাইট, অথবা আপনার নিজের নিয়ন্ত্রক সংস্থার ওয়েবসাইট দেখে virtual asset বিষয়ক সবচেয়ে নতুন নথিটি খুঁজে
বের করুন। শিরোনাম, নম্বর, তারিখ আর নিজের ভাষায় একটি বাক্য লিখে রাখুন। এই লেসনটি এখনো সঠিক কি না যাচাই করুন। তারপর নিজের জন্য
আধা পৃষ্ঠার একটি "work policy" লিখুন: তিন ধরনের কাজ যা আপনি নেন, তিন ধরনের যা ফিরিয়ে দেন, আর যে তথ্যগুলো সব সময় যাচাই করেন।

## সারসংক্ষেপ

* একটি role বেছে নিন, আর ছোট, টেস্ট করা ও সৎভাবে বর্ণনা করা কাজ দিয়ে সেটি প্রমাণ করুন।
* কখনো seed phrase শেয়ার করবেন না, চাকরি পেতে কখনো টাকা দেবেন না, আর আপনার key-র কাছে কখনো অচেনা কোড রান করবেন না।
* বাংলাদেশে September 2022 আর October 2026-এর central bank circular virtual asset পাওয়া, বা সেগুলো exchange, transfer বা trade
  করতে সাহায্য করা অনুমোদন করে না। বর্তমান লেখাটি দেখে নিন।
* local chain আর testnet-এ অনুশীলন করুন, আর আসল টাকার যেকোনো কাজের আগে আইনি পরামর্শ নিন।
* owner-এর ক্ষমতা, ঝুঁকি আর টেস্ট সম্পর্কে user-দের সত্য বলুন। খারাপ কাজ ফিরিয়ে দেওয়া একটি পেশাদার দক্ষতা।
