---
title: Key, signature এবং wallet
objectives:
  - private key, public key আর address-এর মধ্যে সম্পর্ক বর্ণনা করা।
  - একটি digital signature কী প্রমাণ করে আর কী করে না তা ব্যাখ্যা করা।
  - একটি seed phrase কী তা বলা এবং কীভাবে সেটি নিরাপদ রাখতে হয় তা জানা।
  - message-এর ভেতরে তথ্য যোগ করে replay attack ঠেকানো।
quiz:
  - question: একটি wallet অ্যাপ কী রাখে?
    options:
      - "coin-গুলো, ফাইল আকারে"
      - "যেসব key transaction অনুমোদন করে"
      - "blockchain-এর একটি পূর্ণ কপি, প্রতিটি balance সহ"
      - "একটি ব্যাংক অ্যাকাউন্ট নম্বর"
    explanation: wallet key সামলায় এবং chain-এর সাথে কথা বলে। অন্য wallet অ্যাপে একই key restore করলে আপনি একই account-গুলো দেখবেন।
  - question: একটি support chat-এ কেউ "আপনার account যাচাই করতে" আপনার 12টি শব্দ চাইল। আপনি কী করবেন?
    options:
      - "শব্দগুলোর মধ্যে শুধু 6টি পাঠাবেন"
      - "লোকটির কাছে অফিসিয়াল লোগো থাকলে পাঠাবেন"
      - "দিতে অস্বীকার করবেন। শব্দগুলো থেকে তৈরি প্রতিটি account-এর পূর্ণ নিয়ন্ত্রণ এতে চলে যায়"
      - "টেক্সটের বদলে ছবি পাঠাবেন"
    explanation: কোনো সৎ support কর্মীর seed phrase লাগে না। যার হাতে এটি থাকবে সে যেকোনো জায়গা থেকে আপনার হয়ে sign করতে পারবে, আর তা কেউ ফেরাতে পারবে না।
  - question: এই toy account কী প্রিন্ট করে?
    explanation: তৃতীয় message-টি প্রথমটির হুবহু কপি। এর nonce আগেই ব্যবহার হয়ে গেছে, তাই এটি প্রত্যাখ্যাত হয়।
  - question: একটি message-এর signature বৈধ। আপনি কী জানলেন?
    options:
      - "private key যার কাছে আছে সে ঠিক এই byte-গুলোতে sign করেছে"
      - "signer message-টি বুঝেছিল"
      - "ওয়েবসাইটে যার নাম দেখানো হচ্ছে signer সেই ব্যক্তি"
      - "message-টি আগে কখনো ব্যবহার হয়নি"
    explanation: signature প্রমাণ করে key কার দখলে ছিল এবং message অক্ষত আছে। বোঝাপড়া, বাস্তব পরিচয় আর নতুনত্ব যাচাই করতে অন্য পরীক্ষা লাগে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি শব্দ 11 bit বোঝায়। random ডেটা বাদে যা থাকে সেটাই checksum, তাই 12টি শব্দে 4টি আর 24টি শব্দে 8টি checksum bit থাকে।
  - question: একটি wallet library দুটি আলাদা message-এ একই one-time secret k ব্যবহার করল। ফল কী?
    options:
      - "শুধু ওই দুটি signature অবৈধ হয়ে যায়"
      - "private key বড় হলে কিছুই হয় না"
      - "যে দুটি signature-ই দেখতে পায় সে private key হিসাব করে ফেলতে পারে"
      - "দ্বিতীয় message-টি replay হিসেবে প্রত্যাখ্যাত হয়"
    explanation: দুটি signature একই অজানা k-সহ দুটি সমীকরণ তৈরি করে, যেখান থেকে k বাদ দেওয়া যায়। আসল key-এর ক্ষেত্রেও এমন ঘটেছে, এজন্যই আপনি review করা library ব্যবহার করেন।
exercise:
  prompt: >
    Ethereum public key-এর Keccak-256 hash-এর শেষ 20 byte-কে address হিসেবে নেয়। একই ধারণাটি SHA-256 দিয়ে লিখুন
    (এটি একটি toy address, আসল নয়): `0x`-এর পরে hash-এর শেষ 40টি hex অক্ষর ফেরত দিন।
  hint: "20 byte মানে 40টি hex অক্ষর। text[-3:]-এর মতো negative slice স্ট্রিংয়ের শেষ অংশটি রাখে।"
---

## কেন এটা গুরুত্বপূর্ণ

আগের দুটি লেসনে যে কেউ লিখে দিতে পারত "Rina pays Omar 30"। মালিকবিহীন একটি ledger-এর এমন একটি উপায় দরকার, যা দিয়ে
জানা যায় Rina সত্যিই অনুমোদন করেছে, কোনো password server ছাড়া এবং প্রতিবার Rina-কে জিজ্ঞেস না করে। **digital signature**
এই সমস্যার সমাধান করে।

সাথে দায়িত্বও সরে আসে। ব্যাংকের অ্যাপে "forgot password" কাজ করে, কারণ নিয়ন্ত্রণ ব্যাংকের হাতে। নিজের key হলে কোনো
reset বাটন নেই। ডেভেলপার হিসেবে আপনি এমন screen আর contract ডিজাইন করবেন যেগুলো মানুষকে sign করতে বলে, তাই signature-এর
মানে আপনাকে জানতেই হবে।

## সহজ ব্যাখ্যা

শুরুতে আছে খুব বড় একটি random সংখ্যা, **private key**। গণিত এটি থেকে বানায় একটি **public key**। public থেকে private-এ
ফিরে যাওয়া বাস্তবে সম্ভব নয়। public key থেকে আমরা আরও ছোট একটি **address** বানাই।

```text
 random সংখ্যা          একমুখী গণিত             hash, শেষ 20 byte রাখুন
 PRIVATE KEY  ------------------->  PUBLIC KEY  ------------------->  ADDRESS
 (কাউকে দেবেন না)                    (প্রকাশ্য হতে পারে)                 (এটি শেয়ার করেন)
      |                                  |
      | sign(message)                    | verify(message, signature)
      v                                  v
  SIGNATURE  ------ message-এর সাথে যায় ------->  True / False
```

* **sign(private key, message)** ঠিক ওই message-এর জন্য একটি signature দেয়।
* **verify(public key, message, signature)** যে কাউকে জানায় signature-টি সঠিক কি না। কোনো গোপন তথ্য লাগে না।

সাধারণ Ethereum account secp256k1 নামের একটি curve-এর উপর ECDSA algorithm ব্যবহার করে। address হলো public key-এর
Keccak-256 hash-এর শেষ 20 byte, যা `0x` এবং 40টি hex অক্ষরে লেখা হয়।

**wallet** হলো এমন একটি প্রোগ্রাম বা device যা key রাখে, আপনার account-গুলো দেখায় এবং আপনি রাজি হলে sign করে। coin
এর ভেতরে থাকে না। সেগুলো ledger-এর entry।

## বাস্তব জীবনের উপমা

পুরোনো দিনের ব্যক্তিগত মোমের সিলমোহরের কথা ভাবুন। আপনি চিঠিতে ছাপ দেন, আর যারা আপনার সিল চেনে তারা যাচাই করতে পারে।
digital signature-এ দুটি জিনিস আরও ভালো। প্রথমত, ছাপটি চিঠির উপর নির্ভর করে: কেউ সেটা কেটে অন্য চিঠিতে লাগাতে পারে
না। দ্বিতীয়ত, আপনার হাজারটা ছাপ দেখেও কেউ সিলটি নকল করতে পারে না।

একটি জিনিস একই থাকে: সিল যে *চুরি* করে সে আপনার হয়ে sign করতে পারে, আর ছাপগুলো নিখুঁত দেখায়।

## কোড উদাহরণ

**এটি খেলনা cryptography।** সংখ্যাগুলো এতই ছোট যে প্রোগ্রামটি শেষে key ভেঙে ফেলে। একটি signature scheme কেমন আচরণ করে
তা এতে দেখা যায় (এটি ছোট একটি Schnorr signature)। আসল ডেটার জন্য কখনো এটি, বা নিজের বানানো কিছু ব্যবহার করবেন না।

```python
import hashlib

P, Q, G = 2039, 1019, 4        # TOY parameters: real systems use numbers of about 256 bits or more


def h(*parts):
    text = "|".join(str(p) for p in parts)
    return int.from_bytes(hashlib.sha256(text.encode()).digest(), "big") % Q


def public_key(private):
    return pow(G, private, P)


def sign(private, message):
    k = h("one-time secret", private, message) or 1
    r = pow(G, k, P)
    e = h(r, public_key(private), message)
    return r, (k + e * private) % Q


def verify(public, message, signature):
    r, s = signature
    e = h(r, public, message)
    return pow(G, s, P) == r * pow(public, e, P) % P


rina_private = 777                          # toy value; a real key is a random 256-bit number
rina_public = public_key(rina_private)
order = "chain=toy-1|nonce=0|rina pays omar 30"
signature = sign(rina_private, order)

print("original order :", verify(rina_public, order, signature))
print("changed amount :", verify(rina_public, order.replace("30", "300"), signature))
print("other key      :", verify(public_key(500), order, signature))

guess = next(x for x in range(1, Q) if public_key(x) == rina_public)
print("toy key broken by trying every number:", guess)
```

## ধাপে ধাপে বিশ্লেষণ

1. `public_key` ব্যবহার করে modular power। এটি হিসাব করা সহজ, কিন্তু *বড়* সংখ্যার ক্ষেত্রে উল্টো দিকে যাওয়া বাস্তবসম্মত নয়।
2. `sign` একটি one-time secret `k` বানায়। দুটি আলাদা message-এ একই `k` কখনো ব্যবহার করা যাবে না, কারণ তখন যে কেউ
   private key হিসাব করে ফেলতে পারে। আসল library আপনার হয়ে এটি সামলায়। সেগুলো ব্যবহার করার এটি একটি কারণ।
3. `e` মানটি একটি hash, যার মধ্যে message আছে। তাই `30`-কে `300` করলে signature ভেঙে যায়।
4. `verify` শুধু প্রকাশ্য মান ব্যবহার করে। একটি node কোনো গোপন তথ্য না জেনেই দশ লক্ষ signature যাচাই করতে পারে।
5. শেষ লাইনগুলো সম্ভাব্য 1,018টি key-র সবই চেষ্টা করে মুহূর্তেই Rina-রটি খুঁজে পায়। 256-bit key হলে একই লুপ কখনো শেষ
   হতো না। নিরাপত্তা আসে সংখ্যার আকার আর ভালোভাবে পরীক্ষিত algorithm থেকে, কোড গোপন রাখা থেকে নয়।

## আরেকটি উদাহরণ

ধাপে ধাপে বিশ্লেষণে বলা হয়েছিল, one-time secret `k` কখনো দুবার ব্যবহার করা যাবে না। এই প্রোগ্রামটি দেখায় কেন। একজন
অসতর্ক ডেভেলপার `k` স্থির রেখে দিয়েছেন, Rina দুটি আলাদা order-এ sign করেছে, আর একজন পর্যবেক্ষক শুধু প্রকাশ্য ডেটা থেকেই
তার private key হিসাব করে ফেলে। এখানেও আগের সেই **toy** সংখ্যাগুলোই ব্যবহার করা হয়েছে।

```python
import hashlib

P, Q, G = 2039, 1019, 4        # TOY parameters


def h(*parts):
    text = "|".join(str(p) for p in parts)
    return int.from_bytes(hashlib.sha256(text.encode()).digest(), "big") % Q


private, k = 777, 123          # BUG: k stays the same for every message
public = pow(G, private, P)


def bad_sign(message):
    r = pow(G, k, P)
    return r, (k + h(r, public, message) * private) % Q


first, second = "rina pays omar 30", "rina pays sadia 5"
r1, s1 = bad_sign(first)
r2, s2 = bad_sign(second)
print("same r:", r1 == r2)

e1, e2 = h(r1, public, first), h(r2, public, second)
found = (s1 - s2) * pow(e1 - e2, -1, Q) % Q       # uses only public values
print("recovered key:", found)
print("matches public key:", pow(G, found, P) == public)
```

এখানে নতুন যা আছে:

* আক্রমণকারী সব key চেষ্টা করে না। প্রতিটি signature একটি সমীকরণ, `s = k + e * private`। `k` একই হলে দুটি সমীকরণ বিয়োগ
  করলে `k` বাদ পড়ে যায়, থাকে শুধু `private`।
* `r` ভুলটি ফাঁস করে দেয়: একই `r`-ওয়ালা দুটি signature একই `k` ব্যবহার করেছে, আর chain-এ এটা যে কেউ দেখতে পায়।
* `pow(x, -1, Q)` হলো modular inverse, অর্থাৎ এই ধরনের গণিতে "ভাগ"।
* আউটপুট হলো `same r: True`, তারপর `recovered key: 777` এবং `matches public key: True`। আসল বড় key-ও একইভাবে ভাঙবে,
  কারণ পদ্ধতিটি সংখ্যার আকারের উপর নির্ভর করে না।

## Seed phrase

বেশিরভাগ wallet শুরুতে 12 বা 24টি শব্দ দেখায়। প্রচলিত standard, BIP-39, এভাবে কাজ করে:

* 12টি শব্দে থাকে 128 bit random ডেটা এবং 4-bit checksum। 24টি শব্দে থাকে 256 bit ও 8-bit checksum।
* প্রতিটি শব্দ 2,048টি শব্দের একটি তালিকা থেকে বাছাই করা, তাই একটি শব্দ 11 bit বোঝায়।
* শব্দগুলো (এবং ঐচ্ছিক একটি passphrase) থেকে একটি seed তৈরি হয়। seed থেকে wallet অনেকগুলো private key হিসাব করে,
  সবসময় একই ক্রমে।

কাজেই শব্দগুলো কোনো অ্যাপের password নয়। ওগুলো পাঠযোগ্য আকারে **key-গুলোই**। শব্দগুলো তৈরি হতে হবে wallet-এর random
generator দিয়ে, কোনো মানুষের বাছাই করা নয়। শেখার জন্য এমন wallet ব্যবহার করুন যাতে শুধু testnet-এর অর্থ আছে, আর কখনো
কোনো phrase বা private key সোর্স কোড, chat, screenshot বা ওয়েবসাইটে paste করবেন না।

## signature যা বলে না

signature-এর সময় বা স্থান সম্পর্কে কোনো ধারণা নেই। "pay 30" একবার বৈধ হলে একই byte-গুলো আবারও বৈধ। একে বলে **replay**।
তাই sign করা message-এ থাকতে হবে:

* একটি **nonce**: এমন একটি সংখ্যা যা প্রতি account-এ মাত্র একবার ব্যবহার হয়;
* একটি **chain id**, যাতে test network-এর order অন্য chain-এ বৈধ না হয় (Ethereum এটি EIP-155-এ যোগ করেছে);
* কোনো নির্দিষ্ট অ্যাপ্লিকেশনের জন্য message হলে: অ্যাপ্লিকেশনের নাম ও contract address। EIP-712 standard এর জন্য একটি
  কাঠামো দেয়। EIP-712 আপনার হয়ে nonce গোনে না; সেটা আপনার contract-কেই করতে হবে।

sign করার আগে পড়েও নিন। আক্রমণকারীরা গণিত খুব কমই ভাঙে। তারা একজন মানুষকে একটি নিরীহ বাটন দেখিয়ে এমন signature চায়,
যা token বা account-এর নিয়ন্ত্রণ দিয়ে দেয়। 2025 সালের Pectra upgrade থেকে একটি সাধারণ account কোনো contract-এর কোড
চালানোর অনুমতিও (EIP-7702) sign করতে পারে। এটি কাজের জিনিস, আবার ভুল হাতে পড়লে ভীষণ শক্তিশালী।

## সাধারণ ভুলগুলো

* **"আমার coin আমার wallet অ্যাপে আছে" বলা।** seed নিরাপদ থাকলে ফোন হারালেও সমস্যা নেই। seed হারালে সমস্যা।
* **repository-তে key রাখা।** bot-গুলো প্রকাশ্য কোড scan করে। একবার commit হওয়া key চুরি হয়ে গেছে বলে ধরে নিতে হবে,
  ফাইলটি পরে মুছে দিলেও।
* **নিজে cryptography লেখা।** রক্ষণাবেক্ষণ হয় এবং review করা library ব্যবহার করুন।
* **nonce আর chain id ছাড়া sign করা।** কেউ না কেউ signature-টি আবার ব্যবহার করবে।
* **address-কে পরিচয় ভাবা।** একজনের অনেক address থাকতে পারে, আর একটি address একটি দলেরও হতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটিতে কোড উদাহরণের toy `sign` ও `verify` ফাংশন ব্যবহার করুন।

1. **অন্য একটি chain।** একই order-এ `chain=toy-1`-এর বদলে `chain=toy-2` দিয়ে Rina-র `signature` যাচাই করুন।
   *প্রত্যাশিত:* `False`।
2. **ক্ষতিগ্রস্ত signature।** `r, s = signature` নিয়ে মূল order-টি `(r, (s + 1) % Q)` দিয়ে যাচাই করুন।
   *প্রত্যাশিত:* `False`।
3. **শব্দ গুনুন।** একটি wallet 18টি শব্দ দেখাল। প্রতিটি শব্দ 11 bit বোঝায়, আর BIP-39 প্রতি 32টি random bit-এর জন্য
   1টি checksum bit যোগ করে। মোট, random ও checksum bit হিসাব করুন। *প্রত্যাশিত:* মোট 198, random 192, checksum 6।

অনুশীলনে সবসময় বানানো toy key ব্যবহার করুন। যে key কোনো মূল্যবান কিছু নিয়ন্ত্রণ করে, তার জায়গা কখনোই test script-এ নয়।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটিতে `next_nonce`-সহ ছোট একটি `Account` ক্লাস যোগ করুন। এর `accept(order, signature)` মেথডকে ভুল signature, ভুল
chain নাম এবং পরবর্তী nonce নয় এমন nonce প্রত্যাখ্যান করতে হবে, প্রতিটির জন্য আলাদা বার্তাসহ। তিনটি ক্ষেত্রই পরীক্ষা
করুন, তারপর একই বৈধ order দুবার পরীক্ষা করুন।

## সারসংক্ষেপ

* private key sign করে, public key যাচাই করে, আর address হলো public key-এর একটি সংক্ষিপ্ত রূপ।
* বৈধ signature শুধু এটুকুই প্রমাণ করে যে key-ধারী কেউ ঠিক এই byte-গুলোতে sign করেছে, এর বেশি কিছু নয়।
* seed phrase হলো একটি wallet-এর সব key-র পাঠযোগ্য রূপ। যার কাছে এটি থাকে, account-গুলোর নিয়ন্ত্রণ তার।
* message-এ nonce, chain id এবং অ্যাপ্লিকেশনের তথ্য থাকলে replay আটকায়।
* আসল key-এর জন্য review করা library ব্যবহার করুন; এই লেসনের কোডটি খেলনা।
