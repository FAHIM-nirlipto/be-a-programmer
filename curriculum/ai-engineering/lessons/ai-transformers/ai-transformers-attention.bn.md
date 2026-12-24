---
title: "Transformer-এর ভেতরে: ধাপে ধাপে self-attention"
objectives:
  - একটি transformer-এর ভেতর দিয়ে একটি বাক্যকে অনুসরণ করা - token id, embedding, অবস্থানের তথ্য, স্তরে স্তরে block, আউটপুট।
  - query, key ও value থেকে scaled dot-product attention হিসাব করা, এবং sqrt(d_k) scaling ব্যাখ্যা করা।
  - causal mask সঠিকভাবে প্রয়োগ করা এবং decoder মডেলের কেন এটি লাগে তা ব্যাখ্যা করা।
  - multi-head attention এবং encoder-only, decoder-only ও encoder-decoder মডেলের পার্থক্য ব্যাখ্যা করা।
quiz:
  - question: softmax-এর আগে attention score-কে sqrt(d_k) দিয়ে ভাগ করা হয় কেন?
    options:
      - "GPU-তে হিসাব দ্রুত করার জন্য"
      - "লম্বা ভেক্টরের dot product বড় হয়ে যায়, যা softmax-কে প্রায় one-hot weight ও ক্ষুদ্র gradient-এর দিকে ঠেলে দেয়; scaling সেগুলোকে সুস্থ সীমায় রাখে"
      - "score-কে probability বানানোর জন্য"
      - "কারণ key-গুলো sqrt(d_k) দৈর্ঘ্যে normalise করা থাকে"
    explanation: dimension বাড়ার সাথে dot product-এর variance বাড়ে। scaling ছাড়া softmax saturate হয় এবং training ধীর হয় বা থমকে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: "dot product হলো 1*2 + 2*1 + 2*0 + 0*4 = 4। d_k হলো 4, তাই scaled score 4 / 2 = 2.0।"
  - question: GPT বা Llama-র মতো decoder-এ causal mask কী করে?
    options:
      - "padding token-কে loss থেকে লুকায়"
      - "প্রতিটি অবস্থানকে তার পরের অবস্থানগুলোতে attend করা থেকে আটকায়, যাতে মডেল যে token অনুমান করবে তা উঁকি দিয়ে দেখতে না পারে"
      - "vocabulary থেকে বিরল শব্দ সরিয়ে দেয়"
      - "training-এর সময় এলোমেলোভাবে attention head বাদ দেয়"
    explanation: softmax-এর আগে ভবিষ্যৎ অবস্থানের score minus infinity করা হয়, তাই তাদের weight ঠিক 0 হয়ে যায়।
  - question: "এটি একটি causal mask প্রিন্ট করে ('x' = attend করতে পারে)। এটি কী প্রিন্ট করে?"
    explanation: রো i হলো query-র অবস্থান। এটি নিজেকে ও আগের সব অবস্থান দেখতে পারে, পরেরগুলো কখনো নয় - একটি lower-triangular নকশা।
  - question: "একটি মডেলের d_model = 768 এবং 12টি attention head। সাধারণত প্রতিটি head-এর query ভেক্টরে কয়টি dimension থাকে?"
    options: ["768", "12", "64", "9216"]
    explanation: মডেলের dimension head-গুলোর মধ্যে ভাগ হয় - 768 / 12 = 64 - এবং head-গুলোর আউটপুট জোড়া দিয়ে আবার 768 হয়।
  - question: "আপনাকে দ্রুত ও সস্তায় support ticket-কে 8টি category-তে classify করতে হবে। কোন পরিবারটি স্বাভাবিকভাবে মানানসই?"
    options:
      - "classification head-সহ BERT-এর মতো encoder-only মডেল"
      - "লম্বা উত্তর তৈরি করা decoder-only chat মডেল"
      - "encoder-decoder অনুবাদ মডেল"
      - "text-to-image মডেল"
    explanation: encoder পুরো ইনপুট দুই দিক থেকে পড়ে এবং classify করার মতো একটি representation তৈরি করে। decoder উজ্জ্বল text তৈরিতে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "exp(-inf) হলো 0.0, তাই mask করা অবস্থান কোনো weight পায় না এবং বাকি দুটি সমান score বাকিটা ভাগ করে নেয়।"
  - question: একটি prompt 1,000 থেকে বেড়ে 4,000 token হলো। প্রতি head ও layer-এ attention score-এর সংখ্যা মোটামুটি কীভাবে বদলায়?
    options:
      - "একই থাকে"
      - "4 গুণ বড় হয়"
      - "16 গুণ বড় হয়"
      - "অর্ধেক হয়"
    explanation: "প্রতিটি token প্রতিটি token-এর সাথে তুলনা হয়, তাই সংখ্যাটি দৈর্ঘ্যের বর্গের সাথে বাড়ে: 4-এর বর্গ 16। causal mask প্রায় অর্ধেক জোড়া সরায়, কিন্তু বর্গাকার বৃদ্ধি সরায় না।"
exercise:
  prompt: >
    `attention_weights(q, keys)` সম্পূর্ণ করুন যাতে এটি একটি key-এর list-এর বিপরীতে একটি query-র attention weight ফেরত
    দেয়: প্রতিটি key-এর সাথে dot product, sqrt(d_k) দিয়ে ভাগ (d_k হলো query-র দৈর্ঘ্য), তারপর softmax। প্রোগ্রামটি
    weight-গুলো 3 দশমিক ঘরে round করে প্রিন্ট করে।
  hint: "scores = [sum(a*b for a, b in zip(q, k)) / math.sqrt(len(q)) for k in keys]; তারপর প্রতিটির exponential নিয়ে মোট দিয়ে ভাগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

AI ইঞ্জিনিয়ার হিসেবে আপনি যে মডেলই ব্যবহার করবেন তার প্রায় সবই - GPT ধাঁচের chat মডেল, Llama, Qwen, BERT ধাঁচের
classifier, embedding মডেল, speech-এর জন্য Whisper - একটি **transformer**। architecture-টি 2017 সালে অনুবাদের জন্য আনা
হয়েছিল এবং তারপর প্রায় সবখানে পুরনো recurrent network-এর জায়গা নিয়েছে। এর মূল কৌশল **attention** বাস্তবে দেখা অনেক কিছু
ব্যাখ্যা করে: context window-র সীমা কেন আছে, লম্বা prompt কেন ধীর ও ব্যয়বহুল, মডেল কেন 2,000 token আগে বলা একটি তথ্য "পেছনে
তাকিয়ে" দেখতে পারে, আর কিছু মডেল কেন classify করতে পারে কিন্তু chat করতে পারে না। একটি শূন্য থেকে train করতে হবে না, তবে
কাগজে attention হিসাব করতে পারা উচিত।

## সহজ ব্যাখ্যা

একটি transformer token-এর একটি sequence-কে ভেক্টরের একটি sequence-এ রূপান্তর করে, একই রকম **block**-এর একটি stack-এর ভেতর
দিয়ে সেই ভেক্টরগুলোকে পরিমার্জন করে, এবং শেষে সেগুলো দিয়ে prediction করে।

1. **Token id।** tokenizer text-কে token-এ ভাগ করে প্রতিটিকে একটি integer id-তে map করে (পদ্ধতিটি পরের লেসনে)।
2. **Token embedding।** প্রতিটি id একটি শেখা টেবিলের একটি রো বাছে, পাওয়া যায় `d_model` সাইজের ভেক্টর (BERT-base-এ 768,
   Llama-3-8B-তে 4096)।
3. **অবস্থানের তথ্য (positional information)।** attention নিজে থেকে ক্রম উপেক্ষা করে - "dog bites man" আর "man bites dog"
   একই দেখাত। মূল paper প্রতিটি অবস্থানের ভেক্টরে বিভিন্ন frequency-র স্থির sine ও cosine তরঙ্গ *যোগ* করেছিল; BERT ও GPT-2
   এর বদলে একটি position টেবিল শেখে; বেশিরভাগ আধুনিক LLM ব্যবহার করে **RoPE** (rotary position embedding), যা query ও key
   ভেক্টরকে অবস্থান-নির্ভর কোণে ঘোরায়।
4. **Block।** প্রতিটি block-এর দুটি অংশ: **self-attention**, যেখানে প্রতিটি token অন্য token থেকে তথ্য সংগ্রহ করে, এবং প্রতিটি
   token-এ আলাদাভাবে প্রয়োগ হওয়া একটি ছোট **feed-forward network**। দুটি অংশই residual connection (`x + sublayer(x)`) ও
   layer normalisation-এ মোড়া, যা গভীর stack-কে train করার যোগ্য রাখে।
5. **Output head।** language model-এ প্রতিটি অবস্থানের শেষ ভেক্টরকে প্রতি vocabulary token-এ একটি করে logit-এ project করা হয় -
   LLM লেসনে দেখা next-token score।

**Self-attention** একটি নরম lookup-এর মতো কাজ করে। প্রতিটি token ভেক্টর `x` থেকে layer-টি শেখা weight matrix দিয়ে তিনটি নতুন
ভেক্টর বানায়:

* একটি **query** `q = x Wq` - "আমি কী খুঁজছি?"
* একটি **key** `k = x Wk` - "আমার ভেতরে কী আছে?"
* একটি **value** `v = x Wv` - "আমাকে বাছলে আমি কী তুলে দেব?"

token *i* ও token *j*-এর মিল হলো dot product `q_i . k_j`। একে `sqrt(d_k)` (key-এর দৈর্ঘ্য) দিয়ে ভাগ করুন, softmax দিয়ে
score-এর প্রতিটি রো-কে weight বানান, এবং value ভেক্টরগুলোর weighted average আউটপুট দিন:

```text
 Attention(Q, K, V) = softmax( Q K^T / sqrt(d_k) ) V
```

scaling গুরুত্বপূর্ণ: লম্বা ভেক্টরের dot product-এর মান বড় হয়, বড় সংখ্যার softmax প্রায় one-hot হয়, আর প্রায় one-hot softmax-এর
gradient প্রায় শূন্য, তাই শেখা থমকে যায়।

text তৈরি করা মডেলে **causal mask** ব্যবহার হয়। token 5 অনুমান করার সময় মডেলের token 6 ও তার পরেরগুলো দেখা চলবে না। softmax-এর
আগে ভবিষ্যৎ অবস্থানের score minus infinity করা হয়, তাই `exp(-inf) = 0` সেগুলোকে ঠিক শূন্য weight দেয়, আর বাকি weight-এর
যোগফল তখনও 1।

**Multi-head attention** সমান্তরালভাবে কয়েকটি attention চালায়, প্রতিটির নিজস্ব `Wq`, `Wk`, `Wv` ও ছোট dimension
(`d_model / heads`)। একটি head হয়তো খেয়াল রাখে সর্বনামটি কোন বিশেষ্যকে বোঝাচ্ছে, আরেকটি আগের শব্দ, আরেকটি যতিচিহ্ন। তাদের
আউটপুট জোড়া দিয়ে আরেকটি matrix দিয়ে মেশানো হয়।

## বাস্তব জীবনের উপমা

একটি মিটিং কল্পনা করুন যেখানে প্রত্যেকের হাতে একটি প্রশ্ন (query), বুকে নিজের দক্ষতা লেখা একটি badge (key), আর ভাগ করার মতো
নোটের একটি ফোল্ডার (value)। সবাই নিজের প্রশ্নকে প্রতিটি badge-এর সাথে মিলিয়ে দেখে এবং ফোল্ডারগুলোর একটি মিশ্রণ নিয়ে যায়,
যেখানে যে badge যত ভালো মিলেছে তার ভাগ তত বেশি। Multi-head attention হলো একসাথে ভিন্ন ভিন্ন প্রশ্ন নিয়ে এমন কয়েকটি পর্ব
চালানো - একটি বাজেট নিয়ে, একটি deadline নিয়ে। causal mask হলো এই নিয়ম যে আপনি কেবল আপনার আগে যারা বলেছেন তাদের কথাই
শুনতে পারবেন।

## ছবিতে ব্যাখ্যা

```text
 tokens:      "the"      "cat"      "sat"
                |          |          |
 embedding  +  position (যোগ করা বা rotary)
                |          |          |
          +-----v----------v----------v-----+
          |  multi-head self-attention       |  প্রতিটি token যাদের দেখতে পারে
          |  (+ residual, layer norm)        |  তাদের থেকে তথ্য মিশিয়ে নেয়
          +-----+----------+----------+-----+
          |  প্রতি token-এ feed-forward        |
          |  (+ residual, layer norm)        |
          +-----+----------+----------+-----+
                :   N টি block পুনরাবৃত্তি (12, 32, 80 ...)
                v          v          v
 output head: প্রতিটি অবস্থানে next-token logits

 "cat"-এর causal attention weight (রো 2, নিচের কোড থেকে): the=0.52  cat=0.48  sat=0 (ভবিষ্যৎ)
```

## কোড উদাহরণ

ঐচ্ছিক causal mask-সহ scaled dot-product attention, 2-মাত্রিক ভেক্টরের তিন-token-এর একটি বাক্যে। আসল মডেল GPU-তে হাজার হাজার
সংখ্যার matrix দিয়ে ঠিক একই কাজ করে।

```python
import math

def matmul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))]
            for i in range(len(a))]

def softmax(row):
    top = max(row)
    exps = [math.exp(v - top) for v in row]
    total = sum(exps)
    return [e / total for e in exps]

def attention(Q, K, V, causal=False):
    d_k = len(K[0])
    weights = []
    for i, q in enumerate(Q):
        scores = [sum(a * b for a, b in zip(q, k)) / math.sqrt(d_k) for k in K]
        if causal:
            scores = [s if j <= i else float("-inf") for j, s in enumerate(scores)]
        weights.append(softmax(scores))
    return weights, matmul(weights, V)

tokens = ["the", "cat", "sat"]
X = [[1.0, 0.0], [0.5, 1.5], [1.0, 1.0]]          # embedding + position, already added
Wq = [[1.0, 0.0], [0.0, 1.0]]
Wk = [[0.5, 1.0], [1.0, 0.0]]
Wv = [[1.0, 0.0], [0.0, 2.0]]
Q, K, V = matmul(X, Wq), matmul(X, Wk), matmul(X, Wv)

for causal in (False, True):
    weights, out = attention(Q, K, V, causal)
    print("causal" if causal else "full")
    for tok, w, o in zip(tokens, weights, out):
        print(f"  {tok:>3}: weights={[round(x, 2) for x in w]} output={[round(x, 2) for x in o]}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `X`-এ প্রতি token-এ একটি ভেক্টর। আসল মডেলে এটি token embedding যোগ অবস্থানের তথ্য।
2. `Q`, `K` ও `V` হলো একই `X`-এর তিনটি আলাদা projection। এ কারণেই এটি **self**-attention: query, key ও value সবই একই sequence
   থেকে আসে। (encoder-decoder-এর *cross-attention*-এ query আসে decoder থেকে আর key/value আসে encoder থেকে।)
3. প্রতিটি query রো-এর জন্য, প্রতিটি key-এর বিপরীতে score হলো একটি dot product ভাগ `sqrt(2)`।
4. `causal=True` হলে `j > i`-এর score `-inf` হয়। "the" কেবল নিজেকে attend করতে পারে, তাই তার weight রো `[1.0, 0.0, 0.0]`;
   "cat" তার attention "the" ও নিজের মধ্যে 0.52 / 0.48 ভাগ করে; "sat" তিনটি token-ই দেখতে পায়।
5. `softmax` প্রতিটি score রো-কে 1 যোগফলের weight বানায়। আগে রো-এর সর্বোচ্চ মান বিয়োগ করলে overflow হয় না;
   `math.exp(-inf)` সোজা `0.0`।
6. `matmul(weights, V)` প্রতিটি আউটপুট তৈরি করে value ভেক্টরের weighted average হিসেবে। "full" ও "causal" আউটপুট তুলনা করুন:
   শুধু প্রথম দুটি token বদলায়, কারণ শেষ token আগে থেকেই সব দেখতে পারত।
7. একটি আসল block এরপর কয়েকটি head জোড়া দিত, একটি output projection প্রয়োগ করত, residual যোগ করে normalise করত, তারপর
   feed-forward network চালাত।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল self-attention। এবার **padding mask-সহ cross-attention**: decoder-এর একটি query encoder-এর ভেক্টরগুলোর
দিকে তাকায়, আর encoder-এর একটি অবস্থান কেবল padding, যার কোনো weight পাওয়া চলবে না।

```python
import math

def softmax(row):
    top = max(row)
    exps = [math.exp(v - top) for v in row]
    total = sum(exps)
    return [e / total for e in exps]

def cross_attention(q, keys, values, keep):
    d_k = len(q)
    scores = []
    for key, is_real in zip(keys, keep):
        score = sum(a * b for a, b in zip(q, key)) / math.sqrt(d_k)
        scores.append(score if is_real else float("-inf"))
    weights = softmax(scores)
    output = [sum(w * v[j] for w, v in zip(weights, values)) for j in range(len(values[0]))]
    return weights, output

source = ["ami", "bhat", "<pad>"]                 # encoder side
keys = [[1.0, 0.0], [0.0, 2.0], [3.0, 3.0]]
values = [[1.0, 0.0], [0.0, 1.0], [9.0, 9.0]]
query = [0.0, 2.0]                                # decoder side: "which word is the food?"

for keep in ([True, True, True], [True, True, False]):
    weights, output = cross_attention(query, keys, values, keep)
    print([round(w, 2) for w in weights], [round(o, 2) for o in output])
    print("most attended:", source[weights.index(max(weights))])
```

এখানে নতুন যা আছে:

* query আসে **একটি sequence** থেকে, আর key ও value আসে **আরেকটি** থেকে। দুটির দৈর্ঘ্য সমান হতে হবে এমন কোনো বাধ্যতা নেই।
* **padding mask** নির্ভর করে ডেটার উপর (কোন অবস্থানগুলো আসল), causal mask-এর মতো অবস্থানের ক্রমের উপর নয়। দুটোই softmax-এর
  আগে `-inf` ব্যবহার করে।
* mask ছাড়া padding জিতে যায়, কারণ তার key বড়: `[0.01, 0.19, 0.8] [7.17, 7.35]` এবং `most attended: <pad>`।
* mask দিলে তার weight ঠিক শূন্য: `[0.06, 0.94, 0.0] [0.06, 0.94]` এবং `most attended: bhat`।
* আসল মডেলের decoder প্রায়ই দুটি mask একসাথে প্রয়োগ করে, যখন batch-এর বাক্যগুলোর দৈর্ঘ্য আলাদা।

## Encoder, decoder, নাকি দুটোই?

* **Encoder-only** (BERT, RoBERTa, বেশিরভাগ embedding মডেল): কোনো causal mask নেই, প্রতিটি token পুরো ইনপুট দেখে।
  classification, named-entity recognition ও embedding-এ চমৎকার। লম্বা text লিখতে ব্যবহার হয় না।
* **Decoder-only** (GPT পরিবার, Llama, Qwen, Mistral, Gemma): causal mask, পরের token অনুমান করতে train করা। আজকের chat মডেল
  ও code assistant প্রায় সবই এই ধরনের।
* **Encoder-decoder** (T5, BART, Whisper, অনেক অনুবাদ মডেল): encoder ইনপুট পুরোটা পড়ে, একটি causal decoder আউটপুট লেখে এবং
  cross-attention দিয়ে encoder-এর কাছে জেনে নেয়। অনুবাদ ও summarisation-এর মতো "এক text ঢোকে, অন্য text বের হয়" কাজে
  স্বাভাবিক।

Attention প্রতিটি token-কে প্রতিটি token-এর সাথে তুলনা করে, তাই এর খরচ sequence দৈর্ঘ্যের **বর্গের** সাথে বাড়ে। context window
সীমিত ও লম্বা prompt ধীর হওয়ার প্রধান কারণ এটিই।

## সাধারণ ভুলগুলো

* **scaling ভুলে যাওয়া।** `/ sqrt(d_k)` ছাড়াও কোড চলে, কিন্তু weight প্রায় one-hot হয়ে যায় এবং training হিমশিম খায়। এমন বাগ
  crash করে না - চুপচাপ মডেলকে খারাপ করে।
* **softmax-এর পরে mask করা।** softmax-এর পর ভবিষ্যৎ weight শূন্য করলে রো-এর যোগফল আর 1 থাকে না। softmax-এর **আগে** `-inf`
  দিয়ে mask করুন।
* **-inf-এর বদলে 0 দিয়ে mask করা।** 0 score একটি একেবারে স্বাভাবিক score; `exp(0) = 1` তবুও ভবিষ্যৎ token-কে weight দেয়।
* **axis গুলিয়ে ফেলা।** softmax যায় key-গুলো বরাবর (প্রতিটি রো, একটি query-র জন্য), কলাম ধরে নিচের দিকে নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **একটি score scale করুন।** `q = [2, 0, 2, 0]` এবং `k = [1, 1, 3, 1]`। scaled dot-product score কত? *প্রত্যাশিত:* `4.0`।
2. **head ভাগ করুন।** একটি মডেলের `d_model = 4096` এবং 32টি head। প্রতিটি head কতটা চওড়া? *প্রত্যাশিত:* `128`।
3. **mask করা weight।** তিনটি token-এর score একই। causal weight রো-গুলো কী? *প্রত্যাশিত:* `[1, 0, 0]`, `[0.5, 0.5, 0]`
   এবং `[0.33, 0.33, 0.33]`।

অনুশীলন 3 যেকোনো সমান score-এর জন্য খাটে, তাই ব্যাখ্যা করার চেষ্টা করুন কেন score-এর মান কোনো গুরুত্ব রাখে না।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি বাড়িয়ে **two-head attention** করুন: প্রতিটি 2-মাত্রিক `Q`, `K` ও `V` ভেক্টরকে দুটি 1-মাত্রিক অর্ধেকে ভাগ করুন,
প্রতিটি অর্ধেকে আলাদা করে `attention` চালান (তখন `d_k` হয় 1), এবং প্রতি token-এর দুটি আউটপুট ভেক্টর জোড়া দিন। প্রতিটি head-এর
weight রো প্রিন্ট করুন এবং head দুটি কোথায় ভিন্নমত তা লক্ষ্য করুন। তারপর `/ math.sqrt(d_k)` সরিয়ে `X`-কে 10 দিয়ে গুণ করুন:
weight রো-গুলোর কী হয় এবং কেন তা training-এর ক্ষতি করবে তা বর্ণনা করুন।

## সারসংক্ষেপ

* transformer token-কে embed করে, অবস্থানের তথ্য যোগ করে, self-attention ও feed-forward layer-এর stack করা block দিয়ে ভেক্টর
  পরিমার্জন করে, এবং শেষ ভেক্টর থেকে prediction করে।
* Attention হলো `softmax(Q K^T / sqrt(d_k)) V`: query-কে key-এর সাথে তুলনা করুন, normalise করুন, value-র গড় নিন।
* Decoder softmax-এর আগে `-inf` দিয়ে causal mask প্রয়োগ করে, যাতে কোনো অবস্থান ভবিষ্যৎ না দেখে।
* Multi-head attention সমান্তরালভাবে কয়েকটি ছোট attention চালায়; encoder-only, decoder-only ও encoder-decoder মডেল ভিন্ন ভিন্ন
  কাজে মানায়।
* এরপর দেখবেন text কীভাবে token হয় এবং Hugging Face দিয়ে আসল pretrained transformer কীভাবে ব্যবহার করতে হয়।
