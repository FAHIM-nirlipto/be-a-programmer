---
title: "Cryptography-র প্রাথমিক ধারণা: Encoding, Encryption এবং নিজে বানানো cipher কেন ব্যর্থ হয়"
objectives:
  - encoding, encryption ও hashing আলাদা করা এবং কোনটি secret রক্ষা করে তা বলা।
  - Base64 কেন encryption নয় তা ব্যাখ্যা করা এবং কোডে এর অপব্যবহার ধরা।
  - symmetric ও public-key cryptography ধারণার স্তরে বর্ণনা করা এবং কোনটি কোথায় ব্যবহৃত হয় তা জানা।
  - একটি খেলনা cipher (Caesar বা repeating-key XOR) ভেঙে দেখা, যাতে বোঝা যায় কেন কখনো নিজে cipher বানাতে নেই।
quiz:
  - question: "একটি config ফাইলে `password: UzNjcmV0IQ==` লেখা, আর কমেন্টে বলা এটি encrypted। কোনটি সত্য?"
    options:
      - "এটি নিরাপদ - key ছাড়া কেউ Base64 পড়তে পারে না"
      - "এটি কেবল Base64 encoding; যে কেউ কোনো key ছাড়াই decode করতে পারে, তাই পাসওয়ার্ডটি কার্যত plain text-এ আছে"
      - "এটি একটি SHA-256 hash, তাই উল্টানো যায় না"
      - "ফাইলের নাম গোপন থাকলে এটি নিরাপদ"
    explanation: Base64 হলো একটি encoding - byte-কে টেক্সটে বদলানোর প্রকাশ্য, key-বিহীন পদ্ধতি। decode করতে কোনো secret লাগে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: standard library-র এক লাইন কোডই Base64 উল্টে দেয়। ঠিক এই প্যাটার্নটি HTTP Basic auth header-এ দেখা যায়, তাই Basic auth শুধু HTTPS-এর উপর দিয়েই যাওয়া উচিত।
  - question: symmetric ও public-key cryptography নিয়ে কোন বক্তব্যটি সঠিক?
    options:
      - "Symmetric crypto একটি ভাগাভাগি করা secret key ব্যবহার করে; public-key crypto ব্যবহার করে একটি key pair, যার public key খোলাখুলি দেওয়া যায়"
      - "Public-key crypto দ্রুততর, তাই বড় ফাইল সরাসরি encrypt করতে এটি ব্যবহার হয়"
      - "Symmetric crypto-তে কোনো key নেই"
      - "দুটি একই জিনিস, শুধু নাম আলাদা"
    explanation: "AES হলো symmetric (একটি ভাগাভাগি করা key, খুব দ্রুত)। RSA ও elliptic-curve পদ্ধতি key pair ব্যবহার করে। TLS public-key crypto দিয়ে একটি symmetric key-তে একমত হয়, তারপর মূল ডেটার জন্য AES (বা ChaCha20) ব্যবহার করে।"
  - question: Repeating-key XOR "একই key দিয়ে উল্টানো যায়"। এটি কী প্রিন্ট করে?
    explanation: "plaintext-এর কিছু অংশ জানা থাকলে (বা অনুমান করতে পারলে) ciphertext XOR plaintext আপনাকে key দিয়ে দেয়। এখানে key byte হলো 'Z'। একে known-plaintext attack বলে।"
  - question: AES-এর মতো শক্তিশালী cipher হলেও ECB mode তথ্য ফাঁস করে কেন?
    options:
      - "ECB ছোট key ব্যবহার করে"
      - "ECB প্রতিটি block আলাদাভাবে encrypt করে, তাই একই plaintext block থেকে একই ciphertext block আসে এবং প্যাটার্ন ফুটে ওঠে"
      - "ECB কোনো key-ই ব্যবহার করে না"
      - "ECB ঠিকই আছে; এটিই প্রস্তাবিত ডিফল্ট"
    explanation: এর বদলে ভালোভাবে যাচাই করা library থেকে AES-GCM (বা ChaCha20-Poly1305)-এর মতো authenticated mode ব্যবহার করুন।
  - question: ইনপুট যা-ই হোক, hash-এর আকার নির্দিষ্ট। এটি কী প্রিন্ট করে?
    explanation: SHA-256 সবসময় 256 bit দেয়, অর্থাৎ 64টি hex অক্ষর, ইনপুট 1 byte হোক বা 10000 byte। ভিন্ন ইনপুটে ভিন্ন fingerprint আসে।
  - question: একটি টিম AES-GCM দিয়ে গ্রাহকের ফোন নম্বর encrypt করে এবং কোডের সাথে একই Git repository-তে key commit করে। মূল সমস্যা কী?
    options:
      - "ফোন নম্বরের জন্য AES-GCM অনেক দুর্বল"
      - "repository পড়তে পারে এমন যে কেউ key পেয়ে যায়, তাই encryption তেমন কিছু রক্ষা করে না; key আলাদা রাখতে হবে এবং তার অ্যাক্সেস সীমিত করতে হবে"
      - "ফোন নম্বর encrypt করা যায় না"
      - "ডেটা বরং Base64 encode করা উচিত"
    explanation: algorithm-এ কোনো দোষ নেই। encryption ততটাই শক্ত যতটা key গোপন থাকে, আর কোডের সাথে রাখা key Git history-তেও থেকে যায়।
exercise:
  prompt: >
    একটি "গোপন" বার্তা Caesar cipher দিয়ে রক্ষা করা হয়েছিল, যা প্রতিটি অক্ষর 3 ঘর সামনে সরায় (A->D, X->A)।
    `decrypt` সম্পূর্ণ করুন যাতে এটি অক্ষরগুলো 3 ঘর পেছনে সরায়, বড়/ছোট হাতের রূপ বজায় রাখে এবং স্পেস ও
    যতিচিহ্ন অপরিবর্তিত রাখে। প্রোগ্রামটিকে উদ্ধার করা বার্তা প্রিন্ট করতে হবে।
  hint: "ছোট হাতের অক্ষরের জন্য: chr((ord(ch) - ord('a') - shift) % 26 + ord('a'))। বড় হাতের জন্য 'A' দিয়ে একইভাবে করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

Cryptography পাসওয়ার্ড, কার্ড নম্বর, চ্যাট বার্তা এবং আপনার খোলা প্রতিটি HTTPS পেজ রক্ষা করে। ভুলভাবে ব্যবহার করলে
ক্ষতিটা হয় নীরবে: কোড ঠিকই চলে, ডেটা দেখতে এলোমেলোই থাকে, আর কোনো আক্রমণকারী পড়ে ফেলা পর্যন্ত কেউ টের পায় না।
"Cryptographic failures" OWASP Top 10-এর একটি শ্রেণি, আর এর পেছনের অনেক ঘটনাই গণিতের চতুর আক্রমণ নয় - ডেভেলপাররা
Base64-কে "encryption" বলেছেন, নিজের cipher বানিয়েছেন, বা যে ডেটা রক্ষা করছেন তার পাশেই key রেখেছেন।

একটি সিস্টেম রক্ষা করতে আপনাকে গণিতবিদ হতে হবে না। জানতে হবে কোন টুল কোন কাজ করে, code review-তে চিরাচরিত অপব্যবহারগুলো
চিনতে হবে, এবং নিজে বানানো কিছুর বদলে সবসময় ভালোভাবে পরীক্ষিত library হাতে নিতে হবে।

## সহজ ব্যাখ্যা

তিনটি অপারেশন দেখতে একরকম (তিনটিই পড়ার মতো ডেটাকে অদ্ভুত টেক্সটে বদলায়), কিন্তু কাজ পুরোপুরি আলাদা:

| অপারেশন | key লাগে? | উল্টানো যায়? | কাজ | উদাহরণ |
|---|---|---|---|---|
| **Encoding** | না | হ্যাঁ, যে কেউ পারে | ডেটাকে মাধ্যমের উপযোগী করা (টেক্সট, URL, ইমেইল) | Base64, hex, URL encoding, UTF-8 |
| **Encryption** | হ্যাঁ | হ্যাঁ, শুধু key দিয়ে | ডেটা **confidential** রাখা | AES-GCM, ChaCha20-Poly1305, RSA-OAEP |
| **Hashing** | না | না (একমুখী) | ডেটার fingerprint নেওয়া, **integrity** যাচাই | SHA-256, SHA-3 (MD5 ও SHA-1 ভাঙা) |

```text
 ENCODING     "hi" --base64--> "aGk="  --base64 decode-->  "hi"      (anyone can undo it)

 ENCRYPTION   "hi" --AES + key--> 9f3a...  --AES + same key--> "hi"  (only key holders)

 HASHING      "hi" --SHA-256--> 8f43...   --X-- no way back         (compare, never decrypt)
```

**Symmetric encryption**-এ তালা লাগানো ও খোলার জন্য একটিই secret key - বাড়ির চাবির মতো, যার কপি আপনি ও আপনার পরিবার
রাখেন। এটি দ্রুত, তাই আসল ডেটা এটি দিয়েই encrypt হয় (AES হলো standard)। কঠিন অংশটি হলো key নিরাপদে ভাগ করা।

**Public-key (asymmetric) cryptography** একটি key *জোড়া* ব্যবহার করে। public key প্রকাশ করা যায়; private key কখনো তার
মালিকের হাতছাড়া হয় না। আপনার public key দিয়ে যে কেউ আপনার জন্য encrypt করতে পারে, আর শুধু আপনার private key-ই decrypt
করতে পারে। একই ধারণা উল্টো দিকে খাটালে পাওয়া যায় **digital signature**: আপনি private key দিয়ে সই করেন, সবাই public key
দিয়ে যাচাই করে। এটি ধীর, তাই আসল সিস্টেম দুটিকে মিলিয়ে ব্যবহার করে: TLS public-key crypto দিয়ে সার্ভারের পরিচয় যাচাই
করে ও একটি নতুন symmetric key-তে একমত হয়, তারপর সেই symmetric key দিয়ে ট্রাফিক encrypt করে।

**Kerckhoffs's principle**: আক্রমণকারী key ছাড়া সিস্টেমের সবকিছু জানলেও সিস্টেমটিকে নিরাপদ থাকতে হবে। যে cipher-এর
নিরাপত্তা "আমার algorithm কীভাবে কাজ করে কেউ জানে না" তার উপর দাঁড়িয়ে, কেউ আপনার কোড পড়লেই সেটি ভেঙে যায়।

## বাস্তব জীবনের উপমা

Encoding হলো Morse code-এ চিঠি লেখা: দেখতে অদ্ভুত, কিন্তু প্রকাশ্য Morse টেবিল হাতে যে কেউ পড়তে পারে। Encryption হলো
চিঠিটি সিন্দুকে রাখা: চাবি যার আছে সে-ই খোলে। Hashing হলো চিঠিটির আঙুলের ছাপ নেওয়া: পরে যাচাই করতে পারবেন কোনো চিঠি
ছাপের সাথে মেলে কি না, কিন্তু ছাপ থেকে চিঠি আবার বানাতে পারবেন না।

নিজে বানানো cipher হলো দরজার হাতল আর পেপার ক্লিপ দিয়ে নিজের বানানো তালার মতো। *আপনি* চাবি ছাড়া খুলতে পারেন না বলে
নিরাপদ মনে হয় - অথচ পাকা তালার মিস্ত্রি কয়েক সেকেন্ডেই খুলে ফেলেন।

## কোড উদাহরণ

এই প্রোগ্রাম তিনটি জিনিস দেখায়: Base64 কোনো সুরক্ষা দেয় না, hash উল্টানো যায় না তবে তুলনা করা যায়, আর repeating-key
XOR "cipher" ভেঙে পড়ে যখনই আক্রমণকারী বার্তার কয়েকটি অক্ষর জানতে পারে।

```python
import base64
import hashlib

# 1. Encoding is not encryption
secret = b"db_password=S3cret!"
encoded = base64.b64encode(secret)
print("encoded:", encoded.decode())
print("decoded by anyone:", base64.b64decode(encoded).decode())

# 2. Hashing is one-way, but deterministic
fingerprint = hashlib.sha256(b"hello").hexdigest()
print("sha256:", fingerprint[:16], "...")
print("same input, same hash:", hashlib.sha256(b"hello").hexdigest() == fingerprint)

# 3. A home-made XOR cipher and a known-plaintext attack
def xor(data, key):
    return bytes(b ^ key[i % len(key)] for i, b in enumerate(data))

key = b"k3y"
ciphertext = xor(b"Meeting moved to Friday 10am, bring the report.", key)
print("ciphertext:", ciphertext.hex()[:24], "...")

# The attacker guesses that internal memos start with "Mee" (e.g. "Meeting")
guess = b"Mee"
recovered_key = xor(ciphertext[:3], guess)
print("recovered key:", recovered_key.decode())
print("full message:", xor(ciphertext, recovered_key).decode())
```

## ধাপে ধাপে বিশ্লেষণ

1. `base64.b64encode` byte-কে নিরাপদ প্রিন্টযোগ্য অক্ষরে বদলায়। আউটপুট `ZGJfcGFzc3dvcmQ9UzNjcmV0IQ==` *দেখতে* এলোমেলো,
   কিন্তু `b64decode` কোনো key ছাড়াই সেটি উল্টে দেয়। শেষের `==` padding হলো Base64-এর চেনা চিহ্ন।
2. `hashlib.sha256` নির্দিষ্ট আকারের 256-bit fingerprint (64টি hex অক্ষর) তৈরি করে। একই ইনপুট সবসময় একই hash দেয়, এজন্যই
   integrity যাচাইয়ে hash কাজে লাগে - আর এজন্যই পাসওয়ার্ডের বাড়তি সুরক্ষা লাগে (salt ও ধীর hash), যা পরের মডিউলে
   শিখবেন।
3. `xor` বার্তার প্রতিটি byte-কে key-র একটি byte-এর সাথে মেশায়, key বারবার ঘুরিয়ে। XOR নিজেই নিজের উল্টো:
   `(p ^ k) ^ k == p`। তাই একই ফাংশন encrypt-ও করে, decrypt-ও করে।
4. দুর্বলতাটি: `c ^ p == k`। আক্রমণকারী কিছু plaintext জানলে বা অনুমান করতে পারলে - ফাইলের header, সম্ভাষণ, log-এর বাঁধা
   prefix - key-র byte বিনা খরচে পেয়ে যান। 3-byte key হলে তিনটি অক্ষর অনুমান করলেই পুরো বার্তা ভেঙে যায়।
5. Caesar cipher (অনুশীলনীটি) আরও দুর্বল: সম্ভাব্য key মাত্র 25টি, তাই আক্রমণকারী সবগুলোই চেষ্টা করে দেখতে পারেন, বা অক্ষর
   গুনে (ইংরেজিতে সবচেয়ে বেশি আসে `e`) shift বের করতে পারেন।
6. **ECB mode** দেখায় যে শক্তিশালী cipher-ও বাজেভাবে ব্যবহার করা যায়। ECB প্রতিটি 16-byte block আলাদাভাবে encrypt করে, তাই
   একই plaintext block থেকে একই ciphertext block আসে। AES-ECB দিয়ে একটি ছবি encrypt করলেও ছবির আদল দেখা যায়। আধুনিক
   কোড authenticated mode (AES-GCM, ChaCha20-Poly1305) ব্যবহার করে, যা কারসাজিও ধরে ফেলে।

```text
  AES-ECB:   [block A][block A][block B]  ->  [X1][X1][Y7]     repeated pattern visible
  AES-GCM:   [block A][block A][block B]  ->  [Q4][M9][T2]+tag  random-looking, tamper-evident
```

আসল প্রজেক্টে পাইথনের standard library-তে ইচ্ছা করেই কোনো সাধারণ-উদ্দেশ্যের cipher নেই। আপনি যাচাই করা package ব্যবহার
করেন (যেমন `cryptography` library-র Fernet বা AESGCM) এবং শ্রম দেন **key management**-এ: key কোথায় থাকবে, কে পড়তে পারবে,
আর কীভাবে rotate হবে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে cipher ভেঙেছিল কারণ আক্রমণকারী কিছু plaintext জানতেন। এখানে আক্রমণকারী **কিছুই** জানেন না, তবুও ডেটা ফাঁস
হয়। আমরা একটি খেলনা block cipher বানাই যা ECB mode-এর মতো প্রতিটি 8-byte block আলাদাভাবে encrypt করে, তারপর আউটপুটে
পুনরাবৃত্ত block গুনি।

```python
def toy_ecb(data, key):
    blocks = []
    for start in range(0, len(data), 8):
        block = data[start:start + 8]
        blocks.append(bytes(b ^ key[i] for i, b in enumerate(block)))
    return blocks

key = b"K9#mQ2!x"   # a toy key for your own demo data only
marks = b"ROLL01:FROLL02:AROLL01:FROLL03:AROLL01:F"

encrypted = toy_ecb(marks, key)
for number, block in enumerate(encrypted, start=1):
    print(number, block.hex())

print("blocks:", len(encrypted), "different:", len(set(encrypted)))

repeats = [n for n, block in enumerate(encrypted, start=1) if block == encrypted[0]]
print("same as block 1:", repeats)
```

এখানে নতুন যা আছে:

* কোনো key বা অনুমান করা শব্দ লাগে না: একই plaintext block একই ciphertext block দেয়, আর তা চোখে দেখা যায়।
* পর্যবেক্ষক জেনে যান যে 1, 3 ও 5 নম্বর রেকর্ড হুবহু এক। এর একটি জানলে তিনটিই জানা হয়ে যায়।
* `set` প্রতিটি ভিন্ন মান একবার করে রাখে, তাই লিস্টের চেয়ে set ছোট মানে কিছু পুনরাবৃত্ত হয়েছে।
* প্রোগ্রামটি পাঁচ লাইন hex প্রিন্ট করে, তারপর `blocks: 5 different: 3` এবং `same as block 1: [1, 3, 5]`।
* AES-GCM-এর মতো আসল authenticated mode-এ এই পুনরাবৃত্তি দেখা যায় না। খেলনা cipher মেরামত করবেন না; বদলে ফেলুন।

## সাধারণ ভুলগুলো

* **Base64 (বা hex, বা URL encoding)-কে "encryption" বলা।** config ফাইল, cookie বা API response-এ শুধু Base64 encode করা
  secret যে কেউ পড়তে পারে।
* **নিজে cipher বানানো।** পাসওয়ার্ড দিয়ে XOR, অক্ষর সরানো, স্ট্রিং উল্টানো বা byte "মেশানো" - সবই known-plaintext ও
  frequency analysis-এর কাছে হার মানে। রক্ষণাবেক্ষণ হয় এমন library থেকে standard algorithm ব্যবহার করুন।
* **ডেটার পাশে key hard-code করা।** একই repository বা ডেটাবেস সারিতে key রেখে encryption করলে কিছুই রক্ষা হয় না। key রাখুন
  secrets manager-এ বা environment-ভিত্তিক configuration-এ।
* **AES-GCM-এ ECB mode ব্যবহার বা nonce পুনরায় ব্যবহার।** দুটিই plaintext সম্পর্কে তথ্য ফাঁস করে।
* **সিকিউরিটিতে MD5 বা SHA-1 ব্যবহার।** দুটিরই বাস্তবে সম্ভব collision attack আছে; SHA-256 বা তার চেয়ে ভালো কিছু ব্যবহার
  করুন।
* **যেখানে hash করা উচিত সেখানে encrypt করা।** পাসওয়ার্ড ধীর password hash দিয়ে hash করতে হয়, encrypt নয় - ব্যবহারকারীর
  পাসওয়ার্ড আপনার কখনো ফেরত পড়ার দরকার হয় না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, শুধু নিজের বানানো টেক্সট ব্যবহার করে।

1. **Encode।** `b"hello"`-কে Base64 encode করে ফলাফলটি টেক্সট হিসেবে প্রিন্ট করুন।
   *প্রত্যাশিত:* `aGVsbG8=`।
2. **hex decode।** `"6869207468657265"`-এর উপর `bytes.fromhex` চালিয়ে decode করা টেক্সট প্রিন্ট করুন।
   *প্রত্যাশিত:* `hi there`।
3. **key বড্ড কম।** `xor` ফাংশন ও এক byte-এর key `bytes([42])` দিয়ে `b"meet at noon"` encrypt করুন। এরপর ফলাফলের উপর
   এক byte-এর 256টি key-ই চেষ্টা করুন এবং যে key-র আউটপুটে `b" at "` আছে তা প্রিন্ট করুন।
   *প্রত্যাশিত:* `42`।

এক, দুই ও তিন byte-এর সম্ভাব্য key কয়টি তা গুনে দেখুন, তাহলেই বুঝবেন আসল key কেন অন্তত 16 byte হয়।

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের কোনো পুরোনো প্রজেক্টে (বা নিজের মালিকানার কোনো practice repository-তে) `b64encode`, `base64`, `encrypt`,
`xor` ও `secret` খুঁজুন। প্রতিটি ফলাফলের জন্য এক লাইন লিখুন: এটি encoding, encryption নাকি hashing - আর কাজটির জন্য এটি
সঠিক টুল কি? এরপর তিন বাক্যে একজন সহকর্মীকে বুঝিয়ে লিখুন "password encryption" ফাংশনে `base64` কেন একটি vulnerability,
এবং বদলে কী ব্যবহার করা উচিত। সবসময় শুধু নিজের মালিকানার বা রিভিউ করার লিখিত অনুমতি থাকা কোড ও সিস্টেমই বিশ্লেষণ করুন।

## সারসংক্ষেপ

* Encoding (Base64, hex) কেবল রূপ বদলায়, কিছুই রক্ষা করে না; যে কেউ উল্টাতে পারে।
* Encryption ডেটা গোপন রাখে এবং key লাগে; symmetric crypto (AES) দ্রুত, public-key crypto (RSA, elliptic curve) key
  exchange ও signature-এর সমাধান দেয়, আর TLS দুটিকে মিলিয়ে ব্যবহার করে।
* Hashing হলো integrity-র জন্য একমুখী fingerprint; সিকিউরিটি ব্যবহারে MD5 ও SHA-1 ভাঙা।
* Caesar ও repeating-key XOR-এর মতো নিজে বানানো cipher brute force, frequency analysis বা কয়েকটি জানা অক্ষরেই ভেঙে যায়।
* standard algorithm, AES-GCM-এর মতো authenticated mode ও রক্ষণাবেক্ষণ হয় এমন library ব্যবহার করুন - আর key রক্ষা করুন।
