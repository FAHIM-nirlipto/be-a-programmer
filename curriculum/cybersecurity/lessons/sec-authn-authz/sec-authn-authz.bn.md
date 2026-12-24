---
title: "Authentication ও Authorisation: Session, MFA, TOTP এবং Access Control"
objectives:
  - authentication (আপনি কে?) আর authorisation (আপনি কী করতে পারেন?) আলাদা করা।
  - server-side session ও token তুলনা করা এবং প্রতিটি মূলত কীভাবে আক্রান্ত হয় তা বলা।
  - MFA-র factor-গুলো ব্যাখ্যা করা এবং hmac ও standard library দিয়ে TOTP (RFC 6238) বানানো।
  - deny-by-default ও object-এর মালিকানা যাচাই সহ role-based access control ডিজাইন করা, যা IDOR ঠেকায়।
quiz:
  - question: লগইন করা একজন ব্যবহারকারী URL /api/invoices/1041 থেকে /api/invoices/1042 করে অন্য গ্রাহকের ইনভয়েস দেখে ফেললেন। এটি কী?
    options:
      - "Authentication ব্যর্থতা - লগইন নষ্ট"
      - "Broken access control (একটি IDOR): সার্ভার যাচাই করেছে ব্যবহারকারী কে, কিন্তু ইনভয়েস 1042 তাঁর কি না তা করেনি"
      - "Cross-site scripting"
      - "REST API-র স্বাভাবিক আচরণ"
    explanation: Insecure Direct Object Reference - কোনো অবজেক্টের প্রতিটি রিকোয়েস্টে যাচাই করতে হবে বর্তমান ব্যবহারকারী ঠিক ওই অবজেক্টটি দেখতে পারেন কি না, শুধু লগইন করা আছেন কি না তা নয়।
  - question: TOTP Unix time-কে 30 সেকেন্ডের ধাপে ভাগ করে। এটি কী প্রিন্ট করে?
    explanation: "প্রতিটি 30 সেকেন্ডের window-র একটি counter মান; সেই counter যায় HOTP-তে। 1111111109 // 30 = 37037036।"
  - question: একটি HOTP কোডে সবসময় 6টি অঙ্ক থাকতে হবে। এটি কী প্রিন্ট করে?
    explanation: শুরুর শূন্যগুলো কোডের অংশ। zfill ভুলে যাওয়া একটি চিরাচরিত বাগ, যার ফলে প্রতি 10টিতে প্রায় 1টি বৈধ কোড ব্যর্থ হয়।
  - question: কোন সমন্বয়টি আসল multi-factor authentication?
    options:
      - "পাসওয়ার্ড ও একটি security question"
      - "পাসওয়ার্ড (যা আপনি জানেন) এবং ফোনের authenticator অ্যাপের TOTP কোড (যা আপনার কাছে আছে)"
      - "দুটি আলাদা পাসওয়ার্ড"
      - "ইউজারনেম ও পাসওয়ার্ড"
    explanation: MFA-তে ভিন্ন ধরনের factor লাগে - know, have, are। security question হলো জানা জিনিসই আরেকটি।
  - question: authorisation যাচাই কোথায় চলতে হবে?
    options:
      - "শুধু frontend-এ, বোতাম লুকিয়ে"
      - "সার্ভারে, প্রতিটি রিকোয়েস্টে, ডিফল্ট হিসেবে deny রেখে"
      - "শুধু লগইন পেজে"
      - "ডেটাবেস backup স্ক্রিপ্টে"
    explanation: যে কেউ curl বা স্ক্রিপ্ট দিয়ে সরাসরি API কল করতে পারে। লুকানো বোতাম সুবিধার জন্য, সিকিউরিটি নয়।
  - question: একটি session 900 সেকেন্ড নিষ্ক্রিয় থাকলে মেয়াদ শেষ হয়। এটি কী প্রিন্ট করে?
    explanation: 1900-এ session ঠিক 900 সেকেন্ড নিষ্ক্রিয়, যা সীমার চেয়ে বেশি নয়। এক সেকেন্ড পরে বেশি।
  - question: ব্যবহারকারী লগইন করলে সার্ভারের নতুন session id দেওয়া উচিত কেন?
    options:
      - "যাতে cookie কম জায়গা নেয়"
      - "যাতে লগইনের আগে অন্য কেউ যে id জানত সেটি এরপর অকেজো হয়ে যায়"
      - "যাতে পাসওয়ার্ড hash করা না লাগে"
      - "যাতে ব্যবহারকারীকে কখনো লগআউট করতে না হয়"
    explanation: rotation না করলে যে আক্রমণকারী আগের id বসিয়ে দিয়েছিল বা দেখেছিল, সে লগইন করা session-এর ভাগ পায়। এই আক্রমণের নাম session fixation।
exercise:
  prompt: >
    স্কুল পোর্টালের role-based access control-এর জন্য `can(role, permission)` সম্পূর্ণ করুন। এটি কেবল তখনই True ফেরত
    দেবে যখন role-টি PERMISSIONS-এ আছে এবং সেই role-এর সেটে permission-টি আছে। অচেনা role কিছুই পায় না
    (deny by default)।
  hint: "PERMISSIONS.get(role, set()) অচেনা role-এর জন্য খালি সেট ফেরত দেয়; তারপর in অপারেটর ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি অ্যাপ্লিকেশনে দুটি ফটক থাকে। **Authentication** (AuthN) উত্তর দেয় "আপনি কে?" - পাসওয়ার্ড, passkey,
one-time code। **Authorisation** (AuthZ) উত্তর দেয় "আপনার কী করার অনুমতি আছে?" - এই ইনভয়েস পড়া, ওই গ্রেড বদলানো,
ব্যবহারকারী মোছা। broken access control ও authentication failure দুটিই OWASP Top 10-এর শ্রেণি, আর আসল অ্যাপ্লিকেশনে
broken access control সবচেয়ে বেশি পাওয়া finding-গুলোর একটি। অনেক গুরুতর breach-এ কোনো চতুর exploit লাগেনি: আক্রমণকারী
পুনরায় ব্যবহৃত পাসওয়ার্ড দিয়ে স্রেফ লগইন করেছেন, বা URL-এর একটি সংখ্যা বদলেছেন, আর রেকর্ডটি কার তা সার্ভার কখনো যাচাই
করেনি।

## সহজ ব্যাখ্যা

**Authentication factor** তিন রকম: যা আপনি **জানেন** (পাসওয়ার্ড, PIN), যা আপনার কাছে **আছে** (authenticator অ্যাপওয়ালা
ফোন, hardware security key), যা আপনি **নিজে** (আঙুলের ছাপ, মুখ)। **Multi-factor authentication (MFA)** ভিন্ন ধরনের factor
মেলায়, তাই শুধু চুরি করা পাসওয়ার্ড যথেষ্ট হয় না। passkey ও FIDO2 security key-র মতো phishing-প্রতিরোধী ব্যবস্থাগুলো
সবচেয়ে শক্ত; TOTP কোড শুধু পাসওয়ার্ডের চেয়ে অনেক বড় অগ্রগতি; SMS কোড না থাকার চেয়ে ভালো, তবে মাঝপথে ধরা যায় বা
SIM-swap করা যায়।

লগইনের পরের রিকোয়েস্টে সার্ভারকে আপনাকে মনে রাখতে হয়:

| | Server-side session | Self-contained token (যেমন JWT) |
|---|---|---|
| ব্রাউজারে যা থাকে | cookie-তে একটি random session id | ভেতরে claim সহ একটি সই করা token |
| সত্য কোথায় থাকে | সার্ভারের store-এ (memory, Redis, DB) | token-এর ভেতরেই, signature দিয়ে যাচাই |
| Logout / বাতিল | session মুছুন - তাৎক্ষণিক | কঠিন; ছোট মেয়াদ বা deny list লাগে |
| মূল ঝুঁকি | session চুরি, fixation, `HttpOnly`/`Secure` না থাকা | বাজে যাচাই, লম্বা মেয়াদ, ফাঁস হওয়া token |

**TOTP** (RFC 6238) দিয়েই authenticator অ্যাপ 6 অঙ্কের কোড বানায়। ফোন ও সার্ভার একবার একটি secret ভাগ করে নেয় (QR
code)। তারপর দুজনেই হিসাব করে:

```text
  counter = floor(unix_time / 30)                  # same value for 30 seconds
  mac     = HMAC-SHA1(secret, counter as 8-byte big-endian)   # 20 bytes
  offset  = mac[19] & 0x0F                         # "dynamic truncation" (HOTP, RFC 4226)
  number  = 4 bytes at mac[offset] & 0x7FFFFFFF    # drop the sign bit
  code    = number % 10**6, padded with zeros to 6 digits
```

**Authorisation model**: **RBAC** (role-based access control)-এ ব্যবহারকারীরা role পায়, আর role পায় permission। শুধু
role যথেষ্ট নয়: একজন "customer" ইনভয়েস পড়তে পারেন, কিন্তু কেবল **নিজেরটি**। নির্দিষ্ট অবজেক্টের উপর এই দ্বিতীয় যাচাইটিই
**IDOR** (Insecure Direct Object Reference) ঠেকায়।

## বাস্তব জীবনের উপমা

হোটেলের front desk আপনার পাসপোর্ট দেখে - এটি authentication। তারা যে key card দেয় সেটি session token। কার্ডটি **আপনার**
রুম আর জিম খোলে, আপনার তলার সব রুম নয় - এটি authorisation। যে হোটেলের কার্ড "হোটেলের বৈধ কার্ড" হলেই যেকোনো দরজা খোলে,
তাদের IDOR সমস্যা আছে। MFA হলো desk-এর আপনার পাসপোর্ট **এবং** ফোনে পাঠানো booking code দুটোই চাওয়া।

## কোড উদাহরণ

`hmac` দিয়ে গোড়া থেকে TOTP, অফিসিয়াল RFC 6238 test vector-এর সাথে মিলিয়ে যাচাই করা (SHA-1-এর test secret হলো ASCII
স্ট্রিং `12345678901234567890`), এরপর মালিকানা-সচেতন একটি access যাচাই।

```python
import hashlib
import hmac
import struct

def hotp(secret: bytes, counter: int, digits: int = 6) -> str:
    mac = hmac.new(secret, struct.pack(">Q", counter), hashlib.sha1).digest()
    offset = mac[-1] & 0x0F
    number = struct.unpack(">I", mac[offset:offset + 4])[0] & 0x7FFFFFFF
    return str(number % 10 ** digits).zfill(digits)

def totp(secret: bytes, unix_time: int, digits: int = 6, step: int = 30) -> str:
    return hotp(secret, unix_time // step, digits)

SECRET = b"12345678901234567890"
RFC_VECTORS = {59: "94287082", 1111111109: "07081804", 1234567890: "89005924", 2000000000: "69279037"}
for t, expected in RFC_VECTORS.items():
    code = totp(SECRET, t, digits=8)
    print(t, code, "OK" if hmac.compare_digest(code, expected) else "MISMATCH")
print("6-digit code at t=59:", totp(SECRET, 59))

# Authorisation: role check AND ownership check, deny by default
INVOICES = {1041: "rina", 1042: "karim"}

def can_read_invoice(user: str, role: str, invoice_id: int) -> bool:
    owner = INVOICES.get(invoice_id)
    if owner is None:
        return False
    if role == "admin":
        return True
    return role == "customer" and owner == user

print(can_read_invoice("rina", "customer", 1041))   # her own invoice
print(can_read_invoice("rina", "customer", 1042))   # IDOR attempt -> blocked
print(can_read_invoice("ops", "admin", 1042))
```

## ধাপে ধাপে বিশ্লেষণ

1. `struct.pack(">Q", counter)` counter-কে 8 byte-এ, big-endian ক্রমে লেখে, ঠিক যেমন RFC 4226 (HOTP) চায়।
2. `hmac.new(secret, ..., hashlib.sha1)` 20 byte তৈরি করে। সাধারণ SHA-1 collision-এর জন্য ভাঙা হলেও HMAC-এর ভেতরে
   HMAC-SHA1 এখনো নিরাপদ ধরা হয়; RFC 6238 SHA-256 ও SHA-512-ও অনুমোদন করে।
3. Dynamic truncation MAC-এর শেষ nibble দিয়ে ঠিক করা অবস্থান থেকে 4 byte নেয়, সবচেয়ে উপরের bit mask করে, এবং শেষ 6 (বা 8)
   দশমিক অঙ্ক রাখে। `zfill` শুরুর শূন্য রক্ষা করে: t=1111111109-এর RFC কোড `07081804`।
4. `totp` শুধু সময়ের ধাপটি যোগ করে। প্রোগ্রামটি প্রতিটি RFC vector-এর জন্য `OK` প্রিন্ট করে - crypto কোড সবসময় প্রকাশিত
   test vector দিয়ে পরীক্ষা করুন। আসল অ্যাপে secret হয় random (`secrets` থেকে অন্তত 20 byte) এবং QR code-এর ভেতরে Base32
   হিসেবে ভাগ করা হয়; `base64.b32decode` তাকে byte-এ ফেরায়।
5. কোড যাচাইয়ের সময় সার্ভার সাধারণত আগের ও পরের ধাপও গ্রহণ করে (ঘড়ির অমিল), `hmac.compare_digest` দিয়ে তুলনা করে,
   চেষ্টা **rate-limit** করে (সম্ভাব্য কোড মাত্র দশ লক্ষ) এবং সর্বশেষ ব্যবহৃত counter মনে রাখে যাতে কোড পুনরায় চালানো না
   যায়।
6. `can_read_invoice` অজানা ইনভয়েস প্রত্যাখ্যান করে, admin-কে ঢুকতে দেয়, আর customer-কে শুধু নিজের ইনভয়েস পড়তে দেয়।
   স্পষ্টভাবে অনুমোদিত নয় এমন প্রতিটি শাখা `False` ফেরত দেয় - **deny by default**।

```text
 request: GET /api/invoices/1042   (session says user=rina, role=customer)
        |
        v
  [authenticated?] --no--> 401
        | yes
        v
  [invoice exists?] --no--> 404
        | yes
        v
  [admin, or owner == rina?] --no--> 403 (or 404 to hide existence)
        | yes
        v
      200 + invoice
```

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছিল কোড আর মালিকানা। এবার দেখা যাক লগইনের **পরে** কী হয়: একটি ছোট server-side session store, যেখানে প্রতিটি
লগইনে নতুন id, নিষ্ক্রিয়তার timeout এবং সত্যিকারের লগআউট আছে। ঘড়িটি একটি সাধারণ সংখ্যা, তাই প্রতিবার চালালে একই ফল আসে।

```python
import secrets

SESSIONS = {}            # session id -> {"user": ..., "last_seen": ...}
IDLE_LIMIT = 15 * 60     # seconds

def login(user, now, old_id=None):
    SESSIONS.pop(old_id, None)               # never reuse an id from before login
    session_id = secrets.token_urlsafe(32)
    SESSIONS[session_id] = {"user": user, "last_seen": now}
    return session_id

def current_user(session_id, now):
    session = SESSIONS.get(session_id)
    if session is None:
        return None
    if now - session["last_seen"] > IDLE_LIMIT:
        del SESSIONS[session_id]
        return None
    session["last_seen"] = now
    return session["user"]

first = login("rina", now=0)
second = login("rina", now=10, old_id=first)
print("old id:", current_user(first, 20))
print("new id:", current_user(second, 600))
print("after 14 more minutes:", current_user(second, 600 + 14 * 60))
print("after 16 idle minutes:", current_user(second, 600 + 30 * 60))
SESSIONS.pop(login("karim", now=0))          # logout
print("sessions left:", len(SESSIONS))
```

এখানে নতুন যা আছে:

* ব্রাউজার শুধু একটি random id ধরে রাখে। সার্ভার যা বিশ্বাস করে তার সবই থাকে `SESSIONS`-এ, তাই এন্ট্রি মুছলেই session
  সাথে সাথে শেষ।
* লগইন আগের id ফেলে দেয়। এতে **session fixation** ব্যর্থ হয়, যেখানে আক্রমণকারী একটি id বসিয়ে দিয়ে অপেক্ষা করে কখন ভুক্তভোগী
  সেটি নিয়ে লগইন করবেন।
* প্রতিটি রিকোয়েস্ট `last_seen` এগিয়ে দেয়, তাই কেবল নিষ্ক্রিয় session-এরই মেয়াদ ফুরায়।
* আউটপুট হলো `old id: None`, `new id: rina`, `after 14 more minutes: rina`, `after 16 idle minutes: None` এবং
  `sessions left: 0`।

## সাধারণ ভুলগুলো

* **শুধু UI-তে authorisation যাচাই।** "Delete" বোতাম লুকিয়ে সরাসরি API কলের বিরুদ্ধে কিছুই হয় না।
* **ক্লায়েন্টের দেওয়া id বা role বিশ্বাস করা** - `role=admin` form field, রিকোয়েস্ট body-তে user id। ব্যবহারকারী ও role
  নিন server-side session বা যাচাই করা token থেকে।
* **মালিকানা যাচাই ছাড়া role যাচাই** (IDOR): লগইন করা যেকোনো গ্রাহক যেকোনো ইনভয়েস পড়তে পারেন।
* `if role != "guest": allow`-এর মতো **ডিফল্টে অনুমতি দেওয়া লজিক**। নতুন role চুপচাপ অ্যাক্সেস পেয়ে যায়। স্পষ্ট allow rule
  লিখুন, বাকি সব deny করুন।
* **লগইনের পর session id না বদলানো** (session fixation) এবং `HttpOnly`, `Secure` ও `SameSite` ছাড়া cookie।
* **rate limiting বা replay সুরক্ষা ছাড়া TOTP**, কিংবা `==` দিয়ে কোড তুলনা ও শুরুর শূন্য ফেলে দেওয়া।
* "এমন ব্যবহারকারী নেই" আর "ভুল পাসওয়ার্ড"-এর জন্য **আলাদা error বার্তা** (account enumeration)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন।

1. **কোন সময়-ধাপ?** Unix time `90`-এর TOTP counter প্রিন্ট করুন।
   *প্রত্যাশিত:* `3`।
2. **মালিকানা।** customer `karim`-এর জন্য ইনভয়েস `1042` দিয়ে, তারপর `9999` দিয়ে `can_read_invoice` কল করে দুটি ফলাফলই
   প্রিন্ট করুন। *প্রত্যাশিত:* `True`, তারপর `False`।
3. **replay নয়।** `accept(counter)` লিখুন যা counter সর্বশেষ গৃহীত মানের চেয়ে বড় হলেই `True` ফেরত দেয় এবং সেটি মনে রাখে।
   5, 5, 4 ও 6 দিয়ে কল করে প্রতিটি ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `True`, `False`, `False`, `True`।

যে যাচাই-ই লিখুন, নিজেকে জিজ্ঞেস করুন: অপ্রত্যাশিত কোনো মান এলে কী হবে?

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের একটি ছোট Flask বা Django practice অ্যাপে অবজেক্ট id নেয় এমন প্রতিটি endpoint (`/orders/<id>`,
`/users/<id>/profile`...) তালিকা করুন। প্রতিটির জন্য লিখুন কোন role এটি কল করতে পারে এবং মালিকানা যাচাই হয় কি না। এমন
একটি টেস্ট লিখুন যা user A হিসেবে লগইন করে user B-র অবজেক্ট চায় এবং 403 বা 404 আশা করে। এরপর উপরের `totp` ফাংশন দিয়ে
(একটি random secret সহ) লগইনে TOTP যোগ করুন এবং নিজের ফোনের authenticator অ্যাপের সাথে মিলিয়ে যাচাই করুন।

## সারসংক্ষেপ

* Authentication পরিচয় প্রমাণ করে; authorisation ঠিক করে সেই পরিচয় কী করতে পারে - দুটিই লাগে, আর সার্ভারে।
* MFA ভিন্ন ধরনের factor মেলায়; passkey ও security key phishing সবচেয়ে ভালো ঠেকায়, TOTP শুধু পাসওয়ার্ডের চেয়ে অনেক
  শক্ত।
* TOTP = `floor(time / 30)`-এর উপর HOTP (HMAC-SHA1 + dynamic truncation); RFC 6238 vector দিয়ে পরীক্ষা করুন।
* RBAC role-কে permission-এর সাথে মেলায়; অবজেক্ট-স্তরের মালিকানা যাচাই IDOR ঠেকায়।
* Deny by default; পরিচয় নিন server-side session বা যাচাই করা token থেকে, ক্লায়েন্ট থেকে কখনো নয়।
