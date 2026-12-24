---
title: "Token ও JWT সিকিউরিটি: গঠন, HS256 যাচাই এবং চিরাচরিত ভুল"
objectives:
  - JWT-র তিনটি অংশ বর্ণনা করা এবং base64url দিয়ে সেগুলো decode করা।
  - standard library-র hmac ও hashlib দিয়ে HS256 token ইস্যু ও যাচাই করা।
  - alg "none", অপ্রত্যাশিত algorithm, ভুল signature ও মেয়াদোত্তীর্ণ token সঠিক ক্রমে প্রত্যাখ্যান করা।
  - token-এর নিরাপদ মেয়াদ, সংরক্ষণ ও বাতিলের কৌশল বেছে নেওয়া।
quiz:
  - question: JWT header হলো padding ছাড়া base64url-encoded JSON। এটি কী প্রিন্ট করে?
    explanation: "JWT থেকে = padding ছেঁটে ফেলা হয়, তাই decode করার আগে তা ফিরিয়ে দিতে হয়। JWT-র header ও payload যে কেউ পড়তে পারে - এগুলো encode করা, encrypt করা নয়।"
  - question: "একটি সার্ভার token-এর header পড়ে \"alg\": \"none\" দেখে signature যাচাই বাদ দেয়। আক্রমণকারী কী করতে পারেন?"
    options:
      - "কিছুই না, token-এ তবুও বৈধ signature লাগে"
      - "যেকোনো payload (যেমন role admin) লিখে, alg none দিয়ে, signature খালি রেখেই গৃহীত হতে পারেন"
      - "শুধু নিজের token পড়তে পারেন"
      - "সার্ভারকে ধীর করতে পারেন"
    explanation: কোন algorithm গৃহীত হবে তা সার্ভার ঠিক করবে (এখানে শুধু HS256), token-কে কখনো বেছে নিতে দেবে না। alg none সরাসরি প্রত্যাখ্যান করুন।
  - question: resource server কোন claim যাচাই করলে চুরি হওয়া token অল্প সময় পর অকেজো হয়ে যায়?
    options: ["typ", "exp", "kid", "alg"]
    explanation: "exp হলো মেয়াদ শেষের সময় (Unix epoch থেকে সেকেন্ড)। স্বল্পস্থায়ী access token ফাঁসের ক্ষতি সীমিত রাখে; প্রতিটি রিকোয়েস্টে এটি যাচাই করুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: HS256 signature হিসাব হয় base64url(header) + "." + base64url(payload)-এর ASCII byte-এর উপর - encode করা টেক্সটের উপর, decode করা JSON-এর উপর নয়।
  - question: একজন ব্যবহারকারীর অ্যাকাউন্ট বন্ধ করা হলো, কিন্তু তাঁর JWT access token আরও 7 দিন বৈধ। ডিজাইনের সবচেয়ে ভালো সমাধান কী?
    options:
      - "token-এর মেয়াদ কখনো শেষ না করা, তাহলে আর কিছু আসে যায় না"
      - "স্বল্পস্থায়ী access token (কয়েক মিনিট) এবং সার্ভারে যাচাই হওয়া refresh token ব্যবহার করুন, যাতে অ্যাক্সেস দ্রুত বাতিল করা যায়"
      - "Base64 দিয়ে token দুবার encode করা"
      - "token-এর ভেতরে পাসওয়ার্ড রাখা"
    explanation: self-contained token সহজে বাতিল করা যায় না। ছোট মেয়াদ, সার্ভারে যাচাই হওয়া refresh token এবং (দরকার হলে) deny list এর সমাধান।
  - question: decode করার আগে কয়টি padding অক্ষর ফিরিয়ে দিতে হবে? এটি কী প্রিন্ট করে?
    explanation: Base64 টেক্সটের দৈর্ঘ্য 4-এর গুণিতক হতে হয়। 2, 3 ও 4 দৈর্ঘ্যে লাগে যথাক্রমে 2, 1 ও 0টি বাড়তি অক্ষর।
  - question: একটি স্কুল একটিই HS256 secret ব্যবহার করে এবং বাইরের একটি অ্যাপকে সেটি দেয়, যাতে অ্যাপটি token যাচাই করতে পারে। সমস্যা কী?
    options:
      - "কিছুই না, যাচাই করা নিরীহ কাজ"
      - "একই secret দিয়ে সইও হয়, তাই বাইরের অ্যাপটি ইচ্ছেমতো যেকোনো token বানাতে পারে; RS256 বা ES256 ব্যবহার করুন এবং শুধু public key দিন"
      - "HS256 token অন্য অ্যাপ যাচাই করতে পারে না"
      - "secret-টি বরং token payload-এ রাখা উচিত"
    explanation: ভাগাভাগি করা secret থাকলে যে যাচাই করতে পারে সে জালও করতে পারে। key pair এই দুই ক্ষমতাকে আলাদা করে।
exercise:
  prompt: >
    JWT base64url ব্যবহার করে: '+'-এর বদলে '-', '/'-এর বদলে '_', আর কোনো '=' padding নেই। b64url_encode ও
    b64url_decode সম্পূর্ণ করুন যাতে প্রোগ্রামটি প্রথমে "-__-AQ" এবং পরে {"sub":"rina"} প্রিন্ট করে।
  hint: "encode করতে base64.urlsafe_b64encode(data).rstrip(b'=') ব্যবহার করুন। decode করতে '=' * (-len(text) % 4) যোগ করে base64.urlsafe_b64decode কল করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

লগইনের পর বেশিরভাগ আধুনিক API ক্লায়েন্টের হাতে একটি **token** দেয় এবং পরের প্রতিটি রিকোয়েস্টে সেটিকে বিশ্বাস করে। JSON
Web Token (JWT, RFC 7519) সবচেয়ে প্রচলিত ফরম্যাট: single-page app, মোবাইল অ্যাপ ও microservice এগুলো
`Authorization: Bearer <token>` header-এ পাঠায়। যাচাইয়ের কোড ভুল হলে - signature বাদ দিলে, token-কে নিজের algorithm বেছে
নিতে দিলে, বা মেয়াদ উপেক্ষা করলে - আক্রমণকারী `"role": "admin"` লেখা একটি token বানিয়ে ফেলতে পারেন, আর API তা বিশ্বাস করবে।
আসল library ও আসল প্রোডাক্টে এই বাগগুলো দেখা গেছে, আর সঠিক যাচাই দেখতে কেমন তা জানা থাকলে code review-তে এগুলো সহজেই ধরা
যায়।

## সহজ ব্যাখ্যা

JWT হলো ডট দিয়ে জোড়া তিনটি base64url স্ট্রিং:

```text
 eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 . eyJzdWIiOiJyaW5hIiwicm9sZSI6InN0dWRlbnQiLC4uLn0 . _gf300EeE2E0XF_K04iWetLo...
 |---------- HEADER ----------------|   |--------------- PAYLOAD (claims) ------------|   |------ SIGNATURE -------|
 {"alg":"HS256","typ":"JWT"}            {"sub":"rina","role":"student",                  HMAC-SHA256(secret,
                                         "iat":1766448000,"exp":1766451600}               "HEADER.PAYLOAD")
```

* **header** বলে token-টি কীভাবে সই করা (`alg`)।
* **payload**-এ থাকে **claim**: `sub` (subject, user id), `iat` (কখন ইস্যু হলো), `exp` (কখন মেয়াদ শেষ), আর প্রায়ই `iss`
  (issuer), `aud` (audience), role বা scope। সময়গুলো Unix epoch থেকে সেকেন্ডে।
* **signature** প্রমাণ করে যে প্রথম দুটি অংশ key জানা কেউ বানিয়েছে এবং পরে বদলানো হয়নি।

খুব গুরুত্বপূর্ণ: header ও payload কেবল **encode** করা, encrypt করা নয়। token হাতে পেলে যে কেউ পড়তে পারে। JWT payload-এ
কখনো পাসওয়ার্ড, জাতীয় পরিচয়পত্রের নম্বর বা অন্য কোনো secret রাখবেন না।

**HS256** মানে **ভাগাভাগি করা secret** দিয়ে HMAC-SHA256: একই key সই করে ও যাচাই করে, তাই issuer আর verifier একই সার্ভিস হলে
(বা পরস্পরকে পুরোপুরি বিশ্বাস করলে) তবেই এটি ব্যবহার করুন। **RS256** ও **ES256** ব্যবহার করে key pair: auth server private
key দিয়ে সই করে, আর যেকোনো সার্ভিস public key দিয়ে যাচাই করে।

সঠিক যাচাই, ক্রম অনুসারে:

1. ঠিক তিন অংশে ভাগ করুন; header decode করুন; কিছু ব্যর্থ হলে প্রত্যাখ্যান করুন।
2. `alg` মিলিয়ে দেখুন **আপনার নিজের allow-list**-এর সাথে (যেমন শুধু `HS256`)। `none` ও অপ্রত্যাশিত সবকিছু প্রত্যাখ্যান করুন।
3. **আপনার** key দিয়ে `header.payload`-এর signature আবার হিসাব করুন এবং `hmac.compare_digest` দিয়ে তুলনা করুন।
4. কেবল এবার payload বিশ্বাস করুন: `exp` বাধ্যতামূলক করুন ও বর্তমান সময়ের সাথে মেলান; `iss` / `aud` ব্যবহার হলে যাচাই করুন।

## বাস্তব জীবনের উপমা

JWT হলো কনসার্টের রিস্টব্যান্ডের মতো, যাতে কারসাজি করলে ধরা পড়ে এমন সিল লাগানো। এতে যা ছাপা আছে ("VIP, শুক্রবার বৈধ") যে
কেউ পড়তে পারে, এজন্যই আপনি তাতে ব্যাংকের PIN ছাপান না। আসল ব্যাপার সিলটি: প্রহরী যাচাই করেন সেটি আয়োজকের মেশিনে বানানো
কি না এবং কেটে আবার জোড়া হয়েছে কি না। যে প্রহরী "সিল: নেই" লেখা রিস্টব্যান্ড মেনে নেন, তিনি মার্কার পেন আছে এমন যে
কাউকে ঢুকতে দেন। গত সপ্তাহের কনসার্টের রিস্টব্যান্ডের সিল বৈধ কিন্তু তারিখ ভুল - প্রহরীকে তারিখও দেখতে হবে।

## কোড উদাহরণ

```python
import base64
import hashlib
import hmac
import json

SECRET = b"classroom-demo-secret"       # in real code: a long random key from a secrets manager

def b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def b64url_decode(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def issue(claims: dict) -> str:
    header = b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = b64url_encode(json.dumps(claims, separators=(",", ":")).encode())
    signature = hmac.new(SECRET, f"{header}.{payload}".encode(), hashlib.sha256).digest()
    return f"{header}.{payload}.{b64url_encode(signature)}"

def verify(token: str, now: int) -> str:
    parts = token.split(".")
    if len(parts) != 3:
        return "invalid: malformed"
    try:
        header = json.loads(b64url_decode(parts[0]))
        signature = b64url_decode(parts[2])
    except ValueError:                                    # broken base64 or JSON: reject, do not crash
        return "invalid: malformed"
    if not isinstance(header, dict) or header.get("alg") != "HS256":  # the SERVER decides, not the token
        return "invalid: alg not allowed"
    expected = hmac.new(SECRET, f"{parts[0]}.{parts[1]}".encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(expected, signature):
        return "invalid: bad signature"
    claims = json.loads(b64url_decode(parts[1]))
    if not isinstance(claims.get("exp"), int) or now >= claims["exp"]:
        return "invalid: expired or no exp"
    return f"valid sub={claims['sub']} role={claims.get('role')}"

token = issue({"sub": "rina", "role": "student", "iat": 1766448000, "exp": 1766451600})
print(token[:40], "...")
print(verify(token, now=1766449000))
print(verify(token, now=1766452000))

# Tampering: change the payload to role=admin but keep the old signature
h, p, s = token.split(".")
evil = b64url_encode(json.dumps({"sub": "rina", "role": "admin", "iat": 1766448000, "exp": 1766451600},
                                separators=(",", ":")).encode())
print(verify(f"{h}.{evil}.{s}", now=1766449000))

# alg "none": no signature at all
none_header = b64url_encode(b'{"alg":"none","typ":"JWT"}')
print(verify(f"{none_header}.{evil}.", now=1766449000))
```

## ধাপে ধাপে বিশ্লেষণ

1. `b64url_encode` URL-নিরাপদ অক্ষরমালা ব্যবহার করে এবং `=` ছেঁটে ফেলে, যাতে token header ও URL-এ বসে যায়; `b64url_decode`
   padding ফিরিয়ে দেয় (`-len(text) % 4` হলো 0 থেকে 3টি অক্ষর)।
2. `issue` header ও claim-কে আঁটসাঁট JSON বানায় এবং **encode করা** টেক্সট `header.payload`-কে HMAC-SHA256 দিয়ে সই করে।
3. `verify` আগে গঠন যাচাই করে, তারপর নির্দিষ্ট allow-list-এর সাথে algorithm। token-এর `alg` আক্রমণকারীর নিয়ন্ত্রণে থাকা
   ইনপুট - একে যাচাই করার মতো একটি দাবি হিসেবে দেখুন, মেনে চলার নির্দেশ হিসেবে কখনো নয়।
4. signature সার্ভারের key দিয়ে আবার হিসাব হয় এবং constant time-এ তুলনা হয়। বদলানো payload (`role: admin` জালিয়াতি) ভিন্ন
   HMAC দেয়, তাই প্রিন্ট হয় `invalid: bad signature`।
5. signature বৈধ হওয়ার পরেই কোডটি claim বিশ্বাস করে। `exp` বাধ্যতামূলক এবং বর্তমান সময়ের সাথে তুলনা হয়; দ্বিতীয় কলটি
   মেয়াদ শেষের পরে ঘটে ও প্রত্যাখ্যাত হয়।
6. `alg: none` token-এর signature খালি, আর signature-এর কোনো লজিক চলার আগেই allow-list এটিকে প্রত্যাখ্যান করে।

production-এ রক্ষণাবেক্ষণ হয় এমন library ব্যবহার করুন (PyJWT, জাভায় `jjwt`, Spring Security-র resource server) এবং
**অনুমোদিত algorithm স্পষ্ট করে দিন**, যেমন `jwt.decode(token, key, algorithms=["HS256"], audience="school-api")`। এখানকার
মতো নিজে verifier লেখা হলো ওই option-গুলো কী থেকে রক্ষা করে তা শেখার উপায়।

## আরেকটি উদাহরণ

সঠিক signature শুধু বলে token-টি কে **বানিয়েছে**। বলে না যে token-টি আপনার জন্য, বা এটি এখনো কাম্য। এই ফাংশনটি signature
যাচাই পার হওয়ার পরে চলে, এবং ঠিক করে school API এই claim-গুলো গ্রহণ করবে কি না।

```python
REVOKED = {"t-1002"}          # ids of tokens cancelled on the server (a deny list)
LEEWAY = 30                   # seconds of clock difference we tolerate

def check_claims(claims, now):
    if claims.get("iss") != "school-auth":
        return "reject: wrong issuer"
    if claims.get("aud") != "school-api":
        return "reject: not meant for this API"
    if now >= claims.get("exp", 0) + LEEWAY:
        return "reject: expired"
    if claims.get("jti") in REVOKED:
        return "reject: revoked"
    return "accept " + claims["sub"]

base = {"iss": "school-auth", "aud": "school-api", "exp": 5000, "jti": "t-1001", "sub": "rina"}
cases = [
    ("normal", base, 4000),
    ("library token", {**base, "aud": "library-api"}, 4000),
    ("10 s late", base, 5010),
    ("2 min late", base, 5120),
    ("logged out", {**base, "jti": "t-1002"}, 4000),
]
for label, claims, now in cases:
    print(f"{label}: {check_claims(claims, now)}")
```

এখানে নতুন যা আছে:

* `iss` ও `aud` এক সার্ভিসের আসল token-কে অন্য সার্ভিসে চালানো ঠেকায়।
* ছোট একটি **leeway** কয়েক সেকেন্ড ঘড়ির অমিল থাকা সার্ভারকে ছাড় দেয়। এটি সেকেন্ডে রাখুন, ঘণ্টায় নয়।
* `jti` হলো token-এর অনন্য id। deny list থাকলে `exp`-এর আগেই logout কাজ করে, বিনিময়ে সার্ভারে একটি lookup লাগে।
* `{**base, "aud": "library-api"}` dictionary-টি কপি করে একটি এন্ট্রি বদলায়।
* আউটপুট হলো `normal: accept rina`, `library token: reject: not meant for this API`, `10 s late: accept rina`,
  `2 min late: reject: expired` এবং `logged out: reject: revoked`।

## সাধারণ ভুলগুলো

* **যাচাই না করে decode** - signature না দেখে base64 দিয়ে payload পড়ে বিশ্বাস করা।
* **token-কে algorithm বেছে নিতে দেওয়া**: `alg: none` গ্রহণ করা, অথবা "algorithm confusion" বাগ, যেখানে RS256 আশা করা
  সার্ভার নিজের *public* key-কে HMAC secret বানিয়ে সই করা HS256 token গ্রহণ করে।
* **`exp` (বা `aud` / `iss`) যাচাই না করা**, অথবা `exp` ছাড়া token একেবারেই গ্রহণ করা।
* **দুর্বল HS256 secret**, যেমন `secret` বা অ্যাপের নাম। একটি মাত্র token থেকে এগুলো offline-এ brute force করা যায়। অন্তত 32টি
  random byte ব্যবহার করুন (`secrets.token_bytes(32)`)।
* **বাতিলের ব্যবস্থা ছাড়া লম্বা মেয়াদের token।** access token ছোট রাখুন (কয়েক মিনিট), সার্ভার বাতিল করতে পারে এমন refresh
  token ব্যবহার করুন এবং key rotate করুন (কোন key সই করেছে তা `kid` header বলে)।
* **payload-এ secret** - token হাতে থাকা যে কেউ পড়তে পারে।
* XSS ঝুঁকিওয়ালা অ্যাপে **স্ক্রিপ্ট পড়তে পারে এমন জায়গায় token রাখা** (`localStorage`); ব্রাউজার অ্যাপের জন্য `HttpOnly`,
  `Secure`, `SameSite` cookie প্রায়ই বেশি নিরাপদ, সাথে CSRF সুরক্ষা।
* `hmac.compare_digest`-এর বদলে **`==` দিয়ে signature তুলনা**।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, এই লেসনের কোড উদাহরণের সাথে যোগ করে।

1. **header পড়ুন।** `token` ভাগ করুন, প্রথম অংশটি `b64url_decode` দিয়ে decode করে টেক্সট হিসেবে প্রিন্ট করুন।
   *প্রত্যাশিত:* `{"alg":"HS256","typ":"JWT"}`।
2. **ঠিক সেই সেকেন্ড।** `verify(token, now=1766451600)` কল করুন, যা হুবহু `exp`, এবং ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `invalid: expired or no exp`।
3. **অনুপস্থিত অংশ।** শুধু `{"sub": "rina"}` থেকে `issue`-এর বানানো একটি token যাচাই করুন, তারপর `"abc.def"` টেক্সটটি।
   *প্রত্যাশিত:* `invalid: expired or no exp`, তারপর `invalid: malformed`।

এই কেসগুলো রেখে দিন: আপনার verifier-এর test suite-এর শুরু এগুলোই।

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের একটি practice অ্যাপের ইস্যু করা (বা উপরের `issue` ফাংশনে বানানো) একটি JWT নিন এবং `b64url_decode` দিয়ে হাতে
এর header ও payload decode করুন। প্রতিটি claim তালিকা করে লিখুন কে সেটি যাচাই করবে। এরপর `verify`-এর জন্য পাঁচটি unit test
লিখুন: একটি বৈধ token, payload বদলানো token, `alg: none` token, মেয়াদোত্তীর্ণ token এবং `exp` ছাড়া token। শেষে practice
অ্যাপের হাতে লেখা verifier-এর জায়গায় PyJWT বসান এবং নিশ্চিত করুন `algorithms=["HS256"]` দিয়ে সেই পাঁচটি টেস্ট এখনো পাস করে।

## সারসংক্ষেপ

* JWT হলো `base64url(header).base64url(payload).signature`; header ও payload যে কেউ পড়তে পারে।
* HS256 = encode করা `header.payload` টেক্সটের উপর ভাগাভাগি করা secret দিয়ে HMAC-SHA256।
* ক্রমানুসারে যাচাই করুন: গঠন, algorithm allow-list (কখনো `none` নয়), constant-time signature যাচাই, তারপর `exp`, `iss`, `aud`।
* শক্ত random key, ছোট মেয়াদ, refresh token ও key rotation ব্যবহার করুন।
* স্পষ্ট algorithm সহ রক্ষণাবেক্ষণ হয় এমন library-কে অগ্রাধিকার দিন - আর সেটি আপনার হয়ে কী যাচাই করে তা জানুন।
