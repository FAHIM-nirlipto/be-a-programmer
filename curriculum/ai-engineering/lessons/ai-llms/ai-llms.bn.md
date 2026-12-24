---
title: "Large Language Model: Token, Context আর Temperature"
objectives:
  - Next-token prediction এবং token কী তা ব্যাখ্যা করা।
  - Context window নিয়ে হিসাব করা এবং লম্বা chat কেন কেটে যায় বা খরচ বাড়ায় তা বোঝা।
  - Temperature ও top-p ভেবেচিন্তে ব্যবহার করা এবং কখন temperature 0 রাখতে হয় তা জানা।
  - LLM কেন hallucinate করে তা ব্যাখ্যা করা এবং তা কমানোর বাস্তব উপায়গুলো বলা।
quiz:
  - question: একটি large language model প্রতি ধাপে মূলত কী করে?
    options:
      - "তথ্যের একটি ডেটাবেসে উত্তর খুঁজে দেখে"
      - "সম্ভাব্য প্রতিটি পরবর্তী token-এর probability অনুমান করে একটি বেছে নেয়"
      - "একটি web search চালায়"
      - "Prompt-কে SQL-এ অনুবাদ করে"
    explanation: Generation মানে বারবার next-token prediction। Chat, কোড, tool - বাকি সবকিছু এই লুপের উপরেই তৈরি।
  - question: একটি মডেলের context window 8,192 token। এই সীমার মধ্যে কী কী পড়ে?
    options:
      - "শুধু ব্যবহারকারীর সর্বশেষ মেসেজ"
      - "শুধু মডেলের উত্তর"
      - "System prompt, কথোপকথনের ইতিহাস, আনা ডকুমেন্ট এবং তৈরি হওয়া উত্তর - সব একসাথে"
      - "Training data-র শব্দ সংখ্যা"
    explanation: একটি call-এ মডেল যা পড়ে আর যা লেখে, সবকিছু context window-এর মধ্যে আঁটতে হবে।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: 1-এর চেয়ে ছোট temperature দিয়ে logit ভাগ করলে ব্যবধান বেড়ে যায়, তাই softmax-এর পর শীর্ষ token-টির সম্ভাবনা আরও বাড়ে।
  - question: আপনি invoice নম্বর বের করে JSON বানাচ্ছেন। কোন temperature দিয়ে শুরু করা সবচেয়ে ভালো?
    options: ["0 (বা খুব কম)", "0.9", "1.5", "2.0"]
    explanation: Extraction-এ দরকার ধারাবাহিকতা, সৃজনশীলতা নয়। কম temperature-এ সবচেয়ে সম্ভাব্য token-গুলোই প্রাধান্য পায়।
  - question: আপনার কোম্পানির নীতিমালা নিয়ে বানানো তথ্য (hallucination) কমানোর সবচেয়ে কার্যকর উপায় কোনটি?
    options:
      - "মডেলকে আরও আত্মবিশ্বাসী হতে বলা"
      - "Temperature বাড়ানো"
      - "সংশ্লিষ্ট নীতির টেক্সট prompt-এ দেওয়া (RAG) এবং শুধু সেখান থেকেই উত্তর দিতে বলা"
      - "IMPORTANT শব্দসহ আরও লম্বা system prompt লেখা"
    explanation: সরবরাহ করা ডকুমেন্টের উপর উত্তর দাঁড় করানো, আর "আমি জানি না" বলার অনুমতি দেওয়া - এই দুটি বানানো তথ্য কমায়।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: history[-2:] slice শুধু শেষ দুটি turn রাখে, তাই পরের রিকোয়েস্টে অনেক কম token আবার পাঠাতে হয়।
  - question: একটি chat অ্যাপ প্রতি turn-এ পুরো ইতিহাস আবার পাঠায়। Chat লম্বা হলে মোট input খরচ কীভাবে বাড়ে?
    options:
      - "প্রতি turn-এ একই থাকে"
      - "Turn সংখ্যার চেয়ে অনেক দ্রুত বাড়ে, কারণ প্রতিটি নতুন turn আগের সবগুলোর দাম আবার দেয়"
      - "কমে যায়, কারণ মডেল পুরনো turn মনে রাখে"
      - "শুধু output খরচ বাড়ে"
    explanation: দুটি call-এর মাঝে মডেলের কোনো স্মৃতি থাকে না, তাই 40তম turn-এ আবার 1 থেকে 39 পর্যন্ত সব turn-এর দাম দিতে হয়।
exercise:
  prompt: >
    `softmax_t(logits, t)` সম্পূর্ণ করুন যাতে প্রতিটি logit-কে temperature `t` দিয়ে ভাগ করার পর softmax probability ফেরত দেয়।
    প্রোগ্রামটি temperature 1.0 ও 0.5-এ শীর্ষ token-এর probability 3 দশমিক ঘর পর্যন্ত প্রিন্ট করে।
  hint: "exps = [math.exp(x / t) for x in logits]; return [e / sum(exps) for e in exps]।"
---

## কেন এটা গুরুত্বপূর্ণ

AI engineer হিসেবে আপনি হয়তো কখনোই নিজে কোনো large language model (LLM) train করবেন না, কিন্তু দিনে হাজারবার call করবেন।
প্রতিটি design সিদ্ধান্ত - কতটুকু ইতিহাস পাঠাবেন, উত্তর কীভাবে পুনরাবৃত্তিযোগ্য করবেন, বিল হঠাৎ দ্বিগুণ হলো কেন, মডেল কেন
আত্মবিশ্বাসের সাথে একটি refund policy বানিয়ে বলল - শেষ পর্যন্ত চারটি ধারণায় এসে ঠেকে: **token**, **context window**,
**sampling temperature** আর **hallucination**। যে engineer এগুলো বোঝেন তিনি সস্তা ও নির্ভরযোগ্য product বানান; যিনি বোঝেন না,
তিনি নিজের তৈরি সমস্যার জন্য "AI"-কে দোষ দেন।

## সহজ ব্যাখ্যা

LLM হলো বিপুল টেক্সটে train করা একটি বিশাল neural network (একটি *transformer*), যার কাজ একটিই: **এ পর্যন্ত যে টেক্সট আছে,
তার পরের token অনুমান করা**। একটি অনুচ্ছেদ লিখতে এটি একটি token অনুমান করে, সেটি জুড়ে দেয়, তারপর আবার একই কাজ করে।

**Token** হলো মডেলের পড়া ও লেখার একক। এগুলো শব্দের টুকরো, যা একটি *tokenizer* তৈরি করে: `"unbelievable"` হয়তো হয়ে যায়
`un` + `believ` + `able`। ইংরেজিতে মোটামুটি হিসাব হলো প্রতি token-এ প্রায় 4টি character বা 0.75টি শব্দ; বাংলা, কোড আর বিরল
শব্দে সাধারণত প্রতি শব্দে বেশি token লাগে। দাম, গতি আর সীমা - সবই token-এ মাপা হয়।

**Context window** হলো একটি call-এ মডেল সর্বোচ্চ যত token সামলাতে পারে - *input আর output মিলিয়ে*। দুটি call-এর মাঝে মডেলের
কোনো স্মৃতি নেই: "chat" কাজ করে কারণ আপনার অ্যাপ প্রতিবার কথোপকথনের ইতিহাস আবার পাঠায়। ইতিহাস window ছাড়িয়ে গেলে কিছু একটা
বাদ দিতে হয় বা সংক্ষেপ করতে হয়।

```text
 context window (যেমন 8192 token)
 +----------------+------------------------------+-------------------+---------------+
 | system prompt  | কথোপকথনের ইতিহাস             | আনা ডকুমেন্ট      | উত্তর (জায়গা   |
 | ~300           | প্রতি turn-এ বাড়ে            | ~2000             | ফাঁকা রাখুন)   |
 +----------------+------------------------------+-------------------+---------------+
```

প্রতি ধাপে মডেল তার vocabulary-র প্রতিটি token-এর জন্য একটি score (একটি *logit*) বের করে; **softmax** সেগুলোকে probability বানায়।
**Temperature** softmax-এর আগে logit-গুলোকে ভাগ করে: 1-এর নিচে হলে পছন্দের token-টি আধিপত্য করে (কেন্দ্রীভূত, পুনরাবৃত্তিযোগ্য),
1-এর উপরে হলে distribution সমান হয়ে আসে (বৈচিত্র্যময়, ঝুঁকিপূর্ণ)। Temperature 0 মানে "সবসময় সবচেয়ে সম্ভাব্য token-টি নাও"
(greedy)। **Top-p** (nucleus sampling) সবচেয়ে ছোট সেই token-গুচ্ছটি রাখে যাদের probability যোগ করলে `p` হয়, আর সেখান থেকে sample
করে।

**Hallucination** হলো যখন মডেল সাবলীল অথচ মিথ্যা টেক্সট বানায়: কল্পিত citation, ভুল API প্যারামিটার, অস্তিত্বহীন কোনো নীতি। এর
কারণ, মডেলকে train করা হয়েছে *বিশ্বাসযোগ্য* টেক্সট বানাতে, *যাচাই করা* টেক্সট নয়; তথ্য না থাকলেও সে এমন কিছু অনুমান করে যা
দেখতে ঠিক মনে হয়।

## বাস্তব জীবনের উপমা

LLM হলো খুব পড়ুয়া এক বন্ধুর মতো, যে "আমার বাক্যটা শেষ করো" খেলছে কিন্তু স্মৃতি গোল্ডফিশের মতো। সে লাখ লাখ বই পড়েছে, তাই তার
বাক্য শেষ করাটা চমৎকার শোনায়। কিন্তু সে মনে রাখে শুধু সামনের whiteboard-এ যা লেখা আছে (context window), আর সেই board-এ জায়গা
সীমিত। Board-এ নেই এবং তার পড়াতেও ভালোভাবে ছিল না এমন কিছু জিজ্ঞেস করলেও সে আত্মবিশ্বাসের সাথে বাক্য শেষ করবে - এটাই
hallucination। Temperature হলো তার দুঃসাহস: 0-তে সে সবসময় সবচেয়ে স্বাভাবিক সমাপ্তিটাই বলে।

## কোড উদাহরণ

```python
import math
import random

def rough_tokens(text):
    # crude estimate: about 4 characters per token for English
    return max(1, round(len(text) / 4))

def softmax(logits, temperature):
    if temperature == 0:                       # greedy: all probability on the best token
        best = logits.index(max(logits))
        return [1.0 if i == best else 0.0 for i in range(len(logits))]
    scaled = [x / temperature for x in logits]
    top = max(scaled)
    exps = [math.exp(x - top) for x in scaled]  # subtract max for numerical stability
    total = sum(exps)
    return [e / total for e in exps]

prompt = "The capital of Bangladesh is"
print("estimated tokens:", rough_tokens(prompt))

vocab = [" Dhaka", " Chattogram", " beautiful", " banana"]
logits = [6.0, 3.5, 3.0, -1.0]
for t in (0, 0.5, 1.0, 1.5):
    probs = softmax(logits, t)
    print(f"T={t}: " + ", ".join(f"{w.strip()}={p:.2f}" for w, p in zip(vocab, probs)))

random.seed(7)
probs = softmax(logits, 1.5)
samples = random.choices(vocab, weights=probs, k=10)
print("10 samples at T=1.5:", [s.strip() for s in samples])
```

## ধাপে ধাপে বিশ্লেষণ

1. `rough_tokens` কেবল বাজেটের আনুমানিক হিসাব। আসল কোডে মডেলের নিজস্ব tokenizer ব্যবহার করা হয়, কারণ মডেলভেদে সংখ্যা আলাদা হয়।
2. `softmax` logit-কে এমন probability-তে বদলায় যাদের যোগফল 1। আগে সর্বোচ্চ মানটি বিয়োগ করলে `math.exp`-এ overflow হয় না -
   production কোডও তাই করে।
3. `T=0` হলে ফাংশনটি one-hot distribution ফেরত দেয়: উত্তর সবসময় " Dhaka"।
4. `T=1.0`-এর তুলনায় `T=0.5`-এ " Dhaka" আরও বেশি আধিপত্য করে; `T=1.5`-এ বিকল্পগুলোর probability বাড়ে।
5. `random.choices` `T=1.5`-এ দশটি token sample করে। Seed `7`-এ দশটিই ঘটনাক্রমে " Dhaka" আসে, তবু টেবিল দেখাচ্ছে প্রতিটি draw-এ ভুল
   সমাপ্তির সম্ভাবনা প্রায় 25 % - seed বদলান বা `k` বাড়ান, কিছু দেখতে পাবেন। এ কারণেই সৃজনশীল লেখায় বেশি temperature আর তথ্যভিত্তিক
   কাজে কম temperature ব্যবহার করা হয়।
6. খেয়াল করুন, `T=0`-তেও মডেল ততটুকুই সঠিক যতটুকু তার সর্বোচ্চ score পাওয়া token-টি সঠিক। কম temperature উত্তরকে *ধারাবাহিক*
   করে, *সত্য* করে না।

## আরেকটি উদাহরণ

আপনার product manager জানতে চান লম্বা chat-এ এত খরচ কেন। এই প্রোগ্রামটি ইতিহাস আবার পাঠানো একটি chat-এর token গোনে, আর শুধু শেষ
4টি turn রাখার সাথে তুলনা করে। দামগুলো কাল্পনিক।

```python
PRICE_IN, PRICE_OUT = 1.00, 4.00        # hypothetical dollars per million tokens
SYSTEM, PER_QUESTION, PER_ANSWER = 300, 50, 200

def chat_cost(turns, keep=None):
    total_in = total_out = 0
    history = []                        # tokens of each finished turn
    for _ in range(turns):
        kept = history if keep is None else history[-keep:]
        total_in += SYSTEM + sum(kept) + PER_QUESTION
        total_out += PER_ANSWER
        history.append(PER_QUESTION + PER_ANSWER)
    cost = (total_in * PRICE_IN + total_out * PRICE_OUT) / 1_000_000
    return total_in, total_out, cost

for turns in (5, 20, 40):
    for label, keep in (("full history", None), ("last 4 turns", 4)):
        tin, tout, cost = chat_cost(turns, keep)
        print(f"{turns:>2} turns, {label}: in={tin} out={tout} cost=${cost:.4f}")
```

এখানে নতুন যা আছে:

* Input token-এর দাম দিতে হয় **প্রতি turn-এ নতুন করে**: system prompt, রাখা ইতিহাস আর নতুন প্রশ্ন।
* 5 turn-এ দুটি কৌশলের খরচ সমান (`in=4250`, `$0.0083`), কারণ তখনো কিছুই ছাঁটা হয়নি।
* 40 turn-এ পুরো ইতিহাসে খরচ `in=209000` ও `$0.2410`, আর শেষ-4-turn পদ্ধতিতে `in=51500` ও `$0.0835`। Turn আট গুণ হলে পুরো ইতিহাসে
  খরচ হয় প্রায় 29 গুণ।
* দুই ক্ষেত্রেই output token সমান। ছাঁটলে শুধু input বাঁচে, আর তার দাম হলো মডেল পুরনো turn আর দেখতে পায় না - তাই আসল অ্যাপ একটি
  চলমান সারাংশ (running summary) যোগ করে।

## সাধারণ ভুলগুলো

* **Token-এর বদলে শব্দ গোনা।** সীমা আর দাম token-এ। সবসময় উত্তরের জন্য জায়গা রাখুন: 8,192-এর মধ্যে 8,000 token input দিয়ে ভরলে
  উত্তর মাঝপথে কেটে যাবে।
* **চিরকাল পুরো chat ইতিহাস পাঠানো।** প্রতি turn-এ খরচ বাড়ে, আর একসময় পুরনো মেসেজ window ছাপিয়ে যায়। System prompt, সাম্প্রতিক
  turn-গুলো আর একটি running summary রাখুন।
* **ভাবা যে temperature 0 hallucination দূর করে।** এটি randomness দূর করে, অজ্ঞতা নয়। Grounding (RAG), "আমি জানি না" বলার
  অনুমতি, citation আর validation hallucination কমায়।
* **হিসাব, তারিখ বা হুবহু lookup-এ মডেলের উপর ভরসা করা।** Tool (calculator, database query) ব্যবহার করুন, মডেল সেগুলো call করুক।
* **ধরে নেওয়া যে মডেল সাম্প্রতিক ঘটনা জানে।** মডেলের একটি training cut-off তারিখ আছে। তার পরের যেকোনো তথ্য prompt-এ দিতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি রান করে ফলাফল মিলিয়ে নিন।

1. **আন্দাজ।** `rough_tokens("a" * 100)` আর `rough_tokens("")` প্রিন্ট করুন।
   *প্রত্যাশিত:* `25` এবং `1`।
2. **সমতা।** `softmax([2.0, 2.0], 0.5)` প্রিন্ট করুন।
   *প্রত্যাশিত:* `[0.5, 0.5]`; temperature সমতা ভাঙতে পারে না।
3. **খুব ছোট স্মৃতি।** খরচের উদাহরণে `chat_cost(20, keep=1)` চালিয়ে প্রথম দুটি মান প্রিন্ট করুন।
   *প্রত্যাশিত:* `11750` input token আর `4000` output token।

রান করার আগে আপনার অনুমান লিখে রাখুন; যেখানে চমকে যাবেন, শেখা সেখানেই।

## ছোট অ্যাসাইনমেন্ট

একটি ফাংশন `trim_history(messages, budget)` লিখুন, যেখানে `messages` হলো স্ট্রিংয়ের লিস্ট (পুরনোটি আগে)। `rough_tokens` ব্যবহার
করে **নতুনতম** সেই মেসেজগুলো রাখুন যাদের মোট `budget`-এর মধ্যে থাকে, এবং মূল ক্রমেই ফেরত দিন। পাঁচটি মেসেজ আর 5, 20 ও 1000
token-এর budget দিয়ে পরীক্ষা করুন। তারপর তিনটি বাক্যে লিখুন, প্রতিটি budget-এ আপনার chat assistant কী হারাত এবং running summary
কীভাবে সাহায্য করতে পারত।

## সারসংক্ষেপ

* LLM বারবার পরের token অনুমান করে টেক্সট বানায়; token হলো শব্দের টুকরো।
* Context window input আর output মিলিয়ে সীমা টানে; ইতিহাস সামলানোর দায়িত্ব স্পষ্টভাবে আপনার অ্যাপের।
* Temperature probability distribution-এর আকার বদলায়: extraction ও কোডে কম, brainstorming-এ বেশি।
* তথ্য ছাড়া বিশ্বাসযোগ্য টেক্সট অনুমান করা থেকেই hallucination আসে; grounding, tool, citation আর evaluation দিয়ে তা কমান।
* এরপর: সুগঠিত **prompt** দিয়ে মডেলকে পরিচালনা করা।
