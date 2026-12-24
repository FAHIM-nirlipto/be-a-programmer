---
title: "Fine-Tuning: কখন tune করবেন, পরিষ্কার ডেটা, LoRA আর ন্যায্য পরীক্ষা"
objectives:
  - নির্দিষ্ট একটি সমস্যার জন্য ভালো prompt, retrieval আর fine-tuning-এর মধ্যে সিদ্ধান্ত নেওয়া।
  - Training উদাহরণ প্রস্তুত করা - বৈধ, সঙ্গতিপূর্ণ, পুনরাবৃত্তিহীন, আর leakage ছাড়া ভাগ করা।
  - LoRA কীভাবে কাজ করে তা ব্যাখ্যা করা এবং এটি কয়টি weight ট্রেইন করে তা হিসাব করা।
  - Ship করার আগে tune করা মডেলকে prompt করা মডেলের সাথে তুলনা করা, প্রতিটি বিভাগ ধরে এবং যেসব কাজের জন্য tune করা হয়নি সেগুলোতেও।
quiz:
  - question: আপনার assistant-কে এমন দাম নিয়ে উত্তর দিতে হয় যা প্রতি সপ্তাহে বদলায়। আগে কী চেষ্টা করা উচিত?
    options:
      - "প্রতি সপ্তাহে দামের তালিকা দিয়ে মডেল fine-tune করা"
      - "শূন্য থেকে একটি মডেল ট্রেইন করা"
      - "Temperature বাড়ানো"
      - "বর্তমান দামের তালিকা retrieve করে প্রাসঙ্গিক লাইনগুলো prompt-এ দেওয়া"
    explanation: Fine-tuning আচরণ শেখায়, এটি হালনাগাদ তথ্যের নির্ভরযোগ্য ভাণ্ডার নয়। বদলাতে থাকা তথ্যের জায়গা retrieval বা ডেটাবেস।
  - question: LoRA কী ট্রেইন করে?
    options:
      - "মডেলের সব weight, শুধু আরও ধীরে"
      - "শুধু tokenizer"
      - "বেছে নেওয়া weight matrix-এর পাশে দুটি ছোট matrix, মূল weight-গুলো frozen থাকে"
      - "আরেকটি সম্পূর্ণ মডেল, যা প্রথমটিকে যাচাই করে"
    explanation: ছোট দুটি matrix-এর গুণফল frozen matrix-এর আউটপুটের সাথে যোগ হয়। বদলায় শুধু ছোট matrix দুটি, তাই memory আর ফাইলের আকার অনেক কমে যায়।
  - question: 1024 ইনপুট, 4096 আউটপুট আর rank 8-এর একটি matrix-এর জন্য LoRA parameter। এটি কী প্রিন্ট করে?
    explanation: A হলো 8 x 1024 = 8,192টি সংখ্যা আর B হলো 4096 x 8 = 32,768টি। পুরো matrix-এ আছে 4,194,304টি, অর্থাৎ LoRA তার প্রায় 1% ট্রেইন করে।
  - question: Dataset-এ একই গ্রাহকের দশটি message আছে, কিছু training-এ আর কিছু test set-এ। এটি সমস্যা কেন?
    options:
      - "তাঁর message-গুলো একে অপরের মতো, তাই test-এর score নতুন গ্রাহক সামলানোর ক্ষমতা না মেপে চেনা জিনিস চিনতে পারা মাপে"
      - "গ্রাহক অভিযোগ করতে পারেন"
      - "ফাইলটি অতিরিক্ত বড় হয়ে যায়"
      - "Row-গুলো আলাদা হলে কোনো সমস্যা নেই"
    explanation: সম্পর্কিত row তথ্য ফাঁস করে। গ্রাহক, কথোপকথন বা ডকুমেন্ট ধরে ভাগ করুন, যাতে সম্পর্কিত সবকিছু এক পাশেই থাকে।
  - question: গ্রাহক ধরে ভাগ করা হচ্ছে। এটি কী প্রিন্ট করে?
    explanation: c1-এর দুটি message একসাথে test set-এ যায়, তাই training-এর জন্য থাকে শুধু c2-এর message।
  - question: Tune করা মডেল পেল 80%, prompt করা মডেল 70%, কিন্তু "other" বিভাগে tune করা মডেল 50% থেকে 0%-এ নেমে গেছে। কী করবেন?
    options:
      - "Ship করব, কারণ গড় বেশি"
      - "ব্যর্থ বিভাগটি খুঁটিয়ে দেখব, তার উদাহরণ যোগ বা সংশোধন করব, আবার tune করব, আর ততদিন prompt করা মডেলই চালু রাখব"
      - "Test set থেকে বিভাগটি মুছে দেব"
      - "Training loss শূন্য না হওয়া পর্যন্ত rank বাড়াব"
    explanation: গড় এমন একটি বিভাগকে আড়াল করতে পারে যা আর কাজই করে না। সাধারণ কারণ হলো সেই বিভাগের উদাহরণ খুব কম বা অস্পষ্ট।
  - question: Training loss কমেই চলেছে, কিন্তু আলাদা রাখা উদাহরণে loss বাড়তে শুরু করেছে। এর অর্থ কী?
    options:
      - "Training ভালো চলছে, তাই আরও epoch যোগ করুন"
      - "Learning rate শূন্য"
      - "মডেল training উদাহরণ মুখস্থ করছে; আগে থামান, অথবা আরও বৈচিত্র্যময় ডেটা আনুন"
      - "আলাদা রাখা উদাহরণগুলো ভুল"
    explanation: এটি সাধারণ overfitting। Fine-tuning-এর ছোট dataset দ্রুত মুখস্থ হয়ে যায়, প্রায়ই কয়েক epoch-এর মধ্যেই।
exercise:
  prompt: >
    `lora_params` সম্পূর্ণ করুন, যাতে এটি একটি matrix-এর জন্য ট্রেইনযোগ্য weight-এর সংখ্যা ফেরত দেয়: A-র `r`টি row আর `d_in`টি
    column, B-র `d_out`টি row আর `r`টি column। প্রোগ্রামটির প্রিন্ট করা উচিত `rank 4: 8192`, `rank 8: 16384` ও
    `rank 16: 32768`।
  hint: একটি matrix-এ ঘরের সংখ্যা হলো row গুণ column। A আর B-র ঘরগুলো যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

"চলুন নিজেদের মডেল ট্রেইন করি" - AI প্রজেক্টের সবচেয়ে ব্যয়বহুল বাক্যগুলোর একটি। কখনো কখনো কথাটা ঠিক। Tune করা ছোট একটি মডেল দশ লাখ
message দ্রুত আর সস্তায় label করতে পারে, ঠিক আপনার দরকারি format-এ। কিন্তু প্রায়ই কথাটা ভুল: দল এক মাস ধরে ডেটা জোগাড় করে এমন কিছুর
জন্য, যা একটি ভালো prompt বা একটি search ধাপেই মিটে যেত। AI engineer হিসেবে আপনাকে জানতে হবে আপনি কোন পরিস্থিতিতে আছেন, সঠিক জিনিস
শেখায় এমন ডেটা কীভাবে প্রস্তুত করতে হয়, আর ফলাফল যে আগের চেয়ে ভালো তা কীভাবে প্রমাণ করতে হয়।

## সহজ ব্যাখ্যা

**Fine-tuning** মানে আগে থেকে তৈরি একটি মডেলের training আপনার নিজের উদাহরণ দিয়ে চালিয়ে যাওয়া। প্রতিটি উদাহরণে থাকে একটি ইনপুট আর
আপনি যে উত্তরটি চান। Weight-গুলো একটু একটু করে সরে, ফলে আচরণটা prompt-এর নির্দেশ না থেকে অভ্যাসে পরিণত হয়।

| সমস্যা | প্রথম পছন্দ |
|---|---|
| নির্দেশ অস্পষ্ট, format মাঝে মাঝে ভুল হয় | ভালো prompt, উদাহরণ, structured output |
| মডেলের কাছে তথ্য নেই, অথবা তথ্য বদলায় | retrieval (RAG) বা ডেটাবেস |
| যথেষ্ট জানে, কিন্তু ভালো prompt-এর পরেও সরু একটি কাজ, সুর বা format-এ একেকবার একেক রকম | fine-tuning |
| লম্বা prompt কাজ করে, কিন্তু অনেক বেশি ব্যবহারে খুব ধীর বা ব্যয়বহুল | ছোট একটি মডেল fine-tune করা |

উপর থেকে নিচে এগোন। সারিগুলো মেলানোও যায়: tune করা মডেলও retrieve করা ডকুমেন্ট পড়তে পারে।

ফলাফল ঠিক করে দেয় **ডেটা**। হেলাফেলায় বানানো হাজার হাজার উদাহরণের চেয়ে যত্নে বানানো কয়েকশ উদাহরণ সাধারণত বেশি শেখায়। ভালো উদাহরণ
সঠিক হয়, একে অপরের সাথে মেলে, আসল ইনপুটের মতো দেখায় (বানান ভুলসহ), আর বিরল পরিস্থিতিগুলোও ধরে।

**Full fine-tuning** প্রতিটি weight বদলায় আর প্রচুর memory নেয়। **LoRA** (low-rank adaptation) মডেলটিকে frozen রেখে বেছে নেওয়া
weight matrix `W`-এর পাশে দুটি ছোট matrix বসায়, `A` আর `B`:

```text
 output = W x  +  (alpha / r) * B (A x)

 W : d_out x d_in   frozen            A : r x d_in    trained
 r : rank, যেমন 8                     B : d_out x r   trained
```

`A` ইনপুটকে চেপে `r`টি সংখ্যায় নামায়, `B` সেগুলোকে আবার ছড়িয়ে দেয়। পরিবর্তনটা কতটা জোরে গোনা হবে তা ঠিক করে `alpha`। ফলাফলের নাম
**adapter**, ছোট একটি ফাইল। একটি base model-এর জন্য কয়েকটি adapter রাখা যায়, কিংবা একটিকে weight-এর সাথে মিশিয়েও (merge) দেওয়া যায়।

Tuning চালানো যায় open একটি মডেল নিয়ে নিজের GPU-তে, অথবা এই সুবিধা দেয় এমন provider-এর মাধ্যমে। কোন মডেল tune করা যায় আর দাম কত, তা
ঘন ঘন বদলায়। পরিকল্পনায় ধরার আগে provider-এর বর্তমান documentation দেখে নিন।

## বাস্তব জীবনের উপমা

Support desk-এ নতুন একজন সহকর্মী এলেন। ভালো prompt হলো পরিষ্কার লেখা একটি কাজের তালিকা। Retrieval হলো সেই তাক, যেখানে হালনাগাদ handbook
রাখা। Fine-tuning হলো অভিজ্ঞ একজন সহকর্মীর পাশে এক মাস বসে কাজ শেখা: এরপর কথার সুর আর কাজের ধরন ভেতরে গেঁথে যায়, তালিকা আর লাগে না।
কিন্তু সেই অভিজ্ঞ সহকর্মী অগোছালো হলে তাঁর বদভ্যাসও শেখা হয়ে যায়। আর প্রতি সপ্তাহের দামের তালিকা কেউ এভাবে শেখাতে যাবে না। সেটার
জন্যই তো তাক।

## ছবিতে ব্যাখ্যা

```text
 1 baseline     সেরা prompt (+ retrieval)  --> test set-এ score           <- এই সংখ্যাটিকেই হারাতে হবে
                                                     |
 2 data         জোগাড় -> পরিষ্কার -> গ্রাহক/ডকুমেন্ট ধরে ভাগ
                                      |                \
 3 tune         TRAIN-এ LoRA, নজর VALIDATION-এ          \--> TEST: শেষ পর্যন্ত ছোঁয়া যাবে না
                                      |
 4 compare      একই test set: মোট + প্রতিটি বিভাগ + অসম্পর্কিত কাজ
                                      |
 5 decide       ভালো, আর জরুরি কিছু ভাঙেনি?  -- না --> 2-এ ফিরুন (সাধারণত ডেটার দোষ)
                                      | হ্যাঁ
                আগে অল্প traffic, পুরনো সংস্করণ ফেরার জন্য তৈরি
```

## কোড উদাহরণ

বেশিরভাগ কাজ 2 নম্বর ধাপে। এই প্রোগ্রাম কাঁচা উদাহরণ যাচাই করে আর ভালোগুলো ভাগ করে।

```python
import json
from collections import Counter

RAW = """
{"customer": "c1", "input": "Card charged twice for one order", "output": "billing"}
{"customer": "c1", "input": "I was charged twice again!", "output": "billing"}
{"customer": "c2", "input": "Where is my parcel?", "output": "delivery"}
{"customer": "c3", "input": "where is my parcel?  ", "output": "returns"}
{"customer": "c4", "input": "The shirt is too small, can I send it back?", "output": "returns"}
{"customer": "c5", "input": "Rider never called me", "output": "Delivery"}
{"customer": "c6", "input": "", "output": "other"}
{"customer": "c7", "input": "bKash payment failed but money was cut", "output": "billing"}
{"customer": "c8", "input": "Do you have a shop in Khulna?", "output": "other"}
{"customer": "c9", "input": "Parcel left with the wrong neighbour", "output": "delivery"
""".strip().splitlines()

LABELS = {"billing", "delivery", "returns", "other"}

def load(lines):
    good, problems, seen = [], [], {}
    for number, line in enumerate(lines, start=1):
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            problems.append(f"line {number}: not valid JSON")
            continue
        key = " ".join(row["input"].lower().split())          # same text, ignoring case and spaces
        if not key:
            problems.append(f"line {number}: empty input")
        elif row["output"] not in LABELS:
            problems.append(f"line {number}: unknown label {row['output']!r}")
        elif key in seen and seen[key] != row["output"]:
            problems.append(f"line {number}: contradicts an earlier label ({seen[key]})")
        elif key in seen:
            problems.append(f"line {number}: duplicate")
        else:
            seen[key] = row["output"]
            good.append(row)
    return good, problems

def split_by_customer(rows, held_out):
    train = [r for r in rows if r["customer"] not in held_out]
    test = [r for r in rows if r["customer"] in held_out]
    return train, test

rows, problems = load(RAW)
print("\n".join(problems))
train, test = split_by_customer(rows, held_out={"c1", "c8"})
print("train", len(train), dict(Counter(r["output"] for r in train)))
print("test ", len(test), dict(Counter(r["output"] for r in test)))
```

একটি LoRA adapter কতটা ছোট?

```python
def lora_params(d_in, d_out, r):
    return r * d_in + d_out * r            # A is r x d_in, B is d_out x r

d, layers, targets = 2048, 24, 2           # a small model: tune 2 square matrices per layer
full = d * d * targets * layers
for r in (4, 8, 16):
    lora = lora_params(d, d, r) * targets * layers
    print(f"r={r:<2}  trained {lora:>9,} of {full:,}  = {lora / full:.2%}")
```

Hugging Face-এর `trl` আর `peft` দিয়ে আসল training-এর কোড ছোট। এতে GPU আর download লাগে, তাই এই block-টি আমরা চালাইনি; নামগুলো TRL
1.20 আর PEFT 0.22-এর official documentation (ডিসেম্বর 2026) অনুযায়ী লেখা।

```python norun
from datasets import Dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

SYSTEM = "Classify the customer message: billing, delivery, returns or other. Reply with the label only."

def to_chat(row):
    return {
        "prompt": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": row["input"]}],
        "completion": [{"role": "assistant", "content": row["output"]}],
    }

trainer = SFTTrainer(
    model="your-org/small-instruct-model",       # an open model whose licence allows your use
    args=SFTConfig(output_dir="ticket-adapter", num_train_epochs=3, learning_rate=1e-4,
                   eval_strategy="epoch"),
    train_dataset=Dataset.from_list([to_chat(r) for r in train_rows]),
    eval_dataset=Dataset.from_list([to_chat(r) for r in validation_rows]),
    peft_config=LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05, task_type="CAUSAL_LM"),
)
trainer.train()
trainer.save_model()                             # saves the adapter, not a copy of the whole model
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রতিটি লাইন একটি JSON object (**JSONL** format)। ভাঙা লাইন প্রোগ্রাম থামায় না, তার নম্বরসহ জানানো হয়: 10 নম্বর লাইনে শেষের বন্ধনীটি
   নেই।
2. `key` ছোট-বড় হাতের অক্ষর আর স্পেস উপেক্ষা করে। এভাবেই ধরা পড়ে যে লাইন 4 আসলে লাইন 3-এর একই প্রশ্ন, কিন্তু label আলাদা। প্রোগ্রাম
   প্রথমটি রাখে; বাস্তবে কোন label ঠিক তা একজন মানুষকেই ঠিক করতে হবে।
3. বড় হাতের অক্ষরে লেখা `Delivery` একটি অচেনা label। মডেলের কাছে `delivery` আর `Delivery` দুটি আলাদা উত্তর, আর সে দুটোকে গুলিয়ে ফেলতে
   শিখত।
4. দশটি লাইনের ছয়টি টেকে। আসল ডেটা প্রথমবার দেখলে এমনটাই স্বাভাবিক।
5. `split_by_customer` c1-এর সব message test set-এ পাঠায়। আউটপুটে নতুন একটি সমস্যা ধরা পড়ে: training set-এ `other`-এর কোনো উদাহরণই
   নেই। এত কম row নিয়ে training শুরু করার আগে আরও ডেটা জোগাড় করতে হবে।
6. LoRA-র টেবিল প্রিন্ট করে `0.39%`, `0.78%` ও `1.56%`। Rank দ্বিগুণ করলে adapter-ও দ্বিগুণ হয়।
7. Training block-এর `train_rows` আর `validation_rows` উপরের `train`-এর মতোই দুটি লিস্ট। `prompt` আর `completion` আলাদা, আর তখন TRL
   শুধু completion-এর উপর loss হিসাব করে। System message-টি হুবহু সেটিই হতে হবে, যা পরে production-এ ব্যবহার করবেন।

## আরেকটি উদাহরণ

এবার 4 আর 5 নম্বর ধাপ। একই দশটি test message-এর উত্তর দিয়েছে prompt করা মডেল আর tune করা মডেল। (পদ্ধতিটা দেখানোর জন্য উত্তরগুলো
বানানো।)

```python
truth =  ["billing", "delivery", "returns", "other", "billing", "delivery", "returns", "delivery", "other", "billing"]
prompt = ["billing", "delivery", "delivery", "other", "billing", "returns", "returns", "delivery", "billing", "billing"]
tuned =  ["billing", "delivery", "returns", "delivery", "billing", "delivery", "returns", "delivery", "delivery", "billing"]

def accuracy(answers):
    return sum(a == t for a, t in zip(answers, truth)) / len(truth)

def recall(answers, label):
    mine = [a for a, t in zip(answers, truth) if t == label]
    return mine.count(label) / len(mine)

print(f"accuracy: prompt {accuracy(prompt):.0%}, tuned {accuracy(tuned):.0%}")
for label in sorted(set(truth)):
    print(f"{label:<9} prompt {recall(prompt, label):.0%}  tuned {recall(tuned, label):.0%}")

fixed = sum(p != t and q == t for p, q, t in zip(prompt, tuned, truth))
broken = sum(p == t and q != t for p, q, t in zip(prompt, tuned, truth))
print(f"fixed {fixed}, broken {broken}")

general = {"prompt": 0.92, "tuned": 0.81}          # score on a small set of unrelated tasks
worst = min(recall(tuned, label) for label in set(truth))
ship = accuracy(tuned) > accuracy(prompt) and worst >= 0.6 and general["prompt"] - general["tuned"] <= 0.05
print("ship the tuned model:", ship)
```

এখানে নতুন যা আছে:

* মোট হিসাবে `70%` থেকে `80%`-এ উন্নতি। শুধু এই সংখ্যাটি স্লাইডে দিলে সবাই হাততালি দিত।
* বিভাগ ধরে দেখলে `other` নেমে গেছে `50%` থেকে `0%`-এ: tune করা মডেল ভুলেই গেছে যে এমন একটি উত্তর আছে। `other`-এর উদাহরণ ছাড়া
  training set ঠিক এটাই করে।
* `fixed 2, broken 1` দুটি মডেলকে message ধরে ধরে তুলনা করে। আগে পড়ুন যেগুলো ভেঙেছে।
* `general` এমন কাজ যাচাই করে যার জন্য tune করা হয়নি। অন্য ক্ষমতা হারিয়ে ফেলার নাম **catastrophic forgetting**।
* Ship করার নিয়মটি ফলাফল দেখার আগেই কোডে লেখা ছিল, আর সেটি প্রিন্ট করে `False`। 0.6 আর 0.05 সীমা দুটি উদাহরণ মাত্র; আপনার দলকেই
  এগুলো ঠিক করতে হবে। আর সত্যিকারের সিদ্ধান্তের জন্য দশটি message একেবারেই কম।

## সাধারণ ভুলগুলো

* **Baseline ছাড়া tune করা।** আগে যতটা ভালো পারেন একটি prompt লিখে মাপুন। প্রায়ই সেখানেই কাজ শেষ।
* **তথ্য শেখানো।** মডেল শেখে এমনভাবে *কথা বলতে* যেন সে সব জানে, আর বাকিটা বানিয়ে ফেলতে পারে।
* **অসঙ্গত label।** দুজন মানুষ একই message-এ আলাদা label দিলে মডেল সেই বিভ্রান্তিটাই শেখে। আগে label দেওয়ার ছোট একটি নির্দেশিকা
  লিখুন।
* **সম্পর্কিত row এলোমেলোভাবে ভাগ করা।** গ্রাহক, কথোপকথন বা ডকুমেন্ট ধরে ভাগ করুন।
* **Production-এ অন্য prompt format।** Training-এর একই system message আর chat template ব্যবহার করুন।
* **অতিরিক্ত epoch।** Validation loss-এর দিকে নজর রাখুন আর সেরা checkpoint-টি রাখুন।
* **Training set-এ ব্যক্তিগত তথ্য।** মডেল যা দেখেছে তা হুবহু বলে ফেলতে পারে। নাম, ফোন নম্বর আর account নম্বর সরান, আর ডেটাটা ব্যবহারের
  অনুমতি আদৌ আছে কি না দেখে নিন।
* **রক্ষণাবেক্ষণ ভুলে যাওয়া।** নতুন বিভাগ বা নতুন base model এলে আবার tune আর পরীক্ষা করতে হয়। ডেটা, setting আর score একসাথে রাখুন।

## নিজে চেষ্টা করুন

1. **একটি duplicate।** `load`-কে দুটি লাইন দিন, যাদের input `"Hello"` আর `"hello "`, দুটোর label-ই `other`।
   *প্রত্যাশিত:* একটি ভালো row আর একটি সমস্যা, `line 2: duplicate`।
2. **অন্যভাবে ভাগ।** `held_out={"c2", "c7"}` ব্যবহার করুন।
   *প্রত্যাশিত:* test set-এ 2টি row, একটি `delivery` আর একটি `billing`, আর training set-এ 4টি।
3. **নিয়ম শিথিল করলে।** দ্বিতীয় উদাহরণে `worst >= 0.6` বদলে `worst >= 0` আর `0.05` বদলে `0.2` করুন।
   *প্রত্যাশিত:* `ship the tuned model: True`। ডেটা বদলায়নি, বদলেছে শুধু আপনার মানদণ্ড।

প্রথমবার training চালানোর আগেই ship করার নিয়মটি লিখে রাখুন। পরে সেটি একটু এদিক-ওদিক করার লোভ সামলানো কঠিন।

## ছোট অ্যাসাইনমেন্ট

নিজের চারপাশ থেকে সরু একটি কাজ বেছে নিন, যেমন স্কুলের অফিসে আসা অভিযোগ ভাগ করা। এক পৃষ্ঠার একটি পরিকল্পনা লিখুন: baseline হিসেবে সেরা
prompt, retrieval দিয়ে কাজটা হয় কি না আর কেন, JSONL আকারে বিশটি training উদাহরণ, ভাগ করার নিয়ম, আর ship করার তিনটি শর্ত। উদাহরণগুলো
`load` দিয়ে চালিয়ে দেখুন। শেষে সৎ একটি বাক্য: আপনি আদৌ fine-tune করতেন কি?

## সারসংক্ষেপ

* আগে ভালো prompt, তারপর retrieval; tune করুন স্থির আচরণ, format, সুর, অথবা বেশি ব্যবহারে খরচ কমানোর জন্য।
* Training-এর setting-এর চেয়ে পরিষ্কার, সঙ্গতিপূর্ণ আর ঠিকভাবে ভাগ করা উদাহরণ বেশি গুরুত্বপূর্ণ।
* LoRA মডেলকে frozen রেখে বেছে নেওয়া প্রতিটি layer-এ দুটি ছোট matrix ট্রেইন করে, প্রায়ই তাদের weight-এর 1%-এর আশেপাশে বা তারও কম।
* Baseline-এর সাথে তুলনা করুন মোট হিসাবে, বিভাগ ধরে আর অসম্পর্কিত কাজে, আগে থেকে লেখা একটি নিয়ম দিয়ে।
* এরপর: মডেলকে টেক্সটের চেয়ে বেশি কিছু দেওয়া - **ছবি, অডিও আর ডকুমেন্ট**।
