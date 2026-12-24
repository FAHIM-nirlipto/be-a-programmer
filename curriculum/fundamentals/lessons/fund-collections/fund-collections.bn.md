---
title: "কালেকশন: ডিকশনারি ও সেট"
objectives:
  - ডিকশনারি দিয়ে key অনুযায়ী মান সংরক্ষণ ও খোঁজা।
  - ডিকশনারি ও get() মেথড দিয়ে জিনিস গোনা ও দলে ভাগ করা।
  - সেট দিয়ে ডুপ্লিকেট সরানো এবং দ্রুত আছে কি না যাচাই করা।
  - কোনো সমস্যার জন্য লিস্ট, ডিকশনারি ও সেটের মধ্যে বেছে নেওয়া।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: বিদ্যমান key তে মান দিলে আগের মান প্রতিস্থাপিত হয়; নতুন key তে মান দিলে নতুন entry যোগ হয়।
  - question: ডিকশনারিতে "mango" key না থাকলে `stock["mango"]` কী করে?
    options: ["None ফেরত দেয়", "0 ফেরত দেয়", "KeyError তোলে", "0 মানসহ mango যোগ করে"]
    explanation: না থাকা key তে square bracket দিয়ে খুঁজলে KeyError হয়। ডিফল্ট চাইলে stock.get("mango", 0) ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: সেট শুধু অনন্য মান রাখে, তাই দ্বিতীয় "python" উপেক্ষিত হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: "& হলো intersection (দুই সেটেই আছে); - হলো difference (a তে আছে কিন্তু b তে নেই)।"
  - question: আপনাকে পণ্যের code দিয়ে হাজার হাজার বার দাম খুঁজতে হবে। কোন structure সবচেয়ে মানানসই?
    options: ["দামের একটি লিস্ট", "code থেকে দামের একটি ডিকশনারি", "code এর একটি সেট", "একটি স্ট্রিং"]
    explanation: ডিকশনারি প্রতিটি key কে একটি মানের সাথে যুক্ত করে এবং গড়ে ধ্রুব সময়ে তা খুঁজে পায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: নতুন নামের জন্য get ফেরত দেয় 0। Mim দুইবার আছে, তাই 40 ও 45 যোগ হয়। key গুলো যে ক্রমে প্রথম ঢুকেছে সে ক্রমেই থাকে।
  - question: কোন কোন invoice number আগেই প্রসেস হয়েছে তা মনে রাখতে হবে এবং নতুন প্রতিটি দ্রুত যাচাই করতে হবে। কোনটি সবচেয়ে ভালো?
    options: ["একটি লিস্ট", "একটি সেট", "কমা দিয়ে জোড়া একটি স্ট্রিং", "প্রতিটি সংখ্যার জন্য আলাদা ভেরিয়েবল"]
    explanation: শুধু আছে কি না সেটাই গুরুত্বপূর্ণ, আর সেট যত বড়ই হোক প্রায় একই সময়ে "এটা আছে?" প্রশ্নের উত্তর দেয়।
exercise:
  prompt: >
    প্রোগ্রামটি শব্দের একটি লাইন পড়ে। প্রতিটি আলাদা শব্দ কয়বার এসেছে তা, শব্দগুলো প্রথম যে ক্রমে এসেছে সে ক্রমে,
    `word count` আকারে প্রিন্ট করুন। `red blue red green blue red` এর জন্য আউটপুট তিন লাইন - `red 3`, `blue 2`,
    `green 1`।
  hint: সবসময় 1 রাখার বদলে বর্তমান গণনার সাথে 1 যোগ করুন - counts.get(w, 0) + 1।
---

## কেন এটা গুরুত্বপূর্ণ

ক্রম যখন গুরুত্বপূর্ণ এবং অবস্থান দিয়ে আইটেম নেন, তখন লিস্ট চমৎকার। কিন্তু অনেক প্রশ্ন অবস্থান নিয়ে নয়, **key** নিয়ে: "`P-104`
পণ্যের দাম কত?", "প্রতিটি শব্দ কয়বার এসেছে?", "এই ইমেইল কি আগে রেজিস্টার হয়েছে?"। উত্তরের জন্য লিস্টে খুঁজলে একটি একটি করে
দেখতে হয়। **ডিকশনারি** "এই key র সাথে কী আছে?" আর **সেট** "এটা কি আগে দেখেছি?" - লক্ষ লক্ষ entry থাকলেও প্রায় তাৎক্ষণিক
উত্তর দেয়। web API র JSON, configuration ফাইল ও ডেটাবেসের row সবই ডিকশনারির আকৃতির, তাই এগুলো আপনি সবসময় ব্যবহার করবেন।

## সহজ ব্যাখ্যা

**ডিকশনারি** (`dict`) রাখে **key → value** জোড়া:

```python
prices = {"rice": 65, "oil": 180, "salt": 35}
print(prices["oil"])            # look up by key -> 180
prices["sugar"] = 120           # add a new pair
prices["rice"] = 70             # replace an existing value
print(prices)
print("salt" in prices, len(prices))
```

* key গুলোকে **অনন্য** ও **immutable** হতে হয় (স্ট্রিং, সংখ্যা, tuple)। value যা কিছু হতে পারে, এমনকি অন্য ডিকশনারি বা লিস্টও।
* key না থাকলে `d[key]` তোলে `KeyError`; `d.get(key, default)` বদলে default ফেরত দেয়।
* পাইথন 3.7 থেকে ডিকশনারি **ঢোকানোর ক্রম** মনে রাখে।
* লুপ চালান `for key in d`, `for value in d.values()` বা `for key, value in d.items()` দিয়ে।
* সরান `del d[key]` বা `d.pop(key)` দিয়ে।

**সেট** রাখে **অনন্য** মান, কোনো ক্রম ও ডুপ্লিকেট ছাড়া:

```python
visitors = {"ana", "bo", "ana", "cy"}
visitors.add("dee")
print(len(visitors), "bo" in visitors)
print(sorted(visitors))
```

স্কুলে শেখা গণিতের অপারেশনগুলো সেটেও চলে: union `a | b`, intersection `a & b`, difference `a - b`। ডুপ্লিকেট সরাতে
লিস্টকে সেট বানান: `set(items)`। মনে রাখুন, `{}` হলো একটি খালি **ডিকশনারি**; খালি সেট লেখা হয় `set()`।

## বাস্তব জীবনের উপমা

ডিকশনারি হলো ফোনের contact list: আপনি **নাম** (key) দিয়ে খোঁজেন আর পান **নম্বর** (value)। কোনো একটা চিনতে পারবেন আশায় নম্বর
স্ক্রল করেন না, আর দুটি contact এর হুবহু একই নাম থাকলে একটি আরেকটিকে প্রতিস্থাপন করে। সেট হলো বিয়ের গেটের অতিথি তালিকা:
দারোয়ানের শুধু জানতে হয় "এই নামটা তালিকায় আছে?", আর একই নাম দুইবার লিখলে সেই ব্যক্তি দুইবার দাওয়াত পান না।

## ছবিতে ব্যাখ্যা

সব entry না খুঁজে ডিকশনারি কীভাবে একটি key খুঁজে পায় - একটি *hash table*:

```text
  prices = {"rice": 65, "oil": 180, "salt": 35}

  hash("oil") -> some big number -> bucket 5     (computed, not searched)

   bucket  0   1   2   3   4       5        6   7
         +---+---+---+---+---+-----------+---+---------+
         |   |   |   |   |   | oil: 180  |   | salt:35 |  ...  rice: 65 in another bucket
         +---+---+---+---+---+-----------+---+---------+

  list search for "oil":  check 1, check 2, check 3 ...   -> slower as data grows   O(n)
  dict lookup for "oil":  compute hash, jump to bucket   -> about the same speed   O(1) on average
```

key কে immutable হতে হয় এ কারণেই: সংরক্ষণের পর key বদলাতে পারলে তার hash - আর তাই bucket - বদলে যেত, ডিকশনারি আর সেটি
খুঁজে পেত না।

## কোড উদাহরণ

```python
text = "to be or not to be that is the question"

# 1. counting with get()
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts["to"], counts["be"], counts.get("maybe", 0))

# 2. the most common word
best = max(counts, key=counts.get)
print("most common:", best, counts[best])

# 3. grouping: words by their first letter
groups = {}
for word in text.split():
    groups.setdefault(word[0], []).append(word)
print(groups["t"])

# 4. a dictionary of records
student = {"name": "Mitu", "marks": [78, 91, 85], "city": "Khulna"}
print(f"{student['name']} from {student['city']} averages {sum(student['marks']) / 3:.1f}")

# 5. sets: duplicates and comparisons
monday = {"ana", "bo", "cy"}
tuesday = {"bo", "cy", "dee"}
print("both days:", sorted(monday & tuesday))
print("only monday:", sorted(monday - tuesday))
print("anyone:", sorted(monday | tuesday))
print("unique letters:", len(set("mississippi")))
```

## ধাপে ধাপে বিশ্লেষণ

1. `counts.get(word, 0) + 1` বর্তমান গণনা পড়ে (শব্দটি নতুন হলে 0) এবং একটি বাড়িয়ে রাখে। এই এক লাইনই **counting pattern** -
   মুখস্থ করে ফেলুন।
2. `max(counts, key=counts.get)` key গুলোর উপর লুপ চালায়, কিন্তু তুলনা করে তাদের value দিয়ে।
3. `setdefault(key, [])` ওই key র বিদ্যমান লিস্টটি ফেরত দেয়, না থাকলে আগে একটি খালি লিস্ট বসায়; তারপর `.append` শব্দটি যোগ
   করে। এটি **grouping pattern**।
4. ডিকশনারি নামযুক্ত field সহ একটি record বর্ণনা করতে পারে - পরে API থেকে যে JSON অবজেক্ট পাবেন ঠিক সেই আকৃতি।
5. `&`, `-` ও `|` দুটি সেটকে এক লাইনে তুলনা করে, লিস্টে যা করতে nested লুপ লাগত।
6. `set("mississippi")` রাখে অনন্য অক্ষর `m`, `i`, `s`, `p` - 4টি।

জাভায় এদের নাম `HashMap` ও `HashSet`; ধারণা হুবহু একই:

```java norun
Map<String, Integer> counts = new HashMap<>();
for (String word : text.split(" ")) {
    counts.put(word, counts.getOrDefault(word, 0) + 1);   // same counting pattern
}
Set<String> visitors = new HashSet<>(List.of("ana", "bo", "ana"));
System.out.println(visitors.size());                       // 2
```

## আরেকটি উদাহরণ

একটি ছোট দোকান অর্ডার প্রসেস করে। একটি ডিকশনারি stock রাখে, একটি সেট মনে রাখে কোন গ্রাহক কিছু কিনেছেন, আর stock বদলানোর
**আগে** প্রতিটি অর্ডার যাচাই করা হয়।

```python
stock = {"pen": 10, "notebook": 3, "bag": 1}
orders = [
    ("Asha", "pen", 4),
    ("Bimal", "notebook", 5),
    ("Asha", "bag", 1),
    ("Chitra", "eraser", 1),
]

buyers = set()
rejected = []
for customer, item, qty in orders:
    if item not in stock:
        rejected.append(f"{customer}: no such item {item}")
    elif stock[item] < qty:
        rejected.append(f"{customer}: only {stock[item]} {item} left")
    else:
        stock[item] -= qty
        buyers.add(customer)

print(stock)
print("buyers:", sorted(buyers))
for reason in rejected:
    print(reason)

low = [name for name, left in stock.items() if left < 2]
print("reorder:", low)
```

এখানে নতুন যা আছে:

* `item not in stock` আগে key যাচাই করে, তাই অচেনা পণ্যে `KeyError` না তুলে রিপোর্ট করা হয়।
* `stock[item] -= qty` দিয়ে মানটি নিজের জায়গায় হালনাগাদ হয়, তবে যাচাইয়ের পরেই, তাই stock কখনো ঋণাত্মক হতে পারে না।
* Asha র কলম ও ব্যাগের একটি করে সফল অর্ডার আছে, তবু নাম আসে একবার: `buyers: ['Asha']`।
* stock প্রিন্ট হয় `{'pen': 6, 'notebook': 3, 'bag': 0}`, তারপর দুটি প্রত্যাখ্যানের লাইন
  (`Bimal: only 3 notebook left` ও `Chitra: no such item eraser`) এবং শেষে `reorder: ['bag']`।

## সাধারণ ভুলগুলো

* **গোনার সময় `KeyError`।** কোনো শব্দ প্রথমবার এলে `counts[word] += 1` ব্যর্থ হয়, কারণ যোগ করার মতো পুরোনো মান নেই।
  `counts.get(word, 0) + 1` (বা `collections.Counter`) ব্যবহার করুন।
* **`{}` কে সেট ভাবা।** এটি খালি dict। `set()` ব্যবহার করুন।
* **লিস্টকে key বানানো।** `{[1, 2]: "x"}` তোলে `TypeError: unhashable type: 'list'`। tuple `(1, 2)` ব্যবহার করুন।
* **সেটের ক্রমের উপর ভরসা করা।** সেটের কোনো নির্দিষ্ট ক্রম নেই; ক্রম দরকার হলে প্রিন্টের আগে সাজান।
* **লুপ চলাকালীন ডিকশনারি বদলানো।** `for k in d:` এর ভেতরে key যোগ বা বাদ দিলে `RuntimeError` হয়। বদলে `list(d)` এর উপর লুপ
  চালান।
* **সেট দিয়ে কাজ চলে এমন জায়গায় লুপের ভেতরে লিস্টে খোঁজা।** বড় লুপের ভেতরে `if email in email_list` ধীর; একবার
  `email_set = set(email_list)` বানিয়ে নিন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **অক্ষর গুনুন।** `"banana"` র অক্ষরগুলো একটি ডিকশনারিতে গুনে প্রিন্ট করুন।
   *প্রত্যাশিত:* `{'b': 1, 'a': 3, 'n': 2}`।
2. **সাধারণ বন্ধু।** `{"ali", "bela", "chad"}` ও `{"bela", "chad", "dina"}` এর সাধারণ নামগুলো সাজিয়ে প্রিন্ট করুন।
   *প্রত্যাশিত:* `['bela', 'chad']`।
3. **ডিকশনারি উল্টান।** `{"BD": "Dhaka", "JP": "Tokyo"}` কে city → country code বানান এবং `"Tokyo"` খুঁজুন।
   *প্রত্যাশিত:* `JP`।

প্রতিটি অনুশীলনে নিজেকে জিজ্ঞেস করুন: আমার কি ক্রম দরকার, key দরকার, নাকি শুধু "আছে কি না"? উত্তরই structure বেছে দেয়।

## ছোট অ্যাসাইনমেন্ট

একটি "ক্লাস রেজিস্টার" প্রোগ্রাম লিখুন। শিক্ষার্থীদের নামের দুটি লিস্ট রাখুন: যারা রবিবার এসেছে এবং যারা সোমবার এসেছে (কিছু নাম
দুটিতেই রাখুন, আর একটি নাম ভুল করে দুইবার)। সেট ব্যবহার করে প্রিন্ট করুন কারা দুই দিনই এসেছে, কারা শুধু এক দিন এসেছে, আর মোট
কতজন আলাদা শিক্ষার্থী এসেছে। তারপর প্রতিটি শিক্ষার্থী কত দিন এসেছে তার একটি ডিকশনারি বানিয়ে নাম অনুযায়ী সাজিয়ে প্রিন্ট করুন।

## সারসংক্ষেপ

* ডিকশনারি অনন্য key কে value র সাথে যুক্ত করে: `d[key]`, `d.get(key, default)`, `d.items()`।
* counting pattern `d[k] = d.get(k, 0) + 1` ও grouping pattern `setdefault(k, []).append(x)` দৈনন্দিন অনেক সমস্যা মেটায়।
* সেট অনন্য মান রাখে এবং `in`, `|`, `&`, `-` খুব দ্রুত করে।
* key ও সেটের সদস্যদের immutable (hashable) হতে হয়।
* এরপর আপনি **error handling** দিয়ে কিছু ভুল হলে কীভাবে সামলাতে হয় তা শিখবেন।
