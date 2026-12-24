---
title: ডিবাগিং - Traceback, pdb এবং VS Code Debugger
objectives:
  - traceback নিচ থেকে উপরের দিকে পড়ে কোন লাইন কেন fail করল তা খুঁজে বের করা।
  - নিয়মতান্ত্রিক ডিবাগিং প্রক্রিয়া অনুসরণ করা - reproduce, isolate, hypothesise, verify।
  - "breakpoint() এবং pdb এর n, s, c, p, pp, l, w, u, d ও q কমান্ড ব্যবহার করা।"
  - VS Code debugger এ breakpoint বসানো, কোড ধাপে ধাপে চালানো এবং ভেরিয়েবল পরিদর্শন করা।
quiz:
  - question: পাইথনের traceback কোথা থেকে পড়া শুরু করা উচিত?
    options:
      - "সবার উপরের লাইন, 'Traceback (most recent call last)' থেকে"
      - শেষ লাইন (exception এর ধরন ও message) থেকে, তারপর ঠিক তার উপরের frame গুলো
      - মাঝখান থেকে
      - শুধু ফাইলের নামগুলোই গুরুত্বপূর্ণ
    explanation: শেষ লাইন বলে কী ভুল হয়েছে; তার উপরের শেষ frame বলে কোথায়। আরও উপরের frame গুলো দেখায় আপনি সেখানে কীভাবে পৌঁছালেন।
  - question: pdb তে n (next) আর s (step) এর পার্থক্য কী?
    options:
      - কোনো পার্থক্য নেই
      - n বর্তমান লাইন চালিয়ে একই ফাংশনের পরের লাইনে থামে; s বর্তমান লাইনে কল করা ফাংশনের ভেতরে ঢোকে
      - n প্রোগ্রাম আবার শুরু করে, s থামিয়ে দেয়
      - s বর্তমান লাইনটি না চালিয়েই বাদ দেয়
    explanation: কোনো কলের গভীরে যেতে s, একই স্তরে থাকতে n, আর পরের breakpoint পর্যন্ত চলতে c ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: খারাপ মানটি repr দিয়ে রিপোর্ট করা হয়, ফলে লুকানো স্পেস বা উদ্ধৃতিচিহ্ন দেখা যায়, তারপর লুপ চলতে থাকে।
  - question: পাইথন 3.7+ এ breakpoint() কল করলে কী হয়?
    options:
      - একটি exception ওঠে
      - প্রোগ্রাম থেমে যায় এবং সেই লাইনে debugger (ডিফল্টে pdb) খোলে
      - সব ভেরিয়েবল প্রিন্ট করে বেরিয়ে যায়
      - VS Code এ না চালালে কিছুই হয় না
    explanation: breakpoint() sys.breakpointhook কল করে, যা pdb চালু করে - যদি না PYTHONBREAKPOINT এটি বদলে দেয় বা বন্ধ করে (PYTHONBREAKPOINT=0)।
  - question: "একটি traceback শেষ হয়েছে `KeyError: 'email'` দিয়ে। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - email ভেরিয়েবলটি None
      - একটি dict কে 'email' key দিয়ে index করা হয়েছে, কিন্তু তাতে এমন কোনো key নেই
      - প্রোগ্রামের memory শেষ হয়ে গেছে
      - email.py ফাইলটি পাওয়া যাচ্ছে না
    explanation: KeyError মানে dictionary তে key নেই। dict এর আসল key গুলো দেখুন (print(d.keys())) - প্রায়ই বানান বা ছোট-বড় হাতের অক্ষরের পার্থক্য থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: ডিফল্ট লিস্টটি একবারই তৈরি হয়, ফাংশন define করার সময়, তাই দুটি কল একই লিস্ট ভাগ করে। প্রতি কলে id(basket) প্রিন্ট করলে শেয়ার করা অবজেক্টটি ধরা পড়ত।
  - question: 10,000 লাইনের একটি ইনপুট ফাইলে একটি ফাংশন ভুল যোগফল দেয়, কোনো traceback নেই। সবচেয়ে কার্যকর প্রথম পদক্ষেপ কী?
    options:
      - ফাংশনটি একেবারে নতুন করে লেখা
      - ইনপুট ছোট করা, যেমন বারবার অর্ধেক করে, যতক্ষণ না অল্প কয়েকটি লাইনেই ভুল ফলাফল দেখা যায়
      - পুরো ফাংশনটি try/except দিয়ে মুড়ে দেওয়া
      - পুরো প্রোগ্রামের প্রতিটি লাইনের পরে print বসানো
    explanation: fail করে এমন খুব ছোট ইনপুট কারণটি দৃশ্যমান করে এবং সেটিই তৈরি টেস্ট হয়ে যায়। অর্ধেক করতে করতে প্রায় 14 বারেই খারাপ লাইনটি পাওয়া যায়।
exercise:
  prompt: >
    ফাংশনটির গ্রাহক প্রতি গড় অর্ডার মূল্য ফেরত দেওয়ার কথা, কিন্তু এটি crash করে। error পড়ুন, বাগটি খুঁজুন এবং ঠিক
    করুন (শুধু exception ধরে ফেলবেন না)। প্রোগ্রামকে অবশ্যই `{'rina': 150.0, 'tamim': 80.0}` প্রিন্ট করতে হবে।
  hint: traceback শেষ হয় counts এর লাইনে KeyError দিয়ে। counts শুরুতে খালি - totals এর লাইনটি একই সমস্যা কীভাবে এড়াল?
---

## কেন এটা গুরুত্বপূর্ণ

পেশাদার ডেভেলপাররা সময়ের বড় একটি অংশ ব্যয় করেন নতুন কোড লিখতে নয়, বরং বিদ্যমান কোড কেন অপ্রত্যাশিত কিছু করছে তা
বের করতে। যে জুনিয়র একটি বাগে সারাদিন আটকে থাকেন আর যিনি বিশ মিনিটে ঠিক করে ফেলেন, তাঁদের পার্থক্য খুব কমই
বুদ্ধিমত্তায় - পার্থক্যটা **পদ্ধতিতে**: error ঠিকভাবে পড়া, সমস্যাটি reproduce করা, একটি অনুমান দাঁড় করানো এবং সঠিক
টুল দিয়ে তা যাচাই করা।

পাইথন আপনাকে চমৎকার সূত্র দেয়: বিস্তারিত traceback (3.11 থেকে `^^^^` চিহ্নসহ), standard library তে একটি
interactive debugger (`pdb`) এবং প্রথম সারির editor debugger। এই লেসনে আপনি তিনটিই ব্যবহার করতে শিখবেন।

## সহজ ব্যাখ্যা

**Traceback পড়া।** কোনো exception ধরা না পড়লে, যে ফাংশন কলের শৃঙ্খল ধরে সেটি ঘটেছে পাইথন তা প্রিন্ট করে।

```text
Traceback (most recent call last):
  File "report.py", line 14, in <module>          <- 3. যেখান থেকে শুরু (আপনার স্ক্রিপ্ট)
    print(build_report(rows))
          ~~~~~~~~~~~~^^^^^^
  File "report.py", line 9, in build_report      <- 2. যে ফাংশন চলছিল
    total += row["price"] * row["qty"]
             ~~~^^^^^^^^^^
KeyError: 'price'                                <- 1. এটি আগে পড়ুন: কী ভুল হয়েছে
```

**নিচ থেকে উপরে** পড়ুন: শেষ লাইন হলো exception এর ধরন ও message; ঠিক তার উপরের frame হলো সঠিক লাইনটি; আরও আগের
frame গুলো দেখায় কে কাকে কল করেছে। library এর ভেতরের (`site-packages`) frame সাধারণত দোষী নয় - **আপনার** কোডের শেষ
frame টি খুঁজুন।

**ডিবাগিং লুপ।**

1. সবচেয়ে ছোট ইনপুট দিয়ে নির্ভরযোগ্যভাবে **reproduce** করুন।
2. error এবং fail করা লাইনের আশপাশের কোড **পড়ুন**।
3. **অনুমান করুন**: "আমার মনে হয় `row` তে `price` key নেই, কারণ CSV এর header এ লেখা `Price`।"
4. প্রমাণ দিয়ে **যাচাই করুন**: একটি `print(repr(...))`, একটি log লাইন, বা debugger। এলোমেলোভাবে কোড বদলাবেন না।
5. মূল কারণটি **ঠিক করুন**, তারপর একটি টেস্ট যোগ করুন যাতে এটি আর ফিরে না আসে।

## বাস্তব জীবনের উপমা

ডাক্তার আন্দাজে ওষুধ লেখেন না। তিনি জিজ্ঞেস করেন কোথায় ব্যথা (exception message), সেই জায়গাটি পরীক্ষা করেন (fail করা
লাইন), নিজের ধারণা নিশ্চিত করতে একটি test দেন (একটি print বা breakpoint), আর তারপরই কারণটির চিকিৎসা করেন - শুধু
উপসর্গের নয়। crash কে `try/except: pass` দিয়ে মুড়ে দেওয়া মানে ভাঙা পায়ে ব্যথার ওষুধ দেওয়া: অভিযোগ থামে, ক্ষতি চলতে
থাকে।

## কোড উদাহরণ

ছোট একটি বাগ শিকার। ফাংশনটির প্রতি লাইনের শব্দ গোনার কথা, কিন্তু মোট সংখ্যা ভুল আসে:

```python
def count_words(lines):
    counts = []
    for line in lines:
        words = line.split(" ")          # suspicious: what about double spaces?
        counts.append(len(words))
    return counts


text = ["hello world", "one  two", ""]
result = count_words(text)
print(result)                            # expected [2, 2, 0]

# Step 1 - verify with evidence instead of guessing
for line in text:
    print(repr(line), "->", line.split(" "))

# Step 2 - the fix: split() with no argument splits on any whitespace and drops empty strings
print([len(line.split()) for line in text])
```

প্রমাণ দেখায় `'one  two'.split(" ")` ফেরত দেয় `['one', '', 'two']` এবং `''.split(" ")` ফেরত দেয় `['']`।

interactive debugger ব্যবহার - একটি `breakpoint()` যোগ করে ফাইলটি টার্মিনালে চালান:

```python norun
def count_words(lines):
    counts = []
    for line in lines:
        breakpoint()                    # execution pauses here, a (Pdb) prompt appears
        words = line.split(" ")
        counts.append(len(words))
    return counts
```

```text
(Pdb) p line                 একটি expression প্রিন্ট       -> 'one  two'
(Pdb) n                      এই লাইন চালিয়ে পরের লাইনে থামো
(Pdb) pp words               সুন্দর করে প্রিন্ট             -> ['one', '', 'two']
(Pdb) l                      বর্তমান লাইনের আশপাশের source দেখাও
(Pdb) w                      কোথায় আছি: call stack দেখাও
(Pdb) u / d                  caller দেখতে stack এ উপরে / নিচে যাও
(Pdb) s                      এই লাইনের ফাংশন কলের ভেতরে ঢোকো
(Pdb) b 12                   12 নম্বর লাইনে breakpoint বসাও
(Pdb) c                      পরের breakpoint পর্যন্ত চলো
(Pdb) q                      debugger থেকে বের হও (প্রোগ্রাম থেমে যায়)
```

কোড না বদলেও যেকোনো স্ক্রিপ্ট debugger এর অধীনে চালাতে পারেন: `python -m pdb report.py`, অথবা crash এর পরে fail করা
frame এ যেতে `python -i report.py` চালিয়ে তারপর `import pdb; pdb.pm()`।

**VS Code debugger।** Python extension ইনস্টল করুন, ফাইল খুলুন, লাইন নম্বরের বাঁ পাশের gutter এ ক্লিক করে লাল
breakpoint বিন্দু বসান এবং **F5** চাপুন ("Python File" বেছে নিন)। তারপর **F10** দিয়ে step over, **F11** দিয়ে step into,
**Shift+F11** দিয়ে step out, **F5** দিয়ে continue। *Variables* প্যানেল local ভেরিয়েবল দেখায়, *Watch* expression এর মান
বের করে, আর *Debug Console* থেকে থেমে থাকা frame এ পাইথন চালানো যায়। বারবার একইভাবে চালাতে VS Code একটি
configuration সংরক্ষণ করে:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Run report.py with sample data",
      "type": "debugpy",
      "request": "launch",
      "program": "${workspaceFolder}/report.py",
      "args": ["data/sample.csv"],
      "console": "integratedTerminal",
      "justMyCode": true
    }
  ]
}
```

ফাইলটি থাকে `.vscode/launch.json` এ। breakpoint এ right-click করে একটি **condition** (`line == ""`) যোগ করা যায়, যাতে
শুধু আগ্রহের iteration এ থামে।

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম রান `[2, 2, 0]` এর বদলে `[2, 3, 1]` প্রিন্ট করে - এটি **logic bug**, কোনো traceback ই নেই। এ ধরনের বাগেই
   পদ্ধতি সবচেয়ে বেশি কাজে লাগে।
2. আন্দাজ না করে আমরা `repr(line)` আর সন্দেহজনক কলটির ফলাফল প্রিন্ট করি। `repr` লুকানো অক্ষর প্রকাশ করে: দুটি স্পেস,
   শেষের `\n`, tab, স্ট্রিং হিসেবে `'None'`।
3. প্রমাণই সব বুঝিয়ে দেয়: `split(" ")` পরপর স্পেসের মাঝে খালি স্ট্রিং তৈরি করে, আর খালি স্ট্রিং split করলে পাওয়া যায়
   `['']` (একটি উপাদান)।
4. সমাধান হলো আর্গুমেন্ট ছাড়া `split()`। নতুন ফলাফল প্রিন্ট করে আমরা নিশ্চিত হই, আর বাস্তব প্রজেক্টে এই তিনটি লাইন
   দিয়ে একটি parametrize করা টেস্ট যোগ করতাম।
5. `breakpoint()` দিয়ে একই অনুসন্ধান interactive ভাবে হয়: `p line`, `n`, `pp words`। commit করার আগে breakpoint সরিয়ে
   ফেলুন - ruff এর মতো linter ভুলে থেকে যাওয়াগুলো ধরিয়ে দিতে পারে।
6. VS Code এ একই ধাপগুলো ক্লিকেই হয়: breakpoint, F5, *Variables* দেখা, F10 দিয়ে লুপ পার হওয়া।

## আরেকটি উদাহরণ

অনেক সময় traceback fail করা লাইনের নাম বলে, কিন্তু কোন **ডেটা** সেটি ঘটাল তা বলে না: রাতের একটি import হাজার হাজার
সারি পড়তে গিয়ে `ValueError` দিয়ে crash করে, আর সবগুলো পড়ে দেখা সম্ভব নয়। **isolate** ধাপের জন্য একটি যান্ত্রিক কৌশল
আছে - ইনপুট অর্ধেক করুন, যে অর্ধেক এখনো fail করে সেটি রাখুন, এবং আবার করুন।

```python
def total_amount(rows):
    total = 0
    for row in rows:
        total += int(row.split(",")[1])
    return total


def fails(rows):
    try:
        total_amount(rows)
        return False
    except ValueError:
        return True


rows = [f"order-{n},{n * 10}" for n in range(1, 1001)]
rows[636] = "order-637,6 370"          # the bad row, hidden in the middle

suspects = rows
steps = 0
while len(suspects) > 1:
    half = suspects[: len(suspects) // 2]
    suspects = half if fails(half) else suspects[len(half):]
    steps += 1

print("steps:", steps)
print("culprit:", repr(suspects[0]))
```

এখানে নতুন যা আছে:

* `fails()` "বাগটি কি ঘটে?" প্রশ্নকে `True` বা `False` এ পরিণত করে। একটি বাগকে একবার এভাবে প্রশ্ন করা গেলে একটি লুপই
  আপনার হয়ে সেটি শিকার করতে পারে।
* প্রতি রাউন্ডে অর্ধেক সারি বাদ পড়ে, তাই 1000 টি সারির জন্য 1000 বার হাতে পরীক্ষার বদলে প্রায় 10 রাউন্ডই যথেষ্ট।
* `repr` `'6 370'` এর ভেতরের স্পেসটি স্পষ্টভাবে দেখায় - এ কারণেই `int()` এটি প্রত্যাখ্যান করেছিল।
* স্ক্রিপ্টটি প্রিন্ট করে `steps: 10` এবং তারপর `culprit: 'order-637,6 370'`। সেই একটি সারিই এখন আপনার test case।

## সাধারণ ভুলগুলো

* **traceback উপর থেকে নিচে পড়া** এবং framework এর frame এর মধ্যে হারিয়ে যাওয়া।
* **একসাথে কয়েকটি জিনিস বদলানো।** কাজ শুরু করলে বুঝবেন না কোন পরিবর্তনে ঠিক হলো - আর বাকিগুলো হয়তো নতুন বাগ এনেছে।
* error "সরিয়ে" দিতে **exception গিলে ফেলা** (`except: pass`)।
* **`repr` ছাড়া প্রিন্ট করা।** `print(value)` `5` আর `"5"` দুটির জন্যই `5` দেখায়; `repr` দেখায় `'5'`।
* **commit করা কোডে `breakpoint()` ভুলে রেখে দেওয়া**, যা ইনপুটের অপেক্ষায় সার্ভার বা CI job আটকে রাখে।
* **আগে reproduce না করা।** ইচ্ছেমতো বাগটি ঘটাতে না পারলে সেটি ঠিক হয়েছে কিনা জানার উপায় নেই।
* **ভুল ফাইল বা interpreter ডিবাগ করা।** `sys.executable` যাচাই করুন এবং ফাইলটি save করেছেন কিনা দেখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি Playground-এ চলে; তৃতীয়টি local টার্মিনালে করুন।

1. **নিচ থেকে পড়ুন।** একটি ফাংশনের ভেতরে `{"name": "Rina"}["Name"]` লিখে চালান। *প্রত্যাশিত:* শেষ লাইন
   `KeyError: 'Name'`, আর তার উপরের frame এ আপনার ফাংশনের নাম আছে।
2. **মানের মুখোশ খুলুন।** `a = "5"` ও `b = 5` এর জন্য দুটিকে প্রথমে `print` এবং তারপর `repr` দিয়ে প্রিন্ট করুন।
   *প্রত্যাশিত:* `5 5` এবং তারপর `'5' 5`।
3. **pdb চালান।** `[4, 8, 15]` এর উপর চলা এবং চলমান যোগফল রাখা একটি লুপের ভেতরে প্রথম লাইন হিসেবে `breakpoint()`
   বসান। থামলে `p total`, `n` আর `c` ব্যবহার করুন। *প্রত্যাশিত:* তিনবার থামার সময় `total` এর মান `0`, `4` এবং `12`।

মান দেখার আগে আপনার অনুমান লিখে রাখুন - ডিবাগিং মানে অনুমান যাচাই করা, কোডের দিকে তাকিয়ে থাকা নয়।

## ছোট অ্যাসাইনমেন্ট

30 লাইনের একটি স্ক্রিপ্ট লিখুন যা `name,score` লাইন পড়ে ক্লাসের গড় ও সেরা ছাত্রের নাম প্রিন্ট করে, এবং ইচ্ছে করে
তিনটি বাগ রেখে দিন: একটি `KeyError`, লুপে একটি off-by-one এবং একটি স্ট্রিং/সংখ্যা তুলনা (`"9" > "10"`)। বন্ধুর সাথে
স্ক্রিপ্ট অদলবদল করুন (অথবা একদিন অপেক্ষা করুন) এবং ঠিক করুন: একটি traceback নিচ থেকে পড়ে, একটি `print(repr(...))`
অনুসন্ধান করে এবং `n`, `p` ও `c` সহ `breakpoint()` এর একটি session ব্যবহার করে। প্রতিটি সমাধানের *আগে* আপনার অনুমান
লিখে রাখুন।

## সারসংক্ষেপ

* traceback নিচ থেকে পড়ুন: exception এর ধরন ও message, তারপর আপনার নিজের কোডের শেষ frame।
* একটি লুপ ধরে ডিবাগ করুন: reproduce, পড়া, অনুমান, প্রমাণ দিয়ে যাচাই, ঠিক করা, টেস্ট যোগ করা।
* `print(repr(x))` আর logging দ্রুত প্রমাণ দেয়; `breakpoint()` / `python -m pdb` দেয় interactive debugger
  (`n`, `s`, `c`, `p`, `pp`, `l`, `w`, `u`, `d`, `b`, `q`)।
* VS Code: gutter breakpoint, F5, F10/F11, Variables ও Debug Console, বারবার একইভাবে চালাতে `launch.json`।
* এরপর: **Git** দিয়ে আপনার কাজ করা অবস্থাগুলো নিরাপদে সংরক্ষণ করা।
