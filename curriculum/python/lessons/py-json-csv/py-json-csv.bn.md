---
title: "JSON ও CSV - structured ডেটা পড়া ও লেখা"
objectives:
  - "json.dumps/loads ও json.dump/load দিয়ে Python অবজেক্ট ও JSON টেক্সটের মধ্যে রূপান্তর করা।"
  - "csv.reader ও csv.DictReader দিয়ে CSV ফাইল পড়া, এবং csv.writer ও DictWriter দিয়ে লেখা।"
  - "CSV-র টেক্সট মানগুলোকে সঠিক Python টাইপে রূপান্তর করা এবং খারাপ সারি সামলানো।"
  - "একটি CSV export-কে JSON সারাংশে পরিণত করা - একটি সাধারণ ডেটা প্রসেসিং কাজ।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "JSON boolean লেখে ছোট হাতের অক্ষরে, None লেখে null হিসেবে, আর সবসময় দ্বৈত উদ্ধৃতি ব্যবহার করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "JSON object হয় dict, array হয় list, আর সংখ্যা হয় int বা float।"
  - question: "`Tea,45.5,3` এর মতো একটি সারির জন্য csv.DictReader যে মানগুলো দেয় সেগুলো কোন টাইপের?"
    options:
      - "str, float, int - আপনাআপনি রূপান্তরিত"
      - "সবই str - সংখ্যাগুলো আপনাকেই রূপান্তর করতে হবে"
      - "bytes"
      - "header-এর উপর নির্ভর করে"
    explanation: "CSV হলো সাধারণ টেক্সট, তার কোনো টাইপ নেই। প্রতিটি ফিল্ড স্ট্রিং হিসেবে ফেরত আসে।"
  - question: "csv module-এর জন্য ফাইল খোলার সময় newline=\"\" দেওয়া উচিত কেন?"
    options:
      - "এতে ফাইল ছোট হয়"
      - "csv module লাইন ending নিজেই সামলায়; এটি না দিলে Windows-এ সারির মাঝে খালি লাইন আসতে পারে"
      - "এটি JSON-এর জন্য আবশ্যক"
      - "এটি header সারিটি সরিয়ে দেয়"
    explanation: "csv-র ডকুমেন্টেশন পড়া ও লেখা দুই ক্ষেত্রেই newline=\"\" সুপারিশ করে, যাতে উদ্ধৃতির ভেতরের newline ও \\r\\n ঠিকভাবে সামলানো যায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "উদ্ধৃতির ভেতরের কমাটি টেক্সটেরই অংশ, তাই সারিতে 3টি নয়, 2টি ফিল্ড। reader চারপাশের উদ্ধৃতিও সরিয়ে দেয়।"
  - question: "`json.loads(json.dumps({1: \"x\", \"t\": (1, 2)}))` কী রিটার্ন করে?"
    options:
      - "{1: 'x', 't': (1, 2)} - হুবহু আসল অবজেক্টটি"
      - "{'1': 'x', 't': [1, 2]} - key হয়ে গেছে স্ট্রিং আর tuple হয়ে গেছে list"
      - "integer key-র কারণে TypeError ওঠে"
      - "{1: 'x', 't': '(1, 2)'} - tuple হয়ে গেছে স্ট্রিং"
    explanation: "JSON object-এর key সবসময় স্ট্রিং, আর JSON-এ sequence-এর টাইপ একটিই, array। তাই JSON ঘুরে এলে সবসময় একই Python টাইপ ফেরত পাওয়া যায় না - ডেটা সেভ করে আবার লোড করার সময় এটি মনে রাখুন।"
exercise:
  prompt: >
    JSON টেক্সটটি parse করুন, লিস্টে "sql" নামে একটি নতুন skill যোগ করুন, এবং আপডেট করা অবজেক্টটি sorted key-সহ compact
    JSON হিসেবে প্রিন্ট করুন: `{"name": "Rina", "skills": ["python", "git", "sql"]}`।
  hint: "json.loads টেক্সটকে dict বানায়। profile[\"skills\"]-এ append করুন, তারপর json.dumps(profile, sort_keys=True)।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রোগ্রামগুলো সারাক্ষণ অন্য প্রোগ্রামের সাথে ডেটা আদান-প্রদান করে। দৈনন্দিন কাজে দুটি টেক্সট ফরম্যাটের রাজত্ব:
**JSON**, web API ও configuration ফাইলের ভাষা, আর **CSV**, যে ফরম্যাটে প্রতিটি spreadsheet, ব্যাংক ও সরকারি পোর্টাল
export করতে পারে। যে Python developer বিশ লাইনে একটি এলোমেলো CSV export-কে পরিষ্কার JSON রিপোর্টে বদলাতে পারেন, তিনি
প্রায় যেকোনো কোম্পানিতে সাথে সাথেই কাজে লাগেন - এটি সবচেয়ে প্রচলিত "ছোট automation" কাজগুলোর একটি, যা আপনাকে করতে
বলা হবে।

## সহজ ব্যাখ্যা

### JSON

JSON (JavaScript Object Notation) দেখতে প্রায় হুবহু Python-এর dict ও list-এর মতো। `json` module দুই দিকেই রূপান্তর করে:

| Python | JSON |
|---|---|
| `dict` | object `{...}` |
| `list`, `tuple` | array `[...]` |
| `str` | string (সবসময় দ্বৈত উদ্ধৃতি) |
| `int`, `float` | number |
| `True` / `False` | `true` / `false` |
| `None` | `null` |

* `json.dumps(obj)` -> JSON **স্ট্রিং**; `json.loads(text)` -> Python অবজেক্ট। (এখানে "s" মানে string।)
* `json.dump(obj, f)` একটি খোলা ফাইলে লেখে; `json.load(f)` ফাইল থেকে পড়ে।
* `indent=2` সুন্দর করে সাজিয়ে প্রিন্ট করে; `sort_keys=True` key সর্ট করে; `ensure_ascii=False` ইংরেজির বাইরের অক্ষর
  পাঠযোগ্য রাখে।
* অবৈধ JSON থেকে `json.JSONDecodeError` ওঠে (এটি `ValueError`-এর subclass)। `datetime` বা set-এর মতো অবজেক্ট ডিফল্টভাবে
  serialise করা যায় না - আগে রূপান্তর করুন (`d.isoformat()`, `list(s)`)।

### CSV

CSV (comma-separated values) হলো টেক্সট আকারে একটি টেবিল: প্রতি লাইনে একটি সারি, ফিল্ডগুলো কমা দিয়ে আলাদা, সাথে একটি
ঐচ্ছিক header সারি। যে ফিল্ডে কমা আছে সেটি উদ্ধৃতিতে মোড়ানো থাকে: `"Dhaka, Bangladesh"`। কখনো `line.split(",")` দিয়ে
CSV parse করবেন না - উদ্ধৃত ফিল্ড তা ভেঙে দেয়। `csv` module ব্যবহার করুন:

* `csv.reader(f)` প্রতিটি সারি দেয় **স্ট্রিংয়ের লিস্ট** হিসেবে।
* `csv.DictReader(f)` header সারি ব্যবহার করে প্রতিটি সারি দেয় **dict** হিসেবে - অনেক বেশি পাঠযোগ্য।
* `csv.writer(f).writerow([...])` এবং `csv.DictWriter(f, fieldnames=[...])` (`writeheader()` ও `writerow({...})` সহ) সারি
  লেখে, দরকার হলে উদ্ধৃতি যোগ করে।
* CSV ফাইল খুলুন `newline=""` ও `encoding="utf-8"` দিয়ে (অথবা Excel-এর BOM দিয়ে শুরু হওয়া export-এর জন্য `"utf-8-sig"`)।
* সবকিছু ফেরত আসে `str` হিসেবে: `int()`, `float()` দিয়ে রূপান্তর করুন, আর খারাপ মান থেকে সতর্ক থাকুন।

দুটি module-ই মেমরির টেক্সট নিয়েও কাজ করে: `csv.reader` লাইনের যেকোনো iterable নেয়, যেমন `text.splitlines()` বা
`sys.stdin`।

## বাস্তব জীবনের উপমা

CSV হলো ছাপানো spreadsheet: সারি আর কলাম, কোনো রং নেই, ফর্মুলা নেই, প্রতিটি ঘর কেবল কালি - quantity কলামের "3" যে একটি
সংখ্যা তা আপনাকেই জানতে হবে। JSON হলো ভেতরে ভেতরে অংশ থাকা একটি পূরণ করা ফর্ম: "Customer -> Address -> City"। Python-এর
`json` module একজন অনুবাদক যিনি সেই ফর্মকে Python dict ও list-এ বদলে দেন, আর `csv` module একজন সতর্ক টাইপিস্ট যিনি
জানেন উদ্ধৃতির ভেতরের কমা টেক্সটের অংশ, কলাম ভাগ নয়।

## ছবিতে ব্যাখ্যা

```text
  sales.csv (টেক্সট)                     Python                        summary.json (টেক্সট)
  ----------------                      ------                        -------------------
  product,city,qty      DictReader      {"product": "Tea",            {
  Tea,Dhaka,3          ----------->      "city": "Dhaka",   ---->       "Tea": 5,
  Tea,Sylhet,2                           "qty": "3"}   (str!)          "Coffee": 1
  Coffee,Dhaka,1                        রূপান্তর: int(row["qty"])      }
                                        dict-এ যোগফল করা              json.dump(..., indent=2)
```

## কোড উদাহরণ

প্রোগ্রামটি নিজের CSV ফাইল লেখে, আবার পড়ে, যোগফল করে এবং একটি JSON রিপোর্ট লেখে:

```python
import csv
import json
from collections import defaultdict
from pathlib import Path

rows = [
    {"product": "Tea", "city": "Dhaka", "qty": 3, "price": 45.5},
    {"product": "Coffee", "city": "Dhaka, Gulshan", "qty": 1, "price": 120},
    {"product": "Tea", "city": "Sylhet", "qty": 2, "price": 45.5},
]

csv_path = Path("sales.csv")
with open(csv_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["product", "city", "qty", "price"])
    writer.writeheader()
    writer.writerows(rows)

print(csv_path.read_text(encoding="utf-8"))

totals = defaultdict(float)
with open(csv_path, newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        totals[row["product"]] += int(row["qty"]) * float(row["price"])

report = {"currency": "BDT", "totals": dict(totals), "products": len(totals)}
Path("report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

loaded = json.loads(Path("report.json").read_text(encoding="utf-8"))
print(loaded["totals"]["Tea"], loaded["products"])
print(json.dumps(loaded, sort_keys=True))
```

## ধাপে ধাপে বিশ্লেষণ

1. `DictWriter`-এর কলামের নাম দরকার। `writeheader()` লেখে `product,city,qty,price`; `writerows` প্রতিটি dict কে একটি
   লাইন হিসেবে লেখে।
2. `Dhaka, Gulshan` শহরটিতে কমা আছে, তাই writer আপনাআপনি সেটিকে উদ্ধৃতিতে মোড়ায়: `Coffee,"Dhaka, Gulshan",1,120`।
   সাদামাটা `split(",")` এখানে পাঁচটি কলাম দেখত।
3. `newline=""` Python-কে নিজে থেকে লাইন ending অনুবাদ করা থেকে বিরত রাখে; csv module CSV standard অনুযায়ী `\r\n` দিয়ে
   সারি শেষ করে, আর পড়ার সময় সেগুলো ঠিকভাবে সামলায়।
4. `csv.DictReader(f)` header পড়ে এবং প্রতি সারিতে একটি করে dict দেয়। `row["qty"]` হলো **স্ট্রিং** `"3"`, তাই গুণ করার
   আগে `int` ও `float` দিয়ে রূপান্তর করি।
5. `defaultdict(float)` পণ্যভিত্তিক মোট জমায়: Tea `3 * 45.5 + 2 * 45.5 = 227.5`, Coffee `120.0`।
6. `json.dumps(report, indent=2)` একটি সুন্দর, মানুষের পড়ার উপযোগী JSON ডকুমেন্ট বানায়, যা আমরা `report.json`-এ সেভ করি।
7. `json.loads` দিয়ে আবার পড়লে একটি সাধারণ dict পাওয়া যায়, তাই `loaded["totals"]["Tea"]` হলো `227.5`।
8. শেষ লাইনটি sorted key-সহ compact JSON প্রিন্ট করে - নির্দিষ্ট (deterministic) আউটপুট টেস্ট ও diff-এর জন্য কাজে লাগে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রোগ্রামের নিজের লেখা পরিষ্কার একটি ফাইল পড়া হয়েছে। বাস্তব export এলোমেলো: একটি মান নেই, কেউ সংখ্যার
কলামে `abc` টাইপ করেছে। এবার CSV আসছে টেক্সট হিসেবে (যেমন web ফর্ম বা API থেকে আসত), খারাপ সারিগুলো import ক্র্যাশ না
করিয়ে আলাদা জমা হচ্ছে, আর ফলাফল একটি **নেস্টেড** JSON রিপোর্ট।

```python
import csv
import json

export = """name,city,amount
Rina,"Dhaka, Mirpur",1200
Tamim,Sylhet,abc
Sadia,Dhaka,850.50
Karim,Khulna,
"""

good, bad = [], []
for number, row in enumerate(csv.DictReader(export.splitlines()), start=2):
    try:
        row["amount"] = float(row["amount"])
        good.append(row)
    except ValueError:
        bad.append({"line": number, "name": row["name"], "value": row["amount"]})

summary = {
    "accepted": len(good),
    "rejected": bad,
    "total": sum(row["amount"] for row in good),
    "biggest": max(good, key=lambda row: row["amount"]),
}
text = json.dumps(summary, indent=2)
print(text)

again = json.loads(text)
print(again["biggest"]["city"], "|", again["rejected"][0]["line"], "|", again["rejected"][1]["value"] == "")

try:
    json.loads("{'name': 'Rina'}")
except json.JSONDecodeError as e:
    print("bad JSON:", e.msg)
```

এখানে নতুন যা আছে:

* `csv.DictReader(export.splitlines())` একটি স্ট্রিং থেকেই CSV পড়ে - কোনো ফাইল লাগে না। `enumerate(..., start=2)`
  প্রতিটি ডেটা সারির আসল লাইন নম্বর দেয়, কারণ লাইন 1 হলো header।
* `float("abc")` ও `float("")` দুটো থেকেই `ValueError` ওঠে। `try/except` লুপের **ভেতরে** বসানো, তাই একটি খারাপ সারি
  `bad`-এ লেখা হয় এবং লুপ চলতে থাকে; 2টি সারি গৃহীত ও 2টি বাতিল হয়।
* `summary`-তে dict-এর একটি লিস্ট এবং dict-এর ভেতরে dict আছে। `json.dumps` সেই নেস্টিং যেমন আছে তেমনই লেখে, তাই
  প্রিন্ট হওয়া রিপোর্টে থাকে `"accepted": 2`, `"total": 2050.5` এবং Rina-র একটি `"biggest"` অবজেক্ট, যার `"amount"`
  হলো `1200.0`।
* `json.loads`-এর পরে ধারাবাহিক ইনডেক্স দিয়ে কাঠামোর ভেতরে যান। লাইনটি প্রিন্ট করে `Dhaka, Mirpur | 3 | True`: উদ্ধৃত
  শহরের কমা অক্ষত আছে, প্রথম বাতিল সারিটি লাইন 3, আর Karim-এর খালি ফিল্ডটি ফেরত এসেছে `""` হিসেবে।
* একক উদ্ধৃতি Python-এর, JSON-এর নয়। `json.loads("{'name': 'Rina'}")` `JSONDecodeError` তোলে, আর শেষ লাইন
  `bad JSON: Expecting property name enclosed in double quotes`।

## সাধারণ ভুলগুলো

* **`dump`/`dumps` আর `load`/`loads` গুলিয়ে ফেলা।** `s` ওয়ালা সংস্করণগুলো স্ট্রিং নিয়ে কাজ করে; অন্যগুলো ফাইল নিয়ে।
* **JSON-এর বদলে Python repr লেখা।** `str(my_dict)` একক উদ্ধৃতি ও `True` দেয় - এটি বৈধ JSON নয়। `json.dumps` ব্যবহার করুন।
* **হাতে CSV লাইন ভাগ করা।** উদ্ধৃত কমা ও newline তা ভেঙে দেয়। `csv` ব্যবহার করুন।
* **CSV-র স্ট্রিং রূপান্তর করতে ভুলে যাওয়া।** `"3" * 2` হলো `"33"`, আর `"10" > "9"` হলো `False` (টেক্সট তুলনা)।
* **Windows-এ সারির মাঝে খালি লাইন** - আপনি `newline=""` দিতে ভুলেছেন।
* **একটি খারাপ সারিতে পুরো import ক্র্যাশ।** সারি ধরে রূপান্তরকে `try/except ValueError`-এ রাখুন, খারাপ সারি গুনুন বা লগ
  করুন, এবং চালিয়ে যান।
* **অসমর্থিত টাইপ serialise করা।** `json.dumps({"when": date.today()})` `TypeError` তোলে। স্ট্রিংয়ে রূপান্তর করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Round trip।** `{"name": "Rina", "langs": ["python", "sql"], "active": True}` কে `indent=2` দিয়ে JSON টেক্সটে
   বদলান, প্রিন্ট করুন, `json.loads` দিয়ে আবার লোড করুন এবং প্রথম ভাষা ও `active`-এর মান প্রিন্ট করুন।
   *প্রত্যাশিত:* শেষ লাইন `python True` (আর JSON টেক্সটে `true` ছোট হাতের অক্ষরে)।
2. **একটি কলামের যোগফল।** `item,qty` / `Pen,10` / `Book,3` / `Bag,2` (চারটি লাইন) CSV টেক্সটটি একটি স্ট্রিংয়ে রাখুন,
   `csv.DictReader(text.splitlines())` দিয়ে পড়ুন এবং মোট পরিমাণ প্রিন্ট করুন। *প্রত্যাশিত:* `15`।
3. **CSV থেকে JSON।** একই তিনটি সারি `csv.DictWriter` দিয়ে `stock.csv`-তে লিখুন, ফাইলটি আবার পড়ুন, প্রতিটি item থেকে
   তার `int` পরিমাণে যাওয়ার একটি dict বানান, এবং `json.dumps(..., sort_keys=True)` দিয়ে প্রিন্ট করুন।
   *প্রত্যাশিত:* `{"Bag": 2, "Book": 3, "Pen": 10}`।

অনুশীলন 2 যদি `1032` প্রিন্ট করে বা `TypeError` দেয়, তার মানে আপনি স্ট্রিং যোগ করেছেন - আগে প্রতিটি `qty` কে `int()`
দিয়ে রূপান্তর করুন।

## ছোট অ্যাসাইনমেন্ট

`name`, `class`, `math`, `english` সহ dict-এর একটি লিস্ট থেকে `students.csv` বানান (একটি সারিতে একটি নম্বর অনুপস্থিত
রাখুন)। `DictReader` দিয়ে পড়ুন, অবৈধ সারি বাদ দিয়ে সেগুলো জানান, প্রত্যেক ছাত্রের গড় ও প্রত্যেক ক্লাসের গড় হিসাব করুন, এবং
`indent=2` দিয়ে `results.json` লিখুন। তারপর `results.json` আবার লোড করে শীর্ষ ছাত্রের নাম প্রিন্ট করুন। বোনাস হিসেবে গড়
অনুযায়ী সাজানো (বেশিটি আগে) দ্বিতীয় একটি CSV `ranking.csv` লিখুন।

## সারসংক্ষেপ

* `json.dumps`/`loads` Python অবজেক্ট ও JSON স্ট্রিংয়ের মধ্যে রূপান্তর করে; `dump`/`load` কাজ করে ফাইল নিয়ে।
* JSON ম্যাপ হয় dict, list, str, int/float, True/False, None-এ; পাঠযোগ্য ও স্থিতিশীল আউটপুটের জন্য `indent` ও `sort_keys`
  ব্যবহার করুন।
* `newline=""` ও `encoding="utf-8"` দিয়ে `csv.DictReader`/`DictWriter` ব্যবহার করুন।
* CSV-র মান সবসময় স্ট্রিং - সারি ধরে ধরে রূপান্তর ও যাচাই করুন।
* একটি CSV-কে dict-এ যোগফল করে JSON হিসেবে লেখা বাস্তব automation-এর একটি মূল প্যাটার্ন।
