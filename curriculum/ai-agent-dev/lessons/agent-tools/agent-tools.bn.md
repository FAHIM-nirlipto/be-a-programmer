---
title: "Tool ডিজাইন করা"
objectives:
  - এমন tool name, description ও schema লেখা যা মডেলকে জানায় কখন tool টি ব্যবহার করতে হবে আর কখন নয়।
  - এমন error রিটার্ন করা যা মডেলকে তার পরের কলটি ঠিক করতে সাহায্য করে।
  - ফলাফল ছোট রাখা, এবং কিছু বাদ পড়লে তা জানানো।
  - একটি agent-এর কয়টি tool দরকার এবং প্রতিটির কতটুকু করা উচিত তা বেছে নেওয়া।
quiz:
  - question: Agent চলার সময় একটি tool-এর description কে পড়ে?
    options:
      - "মডেল, tool টি কল করবে কি না এবং কোন argument দিয়ে তা ঠিক করতে"
      - "শুধু কোড রক্ষণাবেক্ষণকারী ডেভেলপাররা, কারণ মডেল কেবল tool-এর নাম দেখে"
      - "পাইথন interpreter"
      - "কেউ না; শুধু নামটাই গুরুত্বপূর্ণ"
    explanation: description হলো prompt-এর অংশ। মডেলের হাতে থাকা একমাত্র documentation এটিই, তাই system prompt-এর সমান যত্ন এটির প্রাপ্য।
  - question: তারিখের format ভুল হওয়ায় একটি কল ব্যর্থ হলো। কোন ফলাফলটি agent-কে সবচেয়ে বেশি সাহায্য করে?
    options:
      - "Error 400"
      - "একটি খালি স্ট্রিং"
      - "due_date '3/4/26' is not valid. Use YYYY-MM-DD, for example 2026-04-03."
      - "রিকোয়েস্ট প্রসেস করার সময় কিছু একটা ভুল হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন বা administrator-এর সাথে যোগাযোগ করুন।"
    explanation: এটি argument-এর নাম বলে, ভুল মানটি আবার দেখায় এবং সঠিক format দেখায়। মডেল এক ধাপেই কলটি ঠিক করতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: ফলাফলটি ছোট, এবং খোলাখুলি বলে যে 247টি row বাদ পড়েছে। দ্বিতীয় অংশটি না থাকলে মডেল ভাবত মাত্র তিনটি অর্ডার আছে।
  - question: একটি প্রচলিত প্রশ্নের উত্তর দিতে আপনার agent সবসময় `get_user`, তারপর `get_user_orders`, তারপর `get_order_items` কল করে। কোন পরিবর্তনটি ভালো?
    options:
      - "step limit বাড়ানো"
      - "tool গুলোর নাম step1, step2, step3 রাখা"
      - "token বাঁচাতে description গুলো সরিয়ে ফেলা"
      - "ব্যবহারকারীর সাম্প্রতিক অর্ডার ও সেগুলোর item রিটার্ন করে এমন একটি tool দেওয়া"
    explanation: কলগুলো যদি সবসময় একসাথেই হয়, তাহলে ক্রমটি জানা এবং আপনার কোড এক কলেই করতে পারে। agent দুটি মডেল কল বাঁচায় এবং ভুল করার সুযোগ কমে।
  - question: একটি পরিবর্তনকারী tool একই কল দুবার পেতে পারে। এটি কী প্রিন্ট করে?
    explanation: দ্বিতীয় কলটি কিছু বদলায় না এবং তা বলে দেয়। মডেল জানে লক্ষ্য আগেই পূরণ হয়েছে, তাই আরও কড়া কিছু চেষ্টা করে না।
  - question: "`get_invoice` tool টি মডেলের বেছে নেওয়া একটি invoice id নেয়। লগইন করা গ্রাহক কে, তা আপনার প্রোগ্রাম জানে। \"এই invoice টি কি এই গ্রাহকের\" - যাচাইটি কোথায় হওয়া উচিত?"
    options:
      - "system prompt-এ, মডেলকে শুধু সঠিক id ব্যবহার করতে বলে"
      - "tool-এর ভেতরে, আপনার কোডের হাতে থাকা customer id দিয়ে"
      - "কোথাও নয়, কারণ schema আগেই বলেছে id একটি integer"
      - "মডেল যে customer_id প্যারামিটার পূরণ করে তাতে"
    explanation: Schema type যাচাই করে, মালিকানা নয়। মডেল অন্য গ্রাহকের একটি বৈধ id পাঠাতে পারে, তাই tool-কে নিজেই আপনার কোডের জানা তথ্যের সাথে মিলিয়ে দেখতে হবে।
exercise:
  prompt: >
    `list_files` সব ফাইলের নাম রিটার্ন করে, আর তাতে পুরো context ভরে যেতে পারে। সর্বোচ্চ `limit` টি নাম রিটার্ন করুন, আর নাম
    বাদ পড়লে পরে আরও একটি লাইন `... <n> more, use a narrower pattern` দিন। কোনো মিল না থাকলে `no files match <pattern>`
    রিটার্ন করুন।
  hint: "আগে খালি ক্ষেত্রটি সামলান। তারপর matches[:limit] থেকে লাইনগুলো বানান এবং len(matches) > limit হলে আরও একটি লাইন যোগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

agent ব্যর্থ হলে মানুষ প্রায়ই প্রথমে মডেলকে দোষ দেয়। বরং tool গুলো দেখুন। "Runs a query" description-সহ `query` নামের একটি
tool মডেলকে অনুমান করতে বাধ্য করে: কীসের উপর query, কোন ভাষায়, কী সীমাসহ? যে tool 4,000টি row রিটার্ন করে সে আসল প্রশ্নটিকেই
দৃষ্টির বাইরে ঠেলে দেয়। "failed" বলা একটি error একই ভুল কল আবার ঘটায়।

আপনি মডেলকে retrain করতে পারবেন না, কিন্তু দশ মিনিটে একটি tool নতুন করে লিখতে পারবেন। agent উন্নত করার সাধারণত এটাই সবচেয়ে
সস্তা উপায়। tool কল কীভাবে মডেল থেকে আপনার কোডে পৌঁছায় তা AI Engineer track দেখায়। এই লেসনটি tool টিকেই ভালো বানানো নিয়ে।

## সহজ ব্যাখ্যা

একটি tool হলো ছোট একটি user interface, আর তার user হলো একটি মডেল। মডেল আপনার কোড কখনো দেখে না। সে দেখে পাঁচটি জিনিস:

```text
   name          search_orders            এটা কী?
   description   "Find orders by ..."     কখন ব্যবহার করব, কখন করব না?
   parameters    status, customer, limit  কী পাঠাতে পারি?
   --------------------------------------------------------- মডেল tool টি কল করে
   result        3 rows, "3 of 57"        কী জানলাম, আর কী বাদ আছে?
   error         "status 'shiped' ..."    কী বদলাতে হবে?
```

**Name।** একটি verb ও একটি object ব্যবহার করুন: `search_orders`, `cancel_order`। tool যখন কয়েকটি সিস্টেম থেকে আসে, সিস্টেমের
নাম দিয়ে শুরু করুন: `shop_search_orders`, `mail_search_messages`।

**Description।** তিন-চারটি বাক্য লিখুন। tool টি কী করে, কখন ব্যবহার করতে হবে, কখন *অন্য* tool ব্যবহার করতে হবে, আর এটি কী
রিটার্ন করে না তা বলুন। একক (unit), সীমা এবং side effect উল্লেখ করুন।

**Parameters।** এমন করুন যাতে ভুল কল প্রকাশ করাই কঠিন হয়। মুক্ত টেক্সটের বদলে `enum`, `date`-এর বদলে `due_date`, আর প্রতিটি
প্যারামিটারের description-এ একটি উদাহরণ ব্যবহার করুন। যা সত্যিই দরকার শুধু তাই required করুন, আর মডেলকে ডিফল্ট মানগুলো বলুন।

**Results।** পরের সিদ্ধান্তের জন্য যা দরকার তাই রিটার্ন করুন, তার বেশি নয়। পড়া যায় এমন মান ও স্থির id পছন্দ করুন। আকার সীমিত
করুন, আর কিছু কেটে দিলে সবসময় বলুন।

**Errors।** কোনো exception যেন কখনো agent-কে থামিয়ে না দেয়। এমন একটি মেসেজ রিটার্ন করুন যা তিনটি প্রশ্নের উত্তর দেয়: কী ভুল
ছিল, কী অনুমোদিত, আর এরপর কী চেষ্টা করতে হবে।

### কয়টি tool, আর কত বড়?

আপনার API-র প্রতিটি endpoint-কে tool বানাবেন না। কাজ থেকে শুরু করুন। তিনটি কল যদি সবসময় একটির পর একটি হয়, একটি tool বানান।
কোনো tool-এর একটি প্যারামিটার যদি তার পুরো অর্থ বদলে দেয়, দুটি tool বানান। একই রকম অনেকগুলো tool-এর চেয়ে স্পষ্টভাবে আলাদা
অল্প কয়েকটি tool ভালো কাজ করে, কারণ মডেলকে প্রতিটি ধাপে সেগুলোর মধ্যে বেছে নিতে হয়।

পড়া আর বদলানোকেও আলাদা রাখুন। শুধু পড়ে এমন tool স্বাধীনভাবে চলতে পারে। যে tool কিছু বদলায় তার বেশি যত্ন দরকার: একটি পরিষ্কার
নাম, ঝুঁকিপূর্ণ কাজের জন্য অনুমোদন, আর একই কল দুবার এলে নিরাপদ আচরণ।

## বাস্তব জীবনের উপমা

ভাড়া করা গাড়ির control গুলোর কথা ভাবুন। আপনি গাড়িটি আগে দেখেননি, কেউ বুঝিয়েও দেয় না। wiper-এর lever-এ যদি একটি ছোট ছবি থাকে,
আর গাড়ি বলে "engine চালু করতে brake চাপুন", আপনি সামলে নেবেন। বোতামগুলোর নাম যদি A, B, C হয়, আর ভুল করলে গাড়ি শুধু বিপ করে,
আপনি কিছু একটা না হওয়া পর্যন্ত বোতাম চাপতে থাকবেন।

দুটো গাড়িতেই চালক সমান দক্ষ। পার্থক্য হলো label আর মেসেজে।

## কোড উদাহরণ

এখানে একই ডেটার পেছনে দুটি tool। প্রথমটি একটি পাতলা wrapper। দ্বিতীয়টি মডেলের জন্য ডিজাইন করা।

```python
import difflib

ORDERS = [{"id": 100 + n, "customer": "Rina" if n % 2 else "Karim",
           "status": ["open", "shipped", "returned"][n % 3], "internal_hash": "9f3c" * 8} for n in range(40)]
STATUSES = ["open", "shipped", "returned"]

def query(q):                                   # tool 1: a thin wrapper
    key, value = q.split("=")
    return [o for o in ORDERS if o[key] == value]

def search_orders(status, customer=None, limit=3):      # tool 2: designed for a model
    if status not in STATUSES:
        close = difflib.get_close_matches(str(status), STATUSES, n=1)
        hint = f" Did you mean '{close[0]}'?" if close else ""
        return f"Error: status '{status}' is unknown.{hint} Allowed: {', '.join(STATUSES)}."
    found = [o for o in ORDERS if o["status"] == status and customer in (None, o["customer"])]
    if not found:
        return f"No {status} orders for customer '{customer}'. Names must match exactly, for example 'Rina'."
    rows = [f"#{o['id']} {o['customer']}" for o in found[:limit]]
    more = "" if len(found) <= limit else " Add customer or raise limit to see more."
    return f"{', '.join(rows)} (showing {len(rows)} of {len(found)}).{more}"

print("tool 1 returns", len(str(query("status=open"))), "characters")
try:
    query("orders that are open")
except ValueError as e:
    print("tool 1 fails with:", e)

print("tool 2:", search_orders("shiped"))
print("tool 2:", search_orders("shipped"))
print("tool 2:", search_orders("shipped", customer="rina"))
print("tool 2:", search_orders("shipped", customer="Rina", limit=10))
```

দ্বিতীয় tool-এর যে সংজ্ঞাটি মডেল দেখবে তা এটি, Anthropic API-র জন্য লেখা:

```python norun
search_orders_tool = {
    "name": "search_orders",
    "description": (
        "Find shop orders by status, newest system data. Use it to answer questions about which orders are open, "
        "shipped or returned. It returns order ids and customer names, at most `limit` rows, and the total number "
        "found. It does not return prices or addresses: call get_order with an id for those. It changes nothing."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "status": {"type": "string", "enum": ["open", "shipped", "returned"]},
            "customer": {"type": "string", "description": "Exact first name, for example Rina. Leave out for all."},
            "limit": {"type": "integer", "description": "Rows to return, 1 to 20. Default 3."},
        },
        "required": ["status"],
        "additionalProperties": False,
    },
}
```

এটি `client.messages.create(...)`-এর `tools` লিস্টে দিন। সংজ্ঞায় `"strict": True` যোগ করলে API-কে argument গুলো এই schema-র
ভেতরে রাখতে বলা হয়। Ollama ও অন্য provider রাও চারপাশের সামান্য ভিন্ন নাম দিয়ে একই JSON Schema ব্যবহার করে।

## ধাপে ধাপে বিশ্লেষণ

1. `query` প্রতিটি open অর্ডারের সব ফিল্ড রিটার্ন করে, internal hash-ও। মডেল এই সব অক্ষরের দাম দেয় অথচ প্রায় কিছুই তার দরকার নেই।
2. এর error আসে পাইথন থেকে: "not enough values to unpack"। এটি অর্ডার সম্পর্কে কিছুই বলে না, তাই মডেল এ থেকে শিখতে পারে না।
3. `search_orders("shiped")` সবচেয়ে কাছের অনুমোদিত শব্দটি খুঁজে দেয়। পরের কলটি সঠিক হবে।
4. একটি স্বাভাবিক কল তিনটি row এবং মোট সংখ্যা রিটার্ন করে। মডেল এখন ঠিক করতে পারে তিনটি যথেষ্ট কি না।
5. `rina` দিয়ে খোঁজায় কিছুই পাওয়া যায় না। মেসেজটি সম্ভাব্য কারণ ব্যাখ্যা করে। একটি খালি লিস্ট দেখাত "Rina-র কোনো অর্ডার নেই", আর
   agent গ্রাহককে মিথ্যা কিছু বলত।
6. সংজ্ঞার শেষ বাক্যগুলো দুটি প্রচলিত ভুল ঠেকায়: দাম আশা করা, আর খোঁজা ডেটা বদলে দেবে বলে ভয় পাওয়া।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি শুধু ডেটা পড়ত। এটি কিছু **বদলায়**, তাই বেশি যত্ন দরকার। কে লগইন করে আছে প্রোগ্রাম জানে; মডেল শুধু order id দেয়।
tool টি মালিকানা যাচাই করে, অবস্থা যাচাই করে, এবং একই কল আবার এলেও নিরাপদ থাকে।

```python
ORDERS = {101: {"owner": "rina", "status": "open"},
          102: {"owner": "rina", "status": "shipped"},
          103: {"owner": "karim", "status": "open"}}

def cancel_order(order_id, logged_in):      # logged_in comes from your code, never from the model
    order = ORDERS.get(order_id)
    if order is None or order["owner"] != logged_in:
        return f"Error: no order {order_id} for this customer. Use search_orders to find valid ids."
    if order["status"] == "cancelled":
        return f"Order {order_id} is already cancelled. Nothing changed."
    if order["status"] != "open":
        return (f"Error: order {order_id} is {order['status']} and cannot be cancelled. "
                "Offer the return process instead.")
    order["status"] = "cancelled"
    return f"Order {order_id} cancelled."

for order_id in (101, 101, 102, 103):
    print(cancel_order(order_id, logged_in="rina"))
```

এখানে নতুন যা আছে:

* `logged_in` কোনো tool প্যারামিটার নয়। কার অর্ডারে হাত পড়বে তা মডেল বেছে নিতে পারে না।
* "নেই" এবং "অন্য কারও" - দুই ক্ষেত্রেই **একই** মেসেজ, তাই tool টি অন্য গ্রাহকদের সম্পর্কে কিছুই ফাঁস করে না।
* 101-এর দ্বিতীয় কলটি নিরাপদ: সে জানায় কিছুই বদলায়নি। এই বৈশিষ্ট্যকে বলে **idempotency**।
* আউটপুট, লাইন ধরে: `Order 101 cancelled.`, তারপর `Order 101 is already cancelled. Nothing changed.`, তারপর অর্ডার 102
  shipped সেই error, আর শেষে `no order 103 for this customer` error।

## সাধারণ ভুলগুলো

* **ব্যবহারের বদলে কোডের বর্ণনা দেওয়া।** যে class টি খুলতে পারে না তার কাছে "Calls OrderService.find" কোনো কাজে আসে না।
* **শুনতে একই রকম দুটি tool।** `find_order` ও `search_orders` দুটোই থাকলে প্রতিটিতে বলুন কখন অন্যটি ভালো পছন্দ।
* **ব্যর্থতার জন্য খালি ফলাফল রিটার্ন করা।** "কিছু পাওয়া যায়নি" আর "খোঁজা ভেঙে গেছে" দেখতে আলাদা হতে হবে।
* **নিরাপত্তার জন্য schema-র উপর ভরসা করা।** permission ও সীমা tool-এর ভেতরে যাচাই করুন। মডেল অন্য গ্রাহকের একটি বৈধ id পাঠাতে পারে।
* **প্যারামিটারে user id বা key রাখা।** কে লগইন করে আছে আপনার কোড জানে। মডেলের সেটি বেছে নিতে পারা উচিত নয়।
* **transcript কখনো না পড়া।** দশটি আসল রান দেখুন। প্রতিটি ভুল কল দেখিয়ে দেয় description-এ কোন বাক্যটি নেই।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **নেই এমন status চান।** প্রথম উদাহরণ থেকে `search_orders("lost")` কল করুন। *প্রত্যাশিত:* তিনটি অনুমোদিত status-এর তালিকাসহ
   একটি error, যাতে "Did you mean" অংশ নেই।
2. **limit বেঁধে দিন।** `search_orders` বদলান, যাতে মডেল যাই পাঠাক `limit` কখনো 5-এর বেশি না হয়। `shipped`-এর জন্য `limit=100`
   দিয়ে কল করুন। *প্রত্যাশিত:* পাঁচটি row এবং `(showing 5 of 13)`।
3. **একটি অবস্থা যোগ করুন।** `cancel_order`-এ Rina-র `returned` status-এর একটি অর্ডার 104 যোগ করুন এবং সেটি cancel করুন।
   *প্রত্যাশিত:* একটি error যা বলে অর্ডার 104 returned এবং cancel করা যাবে না।

প্রতিটি পরিবর্তনের পরে মেসেজটি এমনভাবে পড়ুন যেন কোডটি কখনো দেখেননি: এটি কি আপনাকে বলে এরপর কী করতে হবে?

## ছোট অ্যাসাইনমেন্ট

একটি ছোট হোটেলের জন্য `book_room` tool-এর সংজ্ঞা লিখুন: name, description, parameters এবং required লিস্ট। তারপর পাঁচটি
ফলাফল মেসেজ লিখুন: সফল, রুম খালি নেই, তারিখ অতীতে, অজানা রুমের ধরন, এবং অতিথি বেশি। একজন বন্ধুকে শুধু সংজ্ঞাটি দিন, এবং
দুটি সঠিক কল ও এমন একটি পরিস্থিতি চান যেখানে tool টি ব্যবহার করা *উচিত নয়*। বন্ধু যে বাক্যগুলো ভুল বুঝেছে সেগুলো উন্নত করুন।

## সারসংক্ষেপ

* tool হলো মডেলের জন্য একটি interface। name, description, schema, result এবং error হলো এর পূর্ণ manual।
* কখন tool ব্যবহার করতে হবে, কখন নয়, আর এটি কী বাদ রাখে তা বলুন।
* ভালো error ভুল মান, অনুমোদিত মান এবং পরের পদক্ষেপের নাম বলে।
* ফলাফল ছোট রাখুন, আর কী কাটা হলো সবসময় বলুন।
* কাজকে ঘিরে tool ডিজাইন করুন, পড়া ও বদলানো আলাদা রাখুন, আর permission tool-এর ভেতরে যাচাই করুন।
