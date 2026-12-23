---
title: "ফাইল এবং pathlib নিয়ে কাজ"
objectives:
  - with ব্লকের ভেতরে open() এবং স্পষ্ট encoding দিয়ে নিরাপদে টেক্সট ফাইল পড়া ও লেখা।
  - সঠিক ফাইল mode - r, w, a, x - বেছে নেওয়া এবং প্রতিটি mode আগে থেকে থাকা ডেটার কী করে তা জানা।
  - pathlib.Path দিয়ে path তৈরি করা, ফাইল আছে কি না দেখা, ফোল্ডারের তালিকা বের করা এবং পুরো ফাইল পড়া বা লেখা।
  - বড় ফাইল লাইন ধরে ধরে প্রসেস করা এবং FileNotFoundError সামলানো।
quiz:
  - question: আগে থেকে থাকা একটি ফাইল "w" mode-এ খুললে কী হয়?
    options:
      - "নতুন লেখা ফাইলের শেষে যোগ হয়"
      - "আগের সব লেখা সাথে সাথে মুছে যায়, তারপর নতুন লেখা হয়"
      - "ফাইলটি আগে থেকেই আছে বলে error দেয়"
      - "ফাইলটি শুধু পড়ার জন্য খোলে"
    explanation: "\"w\" ফাইলটিকে খালি করে ফেলে। শেষে যোগ করতে চাইলে \"a\" ব্যবহার করুন, আর ফাইল আগে থেকে থাকলে যেন ব্যর্থ হয় সেটা চাইলে \"x\"।"
  - question: এটি কী প্রিন্ট করে?
    explanation: / অপারেটর path-এর অংশগুলো জোড়া দেয়। name হলো শেষ অংশ, suffix হলো এক্সটেনশন, আর stem হলো এক্সটেনশন ছাড়া নাম।
  - question: "আমরা `with open(...) as f:` দিয়ে ফাইল খুলি কেন?"
    options:
      - "এতে পড়া দ্রুত হয়"
      - "ব্লক শেষ হলে ফাইলটি নিজে থেকেই বন্ধ হয়ে যায়, মাঝখানে exception ঘটলেও"
      - "binary ফাইল পড়তে হলে এটি বাধ্যতামূলক"
      - "এটি ফাইলের একটি ব্যাকআপ তৈরি করে"
    explanation: with স্টেটমেন্ট ফাইলটিকে context manager হিসেবে ব্যবহার করে, ফলে close() কল হবেই - এটা নিশ্চিত।
  - question: এটি কী প্রিন্ট করে?
    explanation: ফাইলের উপর লুপ চালালে প্রতিটি লাইন newline অক্ষরসহ পাওয়া যায়; rstrip("\n") সেটি সরিয়ে দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: "\"a\" প্রথম লাইনটি রেখে দিয়ে দ্বিতীয় একটি লাইন যোগ করে, তাই লাইন হয় 2টি। এরপর \"w\" দিয়ে খুললে লেখার আগে দুটো লাইনই মুছে যায়, তাই শুধু 'three' থাকে।"
  - question: "`/home/rina/project/tools/run.py` স্ক্রিপ্টে `open(\"data.txt\")` লেখা আছে। আপনি এটি `/home/rina` থেকে `python project/tools/run.py` দিয়ে চালালেন। পাইথন কোন ফাইলটি খুলতে চেষ্টা করবে?"
    options:
      - "/home/rina/project/tools/data.txt - স্ক্রিপ্টের পাশের ফাইল"
      - "/home/rina/data.txt - current working directory-র ফাইল"
      - "/home/rina/project/data.txt - প্রজেক্টের root-এর ফাইল"
      - "তিনটি ফোল্ডারেই খোঁজে এবং প্রথম যেটি মেলে সেটি নেয়"
    explanation: relative path মেলানো হয় current working directory-র সাপেক্ষে - অর্থাৎ যে ফোল্ডার থেকে আপনি প্রোগ্রামটি চালু করেছেন - স্ক্রিপ্টের ফোল্ডারের সাপেক্ষে নয়। স্ক্রিপ্টের পাশে থাকা ফাইলের জন্য Path(__file__).parent / "data.txt" ব্যবহার করুন।
exercise:
  prompt: >
    তিনটি task `tasks.txt` ফাইলে লিখুন (প্রতি লাইনে একটি), তারপর ফাইলটি আবার পড়ে লাইনের সংখ্যা `3 tasks saved`
    আকারে প্রিন্ট করুন। শুরুর কোডটি সবকিছু এক লাইনে লিখে ফেলে।
  hint: task-গুলো newline অক্ষর "\n" দিয়ে join করুন, যাতে প্রতিটি task আলাদা লাইনে পড়ে।
---

## কেন এটা গুরুত্বপূর্ণ

প্রোগ্রাম শেষ হলেই ভেরিয়েবল হারিয়ে যায়। এক রান থেকে পরের রান পর্যন্ত কিছু মনে রাখতে এবং অন্য প্রোগ্রাম ও মানুষের সাথে
ডেটা আদান-প্রদান করতে প্রোগ্রাম ফাইল ব্যবহার করে: log, configuration, রিপোর্ট, export, আপলোড করা ডকুমেন্ট। automation
কাজের একটা বড় অংশ - "এই ছবিগুলোর নাম বদলে দাও", "এই 40টা রিপোর্ট এক করে দাও", "গত রাতের log থেকে সব error খুঁজে বের
করো" - আসলে ফাইল নিয়েই কাজ। অসাবধানে করলে ডেটা হারায় (ভুল mode-এ ফাইল খুললে সেটি মুছে যায়) অথবা অন্য মেশিনে গিয়ে কোড
ভেঙে পড়ে (হার্ড-কোড করা Windows path, ভুল টেক্সট encoding)।

## সহজ ব্যাখ্যা

**ফাইল খুললে** আপনি একটি ফাইল অবজেক্ট পান:

```python norun
with open("notes.txt", "r", encoding="utf-8") as f:
    content = f.read()
```

* `with` ব্লক শেষ হলে ফাইলটি **নিজে থেকেই বন্ধ হয়ে যায়** - error ঘটলেও। সবসময় এটি ব্যবহার করুন।
* টেক্সটের জন্য সবসময় `encoding="utf-8"` দিন। না দিলে পাইথন অপারেটিং সিস্টেমের default encoding ব্যবহার করে, যা
  Windows আর Linux-এ আলাদা, ফলে ইংরেজি ছাড়া অন্য ভাষার লেখা নষ্ট হয়ে যায়।

**Mode গুলো:**

| Mode | অর্থ | ফাইল থাকলে | ফাইল না থাকলে |
|---|---|---|---|
| `"r"` (default) | টেক্সট পড়া | শুরু থেকে পড়ে | `FileNotFoundError` |
| `"w"` | টেক্সট লেখা | **আগে সব মুছে ফেলে** | তৈরি হয় |
| `"a"` | টেক্সট যোগ করা (append) | শেষে লেখে | তৈরি হয় |
| `"x"` | শুধু নতুন তৈরি (exclusive create) | `FileExistsError` | তৈরি হয় |
| সাথে `"b"` যোগ করুন | binary (`"rb"`, `"wb"`) | ছবি, PDF, zip-এর জন্য | |

**পড়া:** `f.read()` সবকিছু একটি স্ট্রিং হিসেবে ফেরত দেয়; `for line in f:` একবারে একটি লাইন পড়ে (বিশাল ফাইলের জন্য
মেমোরি-বান্ধব); প্রতিটি লাইনে তার `"\n"` থেকে যায়, তাই `line.rstrip("\n")` বা `line.strip()` ব্যবহার করুন।

**লেখা:** `f.write(text)` আপনি যা দেন হুবহু তাই লেখে - `"\n"` নিজেকেই যোগ করতে হবে। `print(..., file=f)` একটি
সুবিধাজনক বিকল্প, এটি newline নিজেই যোগ করে।

**pathlib** হলো path সামলানোর আধুনিক উপায় (Python 3.4+, আজকাল এটিই প্রথম পছন্দ):

* `Path("data") / "2026" / "sales.csv"` অপারেটিং সিস্টেম অনুযায়ী সঠিক separator দিয়ে অংশগুলো জোড়া দেয়।
* `p.exists()`, `p.is_file()`, `p.is_dir()`, `p.name`, `p.stem`, `p.suffix`, `p.parent`।
* `p.read_text(encoding="utf-8")` এবং `p.write_text(text, encoding="utf-8")` এক কলেই পুরো ফাইল পড়ে বা লেখে।
* `p.mkdir(parents=True, exist_ok=True)` ফোল্ডার তৈরি করে; `p.iterdir()` ফোল্ডারের ভেতরে কী আছে দেখায়;
  `p.glob("*.csv")` প্যাটার্ন দিয়ে ফাইল খোঁজে; `p.unlink()` ফাইল মুছে ফেলে।

relative path মেলানো হয় **current working directory**-র সাপেক্ষে - অর্থাৎ যে ফোল্ডার থেকে প্রোগ্রামটি চালু করা হয়েছে,
সেটি সবসময় স্ক্রিপ্টের নিজের ফোল্ডার নাও হতে পারে। `Path.cwd()` দিয়ে সেটি দেখা যায়।

## বাস্তব জীবনের উপমা

ফাইল হলো লাইব্রেরির একটি খাতা। `open(..., "r")` মানে পড়ার জন্য খাতাটি ধার নেওয়া; `"a"` মানে পরের খালি পাতায় নোট যোগ
করার জন্য ধার নেওয়া; আর `"w"` মানে খাতাটি ধার নিয়ে লেখার আগে সব পাতা ছিঁড়ে ফেলা - একদম নতুন কপি দরকার হলে কাজের,
কিন্তু ভুল করে হয়ে গেলে সর্বনাশ। `with` ব্লক হলো লাইব্রেরির সেই নিয়ম, যাতে আপনি ঘর ছাড়ার সময় ধার নেওয়া প্রতিটি খাতা তাকে
ফিরে যায়, আপনি তাড়াহুড়ো করে বেরিয়ে গেলেও। আর `pathlib` হলো লাইব্রেরির ক্যাটালগ, যে জানে কোন তাক কোথায় - যেকোনো
শাখায়, সেখানকার নম্বর দেওয়ার পদ্ধতি যেমনই হোক।

## ছবিতে ব্যাখ্যা

```text
  working directory: /home/rina/project
  |
  |-- main.py
  `-- data/
      |-- notes.txt        Path("data") / "notes.txt"
      `-- archive/         Path("data/archive").mkdir(parents=True, exist_ok=True)

  with open(path, "a", encoding="utf-8") as f:
      f.write("new line\n")      <- file is open
                                 <- block ends -> file closed automatically
```

## কোড উদাহরণ

নিচের প্রোগ্রামটি নিজের ফাইলগুলো current ফোল্ডারেই তৈরি করে নেয়, তাই এটি যেকোনো জায়গায় চলবে:

```python
from pathlib import Path

folder = Path("diary")
folder.mkdir(exist_ok=True)

entry = folder / "2026-11-19.txt"
entry.write_text("Learned about files.\n", encoding="utf-8")

with open(entry, "a", encoding="utf-8") as f:
    f.write("Practised pathlib.\n")
    print("Wrote with print() too.", file=f)

print(entry.read_text(encoding="utf-8"), end="")

with open(entry, encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(f"{number}: {line.rstrip()}")

(folder / "2026-11-20.txt").write_text("Learned JSON.\n", encoding="utf-8")
for path in sorted(folder.glob("*.txt")):
    print(path.name, path.stat().st_size, "bytes")

missing = folder / "2020-01-01.txt"
try:
    missing.read_text(encoding="utf-8")
except FileNotFoundError:
    print("No entry for", missing.stem)

print("exists?", entry.exists(), "| suffix:", entry.suffix, "| parent:", entry.parent.name)
```

## ধাপে ধাপে বিশ্লেষণ

1. `folder.mkdir(exist_ok=True)` `diary` ফোল্ডারটি তৈরি করে, আর সেটি আগে থেকে থাকলেও কোনো অভিযোগ করে না।
2. `folder / "2026-11-19.txt"` একটি `Path` তৈরি করে। Windows-এ এটি `\` দিয়ে প্রিন্ট হয়, Linux-এ `/` দিয়ে - এ নিয়ে
   আপনাকে কখনো ভাবতে হবে না।
3. `write_text` এক লাইন লেখাসহ ফাইলটি তৈরি করে (বা আগে থাকলে তার উপর লিখে দেয়)।
4. `"a"` দিয়ে খুললে আরও দুটি লাইন শেষে যোগ হয়। `print(..., file=f)` স্ক্রিনের বদলে ফাইলে লেখে।
5. `read_text` পুরো কনটেন্ট ফেরত দেয়; `end=""` থাকায় বাড়তি একটি ফাঁকা লাইন আসে না, কারণ কনটেন্টের শেষে আগে থেকেই একটি
   newline আছে।
6. ফাইল অবজেক্টের উপর লুপ চালালে একবারে একটি লাইন পাওয়া যায়; `enumerate(f, start=1)` লাইন নম্বর দেয়।
7. `folder.glob("*.txt")` diary-র দুটো ফাইলই খুঁজে পায়; `sorted` থাকায় ক্রমটা নির্দিষ্ট থাকে; `stat().st_size` হলো
   byte-এ ফাইলের সাইজ।
8. যে ফাইল নেই সেটি পড়তে গেলে `FileNotFoundError` ওঠে, যা আমরা একটি বন্ধুসুলভ বার্তা দিয়ে সামলাই।
9. Path-এর property: `exists()`, `suffix` (`.txt`) এবং `parent` (`diary` ফোল্ডার)।

## আরেকটি উদাহরণ

diary-র উদাহরণে আমরা কয়েকটি নির্দিষ্ট লাইন লিখেছি। বাস্তবে বেশি দেখা যায় এমন কাজ হলো: একটি ছোট দোকান প্রতিটি অর্ডার
বছর/মাস অনুযায়ী সাজানো ফোল্ডারের ভেতরের একটি log ফাইলে যোগ করে, সেই log আবার পড়ে মোট হিসাব বের করে, এবং এমন একটি
রিপোর্ট লেখে যা আগে থেকে থাকা রিপোর্টের উপর **কখনোই** লিখবে না। এখানে লাগছে নেস্টেড ফোল্ডার, লুপের ভেতরে `"a"` mode,
প্রতিটি লাইন ভেঙে পড়া, এবং `"x"` mode।

```python
from pathlib import Path

base = Path("shop_data")
month = base / "2026" / "11"
month.mkdir(parents=True, exist_ok=True)       # creates shop_data/2026/11 in one go

log = month / "orders.log"
log.write_text("", encoding="utf-8")           # start every run with an empty log

for order_id, amount in [("A101", 450), ("A102", 1200), ("A103", 80)]:
    with open(log, "a", encoding="utf-8") as f:
        f.write(f"{order_id},{amount}\n")

total = 0
big_orders = []
with open(log, encoding="utf-8") as f:
    for line in f:
        order_id, amount = line.strip().split(",")
        total += int(amount)
        if int(amount) >= 400:
            big_orders.append(order_id)
print("total:", total, "| big orders:", big_orders)

report = base / "report.txt"
report.unlink(missing_ok=True)                 # remove the report of an earlier run
for attempt in (1, 2):
    try:
        with open(report, "x", encoding="utf-8") as f:
            f.write(f"total={total}\n")
        print("attempt", attempt, "- report created")
    except FileExistsError:
        print("attempt", attempt, "- report exists, not overwritten")

print(log.relative_to(base).as_posix(), "|", log.parent.name, "|", log.read_bytes()[:5])
```

এখানে নতুন যা আছে:

* `mkdir(parents=True, exist_ok=True)` না-থাকা parent ফোল্ডারগুলোও তৈরি করে দেয়। `parents=True` না দিলে কলটি
  `FileNotFoundError` দিয়ে ব্যর্থ হয়, কারণ `shop_data/2026` তখনো তৈরিই হয়নি।
* প্রতিটি অর্ডারের জন্য log ফাইলটি `"a"` দিয়ে খোলা হয়, এক লাইন লেখা হয়, তারপর আবার বন্ধ করা হয় - একটা একটা করে আসা ঘটনা
  বাস্তব প্রোগ্রাম ঠিক এভাবেই log করে। আগে যা লেখা হয়েছিল তার কিছুই হারায় না।
* ফাইল থেকে যা পড়া হয় সবই টেক্সট: `line.strip().split(",")` দুটি স্ট্রিং দেয়, তাই যোগ করার আগে `int(amount)` দরকার।
  আউটপুটের প্রথম লাইন হলো `total: 1730 | big orders: ['A101', 'A102']`।
* `"x"` mode শুধু তখনই সফল হয় যখন ফাইলটি নেই। দ্বিতীয় চেষ্টায় `FileExistsError` ওঠে, তাই প্রোগ্রাম প্রথমে
  `attempt 1 - report created` এবং তারপর `attempt 2 - report exists, not overwritten` প্রিন্ট করে।
  `unlink(missing_ok=True)` আগের রানের রয়ে যাওয়া রিপোর্টটি আগে মুছে ফেলে, আর রিপোর্ট না থাকলেও কোনো অভিযোগ করে না।
* শেষ লাইনটি প্রিন্ট করে `2026/11/orders.log | 11 | b'A101,'`: `relative_to` base ফোল্ডারের অংশটুকু কেটে বাদ দেয়,
  `as_posix()` সব অপারেটিং সিস্টেমেই `/` দেখায়, আর `read_bytes()` টেক্সটের বদলে কাঁচা **byte** ফেরত দেয় (`b'...'`
  খেয়াল করুন)।

## সাধারণ ভুলগুলো

* **`"a"` বোঝাতে গিয়ে `"w"` দিয়ে খোলা।** পুরোনো কনটেন্ট মুহূর্তেই শেষ। যেখানে কোনোভাবেই overwrite করা চলবে না,
  সেখানে `"x"` ব্যবহার করুন।
* **`encoding="utf-8"` দিতে ভুলে যাওয়া।** আপনার মেশিনে চলে, কিন্তু সহকর্মীর মেশিনে `UnicodeDecodeError` দিয়ে ব্যর্থ হয়।
* **newline দিতে ভুলে যাওয়া।** `f.write("a")` এর পরে `f.write("b")` লিখলে ফাইলে যায় `ab`।
* **ফাইল বন্ধ না করা** (`with` ছাড়া)। ডেটা ডিস্কে নাও পৌঁছাতে পারে, আর Windows ফাইলটি lock করে রাখে।
* **`+` আর হার্ড-কোড করা `\` দিয়ে path বানানো।** `Path` এবং `/` ব্যবহার করুন।
* **working directory-কে স্ক্রিপ্টের ফোল্ডার ধরে নেওয়া।** স্ক্রিপ্টের পাশে থাকা ফাইলের জন্য
  `Path(__file__).parent / "data.txt"` ব্যবহার করুন।
* **5 GB-র log ফাইলে `f.read()` চালানো।** এর বদলে লাইন ধরে ধরে লুপ চালান।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **লিখুন ও গুনুন।** `write_text` দিয়ে `colors.txt` ফাইলে `red`, `green`, `blue` এই তিনটি লাইন লিখুন, ফাইলটি আবার
   পড়ুন এবং তাতে কয়টি লাইন আছে প্রিন্ট করুন। *প্রত্যাশিত:* `3`।
2. **লুপে append।** `"w"` mode দিয়ে `steps.txt` তৈরি করুন, যাতে `start` লাইনটি থাকবে। তারপর একটি লুপে ফাইলটি তিনবার
   `"a"` দিয়ে খুলে `step 1`, `step 2`, `step 3` যোগ করুন। ফাইলটি পড়ে লাইনের সংখ্যা এবং শেষ লাইনটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `4` এবং `step 3`।
3. **খুঁজুন ও সামলান।** `box` নামে একটি ফোল্ডার তৈরি করুন, যাতে `a.txt`, `b.txt` এবং `c.md` ফাইল থাকবে (ভেতরে যা খুশি
   লিখুন)। শুধু `.txt` ফাইলগুলোর নাম সাজানো ক্রমে প্রিন্ট করুন, তারপর `box/missing.txt` পড়ার চেষ্টা করুন এবং প্রোগ্রাম
   ক্র্যাশ না করে যেন `not found` প্রিন্ট করে। *প্রত্যাশিত:* `a.txt`, `b.txt`, `not found`।

ফলাফল না মিললে লেখার ঠিক পরেই `path.read_text(encoding="utf-8")` প্রিন্ট করে দেখুন ফাইলে আসলে কী আছে - ফাইলের
বেশিরভাগ বাগই হয় ভুল mode, নয়তো বাদ পড়া `"\n"`।

## ছোট অ্যাসাইনমেন্ট

`log_tool.py` লিখুন, যা `logs/app.log` ফাইল তৈরি করবে এবং তাতে `INFO`, `WARNING` ও `ERROR` level-এর দশ লাইন নকল log
বার্তা থাকবে। তারপর ফাইলটি লাইন ধরে ধরে পড়ুন, কোন level-এর কয়টি লাইন আছে গুনুন, শুধু `ERROR` লাইনগুলো
`logs/errors.log` ফাইলে লিখুন, এবং একটি সারাংশ প্রিন্ট করুন। প্রোগ্রামটি দুইবার রান করুন: `"w"` দিলে `app.log`-এর কী হয়,
আর `"a"` দিলে কী হতো? `"x"` mode ব্যবহার করে এবং `FileExistsError` সামলে প্রোগ্রামটিকে এমন করুন যাতে সে `errors.log`
overwrite করতে রাজি না হয়।

## সারসংক্ষেপ

* `with open(path, mode, encoding="utf-8") as f:` ব্যবহার করুন - ফাইল নিজে থেকেই বন্ধ হয়।
* `"r"` পড়ে, `"w"` মুছে তারপর লেখে, `"a"` শেষে যোগ করে, `"x"` শুধু নতুন তৈরি করে; binary ডেটার জন্য `"b"` যোগ করুন।
* বড় ফাইল লাইন ধরে ধরে প্রসেস করতে ফাইল অবজেক্টের উপর লুপ চালান; শেষের newline ছেঁটে ফেলুন।
* `pathlib.Path` `/` দিয়ে path জোড়া দেয়, path পরীক্ষা করে, এবং `read_text`/`write_text` দিয়ে পুরো ফাইল পড়ে বা লেখে।
* relative path নির্ভর করে current working directory-র উপর; `FileNotFoundError` ভদ্রভাবে সামলান।
