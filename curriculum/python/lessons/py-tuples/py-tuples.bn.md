---
title: "Tuple এবং Unpacking"
objectives:
  - tuple তৈরি করা (এক আইটেমের tuple সহ) এবং কেন এগুলো immutable তা ব্যাখ্যা করা।
  - tuple কে ভেরিয়েবলে unpack করা, *rest দিয়ে star-unpacking সহ।
  - কোনো নির্দিষ্ট ডেটার জন্য লিস্ট নাকি tuple - সেটি বেছে নেওয়া।
  - tuple কে ডিকশনারির key হিসেবে ব্যবহার করা এবং সহজপাঠ্য রেকর্ডের জন্য named tuple ব্যবহার করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু প্রথম বন্ধনী মানে কেবল গ্রুপিং। tuple তৈরি করে কমা, তাই এক আইটেমের tuple-এ শেষে একটি কমা লাগে।
  - question: এটি কী প্রিন্ট করে?
    explanation: তারকাচিহ্নিত নামটি অন্য নামগুলোতে যা যায়নি তার সবটুকু জড়ো করে, এবং সবসময় লিস্ট হিসেবে।
  - question: "`point = (1, 2)` এবং তারপর `point[0] = 10` রান করলে কী হয়?"
    options:
      - "point হয়ে যায় (10, 2)"
      - "TypeError হয়, কারণ tuple immutable"
      - "নতুন একটি আইটেম যোগ হয়"
      - "কিছুই হয় না"
    explanation: "tuple তৈরি হওয়ার পর আর বদলানো যায় না: TypeError: 'tuple' object does not support item assignment."
  - question: এগুলোর মধ্যে কোনটি ডিকশনারির key হিসেবে ব্যবহার করা যায়?
    options: ["[1, 2]", "(1, 2)", "{1, 2}", "{\"a\": 1}"]
    explanation: dict এর key অবশ্যই hashable হতে হবে। immutable মানের tuple hashable; লিস্ট, set ও dict তা নয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: "বাঁ দিকটি ডেটার আকৃতিরই প্রতিচ্ছবি: a পায় 1, ভেতরের জোড়াটি unpack হয়ে b = 2 ও c = 3 হয়, আর তারকাচিহ্নিত নামটি বাকি সব জড়ো করে লিস্ট [4, 5] বানায়।"
  - question: "`t = ([1, 2], 3)` এর পর `t[0].append(9)` কী করে?"
    options:
      - "TypeError দেয়, কারণ tuple immutable"
      - "কাজ করে - t এখন ([1, 2, 9], 3), কারণ tuple-টি এখনো সেই একই লিস্ট ধরে আছে আর লিস্টটি mutable"
      - "নতুন একটি tuple তৈরি করে এবং t অপরিবর্তিত থাকে"
      - "AttributeError দেয়, কারণ tuple এর append নেই"
    explanation: immutable মানে tuple এর ঘরগুলো অন্য কোনো অবজেক্টের দিকে নির্দেশ করতে পারবে না। এর মানে এই নয় যে ভেতরের অবজেক্টগুলোও জমে গেছে। append কল হচ্ছে লিস্টের উপর, tuple এর উপর নয়, তাই এটি সফল হয় - আর ঠিক এ কারণেই এমন tuple hashable নয়।
exercise:
  prompt: >
    ফাংশনটির কাজ একটি অর্ডারের নাম আর মোট টাকার পরিমাণ tuple হিসেবে রিটার্ন করা, আর কলারের কাজ সেটি unpack করে
    `Rina: 450` প্রিন্ট করা। যেখানে ফাংশনটি কল করা হয়েছে সেই জায়গাটি ঠিক করুন।
  hint: রিটার্ন হওয়া জোড়াটিকে = এর বাঁ দিকে দুটি নামে unpack করুন।
---

## কেন এটা গুরুত্বপূর্ণ

tuple দেখতে প্রথম বন্ধনীওয়ালা লিস্টের মতো, আর নতুনরা প্রায়ই ভাবেন এগুলো আদৌ কেন আছে। এগুলো আছে কারণ **কিছু ডেটা
বদলানো উচিত নয়**: একটি GPS coordinate, একটি RGB রং, দুটি মান রিটার্ন করা কোনো ফাংশনের ফলাফল, ডেটাবেসের একটি সারি।
এ ধরনের ডেটাকে immutable করে দিলে ভুল করে বদলে ফেলার সুযোগ থাকে না, একে ডিকশনারির key হিসেবে ব্যবহার করা যায়, আর
উদ্দেশ্যটিও স্পষ্ট হয়: "এটি নির্দিষ্ট আকৃতির একটি রেকর্ড"। আর tuple **unpacking** হলো সেই ফিচারগুলোর একটি যা পাইথন
কোডকে ছোট ও সহজপাঠ্য করে - `for i, x in enumerate(...)` লেখার সময় আপনি ইতিমধ্যে এটি ব্যবহার করেছেন।

## সহজ ব্যাখ্যা

**tuple** হলো একটি ক্রমানুসারে সাজানো, **immutable** (অপরিবর্তনীয়) সিকোয়েন্স।

```python norun
point = (23.81, 90.41)        # latitude, longitude
rgb = 255, 128, 0             # parentheses are optional - the commas make the tuple
single = ("only",)            # one-item tuple needs a trailing comma
empty = ()
```

আপনি ইনডেক্স করতে, slice করতে, লুপ চালাতে পারেন, `len`, `in`, `count` ও `index` ব্যবহার করতে পারেন - অর্থাৎ যা কিছু
শুধু পড়ে তার সবই। আইটেম append করা, মুছে ফেলা বা assign করা যায় না।

**Unpacking** একটিমাত্র স্টেটমেন্টে প্রতিটি আইটেমকে একেকটি নামে বসিয়ে দেয়:

```python norun
lat, lon = point
name, *scores = ["Rina", 80, 92, 75]   # scores == [80, 92, 75]
```

নামের সংখ্যা আইটেমের সংখ্যার সমান হতে হবে, যদি না কোনো একটি নামের আগে `*` থাকে - সেটি বাকি সবকিছু একটি লিস্টে জড়ো
করে। যে মানগুলো আপনার দরকার নেই তাদের জন্য `_` ব্যবহার করুন: `_, lon = point`।

**লিস্ট নাকি tuple?** একটি সহজ নিয়ম: **লিস্ট** হলো *একই ধরনের জিনিসের* কালেকশন যার সংখ্যা বদলাতে পারে (আজকের সব
অর্ডার)। **tuple** হলো একটি *রেকর্ড* যেখানে প্রতিটি অবস্থানের আলাদা অর্থ আছে এবং আকৃতিটি নির্দিষ্ট (একটি অর্ডারের
`(id, customer, total)`)।

**Hashable।** immutable মানের tuple বদলাতে পারে না বলে পাইথন এদের জন্য একটি স্থির hash হিসাব করতে পারে, তাই এরা
ডিকশনারির key এবং set এর সদস্য হতে পারে: `distances[("Dhaka", "Sylhet")] = 245`।

**Named tuple** অবস্থানগুলোকে নাম দেয়: `from collections import namedtuple` অথবা, type hint সহ,
`typing.NamedTuple`। এতে `p[0]` এর বদলে `p.lat` লেখা যায়, অথচ রেকর্ডটি হালকা ও immutable-ই থাকে।

## বাস্তব জীবনের উপমা

লিস্ট হলো বাজারের ঝুড়ি: আপনি এতে জিনিস রাখতে থাকেন, আবার বের করেও নেন। tuple হলো ছাপানো রসিদ: এতে আইটেমগুলো একটি
নির্দিষ্ট ক্রমে লেখা থাকে এবং ছাপা হয়ে যাওয়ার পর কেউ এটি সম্পাদনা করতে পারে না - কিছু বদলালে নতুন একটি রসিদ ছাপতে হয়।
রসিদ কখনো বদলায় না বলেই দোকান নিশ্চিন্তে এটিকে তার বিষয়বস্তু ধরে ফাইলে সাজিয়ে রাখতে পারে (অর্থাৎ key হিসেবে ব্যবহার
করতে পারে)।

## ছবিতে ব্যাখ্যা

```text
  record = ("ORD-17", "Rina", 450)
             index 0   index 1  index 2
             order id  customer total      <- each position has its own meaning

  order_id, customer, total = record       <- unpacking: names line up with positions

  head, *tail = (1, 2, 3, 4)
  head = 1      tail = [2, 3, 4]          <- star collects the rest (as a list)
```

## কোড উদাহরণ

```python
from typing import NamedTuple


def min_max_avg(values):
    """Return (minimum, maximum, average) as one tuple."""
    return min(values), max(values), sum(values) / len(values)


low, high, avg = min_max_avg([72, 95, 61, 88])
print(f"low={low} high={high} avg={avg:.1f}")

# swapping uses a tuple behind the scenes
a, b = 1, 2
a, b = b, a
print(a, b)

# star-unpacking
command, *arguments = "copy report.txt backup/".split()
print(command, arguments)

# tuples as dictionary keys
distances = {("Dhaka", "Sylhet"): 245, ("Dhaka", "Khulna"): 270}
print(distances[("Dhaka", "Sylhet")])

# looping over a list of tuples
orders = [("ORD-1", "Rina", 450), ("ORD-2", "Karim", 1200)]
for order_id, customer, total in orders:
    print(f"{order_id}: {customer} paid {total}")


class City(NamedTuple):
    name: str
    population_m: float


dhaka = City("Dhaka", 10.3)
print(dhaka.name, dhaka.population_m, dhaka)

try:
    dhaka.population_m = 11
except AttributeError as error:
    print("cannot change:", error)
```

## ধাপে ধাপে বিশ্লেষণ

1. `min_max_avg` তিনটি মান রিটার্ন করে; পাইথন সেগুলোকে একটি tuple-এ প্যাক করে। কলার সেগুলোকে তিনটি নামে unpack করে।
2. `a, b = b, a` ডান দিকে `(2, 1)` tuple-টি তৈরি করে, তারপর সেটিকে `a` ও `b` তে unpack করে।
3. `"copy report.txt backup/".split()` তিন আইটেমের একটি লিস্ট দেয়। `command, *arguments` প্রথম আইটেমটিকে `command`
   এ রাখে আর বাকি দুটিকে `arguments` লিস্টে।
4. `distances` dict-টি `(from, to)` tuple কে key হিসেবে ব্যবহার করে - লিস্ট দিয়ে এটি করা যেত না।
5. লুপে প্রতিটি tuple সরাসরি `for` এর হেডারেই unpack হয়: তিনটি অবস্থানের জন্য তিনটি নাম।
6. `City` হলো টাইপসহ একটি named tuple। এটি প্রিন্ট হয় `City(name='Dhaka', population_m=10.3)` হিসেবে এবং এর ফিল্ডগুলো
   read-only, তাই assignment করতে গেলে `AttributeError` হয় - আমরা সেটি ধরে প্রিন্ট করি।

## আরেকটি উদাহরণ

প্রথম উদাহরণে tuple ব্যবহার হয়েছে রেকর্ড রিটার্ন করতে ও বহন করতে। এবার দেখা যাক আরও তিনটি কাজ, যেগুলোতে tuple নীরবে
খুব ভালো: **তুলনা** (যার সুবাদে বহুস্তরের sorting বিনা খরচে পাওয়া যায়), **নেস্টেড unpacking**, আর ক্লাসিক
`namedtuple` ও তার "বদলানো কপি" বানানোর মেথড।

```python
from collections import namedtuple

# divmod returns a tuple - unpack it straight away
hours, minutes = divmod(135, 60)
print(f"{hours}h {minutes}m")

# tuples compare position by position: first items, then second items, ...
print((2026, 11, 19) < (2026, 12, 1), max((3, "c"), (3, "z")))
results = [("Mitu", 91), ("Rina", 78), ("Karim", 91), ("Sabbir", 52)]
ranked = sorted(results, key=lambda r: (-r[1], r[0]))
print(ranked)

# nested unpacking: the shape on the left mirrors the shape of the data
trips = [("Dhaka", (23.81, 90.41)), ("Sylhet", (24.89, 91.87))]
for city, (lat, lon) in trips:
    print(f"{city:<7} lat={lat} lon={lon}")

# enumerate hands out (position, item) tuples; _ ignores what you do not need
for position, (name, _) in enumerate(ranked, start=1):
    print(position, name)

# namedtuple, the classic spelling; _replace builds a changed COPY
Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
moved = p._replace(x=10)
print(p, moved, p.x + p.y)
```

এখানে নতুন যা আছে:

* বিল্ট-ইন ফাংশনও tuple রিটার্ন করে: `divmod(135, 60)` দেয় `(2, 15)`, যা সাথে সাথে unpack হয়ে প্রিন্ট হয় `2h 15m`।
* **tuple এর তুলনা হয় আইটেম ধরে ধরে**, অভিধানে শব্দ যেভাবে সাজানো থাকে সেভাবে। বছর দুটি সমান, তাই ফয়সালা হয় মাস
  দিয়ে: `(2026, 11, 19) < (2026, 12, 1)` হলো `True`, আর `max((3, "c"), (3, "z"))` হলো `(3, 'z')`। লাইনটি প্রিন্ট করে
  `True (3, 'z')`।
* **sort key হিসেবে tuple** দিলে একসাথে একাধিক স্তরে সাজানো হয়। `(-r[1], r[0])` এর অর্থ "বেশি নম্বর আগে, তারপর নাম
  A-Z ক্রমে", ফলে 91 পাওয়া দুই শিক্ষার্থী সবসময় একটি নির্দিষ্ট ক্রমে আসে:
  `[('Karim', 91), ('Mitu', 91), ('Rina', 78), ('Sabbir', 52)]`।
* **নেস্টেড unpacking** `for city, (lat, lon) in trips` একই ধাপে ভেতরের tuple-টিও খুলে ফেলে এবং প্রিন্ট করে
  `Dhaka   lat=23.81 lon=90.41` ও `Sylhet  lat=24.89 lon=91.87`। `enumerate` এর লুপটি এর সাথে `_` মিলিয়ে প্রিন্ট করে
  `1 Karim`, `2 Mitu`, `3 Rina`, `4 Sabbir`।
* named tuple-ও immutable। `p._replace(x=10)` `p` কে বদলায় না; এটি নতুন একটি tuple রিটার্ন করে, তাই শেষ লাইনটি হয়
  `Point(x=3, y=4) Point(x=10, y=4) 7`।

## সাধারণ ভুলগুলো

* **হারিয়ে যাওয়া কমা।** `("only")` নিছক একটি স্ট্রিং। লিখুন `("only",)`।
* **নামের সংখ্যায় ভুল।** `a, b = (1, 2, 3)` লিখলে হয় `ValueError: too many values to unpack (expected 2)`।
* **ভাবা যে tuple এর ভেতরের সবকিছুই গভীর পর্যন্ত জমে আছে।** `t = ([1], 2)` তে নতুন আইটেম যোগ করা যায় না, কিন্তু এর
  ভেতরের লিস্টে এখনো append করা যায়। এমন tuple hashable-ও নয়।
* **বাড়তে থাকা কালেকশনের জন্য tuple ব্যবহার।** বারবার `t = t + (x,)` লিখতে হলে বুঝবেন আপনার আসলে লিস্ট দরকার।
* **দুর্বোধ্য অবস্থান।** পাঠকের কাছে `record[3]` এর কোনো অর্থ নেই। নামে unpack করুন অথবা `NamedTuple` ব্যবহার করুন।

```python norun
a, b = (1, 2, 3)   # ValueError: too many values to unpack (expected 2)
```

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **অদলবদল।** `x, y = "left", "right"` দিয়ে শুরু করুন, তৃতীয় কোনো ভেরিয়েবল ছাড়া এক লাইনে মান দুটি অদলবদল করুন এবং
   প্রিন্ট করুন। *প্রত্যাশিত:* `right left`।
2. **প্রথম ও শেষ।** `"a b c d e".split()` কে এমনভাবে unpack করুন যাতে শুধু প্রথম ও শেষ আইটেমটি থাকে, আর মাঝের সবকিছু
   `*_` দিয়ে উপেক্ষা করা হয়। দুটিই প্রিন্ট করুন। *প্রত্যাশিত:* `a e`।
3. **বিল ভাগ করা।** `split_bill(total, people)` লিখুন যা পূর্ণ টাকায় `(share, leftover)` tuple রিটার্ন করে (ইঙ্গিত:
   `divmod`)। `split_bill(1000, 3)` এর ফলাফল দুটি নামে unpack করে প্রিন্ট করুন। *প্রত্যাশিত:* `333 1`।

unpacking যদি `ValueError` দিয়ে ব্যর্থ হয়, যে মানটি unpack করছেন সেটি প্রিন্ট করে তার আইটেম গুনুন - বাঁ দিকের নামের
সংখ্যা হুবহু মিলতে হবে, যদি না কোনো একটি নামে তারকাচিহ্ন থাকে।

## ছোট অ্যাসাইনমেন্ট

পাঁচজন শিক্ষার্থীকে একটি লিস্টের ভেতর `(name, roll, marks)` tuple হিসেবে রাখুন। unpacking সহ লুপ চালিয়ে একটি টেবিল
প্রিন্ট করুন। `sorted(students, key=lambda s: s[2], reverse=True)` ব্যবহার করে নম্বর অনুযায়ী সাজান, তারপর সংজ্ঞাটিকে
`Student` নামের একটি `NamedTuple` এ রূপান্তর করুন এবং key বদলে করুন `lambda s: s.marks`। কোন সংস্করণটি পড়তে সহজ?
সাথে কিছু `(building, floor)` জোড়ার জন্য পরীক্ষার কক্ষ একটি dict-এ রাখুন, যার key হবে tuple।

## সারসংক্ষেপ

* tuple ক্রমানুসারে সাজানো ও immutable; এদের তৈরি করে কমা, তাই `(x,)` হলো এক আইটেমের tuple।
* unpacking অবস্থানগুলোকে নামে বসিয়ে দেয়; `*rest` বাকিগুলোকে একটি লিস্টে জড়ো করে।
* একই ধরনের জিনিসের পরিবর্তনশীল কালেকশনের জন্য লিস্ট, নির্দিষ্ট আকৃতির রেকর্ডের জন্য tuple ব্যবহার করুন।
* immutable মানের tuple hashable, তাই এরা dict এর key ও set এর সদস্য হতে পারে।
* `NamedTuple` tuple এর ফিল্ডগুলোকে সহজপাঠ্য নাম দেয়।
