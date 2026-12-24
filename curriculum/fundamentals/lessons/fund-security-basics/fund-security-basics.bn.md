---
id: fund-security-basics
title: নিরাপত্তার প্রাথমিক ধারণা
objectives:
  - encryption আর hashing-এর পার্থক্য ব্যাখ্যা করতে পারা।
  - পাসওয়ার্ড কীভাবে জমা রাখা উচিত (salt-সহ, ধীর hashing) এবং কেন, তা বর্ণনা করতে পারা।
  - principle of least privilege প্রয়োগ করা আর source code-এর বাইরে secret রাখা।
  - SQL injection, XSS, phishing আর brute force-এর মতো সাধারণ আক্রমণ চিনতে পারা।
quiz:
  - question: একটা ওয়েবসাইটের ইউজারদের পাসওয়ার্ড কীভাবে জমা রাখা উচিত?
    options:
      - "plain text-এ, যাতে support পড়তে পারে"
      - "encrypt করে, আর key একই ডেটাবেসে রেখে"
      - "bcrypt বা Argon2-র মতো ধীর algorithm দিয়ে বানানো salted hash হিসেবে"
      - "Base64 encode করে"
    explanation: ধীর, salted hash উল্টানো যায় না, আর salt আক্রমণকারীর আগে থেকে হিসাব করা টেবিল অকেজো করে দেয়। Base64 কেবল encoding, কোনো সুরক্ষা নয়।
  - question: এটা কী প্রিন্ট করে?
    explanation: hash ফাংশন deterministic (একই ইনপুটে একই আউটপুট), আর SHA-256 সবসময় 64টি hex ক্যারেক্টার দেয়।
  - question: একটা রিপোর্টিং টুলের শুধু sales ডেটা পড়া দরকার। সেটা কোন ডেটাবেস অ্যাকাউন্ট ব্যবহার করবে?
    options:
      - "admin অ্যাকাউন্ট, যাতে permission এরর না হয়"
      - "শুধু sales টেবিলে সীমাবদ্ধ একটা read-only অ্যাকাউন্ট"
      - "আপনার ব্যক্তিগত অ্যাকাউন্ট"
      - "যেকোনো অ্যাকাউন্ট, কিছু যায় আসে না"
    explanation: Least privilege - প্রতিটি প্রোগ্রামকে শুধু দরকারি permission দিন, যাতে ফাঁস বা বাগ হলে ক্ষতি সীমিত থাকে।
  - question: কোন কোডটি SQL injection-এর ঝুঁকিতে আছে?
    options:
      - 'cursor.execute("SELECT * FROM users WHERE name = ?", (name,))'
      - "cursor.execute(\"SELECT * FROM users WHERE name = '\" + name + \"'\")"
      - 'cursor.execute("SELECT COUNT(*) FROM users")'
      - "কোনোটিই নয়"
    explanation: ইউজারের ইনপুট SQL স্ট্রিংয়ে জুড়ে দিলে আক্রমণকারী query বদলে দিতে পারে। parameter (?) ডেটা আর কোডকে আলাদা রাখে।
  - question: এটা কী প্রিন্ট করে?
    explanation: একটামাত্র অক্ষর বদলালেই পুরোপুরি আলাদা hash তৈরি হয়।
  - question: এটা কী প্রিন্ট করে?
    explanation: Base64 কেবল encoding। কোনো key ছাড়াই যে কেউ decode করতে পারে, তাই এটা কিছুই রক্ষা করে না।
  - question: একজন ছাত্র ঠিকানাটা /grades/15 থেকে বদলে /grades/16 করল আর সহপাঠীর গ্রেড দেখে ফেলল। কী অনুপস্থিত?
    options:
      - "আরও দ্রুত hash ফাংশন"
      - "সার্ভারে authorization যাচাই: এই ইউজার কি এই রেকর্ড দেখতে পারে?"
      - "আরও লম্বা পাসওয়ার্ড"
      - "একটা DNS record"
    explanation: ছাত্রটি authenticated, কিন্তু রেকর্ডটা তার কিনা সার্ভার কখনো যাচাই করেনি।
---

## কেন এটা গুরুত্বপূর্ণ

নিরাপত্তা এমন কোনো আলাদা কাজ নয়, যা "security team" শেষে গিয়ে করে। প্রত্যেক ডেভেলপার প্রতিদিন নিরাপত্তার সিদ্ধান্ত নেন:
পাসওয়ার্ড কীভাবে সেভ হবে, অ্যাপ কোন অ্যাকাউন্ট দিয়ে ডেটাবেসে ঢুকবে, API key GitHub-এ চলে যাচ্ছে কিনা, ইউজারের ইনপুটকে
বিশ্বাস করা হচ্ছে কিনা। বাস্তবের বেশিরভাগ breach ঘটে সাধারণ ভুল থেকে - ফাঁস হওয়া key, একটা বাদ পড়া permission check, কাঁচা
ইউজার ইনপুট দিয়ে বানানো query - প্রতিভাবান hacker-এর কারণে নয়। এখন প্রাথমিক শব্দভাণ্ডারটা শিখলে নিজের কোডে আর code review-তে
এই ভুলগুলো আপনার চোখে পড়বে।

## সহজ ব্যাখ্যা

**তিনটি লক্ষ্য (CIA):**

* **Confidentiality** (গোপনীয়তা) - শুধু সঠিক মানুষ ডেটা পড়তে পারবে।
* **Integrity** (অখণ্ডতা) - কেউ গোপনে ডেটা বদলাতে পারবে না।
* **Availability** (প্রাপ্যতা) - মানুষের দরকারের সময় সিস্টেম কাজ করবে।

**Authentication বনাম authorization:**

* *Authentication* = "আপনি কে?" (পাসওয়ার্ড, fingerprint, one-time code)।
* *Authorization* = "আপনি কী করার অনুমতি পান?" (ছাত্র গ্রেড দেখতে পারে, শিক্ষক বদলাতে পারেন)।

**Encryption বনাম hashing:**

* **Encryption** উল্টানো যায়। সঠিক **key** দিয়ে আসলটা ফেরত পাওয়া যায়। যে ডেটা আবার পড়তে হবে তার জন্য: HTTPS traffic,
  encrypted backup।
* **Hashing** একমুখী। hash ফাংশন যেকোনো ইনপুটকে নির্দিষ্ট দৈর্ঘ্যের একটা fingerprint বানায়। fingerprint থেকে ইনপুটে ফেরা যায়
  না। একই ইনপুটে সবসময় একই hash; সামান্য পরিবর্তনে সম্পূর্ণ আলাদা hash। ফাইলের অখণ্ডতা যাচাই আর পাসওয়ার্ড জমা রাখতে ব্যবহার হয়।
* **Encoding** (Base64, URL encoding) এর কোনোটিই নয় - এটা শুধু ফরম্যাট বদলায়, যে কেউ উল্টে ফেলতে পারে।

**পাসওয়ার্ড সঠিকভাবে জমা রাখা:** পাসওয়ার্ডটা নিজে কখনো জমা রাখবেন না। রাখুন ইচ্ছাকৃতভাবে **ধীর** algorithm (bcrypt, scrypt,
Argon2, PBKDF2) দিয়ে বানানো **salted hash**। **salt** হলো hash-এর পাশে রাখা একটা random মান; এর ফলে একই পাসওয়ার্ডের দুই
ইউজারের hash আলাদা হয়, আর আগে থেকে হিসাব করা "rainbow table" অকেজো হয়ে যায়। ধীরগতি শত শত কোটি পাসওয়ার্ড আন্দাজ করাকে
ভীষণ ব্যয়বহুল করে তোলে। সাধারণ SHA-256 বা MD5-এর মতো দ্রুত hash পাসওয়ার্ডের জন্য ভুল টুল।

**Least privilege:** প্রত্যেক মানুষ আর প্রোগ্রাম শুধু দরকারি permission পাবে, তার বেশি নয়। read-only রিপোর্টিং সার্ভিসে বাগ থাকলেও
সে টেবিল মুছতে পারবে না।

**Secret ব্যবস্থাপনা:** পাসওয়ার্ড, API key আর token কখনো source code বা Git-এ যাবে না। রাখুন environment variable বা secrets
manager-এ, আর `.env`-এর মতো ফাইল `.gitignore`-এ যোগ করুন।

**যে সাধারণ আক্রমণগুলো চিনতে হবে:**

| আক্রমণ | কী ঘটে | প্রধান প্রতিরক্ষা |
|---|---|---|
| SQL injection | ইউজারের ইনপুট SQL query-তে জুড়ে গিয়ে সেটা বদলে দেয় | parameterised query |
| XSS (cross-site scripting) | আক্রমণকারীর JavaScript অন্য ইউজারদের ব্রাউজারে চলে | আউটপুট escape করা, framework-গুলো ডিফল্টভাবেই করে |
| Phishing | ভুয়া email বা পেজ মানুষকে ধোঁকা দিয়ে পাসওয়ার্ড আদায় করে | 2FA, প্রশিক্ষণ, URL যাচাই |
| Brute force | লাখ লাখ পাসওয়ার্ড চেষ্টা করা | ধীর hashing, rate limiting, account lockout |
| Man-in-the-middle | কেউ নেটওয়ার্কের traffic পড়ে বা বদলায় | সব জায়গায় HTTPS |

## বাস্তব জীবনের উপমা

হোটেল একটা ভালো মডেল। ফ্রন্ট ডেস্কে আপনি পাসপোর্ট দেখান - এটা **authentication**। পান একটা key card, যা *আপনার* রুম আর gym
খোলে, কিন্তু রান্নাঘর বা অন্য অতিথির রুম নয় - এটা **authorization** আর **least privilege**। হোটেল আপনার বাসার চাবির ফটোকপি
রাখে না; শুধু এমন একটা রেকর্ড রাখে যা প্রমাণ করে কার্ডটা বৈধ - **hash**-এর মতো, যা যাচাই করতে পারে কিন্তু আসলটা বানাতে পারে
না। আর **phishing** email হলো হোটেলের ইউনিফর্ম পরা এক অচেনা লোক, যে আপনার key card চাইছে: ইউনিফর্ম ঠিক দেখায়, কিন্তু
অনুরোধটা ভুল।

## ছবিতে ব্যাখ্যা

```text
 Sign-up                                   Login
 -------                                   -----
 password "sunrise42"                      user types "sunrise42"
        |                                         |
        + salt "x9Qp..." (random, new per user)    + same stored salt "x9Qp..."
        |                                         |
   slow hash (PBKDF2 / bcrypt / Argon2)       slow hash (same settings)
        |                                         |
   store: salt + hash  ------------------->  compare with stored hash
                                              equal?  yes -> logged in
   The password itself is NEVER stored.               no  -> rejected
```

## কোড উদাহরণ

এই প্রোগ্রাম শুধু standard library ব্যবহার করে। `hashlib.pbkdf2_hmac` একটা ধীর, salted পাসওয়ার্ড hash; আসল প্রজেক্টে সাধারণত
আপনার framework-এর built-in helper (Spring Security, Django) ব্যবহার করবেন, যা একই কাজ করে।

```python
import hashlib
import hmac
import os

# 1. A hash is a fingerprint: same input -> same output, tiny change -> totally different
print(hashlib.sha256(b"hello").hexdigest()[:16])
print(hashlib.sha256(b"hello").hexdigest()[:16])
print(hashlib.sha256(b"hellO").hexdigest()[:16])

# 2. Storing a password properly
ITERATIONS = 600_000

def hash_password(password: str) -> tuple[bytes, bytes]:
    salt = os.urandom(16)                      # new random salt for every user
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return salt, digest

def check_password(password: str, salt: bytes, stored: bytes) -> bool:
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return hmac.compare_digest(digest, stored)  # constant-time comparison

salt, stored = hash_password("sunrise42")
print("Stored hash length:", len(stored), "bytes")
print("Correct password:", check_password("sunrise42", salt, stored))
print("Wrong password:  ", check_password("sunrise43", salt, stored))

# 3. Same password, two users -> different hashes thanks to the salt
_, other = hash_password("sunrise42")
print("Two users, same hash?", stored == other)
```

secret থাকবে environment-এ, কোডে নয়:

```python norun
import os
db_password = os.environ["DB_PASSWORD"]      # set outside the program, never committed to Git
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম তিন লাইন তিনটি SHA-256 hash-এর শুরুর অংশ প্রিন্ট করে। প্রথম দুটো হুবহু এক; একটা অক্ষর বদলে `O` করলে তৃতীয়টা পুরো
   আলাদা। এই "avalanche effect"-এর জন্যই hash ভালো fingerprint।
2. `os.urandom(16)` 16টি cryptographically random byte বানায় - এটাই salt। নিরাপত্তার কাজে কখনো `random.random()` ব্যবহার করবেন
   না; সেটা আন্দাজযোগ্য।
3. `pbkdf2_hmac("sha256", ..., ITERATIONS)` hash-টা 600,000 বার চালায়। একটা লগইনে টেরই পাওয়া যায় না, কিন্তু শত কোটি পাসওয়ার্ড
   আন্দাজ করতে থাকা আক্রমণকারী ভীষণ ধীর হয়ে যায়।
4. আমরা salt আর digest **দুটোই** জমা রাখি। salt গোপন নয়; তার কাজ অনন্য হওয়া।
5. লগইন যাচাই করতে টাইপ করা পাসওয়ার্ডটা *একই* salt দিয়ে আবার hash করে মিলিয়ে দেখি। `hmac.compare_digest` constant time-এ
   তুলনা করে, তাই তুলনায় কত সময় লাগল তা থেকে আক্রমণকারী কিছু শিখতে পারে না।
6. একই পাসওয়ার্ড নতুন salt দিয়ে আবার hash করলে ফল আলাদা হয়, তাই শেষ লাইন প্রিন্ট করে `False`।

## আরেকটি উদাহরণ

এখানে SQL injection সত্যি সত্যি ঘটতে দেখবেন, শুধু মেমোরিতে থাকা ছোট্ট একটা ডেটাবেসে। একই লগইন lookup দুবার লেখা হয়েছে: একবার
স্ট্রিং জুড়ে, একবার parameter দিয়ে।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT, role TEXT)")
db.executemany("INSERT INTO users VALUES (?, ?)",
               [("rina", "student"), ("karim", "teacher"), ("admin", "admin")])

def find_unsafe(name):
    sql = "SELECT name FROM users WHERE name = '" + name + "'"
    return [row[0] for row in db.execute(sql)]

def find_safe(name):
    sql = "SELECT name FROM users WHERE name = ?"
    return [row[0] for row in db.execute(sql, (name,))]

attack = "x' OR '1'='1"

print("Normal, unsafe:", find_unsafe("rina"))
print("Attack, unsafe:", find_unsafe(attack))
print("Normal, safe:  ", find_safe("rina"))
print("Attack, safe:  ", find_safe(attack))
```

এখানে নতুন যা আছে:

* `":memory:"`-সহ `sqlite3` একটা ফেলে-দেওয়ার মতো ডেটাবেস বানায়, তাই কোনো ক্ষতি ছাড়াই পরীক্ষা করতে পারেন।
* অনিরাপদ সংস্করণে ইনপুটের quote **স্ট্রিংটা আগেভাগে শেষ করে দেয়**, আর `OR '1'='1'` query-র অংশ হয়ে যায়। এই শর্তটা সবসময় সত্য।
* `?` দিলে পুরো ইনপুট একটা মান হিসেবেই থাকে: ডেটাবেস ওই অদ্ভুত নামের ইউজার খোঁজে আর কাউকে পায় না।
* আউটপুট হলো `Normal, unsafe: ['rina']`, `Attack, unsafe: ['rina', 'karim', 'admin']`,
  `Normal, safe:   ['rina']` আর `Attack, safe:   []`।

## সাধারণ ভুলগুলো

* **secret commit করা।** public repository-তে push করা API key কয়েক মিনিটের মধ্যে bot খুঁজে পায়। পরে ফাইল মুছলে লাভ নেই -
  সেটা Git history-তে থেকে যায়। সাথে সাথে key বদলান (rotate)।
* **পাসওয়ার্ডে MD5 বা সাধারণ SHA-256।** এগুলো দ্রুত, আর আক্রমণকারী ঠিক এটাই চায়।
* **নিজে crypto বানানো।** সুপরিচিত library আর framework-এর ফিচার ব্যবহার করুন।
* **ফ্রন্টএন্ডকে বিশ্বাস করা।** ব্রাউজারের যাচাই এড়িয়ে যাওয়া যায়। সার্ভারকে প্রতিটি ইনপুট আর প্রতিটি permission আবার যাচাই করতে হবে।
* **স্ট্রিং জুড়ে SQL বানানো।** সবসময় parameter ব্যবহার করুন:
  `cursor.execute("SELECT * FROM users WHERE email = ?", (email,))`।
* **সবকিছু admin/root হিসেবে চালানো।** সেই process দখল হলে আক্রমণকারীও admin হয়ে যায়।
* **ইউজারকে বিস্তারিত এরর মেসেজ দেখানো।** ব্রাউজারে stack trace আক্রমণকারীকে আপনার library আর version জানিয়ে দেয়। বিস্তারিত
  সার্ভারে log করুন, ইউজারকে ছোট বার্তা দেখান।

## নিজে চেষ্টা করুন

শুধু নিজের কোডে পরীক্ষা করুন। অন্যের সিস্টেমে আক্রমণের চেষ্টা বেআইনি।

1. `find_safe("karim")` কল করুন।
   *প্রত্যাশিত:* `['karim']`।
2. `O'Brien` নাম দিয়ে দুটো ফাংশনই কল করুন।
   *প্রত্যাশিত:* `find_safe` ফেরত দেয় `[]`, আর `find_unsafe` `sqlite3.OperationalError` দিয়ে ক্র্যাশ করে।
3. `can_view(user, owner, role)` লিখুন, যা শুধু owner বা teacher-এর জন্য `True` দেয়, আর একজন ছাত্র অন্য ছাত্রের গ্রেড দেখতে
   চাইছে - এই অবস্থা দিয়ে টেস্ট করুন।
   *প্রত্যাশিত:* `False`।

প্রোগ্রামের বাইরে থেকে আসা প্রতিটি মানকে ডেটা হিসেবে ধরুন, কখনো command-এর অংশ হিসেবে নয়।

## ছোট অ্যাসাইনমেন্ট

1. একটা Python প্রোগ্রাম লিখুন, যা ইনপুট থেকে এক লাইন টেক্সট পড়ে তার SHA-256 hash প্রিন্ট করে। একবার আপনার নাম দিয়ে, আরেকবার
   নামের সাথে একটা বাড়তি স্পেস দিয়ে চালিয়ে তুলনা করুন।
2. আপনার নিজের একটা প্রজেক্ট (বা যেকোনো public repository) দেখুন। `password`, `secret`, `api_key` আর `token`-এর মতো শব্দ খুঁজুন।
   কোনো আসল মান কি কোডে লেখা আছে? সেগুলো environment variable-এ কীভাবে সরাবেন?
3. আজই আপনার GitHub আর email অ্যাকাউন্টে two-factor authentication চালু করুন। ডেভেলপারের অ্যাকাউন্ট আক্রমণকারীদের প্রিয় লক্ষ্য।

## সারসংক্ষেপ

* নিরাপত্তার লক্ষ্য: confidentiality, integrity, availability। Authentication = আপনি কে; authorization = আপনি কী করতে পারেন।
* encryption key দিয়ে উল্টানো যায়; hashing একমুখী; encoding কোনো নিরাপত্তাই নয়।
* পাসওয়ার্ড রাখুন salted, ধীর hash (bcrypt, Argon2, PBKDF2) হিসেবে - কখনো plain text-এ নয়।
* Least privilege: প্রতিটি অ্যাকাউন্ট আর প্রোগ্রাম শুধু যতটুকু দরকার ততটুকু পায়।
* secret রাখুন কোড আর Git-এর বাইরে; environment variable বা secrets manager ব্যবহার করুন।
* SQL injection ঠেকান parameter দিয়ে, XSS ঠেকান output escaping দিয়ে, আর নেটওয়ার্কের সবকিছু রক্ষা করুন HTTPS দিয়ে।
* এরপর দেখবেন এই অভ্যাসগুলো পুরো software development lifecycle-এ কোথায় বসে।
