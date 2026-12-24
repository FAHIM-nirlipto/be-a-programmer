---
title: Hashing এবং tamper evidence
objectives:
  - সহজ ভাষায় একটি cryptographic hash function-এর বৈশিষ্ট্যগুলো বলা।
  - hash দিয়ে রেকর্ডগুলো জোড়া লাগানো এবং প্রথম যে রেকর্ডটি বদলানো হয়েছে তা খুঁজে বের করা।
  - একটি hash chain কেন tamper-evident কিন্তু tamper-proof নয় তা ব্যাখ্যা করা।
  - hash করার আগে ডেটাকে একটি নির্দিষ্ট পদ্ধতিতে encode করা।
quiz:
  - question: আপনি 2 GB-এর একটি ফাইলে একটি অক্ষর বদলালেন। এর SHA-256 hash-এর কী হবে?
    options:
      - "hash-এর একটি অক্ষর বদলাবে"
      - "hash লম্বা হয়ে যাবে"
      - "কিছুই হবে না, কারণ এত বড় ফাইলে একটি অক্ষর নগণ্য"
      - "প্রায় অর্ধেক bit বদলে যাবে, আর দৈর্ঘ্য 256 bit-ই থাকবে"
    explanation: একে বলে avalanche effect। আউটপুটের আকার নির্দিষ্ট, আর ইনপুটের ছোট্ট পরিবর্তনে এমন ফলাফল আসে যা আগেরটার সাথে সম্পর্কহীন দেখায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: SHA-256 দেয় 32 byte, যা 64টি hex অক্ষরে লেখা হয়। একই ইনপুট সবসময় একই hash দেয়, আর বড় হাতের একটি অক্ষর মানেই আলাদা ইনপুট।
  - question: একজন আক্রমণকারীর হাতে একটি hash chain-এর একমাত্র কপি। সে block 3 বদলাল এবং তার পরের সব hash আবার হিসাব করল। কে টের পাবে?
    options:
      - "কেউ না, যদি না তুলনা করার জন্য কেউ আগের কোনো hash বা আরেকটি কপি রেখে থাকে"
      - "সবাই, কারণ পুরোনো block-এর hash দ্বিতীয়বার হিসাব করা যায় না"
      - "hash function একটি error দেখাবে"
    explanation: hash যে কেউ হিসাব করতে পারে। আক্রমণকারীর নিয়ন্ত্রণের বাইরের কিছুর সাথে তুলনা করলে তবেই chain পরিবর্তনটি দেখাতে পারে।
  - question: পাইথনের কোন কলটি Ethereum-এর keccak256-এর মতো একই ফলাফল দেয়?
    options:
      - "hashlib.sha256(data)"
      - "hashlib.sha3_256(data), কারণ SHA-3 আর Keccak একই function-এর দুটি নাম"
      - "এই দুটির কোনোটিই নয়"
      - "দুটিই"
    explanation: Ethereum ব্যবহার করে মূল Keccak padding। চূড়ান্ত SHA-3 standard padding বদলে দিয়েছে, তাই sha3_256 আলাদা ফলাফল দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: separator না থাকলে দুই পাশেই একই টেক্সট "abc" hash হয়। separator থাকলে টেক্সট দুটি আলাদা, তাই hash-ও আলাদা।
  - question: আপনার chain আর আপনার বন্ধুর chain-এর দৈর্ঘ্য সমান, tip hash একই, এবং দুটিই যাচাইয়ে পাস করে। আপনি কী সিদ্ধান্তে আসতে পারেন?
    options:
      - "শুধু শেষ block দুটি সমান; আগের block-গুলো আলাদা হতে পারে"
      - "বাস্তবে পুরো ইতিহাস একই, কারণ প্রতিটি hash তার আগেরটির উপর নির্ভর করে"
      - "block-গুলোর ডেটা সত্যি"
      - "কোনো chain-ই কেউ কখনো নতুন করে লিখতে পারবে না"
    explanation: tip আগের প্রতিটি block-কে ধারণ করে, আর একই SHA-256 tip-ওয়ালা দুটি ভিন্ন ইতিহাস খুঁজে পাওয়া বাস্তবে সম্ভব নয়। তবে এটি সত্যতা সম্পর্কে কিছু বলে না, আর মালিক পরে তার নিজের কপি নতুন করে লিখতেই পারে।
exercise:
  prompt: >
    `link` সম্পূর্ণ করুন, যাতে প্রতিটি entry-র hash আগের hash এবং টেক্সট দুটোই ধারণ করে, `previous + "|" + text`
    হিসেবে জোড়া লাগিয়ে। প্রতিটি hash-এর প্রথম 8টি অক্ষর প্রিন্ট করুন। প্রথম entry তার আগের hash হিসেবে 64টি শূন্য
    ব্যবহার করে।
  hint: "f-string দিয়ে একটিই স্ট্রিং বানান: আগের hash, একটি | অক্ষর, তারপর টেক্সট।"
---

## কেন এটা গুরুত্বপূর্ণ

blockchain-এর "chain" শব্দটির মানে hash-এর শিকল। transaction id, address, Merkle tree আর Solidity mapping-এর storage
location-ও তৈরি হয় hash থেকে। একটি ছোট function ভালোভাবে বুঝলে এই track-এর অর্ধেকটাই সহজ হয়ে যায়। আর বাস্তবের অনেক
বাগ hash function-এ থাকে না, থাকে *কী hash করা হলো* তার মধ্যে, তাই আমরা সেটাও দেখব।

## সহজ ব্যাখ্যা

একটি **cryptographic hash function** যেকোনো ডেটা নিয়ে ছোট, নির্দিষ্ট আকারের একটি fingerprint ফেরত দেয়। SHA-256
ফেরত দেয় 256 bit। এর বৈশিষ্ট্যগুলো:

* **Deterministic।** একই ইনপুট সবসময় একই আউটপুট দেয়।
* **নির্দিষ্ট আকার।** একটি অক্ষর হোক বা একটি সিনেমা: আউটপুট 32 byte।
* **Avalanche।** ইনপুটের সামান্য পরিবর্তনে আউটপুট সম্পূর্ণ আলাদা হয়ে যায়।
* **একমুখী (preimage resistance)।** hash থেকে ইনপুট হিসাব করার কোনো বাস্তবসম্মত উপায় জানা নেই।
* **Collision resistance।** একই hash-ওয়ালা দুটি আলাদা ইনপুট অবশ্যই আছে, কারণ সম্ভাব্য ইনপুটের সংখ্যা আউটপুটের চেয়ে
  বেশি। কিন্তু SHA-256-এর ক্ষেত্রে বাস্তবে এমন জোড়া কেউ খুঁজে বের করতে পারে না।

এবার রেকর্ড 1-এর hash রাখুন রেকর্ড 2-এর ভেতরে, রেকর্ড 2-এর hash রেকর্ড 3-এর ভেতরে, এভাবে চলতে থাকুক:

```text
  block 0               block 1               block 2
 +----------------+    +----------------+    +----------------+
 | data: "open"   |    | data: "pay 20" |    | data: "pay 5"  |
 | prev: 0000...  |    | prev: 5e1c...  |    | prev: b07a...  |
 +-------+--------+    +-------+--------+    +-------+--------+
         | hash                | hash                | hash
         +----> 5e1c... -------+----> b07a... -------+----> 91f3...  (এটাই "tip")

 "pay 20" বদলালে  ->  block 1-এর hash আর b07a... থাকে না  ->  block 2 যাকে দেখাচ্ছে সে আর নেই
```

শেষ hash-টি, অর্থাৎ **tip**, ইতিহাসের প্রতিটি byte-এর উপর নির্ভর করে। আপনার আর আমার tip এক হলে আমাদের ইতিহাসও এক।
মাত্র 32 byte তুলনা করেই আমরা দশ লক্ষ রেকর্ড তুলনা করতে পারি।

## বাস্তব জীবনের উপমা

পুরোনো দিনের হিসাবের খাতায় পৃষ্ঠাগুলোতে নম্বর থাকে এবং সেগুলো সেলাই করা থাকে। প্রতিটি পৃষ্ঠার উপরে কেরানি আগের
পৃষ্ঠার মোট হিসাব লিখে রাখেন। কেউ 12 নম্বর পৃষ্ঠার একটি সংখ্যা বদলালে 13 নম্বর পৃষ্ঠার উপরের মোট আর মেলে না। তখন
তাকে 13, 14, 15 করে সব পৃষ্ঠা নতুন করে লিখতে হয়। খাতা পরিবর্তন *ঠেকায়* না। যে কেউ পরের কোনো পৃষ্ঠা আগে দেখেছে, তার
কাছে পরিবর্তনটি *দৃশ্যমান* করে দেয়।

## কোড উদাহরণ

এই প্রোগ্রামটি একটি chain বানায়, যাচাই করে, পুরোনো একটি রেকর্ড বদলায়, এবং শেষে এমন একটি আক্রমণ দেখায় যা সাধারণ
hash chain ঠেকাতে পারে না। আমরা SHA-256 ব্যবহার করছি। Ethereum ব্যবহার করে Keccak-256, যা আমাদের এই কাজের জন্য
একইভাবে কাজ করে।

```python
import hashlib
import json

GENESIS = "0" * 64


def block_hash(index, prev, data):
    # One fixed text form: sorted keys and no optional spaces.
    text = json.dumps({"index": index, "prev": prev, "data": data}, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def build(records):
    chain, prev = [], GENESIS
    for index, data in enumerate(records):
        digest = block_hash(index, prev, data)
        chain.append({"index": index, "prev": prev, "data": data, "hash": digest})
        prev = digest
    return chain


def first_problem(chain):
    prev = GENESIS
    for i, block in enumerate(chain):
        if block["prev"] != prev:
            return f"block {i}: wrong link"
        if block_hash(block["index"], block["prev"], block["data"]) != block["hash"]:
            return f"block {i}: data does not match its hash"
        prev = block["hash"]
    return None


chain = build(["open shop", "rina pays 20", "omar pays 5", "close shop"])
saved_tip = chain[-1]["hash"]                    # a friend writes this down
print("clean chain  :", first_problem(chain))

chain[1]["data"] = "rina pays 2"
print("simple edit  :", first_problem(chain))

chain[1]["hash"] = block_hash(1, chain[1]["prev"], chain[1]["data"])
print("fix one hash :", first_problem(chain))

rewritten = build([b["data"] for b in chain])     # the attacker recalculates everything
print("full rewrite :", first_problem(rewritten))
print("same tip?    :", rewritten[-1]["hash"] == saved_tip)
```

## ধাপে ধাপে বিশ্লেষণ

1. `block_hash` block-কে ঠিক একটি নির্দিষ্ট পদ্ধতিতে টেক্সটে রূপান্তর করে। `sort_keys` আর নির্দিষ্ট separator না থাকলে
   দুটি প্রোগ্রাম একই ডেটা আলাদাভাবে লিখে আলাদা hash পেতে পারত।
2. `build` শুরু করে 64টি শূন্য দিয়ে, কারণ প্রথম block, অর্থাৎ **genesis** block-এর আগে কিছু নেই।
3. `first_problem` প্রতিটি block-এর দুটি জিনিস যাচাই করে: সে কি আসল আগের hash-কে দেখাচ্ছে, আর তার নিজের hash কি তার
   ভেতরের ডেটার সাথে মেলে?
4. সাধারণ পরিবর্তনের পরে block 1 আর তার hash-এর সাথে মেলে না।
5. সেই hash ঠিক করে দিলে block 1 ভালো দেখায়, কিন্তু block 2 তখনো পুরোনো hash-টিকে দেখাচ্ছে। সমস্যাটি এক ধাপ সামনে
   সরে গেল।
6. সবকিছু আবার হিসাব করার পরে chain-টি **পুরোপুরি বৈধ**। ইতিহাস যে বদলেছে তা শুধু জমিয়ে রাখা tip-ই দেখাতে পারে।

ধাপ 6 এই লেসনের সবচেয়ে গুরুত্বপূর্ণ লাইন। hash chain হলো **tamper-evident**, **tamper-proof** নয়। এর সাহায্য দরকার:
অন্য মানুষের কাছে থাকা কপি, লেখকদের signature, এবং এমন একটি consensus পদ্ধতি যা ইতিহাস নতুন করে লেখাকে ব্যয়বহুল করে
তোলে, অথবা সেই নতুন লেখাকে সম্মত ইতিহাস বলে চালানো অসম্ভব করে।

## আরেকটি উদাহরণ

hash একটি **প্রতিশ্রুতি**-ও হতে পারে। একটি sealed auction-এ Rina আজ তার bid-এর hash প্রকাশ করে, আর bid-টি দেখায়
পরদিন। hash থেকে কেউ bid পড়তে পারে না, আর সে-ও পরে সেটা বদলাতে পারে না। কিন্তু এটি কাজ করে শুধু তখনই, যখন ইনপুট
অনুমান করা অসম্ভব। প্রোগ্রামটি একটি দুর্বল প্রতিশ্রুতি আর একটি ভালো প্রতিশ্রুতি দেখায়।

```python
import hashlib


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def guess_bid(promise):
    """Try every bid from 0 to 9999, as an attacker would."""
    for bid in range(10000):
        if sha(str(bid)) == promise:
            return bid
    return None


weak = sha("4200")
print("weak promise broken:", guess_bid(weak))

salt = "k9#Qm2x!vT7pLz4r"          # in real code: secrets.token_hex(16)
strong = sha(f"4200|{salt}")
print("strong promise broken:", guess_bid(strong))

print("honest reveal:", sha(f"4200|{salt}") == strong)
print("changed bid:", sha(f"4100|{salt}") == strong)
```

এখানে নতুন যা আছে:

* আক্রমণকারী hash কখনো উল্টো দিকে খোলে না। সে সম্ভাব্য প্রতিটি ইনপুট hash করে মিলিয়ে দেখে। ইনপুটের সেট ছোট হলে তা
  কয়েক মিলিসেকেন্ডেই ভেঙে যায়।
* **salt** হলো একটি লম্বা random মান, যা প্রকাশ করার আগ পর্যন্ত গোপন থাকে। এটি অনুমান করাকে অবাস্তব করে তোলে।
* প্রকাশের সময় Rina bid আর salt দুটোই জানায়। সবাই আবার hash হিসাব করে প্রতিশ্রুতির সাথে মিলিয়ে দেখে।
* আউটপুট হলো `weak promise broken: 4200`, তারপর `strong promise broken: None`, `honest reveal: True` এবং
  `changed bid: False`।

## Encoding: নীরব বাগ

hash রক্ষা করে byte, অর্থ নয়। এটা দেখুন:

```python
import hashlib

def bad(name, amount):
    return hashlib.sha256((name + str(amount)).encode()).hexdigest()

print(bad("shop1", 23) == bad("shop12", 3))      # True! both hash the text "shop123"
```

দুটি আলাদা payment-এর hash একই, কারণ দুটি field-এর মাঝের সীমানাটি হারিয়ে গেছে। এটি SHA-256-এর কোনো collision নয়;
ইনপুটই একই ছিল। ঠিক করুন স্পষ্ট একটি কাঠামো দিয়ে: নির্দিষ্ট setting-সহ JSON, অথবা প্রতিটি field-এর আগে তার দৈর্ঘ্য।
Solidity-তে দুই বা ততোধিক dynamic মান (যেমন string) নিয়ে `abi.encodePacked` ব্যবহার করলে একই ফাঁদ থাকে। `abi.encode`
সীমানাগুলো ধরে রাখে।

## SHA-3 কিন্তু Keccak-256 নয়

SHA-3 standard চূড়ান্ত হওয়ার আগেই Ethereum Keccak বেছে নিয়েছিল। চূড়ান্ত standard-এ padding-এর ধাপটি বদলানো হয়। তাই
`hashlib.sha3_256` আর Ethereum-এর `keccak256` **আলাদা** ফলাফল দেয়, যদিও নাম দেখে সম্পর্কিত মনে হয়। খালি ইনপুটের জন্য
Ethereum-এর hash শুরু হয় `c5d24601` দিয়ে, আর SHA3-256 শুরু হয় `a7ffc6f8` দিয়ে। আসল Ethereum-এর কাজে রক্ষণাবেক্ষণ করা
হয় এমন library ব্যবহার করুন। আমাদের lab-এ আমরা SHA-256 ব্যবহার করি এবং তা স্পষ্ট বলে দিই।

## সাধারণ ভুলগুলো

* **hashing-কে "encryption" বলা।** encryption key দিয়ে উল্টানো যায়। hash-এর কোনো key নেই, ফেরার পথও নেই।
* **ছোট গোপন তথ্য hash দিয়ে লুকানো।** ইনপুট যদি 4 অঙ্কের PIN হয়, আক্রমণকারী 10,000টি মানের সবগুলো hash করে মিলিয়ে
  নেয়। কোনো hash-কে প্রতিশ্রুতি হিসেবে প্রকাশ করলে একটি লম্বা random মান (salt) যোগ করুন।
* **সীমানা ছাড়া field জোড়া লাগানো।** কাঠামোবদ্ধ, নির্দিষ্ট encoding ব্যবহার করুন।
* **শুধু link যাচাই করা।** প্রতিটি block-এর নিজের hash-ও আবার হিসাব করতে হবে।
* **hash করা ডেটায় float ব্যবহার।** `0.1 + 0.2` বিভিন্ন সিস্টেমে বিভিন্নভাবে প্রিন্ট হয়। সবচেয়ে ছোট এককের পূর্ণ
  সংখ্যা হিসেবে রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। `hashlib.sha256` এবং কোড উদাহরণের `build` ও `first_problem` ফাংশন ব্যবহার করুন।

1. **একটি বড় হাতের অক্ষর।** `hello` এবং `Hello`-র SHA-256 hash-এর প্রথম 8টি অক্ষর প্রিন্ট করুন।
   *প্রত্যাশিত:* `2cf24dba` এবং `185f8db3`।
2. **একটি block মুছুন।** `["a", "b", "c", "d"]` থেকে একটি chain বানান, `del chain[1]` দিয়ে index 1-এর block-টি সরান,
   তারপর `first_problem` কল করুন। *প্রত্যাশিত:* `block 1: wrong link`।
3. **খারাপ encoding-টি সারান।** `bad` এমনভাবে বদলান যেন এটি `json.dumps([name, amount])` hash করে, তারপর আবার
   `("shop1", 23)`-এর সাথে `("shop12", 3)` তুলনা করুন। *প্রত্যাশিত:* `False`।

কোনো hash আপনার ধারণার সাথে না মিললে যে টেক্সটটি hash করছেন তা `repr()` দিয়ে হুবহু প্রিন্ট করুন। একটি space বা
newline-ই সব বদলে দিতে যথেষ্ট।

## ছোট অ্যাসাইনমেন্ট

`append(chain, data)` নামে একটি ফাংশন যোগ করুন, যা একটি block জোড়ে। তারপর `same_history(a, b)` লিখুন, যা প্রথমে শুধু
tip দুটি তুলনা করে, আর আলাদা হলে প্রথম যে block-এ অমিল তার index ফেরত দেয়। এমন দুটি chain দিয়ে পরীক্ষা করুন যাদের
তিনটি block অভিন্ন, তারপর আলাদা হয়ে গেছে। কোনো node যখন fork-এর মুখোমুখি হয়, তখন সে যা করে তার শুরুটা এখানেই।

## সারসংক্ষেপ

* cryptographic hash হলো একটি deterministic, নির্দিষ্ট আকারের, একমুখী fingerprint।
* প্রতিটি block আগের block-এর hash রাখে, তাই tip পুরো ইতিহাসের উপর নির্ভরশীল।
* পরিবর্তন দৃশ্যমান হয় কেবল একটি স্বাধীন কপি বা জমিয়ে রাখা tip-এর সাথে তুলনা করলে।
* স্পষ্ট field সীমানাসহ একটি নির্দিষ্ট encoding hash করুন।
* Ethereum-এর Keccak-256 আর পাইথনের `sha3_256` আলাদা function।
