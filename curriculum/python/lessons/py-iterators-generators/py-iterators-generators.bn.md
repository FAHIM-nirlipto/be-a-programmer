---
title: "Iterator ও Generator"
objectives:
  - "Iterator protocol (__iter__ ও __next__) এবং একটি for লুপ আসলে কী করে তা ব্যাখ্যা করা।"
  - "yield দিয়ে generator ফাংশন এবং generator expression লেখা।"
  - "বড় বা অন্তহীন ডেটা lazy ভাবে, একবারে একটি আইটেম করে প্রসেস করা।"
  - "একটি iterator যে কেবল একবারই consume করা যায় তা চেনা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "next() প্রথম মানটি নেয়। তারপর list() কেবল যা বাকি আছে তা জড়ো করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Generator expression একটি iterator। প্রথম sum সেটি খরচ করে ফেলেছে, তাই দ্বিতীয় sum কিছুই পায় না।"
  - question: Generator ফাংশনের ভেতরের কোড কখন চলতে শুরু করে?
    options:
      - "ফাংশন কল করার সাথে সাথেই"
      - "প্রথম next() কলে (যেমন for লুপ যখন প্রথম আইটেম চায়)"
      - "module import হওয়ার সময়"
      - "কেবল ফাংশন রিটার্ন করার পরে"
    explanation: "Generator ফাংশন কল করলে কেবল generator অবজেক্টটি তৈরি হয়। body প্রতিটি yield পর্যন্ত lazy ভাবে চলে।"
  - question: "10 GB ফাইলের জন্য `sum([x for x in big_file])` এর চেয়ে `sum(x for x in big_file)` ভালো কেন?"
    options:
      - "এটি ভিন্ন অ্যালগরিদম, উত্তরও ভিন্ন"
      - "Generator একবারে একটি মান বানায় তাই মেমরি কম লাগে; লিস্ট আগে সব মান বানিয়ে ফেলে"
      - "লিস্ট ফাইলের সংখ্যা রাখতে পারে না"
      - "কোনো পার্থক্য নেই"
    explanation: "Generator হলো lazy। list comprehension sum শুরু হওয়ার আগেই সবকিছু মেমরিতে তৈরি করে।"
  - question: Iterator-এ আর কোনো আইটেম না থাকলে next() কোন exception তোলে?
    options: ["IndexError", "StopIteration", "EOFError", "ValueError"]
    explanation: "for লুপ আপনার হয়ে StopIteration ধরে; এভাবেই সে বোঝে কখন থামতে হবে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Generator তৈরি করলে কিছুই চলে না। প্রথম next() প্রথম yield পর্যন্ত চলে, তাই B এখনো প্রিন্ট হয় না।"
  - question: একটি generator-এর ফলাফলের উপর দুবার লুপ চালাতে হবে। অল্প ডেটার জন্য সবচেয়ে ভালো উপায় কী?
    options:
      - "একই generator-এর উপর দুবার লুপ চালানো"
      - "list(generator) একবার রেখে দিয়ে লিস্টের উপর দুবার লুপ চালানো"
      - "আগে generator-এর উপর len() কল করা"
      - "StopIteration ধরে চালিয়ে যাওয়া"
    explanation: "Generator একবার ব্যবহারযোগ্য। লিস্ট মানগুলো ধরে রাখে; বিশাল ডেটার ক্ষেত্রে বরং generator-টি আবার তৈরি করুন।"
exercise:
  prompt: >
    একটি generator `read_numbers(lines)` লিখুন যা প্রতিটি বৈধ পূর্ণসংখ্যার লাইনের জন্য একটি `int` yield করে এবং খালি লাইন ও
    সংখ্যা নয় এমন লাইন নীরবে বাদ দেয়। প্রোগ্রাম প্রিন্ট করবে `[4, -2, 10]` এবং `12`।
  hint: "লাইনগুলোর উপর লুপ চালান, প্রতিটি strip করুন, try/except ValueError-এর ভেতরে int() চেষ্টা করুন এবং ফলাফল yield করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

এ পর্যন্ত আপনার লেখা প্রতিটি `for` লুপ পর্দার আড়ালে একটি **iterator** ব্যবহার করেছে। সেই যন্ত্রটি বুঝলে আপনি নিজের
লুপযোগ্য অবজেক্ট বানাতে পারবেন, আর আরও গুরুত্বপূর্ণ - **generator** লিখতে পারবেন: এমন ফাংশন যা বিশাল লিস্ট না বানিয়ে
মানগুলো একটি একটি করে তৈরি করে।

বাস্তব চাকরিতে এটি গুরুত্বপূর্ণ। লগ ফাইল কয়েক গিগাবাইট হতে পারে, ডেটাবেস cursor লক্ষ লক্ষ সারি দিতে পারে, আর একটি API
অনন্তকাল paginate হতে পারে। Generator প্রায় স্থির মেমরিতে এমন ডেটা প্রসেস করে। Python-এর pipeline-ও এভাবেই গড়া হয়:
পড়া -> পরিষ্কার করা -> filter -> যোগফল, প্রতিটি ধাপ lazy ভাবে পরেরটিকে খাওয়ায়।

## সহজ ব্যাখ্যা

* **Iterable** হলো যেকোনো কিছু যার উপর লুপ চালানো যায়: লিস্ট, স্ট্রিং, dict, ফাইল, `range`। এর `__iter__` আছে।
* **Iterator** হলো সেই অবজেক্ট যা আসলে আইটেম হাতে দেয়, প্রতি `next()` কলে একটি করে। সে মনে রাখে কোথায় আছে। আর কিছু বাকি না
  থাকলে সে `StopIteration` তোলে।
* `iter(iterable)` একটি নতুন iterator দেয়। `for` লুপ একবার `iter()` কল করে, তারপর `StopIteration` না আসা পর্যন্ত বারবার
  `next()`।
* **Generator ফাংশন** হলো `yield`-ওয়ালা একটি সাধারণ `def`। একে কল করলে body চলে না - একটি **generator** (এক ধরনের iterator)
  রিটার্ন হয়। প্রতিটি `next()` পরের `yield` পর্যন্ত body চালায়, সেই মানটি হাতে দেয় এবং সব local ভেরিয়েবল রেখে
  **থেমে থাকে**।
* **Generator expression** হলো list comprehension-এর lazy আত্মীয়: `(x * x for x in nums)`।

বড় নিয়ম: **iterator একবার ব্যবহারযোগ্য।** একবার consume হয়ে গেলে খালিই থাকে। লিস্টের উপর বহুবার লুপ চালানো যায়।

## বাস্তব জীবনের উপমা

লিস্ট হলো একটি ছাপানো বই: সব পাতা একসাথেই আছে, যতবার খুশি পড়া যায়। Generator হলো একজন গল্পকথক যিনি আপনি "তারপর?"
জিজ্ঞেস করলে তবেই পরের বাক্যটি বানান। পুরো গল্পের জন্য তাঁর কখনো কাগজ লাগে না, আর গল্পটি অন্তহীনও হতে পারে। কিন্তু
তিনি "শেষ" বলার পর আবার জিজ্ঞেস করলে কিছুই পাবেন না - নতুন গল্প বলার আসর শুরু করতে হবে (generator ফাংশন আবার কল করুন)।

## ছবিতে ব্যাখ্যা

```text
 for x in numbers:            Python আসলে যা করে
     print(x)                 -------------------------
                              it = iter(numbers)
                              while True:
                                  try:
                                      x = next(it)
                                  except StopIteration:
                                      break
                                  print(x)

 generator-এর জীবনচক্র:  তৈরি --next()--> yield পর্যন্ত চলে --থামে--> next() --> ... --> return --> StopIteration
```

## কোড উদাহরণ

```python
# 1. The iterator protocol by hand
nums = [10, 20, 30]
it = iter(nums)
print(next(it), next(it), next(it))
try:
    next(it)
except StopIteration:
    print("no more items")


# 2. A class-based iterator
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1

print(list(Countdown(3)))


# 3. The same thing as a generator - much shorter
def countdown(start):
    while start > 0:
        yield start
        start -= 1

print(list(countdown(3)))


# 4. A lazy pipeline
log_lines = [
    "INFO user login",
    "ERROR disk full",
    "INFO page view",
    "ERROR timeout",
]

def errors(lines):
    for line in lines:
        if line.startswith("ERROR"):
            yield line.removeprefix("ERROR ").strip()

upper = (msg.upper() for msg in errors(log_lines))
for msg in upper:
    print(msg)


# 5. Endless generator + itertools
import itertools

def ids(prefix):
    n = 1
    while True:
        yield f"{prefix}-{n:03d}"
        n += 1

print(list(itertools.islice(ids("ORD"), 3)))
```

## ধাপে ধাপে বিশ্লেষণ

1. `iter(nums)` একটি list iterator রিটার্ন করে। প্রতিটি `next(it)` পরের element দেয়; চতুর্থ কলে `StopIteration` ওঠে।
2. `Countdown` হাতে করে protocol-টি পূরণ করে: `__iter__` iterator রিটার্ন করে (নিজেকেই) আর `__next__` মান তৈরি করে অথবা
   `StopIteration` তোলে। এটি কাজ করে, কিন্তু আনুষ্ঠানিকতা অনেক।
3. `countdown` `yield` দিয়ে একই কাজ করে। Python আপনার হয়ে `__iter__`/`__next__` লিখে দেয় এবং কলগুলোর মাঝে `start` মনে
   রাখে। ফাংশনের body শেষ হলে generator আপনাআপনি `StopIteration` তোলে।
4. `errors(log_lines)` একটি generator যা লাইন filter করে। `(msg.upper() for msg in ...)` সেটিকে একটি generator expression-এ
   মোড়ে। `for` লুপ মান না চাওয়া পর্যন্ত **কিছুই চলে না**; তারপর প্রতিটি লাইন দুই ধাপের মধ্য দিয়ে একটি একটি করে বয়ে যায়।
   10 GB লগের ক্ষেত্রে লিস্টের বদলে খোলা ফাইল অবজেক্ট দিলেও মেমরি ব্যবহার বাড়ত না।
5. `ids("ORD")` কখনো শেষ হয় না - সমস্যা নেই, কারণ `itertools.islice` কেবল প্রথম তিনটি মান নেয়। `list(ids("ORD"))` কল করলে
   অনন্তকাল চলত।
6. `yield from other_generator()` (এখানে দেখানো হয়নি) আরেকটি generator-কে কাজ হস্তান্তর করে; নেস্টেড কাঠামো সমতল করতে এটি
   কাজে লাগে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে লাইন filter করা হয়েছে। Paginate করা API থেকে আসা ডেটার গড়ন আলাদা: তা আসে **পাতা ধরে ধরে**, আর আপনি
চান সেটিকে একটিমাত্র stream হিসেবে দেখতে, দরকারের বেশি পাতা না এনে। সার্ভারের জায়গায় এখানে একটি নকল `fetch`।

```python
from itertools import islice

PAGES = {1: ["a1", "a2", "a3"], 2: ["b1", "b2", "b3"], 3: ["c1"]}


def fetch(page):
    print(f"  fetching page {page}")
    return PAGES.get(page, [])


def all_items():
    page = 1
    while items := fetch(page):
        yield from items
        page += 1


print("first four:")
for item in islice(all_items(), 4):
    print(item)

print("search:")
print(next(x for x in all_items() if x.startswith("b")))

print("count:", sum(1 for _ in all_items()))
```

এখানে নতুন যা আছে:

* **`yield from items`** একটি পাতার প্রতিটি element একটি একটি করে হাতে দেয়, তাই কলার কখনো পাতার সীমানা দেখে না।
* **পাতা কেবল দরকার হলেই আনা হয়।** পাতা 1-এর মেসেজ `a1`-এর আগে আসে, আর পাতা 2 চাওয়া হয় কেবল চতুর্থ আইটেমটি দরকার হলে।
  `islice` লুপ কখনো পাতা 3 আনে না; সে প্রিন্ট করে `a1`, `a2`, `a3`, `b1`।
* **`next(...)` প্রথম মিলেই থামে।** খোঁজাটি পাতা 1 ও 2 আনে এবং প্রিন্ট করে `b1`।
* **`all_items()`-এর প্রতিটি কল আবার পাতা 1 থেকে শুরু করে।** গণনা সব পাতা পার হয়, লুপ শেষ করে দেওয়া খালি পাতা 4 সহ, এবং
  প্রিন্ট করে `count: 7`।
* `while items := fetch(page):` এক ধাপেই assign ও যাচাই করে (walrus operator, Python 3.8+)।

## সাধারণ ভুলগুলো

* **শেষ হয়ে যাওয়া iterator-এর উপর লুপ।** `total = sum(gen)` হিসাব করলেন, পরে `count = len(list(gen))` -> `0`। ডেটা দুবার
  লাগলে generator ফাংশন আবার কল করুন অথবা লিস্ট রেখে দিন।
* **Generator-এর উপর `len()` কল।** `TypeError: object of type 'generator' has no len()`। Generator আগে থেকে নিজের দৈর্ঘ্য
  জানে না।
* **ফাংশন কল করলেই body চলবে ভাবা।** Generator-এর ভেতরের যাচাই (`raise ValueError`) কেবল প্রথম `next()`-এ ঘটে, যা কল করার
  জায়গা থেকে অনেক দূরে হয়ে আপনাকে অবাক করতে পারে।
* **ফলাফল আশা করে `return value` আর `yield` মেশানো।** Generator-এ `return x` কেবল iteration থামায় (মানটি `StopIteration`-এর
  সাথে লাগানো থাকে); `for` লুপ তা কখনো দেখে না।
* **"নিরাপদ থাকতে" লিস্টে রূপান্তর।** `list(huge_generator)` মেমরির সুবিধাটাই ফেলে দেয়। সত্যিই random access বা একাধিকবার
  পড়া লাগলে তবেই লিস্ট বানান।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **প্রথম generator।** `evens(limit)` লিখুন যা `limit`-এর নিচে 0, 2, 4, ... yield করে, এবং `list(evens(9))` প্রিন্ট করুন।
   *প্রত্যাশিত:* `[0, 2, 4, 6, 8]`।
2. **হাতে করে।** `"ab"`-এর উপর `iter()` কল করে তারপর তিনবার `next()`, শেষ এররটি ধরে তার ক্লাসের নাম প্রিন্ট করুন।
   *প্রত্যাশিত:* `a`, `b`, `StopIteration`।
3. **Pipeline।** বর্গসংখ্যা 1, 4, 9, ... এর একটি অন্তহীন generator লিখুন এবং 50-এর চেয়ে বড় প্রথমটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `64`।

কখন কী চলছে নিশ্চিত না হলে generator-এর body-তে একটি `print` দিন - থেমে থাকাগুলো চোখে পড়বে।

## ছোট অ্যাসাইনমেন্ট

একটি generator `chunks(items, size)` লিখুন যা সর্বোচ্চ `size` আইটেমের লিস্ট yield করে (`chunks([1,2,3,4,5], 2)` ->
`[1, 2]`, `[3, 4]`, `[5]`)। তারপর `running_total(numbers)` লিখুন যা প্রতিটি সংখ্যার পর ক্রমযোজিত যোগফল yield করে। দুটিকে
জুড়ুন: `running_total(range(1, 11))`-কে `chunks(..., 3)`-এ দিন এবং প্রতিটি chunk প্রিন্ট করুন। সবশেষে pipeline-টি একবার
বানিয়ে তার উপর দুবার লুপ চালান, আর এক বাক্যে লিখুন দ্বিতীয় লুপ কেন কিছুই প্রিন্ট করে না।

## সারসংক্ষেপ

* Iterable `iter()` দিয়ে iterator দেয়; iterator `next()` দিয়ে আইটেম দেয় এবং `StopIteration` দিয়ে শেষ জানায়। `for` লুপ এটি
  আপনার হয়ে করে।
* `yield` একটি ফাংশনকে generator বানায়: lazy, মানগুলোর মাঝে থেমে থাকে, local state ধরে রাখে।
* Generator expression `( ... for ... )` হলো lazy list comprehension - `sum`, `any`, `max` আর pipeline-এর জন্য আদর্শ।
* Iterator **একবার ব্যবহারযোগ্য**; কয়েকবার পড়া লাগলে আবার তৈরি করুন অথবা লিস্ট রেখে দিন।
* এরপর: **decorator**, ফাংশন যে সাধারণ অবজেক্ট - তার উপর গড়া আরেকটি বৈশিষ্ট্য।
