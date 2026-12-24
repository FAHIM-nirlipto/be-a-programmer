---
title: "টেস্টারদের জন্য পাইথন: Test Data, JSON এবং ফলাফল তুলনা"
objectives:
  - list, dict ও set দিয়ে expected ও actual ফলাফল দ্রুত ও নিখুঁতভাবে তুলনা করা।
  - standard library দিয়ে CSV ও JSON টেক্সট থেকে test data লোড করা এবং সঠিক type এ রূপান্তর করা।
  - তুলনার আগে স্ট্রিং normalise করা, এবং কখন normalise করলে আসল বাগ লুকিয়ে যায় তা জানা।
  - exception raise ও handle করা, যাতে ভাঙা test data ফাইল কাজের বার্তাসহ সশব্দে ফেল করে।
  - test helper গুলো ছোট রাখা, যা যাচাই করে সেই অনুযায়ী নাম দেওয়া, এবং লুকানো state থেকে মুক্ত রাখা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "expected - actual হলো যা থাকা উচিত ছিল কিন্তু নেই (missing); actual - expected হলো যা আছে কিন্তু থাকা উচিত ছিল না (unexpected)।"
  - question: এটি কী প্রিন্ট করে?
    explanation: JSON এর true পাইথনের True হয় এবং JSON এর null হয় None। এই mapping জানা থাকলে assertion ভুল type তুলনা করলে বুঝতে সুবিধা হয়।
  - question: "test data ফাইল পড়ার একটি helper `except Exception: pass` দিয়ে প্রতিটি exception ধরে একটি খালি list রিটার্ন করে। ঝুঁকিটা কী?"
    options:
      - "কিছুই না - error যত কম তত ভালো"
      - "ভাঙা বা অনুপস্থিত ফাইল চুপচাপ শূন্যটি test case তৈরি করে, ফলে কিছুই টেস্ট না করে suite সবুজ হয়ে যায়"
      - "টেস্ট ধীর হয়ে যায়"
      - "পাইথনে except Exception লেখা যায় না"
    explanation: গিলে ফেলা error ভাঙা setup কে মিথ্যা pass এ পরিণত করে। exception টিকে উপরে যেতে দিন, অথবা ফাইল ও লাইনের নাম সহ আরও পরিষ্কার একটি raise করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: strip() চারপাশের space সরায় এবং lower() case এর পার্থক্য মুছে দেয়, তাই normalise করা মান মেলে কিন্তু কাঁচা মান মেলে না।
  - question: QA টিম test data টেস্ট ফাংশনের ভেতরে না রেখে CSV বা JSON ফাইলে রাখে কেন?
    options:
      - "পাইথন কোডের ভেতরে ডেটা রাখতে পারে না"
      - "নতুন case যোগ করা হয়ে যায় একটি ডেটার পরিবর্তন যা যে কেউ review করতে পারেন, আর একই ডেটা একাধিক টেস্ট বা tool চালাতে পারে"
      - "ফাইল টেস্ট দ্রুত চালায়"
      - "এতে ডেভেলপারদের থেকে ডেটা লুকানো যায়"
    explanation: টেস্ট লজিক থেকে ডেটা আলাদা রাখলে boundary ও negative case যোগ ও review করা সহজ হয়, আর একই row গুলো pytest, Postman বা load test এ দেওয়া যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: স্ট্রিং তুলনা হয় অক্ষর ধরে ধরে, আর "1" আসে "9" এর আগে। তুলনার আগে CSV র মানগুলো সংখ্যায় রূপান্তর করুন।
  - question: API সঠিক record গুলোই ফেরত দেয় কিন্তু ভিন্ন ক্রমে, আর ক্রম requirement এর অংশ নয়। কীভাবে তুলনা করবেন?
    options:
      - "দুটি list == দিয়ে তুলনা করে failure রিপোর্ট করা"
      - "দুই পাশের জন্যই id কে key করে dict বানিয়ে record ধরে ধরে তুলনা করা"
      - "শুধু record এর সংখ্যা তুলনা করা"
      - "দুটি list কেই একটি লম্বা স্ট্রিংয়ে বদলে ফেলা"
    explanation: id দিয়ে record খুঁজলে ক্রম উপেক্ষিত হয়, তবু missing, unexpected ও বদলে যাওয়া record ধরা পড়ে।
exercise:
  prompt: >
    দুটি dict এর জন্য `diff_fields(expected, actual)` সম্পূর্ণ করুন। সমস্যার একটি list রিটার্ন করুন: শুধু expected এ থাকা key
    র জন্য `<key>: missing`, মান আলাদা হলে `<key>: expected <e!r>, got <a!r>`, আর শুধু actual এ থাকা key র জন্য
    `<key>: unexpected field` (অন্যগুলোর পরে, actual এর ক্রমে)।
  hint: "আগে expected.items() এর উপর লুপ চালান (missing বা ভিন্ন), তারপর actual এর উপর লুপ চালিয়ে expected এ নেই এমন key রিপোর্ট করুন। f-string এ !r ব্যবহার করুন যাতে '7' এর quote দেখা যায়।"
---

## কেন এটা গুরুত্বপূর্ণ

pytest, Selenium আর Playwright এর মতো automation tool আপনাকে টেস্টিংয়ের *যান্ত্রিক অংশ* দেয়: browser চালানো, রিকোয়েস্ট
পাঠানো, failure রিপোর্ট করা। মাঝখানের বাকি সবটুকু সাধারণ প্রোগ্রামিং। আপনি test data র row পড়েন, লেখাকে সংখ্যায় বদলান,
200টি expected record এর সাথে API র ফেরত দেওয়া ডেটা মেলান, আর পার্থক্যটা এক লাইনে পরিষ্কার করে বোঝান। যে টেস্টার
collection, স্ট্রিং, JSON আর exception এ স্বচ্ছন্দ, তিনি ছোট, বিশ্বাসযোগ্য ও সহজে ডিবাগ করা যায় এমন suite লেখেন। যিনি নন,
তার হাতে জমে copy-paste করা টেস্ট, `print` এ ভরা, যেগুলো ছুঁতে কেউ সাহস করে না।

এই লেসনে আছে একজন টেস্টারের প্রতিদিনের পাইথন। পরের লেসনে একই ধারণাগুলো জাভায় দেখানো হবে।

## সহজ ব্যাখ্যা

চারটি building block দিয়েই বেশিরভাগ automation কোড চলে:

| দরকার | পাইথনের tool | উদাহরণ |
|---|---|---|
| পরপর কিছু case | `list` | CSV ফাইল থেকে পড়া row |
| key দিয়ে কিছু খোঁজা | `dict` | API রেসপন্স থেকে `{student_id: record}` |
| "কী বাদ পড়ল / কী বাড়তি?" | `set` | `expected_ids - actual_ids` |
| নির্দিষ্ট গঠনের record | `@dataclass(frozen=True)` | `Student(id=1, email=..., grade=9)` যা `==` দিয়ে তুলনা করা যায় |

এগুলোর পাশাপাশি তিনটি দক্ষতা লাগে:

* **ডেটা পড়া**: `csv.DictReader` প্রতিটি row কে header অনুযায়ী key ওয়ালা dict বানায়; `json.loads` JSON টেক্সটকে dict ও
  list বানায়। CSV থেকে সব মান আসে **স্ট্রিং** হিসেবে, তাই `int(...)` দিয়ে রূপান্তর করুন এবং error সামলান।
* **Normalise করা**: `strip()`, `lower()`, যেসব list এর ক্রম গুরুত্বহীন সেগুলো sort করা। requirement যা গুরুত্বহীন বলে শুধু
  তা-ই normalise করুন। spec যদি বলে email ছোট হাতের অক্ষরে সংরক্ষিত হয়, তাহলে API থেকে আসা মিশ্র case এর email একটি বাগ,
  আর টেস্টে lower-case করে ফেললে সেই বাগ লুকিয়ে যাবে।
* **Exception**: test data তে সমস্যা থাকলে রান থামা উচিত `grades.csv line 4: grade 'ten' is not a number` এর মতো বার্তা
  দিয়ে, চুপচাপ খালি list দিয়ে নয়।

## বাস্তব জীবনের উপমা

গুদামের stock মিলানোর কথা ভাবুন। কর্মীর হাতে আছে delivery note (expected) আর তাকে আছে বাক্সগুলো (actual)। ভালো কর্মী দুটো
তালিকা উপর থেকে নিচ পর্যন্ত পড়ে আশা করেন না যে লাইনগুলো মিলে যাবে। তিনি product code ধরে টিক দেন: কোন code note এ আছে
কিন্তু তাকে নেই, কোন বাক্স অর্ডার ছাড়াই এসেছে, আর কোন code মিলছে কিন্তু পরিমাণ ভুল। set প্রথম দুটি উত্তর সাথে সাথে দেয়;
code কে key করা dict দেয় তৃতীয়টি।

## কোড উদাহরণ

expected ডেটা আসে CSV ফাইল থেকে (যেকোনো জায়গায় চালানোর জন্য এখানে inline স্ট্রিং); actual ডেটা আসে JSON API রেসপন্স থেকে।
প্রোগ্রামটি প্রতিটি পার্থক্য রিপোর্ট করে।

```python
import csv
import io
import json
from dataclasses import dataclass

TEST_DATA = """id,email,grade
1,rina@example.org,9
2,arif@example.org,10
3,mitu@example.org,7
"""

API_RESPONSE = """[{"id": 1, "email": "rina@example.org", "grade": 9},
 {"id": 2, "email": " arif@example.org", "grade": 11},
 {"id": 4, "email": "joy@example.org", "grade": 8}]"""


@dataclass(frozen=True)
class Student:
    id: int
    email: str
    grade: int


class TestDataError(Exception):
    """Raised when the test data itself is broken."""


def load_expected(text):
    students = {}
    for line_no, row in enumerate(csv.DictReader(io.StringIO(text)), start=2):
        try:
            student = Student(int(row["id"]), row["email"].strip(), int(row["grade"]))
        except (ValueError, KeyError) as e:
            raise TestDataError(f"test data line {line_no}: {e}") from e
        students[student.id] = student
    return students


def load_actual(text):
    items = json.loads(text)
    return {s["id"]: Student(s["id"], s["email"].strip(), s["grade"]) for s in items}


def compare(expected, actual):
    problems = [f"missing student {i}" for i in sorted(expected.keys() - actual.keys())]
    problems += [f"unexpected student {i}" for i in sorted(actual.keys() - expected.keys())]
    for i in sorted(expected.keys() & actual.keys()):
        if expected[i] != actual[i]:
            problems.append(f"student {i}: expected {expected[i]}, got {actual[i]}")
    return problems


for problem in compare(load_expected(TEST_DATA), load_actual(API_RESPONSE)):
    print(problem)

try:
    load_expected("id,email,grade\n5,nila@example.org,ten\n")
except TestDataError as e:
    print("setup error:", e)
```

## ধাপে ধাপে বিশ্লেষণ

1. `csv.DictReader` header একবার পড়ে এবং প্রতিটি row দেয় `{"id": "1", "email": ..., "grade": "9"}` আকারে। প্রতিটি মান
   স্ট্রিং, তাই `int(...)` সংখ্যার কলামগুলো রূপান্তর করে।
2. `enumerate(..., start=2)` ফাইলের লাইন নম্বরের হিসাব রাখে (লাইন 1 হলো header), যাতে error message ঠিক সেই row দেখাতে
   পারে।
3. `Student` একটি frozen dataclass। এটি বিনা পরিশ্রমে `==` ও পাঠযোগ্য `repr` পায়, তাই mismatch লাইনটি কোনো বাড়তি কোড
   ছাড়াই প্রিন্ট করে `Student(id=2, email='arif@example.org', grade=10)`।
4. API ফেরত দিয়েছিল সামনে space সহ `" arif@example.org"`। দুই loader ই `strip()` কল করে, কারণ টিম ঠিক করেছে চারপাশের
   space এখানে গুরুত্বহীন - তাই শিক্ষার্থী 2 এর আসল পার্থক্য শুধু grade।
5. `expected.keys() - actual.keys()` set difference এর মতো আচরণ করে: শিক্ষার্থী 3 missing, শিক্ষার্থী 4 unexpected। `&`
   দেয় দুই পাশেই থাকা id গুলো, যেগুলো ফিল্ড ধরে ধরে তুলনা করা হয়।
6. `sorted(...)` রিপোর্টের ক্রম স্থির রাখে। যে রিপোর্টের ক্রম রান থেকে রানে বদলায়, CI তে তা diff করা কঠিন।
7. খারাপ row `ten` থেকে `ValueError` ওঠে; `load_expected` সেটিকে লাইন নম্বরসহ `TestDataError` এ মোড়ে, আর `from e` আসল
   কারণটি traceback এ রেখে দেয়। রানটি প্রিন্ট করে
   `setup error: test data line 2: invalid literal for int() with base 10: 'ten'`।

## আরেকটি উদাহরণ

একটি list endpoint এমন row ফেরত দিতে পারে যেগুলো আলাদাভাবে ঠিক দেখালেও **একসাথে** ভুল: একই id দুবার, কিংবা একই email
ভিন্ন বড়-ছোট অক্ষরে সংরক্ষিত। এই যাচাইটি duplicate খোঁজে এবং JSON এর `null` ও সামলায়।

```python
import json
from collections import Counter

RESPONSE = """{"content": [
  {"id": 1, "email": "rina@example.org", "tags": ["new"]},
  {"id": 2, "email": "Rina@example.org", "tags": []},
  {"id": 3, "email": "arif@example.org", "tags": null},
  {"id": 3, "email": "mitu@example.org", "tags": ["new", "paid"]}
]}"""

rows = json.loads(RESPONSE)["content"]


def duplicates(values):
    return sorted(value for value, count in Counter(values).items() if count > 1)


print("duplicate ids:", duplicates(r["id"] for r in rows))
print("duplicate emails (raw):", duplicates(r["email"] for r in rows))
print("duplicate emails (ignoring case):", duplicates(r["email"].lower() for r in rows))

tag_count = Counter(tag for r in rows for tag in (r["tags"] or []))
print("tags:", dict(tag_count))
print("rows with null tags:", [r["id"] for r in rows if r["tags"] is None])
```

এখানে নতুন যা আছে:

* `Counter` গোনে প্রতিটি মান কতবার এসেছে; 1 এর বেশি গণনাগুলো রাখলেই duplicate পাওয়া যায়।
* আউটপুট শুরু হয় `duplicate ids: [3]` ও `duplicate emails (raw): []` দিয়ে, কিন্তু case উপেক্ষা করলে পাওয়া যায়
  `['rina@example.org']`। এটি defect কিনা তা নির্ভর করে email নিয়ে requirement কী বলে তার উপর।
* `r["tags"] or []` `null` (পাইথনের `None`) কে খালি list বানিয়ে দেয়, তাই লুপ ক্র্যাশ করে না।
* শেষ লাইনগুলো `tags: {'new': 2, 'paid': 1}` ও `rows with null tags: [3]`। খালি list আর `null` আলাদা উত্তর, তাই contract
  list দেওয়ার কথা বললে `null` টি রিপোর্ট করুন।

## সাধারণ ভুলগুলো

* **ক্রম গুরুত্বহীন হলেও list তুলনা করা।** `[1, 2] == [2, 1]` হলো `False`। set ব্যবহার করুন বা আগে sort করুন - তবে শুধু যখন
  requirement বলে ক্রম অপ্রাসঙ্গিক। API যদি "নাম অনুযায়ী সাজানো" এর প্রতিশ্রুতি দেয়, তাহলে ক্রমটি টেস্ট করুন।
* **CSV র মান যে স্ট্রিং তা ভুলে যাওয়া।** `"10" > "9"` হলো `False`, কারণ স্ট্রিং তুলনা হয় অক্ষর ধরে ধরে। সংখ্যা তুলনার
  আগে রূপান্তর করুন।
* **normalise করে বাগ মুছে ফেলা।** actual মানকে lower-case, trim বা round করলে ঠিক সেই defect টিই লুকিয়ে যেতে পারে যা
  টেস্টের খুঁজে পাওয়ার কথা। spec যা গুরুত্বহীন বলে শুধু তা-ই normalise করুন।
* helper এ **`except Exception: pass`**। এটি ভাঙা ডেটা ফাইলকে এমন suite এ পরিণত করে যা চুপচাপ কিছুই টেস্ট করে না।
* **ভাগ করা পরিবর্তনযোগ্য state**, যেমন module-level একটি list যেখানে helper গুলো যোগ করতে থাকে। দ্বিতীয় টেস্ট প্রথমটির
  ফেলে যাওয়া জিনিস দেখে। বরং নতুন মান রিটার্ন করুন।
* **উদ্দেশ্য লুকানো helper নাম**, যেমন `check1()`। যে নিয়ম যাচাই করে সেই অনুযায়ী নাম দিন:
  `assert_page_is_consistent(body)`।

## নিজে চেষ্টা করুন

তিনটি ছোট script।

1. **Missing আর unexpected।** `expected = {"a", "b", "c"}` ও `actual = {"b", "c", "d"}` নিয়ে দুটি পার্থক্য sorted list
   হিসেবে প্রিন্ট করুন। *প্রত্যাশিত:* `['a']` এবং `['d']`।
2. **CSV পড়ুন।** `"name,marks\nrina,80\narif,35\nmitu,40\n"` টেক্সট থেকে অন্তত 40 marks ওয়ালা row গুনুন।
   *প্রত্যাশিত:* `2`।
3. **সশব্দে ফেল করুন।** `to_int(text, line_no)` লিখুন যা পরিষ্কার বার্তাসহ `ValueError` raise করে, এবং `"ten"` ও `3` দিয়ে
   কল করুন। *প্রত্যাশিত:* error message হবে `line 3: 'ten' is not a number`।

দুটো জিনিস দেখতে এক অথচ তুলনা বলছে আলাদা - এমন হলে `repr` দিয়ে মানটি প্রিন্ট করুন।

## ছোট অ্যাসাইনমেন্ট

আপনার জানা যেকোনো টেবিলের (students, products, orders) কয়েকটি row একটি CSV ফাইলে export করুন এবং "API যা ফেরত দিল" তার
একটি JSON ফাইল লিখুন, যাতে থাকবে একটি missing record, একটি বাড়তি record, একটি ভুল ফিল্ড এবং একটি পার্থক্য যা উপেক্ষা করা
উচিত (বাড়তি space)। `csv` ও `json` দিয়ে দুটি ফাইল লোড করে id দিয়ে তুলনা করে একটি স্থির রিপোর্ট প্রিন্ট করে এমন script
লিখুন। তারপর ইচ্ছা করে CSV ভাঙুন (সংখ্যার কলামে একটি অক্ষর) এবং নিশ্চিত করুন error এ লাইনের নাম আসছে।

## সারসংক্ষেপ

* list রাখে case, dict key দিয়ে record খোঁজে, set এক expression এই উত্তর দেয় "বাদ পড়ল নাকি বাড়তি?"।
* `csv.DictReader` ও `json.loads` দিয়ে বেশিরভাগ test data সামলানো যায়; রূপান্তর না করা পর্যন্ত CSV র মান স্ট্রিং।
* frozen dataclass বাড়তি কোড ছাড়াই record কে equality ও পাঠযোগ্য আউটপুট দেয়।
* requirement যা গুরুত্বহীন বলে শুধু তা-ই normalise করুন, নইলে আসল defect লুকিয়ে ফেলবেন।
* ভাঙা test data ফাইলের লাইনসহ পরিষ্কার exception তুলবে, কখনো খালি সবুজ রান তৈরি করবে না।
