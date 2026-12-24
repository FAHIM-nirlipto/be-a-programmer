---
title: স্ট্রিং নিয়ে কাজ
objectives:
  - স্ট্রিংয়ের অক্ষরগুলোতে ইনডেক্স, slice ও লুপ ব্যবহার করা।
  - strip, lower, upper, replace, split ও join দিয়ে টেক্সট পরিষ্কার ও রূপান্তর করা।
  - স্ট্রিং কেন immutable এবং আপনার কোডে তার মানে কী তা ব্যাখ্যা করা।
  - in, find, startswith ও count দিয়ে টেক্সটের ভেতরে খোঁজা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: স্ট্রিংয়ের ইনডেক্সিং লিস্টের মতো - প্রথম অক্ষর 0 এ, শেষটি -1 এ, আর slice শেষ ইনডেক্সটি বাদ দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: strip দুই পাশের ফাঁকা জায়গা সরায় আর lower সব অক্ষর ছোট হাতের করে।
  - question: "`name = \"sam\"` রান করার পর `name[0] = \"S\"` রান করলে কী হয়?"
    options:
      - "name হয়ে যায় Sam"
      - "TypeError - স্ট্রিং নিজের জায়গায় বদলানো যায় না"
      - "name হয়ে যায় S"
      - "কিছুই হয় না"
    explanation: স্ট্রিং immutable। এর বদলে নতুন স্ট্রিং বানান, যেমন name = "S" + name[1:] বা name.capitalize()।
  - question: এটি কী প্রিন্ট করে?
    explanation: split প্রতিটি ড্যাশে টেক্সট ভেঙে লিস্ট বানায়, join টুকরোগুলোকে স্ল্যাশ দিয়ে জোড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: a আছে তিনটি, প্রথম n আছে ইনডেক্স 2 এ, আর টেক্সট না পেলে find ফেরত দেয় -1।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম s.upper() একটি নতুন স্ট্রিং বানায় যা ফেলে দেওয়া হয়, তাই s অপরিবর্তিত। দ্বিতীয় কলের ফলাফল প্রিন্ট হয়।
  - question: ব্যবহারকারী ফাঁকা জায়গা ও বড় হাতের অক্ষরসহ "  Rina@Mail.com " টাইপ করায় লগইন ব্যর্থ হচ্ছে। সঠিক সমাধান কোনটি?
    options:
      - "সব ব্যবহারকারীকে আরও সাবধানে টাইপ করতে বলা"
      - "সংরক্ষণের আগে এবং তুলনার আগে email এ strip() ও lower() প্রয়োগ করা"
      - "স্ট্রিংয়ের অক্ষরগুলো নিজের জায়গায় বদলানো"
      - "শুধু প্রথম অক্ষর তুলনা করা"
    explanation: সংরক্ষিত ও টাইপ করা দুই মানকেই একইভাবে normalise করলে তুলনা নির্ভরযোগ্য হয়। স্ট্রিং নিজের জায়গায় বদলানো যায় না, তাই মেথডগুলো নতুন স্ট্রিং ফেরত দেয়।
exercise:
  prompt: >
    ব্যবহারকারীরা এলোমেলো ফাঁকা জায়গা ও বড় হাতের অক্ষরসহ তাদের পুরো নাম টাইপ করেন। একটি লাইন পড়ে দুই পাশের ফাঁকা জায়গা
    সরিয়ে, শব্দগুলোর মাঝে ঠিক একটি ফাঁকা রেখে, প্রতিটি শব্দের প্রথম অক্ষর বড় করে নামটি প্রিন্ট করুন। নিচের ইনপুটের জন্য
    আউটপুট হবে `Sadia Rahman Khan`।
  hint: আর্গুমেন্ট ছাড়া split() যেকোনো সংখ্যক ফাঁকায় ভাগ করে এবং খালি টুকরো ফেলে দেয়। তারপর প্রতিটি শব্দ capitalize করে একটি ফাঁকা দিয়ে join করুন।
---

## কেন এটা গুরুত্বপূর্ণ

প্রোগ্রামে যে ডেটা আসে তার বেশিরভাগই টেক্সট: ফর্মে টাইপ করা নাম, ইমেইল ঠিকানা, সার্চ কুয়েরি, CSV ফাইল, JSON রেসপন্স,
log লাইন, চ্যাট মেসেজ। সেই ডেটা সংরক্ষণ বা তুলনা করার আগে সাধারণত **পরিষ্কার** করতে হয় (ফাঁকা ছাঁটা, বড়-ছোট হাতের অক্ষর ঠিক
করা), অংশে **ভাগ** করতে হয়, বা ভেতরে **খুঁজতে** হয়। ডেভেলপাররা প্রতিদিন স্ট্রিং নিয়ে কাজ করেন, আর অনেক production বাগ -
শেষে একটি বাড়তি ফাঁকার কারণে লগইন করতে না পারা, ব্যবহারকারী "dhaka" লেখায় সার্চে "Dhaka" বাদ পড়া - আসলে স্ট্রিং
সামলানোর বাগ।

## সহজ ব্যাখ্যা

**স্ট্রিং** (`str`) হলো অক্ষরের একটি সারি। single, double বা triple quote দিয়ে লেখা যায়:

```python
city = "Chattogram"
quote = 'She said "hello"'
poem = """Line one
Line two"""
print(city, len(city))
print(quote)
print(poem)
```

স্ট্রিং যেহেতু একটি সারি, লিস্টের অনেক ধারণা এখানেও খাটে: `len(s)`, ইনডেক্স `s[0]` ও `s[-1]`, slice `s[2:5]`,
`for ch in s:` এবং `"x" in s`।

বড় পার্থক্যটি হলো: স্ট্রিং **immutable** - নিজের জায়গায় কখনো বদলানো যায় না। প্রতিটি স্ট্রিং মেথড একটি **নতুন** স্ট্রিং
ফেরত দেয়, মূলটি আগের মতোই থাকে। তাই `name.upper()` একা একটি লাইনে কোনো কাজের কিছু করে না; ফলাফলটি রাখতে হবে:
`name = name.upper()`।

যে মেথডগুলো সবচেয়ে বেশি লাগবে:

| মেথড | উদাহরণ | ফলাফল |
|---|---|---|
| `strip()` | `"  hi  ".strip()` | `"hi"` |
| `lower()` / `upper()` | `"Hi".lower()` | `"hi"` |
| `capitalize()` / `title()` | `"dhaka city".title()` | `"Dhaka City"` |
| `replace(a, b)` | `"a-b-c".replace("-", "")` | `"abc"` |
| `split(sep)` | `"a,b,c".split(",")` | `["a", "b", "c"]` |
| `sep.join(list)` | `"-".join(["a", "b"])` | `"a-b"` |
| `startswith` / `endswith` | `"file.py".endswith(".py")` | `True` |
| `find(x)` / `count(x)` | `"hello".find("l")` | `2` |
| `isdigit()` / `isalpha()` | `"123".isdigit()` | `True` |

## বাস্তব জীবনের উপমা

স্ট্রিং হলো কাগজের একটি ফিতায় ছাপা একটি বাক্য। অবস্থান ধরে যেকোনো অক্ষর পড়তে পারেন, কাঁচি দিয়ে একটি অংশ কেটে নিতে পারেন
(slice), বা গুনতে পারেন কোনো শব্দ কয়বার এসেছে। কিন্তু ছাপা একটি অক্ষর মুছে নতুন অক্ষর লিখতে পারেন না - বদলে পরিবর্তনসহ
একটি **নতুন** ফিতা ছাপাতে হয়। এ কারণেই পাইথনে স্ট্রিংয়ের প্রতিটি "সম্পাদনা" একটি নতুন স্ট্রিং তৈরি করে।

## ছবিতে ব্যাখ্যা

```text
  s = "CODING"

   index:    0    1    2    3    4    5
           +----+----+----+----+----+----+
           | C  | O  | D  | I  | N  | G  |
           +----+----+----+----+----+----+
   negative: -6   -5   -4   -3   -2   -1

  s[1:4]   -> "ODI"          s[::-1] -> "GNIDOC"  (step -1 walks backwards)

  "a, b,c".split(",")  ->  ["a", " b", "c"]   -> strip each -> ["a", "b", "c"]
  " | ".join(["a","b","c"])  ->  "a | b | c"
```

## কোড উদাহরণ

```python
raw_email = "  Tanvir.Ahmed@Example.COM  "
email = raw_email.strip().lower()
print(email)

user, domain = email.split("@")
print("user:", user, "domain:", domain)
print("valid looking:", "@" in email and domain.endswith(".com"))

csv_line = "Karim,29,Sylhet"
name, age, town = csv_line.split(",")
print(f"{name} ({int(age) + 1} next year) lives in {town}")

sentence = "the quick brown fox jumps over the lazy dog"
words = sentence.split()
print(len(words), "words;", sentence.count("the"), "times 'the'")
print(" ".join(w.capitalize() for w in words))

vowels = 0
for ch in sentence:
    if ch in "aeiou":
        vowels += 1
print("vowels:", vowels)

word = "Level"
print(word.lower() == word.lower()[::-1])     # palindrome check

parts = []
for i in range(1, 4):
    parts.append(str(i))
print("-".join(parts))                          # build text with a list + join
```

## ধাপে ধাপে বিশ্লেষণ

1. `strip().lower()` দুটি মেথডকে শিকলের মতো জোড়ে: প্রতিটি একটি নতুন স্ট্রিং ফেরত দেয়, পরেরটি তার উপর কাজ করে। সংরক্ষণ বা
   তুলনার আগে ইনপুট **normalise** করার এটিই প্রচলিত উপায়।
2. `email.split("@")` দুই অংশের একটি লিস্ট ফেরত দেয়, যা `user` ও `domain` এ খুলে রাখা হয়। (টেক্সটে `@` না থাকলে বা দুটি
   থাকলে unpacking `ValueError` তুলত - আসল validation আগে `email.count("@") == 1` যাচাই করত।)
3. CSV লাইন কমা দিয়ে ভাগ করলে পাওয়া যায় স্ট্রিং; হিসাব করার আগে `int(age)` বয়সকে সংখ্যায় রূপান্তর করে।
4. আর্গুমেন্ট ছাড়া `sentence.split()` যেকোনো whitespace এ ভাগ করে। `count("the")` একটি substring কয়বার আছে তা গোনে।
5. join লাইনটি `join` এর ভেতরে একটি generator expression দিয়ে প্রতিটি শব্দের প্রথম অক্ষর বড় করে।
6. স্ট্রিংয়ের উপর লুপ চালালে একবারে একটি অক্ষর আসে; `ch in "aeiou"` স্ট্রিংয়ে আছে কি না দেখে।
7. `[::-1]` হলো step -1 সহ slice, যা স্ট্রিং উল্টে দেয়। ছোট হাতের করা একটি শব্দকে তার উল্টোর সাথে তুলনা করা হলো এক লাইনের
   palindrome টেস্ট।
8. লুপে `+=` দিয়ে টেক্সট বানালে প্রতি রাউন্ডে নতুন স্ট্রিং তৈরি হয়; টুকরোগুলো লিস্টে জমিয়ে একবার `join` কল করাই প্রচলিত (এবং
   দ্রুত) উপায়।

জাভার স্ট্রিংও immutable, মেথডগুলোও প্রায় একই:

```java norun
String email = "  Tanvir.Ahmed@Example.COM  ".trim().toLowerCase();
String[] parts = email.split("@");
boolean sameText = parts[1].equals("example.com");   // use equals(), never == for text
String joined = String.join("-", "1", "2", "3");
char first = email.charAt(0);                         // no s[0] syntax in Java
```

## আরেকটি উদাহরণ

সার্ভার **log line** লেখে, আর ডেভেলপারদের প্রায়ই সেখান থেকে তথ্য বের করতে হয়। এখানে প্রতিটি লাইনে একটি তারিখ, একটি level ও
একটি মেসেজ আছে, আর রিপোর্ট শেয়ার করার আগে মেসেজের ভেতরের ফোন নম্বর লুকাতে হবে।

```python
logs = [
    "2024-11-19 INFO  user signed in: 01712345678",
    "2024-11-19 ERROR payment failed: card declined",
    "2024-11-20 ERROR sms failed: 01898765432",
]

def mask(word):
    if len(word) == 11 and word.isdigit():
        return word[:3] + "*" * 6 + word[-2:]
    return word

errors = 0
for line in logs:
    date, level, message = line.split(maxsplit=2)
    if level == "ERROR":
        errors += 1
    words = [mask(w) for w in message.split()]
    print(f"{date[5:]} {level:<5} {' '.join(words)}")

print("errors:", errors)
```

এখানে নতুন যা আছে:

* `split(maxsplit=2)` মাত্র দুইবার কাটে, তাই মেসেজে যত শব্দই থাকুক, পুরোটা তৃতীয় টুকরো হিসেবে একসাথে থাকে। separator ছাড়া
  split করায় `INFO` র পরের দুটি ফাঁকাও সামলে যায়।
* `mask` প্রথম তিনটি ও শেষ দুটি অঙ্ক রেখে মাঝে ছয়টি `*` বসায়: `01712345678` হয়ে যায় `017******78`। রিপোর্ট ও log এ
  ব্যক্তিগত ডেটা লুকানো একটি স্বাভাবিক পেশাগত দায়িত্ব।
* `date[5:]` বছরটি কেটে ফেলে, আর `{level:<5}` level কে 5 অক্ষর চওড়া করে যাতে কলামগুলো সারিবদ্ধ থাকে।
* আউটপুটে `11-19 INFO  user signed in: 017******78` এর মতো তিনটি পরিচ্ছন্ন লাইন, তারপর `errors: 2`।

## সাধারণ ভুলগুলো

* **ফলাফল রাখতে ভুলে যাওয়া।** শুধু `name.strip()` কিছুই বদলায় না। লিখুন `name = name.strip()`।
* **একটি অক্ষর বদলানোর চেষ্টা।** `s[0] = "X"` তোলে `TypeError: 'str' object does not support item
  assignment`। নতুন স্ট্রিং বানান: `"X" + s[1:]`।
* **normalise না করে তুলনা।** `"Dhaka" == "dhaka "` হলো `False`। আগে দুই পাশেই strip ও lowercase করুন।
* **`split(" ")` বনাম `split()`।** দুটি ফাঁকার কারণে `"a  b".split(" ")` দেয় `["a", "", "b"]`; `split()` দেয় `["a", "b"]`।
* **স্ট্রিং নয় এমন কিছু join করা।** `",".join([1, 2])` তোলে `TypeError`; আগে রূপান্তর করুন: `",".join(str(n) for n in nums)`।
* **টেক্সট না-ও থাকতে পারে এমন জায়গায় `index()` ব্যবহার।** `"abc".index("z")` তোলে `ValueError`; `find` ফেরত দেয় `-1`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **নামের আদ্যক্ষর।** `"ada byron lovelace"` থেকে প্রথম অক্ষরগুলো বড় হাতে প্রিন্ট করুন। *প্রত্যাশিত:* `ABL`।
2. **ফাইলের ধরন।** `"report.final.PDF"` থেকে extension টি ছোট হাতে প্রিন্ট করুন। *প্রত্যাশিত:* `pdf`।
3. **শব্দগুলো উল্টান।** `"code every single day"` এর একই শব্দগুলো উল্টো ক্রমে সাজান।
   *প্রত্যাশিত:* `day single every code`।

রান করার আগে জোরে বলুন প্রতিটি মেথড কী ফেরত দেয়: স্ট্রিং, লিস্ট, সংখ্যা, নাকি `True`/`False`।

## ছোট অ্যাসাইনমেন্ট

একটি "username generator" লিখুন। `"  mohammad   arif hossain "` এর মতো একটি পুরো নাম পড়ুন (আপাতত ভেরিয়েবলে রাখুন)। তৈরি করুন:

1. title case এ পরিষ্কার করা নাম - `Mohammad Arif Hossain`,
2. আদ্যক্ষর - `MAH`,
3. প্রতিটি প্রথম নামের প্রথম অক্ষর ও পুরো শেষ নাম মিলিয়ে ছোট হাতের একটি username - `mahossain`,
4. নামে স্বরবর্ণের সংখ্যা।

তারপর এক শব্দের নাম এবং শব্দের মাঝে বাড়তি ফাঁকা দিয়ে আপনার কোড টেস্ট করুন, আর যা ভাঙে তা ঠিক করুন।

## সারসংক্ষেপ

* স্ট্রিং হলো অক্ষরের immutable সারি: লিস্টের মতোই ইনডেক্স, slice ও লুপ চলে।
* `strip`, `lower`, `replace`, `split`, `join` এর মতো মেথড **নতুন** স্ট্রিং ফেরত দেয় - ফলাফলটি রাখুন।
* `in`, `find`, `count`, `startswith`, `endswith` টেক্সটের ভেতরে খোঁজে।
* তুলনার আগে টেক্সট normalise করুন (strip + lowercase); লম্বা টেক্সট বানান লিস্ট ও `join` দিয়ে।
* এরপর আপনি **dictionary ও set** দিয়ে key অনুযায়ী ডেটা সাজাবেন।
