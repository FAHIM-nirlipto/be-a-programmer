---
title: "AI-এর জন্য পাইথন: ডেটা পাইপলাইন এবং structured output"
objectives:
  - হাতে লেখা লুপের বদলে list ও dict comprehension দিয়ে রেকর্ড রূপান্তর ও ফিল্টার করা।
  - generator দিয়ে বড় ডেটাসেট batch করে stream করা, যাতে মেমরি ব্যবহার স্থির থাকে।
  - dataclass ও type hint দিয়ে মডেল আউটপুটের গঠন বর্ণনা করা এবং অবিশ্বস্ত JSON validate করা।
  - virtual env এবং pinned dependency দিয়ে পুনরুৎপাদনযোগ্য environment তৈরি করা।
  - asyncio দিয়ে অনেকগুলো ধীর API কল rate limit মেনে একসাথে চালানো।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "comprehension-টি শুধু সেই জোড়াগুলো রাখে যাদের মান অন্তত 0.5, এবং প্রতিটি মানকে এক দশমিক ঘরে round করে। dict ঢোকানোর ক্রম ধরে রাখে।"
  - question: training স্ক্রিপ্ট সাধারণত বিশাল একটি list না বানিয়ে generator দিয়ে ডেটা পড়ে কেন?
    options:
      - "generator GPU-তে চলে"
      - "generator একবারে একটি আইটেম (বা batch) তৈরি করে, তাই ডেটাসেট RAM-এর চেয়ে বড় হলেও মেমরি ব্যবহার কম থাকে"
      - "list-এ সংখ্যা রাখা যায় না"
      - "generator নিজে থেকেই ডেটা সাজিয়ে দেয়"
    explanation: generator অলস (lazy) - চাওয়া হলে তবেই পরের মানটি হিসাব করে, তাই শুধু বর্তমান batch-টিই মেমরিতে থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "gen() কল করলে কিছুই চলে না। প্রতিটি next() ফাংশনটিকে পরের yield পর্যন্ত চালিয়ে নেয়, তাই 'making' লাইনগুলো মানগুলোর ফাঁকে ফাঁকে আসে।"
  - question: একটি LLM-কে integer ফিল্ড "age"-সহ JSON ফেরত দিতে বলা হয়েছিল। উত্তরটি ব্যবহারের আগে কোন পরীক্ষাটি সবচেয়ে জরুরি?
    options:
      - "উত্তরটি 1000 অক্ষরের কম কি না দেখা"
      - "try/except-এর ভেতরে json.loads দিয়ে parse করা এবং প্রতিটি ফিল্ডের টাইপ ও range যাচাই করা"
      - "বিশ্বাস করে নেওয়া, কারণ prompt-এ JSON দিতে বলা হয়েছিল"
      - "সবটা upper case-এ রূপান্তর করা"
    explanation: মডেলের আউটপুট হলো অবিশ্বস্ত ইনপুট। এটি অবৈধ JSON হতে পারে, ফিল্ড বাদ পড়তে পারে বা ভুল টাইপ থাকতে পারে, তাই সতর্কভাবে parse ও validate করতে হয়।
  - question: "20 বার LLM API কল করার সময় `asyncio.gather`-এর প্রধান সুবিধা কী?"
    options:
      - "প্রতিটি কলে CPU কম লাগে"
      - "কলগুলো একটির পর একটি না গিয়ে একই সময়ে নেটওয়ার্কের অপেক্ষা করে, তাই মোট সময় সবচেয়ে ধীর কলটির কাছাকাছি থাকে"
      - "উত্তরগুলো বেশি নির্ভুল হয়"
      - "API key লাগে না"
    explanation: API কল প্রায় পুরো সময়টাই নেটওয়ার্কের অপেক্ষায় কাটায়। সেই অপেক্ষাগুলো একসাথে চালানোই I/O-bound কাজে async-কে কার্যকর করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রথম sum generator-টি শেষ করে ফেলে। দ্বিতীয়টি কোনো আইটেম পায় না এবং কোনো error ছাড়াই 0 ফেরত দেয়।"
  - question: একটি dataclass-এ `confidence` ঘোষণা করা হয়েছে `float` হিসেবে। "high" স্ট্রিংটি পাঠালে কী হয়?
    options:
      - "অবজেক্ট তৈরির সময় পাইথন TypeError দেয়"
      - "স্ট্রিংটি নিজে থেকেই float-এ রূপান্তরিত হয়"
      - "অবজেক্ট তৈরি হয় এবং স্ট্রিংটিই রাখে, কারণ type hint রান টাইমে যাচাই হয় না"
      - "ফিল্ডটি ফাঁকা থেকে যায়"
    explanation: "সাধারণ dataclass টাইপ validate করে না। ডেটা যেখানে আপনার প্রোগ্রামে ঢোকে সেখানে validate করুন - নিজে পরীক্ষা লিখে অথবা pydantic-এর মতো লাইব্রেরি দিয়ে।"
exercise:
  prompt: >
    একটি LLM কিছু support ticket-এ label দিয়েছে। দুটি comprehension সম্পূর্ণ করুন: `confident`-এ শুধু সেই prediction
    থাকবে যাদের confidence অন্তত 0.7, আর `counts` হবে `confident`-এর প্রতিটি label থেকে সেটি কতবার এসেছে তার map।
    প্রোগ্রামটি দুটিই প্রিন্ট করে।
  hint: "[p for p in predictions if p['confidence'] >= 0.7] এবং {label: labels.count(label) for label in sorted(set(labels))} ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একজন AI ইঞ্জিনিয়ারের দিনের বেশিরভাগ সময় নতুন neural network আবিষ্কারে যায় না। যায় ডেটা এদিক-ওদিক করতে: কাস্টমার
মেসেজের CSV পরিষ্কার করা, দশ লক্ষ ডকুমেন্ট batch করে একটি embedding মডেলে পাঠানো, rate limit না ভেঙে কয়েক হাজার বার
LLM API কল করা, আর মডেলের ফেরত দেওয়া JSON-এ সত্যিই আপনার কোডের প্রত্যাশিত ফিল্ডগুলো আছে কি না যাচাই করা। এই কাজের ভাষা
পাইথন। বেসিক পাইথন আপনি জানেন; এই লেসনে সেই হাতেগোনা ফিচারগুলো একত্র করা হলো যেগুলো প্রায় প্রতিটি AI codebase-এ দেখা
যায়, যাতে PyTorch ও RAG লেসনের কোড ধাঁধা না লেগে স্বাভাবিকভাবে পড়া যায়।

## সহজ ব্যাখ্যা

পাঁচটি টুল দৈনন্দিন কাজের বেশিরভাগ সামলায়:

1. **Comprehension** "খালি list বানাও, লুপ চালাও, append করো"-কে এক লাইনের পাঠযোগ্য কোডে নিয়ে আসে:
   `[clean(t) for t in texts if t]`। mapping-এর জন্য dict comprehension একই কাজ করে:
   `{w: i for i, w in enumerate(vocab)}` সেই word-to-id টেবিল বানায় যা প্রতিটি tokenizer-এর লাগে।
2. **Generator** হলো এমন ফাংশন যা একটি একটি করে মান `yield` করে। একে কল করলে ফাংশনটি চলে না; প্রতিটি `next()` পরের
   `yield` পর্যন্ত চালিয়ে নেয়। এই অলসতার কারণেই মেমরিতে না আঁটা ডেটাও stream করা যায়।
3. **Dataclass এবং type hint** বর্ণনা করে একটি রেকর্ড দেখতে কেমন: `label: str`, `confidence: float`। রান টাইমে type hint
   জোর করে মানানো হয় না, তবে editor ও type checker এগুলো ব্যবহার করে, আর **pydantic**-এর মতো লাইব্রেরি এগুলোকে সত্যিকারের
   validation-এ পরিণত করে।
4. `json` মডিউল দিয়ে **JSON সামলানো**, সাথে সতর্ক যাচাই, কারণ LLM-এর "JSON" আসলে একটি স্ট্রিং মাত্র, যা *সাধারণত* বৈধ।
5. I/O-bound কাজের জন্য **asyncio**। একটি API রিকোয়েস্ট যখন নেটওয়ার্কের অপেক্ষায়, তখন অন্যগুলো চলতে থাকতে পারে।

এসবের চারপাশে থাকে **environment**: প্রতি প্রজেক্টে একটি virtual environment এবং pinned version, কারণ AI লাইব্রেরি দ্রুত
বদলায় এবং গত মাসে ভালোভাবে train হওয়া মডেল নতুন রিলিজে ভেঙে যেতে পারে।

## বাস্তব জীবনের উপমা

একটি চালকলের কথা ভাবুন। সারাদিন ট্রাক (আপনার ডেটার উৎস) আসছে; মিল সব ট্রাক একবারে মেঝেতে নামায় না - একটি conveyor belt
(**generator**) কয়েকটি করে বস্তা মেশিনে পাঠায়। একটি sorter (**comprehension**) পাথর ফেলে দিয়ে চাল রাখে। বিক্রির আগে
প্রতিটি বস্তা ওজন করে spec sheet-এর সাথে মিলিয়ে label লাগানো হয় (**dataclass** ও **validation**), কারণ "50 kg" লেখা বস্তার
ওজন 38 kg হলে পরে ঝামেলা বাধে। আর মিলের ম্যানেজার প্রতিটি সরবরাহকারীর জন্য আলাদা করে ফোন ধরে বসে না থেকে কয়েকজনের সাথে
একসাথে যোগাযোগ করেন (**async**)।

## কোড উদাহরণ

নিচের প্রোগ্রামটি শুধু standard library দিয়েই চলে। একটি নকল `call_llm` আসল API-র জায়গায় বসানো হয়েছে, যাতে offline-এ
রান করতে পারেন; আসল client-এর বিপরীতেও কোডের গঠন এমনই হতো।

```python
import asyncio
import json
from dataclasses import dataclass

@dataclass
class Label:
    text: str
    label: str
    confidence: float

def batched(items, size):
    """Yield lists of at most `size` items without copying the whole input."""
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

def parse_reply(text, raw):
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None
    if not isinstance(data, dict) or not isinstance(data.get("label"), str):
        return None
    conf = data.get("confidence")
    if not isinstance(conf, (int, float)) or isinstance(conf, bool) or not 0 <= conf <= 1:
        return None
    return Label(text, data["label"], float(conf))

async def call_llm(text, limiter):
    async with limiter:                      # at most 2 requests in flight
        await asyncio.sleep(0.01)            # pretend network latency
        if "???" in text:
            return "Sorry, I cannot classify that."   # not JSON at all
        label = "complaint" if "late" in text else "praise"
        return json.dumps({"label": label, "confidence": 0.9})

async def main():
    texts = ["Delivery was late again", "Great food!", "???", "  ", "Driver was late"]
    texts = [t.strip() for t in texts if t.strip()]          # comprehension: clean + filter
    limiter = asyncio.Semaphore(2)
    for batch in batched(texts, 2):
        replies = await asyncio.gather(*(call_llm(t, limiter) for t in batch))
        for text, raw in zip(batch, replies):
            result = parse_reply(text, raw)
            print(result if result else f"REJECTED: {text!r}")

asyncio.run(main())
```

pydantic (v2) দিয়ে একই validation আরও ছোট হয়। এটি third-party package, তাই এই ব্লকটি এখানে রান করা যাবে না:

```python norun
from pydantic import BaseModel, Field, ValidationError

class Label(BaseModel):
    label: str
    confidence: float = Field(ge=0, le=1)

try:
    item = Label.model_validate_json('{"label": "praise", "confidence": 0.9}')
except ValidationError as e:
    print(e.errors())
```

আর প্রতি প্রজেক্টে একবার করা environment setup:

```bash norun
python -m venv .venv
.venv\Scripts\activate          # Windows; on Linux/macOS: source .venv/bin/activate
pip install "pydantic==2.*" httpx
pip freeze > requirements.txt   # exact versions, so teammates get the same environment
```

## ধাপে ধাপে বিশ্লেষণ

1. `@dataclass` annotate করা ফিল্ডগুলো থেকে `__init__`, `__repr__` ও `__eq__` তৈরি করে, তাই একটি `Label` প্রিন্ট করলে তার
   সব মান দেখা যায়। hint-গুলো (`str`, `float`) উদ্দেশ্য জানিয়ে রাখে; এগুলো যাচাই করা হয় না।
2. `batched` একটি generator। এটি মেমরিতে সর্বোচ্চ একটি batch রাখে এবং `yield` দিয়ে সেটি হস্তান্তর করে। শেষের `if batch`
   অসম্পূর্ণ শেষ batch-টি পাঠায় - এটি ভুলে গেলে ডেটা চুপচাপ হারিয়ে যায়। (পাইথন 3.12-এ `itertools.batched`-ও আছে, যা
   tuple yield করে।)
3. `main`-এ comprehension-টি এক পাসেই whitespace ছেঁটে ফেলে ও খালি স্ট্রিং বাদ দেয়। খেয়াল করুন, এটি `strip()` দুবার কল
   করে; ছোট list-এ তাতে সমস্যা নেই, আর এখানে স্পষ্টতাই বেশি দামি।
4. `asyncio.Semaphore(2)` একটি rate limiter: `async with limiter` একবারে কেবল দুটি coroutine-কে ঢুকতে দেয়। আসল provider-রা
   একসাথে বেশি রিকোয়েস্ট পাঠালে HTTP 429 ফেরত দেয়।
5. `asyncio.gather` batch-এর সব কল শুরু করে এবং ফলাফল ইনপুটের **একই ক্রমে** ফেরত দেয়, তাই `zip(batch, replies)` প্রতিটি
   text-কে তার নিজের উত্তরের সাথে জোড়া বাঁধে।
6. `parse_reply` উত্তরটিকে অবিশ্বস্ত ধরে। `json.loads` `JSONDecodeError` দিতে পারে; ফলাফল object না হয়ে list হতে পারে;
   `confidence` অনুপস্থিত, স্ট্রিং বা সীমার বাইরে হতে পারে। আলাদা `bool` পরীক্ষাটি লক্ষ্য করুন: পাইথনে `True` একটি `int`,
   তাই `isinstance(True, int)` হলো `True`।
7. অবৈধ উত্তরে প্রোগ্রাম crash করে না, রিপোর্ট করে। production-এ আপনি এগুলো log করতেন এবং হয়তো আরও কড়া prompt দিয়ে আবার
   চেষ্টা করতেন।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি text-গুলোকে batch ধরে classify করেছিল। তার আগে কাঁচা ডেটা সাধারণত পরিষ্কার করতে হয়। এখানে **generator**-এর
একটি pipeline JSON Lines (প্রতি লাইনে একটি JSON object) পড়ে, ভাঙা ও duplicate রেকর্ড বাদ দেয় এবং কী কী ফেলে দিল তা জানায়।

```python
import json
from collections import Counter

RAW = [
    '{"id": 1, "text": "Refund please"}',
    '{"id": 2, "text": "App crashes"}',
    'not json',
    '{"id": 3, "text": "refund please "}',
    '{"id": 4}',
    '{"id": 5, "text": "Cannot log in"}',
]

def parse(lines, stats):
    for line in lines:
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            stats["bad_json"] += 1
            continue
        if isinstance(row.get("text"), str):
            yield row
        else:
            stats["no_text"] += 1

def dedupe(rows, stats):
    seen = set()
    for row in rows:
        key = row["text"].strip().lower()
        if key in seen:
            stats["duplicate"] += 1
            continue
        seen.add(key)
        yield row

stats = Counter()
clean = dedupe(parse(RAW, stats), stats)
print("before reading:", dict(stats))
print([row["id"] for row in clean])
print(dict(stats))
print(list(clean))
```

এখানে নতুন যা আছে:

* generator-গুলো **chain** করা: `dedupe` একটি একটি করে রেকর্ড `parse` থেকে টেনে নেয়, তাই কোনো ধাপই পুরো list বানায় না।
  আসল ফাইল হলে `RAW`-এর জায়গায় খোলা file object-টি দিতেন।
* সবার আগে প্রিন্ট হয় `before reading: {}`: কেউ consume না করা পর্যন্ত pipeline বানালেই কিছু চলে না।
* তারপর আসে `[1, 2, 5]` এবং `{'bad_json': 1, 'duplicate': 1, 'no_text': 1}`। রেকর্ড 3 যে duplicate, তা ধরা পড়ে শুধু
  `strip().lower()` দিয়ে normalize করার পর।
* শেষ লাইনটি `[]` প্রিন্ট করে, কারণ generator-টি আগেই শেষ হয়ে গেছে।
* বাদ পড়া রেকর্ড গোনা জরুরি: নীরব ফিল্টার কারও অজান্তে অর্ধেক ডেটাসেট ফেলে দিতে পারে।

## সাধারণ ভুলগুলো

* **যেখানে generator যথেষ্ট সেখানে list বানানো।** 20 GB ফাইলে `all_rows = list(read_rows())` শেষ হয় `MemoryError`-এ। যে
  batch-টি সত্যিই দরকার, তার আগ পর্যন্ত pipeline অলস রাখুন।
* **শেষ হয়ে যাওয়া generator আবার ব্যবহার।** generator একবারই consume করা যায়। দ্বিতীয়বার লুপ চালালে কিছুই আসে না, কোনো
  error-ও না - "দ্বিতীয় epoch শূন্যটি sample-এ train হলো" ধরনের বাগের চিরচেনা উৎস।
* **type hint-এ ভরসা করা।** `Label("x", "y", "high")` দিব্যি চলে; `float` hint স্ট্রিং আটকায় না। ডেটা প্রোগ্রামে ঢোকার
  সীমানাতেই validate করুন (pydantic, অথবা স্পষ্ট পরীক্ষা)।
* **`try` ছাড়া `json.loads`।** মডেল কখনো কখনো JSON-কে গদ্য বা Markdown fence-এ মুড়ে দেয়। অনেক provider এখন structured
  output বা JSON mode দেয়; সেটি ব্যবহার করুন, তবুও validate করুন।
* **সীমাহীন `gather`।** একবারে 10,000 রিকোয়েস্ট ছাড়লে rate limit বা ban খাবেন। semaphore দিয়ে concurrency সীমিত করুন এবং
  exponential backoff দিয়ে retry করুন।
* **global পাইথনে install করা।** ভিন্ন `torch` version লাগে এমন দুটি প্রজেক্ট একই interpreter ভাগ করতে পারে না। প্রতি
  প্রজেক্টে একটি `.venv`, আর version pin করুন (`requirements.txt`, অথবা `uv` বা `poetry`-র মতো টুলের lock ফাইল)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন, প্রতিটি মাত্র কয়েক লাইনের।

1. **একটি vocabulary বানান।** `["red", "green", "red", "blue"]` থেকে sorted অনন্য শব্দগুলোর উপর একটি word-to-id dict
   বানান। *প্রত্যাশিত:* `{'blue': 0, 'green': 1, 'red': 2}`।
2. **batch করুন।** উপরের `batched` ফাংশনে সাইজ 3 দিয়ে `range(7)` পাঠান এবং প্রতিটি batch প্রিন্ট করুন। *প্রত্যাশিত:*
   `[0, 1, 2]`, `[3, 4, 5]`, `[6]`।
3. **ফাঁদটি reject করুন।** `parse_reply("hi", '{"label": "praise", "confidence": true}')` কল করুন। *প্রত্যাশিত:* `None`।
   তারপর `bool` পরীক্ষাটি সরিয়ে আবার রান করুন এবং নতুন ফলাফলটি ব্যাখ্যা করুন।

উদাহরণগুলোতে ফিরে তাকানোর আগে প্রতিটি অনুশীলন স্মৃতি থেকে করার চেষ্টা করুন।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি বাড়ান: (1) যেসব text-এ "late" বা "great" কোনোটিই নেই তাদের জন্য একটি `"neutral"` label যোগ করুন; (2)
একটি text-এর জন্য `call_llm`-কে Markdown fence-এ মোড়া JSON ফেরত দিতে বলুন, এবং `parse_reply`-কে parse করার আগে fence
ছাড়িয়ে নিতে শেখান; (3) ফলাফলগুলোর উপর একটি dict comprehension দিয়ে কয়টি উত্তর reject হলো তা গুনুন। তারপর semaphore-টিকে
`Semaphore(1)` করুন, `time.perf_counter()` দিয়ে প্রোগ্রামের সময় মাপুন এবং পার্থক্যটি ব্যাখ্যা করুন।

## সারসংক্ষেপ

* Comprehension "রূপান্তর ও ফিল্টার"-কে এক লাইনে পাঠযোগ্যভাবে প্রকাশ করে, list ও dict উভয়ের জন্য।
* Generator অলসভাবে ডেটা stream করে; শেষের অসম্পূর্ণ batch সবসময় পাঠান, আর মনে রাখুন এটি একবারই consume করা যায়।
* Dataclass ও type hint রেকর্ড বর্ণনা করে; validation (pydantic বা স্পষ্ট পরীক্ষা) সেটি বাস্তবে মানায়।
* LLM আউটপুট অবিশ্বস্ত text: `try` দিয়ে parse করুন, টাইপ (`bool`-ও-`int` ফাঁদসহ) ও range যাচাই করুন।
* `asyncio.gather` নেটওয়ার্কের অপেক্ষাগুলো একসাথে চালায়; semaphore আপনাকে rate limit-এর ভেতরে রাখে।
* প্রতি প্রজেক্টে একটি virtual environment ও pinned version আপনার ফলাফলকে পুনরুৎপাদনযোগ্য করে।
