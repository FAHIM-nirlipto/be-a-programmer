---
title: "Set - অনন্য মান এবং দ্রুত membership যাচাই"
objectives:
  - set তৈরি করা এবং duplicate সরাতে এটি ব্যবহার করা।
  - union, intersection, difference ও symmetric difference ব্যবহার করা।
  - বড় কালেকশনের ক্ষেত্রে "x in a_set" কেন "x in a_list" এর চেয়ে অনেক দ্রুত তা ব্যাখ্যা করা।
  - set এর সীমাবদ্ধতাগুলো জানা - কোনো ক্রম নেই, ইনডেক্সিং নেই, শুধু hashable আইটেম রাখা যায়।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: set শুধু অনন্য মানগুলো রাখে - python, web আর api।
  - question: এটি কী প্রিন্ট করে?
    explanation: "& হলো intersection, - হলো difference (a তে আছে কিন্তু b তে নেই), ^ হলো symmetric difference (দুটির ঠিক একটিতে আছে)।"
  - question: খালি set কীভাবে তৈরি করবেন?
    options: ["{}", "set()", "[]", "()"]
    explanation: "ঐতিহাসিক কারণে {} একটি খালি dict তৈরি করে। set() ব্যবহার করুন।"
  - question: set-এ membership যাচাই দ্রুত হয় কেন?
    options:
      - "set সবসময় সাজানো থাকে, তাই পাইথন binary search ব্যবহার করে"
      - "set hashing ব্যবহার করে, তাই মানটি যেখানে থাকার কথা পাইথন প্রায় সরাসরি সেখানে চলে যায়"
      - "set শুধু ছোট সংখ্যা রাখতে পারে"
      - "এটি লিস্টের চেয়ে দ্রুত নয়"
    explanation: set হলো একটি hash table। এখানে খোঁজা গড়ে O(1), অথচ লিস্টকে আইটেম ধরে ধরে স্ক্যান করতে হয় (O(n))।
  - question: এটি কী প্রিন্ট করে?
    explanation: "2 আবার যোগ করলে কিছুই বদলায় না, discard(7) না-থাকা মানটিকে উপেক্ষা করে, আর update শুধু নতুন মান 4 যোগ করে (একবারই)। set-টি দাঁড়ায় {1, 2, 3, 4}।"
  - question: আপনার কাছে 1,000,000 গ্রাহক id-র একটি লিস্ট আছে এবং নতুন আসা 50,000 id এর সাথে মিলিয়ে দেখতে হবে। সবচেয়ে ভালো উপায় কোনটি?
    options:
      - "50,000 বারের প্রতিবারই `id in id_list` ব্যবহার করা"
      - "লুপের আগে লিস্টটিকে একবার set-এ রূপান্তর করা এবং লুপের ভেতরে `id in id_set` ব্যবহার করা"
      - "লুপের ভেতরে, প্রতিটি যাচাইয়ের সময় লিস্টটিকে set-এ রূপান্তর করা"
      - "আগে লিস্টটি সাজিয়ে নেওয়া, তারপর `id in id_list` ব্যবহার করা"
    explanation: set বানাতে লিস্টটি একবার পার হতে হয়; এরপর প্রতিটি যাচাই একটি hash lookup মাত্র। সরাসরি লিস্টে খুঁজলে প্রতিবার দশ লাখ পর্যন্ত আইটেম স্ক্যান করতে হয়, আর লুপের ভেতরে রূপান্তর করলে খরচের কাজটিই 50,000 বার হয়। লিস্ট সাজালেও লিস্টের উপর `in` একটুও দ্রুত হয় না।
exercise:
  prompt: >
    চাকরিটির জন্য যেসব দক্ষতা দরকার অথচ প্রার্থীর নেই, সেগুলোর সাজানো লিস্ট প্রিন্ট করুন:
    `['docker', 'sql']`। স্টার্টার কোডটি ভুল set অপারেশন প্রিন্ট করছে।
  hint: আপনি চান প্রথম set-এর সেই আইটেমগুলো যা দ্বিতীয়টিতে নেই। কোন অপারেটরটি "difference"?
---

## কেন এটা গুরুত্বপূর্ণ

"আজ কতজন *ভিন্ন* ভিজিটর এসেছে?" "কোন গ্রাহকরা জানুয়ারি ও ফেব্রুয়ারি দুই মাসেই কিনেছে?" "এই ইমেইল দিয়ে কি আগেই
রেজিস্ট্রেশন হয়েছে?" এই প্রশ্নগুলোর সবই অনন্যতা আর membership নিয়ে, আর **set** এগুলোর উত্তর দেয় এক লাইনে - এবং দ্রুত।
membership যাচাইয়ের জন্য লিস্টের বদলে set বেছে নিলে যে স্ক্রিপ্ট মিনিটের পর মিনিট চলে তা এক সেকেন্ডে শেষ হয়ে যেতে পারে,
আর সে কারণেই ইন্টারভিউয়াররা এ নিয়ে প্রশ্ন করতে ভালোবাসেন।

## সহজ ব্যাখ্যা

**set** হলো **অনন্য (unique)**, **hashable** মানের একটি **ক্রমহীন (unordered)** কালেকশন।

```python norun
colors = {"red", "green", "blue"}
unique_ids = set([3, 1, 3, 2, 1])      # {1, 2, 3}
empty = set()                          # NOT {} - that is an empty dict
```

একই মান দুবার যোগ করলে কিছুই হয় না। কোনো ইনডেক্স নেই - `colors[0]` লিখলে `TypeError` হয় - কারণ set-এ অবস্থান বলে কিছু
নেই। নির্দিষ্ট একটি ক্রম দরকার হলে `sorted(a_set)` দিয়ে রূপান্তর করে নিন।

set বদলানো: `add(x)`, `update(iterable)`, `remove(x)` (না থাকলে `KeyError` দেয়), `discard(x)` (না থাকলে চুপচাপ কিছুই
করে না), `pop()` (যেকোনো একটি আইটেম মুছে ফেলে), `clear()`।

**Set algebra** - প্রতিটির জন্য একটি অপারেটর রূপ এবং একটি মেথড রূপ আছে:

| অপারেশন | অপারেটর | মেথড | অর্থ |
|---|---|---|---|
| union | `a \| b` | `a.union(b)` | a অথবা b তে আছে |
| intersection | `a & b` | `a.intersection(b)` | দুটিতেই আছে |
| difference | `a - b` | `a.difference(b)` | a তে আছে, b তে নেই |
| symmetric difference | `a ^ b` | `a.symmetric_difference(b)` | ঠিক একটিতে আছে |
| subset | `a <= b` | `a.issubset(b)` | a এর সবকিছুই b তে আছে |

মেথড রূপগুলো যেকোনো iterable নেয় (`a.union([1, 2])`); অপারেটরের দুই পাশেই set থাকতে হয়।

**দ্রুত কেন?** set প্রতিটি মানকে এমন একটি অবস্থানে রাখে যা তার **hash** (মানটি থেকে বের করা একটি সংখ্যা) থেকে হিসাব করা
হয়। `x in s` যাচাই করতে পাইথন `x` এর hash হিসাব করে এবং শুধু সেই একটি জায়গাতেই দেখে - set যত বড়ই হোক, গড়ে সময় লাগে
একই। লিস্টকে কিন্তু `x` খুঁজে না পাওয়া পর্যন্ত প্রতিটি আইটেমের সাথে তুলনা করে যেতে হয়। set এর আইটেম কেন hashable হতে
হবে তার কারণও এটিই: সংখ্যা, স্ট্রিং এবং এদের tuple চলবে; লিস্ট ও dict চলবে না।

`frozenset` হলো একটি immutable set, যা নিজেই অন্য একটি set এর ভেতরে থাকতে পারে অথবা dict এর key হতে পারে।

## বাস্তব জীবনের উপমা

বিয়েবাড়ির গেটে থাকা অতিথির তালিকাটি একটি set। প্রতিটি নাম একবারই আছে, ক্রমের কোনো গুরুত্ব নেই, আর দারোয়ান তালিকাটি
উপর থেকে নিচ পর্যন্ত পড়েন না - তালিকাটি পদবি অনুযায়ী সাজানো, তাই তিনি সরাসরি ঠিক পাতায় চলে যান। দুই পরিবারের অতিথির
তালিকা মিলিয়ে একটি করা যায় (union), তুলনা করে দুই পরিবারই যাদের দাওয়াত দিয়েছে তাদের বের করা যায় (intersection),
অথবা দেখা যায় কোন অতিথিদের শুধু কনেপক্ষ দাওয়াত দিয়েছে (difference)।

## ছবিতে ব্যাখ্যা

```text
        set A                 set B
     +-----------+       +-----------+
     |  1    2   |       |           |
     |       +---+-------+---+       |
     |       | 3   4     |   |   5   |
     |       +---+-------+---+       |
     +-----------+       +-----------+

   A | B = {1, 2, 3, 4, 5}      A & B = {3, 4}
   A - B = {1, 2}               A ^ B = {1, 2, 5}
```

## কোড উদাহরণ

```python
visits = ["rina", "karim", "rina", "mitu", "karim", "rina"]
unique_visitors = set(visits)
print("unique visitors:", len(unique_visitors))

january = {"rina", "karim", "mitu", "sabbir"}
february = {"karim", "mitu", "tania"}

print("both months:   ", sorted(january & february))
print("either month:  ", sorted(january | february))
print("only january:  ", sorted(january - february))
print("only one month:", sorted(january ^ february))
print("feb subset of jan?", february <= january)

# membership: the main reason sets exist
banned = {"spam@x.com", "bot@y.com"}
for email in ["ana@z.com", "bot@y.com"]:
    status = "blocked" if email in banned else "ok"
    print(email, status)

# deduplicate while keeping first-seen order
seen = set()
ordered_unique = []
for name in visits:
    if name not in seen:
        seen.add(name)
        ordered_unique.append(name)
print(ordered_unique)

# discard vs remove
tags = {"python", "web"}
tags.discard("java")         # no error
tags.add("api")
print(sorted(tags))
```

## ধাপে ধাপে বিশ্লেষণ

1. `set(visits)` বারবার আসা নামগুলো ফেলে দেয়; থাকে তিনজন অনন্য ভিজিটর।
2. চারটি অপারেটর সরাসরি চারটি ব্যবসায়িক প্রশ্নের উত্তর দেয়। `sorted(...)` প্রতিটি ফলাফলকে নির্দিষ্ট ক্রমের একটি লিস্টে
   পরিণত করে - set সরাসরি প্রিন্ট করলে আইটেমগুলো যেকোনো ক্রমে দেখা যেতে পারে।
3. `february <= january` হলো `False`, কারণ `tania` জানুয়ারিতে আসেনি।
4. `email in banned` একটি hash lookup। এক কোটি নিষিদ্ধ ঠিকানা থাকলেও এটি চোখের পলকে হয়ে যেত; লিস্ট হলে প্রতিটি
   যাচাইয়ে এক কোটি পর্যন্ত স্ট্রিং স্ক্যান করতে হতো।
5. "seen" প্যাটার্নটি **মূল ক্রম ঠিক রেখে** duplicate সরায় - যা শুধু `set()` দিয়ে সম্ভব নয়, কারণ set ক্রমহীন।
   (`list(dict.fromkeys(visits))` হলো এক লাইনের একটি বিকল্প, যার সাথে dict শেখার সময় আপনার দেখা হবে।)
6. `discard("java")` না-থাকা মানটিকে চুপচাপ উপেক্ষা করে, অথচ `remove("java")` লিখলে `KeyError` হতো।

## আরেকটি উদাহরণ

প্রথম উদাহরণে দুই মাসের ভিজিটর তুলনা করা হয়েছে। এখানে সেই একই algebra প্রতিদিনের আরেকটি প্রশ্নের উত্তর দেয় -
"গতকাল আর আজকের মধ্যে **কী বদলেছে**?" - এরপর আমরা subset পরীক্ষা দিয়ে permission যাচাই করব, একটি set কে জায়গাতেই
বদলাব, এবং `frozenset` কে ডিকশনারির key হিসেবে ব্যবহার করব।

```python
yesterday = ["tea", "rice", "oil", "salt", "tea"]
today = ["rice", "sugar", "oil", "milk", "sugar"]

old, new = set(yesterday), set(today)
print("added:    ", sorted(new - old))
print("removed:  ", sorted(old - new))
print("unchanged:", sorted(old & new))

# permission check: does the user have EVERY required permission?
required = {"read", "write"}
editor = {"read", "write", "comment"}
viewer = {"read", "comment"}
print(required <= editor, required <= viewer, sorted(required - viewer))

# isdisjoint: True when the two collections share nothing
allergies = {"peanut", "prawn"}
print(allergies.isdisjoint(["rice", "egg"]), allergies.isdisjoint(["prawn", "rice"]))

# update and &= change the set in place
all_items = set()
for day in (yesterday, today):
    all_items.update(day)
print(len(all_items), sorted(all_items))
all_items &= {"tea", "milk", "bread"}
print(sorted(all_items))

# frozenset: an immutable set can be a dict key - the order of the pair does not matter
distance = {frozenset(["Dhaka", "Sylhet"]): 245}
print(distance[frozenset(["Sylhet", "Dhaka"])])
```

এখানে নতুন যা আছে:

* **দুই দিকের difference মিলেই একটি "diff"।** `new - old` হলো যা নতুন এসেছে, `old - new` যা হারিয়ে গেছে, আর
  `old & new` যা থেকে গেছে। তিনটি লাইন তাদের লেবেলের পরে প্রিন্ট করে `['milk', 'sugar']`, `['salt', 'tea']` এবং
  `['oil', 'rice']`।
* `required <= editor` জিজ্ঞেস করে "প্রয়োজনীয় প্রতিটি permission কি ব্যবহারকারীর set-এ আছে?"। এটি প্রিন্ট করে
  `True False ['write']` - আর `required - viewer` ঠিক বলে দেয় *কোন* permission-টি নেই।
* `isdisjoint` উল্টো প্রশ্নটি করে: "এদের মধ্যে কি **কিছুই** মিল নেই?"। এটি একটি মেথড, তাই সাধারণ লিস্টও নেয়:
  `True False`।
* `update` একসাথে অনেক আইটেম যোগ করে, আর `&=` শুধু সেই আইটেমগুলো রাখে যা ডান দিকেও আছে। দুটিই নতুন set না বানিয়ে খোদ
  set-টিকেই বদলায়: `6 ['milk', 'oil', 'rice', 'salt', 'sugar', 'tea']`, তারপর `['milk', 'tea']` (`bread` কখনোই
  set-এ ছিল না, তাই সেটি আসে না)।
* সাধারণ set mutable, তাই সেটি dict এর key হতে পারে না; `frozenset` পারে। set-এ কোনো ক্রম নেই বলে
  `frozenset(["Sylhet", "Dhaka"])` আর `frozenset(["Dhaka", "Sylhet"])` সমান, এবং lookup-টি প্রিন্ট করে `245`।

## সাধারণ ভুলগুলো

* **খালি set এর জন্য `{}`** - এটি আসলে একটি খালি dict। `set()` ব্যবহার করুন।
* **ক্রম আশা করা।** set যে ক্রমে প্রিন্ট হয় তার উপর কখনো নির্ভর করবেন না; ক্রম গুরুত্বপূর্ণ হলে সাজিয়ে নিন।
* **set-এ ইনডেক্সিং।** `s[0]` লিখলে হয় `TypeError: 'set' object is not subscriptable`।
* **set এর ভেতরে লিস্ট রাখা।** `{[1, 2]}` লিখলে হয় `TypeError: unhashable type: 'list'`। tuple-এ রূপান্তর করে নিন।
* **`set("hello")`** দেয় *অক্ষরগুলো* `{'h', 'e', 'l', 'o'}`, এক শব্দের একটি set নয়। `{"hello"}` ব্যবহার করুন।
* **duplicate সরাতে গিয়ে ডেটা হারানো।** set-এ রূপান্তর করলে duplicate যায়, সাথে ক্রম*ও* যায়; নিশ্চিত হয়ে নিন যে এ
  দুটির কোনোটিই আপনার দরকার নেই।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **ভিন্ন ভিন্ন অক্ষর।** `"mississippi"` শব্দটিতে কয়টি *ভিন্ন* অক্ষর আছে তা প্রিন্ট করুন।
   *প্রত্যাশিত:* `4`।
2. **দুই লিস্টেই আছে।** `[1, 2, 3, 4, 5, 6]` এবং `[4, 5, 6, 7, 8]` দেওয়া আছে; যে সংখ্যাগুলো দুটিতেই আছে সেগুলো একটি
   সাজানো লিস্ট হিসেবে প্রিন্ট করুন। *প্রত্যাশিত:* `[4, 5, 6]`।
3. **duplicate আছে কি?** কোনো লুপ না লিখে, লিস্টে duplicate থাকলে `True` আর না থাকলে `False` প্রিন্ট করুন (ইঙ্গিত:
   দুটি দৈর্ঘ্য তুলনা করুন)। `[3, 7, 1, 7]` এবং `[3, 7, 1]` দিয়ে চেষ্টা করুন। *প্রত্যাশিত:* `True`, তারপর `False`।

প্রত্যাশিত ফলাফলের সাথে নিজের আউটপুট মেলানোর আগে set-টিকে সবসময় `sorted(...)` দিয়ে মুড়ে নিন - set কোন ক্রমে প্রিন্ট
হবে তা আপনার নিয়ন্ত্রণে নেই।

## ছোট অ্যাসাইনমেন্ট

আপনার কাছে শিক্ষার্থী ID-র দুটি লিস্ট আছে: যারা অ্যাসাইনমেন্ট 1 জমা দিয়েছে এবং যারা অ্যাসাইনমেন্ট 2 জমা দিয়েছে (কিছু
duplicate রাখুন)। set ব্যবহার করে প্রিন্ট করুন: যারা দুটিই জমা দিয়েছে, যারা শুধু প্রথমটি জমা দিয়েছে, মোট ভিন্ন ভিন্ন
শিক্ষার্থীর সংখ্যা, এবং যারা অ্যাসাইনমেন্ট 2 করেছে তারা সবাই অ্যাসাইনমেন্ট 1-ও করেছে কি না। এরপর 100,000টি সংখ্যার
ক্ষেত্রে `time.perf_counter()` ব্যবহার করে `99_999 in big_list` আর `99_999 in big_set` এর সময় মাপুন এবং পার্থক্যটি
লিখে রাখুন।

## সারসংক্ষেপ

* set অনন্য, hashable মান রাখে - কোনো ক্রম বা ইনডেক্স নেই; খালি set তৈরি হয় `set()` দিয়ে।
* set algebra এর জন্য `|`, `&`, `-`, `^`, `<=` (অথবা মেথড রূপগুলো) ব্যবহার করুন।
* set-এ membership যাচাই গড়ে O(1) - "এটি কি আগে দেখেছি?" ধরনের যাচাইয়ে set বেছে নিন।
* `discard` হলো `remove` এর ক্ষমাশীল রূপ; স্থির আউটপুট দরকার হলে set সাজিয়ে নিন।
