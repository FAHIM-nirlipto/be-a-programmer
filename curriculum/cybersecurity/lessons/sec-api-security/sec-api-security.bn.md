---
title: API Security
objectives:
  - "API-র নিজস্ব যাচাই কেন দরকার তা ব্যাখ্যা করা এবং OWASP API Security Top 10 (2023)-এর প্রধান ঝুঁকিগুলোর নাম বলা।"
  - "তিনটি স্তরে access যাচাই করা - ফাংশন, অবজেক্ট আর একেকটি property।"
  - "field-এর স্পষ্ট তালিকা দিয়ে mass assignment ও বাড়তি ডেটা ফাঁস ঠেকানো।"
  - "রিকোয়েস্ট, পেজের আকার ও body-র আকারে সীমা দেওয়া, এবং এমন error ফেরত দেওয়া যা ব্যবহারকারীর কাজে লাগে, আক্রমণকারীর নয়।"
quiz:
  - question: "লগইন করা একজন গ্রাহক `GET /orders/501` বদলে `GET /orders/502` লিখলেন আর অচেনা একজনের order দেখে ফেললেন। এটি কোন ঝুঁকি?"
    options:
      - "Broken Object Level Authorization (API1:2023)"
      - "Broken Authentication (API2:2023)"
      - "Security Misconfiguration (API8:2023)"
      - "Improper Inventory Management (API9:2023)"
    explanation: "লগইন ঠিকই কাজ করেছে, তাই authentication-এ সমস্যা নেই। অবজেক্টটি এই ব্যবহারকারীর কি না, সার্ভার সেটাই দেখেনি। ওয়েবের দুনিয়ায় একই বাগকে প্রায়ই IDOR বলা হয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "শুধু তালিকায় থাকা field কপি হয়। রিকোয়েস্ট body-র role-এর কোনো প্রভাব পড়ে না। সরাসরি user.update(body) লিখলে তিনি admin হয়ে যেতেন।"
  - question: একটি endpoint ব্যবহারকারীর পুরো রেকর্ড ফেরত দেয়, আর মোবাইল অ্যাপ দেখায় শুধু নাম ও ছবি। এতে কি সমস্যা আছে?
    options:
      - "না, কারণ অ্যাপ বাকি field-গুলো লুকিয়ে রাখে"
      - "না, যতক্ষণ সংযোগ HTTPS-এ চলে"
      - "হ্যাঁ, সাধারণ developer tools দিয়েই যে কেউ পুরো রেসপন্স পড়তে পারে"
      - "শুধু রেকর্ডে password hash থাকলে"
    explanation: "সার্ভার যা পাঠায় তার সবটাই ব্যবহারকারীর হাতে পৌঁছে যায়। বাছাই করুন সার্ভারে, কোন কোন field বাইরে যেতে পারবে তার তালিকা ধরে।"
  - question: যে order নেই আর যে order অন্য কারও, দুই ক্ষেত্রেই নিরাপদ handler 404 দেয় কেন?
    options:
      - "কারণ REST API-তে 403 ব্যবহার করা নিষেধ"
      - "যাতে অচেনা কেউ জানতে না পারে কোন কোন order নম্বর আছে"
      - "কারণ এতে একটি ডেটাবেস কুয়েরি বাঁচে"
      - "যাতে search engine order-টি তালিকায় না তোলে"
    explanation: "দুই রকম উত্তর দিলে বোঝা যেত অবজেক্টটি আছে। access দুই ক্ষেত্রেই ফিরিয়ে দেওয়া হয়; একই উত্তর শুধু কম তথ্য ফাঁস করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "ক্লায়েন্টের পাঠানো মান একটি ইচ্ছা মাত্র। সীমা ঠিক করে সার্ভার, তাই এক রিকোয়েস্টে কখনো পুরো টেবিল চাওয়া যায় না।"
  - question: একটি login endpoint প্রতি IP address-এ মিনিটে 5 বার চেষ্টা করতে দেয়। এতে কোনটি আটকায় না?
    options:
      - "একটি কম্পিউটার, যা একটি account-এ 1,000 পাসওয়ার্ড চেষ্টা করে"
      - "অনেকগুলো কম্পিউটার, যার প্রতিটি একই account-এ অল্প কয়েকটি পাসওয়ার্ড চেষ্টা করে"
      - "এক মেশিনে অসীম লুপ চালানো একটি স্ক্রিপ্ট"
      - "একজন ব্যবহারকারী, যিনি বারবার বোতাম চাপেন"
    explanation: "address অনেক হলে প্রতিটিই নিজের সীমার নিচে থাকে। account ধরেও গুনুন, সাথে MFA আর alert যোগ করুন।"
  - question: "গ্রাহকদের অ্যাপে `DELETE /users/7` নেই, কিন্তু গ্রাহক সেটি কল করতে পারেন আর তা কাজও করে। কী ভুলে যাওয়া হয়েছে?"
    options:
      - "endpoint-এর ঠিকানা আরও ভালোভাবে লুকানো"
      - "এই role এই কাজটি করতে পারে কি না, সার্ভারে তার যাচাই"
      - "7 সংখ্যাটির validation"
      - "একটি rate limit"
    explanation: "এটি Broken Function Level Authorization (API5:2023)। বোতাম না দেখালে কিছুই সুরক্ষিত হয় না, কারণ অ্যাপ ছাড়াই API কল করা যায়।"
---

## কেন এটা গুরুত্বপূর্ণ

মোবাইল অ্যাপ দেখতে বদ্ধ একটি জিনিস: কয়েকটি বোতাম, কয়েকটি screen। তার পেছনে আছে একটি API, আর রিকোয়েস্টটি অ্যাপ থেকে এল নাকি কোনো
স্ক্রিপ্ট থেকে, API তা জানে না। বোতামগুলো বড়জোর একটি পরামর্শ; আসল দরজা হলো API। API দিয়ে হওয়া অনেক ডেটা ফাঁসে কোনো কৌশলই লাগে
না। কেউ ঠিকানার একটি সংখ্যা বদলায়, JSON body-তে একটি field বাড়তি দেয়, কিংবা দশ লাখ row চেয়ে বসে, আর সার্ভার ভদ্রভাবে তা দিয়ে
দেয়।

authentication, মালিকানা যাচাই আর input validation আপনি আগেই শিখেছেন। এবার একটি endpoint-এ সবগুলো এমনভাবে জোড়া দেবেন যেন মাঝখানে
কোনো ফাঁক না থাকে। বরাবরের মতোই: পরীক্ষা করবেন শুধু নিজের সিস্টেমে, নয়তো লিখিত অনুমতি নিয়ে।

## সহজ ব্যাখ্যা

API-র জন্য OWASP আলাদা একটি তালিকা প্রকাশ করে, **API Security Top 10** (2023 সংস্করণ)। আপনার রোজকার কোডের সাথে এই কয়টির সরাসরি
সম্পর্ক:

| ঝুঁকি | কোথায় গোলমাল হয় | যে অভ্যাসে ঠেকানো যায় |
|---|---|---|
| API1 Broken Object Level Authorization (BOLA) | যেকোনো id যেকোনো ব্যবহারকারীকে দেওয়া হয় | প্রতিটি অবজেক্টে প্রশ্ন: "এটা কি তাঁর?" |
| API2 Broken Authentication | দুর্বল login, token-এর ঢিলেঢালা যাচাই | পরীক্ষিত library, সীমা, MFA |
| API3 Broken Object Property Level Authorization | দরকারের বেশি field ঢোকে বা বেরোয় | দুই দিকের জন্যই field-এর তালিকা |
| API4 Unrestricted Resource Consumption | সংখ্যা, আকার বা খরচে কোনো সীমা নেই | সবকিছুতে সীমা |
| API5 Broken Function Level Authorization | সাধারণ ব্যবহারকারী admin-এর কাজ করে ফেলে | সার্ভারে role যাচাই, ডিফল্টে না |

বাকি পাঁচটি হলো সংবেদনশীল ব্যবসায়িক প্রক্রিয়ায় মেশিনের অবাধ প্রবেশ (API6), server-side request forgery (API7), security
misconfiguration (API8), ভুলে যাওয়া পুরোনো version ও test endpoint (API9), আর অন্যদের API-কে অতিরিক্ত বিশ্বাস করা (API10)।

access নিয়ে তিনটি প্রশ্ন **প্রতিটি** রিকোয়েস্টেই করতে হবে:

1. **ফাংশন:** এই role কি আদৌ এই কাজটি করতে পারে?
2. **অবজেক্ট:** এই ব্যবহারকারী কি ঠিক এই রেকর্ডটিতে হাত দিতে পারেন?
3. **Property:** কোন field তিনি দেখতে পারেন, আর কোনটি বদলাতে পারেন?

ডেটা ঢোকার পথে তৃতীয় প্রশ্নটি বাদ পড়লে যা হয় তার নাম **mass assignment**। কোড পুরো JSON body রেকর্ডে কপি করে ফেলে, আর কৌতূহলী কেউ
যোগ করে দেয় `"role": "admin"` কিংবা `"price": 1`। বেরোনোর পথে একই ভুলের নাম **excessive data exposure**: সার্ভার পুরো রেকর্ড ফেরত দেয়
আর ভরসা করে থাকে যে অ্যাপ বাকিটা লুকিয়ে রাখবে।

**সীমা** বাঁচায় মেশিন আর আপনার বিল: মিনিটে কত রিকোয়েস্ট, body কত বড়, পেজে কত row, আর একটি account-এ কতগুলো code বা SMS। ফিরিয়ে
দেওয়া রিকোয়েস্ট পায় status `429 Too Many Requests`, আর `Retry-After` header সৎ ক্লায়েন্টকে বলে দেয় কখন আবার আসতে হবে।

**Error** বলবে কলকারী কী অন্যভাবে করতে পারেন, সিস্টেম ভেতরে কীভাবে চলে তা কখনোই নয়।

## বাস্তব জীবনের উপমা

ব্যাংকের লকারের কথা ভাবুন। গেটের প্রহরী পরিচয়পত্র দেখেন (authentication)। লকার ঘরের দরজা খোলে শুধু তাঁদের জন্য যাঁদের লকার আছে
(ফাংশন)। আপনার চাবি লাগে শুধু আপনার নিজের লকারে (অবজেক্ট)। আর ফর্মে আপনি ফোন নম্বর বদলাতে পারেন, কিন্তু "credit limit" ঘরটি পূরণ
করে ব্যাংক (property)। যে ব্যাংক শুধু গেটে কার্ড দেখেই ছেড়ে দেয়, তার প্রহরী হাসিখুশি বটে, কিন্তু নিরাপত্তা বলে কিছু নেই।

## ছবিতে ব্যাখ্যা

```text
 PATCH /orders/502   token: rina   body: {"address": "...", "total": 1}
        |
        v
  [রিকোয়েস্ট বেশি?] ---------- হ্যাঁ -> 429 + Retry-After
        | না
  [token বৈধ?] --------------- না ---> 401
        |
  [role order বদলাতে পারে?] -- না ---> 403      API5  ফাংশন
        |
  [order আছে এবং তাঁরই?] ----- না ---> 404      API1  অবজেক্ট
        |
  [শুধু অনুমোদিত field?] ----- না ---> 400      API3  property, ঢোকার পথে
        |
     save, তারপর PUBLIC field দিয়ে উত্তর       API3  property, বেরোনোর পথে
```

## কোড উদাহরণ

order API-র ছোট একটি মডেল, নেটওয়ার্ক বা framework ছাড়া। আগে সেই রূপ, যা অনেক tutorial-এ দেখা যায়; তারপর একই রিকোয়েস্টের জন্য ঠিক করা
রূপ।

```python
import copy

ORDERS = {
    501: {"id": 501, "owner": "rina", "address": "Mirpur", "total": 850, "status": "new", "risk_score": 12},
    502: {"id": 502, "owner": "karim", "address": "Uttara", "total": 4200, "status": "new", "risk_score": 71},
}
EDITABLE = {"address"}                              # what a customer may change
PUBLIC = ("id", "address", "total", "status")       # what a customer may see


def patch_order_unsafe(db, user, order_id, body):
    order = db[order_id]                            # any order
    order.update(body)                              # any field
    return 200, order                               # everything goes out


def patch_order(db, user, order_id, body):
    order = db.get(order_id)
    if order is None or order["owner"] != user:
        return 404, {"error": "order not found"}
    unknown = sorted(set(body) - EDITABLE)
    if unknown:
        return 400, {"error": f"cannot change: {', '.join(unknown)}"}
    address = body.get("address")
    if not isinstance(address, str) or not 3 <= len(address) <= 200:
        return 400, {"error": "address must have 3 to 200 characters"}
    order["address"] = address
    return 200, {field: order[field] for field in PUBLIC}


db = copy.deepcopy(ORDERS)
print("unsafe:", patch_order_unsafe(db, "rina", 502, {"total": 1}))

db = copy.deepcopy(ORDERS)
print("stranger:", patch_order(db, "rina", 502, {"address": "Dhanmondi"}))
print("price   :", patch_order(db, "rina", 501, {"address": "Dhanmondi", "total": 1}))
print("allowed :", patch_order(db, "rina", 501, {"address": "Dhanmondi 27"}))
print("unchanged total:", db[501]["total"], "| karim:", db[502]["address"])
```

## ধাপে ধাপে বিশ্লেষণ

1. `patch_order_unsafe` দেখে বিপজ্জনক মনে হয় না, আর সৎ ব্যবহারকারী দিয়ে করা সব টেস্টেই এটি পাস করে। অথচ Rina এখানে Karim-এর order-এর
   total 1 করে দেন, সাথে পেয়ে যান তাঁর ঠিকানা আর ভেতরের `risk_score`। তিন লাইনে তিনটি ভুল।
2. `user` আসে যাচাই করা session বা token থেকে, কখনোই body থেকে নয়। ব্যবহারকারীর পরিচয় বিশ্বাসযোগ্য না হলে পরের সব যাচাই অর্থহীন।
3. `order is None or order["owner"] != user` দুই ক্ষেত্রেই একই উত্তর দেয়। নম্বরটি ভুল, নাকি order-টি অন্য কারও, অচেনা কেউ তা আলাদা
   করতে পারেন না।
4. `set(body) - EDITABLE` খুঁজে বের করে গ্রাহকের বদলানোর অধিকার নেই এমন field। চুপচাপ উপেক্ষা না করে আমরা রিকোয়েস্টটি ফিরিয়ে দিই:
   সৎ ডেভেলপার ভুলটা সাথে সাথে দেখতে পান, আর আক্রমণের চেষ্টা log করা যায়।
5. সব যাচাই হয় প্রথম পরিবর্তনের **আগে**। তৃতীয় কলে ভালো একটি ঠিকানাও আছে, তবু কিছুই save হয় না।
6. উত্তর তৈরি হয় `PUBLIC` থেকে। আগামী বছর কেউ টেবিলে নতুন কলাম যোগ করলে, ইচ্ছা করে তালিকায় না তোলা পর্যন্ত সেটি ভেতরেই থাকে।
   নিষিদ্ধ field-এর তালিকা ঠিক এই পরিস্থিতিতেই ব্যর্থ হতো।
7. শেষ লাইনটি প্রমাণ: Rina-র total এখনো 850, Karim-এর ঠিকানা এখনো Uttara। security টেস্ট শুধু status code দেখে না, কিছু যে বদলায়নি
   সেটাও দেখে।

## আরেকটি উদাহরণ

access যাচাই নিখুঁত হলেও লাভ নেই, যদি কেউ এক ঘণ্টায় দশ হাজার login code চেষ্টা করতে পারে। এই limiter প্রতিটি key-র জন্য আলাদাভাবে একটি
**sliding window**-র ভেতরে নির্দিষ্ট সংখ্যক রিকোয়েস্ট হতে দেয়। সময়টা বাইরে থেকে দেওয়া হয়, তাই উদাহরণটি প্রতিবার একই ফল দেয়।

```python
from collections import defaultdict, deque


class RateLimiter:
    def __init__(self, limit, window):
        self.limit = limit
        self.window = window
        self.seen = defaultdict(deque)

    def check(self, key, now):
        """Return 0 if allowed, otherwise the seconds to wait."""
        times = self.seen[key]
        while times and times[0] <= now - self.window:
            times.popleft()
        if len(times) >= self.limit:
            return times[0] + self.window - now
        times.append(now)
        return 0


per_ip = RateLimiter(limit=20, window=60)
per_account = RateLimiter(limit=3, window=60)


def login(ip, account, code_ok, now):
    wait = max(per_ip.check(ip, now), per_account.check(account, now))
    if wait:
        return 429, {"error": "too many attempts"}, {"Retry-After": wait}
    if not code_ok:
        return 401, {"error": "wrong account or code"}, {}
    return 200, {"message": "welcome"}, {}


for now, ip in [(0, "10.0.0.1"), (10, "10.0.0.2"), (20, "10.0.0.3"), (30, "10.0.0.4")]:
    print(now, login(ip, "rina", False, now))
print(60, login("10.0.0.9", "rina", True, 60))
print(61, login("10.0.0.9", "sadia", False, 61))
```

এখানে নতুন যা আছে:

* চারটি আলাদা address একটি account-এ আক্রমণ করছে। কোনো address নিজের সীমায় পৌঁছায় না, কিন্তু **প্রতি account**-এর সীমা চতুর্থ চেষ্টা
  আটকে দেয় `429` আর `Retry-After: 30` দিয়ে।
* window সরতে থাকে: 60 সেকেন্ডে এসে 0 সেকেন্ডের চেষ্টাটি আর গোনায় থাকে না, তাই Rina লগইন করতে পারেন।
* account ধরে সীমা দেওয়ার একটি খারাপ দিকও আছে। আক্রমণকারী ইচ্ছা করে Rina-কে আটকে রাখতে পারে। তাই account চিরতরে বন্ধ না করে অপেক্ষার
  সময় ছোট রাখুন, আর ঢোকার দ্বিতীয় একটি পথ দিন।
* ভুল code-এর উত্তর `wrong account or code`। account-টি আদৌ আছে কি না, তা এতে বোঝা যায় না।
* এই রূপটি থাকে একটি process-এর মেমরিতে। সার্ভার কয়েকটি হলে counter-গুলো রাখতে হবে Redis-এর মতো সবার জন্য এক জায়গায়।

## সাধারণ ভুলগুলো

* **অবজেক্ট যাচাই শুধু `GET`-এ।** `PATCH`, `DELETE`, ফাইল ডাউনলোড আর ভেতরের ঠিকানা (`/orders/502/invoice`) সবখানেই একই যাচাই লাগবে।
  "এই ব্যবহারকারীর order" লোড করে এমন একটি ফাংশনে সেটি রাখুন।
* **অনুমান করা যায় না এমন id-র উপর ভরসা।** random id কাজের জিনিস, কিন্তু সেগুলো link, log আর screenshot-এ চলে আসে। যাচাইয়ের বদলি এটি নয়।
* **নিষিদ্ধ field-এর তালিকা।** কাল যে field যোগ হবে, তালিকাটি তার কথা জানে না। কী অনুমোদিত, সেটার তালিকা করুন।
* **ক্লায়েন্টের header বিশ্বাস করা।** `X-Forwarded-For` বা `X-User-Role` যে কেউ লিখে দিতে পারে। address নিন আপনার নিজের proxy যা জানায় শুধু
  তা থেকে, আর role শুধু session থেকে।
* **`limit`-এর কোনো ঊর্ধ্বসীমা নেই।** `?limit=1000000` এমন আক্রমণ, যার জন্য কোনো tool-ই লাগে না।
* **ভুলে যাওয়া দরজা।** `/api/v1` নতুন যাচাই ছাড়াই এখনো চলছে, আর `/debug` সবার জন্য খোলা। সব endpoint-এর তালিকা রাখুন, পুরোনোগুলো বন্ধ করে দিন।
* **উত্তরে exception-এর লেখা।** তাতে টেবিল, ফাইল আর library-র নাম থাকে। একটি reference id ফেরত দিন, বিস্তারিত লিখুন log-এ।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Playground-এ এই লেসনের কোড নিয়েই এগোন।

1. **বেরোনোর পথ।** `patch_order`-এর মতো একই নিয়মে `get_order(db, user, order_id)` লিখুন। Karim-এর জন্য 502 দিয়ে কল করুন আর উত্তরের
   field-এর নামগুলো সাজিয়ে প্রিন্ট করুন। *প্রত্যাশিত:* `['address', 'id', 'status', 'total']`।
2. **কর্মীদের অধিকার বেশি।** `patch_order`-এ `role` নামে একটি parameter দিন। কর্মীরা `status`-ও বদলাতে পারবেন আর সব order খুলতে পারবেন।
   *প্রত্যাশিত:* 502-তে `{"status": "packed"}` পাঠালে কর্মী পাবেন `200`, আর একই body পাঠিয়ে Karim পাবেন `400`।
3. **সীমার পরীক্ষা।** `RateLimiter(2, 10)` বানিয়ে t = 0, 4, 9, 10, 11-এর জন্য `check("a", t)` কল করুন। *প্রত্যাশিত:* `0 0 1 0 3`।

প্রতিটি অনুশীলনের পর ভাবুন, একই রিকোয়েস্টে অন্যের id, বাড়তি একটি field কিংবা খালি body দিলে কী হয়।

## ছোট অ্যাসাইনমেন্ট

নিজের বানানো একটি API নিন, অথবা ছোট একটি লাইব্রেরির জন্য একটি design করুন। প্রতিটি endpoint-এর জন্য এক সারি করে একটি টেবিল বানান, কলামগুলো
হবে: কে কল করতে পারে, অবজেক্ট কীভাবে যাচাই হয়, কোন field ঢুকতে পারে, কোনটি বেরোতে পারে, আর কী সীমা আছে। তারপর একটি endpoint-এর জন্য
তিনটি টেস্ট লিখুন: অচেনা কারও id, একটি নিষিদ্ধ field, আর অনেক বড় একটি page size। প্রতিটি টেস্টে এটাও দেখতে হবে যে ডেটা বদলায়নি। শেষে
যেসব endpoint আর কেউ ব্যবহার করে না তার একটি তালিকা করুন।

## সারসংক্ষেপ

* API-ই আসল দরজা। অ্যাপ যা লুকায়, সেখানেও পৌঁছানো যায়।
* প্রতিটি রিকোয়েস্টে সার্ভারে তিনটি স্তর যাচাই করুন: ফাংশন, অবজেক্ট, property।
* যে field ঢোকে আর যে field বেরোয়, দুটোর জন্যই অনুমোদিত তালিকা লাগবে।
* রিকোয়েস্টে সীমা দিন address ধরে **এবং** account ধরে; পেজ আর body-র আকারেও সীমা দিন। উত্তর দিন `429` ও `Retry-After` দিয়ে।
* error হবে ছোট, আর "নেই" ও "আপনার নয়" দুই ক্ষেত্রেই এক; বিস্তারিত যাবে log-এ।
* এরপর: **dependency ও supply chain** - আপনার API-র সেই কোড, যা আপনি লেখেননি।
