---
title: "ডিকশনারি প্যাটার্ন - গণনা, গ্রুপিং ও সর্টিং"
objectives:
  - "dict.get, collections.Counter ও most_common() দিয়ে জিনিস গণনা করা।"
  - "setdefault ও collections.defaultdict দিয়ে কোনো key অনুযায়ী রেকর্ড গ্রুপ করা।"
  - "sorted(..., key=...) দিয়ে ডিকশনারির এন্ট্রিগুলো মান অনুযায়ী সর্ট করা।"
  - "দ্রুত lookup-এর জন্য ডেটা উল্টানো (invert) ও ইনডেক্স করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "কোনো অক্ষর প্রথমবার দেখা গেলে get(ch, 0) রিটার্ন করে 0, তাই KeyError ছাড়াই প্রতিটি অক্ষর গোনা যায়। Key গুলো প্রথম দেখার ক্রমে থাকে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "most_common(n) সবচেয়ে বেশিবার আসা n টি আইটেম (item, count) জোড়া হিসেবে দেয়, বেশিটি আগে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "defaultdict(list) না-থাকা key প্রথমবার ব্যবহার হলেই একটি খালি লিস্ট বানায়, তাই append সবসময় কাজ করে।"
  - question: কোন এক্সপ্রেশনটি dict-এর key গুলো মান অনুযায়ী বড় থেকে ছোট ক্রমে দেয়?
    options:
      - "sorted(d)"
      - "sorted(d, key=d.get, reverse=True)"
      - "d.sort(reverse=True)"
      - "sorted(d.values(), reverse=True)"
    explanation: "dict-এর উপর iterate করলে key পাওয়া যায়; key=d.get দিলে sorted সেগুলোকে মান দিয়ে তুলনা করে। dict-এর কোনো sort() মেথড নেই, আর মানগুলো সর্ট করলে key হারিয়ে যায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Counter.update আগের গণনার সাথে যোগ করে, আর না-থাকা key KeyError না দিয়ে 0 হিসেবে পড়া যায়।"
  - question: "`groups = defaultdict(list)` এর পর `if len(groups[\"x\"]) == 0: pass` চালানো হলো। groups-এ কী আছে?"
    options:
      - "কিছুই না - পড়লে কখনো ডিকশনারি বদলায় না"
      - "খালি লিস্টসহ \"x\" key-টি, কারণ না-থাকা key ইনডেক্স করলে সেটি তৈরি হয়"
      - "একটি KeyError উঠেছে"
      - "None মানসহ \"x\" key-টি"
    explanation: "defaultdict ইনডেক্স করলে factory কল হয় এবং ফলাফলটি জমা থাকে। শুধু দেখতে চাইলে `\"x\" in groups` বা groups.get(\"x\") ব্যবহার করুন।"
exercise:
  prompt: >
    কোন শহর থেকে কয়টি অর্ডার এসেছে তা গুনে dict-টি প্রিন্ট করুন:
    `{'Dhaka': 3, 'Sylhet': 1, 'Khulna': 2}`। স্টার্টার কোড KeyError দিয়ে ক্র্যাশ করে - ঠিক করুন।
  hint: "কোনো শহর প্রথমবার আসার সময় সেটি dict-এ থাকে না। counts.get(city, 0) একটি নিরাপদ শুরুর মান দেয়।"
---

## কেন এটা গুরুত্বপূর্ণ

দৈনন্দিন প্রোগ্রামিংয়ের একটা বড় অংশই হলো "এই ডেটার সারাংশ দাও": কোন শহরে কত অর্ডার, কোন পণ্য সবচেয়ে বেশি বিক্রি
হয়, বিভাগ অনুযায়ী সব কর্মী, একটি লগ ফাইলের শীর্ষ 5টি এরর মেসেজ। এই সব প্রশ্ন শেষ পর্যন্ত ডিকশনারির দুটি প্যাটার্নে
এসে দাঁড়ায় - **গণনা** ও **গ্রুপিং** - আর তার সাথে ফলাফল সর্ট করা। এগুলো জানা থাকলে দশ লাইন পাইথনেই এমন প্রশ্নের
উত্তর দেওয়া যায়, যার জন্য নইলে একটি spreadsheet আর একটা গোটা বিকেল লাগত। ইন্টারভিউয়ের শুরুর প্রশ্ন হিসেবেও এগুলো
খুব প্রচলিত ("একটি বাক্যের শব্দ গুনুন", "anagram গুলো গ্রুপ করুন")।

## সহজ ব্যাখ্যা

**গণনা।** একটি খালি dict দিয়ে শুরু করুন। প্রতিটি আইটেমের জন্য তার গণনা এক বাড়ান। একমাত্র সমস্যা হলো আইটেমটি যখন
প্রথমবার আসে - তখনো কোনো গণনা নেই। তিনটি সমাধান, হাতে-লেখা থেকে সবচেয়ে idiomatic পর্যন্ত:

1. `counts[item] = counts.get(item, 0) + 1` - না-দেখা আইটেমের জন্য `get` রিটার্ন করে `0`।
2. `collections.defaultdict(int)` - এমন dict যা না-থাকা key-এর জন্য নিজে থেকেই `int()` অর্থাৎ `0` বানায়, ফলে
   `counts[item] += 1` সরাসরি কাজ করে।
3. `collections.Counter(items)` - গণনার জন্যই বানানো একটি dict subclass। এটি এক কলেই একটি iterable গুনে ফেলে, না-থাকা
   key-এর জন্য `0` দেয়, আর এতে `most_common(n)` আছে।

**গ্রুপিং।** প্রতি key-তে একটি সংখ্যার বদলে একটি **লিস্ট** রাখুন:

1. `groups.setdefault(key, []).append(item)` - `setdefault` আগে থেকে থাকা লিস্টটি রিটার্ন করে, অথবা প্রথমবার ডিফল্ট
   `[]` বসিয়ে সেটিই রিটার্ন করে।
2. `defaultdict(list)` - `groups[key].append(item)` লিখলেই লিস্টটি আপনাআপনি তৈরি হয়।

**মান অনুযায়ী সর্টিং।** dict সর্ট করা থাকে না, তবে তার এন্ট্রিগুলো আপনি সর্ট করতে পারেন:
`sorted(counts.items(), key=lambda pair: pair[1], reverse=True)` দেয় `(key, value)` জোড়া, সবচেয়ে বড় মানটি আগে।
`sorted(counts, key=counts.get)` দেয় শুধু key গুলো, মান অনুযায়ী সাজানো।

**ইনডেক্সিং।** যদি কোনো একটি ফিল্ড দিয়ে বহুবার রেকর্ড খুঁজতে হয়, তাহলে একবার একটি dict বানিয়ে নিন:
`by_email = {user["email"]: user for user in users}`। এরপর প্রতিটি lookup লুপ ছাড়াই তাৎক্ষণিক।

## বাস্তব জীবনের উপমা

গণনা হলো নির্বাচনের বুথের ট্যালি শিট: কোনো প্রার্থী প্রথম ভোট পেলে তার জন্য একটি সারি খোলা হয়, তারপর প্রতিটি নতুন
ভোটে একটি করে দাগ। গ্রুপিং হলো স্কুলের অফিসে ভর্তি ফর্ম শ্রেণি অনুযায়ী ফোল্ডারে রাখা: "Class 7" এর ফোল্ডার না থাকলে
আগে একটি খালি ফোল্ডার বানানো হয়, তারপর ফর্মটি রাখা হয়। `defaultdict` হলো এমন এক অফিস সহকারী যিনি প্রতিবার চুপচাপ
না-থাকা ফোল্ডারটি আপনার জন্য বানিয়ে দেন।

## ছবিতে ব্যাখ্যা

```text
 গণনা  ["tea", "coffee", "tea"]

   "tea"    -> counts = {"tea": 1}
   "coffee" -> counts = {"tea": 1, "coffee": 1}
   "tea"    -> counts = {"tea": 2, "coffee": 1}

 বিভাগ অনুযায়ী গ্রুপিং

   ("Rina", "IT")  -> {"IT": ["Rina"]}
   ("Karim","HR")  -> {"IT": ["Rina"], "HR": ["Karim"]}
   ("Mitu", "IT")  -> {"IT": ["Rina", "Mitu"], "HR": ["Karim"]}
```

## কোড উদাহরণ

```python
from collections import Counter, defaultdict

text = "the cat and the dog and the bird"
words = text.split()

# 1. counting with get
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
print(counts)

# 2. counting with Counter
counter = Counter(words)
print(counter.most_common(2))
print(counter["fish"])             # missing -> 0, no KeyError

# 3. grouping with defaultdict
employees = [("Rina", "IT", 52000), ("Karim", "HR", 41000),
             ("Mitu", "IT", 61000), ("Sabbir", "Sales", 38000)]
by_dept = defaultdict(list)
for name, dept, salary in employees:
    by_dept[dept].append(name)
print(dict(by_dept))

# 4. grouping with setdefault (plain dict)
salary_by_dept = {}
for name, dept, salary in employees:
    salary_by_dept.setdefault(dept, []).append(salary)
for dept, salaries in sorted(salary_by_dept.items()):
    print(f"{dept:<6} total={sum(salaries):>6} avg={sum(salaries) / len(salaries):,.0f}")

# 5. sorting by value
for word, n in sorted(counts.items(), key=lambda pair: (-pair[1], pair[0])):
    print(word, n)

# 6. index for fast lookup, and inverting a dict
users = [{"email": "rina@x.com", "name": "Rina"}, {"email": "karim@x.com", "name": "Karim"}]
by_email = {u["email"]: u for u in users}
print(by_email["karim@x.com"]["name"])

codes = {"BD": "Bangladesh", "IN": "India"}
names_to_codes = {name: code for code, name in codes.items()}
print(names_to_codes["India"])
```

## ধাপে ধাপে বিশ্লেষণ

1. `get` দিয়ে গণনা করলে পাওয়া যায় `{'the': 3, 'cat': 1, 'and': 2, 'dog': 1, 'bird': 1}` - key গুলো প্রথম দেখার ক্রমে।
2. `Counter(words)` এক কলেই একই কাজ করে। `most_common(2)` রিটার্ন করে `[('the', 3), ('and', 2)]`।
   `counter["fish"]` হলো `0`, কোনো এরর নয়।
3. `defaultdict(list)`: প্রথমবার `"IT"` ব্যবহার হলে একটি খালি লিস্ট তৈরি হয়, আর `append` তাতে `"Rina"` যোগ করে।
   `dict(...)` দিয়ে রূপান্তর করলে এটি সাধারণ dict হিসেবে প্রিন্ট হয়: `{'IT': ['Rina', 'Mitu'], 'HR': ['Karim'],
   'Sales': ['Sabbir']}`।
4. `setdefault(dept, [])` সাধারণ dict দিয়ে একই কাজ করে। তারপর আমরা `sorted(...items())` এর উপর লুপ চালাই যাতে
   বিভাগগুলো বর্ণানুক্রমে প্রিন্ট হয়, মোট ও গড় কলামে সাজানো অবস্থায়।
5. সর্ট key `(-pair[1], pair[0])` প্রথমে গণনা অনুযায়ী **বড় থেকে ছোট** (ঋণাত্মক সংখ্যা দিয়ে) এবং সমান হলে বর্ণানুক্রমে
   সাজায় - নির্দিষ্ট (deterministic) আউটপুটসহ "top N" রিপোর্টের জন্য খুব প্রচলিত চাহিদা।
6. `by_email` একটি dict comprehension যা ইমেইল দিয়ে ব্যবহারকারীদের ইনডেক্স করে। `codes` উল্টালে key ও value জায়গা
   বদলায়; মানগুলো অনন্য হলেই কেবল এটি নিরাপদ।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা শব্দ গুনেছি আর কর্মী গ্রুপ করেছি। এবার একজন দোকান মালিক একটি কঠিন প্রশ্ন করলেন: "প্রতিটি শহরে
প্রতিটি পণ্য থেকে কত টাকা এসেছে, আর সেখানে সবচেয়ে বেশি বিক্রীত কোনটি?" এর জন্য লাগে ডিকশনারির **ভেতরে** ডিকশনারি,
আর এমন কয়েকটি counter যেগুলো একসাথে যোগ করা যায়।

```python
from collections import Counter, defaultdict

sales = [
    ("Dhaka", "Tea", 120), ("Sylhet", "Tea", 80), ("Dhaka", "Coffee", 300),
    ("Dhaka", "Tea", 60), ("Sylhet", "Coffee", 80), ("Khulna", "Tea", 50),
]

revenue = defaultdict(Counter)          # city -> Counter(product -> taka)
for city, product, amount in sales:
    revenue[city][product] += amount

for city, products in sorted(revenue.items()):
    best, taka = products.most_common(1)[0]
    print(f"{city}: best={best} ({taka}) total={sum(products.values())}")

overall = Counter()
for products in revenue.values():
    overall.update(products)            # update ADDS counts, it does not replace
print(overall.most_common())

print("Barishal" in revenue, revenue.get("Barishal"), len(revenue))
```

এখানে নতুন যা আছে:

* **`defaultdict(Counter)` দুটি ডিকশনারিকে নেস্ট করে।** কোনো শহর প্রথমবার এলে একটি খালি `Counter` তৈরি হয়, তাই
  `revenue[city][product] += amount` লিখতে কোনো `if` লাগে না।
* **`Counter` শুধু কতবার এসেছে তা নয়, পরিমাণও যোগ করতে পারে।** `+= amount` টাকা যোগ করে। শহরের লাইনগুলো হলো
  `Dhaka: best=Coffee (300) total=480`, `Khulna: best=Tea (50) total=50` এবং `Sylhet: best=Tea (80) total=160`।
* **সমান হলে প্রথম দেখার ক্রম থাকে।** সিলেটে দুটি পণ্যই 80 করে বিক্রি হয়েছে; `most_common(1)` `Tea` দিচ্ছে কেবল এই
  কারণে যে সেটি আগে ঢুকেছিল। এটি গুরুত্বপূর্ণ হলে দ্বিতীয় একটি key দিয়ে সর্ট করুন।
* **`Counter`-এর `update` যোগ করে**, অথচ সাধারণ dict-এর `update` বদলে দেয়। সামগ্রিক লাইনটি হলো
  `[('Coffee', 380), ('Tea', 310)]`।
* **`defaultdict`-এ `in` ও `get` কোনো key তৈরি করে না**, তাই শেষ লাইন `False None 3`।

## সাধারণ ভুলগুলো

* **সাধারণ dict-এ `counts[key] += 1`** প্রথমবারই `KeyError` দেয়। `get`, `defaultdict(int)` বা `Counter` ব্যবহার করুন।
* **`defaultdict(list())`** - আপনাকে *factory* `list` পাস করতে হবে, কোনো instance নয়। `defaultdict(list)`।
* **defaultdict পড়লেও key তৈরি হয়।** শুধু `groups["typo"]` দেখলেই একটি খালি লিস্ট ঢুকে যায়। কেবল যাচাই করতে চাইলে
  `in` বা `.get()` ব্যবহার করুন।
* **সমান গণনার অনির্দিষ্ট ক্রম।** শুধু গণনা দিয়ে সর্ট করলে সমান মানগুলো ঢোকার ক্রমে থাকে, যা ইনপুটভেদে আলাদা হতে
  পারে। দ্বিতীয় একটি key যোগ করুন।
* **একই মান একাধিকবার আছে এমন dict উল্টানো** নীরবে এন্ট্রি হারিয়ে ফেলে - শেষেরটিই জেতে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **অক্ষর গণনা।** সাধারণ dict ও `get` দিয়ে `"mississippi"` এর অক্ষরগুলো গুনুন। *প্রত্যাশিত:*
   `{'m': 1, 'i': 4, 's': 4, 'p': 2}`।
2. **দৈর্ঘ্য অনুযায়ী গ্রুপ।** `["to", "be", "or", "not", "to", "see"]` কে শব্দের দৈর্ঘ্য থেকে শব্দের লিস্টে ম্যাপ করা
   একটি dict-এ গ্রুপ করুন। *প্রত্যাশিত:* `{2: ['to', 'be', 'or', 'to'], 3: ['not', 'see']}`।
3. **শীর্ষ দুই।** `["b", "a", "c", "a", "b", "d"]` এর সবচেয়ে বেশিবার আসা দুটি অক্ষর গণনাসহ প্রিন্ট করুন, সমান হলে
   বর্ণানুক্রমে (`most_common` নয়, সর্ট key ব্যবহার করুন)। *প্রত্যাশিত:* `[('a', 2), ('b', 2)]`।

লুপ লেখার আগে জোরে বলুন key কী আর value কী - সাধারণত ওই একটি বাক্যই ঠিক করে দেয় কোন প্যাটার্নটি লাগবে।

## ছোট অ্যাসাইনমেন্ট

বিক্রির রেকর্ডের একটি লিস্ট `(product, city, quantity)` দেওয়া আছে। এমন একটি রিপোর্ট লিখুন যা প্রিন্ট করে: প্রতিটি
পণ্যের মোট পরিমাণ (`Counter` এর সাথে `+=` বা `update` ব্যবহার করে), প্রতিটি পণ্যের শহরগুলোর লিস্ট (`defaultdict(set)`
দিয়ে, যাতে প্রতিটি শহর একবার আসে), এবং পরিমাণ অনুযায়ী শীর্ষ 3টি পণ্য, সমান হলে বর্ণানুক্রমে। সবশেষে পণ্যের নাম থেকে
তার সবচেয়ে বেশি বিক্রির শহরে যাওয়ার একটি ইনডেক্স বানান।

## সারসংক্ষেপ

* `d.get(k, 0) + 1`, `defaultdict(int)` বা `Counter` দিয়ে গুনুন; `Counter.most_common(n)` একটি top-N লিস্ট দেয়।
* `setdefault(k, []).append(x)` বা `defaultdict(list)` দিয়ে গ্রুপ করুন।
* `sorted(d.items(), key=...)` দিয়ে এন্ট্রি সর্ট করুন; সমান হলে `(-count, name)` এর মতো tuple key ব্যবহার করুন।
* বারবার খোঁজার বদলে তাৎক্ষণিক lookup-এর জন্য ইনডেক্স dict (`{item.id: item for item in items}`) বানান।
