---
title: "Local LLM: Memory, Quantisation আর আঁটে এমন মডেল বাছাই"
objectives:
  - কখন cloud API-র চেয়ে নিজের মেশিনে মডেল চালানো ভালো - privacy, খরচ, offline ব্যবহার - আর কখন নয়, তা ব্যাখ্যা করা।
  - প্যারামিটার সংখ্যা, quantisation আর KV cache থেকে একটি মডেলের প্রয়োজনীয় memory অনুমান করা।
  - GGUF ও প্রচলিত quantisation level (8-bit, 4-bit) এবং তাদের trade-off বর্ণনা করা।
  - Local runtime-গুলো - llama.cpp, Ollama, LM Studio ও vLLM - তুলনা করে পরিস্থিতি অনুযায়ী একটি বেছে নেওয়া।
  - Memory bandwidth থেকে মোটামুটি generation গতি (tokens per second) অনুমান করা।
quiz:
  - question: 7 billion প্যারামিটারের একটি মডেলের WEIGHT, প্রতি weight-এ 4 bit হলে, মোটামুটি কতটা memory নেয়?
    options: ["প্রায় 28 GB", "প্রায় 14 GB", "প্রায় 3.5 GB", "প্রায় 0.9 GB"]
    explanation: "7 billion weight x 4 bit = 28 billion bit = 3.5 billion byte। 8 দিয়ে ভাগ করতে ভুলে গেলে ভুল উত্তর আসে 28 GB।"
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: "Weight-এর গিগাবাইট = প্যারামিটার (billion) x bit / 8। Bit অর্ধেক করলে memory-ও অর্ধেক হয়।"
  - question: আপনি একটি local মডেলের context length 4,096 থেকে 32,768 token করলেন। Memory ব্যবহারে কী হয়?
    options:
      - "কিছুই না - context length শুধু গতিতে প্রভাব ফেলে"
      - "KV cache প্রায় 8 গুণ বাড়ে, কারণ এটি context-এর প্রতিটি token-এর key ও value রাখে"
      - "Weight 8 গুণ বাড়ে"
      - "Memory কমে, কারণ মডেলের কম call লাগে"
    explanation: Weight-এর আকার একই থাকে, কিন্তু KV cache যত token মনে রাখতে হয় তার সমানুপাতে বাড়ে।
  - question: একটি মডেলকে "open-weight" বলা হয়েছে। কোনটি নিশ্চিন্তে ধরে নেওয়া যায়?
    options:
      - "এটি public domain, যেকোনো কাজে ব্যবহার করা যায়"
      - "Weight ডাউনলোড করা যায়, তবে licence-এর শর্ত মডেলভেদে আলাদা এবং commercial ব্যবহারের আগে পড়তে হবে"
      - "Training data-ও প্রকাশিত"
      - "যেকোনো closed মডেলের চেয়ে ছোট"
    explanation: কিছু open-weight মডেল Apache 2.0 বা MIT-এর মতো permissive licence ব্যবহার করে; অন্যগুলোতে usage policy বা শর্তসহ নিজস্ব licence থাকে। Licence ফাইলটি পড়ুন।
  - question: একটি token বানাতে (মোটামুটি) প্রতিটি weight একবার পড়তে হয়। এটি tokens per second-এর কোন ceiling প্রিন্ট করে?
    explanation: Decoding সাধারণত memory bandwidth-এ আটকায়, তাই bandwidth-কে মডেলের আকার দিয়ে ভাগ করলে একটি উপরের সীমা পাওয়া যায়। আসল গতি এর চেয়ে কম।
  - question: আপনার দলকে একটি বড় NVIDIA GPU-ওয়ালা Linux সার্ভারে একসাথে 200 জন সহকর্মীকে একটি local মডেল দিতে হবে। কোন runtime সেজন্য বানানো?
    options: ["LM Studio", "vLLM", "একটি Jupyter notebook", "মডেলের README"]
    explanation: vLLM continuous batching দিয়ে উচ্চ-throughput GPU serving-এর জন্য তৈরি। LM Studio আর Ollama একক desktop-এ সবচেয়ে ভালো।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: লিস্টটি সেরা মান থেকে নিচের দিকে সাজানো, তাই প্রথম যে আকারটি আঁটে সেটিই load করার মতো সেরা।
  - question: 16 GB-র একটি laptop একটি 8B মডেল হয় 4K context-সহ 8-bit-এ, নয়তো 32K context-সহ 4-bit-এ চালাতে পারে। কীভাবে বাছবেন?
    options:
      - "সবসময় বেশি bit নেব"
      - "সবসময় লম্বা context নেব"
      - "কাজ অনুযায়ী - লম্বা ডকুমেন্টে context দরকার, নইলে বাড়তি নির্ভুলতা বেশি কাজে আসতে পারে - এবং দুটোই টেস্ট করব"
      - "কোনো পার্থক্য নেই"
    explanation: Weight আর KV cache একই memory বাজেট ভাগ করে নেয়। কোন খরচে উত্তর ভালো হয়, তা ঠিক করবে আপনার নিজের evaluation set।
exercise:
  prompt: >
    32টি layer, 8টি key/value head আর head dimension 128-এর একটি মডেলের জন্য `kv_cache_gb(context)` সম্পূর্ণ করুন, যেখানে মানগুলো 16-bit
    (2 byte)-এ রাখা হয়। Cache-এ প্রতি layer, প্রতি KV head, প্রতি token-এ একটি key AND একটি value vector থাকে। প্রতিটি context length-এর
    জন্য আকার GB-তে (1 GB = 1,000,000,000 byte) 2 দশমিক ঘরসহ প্রিন্ট করুন।
  hint: "bytes = 2 * LAYERS * KV_HEADS * HEAD_DIM * context * BYTES; return bytes / 1_000_000_000।"
---

## কেন এটা গুরুত্বপূর্ণ

Ollama লেসনে দেখেছেন নিজের মেশিনে *কীভাবে* একটি মডেল নামিয়ে call করতে হয়। এই লেসন তার পেছনের engineering সিদ্ধান্তগুলো নিয়ে: **কোন**
মডেল, **কোন** quantisation-এ, **কতটা** context-সহ, **কোন** runtime-এ। এই পছন্দগুলোই ঠিক করে মডেল আদৌ load হবে কি না, কাজে লাগার মতো
গতিতে উত্তর দেবে কি না, এমনকি আপনি সেটি product-এ ship করার অনুমতি পান কি না।

দলগুলো local মডেল বেছে নেয় তিনটি চেনা কারণে:

* **Privacy ও compliance** - রোগীর তথ্য, আইনি ফাইল বা স্কুলের record কখনো বাইরে যায় না।
* **অনুমানযোগ্য খরচ** - hardware কেনার পর বাড়তি দশ লাখ token-এ শুধু বিদ্যুৎ খরচ।
* **Offline ও কম-latency ব্যবহার** - মাঠের laptop, কারখানার ফ্লোর বা signal-হীন ট্রেন।

দামও দিতে হয়: ছোট মডেল সাধারণত সবচেয়ে বড় hosted মডেলের চেয়ে কম সক্ষম, hardware নিজে রক্ষণাবেক্ষণ করতে হয়, আর licence যাচাই করতে হয়।
যে engineer কাগজের কোণায় memory-র হিসাব কষতে পারেন, তিনি এক সপ্তাহের "load করতে গেলেই crash করে কেন?" থেকে বেঁচে যান।

## সহজ ব্যাখ্যা

একটি মডেল মূলত সংখ্যার একটি বিশাল তালিকা, যাদের বলে **parameter** (weight)। একটি "8B" মডেলে আছে প্রায় আটশ কোটি (8 billion)। Weight-এর
memory-র হিসাব সোজা:

```text
weight bytes = number of parameters x bits per parameter / 8
```

| Format | প্রতি weight-এ bit | 8B মডেলের weight |
|---|---|---|
| FP32 (training-এর default) | 32 | ~32 GB |
| FP16 / BF16 | 16 | ~16 GB |
| 8-bit (যেমন GGUF Q8_0) | ~8.5 | ~8.5 GB |
| 4-bit (যেমন GGUF Q4_K_M) | ~4.5-5 | ~4.5-5 GB |

**Quantisation** প্রতিটি weight কম bit-এ রাখে। Weight-গুলোকে ছোট ছোট block-এ ভাগ করা হয় আর প্রতিটি block একটি সাধারণ scale factor রাখে,
তাই rounding error ছোট থাকে। ওই scale-এর কারণেই "4-bit" format-এ আসলে প্রতি weight-এ 4 bit-এর কিছুটা বেশি লাগে। বেশিরভাগ chat-এর কাজে
8 bit-এ মান সামান্যই কমে, 4 bit-এ চোখে পড়ে তবে মেনে নেওয়া যায়; প্রায় 3 bit-এর নিচে উত্তরের মান দ্রুত ভেঙে পড়ে।

**GGUF** হলো llama.cpp ও তাকে ঘিরে তৈরি tool-গুলোর একক-ফাইল format। একটি `.gguf` ফাইলে থাকে quantise করা weight, tokenizer আর metadata।
`Q4_K_M` বা `Q8_0`-এর মতো নাম quantisation-এর ধরন বোঝায়।

Weight-ই পুরো গল্প নয়। Generate করার সময় মডেল একটি **KV cache** রাখে: context-এর প্রতিটি token-এর জন্য, প্রতিটি layer-এ, একটি key ও একটি
value vector। এটি context length-এর সমানুপাতে বাড়ে:

```text
KV bytes = 2 x layers x kv_heads x head_dim x context_tokens x bytes_per_value
```

এর সাথে runtime-এর কিছু বাড়তি খরচ (buffer, tokenizer, প্রোগ্রাম নিজে) যোগ করলেই মোট হিসাব।

### মডেল পরিবার ও licence

জনপ্রিয় open-weight পরিবারের মধ্যে আছে Llama (Meta), Mistral, Gemma (Google), Qwen (Alibaba), Phi (Microsoft) আর DeepSeek। প্রতিটি আসে
কয়েকটি আকারে, আর অনেকগুলোর chat-এর জন্য tune করা "instruct" সংস্করণ আছে। Licence আলাদা আলাদা: কিছু নিরেট Apache 2.0 বা MIT, অন্যগুলো
acceptable-use নিয়ম বা খুব বড় কোম্পানির জন্য বিশেষ শর্তসহ নিজস্ব licence। "আমি ডাউনলোড করতে পেরেছি" মানে "এটি দিয়ে product বিক্রি করতে
পারি" নয় - যে মডেলটি ship করছেন হুবহু সেটির licence পড়ুন।

### Runtime

| Runtime | কিসের জন্য সেরা | নোট |
|---|---|---|
| llama.cpp | সর্বোচ্চ নিয়ন্ত্রণ, CPU বা মিশ্র CPU/GPU | C/C++, GGUF, `llama-server` দেয় OpenAI-compatible API |
| Ollama | এক মেশিনে কাজ করা developer | মডেল registry, সরল CLI ও API, GGUF মডেল |
| LM Studio | যাঁরা প্রোগ্রামার নন, মডেল পরখ করা | মডেল browser ও local সার্ভারসহ desktop অ্যাপ |
| vLLM | GPU সার্ভারে অনেক ব্যবহারকারী | উচ্চ throughput, continuous batching, Hugging Face weight |

### গতি

প্রতিটি নতুন token বানাতে memory থেকে কার্যত সব weight একবার পড়তে হয়, তাই generation-এর গতি সাধারণত আটকায় **memory bandwidth**-এ, কাঁচা
compute-এ নয়। একটি কাজের ceiling হলো `bandwidth / মডেলের আকার`। Prompt পড়া ("prefill") প্রতি token-এ অনেক দ্রুত, কারণ কাজটি সমান্তরালে
করা যায়। এজন্যই tool-গুলো দুটি সংখ্যা দেখায়: prompt tokens per second আর generated tokens per second।

## বাস্তব জীবনের উপমা

মডেলকে ভাবুন একটি রেফারেন্স লাইব্রেরি, যা backpack-এ বয়ে নিতে হবে। বইয়ের সংখ্যা হলো প্যারামিটার সংখ্যা। Quantisation মানে একই বই ছোট
অক্ষরে পাতলা কাগজে ছাপানো: backpack অনেক হালকা, প্রায় সবই পড়া যায়, যদিও খুব ছোট ছাপা ঝাপসা হতে শুরু করে। KV cache হলো চলতি আলাপে কী বলা
হলো তার খাতা - আলাপ লম্বা হলে মোটা খাতা লাগে। আর আপনার চলার গতি নির্ভর করে পুরো লাইব্রেরি কত দ্রুত উল্টে যেতে পারেন তার উপর
(bandwidth), কারণ লেখা প্রতিটি শব্দের জন্য আপনাকে সব বই দেখতে হয়।

## কোড উদাহরণ

এই estimator শুধু standard library ব্যবহার করে। Architecture-এর সংখ্যাগুলো (layer, KV head, head size) grouped-query attention ব্যবহার করা
3B, 8B ও 70B মডেলের জন্য সাধারণ মান; আসল মান প্রতিটি মডেলের config ফাইলে থাকে।

```python
GB = 1_000_000_000

def weight_bytes(params_billion, bits):
    return params_billion * 1e9 * bits / 8

def kv_cache_bytes(layers, kv_heads, head_dim, context, bytes_per_value=2):
    # 2 = one key vector and one value vector per layer, per KV head, per token
    return 2 * layers * kv_heads * head_dim * context * bytes_per_value

MODELS = [  # name, parameters (billions), layers, KV heads, head dim
    ("3B-class", 3.2, 28, 8, 128),
    ("8B-class", 8.0, 32, 8, 128),
    ("70B-class", 70.0, 80, 8, 128),
]
QUANTS = [("FP16", 16), ("Q8_0", 8.5), ("Q4_K_M", 4.8)]
CONTEXT = 8192
OVERHEAD_GB = 0.5
BANDWIDTH_GB_S = 100  # a fast laptop; a desktop GPU may have 5-10x more

print(f"{'model':10} {'quant':7} {'weights':>8} {'kv':>6} {'total':>7} {'max tok/s':>9}")
for name, params, layers, kv_heads, head_dim in MODELS:
    kv = kv_cache_bytes(layers, kv_heads, head_dim, CONTEXT) / GB
    for quant, bits in QUANTS:
        weights = weight_bytes(params, bits) / GB
        total = weights + kv + OVERHEAD_GB
        speed = BANDWIDTH_GB_S / weights
        print(f"{name:10} {quant:7} {weights:8.1f} {kv:6.2f} {total:7.1f} {speed:9.1f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `weight_bytes` প্যারামিটারকে bit দিয়ে গুণ করে 8 দিয়ে ভাগ করে byte বের করে। 8 দিয়ে ভাগের ধাপটিই মানুষ ভোলে - তারপর বাস্তবের চেয়ে আট গুণ
   বড় মডেলের হিসাবে hardware কেনে।
2. `kv_cache_bytes` উপরের সূত্র মেনে চলে। আধুনিক মডেল প্রতিটি key/value head কয়েকটি query head-এর মধ্যে ভাগ করে (grouped-query
   attention), তাই `kv_heads` (8) attention head-এর সংখ্যার চেয়ে অনেক ছোট।
3. 8B-শ্রেণির মডেলে 8,192 token-এ cache খরচ প্রায় 1.07 GB (`kv` কলাম) - আর 131,072 token-এ হতো প্রায় 17 GB, খোদ 4-bit weight-এর চেয়েও
   বেশি। লম্বা context বিনামূল্যে আসে না।
4. `total` একটি স্থির runtime overhead যোগ করে। আসল runtime-এ তারতম্য হয়; 10-20 % safety margin আর operating system ও অন্য প্রোগ্রামের
   জন্য memory রাখুন।
5. `speed` কেবল একটি ceiling: `bandwidth / weight-এর আকার`। এতে বোঝা যায় 4-bit মডেল শুধু ছোটই নয়, FP16-এর চেয়ে দ্রুতও - প্রতি token-এ কম
   byte সরাতে হয়।
6. 16 GB laptop-এর জন্য টেবিল পড়লে: 8B মডেল Q4_K_M-এ (6.4 GB) আর Q8_0-এ (10.1 GB) আঁটে, FP16 (17.6 GB) আঁটে না, আর 70B মডেল দেখানো কোনো
   quantisation-এই আঁটে না। গতির কলামটিও দেখুন: Q4_K_M-এ 3B মডেলের ceiling FP16-এর 8B মডেলের চেয়ে প্রায় আট গুণ।

## আরেকটি উদাহরণ

পুরো টেবিল ছাপানোর বদলে প্রশ্নটি ঘুরিয়ে দিন: "এতটা RAM ফাঁকা, সবচেয়ে ভালো কোন setup load করতে পারি?" Planner-টি operating system-এর জন্য
6 GB রেখে দেয়, আর আগে লম্বা context, তারপর বেশি নির্ভুল weight চেষ্টা করে।

```python
GB = 1_000_000_000
QUANTS = [("FP16", 16), ("Q8_0", 8.5), ("Q4_K_M", 4.8)]      # best quality first

def total_gb(params_billion, bits, layers, context):
    weights = params_billion * 1e9 * bits / 8
    kv = 2 * layers * 8 * 128 * context * 2                   # 8 KV heads, head dim 128, 16-bit
    return (weights + kv) / GB + 0.5                          # 0.5 GB runtime overhead

def best_setup(ram_gb, params_billion, layers):
    budget = ram_gb - 6                                       # keep room for the OS and your tools
    for context in (32768, 8192, 4096):
        for name, bits in QUANTS:
            need = total_gb(params_billion, bits, layers, context)
            if need <= budget:
                return name, context, need
    return None

for ram in (8, 16, 32):
    choice = best_setup(ram, 8.0, 32)
    if choice is None:
        print(f"{ram} GB RAM: an 8B model does not fit")
    else:
        name, context, need = choice
        print(f"{ram} GB RAM: {name} with context {context} needs {need:.1f} GB")
```

এখানে নতুন যা আছে:

* বাজেট হলো RAM **থেকে** অন্য প্রোগ্রামের প্রয়োজন বাদ, laptop-এর গায়ে লেখা সংখ্যা নয়।
* 8 GB হলে থাকে মাত্র 2 GB, তাই উত্তর `an 8B model does not fit`।
* 16 GB-তে ফলাফল `Q4_K_M with context 32768 needs 9.6 GB`: context বাইরের লুপ হওয়ায় planner লম্বা context ধরে রাখতে নির্ভুলতা ছেড়ে দেয়।
* 32 GB-তে `FP16 with context 32768`-ও আঁটে, `20.8 GB`-তে।
* দুটি লুপের ক্রম আসলে কোড হিসেবে লেখা একটি product সিদ্ধান্ত।

## সাধারণ ভুলগুলো

* **Bit আর byte গুলিয়ে ফেলা।** `params x bits` হলো bit, byte নয়। 8 দিয়ে ভাগ করুন।
* **GB আর GiB গুলিয়ে ফেলা।** Vendor ছাপে GB (10^9 byte); operating system প্রায়ই দেখায় GiB (2^30 byte)। পার্থক্য প্রায় 7 % - "কোনোমতে
  আঁটে"-কে "load হয় না" বানাতে যথেষ্ট। কোনটি বোঝাচ্ছেন স্পষ্ট করুন।
* **KV cache উপেক্ষা করা।** ভালোভাবে load হওয়া মডেলও ব্যবহারকারী লম্বা ডকুমেন্ট paste করলে memory ফুরিয়ে ফেলতে পারে। যতটা আসলে দরকার ততটাই
  context length দিন।
* **Operating system-কে ভুলে যাওয়া।** 16 GB laptop মডেলকে 16 GB দেয় না; OS, browser আর IDE কয়েক গিগাবাইট নেয়।
* **ভাবা যে GPU memory আর system RAM অবাধে যোগ হয়।** CPU-তে offload করা layer CPU-র গতিতে চলে। আংশিক offload কাজ করে, তবে গতি অনেক পড়ে
  যায়।
* **Licence না পড়ে ship করা।** হুবহু মডেল ও version-এর commercial ব্যবহারের শর্ত আর attribution-এর বাধ্যবাধকতা দেখুন।
* **Load হয় এমন সবচেয়ে বড় মডেল বেছে নেওয়া।** সেকেন্ডে 25 token দেওয়া ছোট মডেল প্রায়ই 3 token দেওয়া বড় মডেলের চেয়ে ভালো product দেয়।
  নিজের evaluation set-এ দুটোই টেস্ট করুন।

## নিজে চেষ্টা করুন

Planner নিয়ে তিনটি ছোট অনুশীলন।

1. **12 GB।** `best_setup(12, 8.0, 32)` প্রিন্ট করুন।
   *প্রত্যাশিত:* context `4096`-সহ `Q4_K_M`, প্রায় `5.8` GB।
2. **আগে নির্ভুলতা।** দুটি লুপের জায়গা বদলে 16 GB-র কেসটি চালান।
   *প্রত্যাশিত:* context `4096`-সহ `Q8_0`, প্রায় `9.5` GB।
3. **বড় মডেল।** লুপের মূল ক্রম রেখে `best_setup(64, 70.0, 80)` চালান।
   *প্রত্যাশিত:* context `32768`-সহ `Q4_K_M`, প্রায় `53.2` GB।

অনুমান বলে কী চেষ্টা করবেন; নিশ্চিত করে কেবল আপনার মেশিনে সত্যিকারের load।

## ছোট অ্যাসাইনমেন্ট

আপনার আগ্রহের দুটি open-weight মডেলের config খুঁজুন (layer সংখ্যা, KV head, head dimension ও প্যারামিটার সংখ্যা model card বা
`config.json`-এ থাকে)। Estimator দিয়ে নিজের মেশিনের জন্য একটি টেবিল বানান: Q4 ও Q8-এ weight, 4K ও 32K context-এ KV cache, আর আপনার
hardware-এর memory bandwidth অনুযায়ী tokens-per-second ceiling। তারপর একটি মডেল Ollama বা llama.cpp দিয়ে চালিয়ে আসল গতি ও memory ব্যবহার
অনুমানের সাথে তুলনা করুন। অনুমান কোথায় ভুল ছিল এবং কেন, দুটি বাক্যে লিখুন।

## সারসংক্ষেপ

* Privacy, অনুমানযোগ্য খরচ আর offline ব্যবহারের জন্য local চালান; বিনিময়ে ছোট মডেল আর hardware-এর যত্ন মেনে নিন।
* Weight-এর memory = প্যারামিটার x bit / 8। Quantisation (8-bit, 4-bit, Q4_K_M-এর মতো GGUF format) তা ছোট করে।
* KV cache context length-এর সমানুপাতে বাড়ে এবং আকারে weight-এর সাথে পাল্লা দিতে পারে।
* একক মেশিনে llama.cpp ও Ollama, GUI চাইলে LM Studio, GPU সার্ভারে অনেক ব্যবহারকারীর জন্য vLLM।
* Generation গতির সীমা memory bandwidth ভাগ মডেলের আকার; মেপে অনুমানের সাথে তুলনা করুন।
* "Open-weight" মানে "কোনো নিয়ম নেই" নয় - প্রতিটি মডেলের licence পড়ুন।
