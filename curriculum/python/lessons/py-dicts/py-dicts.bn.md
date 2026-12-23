---
title: "ডিকশনারি - key-value ডেটা"
objectives:
  - ডিকশনারি তৈরি করা এবং [] ও get() দিয়ে নিরাপদে মান পড়া।
  - এন্ট্রি যোগ করা, আপডেট করা ও মুছে ফেলা; update() এবং | অপারেটর দিয়ে dict merge করা।
  - key, value এবং items() এর উপর লুপ চালানো।
  - কোন মানগুলো key হতে পারে তা জানা এবং জানা যে dict যোগ করার ক্রম (insertion order) মনে রাখে।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: না-থাকা key এর ক্ষেত্রে get KeyError না দিয়ে None (অথবা আপনার দেওয়া ডিফল্ট মান) রিটার্ন করে।
  - question: "\"kiwi\" key-টি না থাকলে `prices[\"kiwi\"]` কী করে?"
    options: ["None রিটার্ন করে", "0 রিটার্ন করে", "KeyError দেয়", "kiwi কে None মানসহ যোগ করে"]
    explanation: তৃতীয় বন্ধনী দিয়ে না-থাকা key খুঁজলে KeyError হয়। key না-ও থাকতে পারে এমন ক্ষেত্রে get() অথবা `in` ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: "| (পাইথন 3.9+) দুটি dict কে merge করে নতুন একটি dict বানায়; একই key দুই জায়গায় থাকলে ডান পাশেরটি জেতে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: items() যোগ করার ক্রমেই (key, value) জোড়া দেয় - পাইথন 3.7 থেকে dict এই ক্রমের নিশ্চয়তা দেয়।
  - question: এগুলোর মধ্যে কোনটি ডিকশনারির key হতে পারে না?
    options: ["42", "\"email\"", "(3, 4)", "[3, 4]"]
    explanation: key অবশ্যই hashable হতে হবে। লিস্ট mutable, আর তাই unhashable।
  - question: এটি কী প্রিন্ট করে?
    explanation: "আগে থেকে থাকা key a তে assign করলে তার মান বদলায় কিন্তু অবস্থান আগের জায়গাতেই থাকে; b যোগ হয় শেষে। ডিফল্টসহ pop না-থাকা key c এর ক্ষেত্রে কিছুই করে না, তাই দুটি এন্ট্রিই থেকে যায়।"
  - question: "`user.get(\"address\", {}).get(\"city\", \"unknown\")` এ প্রথম ডিফল্ট হিসেবে `{}` দেওয়া হয়েছে কেন?"
    options:
      - "কারণ get() এ একটি ডিফল্ট আর্গুমেন্ট দিতেই হয়"
      - "যাতে address না থাকলে দ্বিতীয় .get() টি None এর বদলে একটি খালি dict এর উপর কল হয়"
      - "user dict-এ একটি খালি address যোগ করার জন্য"
      - "কারণ {} None এর চেয়ে দ্রুত"
    explanation: "ডিফল্টটি না দিলে address না থাকার সময় পাওয়া যায় None, আর None.get(...) লিখলে AttributeError হয়। {} দিলে চেইনটি চলতে থাকে এবং দ্বিতীয় get রিটার্ন করে \"unknown\"। get() কখনো dict-টিকে বদলায় না।"
exercise:
  prompt: >
    "tea" এর দাম 10 বাড়ান এবং 120 দামের একটি নতুন পণ্য "coffee" যোগ করুন, তারপর dict-টি প্রিন্ট করুন:
    `{'tea': 60, 'biscuit': 30, 'coffee': 120}`।
  hint: "মান পড়লে dict বদলায় না। আপনার দরকার assignment: prices[key] = new_value।"
---

## কেন এটা গুরুত্বপূর্ণ

লিস্ট উত্তর দেয় "3 নম্বর আইটেমটি কী?" - এই প্রশ্নের। বাস্তব প্রোগ্রাম কিন্তু বেশি জিজ্ঞেস করে "*চায়ের* দাম কত?",
"*rina@example.com* ইমেইলটি কোন ব্যবহারকারীর?", "*সিলেট* কয়টি অর্ডার পেয়েছে?"। **ডিকশনারি** অবস্থান দিয়ে নয়,
**নাম** দিয়ে প্রশ্নের উত্তর দেয় - এবং constant time-এ। পাইথনে dict সর্বত্র: API থেকে আসা JSON হয়ে যায় dict,
কনফিগারেশন একটি dict, Django টেমপ্লেটে context পাঠায় dict হিসেবে, এমনকি পাইথন নিজেও প্রতিটি অবজেক্টের attribute একটি
dict-এ রাখে। dict নিয়ে সাবলীল হওয়া একটি মৌলিক পেশাদার দক্ষতা।

## সহজ ব্যাখ্যা

dict **key** থেকে **value** তে ম্যাপ করে:

```python norun
student = {"name": "Rina", "roll": 17, "marks": [78, 91]}
```

* key গুলো অনন্য এবং অবশ্যই **hashable** হতে হবে (স্ট্রিং, সংখ্যা, এদের tuple)। value যেকোনো কিছু হতে পারে।
* পাইথন 3.7 থেকে dict **যোগ করার ক্রম (insertion order) মনে রাখে**।

**পড়া:**

* `student["name"]` মানটি রিটার্ন করে, আর key না থাকলে `KeyError` দেয়।
* `student.get("email")` key না থাকলে `None` রিটার্ন করে; `student.get("email", "n/a")` রিটার্ন করে আপনার দেওয়া
  ডিফল্ট।
* `"email" in student` যাচাই করে কোনো **key** আছে কি না।

**লেখা:**

* `student["email"] = "rina@x.com"` যোগ করে অথবা বদলে দেয়।
* `del student["roll"]` মুছে ফেলে (না থাকলে KeyError); `student.pop("roll", None)` মুছে ফেলে এবং মানটি রিটার্ন করে,
  না-থাকা key এর জন্য একটি ডিফল্টসহ।
* `student.update({"city": "Dhaka"})` আরেকটি dict কে এই dict-এ merge করে; `merged = a | b` merge করা একটি **নতুন**
  dict তৈরি করে (পাইথন 3.9+), আর `a |= b` জায়গাতেই আপডেট করে।

**লুপ চালানো:**

* `for key in d:` key গুলোর উপর লুপ চালায়।
* `d.values()` মানগুলো দেয়, `d.items()` দেয় `(key, value)` জোড়া - লুপের হেডারেই এগুলো unpack করে নিন।

`len(d)` এন্ট্রির সংখ্যা গোনে। **dict comprehension** একটিমাত্র এক্সপ্রেশনে একটি dict তৈরি করে -
`{name: len(name) for name in names}` - comprehension এর লেসনে আপনি এটি অনুশীলন করবেন।

## বাস্তব জীবনের উপমা

ডিকশনারি হলো ফোনের কন্টাক্ট লিস্ট। আপনি কখনো "213 নম্বর কন্টাক্ট" চান না; একটি নাম টাইপ করেন আর নম্বরটি পেয়ে যান।
প্রতিটি নাম একবারই থাকে (দ্বিতীয় একটি "Rina" যোগ করলে নাম না বদলালে প্রথমটিই বদলে যায়)। হাজার হাজার কন্টাক্ট থাকলেও নাম
খুঁজে পাওয়া যায় মুহূর্তে, কারণ ফোন প্রতিটি কন্টাক্ট পড়ে দেখে না - সরাসরি ঠিক জায়গায় চলে যায়। যে নামটি টাইপ করলেন অথচ
সেটি নেই, তার জন্য পাওয়া যায় "no results" - এটিই `get()` এর `None` রিটার্ন করা - আর জোরাজুরি করলে পাওয়া যায় রাগী
একটি error (`[]` থেকে `KeyError`)।

## ছবিতে ব্যাখ্যা

```text
  prices = {"tea": 50, "biscuit": 30, "coffee": 120}

     key            value
   +-----------+---------+
   | "tea"     |   50    |   prices["tea"]      -> 50
   | "biscuit" |   30    |   prices.get("cake") -> None
   | "coffee"  |  120    |   "coffee" in prices -> True
   +-----------+---------+
   keys: unique + hashable      values: anything
```

## কোড উদাহরণ

```python
product = {"sku": "TEA-01", "name": "Green tea", "price": 180, "tags": ["drink", "hot"]}

print(product["name"])
print(product.get("discount", 0))
print("price" in product, "discount" in product)

product["price"] = 165            # update
product["stock"] = 40             # add
removed = product.pop("tags")     # delete and keep the value
print("removed tags:", removed)

for key, value in product.items():
    print(f"{key:>6}: {value}")

print(list(product.keys()))
print(sum(v for v in product.values() if isinstance(v, int)))

defaults = {"currency": "BDT", "stock": 0}
full = defaults | product          # product's values win
print(full["currency"], full["stock"])

# nested dicts: JSON-like data
user = {"name": "Karim", "address": {"city": "Sylhet", "zip": "3100"}}
print(user["address"]["city"])
print(user.get("phone", {}).get("mobile", "no phone"))
```

## ধাপে ধাপে বিশ্লেষণ

1. `product["name"]` key দিয়ে পড়ে। key-টি নেই বলে `product.get("discount", 0)` দেয় `0`।
2. `"price" in product` শুধু key যাচাই করে - কখনোই value নয়।
3. আগে থেকে থাকা key তে assign করলে মানটি বদলে যায়; নতুন key তে assign করলে শেষে একটি এন্ট্রি যোগ হয়।
4. `pop("tags")` এন্ট্রিটি মুছে ফেলে এবং রিটার্ন করে `['drink', 'hot']`।
5. `items()` জোড়া দেয়; `{key:>6}` key গুলোকে 6 ঘর চওড়া কলামে ডান দিকে সারিবদ্ধ করে, ফলে যোগ করার ক্রমেই একটি পরিপাটি
   টেবিল তৈরি হয়: sku, name, price, stock।
6. `sum(v for v in product.values() if isinstance(v, int))` পূর্ণসংখ্যা মানগুলো যোগ করে: `165 + 40 = 205`।
7. `defaults | product` একটি নতুন dict বানায় যেখানে ডান পাশের key গুলো বাঁ পাশেরগুলোকে ছাপিয়ে যায়, তাই `stock` হয়
   `40` আর `currency` আসে ডিফল্ট থেকে। "ডিফল্টের সাথে override মেশানো" - এই প্যাটার্নটি কনফিগারেশন কোডে খুবই প্রচলিত।
8. নেস্টেড dict পড়া হয় পরপর বন্ধনী বসিয়ে। `{}` ডিফল্টসহ পরপর `get` কল করলে ঐচ্ছিক নেস্টেড ডেটা ক্র্যাশ ছাড়াই পড়া যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটিমাত্র পণ্যের রেকর্ড সম্পাদনা করা হয়েছে। dict ঠিক ততটাই ঘন ঘন ব্যবহার হয় **চলমান হিসাবের একটি টেবিল**
হিসেবে, যাকে অনেকগুলো ছোট ছোট ঘটনা আপডেট করে। এখানে একটি দোকানের স্টক বদলায় ডেলিভারি ও বিক্রির কারণে, শেষ হয়ে যাওয়া
পণ্যগুলো নিরাপদে সরানো হয়, আর ফলাফলটি সাজানো ক্রমে রিপোর্ট করা হয়।

```python
stock = {"tea": 12, "rice": 0, "oil": 5}
deliveries = [("rice", 20), ("sugar", 15), ("tea", 8)]
sales = [("tea", 5), ("oil", 5), ("milk", 1)]

for item, qty in deliveries:
    if item in stock:
        stock[item] += qty
    else:
        stock[item] = qty            # first time we see this product

for item, qty in sales:
    if stock.get(item, 0) >= qty:
        stock[item] -= qty
    else:
        print("cannot sell", qty, item)

# remove sold-out products: loop over a COPY of the keys
for item in list(stock):
    if stock[item] == 0:
        del stock[item]
print(stock)

for item in sorted(stock):
    print(f"{item:<6}{stock[item]:>3}")
lowest = min(stock, key=stock.get)
print("reorder first:", lowest, "| total units:", sum(stock.values()))

# dict() from pairs, and |= to apply overrides in place
settings = dict([("theme", "light"), ("page_size", 20)])
settings |= {"theme": "dark", "lang": "bn"}
print(settings, len(settings))
```

এখানে নতুন যা আছে:

* **আপডেট-অথবা-যোগ।** `stock[item] += qty` শুধু আগে থেকে থাকা key এর ক্ষেত্রেই কাজ করে, তাই আপডেট হবে নাকি নতুন তৈরি
  হবে তা ঠিক করে `in` যাচাই। `sugar` নতুন, তাই সেটি শেষে যোগ হয়।
* `stock.get(item, 0) >= qty` অচেনা পণ্যকে "স্টকে শূন্য" হিসেবে ধরে, তাই `milk` এর জন্য `KeyError` হয় না; তার বদলে
  প্রোগ্রাম প্রিন্ট করে `cannot sell 1 milk`।
* **লুপ চলাকালীন মুছে ফেলা।** `for item in list(stock)` key গুলোর একটি কপির উপর দিয়ে চলে, তাই `del stock[item]`
  নিরাপদ। `oil` নেমে 0 হয়েছে বলে সেটি সরে যায়: `{'tea': 15, 'rice': 20, 'sugar': 15}`।
* `sorted(stock)` key গুলোকে বর্ণানুক্রমে দেয় - dict নিজে কিন্তু যোগ করার ক্রমেই থাকে। টেবিলটি প্রিন্ট করে
  `rice   20`, `sugar  15`, `tea    15`।
* `min(stock, key=stock.get)` সবচেয়ে ছোট মানের **key**-টি রিটার্ন করে। `tea` আর `sugar` দুটিরই মান 15, আর dict-এ যেটি
  আগে আছে সেটিই জেতে: `reorder first: tea | total units: 50`।
* `dict(list_of_pairs)` `(key, value)` tuple থেকে একটি dict তৈরি করে, আর `|=` বিদ্যমান dict-টির ভেতরেই merge করে:
  `{'theme': 'dark', 'page_size': 20, 'lang': 'bn'} 3`। বদলে যাওয়া key `theme` তার প্রথম অবস্থানেই থেকে যায়।

## সাধারণ ভুলগুলো

* **`d[key]` থেকে `KeyError`** - যখন key-টি না-ও থাকতে পারে। `get`, `in` অথবা পরের লেসনের প্যাটার্নগুলো ব্যবহার করুন।
* **`in` দিয়ে value যাচাই করা।** `"Rina" in student` key যাচাই করে; value এর জন্য লিখুন
  `"Rina" in student.values()`।
* **লুপ চলাকালীন dict এর আকার বদলানো** - এতে হয় `RuntimeError: dictionary changed size during
  iteration`। `list(d)` এর উপর লুপ চালান অথবা নতুন একটি dict তৈরি করুন।
* **Mutable key।** `{[1, 2]: "x"}` লিখলে হয় `TypeError: unhashable type: 'list'`।
* **`{}` হলো খালি dict**, খালি set নয়।
* **`update` আর `|` গুলিয়ে ফেলা।** `a.update(b)` `None` রিটার্ন করে এবং `a` কে বদলায়; `a | b` একটি নতুন dict রিটার্ন
  করে।

```python norun
scores = {"a": 1, "b": 0}
for k in scores:
    if scores[k] == 0:
        del scores[k]      # RuntimeError: dictionary changed size during iteration
```

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নিরাপদ lookup।** `capitals = {"Japan": "Tokyo", "Nepal": "Kathmandu"}` তৈরি করুন এবং একটিই `print` এ `"Japan"`
   ও `"Mars"` এর রাজধানী প্রিন্ট করুন - দেশটি না থাকলে `"unknown"` ব্যবহার করে।
   *প্রত্যাশিত:* `Tokyo unknown`।
2. **লুপ চালাতে চালাতে ছাঁকা।** `prices = {"tea": 50, "biscuit": 30, "coffee": 120}` এর `items()` এর উপর লুপ চালিয়ে
   40 এর বেশি দামের প্রতিটি পণ্যের নাম ও দাম প্রিন্ট করুন। *প্রত্যাশিত:* দুটি লাইন, `tea 50` এবং
   `coffee 120`।
3. **ক্ষতি ছাড়া merge।** `defaults = {"lang": "en", "theme": "light"}` কে `user = {"theme": "dark"}` এর সাথে মিলিয়ে
   এমন একটি নতুন dict বানান যেখানে ব্যবহারকারীর মানগুলো জেতে, এবং যাচাই করুন যে মূল দুটির কোনোটিই বদলায়নি।
   *প্রত্যাশিত:* `{'lang': 'en', 'theme': 'dark'}`।

কোনো lookup ব্যর্থ হলে আগে `list(d.keys())` প্রিন্ট করুন - বেশিরভাগ `KeyError` আসলে বানানের অথবা বড়-ছোট হাতের অক্ষরের
পার্থক্য, যা দেখামাত্র ধরা পড়ে।

## ছোট অ্যাসাইনমেন্ট

ছোট্ট একটি ফোন বুক মডেল করুন: নাম থেকে ফোন নম্বরে ম্যাপ করা একটি dict, যাতে চারটি এন্ট্রি আছে। এমন কোড লিখুন যা একটি
কন্টাক্ট যোগ করে, একটি নম্বর বদলায়, `pop(..., None)` দিয়ে একটি কন্টাক্ট মুছে ফেলে (যে নাম নেই সেটি দিয়েও চেষ্টা করুন),
এবং `for name in sorted(book):` দিয়ে নাম অনুযায়ী সাজিয়ে সব কন্টাক্ট প্রিন্ট করে। এরপর একটি কন্টাক্টকে `phone`, `email`
ও `address` (যেটি নিজেও একটি dict) সহ নেস্টেড dict হিসেবে লিখুন এবং address না থাকলেও নিরাপদে শহরটি প্রিন্ট করুন।

## সারসংক্ষেপ

* dict অনন্য, hashable key থেকে যেকোনো value তে ম্যাপ করে এবং যোগ করার ক্রম মনে রাখে।
* না-থাকা key এর জন্য `d[k]` `KeyError` দেয়; `d.get(k, default)` দেয় না; `k in d` key যাচাই করে।
* যোগ বা বদল করুন `d[k] = v` দিয়ে; মুছুন `del` অথবা `pop(k, default)` দিয়ে; merge করুন `update`, `|` অথবা `|=` দিয়ে।
* `.items()` দিয়ে লুপ চালান এবং `key, value` unpack করুন।
* এরপর: `get`, `setdefault`, `defaultdict` ও `Counter` দিয়ে গোনা ও গ্রুপ করার প্যাটার্ন।
