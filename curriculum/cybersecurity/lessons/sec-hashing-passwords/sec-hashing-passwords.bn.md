---
title: "Hashing ও পাসওয়ার্ড সংরক্ষণ: Salt, ধীর Hash এবং নিরাপদ তুলনা"
objectives:
  - cryptographic hash function-এর বৈশিষ্ট্যগুলো এবং MD5 ও SHA-1 কেন ভাঙা তা ব্যাখ্যা করা।
  - দ্রুত hash কেন পাসওয়ার্ডের জন্য ভুল এবং salt কীভাবে rainbow table-কে অকেজো করে তা ব্যাখ্যা করা।
  - hashlib.pbkdf2_hmac বা hashlib.scrypt এবং নিজেই নিজের বর্ণনা দেয় এমন রেকর্ড ফরম্যাট দিয়ে পাসওয়ার্ড hash ও যাচাই করা।
  - == এর বদলে hmac.compare_digest দিয়ে secret তুলনা করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: ইনপুট যত লম্বাই হোক, hash-এর আউটপুটের আকার নির্দিষ্ট। SHA-256 হলো 256 bit = 32 byte = 64টি hex অক্ষর।
  - question: দুজন ব্যবহারকারী দুজনেই "Dhaka2026" পাসওয়ার্ড বেছে নিলেন। ডেটাবেস salt ছাড়া sha256(password) রাখে। টেবিল চুরি করা আক্রমণকারী সাথে সাথে কী দেখতে পান?
    options:
      - "কিছুই না - hash সবকিছু লুকায়"
      - "দুজনের পাসওয়ার্ড যে একই, আর সেটি আগে থেকে হিসাব করা (rainbow) table বা wordlist-এ থাকলে পাসওয়ার্ডটি কী"
      - "শুধু পাসওয়ার্ডের দৈর্ঘ্য"
      - "ব্যবহারকারীদের ইমেইলের পাসওয়ার্ড"
    explanation: salt ছাড়া hash একই পাসওয়ার্ডের জন্য হুবহু এক হয়, আর প্রচলিত পাসওয়ার্ডের দ্রুত hash আগেই হিসাব করা থাকে। প্রতি ব্যবহারকারীর আলাদা random salt প্রতিটি সংরক্ষিত hash-কে আলাদা করে দেয়।
  - question: পাসওয়ার্ডের জন্য ধীর password hash (scrypt, Argon2id, bcrypt, অনেক iteration সহ PBKDF2) SHA-256-এর চেয়ে ভালো কেন?
    options:
      - "ধীর hash লম্বা আউটপুট দেয়"
      - "বৈধ লগইন একবার hash করে বলে খরচটা টেরই পায় না, কিন্তু কোটি কোটি পাসওয়ার্ড অনুমান করা আক্রমণকারী ঠিক সেই অনুপাতে ধীর হয়ে যায়"
      - "SHA-256 উল্টানো যায়"
      - "ধীর hash-এ salt লাগে না"
    explanation: "GPU সেকেন্ডে কোটি কোটি SHA-256 hash হিসাব করে। work factor (iteration বা memory খরচ) প্রতিটি অনুমানকে ব্যয়বহুল করে। ধীর hash-এও salt লাগে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: compare_digest ==-এর মতোই উত্তর দেয়, তবে প্রথম অমিল কোথায় তার উপর এর চলার সময় নির্ভর করে না, তাই সময় মেপে কোনো তথ্য বের করা যায় না।
  - question: আজকের দিনে পাসওয়ার্ড সংরক্ষণের কোন পছন্দটি গ্রহণযোগ্য?
    options:
      - "md5(password)"
      - "config ফাইলের key দিয়ে পাসওয়ার্ড AES-encrypt করা"
      - "আলাদা salt সহ Argon2id, scrypt বা bcrypt (অথবা বেশি iteration সহ PBKDF2-HMAC-SHA256)"
      - "sha1(salt + password)"
    explanation: MD5 ও SHA-1 ভাঙা এবং দ্রুত; encryption যে কেউ key পেলে উল্টাতে পারে। আলাদাভাবে পাসওয়ার্ডের জন্য বানানো hash ব্যবহার করুন।
  - question: একটি সংরক্ষিত রেকর্ড আজকের work factor-এর সাথে মিলিয়ে দেখা হচ্ছে। এটি কী প্রিন্ট করে?
    explanation: রেকর্ডটি চার ভাগে বিভক্ত হয়। 1000, 600000-এর চেয়ে কম, তাই এটি পুরোনো, আর চারটি hex অক্ষর aa11 হলো দুই byte salt।
  - question: একজন আক্রমণকারী শুধু ডেটাবেস কপি করেছেন। pepper কোথায় রাখলে তবুও কাজে দেবে?
    options:
      - "salt-এর সাথে একই টেবিলে"
      - "ডেটাবেসের বাইরে, যেমন একটি secrets manager-এ"
      - "প্রতিটি পাসওয়ার্ড রেকর্ডে hash-এর পরে"
      - "ব্রাউজারে পাঠানো লগইন পেজের source-এ"
    explanation: ডেটাবেস-চোর pepper না পেলে তবেই এটি কাজে দেয়। salt থাকে রেকর্ডের ভেতরে; pepper-কে থাকতে হবে অন্য কোথাও।
exercise:
  prompt: >
    প্রোগ্রামটির "hunter2" পাসওয়ার্ডের PBKDF2-HMAC-SHA256 hash-এর প্রথম 16টি hex অক্ষর প্রিন্ট করার কথা, salt
    b"academy-salt" ও 1000 iteration দিয়ে। এখন এটি একবার মাত্র দ্রুত, salt-বিহীন SHA-256 ব্যবহার করছে। এর জায়গায়
    hashlib.pbkdf2_hmac বসান। (অনুশীলনীটি দ্রুত রাখতে 1000 iteration; production-এ অনেক বেশি লাগে।)
  hint: "hashlib.pbkdf2_hmac('sha256', password.encode(), salt, iterations) byte ফেরত দেয় - তার উপর .hex() কল করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

ডেটাবেস চুরি হয়: SQL injection দিয়ে, ফাঁস হওয়া backup থেকে, ভুল কনফিগার করা cloud bucket বা ভেতরের লোকের হাতে। তা ঘটলে
আক্রমণকারী আর প্রতিটি ব্যবহারকারীর পাসওয়ার্ডের মাঝে একটিই জিনিস দাঁড়িয়ে থাকে: **আপনি সেটি কীভাবে রেখেছিলেন**। মানুষ
একই পাসওয়ার্ড বারবার ব্যবহার করে, তাই স্কুলের ছোট একটি পোর্টালের দুর্বল সংরক্ষণ পদ্ধতি সেই মানুষগুলোরই ইমেইল আর ব্যাংক
অ্যাকাউন্ট খুলে দিতে পারে। পাসওয়ার্ড ঠিকভাবে রাখা এমন অল্প কয়েকটি সিকিউরিটি কাজের একটি, যা প্রায় প্রতিটি ডেভেলপারকে
করতে হয়, আর সঠিক রেসিপিটি সুপরিচিত - ভুল করার কোনো অজুহাত নেই।

## সহজ ব্যাখ্যা

একটি **cryptographic hash function** যেকোনো ইনপুটকে নির্দিষ্ট আকারের fingerprint-এ বদলায়, এই বৈশিষ্ট্যগুলো সহ:

* **Deterministic** - একই ইনপুট সবসময় একই hash দেয়।
* **একমুখী (pre-image resistant)** - hash দেখে ইনপুট হিসাব করা যায় না।
* **Collision resistant** - একই hash-ওয়ালা দুটি ভিন্ন ইনপুট খুঁজে পাওয়া যায় না।
* **Avalanche effect** - একটি অক্ষর বদলালে পুরো hash বদলে যায়।

MD5 ও SHA-1 বাস্তবে collision resistance হারিয়েছে, তাই সিকিউরিটিতে এগুলো ভাঙা। fingerprint ও integrity-র জন্য SHA-256
ঠিক আছে। কিন্তু **পাসওয়ার্ডের** জন্য একা SHA-256-ও ভুল, কারণ এটি **দ্রুত**। চুরি করা hash হাতে আক্রমণকারী স্রেফ অনুমান
করেন: "123456" hash করেন, মেলান, "password" hash করেন, মেলান... GPU-তে সেকেন্ডে কোটি কোটি অনুমান। মানুষের বানানো বেশিরভাগ
পাসওয়ার্ড দ্রুতই ধরা পড়ে।

তিনটি প্রতিরক্ষা এটি ঠিক করে:

1. **Salt** - প্রতি ব্যবহারকারীর জন্য তৈরি একটি random মান (`secrets.token_bytes` থেকে 16 byte), যা hash-এর পাশেই রাখা হয়।
   এতে একই পাসওয়ার্ড থেকে আলাদা hash আসে, আর আগে থেকে হিসাব করা **rainbow table** (hash -> password-এর বিশাল খোঁজার
   টেবিল) অকেজো হয়ে যায়।
2. **ধীর, নিয়ন্ত্রণযোগ্য hash** - Argon2id, scrypt বা bcrypt (অথবা বেশি iteration সহ PBKDF2)। একটি লগইনে লাগে কয়েক দশ
   মিলিসেকেন্ড; আক্রমণকারীর কোটি কোটি অনুমানের প্রতিটিতেই লাগে সেই একই খরচ।
3. **Constant-time তুলনা** - `==`-এর বদলে `hmac.compare_digest`, যাতে সময় দেখে বোঝা না যায় শুরুর কয়টি byte মিলেছে।

```text
 REGISTER                                         LOGIN
 password ---+                                    typed password ---+
             |   salt = secrets.token_bytes(16)                     |   read salt + iterations
             v                                                      v   from the stored record
   pbkdf2_hmac(sha256, password, salt, 600000)        pbkdf2_hmac(sha256, typed, salt, iterations)
             |                                                      |
             v                                                      v
  store "pbkdf2_sha256$600000$<salt hex>$<hash hex>"    hmac.compare_digest(new_hash, stored_hash)
```

সংরক্ষিত রেকর্ডটি **নিজেই নিজের বর্ণনা দেয়**: algorithm, work factor, salt ও hash এক স্ট্রিংয়ে। তাই পরে work factor
বাড়ানো যায় - পুরোনো রেকর্ডওয়ালা কোনো ব্যবহারকারী সফলভাবে লগইন করলে নতুন সেটিং দিয়ে আবার hash করে নিন।

## বাস্তব জীবনের উপমা

দ্রুত hash হলো সস্তা তালা: একটি চেষ্টায় লাগে এক সেকেন্ড, তাই এক বালতি চাবি হাতে চোর দুপুরের আগেই সব চেষ্টা করে ফেলে। ধীর
hash এমন তালা যার প্রতিটি চেষ্টায় দশ সেকেন্ড লাগে - দিনে একবার খোলা মালিকের কিছু আসে যায় না, দশ হাজার চাবি চেষ্টা করা
লোকের সর্বনাশ। salt হলো প্রতিটি তালায় আলাদা নকশা খোদাই করা, যাতে এক তালার জন্য কাটা মাস্টার চাবি অন্যগুলো না খোলে।

## কোড উদাহরণ

```python
import hashlib
import hmac
import secrets

# Unsalted fast hashes: identical passwords give identical hashes
print("md5 alice:", hashlib.md5(b"password").hexdigest())
print("md5 bob:  ", hashlib.md5(b"password").hexdigest())

ITERATIONS = 600_000          # OWASP guidance for PBKDF2-HMAC-SHA256

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS)
    return f"pbkdf2_sha256${ITERATIONS}${salt.hex()}${digest.hex()}"

def verify_password(password: str, record: str) -> bool:
    algorithm, iterations, salt_hex, hash_hex = record.split("$")
    if algorithm != "pbkdf2_sha256":
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"),
                                 bytes.fromhex(salt_hex), int(iterations))
    return hmac.compare_digest(digest, bytes.fromhex(hash_hex))

alice = hash_password("password")
bob = hash_password("password")
print("same stored record?", alice == bob)
print("alice record starts:", alice[:30], "...")
print("correct password:", verify_password("password", alice))
print("wrong password:  ", verify_password("Password", alice))

# scrypt is also in the standard library (memory-hard)
s = hashlib.scrypt(b"password", salt=b"0123456789abcdef", n=2**14, r=8, p=1, dklen=32)
print("scrypt bytes:", len(s))
```

## ধাপে ধাপে বিশ্লেষণ

1. দুটি MD5 লাইন একই মান প্রিন্ট করে (`5f4dcc3b...`)। এই hash আগে দেখেছে এমন যে কেউ - আর এটি ফাঁস হওয়া প্রতিটি পাসওয়ার্ড
   তালিকাতেই আছে - জানে এর মানে "password"।
2. `secrets.token_bytes(16)` প্রতিটি কলে নতুন, অনুমান-অযোগ্য salt বানায়। সিকিউরিটির সাথে জড়িত যেকোনো কিছুতে `secrets`
   ব্যবহার করুন, কখনো `random` নয়।
3. `hashlib.pbkdf2_hmac("sha256", ...)` HMAC-SHA256 চালায় 600,000 বার। iteration সংখ্যাটিই work factor।
4. পরে যাচাই করতে যা যা লাগে রেকর্ডে সবই থাকে। salt গোপন **নয়**; তার কাজ অনন্যতা।
5. salt আলাদা হওয়ায় Alice ও Bob একই পাসওয়ার্ডেও আলাদা রেকর্ড পায় (`same stored record? False`)।
6. `verify_password` রেকর্ডটি parse করে, *সংরক্ষিত* salt ও iteration দিয়ে hash আবার হিসাব করে এবং `hmac.compare_digest` দিয়ে
   তুলনা করে। আগে algorithm-এর নাম যাচাই করায় অচেনা বা downgrade করা রেকর্ড প্রত্যাখ্যাত হয়।
7. `hashlib.scrypt` memory-hard: প্রতি অনুমানে অনেক RAM লাগে, যা GPU-ওয়ালা আক্রমণকারীকে আরও বেশি ভোগায়। অন্য দুটি
   প্রস্তাবিত পছন্দ Argon2id (`argon2-cffi` package দিয়ে) ও bcrypt; Django ও Spring Security-র মতো framework-এ এগুলো আগে
   থেকেই আছে - নিজের কোডের চেয়ে framework-এর password hasher-কে অগ্রাধিকার দিন।

**Pepper** হলো একটি বাড়তি secret (ডেটাবেসের বাইরে, যেমন secrets manager-এ রাখা), যা প্রতিটি hash-এ মেশানো হয়। শুধু ডেটাবেস
ফাঁস হলে এটি কাজে দেয়। এটি বাড়তি পাওনা, salt ও ধীর hash-এর বিকল্প কখনোই নয়।

## আরেকটি উদাহরণ

ভালোভাবে সংরক্ষণ করা নিরাপদ লগইনের অর্ধেক মাত্র। এই ছোট লগইন সার্ভিসটি একই hashing ব্যবহার করে, সাথে দুটি জিনিস যোগ করে:
"এমন ব্যবহারকারী নেই" আর "ভুল পাসওয়ার্ড" দুই ক্ষেত্রেই একই উত্তর দেয়, এবং তিনবার ব্যর্থ হলে অ্যাকাউন্ট আটকে দেয়।

```python
import hashlib
import hmac

ITERATIONS = 1000   # small only to keep this demo fast

def digest(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)

USERS = {"rahima": (b"salt-for-rahima!", digest("blue-river-42", b"salt-for-rahima!"))}
DUMMY = (b"salt-for-nobody!", digest("not-a-real-password", b"salt-for-nobody!"))
failures = {}

def login(name, password):
    if failures.get(name, 0) >= 3:
        return "too many attempts, try later"
    salt, stored = USERS.get(name, DUMMY)
    matches = hmac.compare_digest(digest(password, salt), stored)
    if matches and name in USERS:
        failures[name] = 0
        return "welcome"
    failures[name] = failures.get(name, 0) + 1
    return "wrong username or password"

for name, password in [("karim", "x"), ("rahima", "x"), ("rahima", "blue-river-42")]:
    print(name, "->", login(name, password))
for guess in ["1", "2", "3", "blue-river-42"]:
    print("guess", guess, "->", login("rahima", guess))
```

এখানে নতুন যা আছে:

* অচেনা নামেও `DUMMY`-র বিপরীতে একবার hash চলে, তাই উত্তর আসতে আসল অ্যাকাউন্টের মতোই সময় লাগে। বার্তাও একই, তাই
  কোনোটিই আক্রমণকারীকে জানায় না কোন অ্যাকাউন্ট আছে।
* ব্যর্থতার গণনা যাচাই হয় পাসওয়ার্ডের **আগে**, তাই আটকে যাওয়া অ্যাকাউন্ট সঠিক পাসওয়ার্ডেও খোলে না। আসল সিস্টেম কয়েক
  মিনিট পরে খুলে দেয় এবং address-প্রতি চেষ্টাও সীমিত করে।
* প্রথম তিনটি লাইন হলো `karim -> wrong username or password`, `rahima -> wrong username or password` এবং
  `rahima -> welcome`।
* এরপর অনুমান `1`, `2` ও `3` প্রত্যেকটি প্রিন্ট করে `wrong username or password`, আর শেষ লাইনটি
  `guess blue-river-42 -> too many attempts, try later`।

## সাধারণ ভুলগুলো

* **salt-বিহীন বা দ্রুত hash** - `md5(password)`, `sha1(password)`, একবার মাত্র `sha256(password)`।
* সব ব্যবহারকারীর জন্য **একটি global salt**। এটি সাধারণ rainbow table ঠেকায়, কিন্তু একই পাসওয়ার্ড তবুও চিহ্নিত করা যায় ও
  একসাথে আক্রমণ করা যায়। প্রতি ব্যবহারকারীর আলাদা salt দিন।
* hash-এর বদলে **পাসওয়ার্ড encrypt করা**। key ফাঁস হলে সব পাসওয়ার্ড একসাথে ফাঁস।
* **`==` দিয়ে তুলনা।** hash, token ও API key-র জন্য `hmac.compare_digest` ব্যবহার করুন।
* **কোন অংশ ব্যর্থ হলো তা ফাঁস করা** - "unknown user" বনাম "wrong password" আক্রমণকারীকে অ্যাকাউন্টের তালিকা বানাতে দেয়।
  একটি সাধারণ বার্তা ফেরত দিন।
* **work factor কখনো না বাড়ানো।** হার্ডওয়্যার দ্রুততর হয়; parameter রেকর্ডে রাখুন এবং লগইনের সময় আবার hash করুন।
* **ভুল জায়গায় সীমা বসানো** - চুপচাপ পাসওয়ার্ড কেটে ছোট করা, বা লম্বা passphrase নিষেধ করা। লম্বা পাসওয়ার্ড অনুমোদন করুন
  (অন্তত 64 অক্ষর) এবং বদলে লগইনের চেষ্টা rate-limit করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, শুধু বানানো পাসওয়ার্ড দিয়ে।

1. **আকার।** `b"abc"`-এর MD5 hex digest-এর দৈর্ঘ্য প্রিন্ট করুন।
   *প্রত্যাশিত:* `32`।
2. **salt কী করে।** `pbkdf2_hmac` (1000 iteration) দিয়ে `b"tiger"` দুবার hash করুন `b"salt-a"` salt দিয়ে, আর একবার
   `b"salt-b"` দিয়ে। প্রথমটি দ্বিতীয়টির সমান কি না প্রিন্ট করুন, তারপর প্রথমটি তৃতীয়টির সমান কি না।
   *প্রত্যাশিত:* `True`, তারপর `False`।
3. **একটি রেকর্ড পড়ুন।** `"pbkdf2_sha256$100000$00ff$abcd"`-কে ভাগ করে algorithm, iteration সংখ্যা এবং salt-এর **byte**
   সংখ্যা এক লাইনে প্রিন্ট করুন।
   *প্রত্যাশিত:* `pbkdf2_sha256 100000 2`।

দুটি hex অক্ষরে এক byte হয়: সংরক্ষিত রেকর্ড পড়ার সময় সবসময় এটা মাথায় রাখুন।

## ছোট অ্যাসাইনমেন্ট

একটি খুদে command-line প্রোগ্রাম লিখুন (নিজের কোড, নিজের মেশিনে) যা ব্যবহারকারীদের একটি পাইথন dict-এ রেজিস্টার করে ও
লগইন করায়, রেকর্ড রাখে `pbkdf2_sha256$iterations$salt$hash` ফরম্যাটে। `time.perf_counter()` দিয়ে 100,000, 600,000 ও
1,000,000 iteration-এ একটি `hash_password` কলের সময় মাপুন এবং সংখ্যাগুলো লিখে রাখুন। এরপর একটি `needs_rehash(record)`
ফাংশন যোগ করুন যা সংরক্ষিত iteration সংখ্যা বর্তমান সেটিংয়ের চেয়ে কম হলে `True` ফেরত দেয়, এবং প্রতিটি সফল লগইনের পর
সেটি কল করুন।

## সারসংক্ষেপ

* hash হলো নির্দিষ্ট আকারের একমুখী fingerprint; সিকিউরিটিতে MD5 ও SHA-1 ভাঙা।
* পাসওয়ার্ডের জন্য লাগে আলাদা random salt এবং ইচ্ছাকৃতভাবে ধীর hash: Argon2id, scrypt বা bcrypt (যেখানে বাধ্যতামূলক
  সেখানে PBKDF2), যা framework বা standard library-র `hashlib`-এ পাওয়া যায়।
* salt rainbow table অকেজো করে এবং একই পাসওয়ার্ড লুকায়; এটি সংরক্ষণ করা হয়, গোপন নয়।
* algorithm, work factor, salt ও hash একসাথে রাখুন যাতে পরে upgrade করা যায়।
* `hmac.compare_digest` দিয়ে secret তুলনা করুন এবং প্রতিটি ব্যর্থ লগইনে একই সাধারণ বার্তা দিন।
