---
title: "LLM Application মূল্যায়ন করা"
objectives:
  - প্রশ্ন, প্রত্যাশিত উত্তর ও প্রত্যাশিত উৎস দিয়ে একটি ছোট evaluation set বানানো।
  - উত্তর normalise করে exact match ও token-level F1 হিসাব করা।
  - Retrieval-কে generation থেকে আলাদা করে মাপা (hit rate / recall@k)।
  - কখন মানুষের review বা LLM-as-judge ব্যবহার করবেন এবং তাদের ফাঁদগুলো জানা।
quiz:
  - question: Prompt বা মডেল বদলানোর আগে একটি evaluation set কেন দরকার?
    options:
      - "Demo ভালো দেখানোর জন্য"
      - "একটি উদাহরণ দেখে আন্দাজ না করে, প্রতিনিধিত্বশীল প্রশ্নে পরিবর্তনটি উত্তর ভালো করল না খারাপ করল তা মাপার জন্য"
      - "কারণ API-তে এটি বাধ্যতামূলক"
      - "মডেল train করার জন্য"
    explanation: "Eval set \"মনে হচ্ছে ভালো হয়েছে\"-কে এমন একটি সংখ্যায় বদলে দেয় যা version-এর মধ্যে তুলনা করা যায়।"
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: অনুমান করা চারটি token-এর একটি সঠিক (precision 0.25) এবং একমাত্র gold token-টি পাওয়া গেছে (recall 1.0)।
  - question: আপনার RAG system খারাপ উত্তর দিচ্ছে। কোন মাপ বলে দেবে সমস্যাটি retrieval-এ কি না?
    options:
      - "উত্তরের দৈর্ঘ্য"
      - "প্রত্যাশিত source chunk-টি top-k আনা chunk-এর মধ্যে আছে কি না (hit rate / recall@k)"
      - "Temperature setting"
      - "ব্যবহারকারীর সংখ্যা"
    explanation: সঠিক chunk কখনো আনাই না হলে কোনো prompt উত্তর ঠিক করতে পারবে না। Retrieval আলাদা করে মাপুন।
  - question: LLM-কে judge হিসেবে ব্যবহারের একটি পরিচিত দুর্বলতা কী?
    options:
      - "সবসময় মানুষের চেয়ে ধীর"
      - "পক্ষপাতদুষ্ট হতে পারে - যেমন লম্বা উত্তর বা নিজের ভঙ্গিকে পছন্দ করা - তাই মানুষের label-এর সাথে মিলিয়ে যাচাই করতে হয়"
      - "JSON পড়তে পারে না"
      - "শুধু ইংরেজিতে কাজ করে"
    explanation: LLM judge বড় পরিসরে কাজে লাগে, তবে মানুষের label করা নমুনা আর স্পষ্ট rubric দিয়ে calibrate করা দরকার।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: মোট সংখ্যা সমান, অথচ আগে ঠিক হওয়া একটি প্রশ্ন এখন ভেঙে গেছে। কেস ধরে ধরে তুলনা করুন।
  - question: নতুন একটি prompt মোট score বাড়ায়, কিন্তু আপনার "প্রত্যাখ্যান করা উচিত" কেসগুলো সব খারাপ হয়ে যায়। কী করবেন?
    options:
      - "Ship করব, গড় তো বেড়েছে"
      - "এটিকে regression ধরে ব্যর্থ কেসগুলো পরীক্ষা করব এবং release-এর আগে ঠিক করব"
      - "Eval set থেকে প্রত্যাখ্যানের কেসগুলো মুছে দেব"
      - "Temperature বাড়িয়ে আবার চালাব"
    explanation: গড় একটি category-র বড় ক্ষতি আড়াল করতে পারে। প্রত্যাখ্যানে ব্যর্থতা মানে প্রায়ই system এখন উত্তর বানিয়ে বলছে।
exercise:
  prompt: >
    `normalize(text)` সম্পূর্ণ করুন - ছোট হাতের অক্ষর করুন, অক্ষর, অঙ্ক বা space নয় এমন প্রতিটি character-কে space বানান, "a", "an" ও
    "the" শব্দ বাদ দিন এবং বাকি শব্দগুলো একটি করে space দিয়ে জুড়ুন। প্রোগ্রামটি তিনটি prediction/gold জোড়ার exact-match ফলাফল প্রিন্ট করে।
  hint: "ch if ch.isalnum() or ch == ' ' else ' ' দিয়ে নতুন স্ট্রিং বানান, তারপর split, filter ও join করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

LLM অ্যাপ ব্যর্থ হয় নীরবে। একটি অভিযোগ ঠিক করা prompt-এর ছোট্ট বদল আরও দশটি প্রশ্ন ভেঙে দিতে পারে, যেগুলো কেউ আর টেস্ট করেনি। "ভালো"
একটি মডেল হয়তো উৎস কম উল্লেখ করে। মাপজোখ ছাড়া প্রতিটি পরিবর্তন আন্দাজ, আর প্রতিটি demo বাছাই করা। **Evaluation**-ই AI prototype আর
AI product-এর পার্থক্য: টেস্ট প্রশ্নের একটি স্থির সেট, স্বয়ংক্রিয় score, আর প্রতিটি পরিবর্তনে সেগুলো চালানোর অভ্যাস - unit test-এর
সেই একই শৃঙ্খলা, শুধু probabilistic output-এর জন্য মানিয়ে নেওয়া।

## সহজ ব্যাখ্যা

**Evaluation set** (eval set) হলো কেসের একটি তালিকা, প্রতিটিতে একটি input আর ভালো output কেমন হবে তা থাকে:

```text
 id   question                                  expected answer        expected source
 q01  How many days of annual leave do I get?   20 working days        handbook.md#0
 q02  Who approves overtime?                    the line manager       handbook.md#3
 q03  What is the canteen's opening time?       (not in documents)     -
```

যাঁরা domain-টি জানেন তাঁদের সাথে বসে 20-50টি বাস্তবসম্মত প্রশ্ন দিয়ে শুরু করুন; তার মধ্যে কিছু কঠিন প্রশ্ন আর এমন প্রশ্নও রাখুন
যেগুলো system-এর প্রত্যাখ্যান করা বা "আমি জানি না" বলা উচিত।

তারপর output-এ score দিন। ছোট তথ্যভিত্তিক উত্তরের জন্য দুটি চিরচেনা metric:

* **Exact match (EM)** - **normalisation**-এর পর (ছোট হাতের অক্ষর, punctuation ও article বাদ, বাড়তি space গুটিয়ে) অনুমানটি কি gold
  উত্তরের হুবহু সমান? কড়া এবং সহজে বোঝা যায়।
* **Token F1** - দুটি উত্তরকেই শব্দের থলে ধরুন। **Precision** = মিলে যাওয়া token / অনুমানের token (যা বলেছেন তার কতটা ঠিক); **recall**
  = মিলে যাওয়া token / gold token (সঠিক উত্তরের কতটা বলেছেন)। **F1** = `2 * P * R / (P + R)` - আংশিক সঠিক উত্তরের আংশিক নম্বর।

RAG-এর ক্ষেত্রে **retrieval** আলাদা করে মাপুন: **hit rate @k** (প্রত্যাশিত উৎসটি কি top k-তে এসেছে?) বলে দেয় খারাপ উত্তরটি search-এর
সমস্যা নাকি generation-এর।

খোলা-প্রান্তের উত্তরে (সারাংশ, ব্যাখ্যা) শব্দ-মিল দুর্বল মাপ। তখন একটি **rubric** ব্যবহার করুন যাতে মানুষ বা **LLM-as-judge** score দেয়
("উত্তরে কি দিনের সংখ্যা আছে? উৎস উল্লেখ আছে? কিছু বানিয়ে বলেছে?"), আর মানুষের label করা নমুনার সাথে judge-কে মিলিয়ে দেখুন।

## বাস্তব জীবনের উপমা

একজন ছাত্রের ভালো লেগেছে বলেই কোনো স্কুল ধরে নেয় না নতুন পড়ানোর পদ্ধতি কাজ করছে। তারা আগে-পরে ক্লাসগুলোকে একই পরীক্ষা দেয়, একই
marking scheme-সহ। Exact match হলো multiple-choice পরীক্ষা: হয় ঠিক, নয় ভুল। F1 হলো আংশিক নম্বরসহ সংক্ষিপ্ত-উত্তরের পরীক্ষা। LLM judge
হলো rubric হাতে রচনা দেখা teaching assistant - দ্রুত, তবে প্রধান শিক্ষক নম্বরগুলো মাঝে মাঝে যাচাই করেন।

## কোড উদাহরণ

একটি question-answering system-এর জন্য ছোট কিন্তু সম্পূর্ণ evaluation harness।

```python
from collections import Counter

def normalize(text):
    cleaned = "".join(ch if ch.isalnum() or ch == " " else " " for ch in text.lower())
    return [w for w in cleaned.split() if w not in ("a", "an", "the")]

def exact_match(pred, gold):
    return int(normalize(pred) == normalize(gold))

def f1(pred, gold):
    p, g = normalize(pred), normalize(gold)
    if not p and not g:
        return 1.0
    common = sum((Counter(p) & Counter(g)).values())
    if common == 0:
        return 0.0
    precision, recall = common / len(p), common / len(g)
    return 2 * precision * recall / (precision + recall)

eval_set = [
    {"q": "Annual leave days?", "gold": "20 working days", "source": "handbook#0"},
    {"q": "Who approves overtime?", "gold": "the line manager", "source": "handbook#3"},
    {"q": "Laptop replacement cycle?", "gold": "every 4 years", "source": "it#1"},
]
# outputs captured from one version of the system
system_outputs = [
    {"answer": "20 working days.", "retrieved": ["handbook#0", "handbook#1"]},
    {"answer": "Overtime is approved by HR.", "retrieved": ["handbook#5", "it#0"]},
    {"answer": "Laptops are replaced every 4 years", "retrieved": ["it#1"]},
]

em_total = f1_total = hits = 0
for case, out in zip(eval_set, system_outputs):
    em, score = exact_match(out["answer"], case["gold"]), f1(out["answer"], case["gold"])
    hit = case["source"] in out["retrieved"][:2]
    em_total, f1_total, hits = em_total + em, f1_total + score, hits + hit
    print(f"{case['q']:28s} EM={em} F1={score:.2f} hit@2={hit}")

n = len(eval_set)
print(f"MEAN EM={em_total / n:.2f} F1={f1_total / n:.2f} hit@2={hits / n:.2f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `normalize` token-এর একটি লিস্ট ফেরত দেয়, যাতে "20 working days." আর "20 working days" সমান ধরা হয়।
2. `exact_match` শুধু তখনই 1, যখন token লিস্ট দুটি হুবহু এক।
3. `f1` `Counter`-এর intersection ব্যবহার করে যাতে বারবার আসা শব্দ ঠিকভাবে গোনা হয় (অনুমানের দুটি "days" কেবল gold-এ যতটি "days" আছে
   ততটির সাথেই মিলতে পারে)। দুটি edge case - দুটোই খালি, কিছুই মেলে না - আগে সামলানো হয়।
4. Eval set-এ উত্তরের পাশাপাশি প্রত্যাশিত **source**-ও থাকে।
5. প্রতিটি কেসে আমরা EM, F1 আর সঠিক উৎস top 2 আনা chunk-এ ছিল কি না হিসাব করি।
6. কেস 2 দেখায় retrieval metric কেন জরুরি: উত্তর ভুল *এবং* সঠিক chunk আনাই হয়নি, তাই prompt বদলে লাভ হবে না - search ঠিক করুন।
7. কেস 3 পায় EM 0, কিন্তু F1 বেশি: উত্তরটি সঠিক, তবে বেশি শব্দের। এজন্যই একাধিক metric দেখতে হয়।

## আরেকটি উদাহরণ

নতুন একটি prompt পুরনোটির চেয়ে বেশি score পেল। Release করবেন? এই gate দুটি run-কে category ধরে তুলনা করে এবং ঠিক কোন প্রশ্নগুলো
বদলেছে তার তালিকা দেয়।

```python
baseline = {
    "q01": ("factual", True), "q02": ("factual", False), "q03": ("factual", True),
    "q04": ("factual", False), "q05": ("refusal", True), "q06": ("refusal", True),
}
candidate = {
    "q01": ("factual", True), "q02": ("factual", True), "q03": ("factual", True),
    "q04": ("factual", True), "q05": ("refusal", False), "q06": ("refusal", True),
}

def rate(run, category=None):
    results = [ok for cat, ok in run.values() if category in (None, cat)]
    return sum(results) / len(results)

print(f"overall: {rate(baseline):.2f} -> {rate(candidate):.2f}")
blocked = False
for category in ("factual", "refusal"):
    before, after = rate(baseline, category), rate(candidate, category)
    print(f"{category}: {before:.2f} -> {after:.2f}")
    if after < before:
        blocked = True

broken = [qid for qid in baseline if baseline[qid][1] and not candidate[qid][1]]
fixed = [qid for qid in baseline if not baseline[qid][1] and candidate[qid][1]]
print("fixed:", fixed)
print("broken:", broken)
print("release:", "BLOCKED" if blocked else "OK")
```

এখানে নতুন যা আছে:

* ফলাফল রাখা হয় প্রশ্নের id অনুযায়ী, সাথে একটি **category**, তাই একই run নানাভাবে সংক্ষেপ করা যায়।
* মোট score বাড়ে (`0.67 -> 0.83`) এবং factual উত্তর `0.50` থেকে `1.00`-এ ওঠে।
* Refusal category `1.00` থেকে `0.50`-এ নামে, তাই গড় ভালো হলেও প্রোগ্রাম প্রিন্ট করে `release: BLOCKED`।
* `fixed` ও `broken` লিস্ট (`['q02', 'q04']` এবং `['q05']`) বলে দেয় এরপর কোন output-গুলো পড়তে হবে।
* মাত্র দুটি refusal কেস থাকায় একটি ব্যর্থতাই 50 পয়েন্টের পতন; আসল eval set-এ প্রতিটি category-তে আরও বেশি কেস লাগে।

## সাধারণ ভুলগুলো

* **যে উদাহরণ দিয়ে prompt লিখেছেন সেগুলোতেই মূল্যায়ন।** কিছু কেস আলাদা রাখুন, নইলে শুধু মুখস্থই মাপবেন।
* **Raw স্ট্রিং তুলনা।** Normalisation ছাড়া "Dhaka." আর "dhaka" আলাদা গোনা হয়।
* **একটিমাত্র গড় সংখ্যা।** Category ধরে (factual, refusal, multi-hop) ভেঙে দেখান - গড়ের আড়ালে কোনো category অনেক খারাপ হয়ে যেতে পারে।
* **Output সংরক্ষণ না করা।** প্রতিটি run-এর output prompt ও model version-সহ রাখুন, যাতে regression diff করা যায়।
* **Non-determinism উপেক্ষা করা।** Temperature 0-র বেশি হলে প্রতিটি কেস কয়েকবার চালান, অথবা temperature 0-তে মূল্যায়ন করুন।
* **LLM judge-কে অন্ধভাবে বিশ্বাস।** আগে একটি নমুনায় মানুষের label-এর সাথে মিলিয়ে যাচাই করুন।

## নিজে চেষ্টা করুন

Release gate নিয়ে তিনটি ছোট অনুশীলন।

1. **মেরামত করুন।** `candidate`-এ `q05`-কে `True` করুন।
   *প্রত্যাশিত:* overall `0.67 -> 1.00`, খালি `broken` লিস্ট এবং `release: OK`।
2. **ন্যূনতম মান।** মূল ডেটা দিয়ে, candidate-এর মোট score `0.9`-এর নিচে হলেও block করুন।
   *প্রত্যাশিত:* দুটি আলাদা কারণে `release: BLOCKED`।
3. **আকার দেখান।** প্রতিটি category-তে কয়টি কেস আছে প্রিন্ট করুন।
   *প্রত্যাশিত:* `factual` 4টি, `refusal` 2টি।

কোনো শতাংশ বিশ্বাস করার আগে সবসময় দেখুন তার পেছনে কয়টি কেস আছে।

## ছোট অ্যাসাইনমেন্ট

`eval_set`-এ তিনটি কেস যোগ করুন: একটি যেখানে system-এর "আমি জানি না" বলা উচিত, একটি সংখ্যার উত্তর যা দুইভাবে লেখা যায় ("4" বনাম
"four"), আর একটি লম্বা gold উত্তরসহ। প্রতিটি কীভাবে score করা উচিত ঠিক করুন - `normalize`-এ নতুন নিয়ম যোগ করবেন, F1 মেনে নেবেন, নাকি
rubric লাগবে? প্রতিটি কেসের পাশে comment-এ যুক্তি লিখুন।

## সারসংক্ষেপ

* প্রত্যাশিত উত্তর ও উৎসসহ বাস্তবসম্মত প্রশ্নের eval set হলো আপনার regression test suite।
* Exact match কড়া; token F1 আংশিক নম্বর দেয়; দুটোতেই normalisation লাগে।
* ব্যর্থতার উৎস খুঁজতে retrieval (hit rate @k) উত্তরের মান থেকে আলাদা করে মাপুন।
* খোলা-প্রান্তের output-এ rubric, মানুষের review আর calibrate করা LLM judge ব্যবহার করুন।
* এরপর: এই system-গুলোকে অপব্যবহার থেকে নিরাপদ রাখা - **AI safety**।
