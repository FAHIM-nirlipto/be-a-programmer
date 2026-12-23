---
title: "Secure Coding চিট শিট"
summary: "এক পাতায় প্রতিদিনের secure coding নিয়ম - input validation, injection, XSS/CSRF, পাসওয়ার্ড, token, access control, ফাইল, secret, error, logging ও dependency - প্রতিটির ভুল/সঠিক পাইথন উদাহরণসহ।"
---
# Secure Coding চিট শিট

যেকোনো ভাষায় প্রয়োগ করতে পারবেন এমন নিয়মের এক পাতা। উদাহরণগুলোতে পাইথন 3.12 ও standard library ব্যবহার করা হয়েছে।
অনুশীলন করবেন শুধু নিজের কোড ও lab সিস্টেমে - লিখিত অনুমতি ছাড়া অন্যের সিস্টেম পরীক্ষা করা বেআইনি।

## দশটি নিয়ম

| # | নিয়ম | এক লাইনের কারণ |
|---|---|---|
| 1 | সার্ভারে **allow-list** দিয়ে ইনপুট validate করুন | client যা খুশি পাঠাতে পারে |
| 2 | ডেটা আর কোড আলাদা রাখুন: **parameter**, স্ট্রিং জোড়া দিয়ে কুয়েরি বা কমান্ড কখনো নয় | injection ঠেকায় |
| 3 | যে context-এ যাবে (HTML, attribute, URL, JS) সেই অনুযায়ী **output encode** করুন | XSS ঠেকায় |
| 4 | **প্রতিটি রিকোয়েস্টে**, প্রতিটি object-এর জন্য **authorisation** যাচাই করুন, ডিফল্টে প্রত্যাখ্যান | broken access control ঠেকায় |
| 5 | পাসওয়ার্ড রাখুন **Argon2id / scrypt / bcrypt** দিয়ে | চুরি হওয়া hash ভাঙা কঠিন থাকে |
| 6 | secret তুলনা করুন **constant time**-এ | timing থেকে তথ্য ফাঁস হয় না |
| 7 | token-এর জন্য `random` নয়, **`secrets`** ব্যবহার করুন | অনুমান করা যায় না এমন মান |
| 8 | **secret কোড ও Git-এর বাইরে** রাখুন | ফাঁস হলে তা চিরস্থায়ী |
| 9 | **নিরাপদভাবে ব্যর্থ হোন**: ইউজারকে সাধারণ error, বিস্তারিত log-এ | তথ্য ফাঁস হয় না |
| 10 | dependency **pin, audit ও update** করুন | আপনার ডেলিভারি করা কোডের বেশিরভাগই আপনার লেখা নয় |

## Input validation

```python norun
import re

USERNAME = re.compile(r"[a-z0-9_]{3,20}")        # allow-list: what IS allowed

def valid_username(value: str) -> bool:
    return USERNAME.fullmatch(value) is not None   # fullmatch, not match/search
```

* type, দৈর্ঘ্য, range ও format validate করুন; চুপচাপ "পরিষ্কার" না করে প্রত্যাখ্যান করুন।
* validate করুন **সার্ভারে**। ব্রাউজারের যাচাই শুধু ইউজারের সুবিধার জন্য।
* আগে canonicalise করুন (URL encoding decode, Unicode normalise), তারপর validate।

## Injection (SQL, OS command)

```python norun
# WRONG - input becomes part of the SQL text
cur.execute(f"SELECT * FROM users WHERE email = '{email}'")

# RIGHT - placeholder; the driver sends the value separately
cur.execute("SELECT * FROM users WHERE email = ?", (email,))
```

* টেবিল/column-এর নাম parameter হতে পারে না - এগুলো একটি allow-list dict থেকে বেছে নিন।
* shell command-এর বদলে library call বেছে নিন। কোনো প্রোগ্রাম চালাতেই হলে argument-এর একটি **list** পাঠান, আর ইউজার ইনপুটের
  সাথে কখনো `shell=True` নয়।

## XSS ও ব্রাউজার সিকিউরিটি

```python norun
import html

safe = html.escape(user_comment)       # & < > " ' become entities
page = f"<p>{safe}</p>"
```

* auto-escaping template (Django, Jinja2) ব্যবহার করুন এবং ইউজার ইনপুটকে কখনো "safe" চিহ্নিত করবেন না।
* দ্বিতীয় স্তর হিসেবে একটি **Content-Security-Policy** header যোগ করুন, যেমন `default-src 'self'`।
* Cookie: `HttpOnly`, `Secure`, `SameSite=Lax` (বা `Strict`)।
* CSRF: state বদলায় এমন প্রতিটি ফর্মে session-প্রতি একটি token; GET দিয়ে কখনো state বদলাবেন না।

## পাসওয়ার্ড ও secret

```python norun
import hashlib, hmac, secrets

salt = secrets.token_bytes(16)
digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)   # stdlib slow hash

def check(password: str, salt: bytes, stored: bytes) -> bool:
    candidate = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return hmac.compare_digest(candidate, stored)                          # constant time

reset_token = secrets.token_urlsafe(32)                                    # not random.random()
```

* পাসওয়ার্ডের জন্য কখনো MD5/SHA-1 (বা সাধারণ SHA-256) নয়; পাসওয়ার্ড কখনো encrypt করবেন না - hash করুন।
* production-এ: বর্তমান সুপারিশকৃত parameter-সহ রক্ষণাবেক্ষণ হয় এমন একটি Argon2id বা bcrypt library।

## Token (JWT)

* প্রত্যাশিত algorithm সার্ভারে স্থির করুন; `alg: none` ও অপ্রত্যাশিত algorithm প্রত্যাখ্যান করুন।
* claim পড়ার **আগে** signature verify করুন; `exp`, `iss`, `aud` যাচাই করুন।
* access token স্বল্পমেয়াদি রাখুন; refresh token যেন সার্ভার থেকে বাতিল করা যায়।

## Access control

```python norun
def get_invoice(user, invoice_id):
    invoice = repo.find(invoice_id)
    if invoice is None or (invoice.owner_id != user.id and not user.is_admin):
        raise PermissionError("not found")      # same answer for "missing" and "not yours"
    return invoice
```

* সার্ভারে, একটি সাধারণ জায়গায়, প্রতিটি রিকোয়েস্ট ও প্রতিটি object-এর জন্য যাচাই করুন।
* বাটন লুকিয়ে রাখা access control নয়।

## ফাইল ও path

```python norun
from pathlib import Path

BASE = Path("uploads").resolve()

def safe_path(name: str) -> Path:
    target = (BASE / name).resolve()
    if not target.is_relative_to(BASE):         # blocks ../../etc/passwd
        raise ValueError("path traversal")
    return target
```

* জমা রাখা ফাইলের নাম নিজে তৈরি করুন (`secrets.token_hex(16)`); আসল নামটি শুধু ডেটা হিসেবে রাখুন।
* আপলোডের সময় size ও type যাচাই করুন; কোডের ডিরেক্টরি থেকে আপলোড কখনো execute বা serve করবেন না।

## Error ও logging

* ইউজার দেখবেন একটি সাধারণ মেসেজ ও একটি reference id; বিস্তারিত যাবে log-এ।
* সিকিউরিটি ইভেন্ট log করুন: লগইন (সফল ও ব্যর্থ), permission প্রত্যাখ্যান, admin action, পাসওয়ার্ড পরিবর্তন।
* পাসওয়ার্ড, token, পুরো card নম্বর বা session id কখনো log করবেন না। UTC timestamp ব্যবহার করুন।

## Dependency ও supply chain

* lock file দিয়ে ভার্সন pin করুন; নতুন package যোগ করার আগে যাচাই করুন (নাম, maintainer, জনপ্রিয়তা)।
* CI-তে `pip-audit` / `npm audit` চালান; typosquatted package নামের দিকে সতর্ক থাকুন।
* রিলিজের জন্য SBOM তৈরি করুন এবং শুধু কোনো ঘটনার পরে নয়, নিয়মিত update করুন।

## Pull request-এর দ্রুত রিভিউ checklist

- [ ] সব নতুন ইনপুট সার্ভারে allow-list দিয়ে validate করা
- [ ] স্ট্রিং জোড়া দিয়ে বানানো কোনো SQL, shell command বা HTML নেই
- [ ] প্রতিটি নতুন endpoint ও object-এ authorisation যাচাই আছে
- [ ] diff-এ কোনো secret, key বা token নেই
- [ ] error থেকে stack trace ফাঁস হয় না; সিকিউরিটি ইভেন্ট secret ছাড়া log হয়
- [ ] নতুন dependency pin ও audit করা
