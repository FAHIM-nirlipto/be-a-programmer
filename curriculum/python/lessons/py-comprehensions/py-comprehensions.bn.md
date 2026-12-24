---
title: "Comprehension - এক লাইনে লিস্ট, dict, set ও generator"
objectives:
  - "\"লুপে নতুন লিস্ট বানানো\" ধরনের কোডকে list comprehension হিসেবে নতুন করে লেখা।"
  - "if অংশ দিয়ে filter করা এবং conditional expression দিয়ে রূপান্তর করা।"
  - "dict ও set comprehension এবং generator expression লেখা।"
  - "কখন comprehension পাঠযোগ্যতা নষ্ট করে আর লুপই ভালো তা চেনা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "if অংশটি 0, 2 ও 4 রাখে; রাখা প্রতিটি মান বর্গ করা হয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "for এর আগে থাকা if/else একটি conditional expression যা প্রতিটি আইটেম রূপান্তর করে; কিছুই বাদ পড়ে না।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Dict comprehension key-value জোড়া বানায়; if অংশটি \"hi\" কে বাদ দেয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "একাধিক for যে ক্রমে লেখা হয় সেই ক্রমেই নেস্ট হয় - প্রথম for টি বাইরের লুপ।"
  - question: "`sum(x * x for x in range(1_000_000))` খুব কম মেমরি ব্যবহার করে কেন?"
    options:
      - "পাইথন ফলাফল cache করে রাখে"
      - "এটি একটি generator expression - মানগুলো একটি একটি করে তৈরি হয় এবং কখনো লিস্টে জমা হয় না"
      - "range একটি লিস্ট"
      - "sum C-তে লেখা"
    explanation: "তৃতীয় বন্ধনী ছাড়া এক্সপ্রেশনটি একটি lazy generator। sum মানগুলো একে একে খরচ করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "sum generator-টি পুরোপুরি খরচ করে ফেলে, তাই list এর জন্য কিছুই বাকি থাকে না।"
  - question: একটি লিস্টের প্রতিটি নাম প্রিন্ট করার সবচেয়ে ভালো উপায় কোনটি?
    options:
      - "[print(n) for n in names]"
      - "for n in names: print(n)"
      - "(print(n) for n in names)"
      - "{print(n) for n in names}"
    explanation: "প্রিন্ট করা একটি side effect, তাই সাধারণ লুপ ব্যবহার করুন। তৃতীয় ও দ্বিতীয় বন্ধনীর রূপগুলো None দিয়ে একটি অকেজো collection বানায়, আর generator রূপটি কখনো consume না হওয়ায় কিছুই প্রিন্ট করে না।"
exercise:
  prompt: >
    একটিমাত্র list comprehension দিয়ে 15% VAT-সহ দামের লিস্ট বানান, 2 দশমিকে round করা, তবে কেবল সেই আইটেমগুলোর যাদের দাম
    100-এর বেশি। প্রিন্ট করুন: `[138.0, 575.0, 1380.0]`।
  hint: "গঠন: [round(expression, 2) for p in prices if condition]"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি প্রোগ্রামে একটি প্যাটার্ন দেখা যায়: "একটি খালি লিস্ট নিয়ে শুরু করো, কিছু ডেটার উপর লুপ চালাও, হয়তো
কিছু আইটেম বাদ দাও, বাকিগুলো রূপান্তর করো, append করো"। পাইথনে এর জন্য আলাদা syntax আছে - **comprehension** - যা
চার লাইনকে একটি পরিষ্কার এক্সপ্রেশনে পরিণত করে। Comprehension idiomatic পাইথনের এতটাই কেন্দ্রে যে reviewer আপনাকে
এটি ব্যবহার করতে বলবেন, আর অন্যের কোডে আপনি এটি সারাক্ষণই পড়বেন। এর সীমা জানাও সমান জরুরি: তিন স্তরের চতুর এমন
comprehension যা কেউ পড়তে পারে না, তা সাধারণ লুপের চেয়ে খারাপ।

## সহজ ব্যাখ্যা

লুপের সংস্করণ:

```python norun
squares = []
for n in numbers:
    if n > 0:
        squares.append(n * n)
```

Comprehension সংস্করণ, প্রায় ইংরেজির মতো পড়া যায় - "n গুণ n, numbers-এর প্রতিটি n-এর জন্য, যদি n ধনাত্মক হয়":

```python norun
squares = [n * n for n in numbers if n > 0]
```

সাধারণ গঠন: `[expression for item in iterable if condition]`। `if` অংশটি ঐচ্ছিক এবং এটি **filter** করে।

শর্ত অনুযায়ী প্রতিটি আইটেম ভিন্নভাবে **রূপান্তর** করতে হলে conditional expression বসান *expression* অংশে:
`["pass" if m >= 40 else "fail" for m in marks]`। মনে রাখার সহজ নিয়ম: **`for` এর পরের `if` ছাঁকে, `for` এর আগের
`if/else` বেছে নেয়।**

অন্যান্য ধরন:

* **Dict comprehension**: `{key_expr: value_expr for item in iterable}`।
* **Set comprehension**: `{expr for item in iterable}` - কেবল অনন্য ফলাফল।
* **Generator expression**: `(expr for item in iterable)` - lazy, একবারে একটি মান বানায় এবং কিছুই জমা রাখে না। এটি
  কোনো ফাংশনের একমাত্র আর্গুমেন্ট হলে বাড়তি বন্ধনী বাদ দেওয়া যায়: `sum(x * x for x in data)`।

একাধিক `for` বাম থেকে ডানে নেস্ট হয়: `[(r, c) for r in rows for c in cols]` হলো লুপের ভেতরে লুপ।

## বাস্তব জীবনের উপমা

Comprehension হলো সহকারীকে দেওয়া একটি সুনির্দিষ্ট নির্দেশ: "100 টাকার বেশি দামের সব জিনিসের দামের ট্যাগ VAT যোগ করে
নিয়ে এসো।" লুপের সংস্করণ হলো প্রতিটি পদক্ষেপ বলে দেওয়া: "একটি খালি ট্রে নাও। প্রথম জিনিসটি তোলো। দাম কি 100-এর বেশি?
হ্যাঁ? VAT হিসাব করো, ট্যাগ লেখো, ট্রেতে রাখো। এবার দ্বিতীয় জিনিসটি তোলো..." দুটোতেই একই ট্রে তৈরি হয়; তবে একটি
বলা ও যাচাই করা সহজ।

## ছবিতে ব্যাখ্যা

```text
  result = [  n * n      for n in numbers     if n > 0  ]
              |              |                  |
              |              |                  +-- 3. filter পাস করা আইটেমই রাখা
              |              +--------------------- 1. প্রতিটি আইটেম নেওয়া
              +------------------------------------ 2. নতুন মান বানানো (রাখা আইটেমের জন্য)

  [ ... ]  -> list        { k: v ... } -> dict
  { ... }  -> set         ( ... )      -> lazy generator
```

## কোড উদাহরণ

```python
marks = {"Rina": 78, "Karim": 35, "Mitu": 91, "Sabbir": 52}

passed = [name for name, mark in marks.items() if mark >= 40]
print(passed)

labels = [f"{name}: {'pass' if mark >= 40 else 'fail'}" for name, mark in marks.items()]
print(labels)

curved = {name: min(mark + 5, 100) for name, mark in marks.items()}
print(curved)

emails = ["Rina@x.com", "rina@x.com", "karim@y.com"]
unique_domains = {e.split("@")[1] for e in emails}
unique_emails = {e.lower() for e in emails}
print(sorted(unique_domains), len(unique_emails))

total = sum(mark for mark in marks.values())
best = max(marks, key=marks.get)
print(total, best)
print(any(mark < 40 for mark in marks.values()), all(m > 30 for m in marks.values()))

matrix = [[1, 2, 3], [4, 5, 6]]
flat = [value for row in matrix for value in row]
transposed = [[row[i] for row in matrix] for i in range(3)]
print(flat, transposed)

words = "the quick brown fox".split()
lengths = dict(zip(words, (len(w) for w in words)))
print(lengths)
```

## ধাপে ধাপে বিশ্লেষণ

1. `passed` `(name, mark)` জোড়ার উপর লুপ চালায় এবং `mark >= 40` এমন নামগুলো রাখে: `['Rina', 'Mitu', 'Sabbir']`।
2. `labels` প্রত্যেক ছাত্রকে রাখে এবং f-string-এর ভেতরের conditional expression দিয়ে শব্দটি বেছে নেয়।
3. `curved` একটি dict comprehension যা 5 নম্বর যোগ করে, `min` দিয়ে সর্বোচ্চ 100-এ আটকে।
4. Set comprehension গুলো duplicate সরায়: দুটি domain, এবং lower-case করার পর দুটি অনন্য ইমেইল।
5. `sum(... for ...)` একটি generator expression ব্যবহার করে - মাঝখানে কোনো লিস্ট তৈরি হয় না।
   `max(marks, key=marks.get)` সবচেয়ে বড় মানের key খুঁজে দেয় (`Mitu`)।
6. `any` প্রথম `True` পেলেই থামে, `all` থামে প্রথম `False`-এ - দুটোই generator নেয়, তাই এগুলো দক্ষ।
7. `flat` পড়া যায় "প্রতিটি row-এর জন্য, সেই row-এর প্রতিটি value-এর জন্য" - নেস্টেড লুপের ক্রমেই। `transposed` হলো
   comprehension-এর ভেতরে comprehension, যা row-কে column বানায়: `[[1, 4], [2, 5], [3, 6]]`।
8. আগে থেকে দুটি সমান্তরাল sequence থাকলে `dict(zip(keys, values))` একটি সুবিধাজনক বিকল্প।

## আরেকটি উদাহরণ

প্রথম উদাহরণে সরল মান নিয়ে কাজ হয়েছে। এবার একজন শিক্ষকের কাছে **নেস্টেড** ডেটা আছে: প্রত্যেক ছাত্রের একগুচ্ছ নম্বর,
কিছু নম্বর অনুপস্থিত (`None`), আর আমাদের দরকার গড়, ক্রমতালিকা এবং সব বিষয়ের তালিকা।

```python
students = [
    {"name": "Rina", "marks": {"math": 82, "english": 74}},
    {"name": "Karim", "marks": {"math": 35, "english": None}},
    {"name": "Mitu", "marks": {"math": 91, "english": 88, "ict": 95}},
]

# drop missing marks inside every student
clean = {s["name"]: [m for m in s["marks"].values() if m is not None] for s in students}
print(clean)

averages = {name: round(sum(ms) / len(ms), 1) for name, ms in clean.items() if ms}
ranking = sorted(averages, key=averages.get, reverse=True)
print([f"{pos}. {name} {averages[name]}" for pos, name in enumerate(ranking, start=1)])

subjects = sorted({subject for s in students for subject in s["marks"]})
print(subjects)

first_fail = next((n for n, ms in clean.items() if any(m < 40 for m in ms)), "nobody")
print(first_fail)
```

এখানে নতুন যা আছে:

* **Dict comprehension-এর ভেতরে comprehension** প্রতিটি ছাত্রের নম্বর পরিষ্কার করে। `is not None` আসল `0` নম্বরটিও
  রাখে, যা `if m` লিখলে ভুল করে বাদ পড়ত। প্রথম লাইন `{'Rina': [82, 74], 'Karim': [35], 'Mitu': [91, 88, 95]}`।
* **`if ms` filter শূন্য দিয়ে ভাগ থেকে বাঁচায়**, যখন কোনো ছাত্রের একটিও নম্বর নেই।
* **Comprehension-এর ভেতরে `enumerate`** অবস্থান যোগ করে: `['1. Mitu 91.3', '2. Rina 78.0', '3. Karim 35.0']`।
* **দুটি `for` সহ set comprehension** প্রতিটি বিষয় একবার করে সংগ্রহ করে: `['english', 'ict', 'math']`।
* **`next(generator, default)`** প্রথম মিলটি রিটার্ন করে খোঁজা থামায়, আর মিল না থাকলে default দেয়। শেষ লাইন `Karim`।

## সাধারণ ভুলগুলো

* **Side effect-এর জন্য comprehension ব্যবহার।** `[print(x) for x in items]` `None`-এর একটি অকেজো লিস্ট বানায়।
  collection বানাচ্ছেন না এমন ক্ষেত্রে সাধারণ `for` লুপ লিখুন।
* **Filter-এর জায়গায় `else` বসানো।** `[x for x in xs if x > 0 else 0]` একটি `SyntaxError`। শর্তটি সামনে আনুন:
  `[x if x > 0 else 0 for x in xs]`।
* **এক লাইনে অনেক কিছু।** দুইটির বেশি `for` বা লম্বা শর্ত? একটি লুপ বা helper ফাংশন লিখুন।
* **`(x for x in data)` কে tuple ভাবা।** এটি একটি generator, আর একবারই consume করা যায়।
* **ভুলে যাওয়া যে list comprehension পুরো লিস্টটি মেমরিতে বানায়।** বিশাল ইনপুট সরাসরি `sum`, `max`, `any` বা
  `"".join`-এ দিতে হলে generator expression ব্যবহার করুন।

```python norun
gen = (n for n in range(3))
print(list(gen))   # [0, 1, 2]
print(list(gen))   # [] - the generator is already exhausted
```

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Filter।** `[3, 10, 7, 22, 5]` থেকে জোড় সংখ্যাগুলোর লিস্ট বানান, প্রতিটিকে `//` দিয়ে 2 ভাগ করে। *প্রত্যাশিত:*
   `[5, 11]`।
2. **বেছে নেওয়া।** একটি comprehension দিয়ে `[-2, 0, 5]` কে `neg`, `zero` বা `pos` লেবেলে বদলান। *প্রত্যাশিত:*
   `['neg', 'zero', 'pos']`।
3. **উল্টানো।** `{"a": 1, "b": 2, "c": 1}` থেকে প্রতিটি মান থেকে তার key-গুলোর sorted লিস্টে যাওয়ার একটি dict বানান,
   মানগুলোর set-এর উপর dict comprehension ব্যবহার করে। *প্রত্যাশিত:* `{1: ['a', 'c'], 2: ['b']}`।

একটি comprehension জোরে পড়তে এক দমের বেশি লাগলে আগে লুপ লিখুন, পরে রূপান্তর করুন।

## ছোট অ্যাসাইনমেন্ট

`name`, `price` ও `category` সহ পণ্যের dict-এর একটি লিস্ট দেওয়া আছে। Comprehension লিখে: (1) 500-এর কম দামের পণ্যের
নামের লিস্ট দিন, (2) 10% ছাড়সহ নাম থেকে দামের একটি dict বানান, (3) category-গুলোর set বানান, (4) generator
expression দিয়ে মোট stock value হিসাব করুন, (5) `any` দিয়ে যাচাই করুন কোনো কিছুর দাম 10,000-এর বেশি কি না। তারপর এমন
একটি comprehension লিখুন যেটি আপনার মতে *বেশি* চতুর, এবং সেটিকে লুপ হিসেবে আবার লিখে comment-এ বুঝিয়ে দিন লুপটি কেন
বেশি পরিষ্কার।

## সারসংক্ষেপ

* `[expr for x in iterable if cond]` খালি-লিস্ট-আর-append লুপের জায়গা নেয়।
* `for` এর পরের `if` ছাঁকে; `for` এর আগের `a if cond else b` রূপান্তর করে।
* `{k: v for ...}` dict বানায়, `{x for ...}` set, `(x for ...)` lazy generator।
* মেমরি বাঁচাতে generator সরাসরি `sum`, `max`, `any`, `all`, `join`-এ দিন।
* পাঠযোগ্যতা বেছে নিন: side effect বা জটিল লজিকের জন্য লুপ।
