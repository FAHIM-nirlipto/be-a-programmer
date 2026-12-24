---
title: "স্ট্রিং - টেক্সট প্রসেসিং ও ফরম্যাটিং"
objectives:
  - "স্ট্রিং ইনডেক্স করা, slice করা ও তার উপর লুপ চালানো এবং স্ট্রিং কেন immutable তা ব্যাখ্যা করা।"
  - "strip, lower, split, join, replace, startswith ও find দিয়ে টেক্সট পরিষ্কার ও পরীক্ষা করা।"
  - "f-string দিয়ে width, alignment ও সংখ্যার ফরম্যাটসহ আউটপুট সাজানো।"
  - "বারবার + করার বদলে join দিয়ে দক্ষভাবে স্ট্রিং বানানো।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রতিটি মেথড একটি নতুন স্ট্রিং রিটার্ন করে, তাই কলগুলো বাম থেকে ডানে chain করা যায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "[1:4] নেয় ইনডেক্স 1, 2, 3। [::-1] পেছন দিক থেকে হেঁটে স্ট্রিংটি উল্টে দেয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "join সেপারেটর দিয়ে স্ট্রিংয়ের একটি লিস্ট জোড়া লাগায়। split(\",\") দুটি কমার মাঝের খালি অংশটিও রাখে।"
  - question: "`name = \"rina\"` এর পর `name[0] = \"R\"` চালালে কী হয়?"
    options:
      - "name হয়ে যায় \"Rina\""
      - "TypeError - স্ট্রিং immutable"
      - "একটি নতুন ভেরিয়েবল তৈরি হয়"
      - "IndexError"
    explanation: "স্ট্রিং জায়গায় বসে বদলানো যায় না। নতুন একটি বানান: name = \"R\" + name[1:] অথবা name.capitalize()।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "<6 ছয় ঘরের মধ্যে বাম দিকে সাজায়; >8.2f দুই দশমিকসহ একটি float আট ঘরের ডান দিকে সাজায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "এখানে দুটোই একই ফলাফল দিয়েছে: strip দুই প্রান্ত থেকে . c s v অক্ষরগুলোর যেকোনোটি সরায় এবং r ও t তে এসে থামে। \"sales.csv\" এর মতো নামে strip দিত \"ale\", তাই সঠিক হাতিয়ার হলো removesuffix।"
  - question: "`text = \"a,b\"`। কোন বক্তব্যটি সত্য?"
    options:
      - "text.find(\";\") থেকে ValueError ওঠে"
      - "text.find(\";\") রিটার্ন করে -1, আর text.index(\";\") থেকে ValueError ওঠে"
      - "দুটোই -1 রিটার্ন করে"
      - "দুটোই None রিটার্ন করে"
    explanation: "find না-থাকা জানায় -1 দিয়ে আর index জানায় exception দিয়ে। মনে রাখবেন -1 একটি বৈধ ইনডেক্সও, তাই slice করার আগে find এর ফলাফল যাচাই করুন।"
exercise:
  prompt: >
    ব্যবহারকারীর এলোমেলো ইনপুটকে একটিমাত্র স্পেসসহ পরিষ্কার, title-case পূর্ণ নামে বদলে প্রিন্ট করুন:
    `Rina Akter Chowdhury`।
  hint: "আর্গুমেন্ট ছাড়া split() যেকোনো লম্বা whitespace-এ ভাগ করে এবং খালি অংশ ফেলে দেয়। তারপর প্রতিটি অংশ capitalise করে \" \" দিয়ে join করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রোগ্রামে যত ডেটা আসে তার বেশিরভাগই শুরু হয় টেক্সট হিসেবে: ফর্মের ফিল্ড, ফাইলের লাইন, CSV-র ঘর, URL, লগ মেসেজ, API
রেসপন্স। কোনো হিসাব করার আগে আপনাকে সেটি পরিষ্কার করতে হবে ("  Dhaka " আর "dhaka" সমান নয়), টুকরো করতে হবে, আর
শেষে ফলাফল পাঠযোগ্য টেক্সট হিসেবে দেখাতে হবে। পাইথনের স্ট্রিং টুলকিট যেকোনো ভাষার মধ্যে অন্যতম সেরা, আর এর
মেথডগুলো জানা থাকলে আপনাকে ডজন ডজন ভঙ্গুর লুপ লিখতে হবে না।

## সহজ ব্যাখ্যা

**স্ট্রিং** (`str`) হলো Unicode অক্ষরের একটি immutable (অপরিবর্তনীয়) ক্রম। একক বা দ্বৈত উদ্ধৃতি দিয়ে লিখুন; একাধিক
লাইনের টেক্সটের জন্য তিনটি উদ্ধৃতি। পাইথন 3-এর স্ট্রিং বাংলা, emoji ও অন্য সব লিপি সরাসরি সামলায়।

**Sequence অপারেশন** লিস্টের মতোই কাজ করে: `s[0]`, `s[-1]`, slice `s[2:5]`, `len(s)`, `for ch in s`, `"sub" in s`।

**Immutable** মানে প্রতিটি মেথড একটি **নতুন** স্ট্রিং রিটার্ন করে। `s.upper()` `s` কে বদলায় না; ফলাফলটি আপনাকে রাখতে
হবে: `s = s.upper()`।

যে মেথডগুলো প্রতিদিন লাগবে:

| উদ্দেশ্য | মেথড |
|---|---|
| পরিষ্কার করা | `strip()`, `lstrip()`, `rstrip()`, `removeprefix()`, `removesuffix()` |
| অক্ষরের কেস | `lower()`, `upper()`, `title()`, `capitalize()`, `casefold()` (তুলনার জন্য) |
| খোঁজা | `find()` (না পেলে `-1`), `index()` (exception দেয়), `count()`, `startswith()`, `endswith()` |
| যাচাই | `isdigit()`, `isalpha()`, `isalnum()`, `isspace()` |
| ভাগ/জোড়া | `split(sep)`, `splitlines()`, `sep.join(list_of_strings)` |
| বদলানো | `replace(old, new)`, `zfill(width)`, `center()`, `ljust()`, `rjust()` |

**f-string** মান ফরম্যাট করে: `f"{value:spec}"`। প্রচলিত spec: `:.2f` (2 দশমিক), `:,` (হাজারের বিভাজক), `:>10` (10
ঘরে ডানে), `:<10` (বামে), `:^10` (মাঝে), `:05d` (int-এর আগে শূন্য বসানো), `:%` (শতাংশ)। `f"{x=}"` প্রিন্ট করে `x=`
এবং মানটি - ডিবাগ করার সময় কাজে লাগে।

**Escape sequence**: `\n` নতুন লাইন, `\t` tab, `\\` backslash। **Raw string** `r"C:\new\table"` backslash গুলো হুবহু রাখে -
Windows path ও regular expression-এর জন্য দরকারি।

## বাস্তব জীবনের উপমা

স্ট্রিং হলো ছাপানো নামের ব্যাজ। আপনি তার যেকোনো অক্ষর পড়তে পারেন, একটি অংশ কেটে নিতে পারেন (slice), বড় হাতের অক্ষরে
ফটোকপি করতে পারেন - কিন্তু আসল ব্যাজের একটি অক্ষর মুছে ফেলতে পারেন না। প্রতিটি "পরিবর্তন" একটি নতুন ব্যাজ ছাপায়।

`split` আর `join` হলো একটি ট্রেনের বগিগুলো এক স্টেশনে খুলে ফেলা এবং আরেক স্টেশনে পছন্দমতো সংযোজক দিয়ে আবার জোড়া
লাগানো।

## ছবিতে ব্যাখ্যা

```text
  s = "P y t h o n"
  index:  0 1 2 3 4 5
  negative: -6 ... -1

  s[0:2]  -> "Py"           s[-3:] -> "hon"         s[::-1] -> "nohtyP"

  "a,b,c".split(",")   ->  ["a", "b", "c"]
  " | ".join(["a","b"]) -> "a | b"
```

## কোড উদাহরণ

```python
raw_email = "  Rina.Akter@Example.COM \n"
email = raw_email.strip().lower()
user, domain = email.split("@")
print(email, "| user:", user, "| domain:", domain)
print("valid domain:", domain.endswith((".com", ".org")))

phone = "017-1234-5678"
digits = phone.replace("-", "")
print(digits, digits.isdigit(), len(digits))
print("masked:", "*" * (len(digits) - 3) + digits[-3:])

sentence = "Python makes text processing pleasant"
words = sentence.split()
print(len(words), "words; longest:", max(words, key=len))
print(" ".join(w[::-1] for w in words))
print(sentence.find("text"), sentence.find("java"))

# f-string formatting
items = [("Tea", 2, 45.5), ("Biscuit", 1, 30), ("Chocolate", 3, 120)]
print(f"{'Item':<10}{'Qty':>4}{'Total':>10}")
for name, qty, price in items:
    print(f"{name:<10}{qty:>4}{qty * price:>10.2f}")
grand = sum(q * p for _, q, p in items)
print(f"{'TOTAL':<14}{grand:>10,.2f}")
print(f"{0.256:.1%}", f"{7:03d}", f"{grand=}")

# removeprefix / removesuffix (3.9+)
print("report_2026.csv".removesuffix(".csv").removeprefix("report_"))
```

## ধাপে ধাপে বিশ্লেষণ

1. `strip()` স্পেস ও শেষের newline সরায়; `lower()` সব অক্ষর এক কেসে আনে। এই ধাপ ছাড়া ইমেইল তুলনা করা একটি ক্লাসিক বাগ।
2. `split("@")` দুটি অংশ দেয় যা আমরা unpack করি। `endswith` কয়েকটি বিকল্পের একটি tuple নেয়।
3. `replace("-", "")` ড্যাশ সরায়; `isdigit()` নিশ্চিত করে যে কেবল অঙ্ক বাকি আছে। স্ট্রিং গুণ `"*" * n` দিয়ে mask বানানো
   হয়।
4. `max(words, key=len)` সবচেয়ে লম্বা শব্দটি খুঁজে দেয়। `join` এর ভেতরের generator প্রতিটি শব্দ উল্টে দেয়।
5. `find` প্রথম মিলের ইনডেক্স দেয়, না পেলে `-1` (`index` এর মতো নয়, সেটি `ValueError` তোলে)।
6. রসিদে alignment spec ব্যবহার হয়েছে: নাম 10 ঘরে বামে, পরিমাণ 4 ঘরে ডানে, মোট 10 ঘরে 2 দশমিকসহ। `{'Item':<10}`
   f-string-এর ভেতরে একটি literal স্ট্রিং ফরম্যাট করে (ভিন্ন ধরনের উদ্ধৃতি চিহ্নটি লক্ষ করুন)।
7. `:.1%` 100 দিয়ে গুণ করে `%` বসায় (`25.6%`); `:03d` শূন্য দিয়ে ভরে (`007`); `{grand=}` প্রিন্ট করে
   `grand=481.0`।
8. `removesuffix` ও `removeprefix` প্রান্ত থেকে হুবহু নির্দিষ্ট টেক্সট সরায়, ফলে থাকে `2026`। (এই কাজে `strip(".csv")`
   ব্যবহার করবেন না - `strip` শব্দটি নয়, ওই *অক্ষরগুলোর* যেকোনোটি সরায়।)

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা একটি করে মান পরিষ্কার করেছি। এবার এলোমেলো লগ টেক্সটের একটি গোটা ব্লককে পরিপাটি রিপোর্টে বদলাতে
হবে: কয়েকটি লাইন, `|` দিয়ে আলাদা করা ফিল্ড, অসংগত স্পেস ও বড়-ছোট হাতের অক্ষর, আর একটি গোপন তথ্য যা প্রিন্ট করা যাবে না।

```python
log = """
2026-03-01 | ERROR |  Payment failed: card=4111222233334444
2026-03-01 | info  |  User logged in
2026-03-02 | Error |  Disk almost full
"""

errors = []
for line in log.strip().splitlines():
    date, level, message = (part.strip() for part in line.split("|"))
    if level.casefold() != "error":
        continue
    before, found, card = message.partition("card=")
    if found:
        message = before + found + "*" * (len(card) - 4) + card[-4:]
    errors.append(f"{date[5:]}  {message}")

print(f"{'ERRORS: ' + str(len(errors)):=^40}")
print("\n".join(errors))
print(errors[0].count("*"), "Disk" in errors[1])
```

এখানে নতুন যা আছে:

* **`strip()` এর পরে `splitlines()`** তিন-উদ্ধৃতির একটি ব্লককে তিনটি পরিষ্কার লাইনে ভাগ করে, শুরুতে বা শেষে কোনো খালি
  লাইন ছাড়াই।
* **`partition("card=")` সবসময় তিনটি অংশ দেয়**: আগের টেক্সট, সেপারেটর এবং পরের টেক্সট। সেপারেটর না থাকলে শেষ দুটি
  খালি স্ট্রিং, তাই `if found:` একটি নিরাপদ যাচাই - `split` ব্যবহার করলে দৈর্ঘ্য পরীক্ষা করতে হতো।
* **Slice দিয়ে ঢাকা ও ছোট করা।** `card[-4:]` শেষ চারটি অঙ্ক রাখে আর `date[5:]` `2026-03-01` কে বানায় `03-01`।
* **`:=^40` টেক্সটকে 40 ঘরের মাঝে বসায়** এবং বাকিটা `=` দিয়ে ভরে। প্রথম আউটপুট লাইন
  `===============ERRORS: 2================`।
* পরের দুটি লাইন `03-01  Payment failed: card=************4444` ও `03-02  Disk almost full`, আর শেষ লাইন `12 True`।

## সাধারণ ভুলগুলো

* **ফলাফল রাখতে ভুলে যাওয়া।** শুধু `name.strip()` লিখলে কিছুই বদলায় না।
* **সংখ্যার সাথে `+`।** `"Age: " + 21` থেকে ওঠে `TypeError: can only concatenate str (not "int") to str`। f-string
  ব্যবহার করুন।
* **লুপে `+=` দিয়ে লম্বা স্ট্রিং বানানো।** এতে প্রতিবার নতুন স্ট্রিং তৈরি হয়। টুকরোগুলো একটি লিস্টে জমান এবং শেষে
  `"".join(pieces)` করুন।
* **`strip("abc")` অক্ষর সরায়, substring নয়।** `removeprefix`/`removesuffix` ব্যবহার করুন।
* **Windows path-এর backslash।** `"C:\new"` এর ভেতরে একটি newline আছে। raw string, forward slash, বা আরও ভালো
  `pathlib` ব্যবহার করুন।
* **ব্যবহারকারীর ইনপুট case-sensitive ভাবে তুলনা করা।** তুলনা করুন `a.casefold() == b.casefold()`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **আদ্যক্ষর।** `"  abdul   karim khan "` থেকে বড় হাতের আদ্যক্ষরগুলো ডট দিয়ে জুড়ে প্রিন্ট করুন। *প্রত্যাশিত:*
   `A.K.K`।
2. **Vowel গণনা।** `"Programming In Python"` এর vowel (`a e i o u`, যেকোনো কেস) গুনুন। *প্রত্যাশিত:* `5`।
3. **সারিবদ্ধ দাম।** `[("Pen", 7.5), ("Notebook", 120)]` এর প্রতিটি নাম 10 ঘরে বামে, তারপর দাম 8 ঘরে ডানে দুই দশমিকসহ
   প্রিন্ট করুন, `[` ও `]` দিয়ে ঘিরে। *প্রত্যাশিত:* `[Pen           7.50]` এবং `[Notebook    120.00]`।

আউটপুট সারিতে না মিললে বা কোনো তুলনা ব্যর্থ হলে `repr(text)` প্রিন্ট করুন - লুকানো স্পেস ও newline দেখা যায়।

## ছোট অ্যাসাইনমেন্ট

`slugify(title)` লিখুন যা `"  10 Tips for Learning Python in 2026! "` কে বদলে দেয়
`"10-tips-for-learning-python-in-2026"` এ: lower-case করুন, কেবল অক্ষর, অঙ্ক ও স্পেস রাখুন (লুপ বা generator-এ
`isalnum()` ব্যবহার করুন), whitespace-এ ভাগ করে `-` দিয়ে জোড়া লাগান। তারপর পাঁচটি বইয়ের তিন কলামের একটি টেবিল (title,
author, price) f-string spec দিয়ে সারিবদ্ধ করে প্রিন্ট করুন, দাম দুই দশমিকে ফরম্যাট করা থাকবে।

## সারসংক্ষেপ

* স্ট্রিং হলো immutable sequence; প্রতিটি মেথড একটি নতুন স্ট্রিং রিটার্ন করে।
* `strip`/`lower`/`casefold` দিয়ে পরিষ্কার করুন, `split` দিয়ে ভাঙুন, `sep.join(...)` দিয়ে আবার গড়ুন।
* `find` রিটার্ন করে `-1`, `index` exception তোলে; `startswith`/`endswith` tuple নেয়।
* f-string spec width, alignment ও সংখ্যার ফরম্যাট নিয়ন্ত্রণ করে: `:<10`, `:>8.2f`, `:,`, `:.1%`।
* বড় স্ট্রিং বানাতে `join` আর Windows path-এর জন্য raw string বা `pathlib` ব্যবহার করুন।
