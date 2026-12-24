---
title: "Model Serving: Batching, Streaming, Queue আর Cache"
objectives:
  - একটি serving architecture আঁকা - API layer, queue, inference server - এবং কোন অংশের কী দায়িত্ব তা বলা।
  - Latency বনাম throughput-এর trade-off এবং batching (বিশেষ করে continuous batching) কেন সাহায্য করে তা ব্যাখ্যা করা।
  - Server-Sent Events ও OpenAI-compatible chat format দিয়ে client-এ token stream করা।
  - Concurrency limit, সীমিত queue, timeout ও সাবধানী retry দিয়ে মডেল সার্ভারকে রক্ষা করা।
  - Exact ও semantic caching কখন নিরাপদ তা ঠিক করা এবং vLLM, TGI ও Triton-কে মোটা দাগে তুলনা করা।
quiz:
  - question: vLLM-এর মতো সার্ভারে "continuous batching" মানে কী?
    options:
      - "নির্দিষ্ট সময় ধরে রিকোয়েস্ট জমিয়ে, সবগুলো শেষ না হওয়া পর্যন্ত একসাথে চালানো"
      - "প্রতিটি generation step-এ batch হালনাগাদ হয় - শেষ হওয়া sequence বেরিয়ে যায় আর অপেক্ষমাণ রিকোয়েস্ট সাথে সাথে ঢোকে"
      - "প্রতিটি রিকোয়েস্ট নিজের GPU পায়"
      - "ব্যবহারকারীর prompt দিয়ে মডেল অবিরাম retrain হয়"
    explanation: একক step-এর স্তরে কাজ করলে ছোট উত্তরকে batch-এর সবচেয়ে লম্বাটির জন্য অপেক্ষা করতে হয় না, তাই GPU ব্যস্ত থাকে।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: "SSE-র একটি event লাইন `data: ` দিয়ে শুরু হয়; বাকিটা একটি JSON chunk, যার `delta.content`-এ টেক্সটের পরের টুকরো থাকে।"
  - question: "একটি decode step-এ 20 ms আর batch-এর প্রতি sequence-এ 1 ms লাগে। প্রতিটি রিকোয়েস্টে 50টি step দরকার। নিচের কোডটি কী প্রিন্ট করে?"
    explanation: Batch-এ প্রত্যেক ব্যবহারকারী 1050 ms-এর বদলে 1400 ms অপেক্ষা করেন, কিন্তু আটটি উত্তর শেষ হয় প্রায় একটি একা যে সময় নিত সেই সময়ে - সামান্য বেশি latency-র বিনিময়ে অনেক বেশি throughput।
  - question: আপনার inference queue ভরে গেছে। API layer-এর কী ফেরত দেওয়া উচিত?
    options:
      - "খালি উত্তরসহ 200"
      - "404 Not Found"
      - "রিকোয়েস্টকে অনন্তকাল অপেক্ষায় না রেখে দ্রুত Retry-After header-সহ 429 বা 503"
      - "কিছুই না - যত সময়ই লাগুক, slot খালি না হওয়া পর্যন্ত connection খোলা রাখা"
    explanation: স্পষ্ট status দিয়ে দ্রুত ব্যর্থ হলে client পিছিয়ে যেতে পারে, আর গ্রহণ করা রিকোয়েস্টগুলোর latency সীমিত থাকে।
  - question: SEMANTIC cache (embedding similarity দিয়ে মেলানো) কখন সবচেয়ে বিপজ্জনক?
    options:
      - "হুবহু একই প্রশ্ন আসা FAQ bot-এ"
      - "যখন দেখতে একই রকম প্রশ্নের ভিন্ন উত্তর দরকার, যেমন phone-এর refund policy বনাম laptop-এর, অথবা উত্তর ব্যক্তিভেদে আলাদা"
      - "যখন temperature 0"
      - "যখন cache memory-তে রাখা"
    explanation: সদৃশ মানেই এক নয়। কড়া threshold দিন, key-তে user বা tenant রাখুন এবং ব্যক্তিগত ডেটায় cache করবেন না।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: Exponential backoff প্রতিটি ব্যর্থ চেষ্টার পর অপেক্ষার সময় দ্বিগুণ করে।
  - question: Retry-র delay-তে random jitter যোগ করা হয় কেন?
    options:
      - "Log পড়া কঠিন করতে"
      - "যাতে একসাথে ব্যর্থ হওয়া অনেক client ঠিক একই মুহূর্তে আবার retry না করে"
      - "Retry-কে প্রথম রিকোয়েস্টের চেয়ে দ্রুত করতে"
      - "কারণ সার্ভার পূর্ণ সংখ্যা গ্রহণ করে না"
    explanation: একই তালে আসা retry নতুন একটি ঢেউ হয়ে আছড়ে পড়ে এবং চাপে থাকা সার্ভারকে নিচেই আটকে রাখতে পারে।
exercise:
  prompt: >
    Exact-match response cache-এর জন্য `lookup(model, prompt, temperature)` সম্পূর্ণ করুন। শুধু temperature 0 হলে cache করুন (নইলে "SKIP"
    ফেরত দিন)। Key হলো model আর দুপাশের whitespace ছাঁটা, ছোট হাতের prompt। Key আগে দেখা থাকলে "HIT", নইলে মনে রেখে "MISS" ফেরত দিন।
  hint: "key = (model, prompt.strip().lower()); যোগ করার আগে `key in seen` যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

নিজের জন্য `ollama run` চালানো সহজ। একই মডেল পঞ্চাশজন সহকর্মী বা জনসাধারণকে দেওয়া ভিন্ন কাজ। Design ছাড়া প্রথম ব্যস্ত সকালটা হয় এমন:
রিকোয়েস্ট জমতে থাকে, GPU-র memory ফুরায়, কেউ দুই মিনিট অপেক্ষা করেন, অন্যরা timeout পান, আর retry-র ঝড় সব আরও খারাপ করে। **Model
serving** চাপের মধ্যেও মডেলকে দ্রুত, ন্যায্য ও সচল রাখে - web backend থেকে চেনা ধারণাগুলো (queue, timeout, cache) একটি অত্যন্ত ব্যয়বহুল,
অত্যন্ত ধীর ধরনের রিকোয়েস্টে প্রয়োগ করে।

## সহজ ব্যাখ্যা

একটি প্রচলিত setup-এ তিনটি স্তর:

```text
 client (web, mobile, অন্যান্য service)
        |  HTTPS, auth, rate limit, input validation
 [ API LAYER ]  আপনার অ্যাপ: prompt, RAG, tool, logging, caching
        |  OpenAI-compatible HTTP (/v1/chat/completions)
 [ QUEUE + SCHEDULER ]  সীমিত queue, concurrency limit, batching
        |
 [ INFERENCE SERVER ]  GPU-তে vLLM / llama.cpp server / TGI / Triton
```

**Latency বনাম throughput।** Latency হলো একজন ব্যবহারকারী কতক্ষণ অপেক্ষা করেন (প্রায়ই দুই ভাগে: *time to first token* আর প্রতি output token-এর
সময়)। Throughput হলো পুরো system সেকেন্ডে কয়টি token বা রিকোয়েস্ট শেষ করে। একবারে একটি sequence বানানো GPU বেশিরভাগ সময় অলস: প্রতিটি step
একটিমাত্র token বের করতে memory থেকে সব weight পড়ে। আটটি sequence সেই step ভাগ করলে weight পড়া হয় একবার, কাজে লাগে আটবার। Throughput
অনেক বাড়ে; প্রত্যেকের step সামান্য ধীর হয়।

**Batching-এর ধরন।**

* *Static batching* - N টি রিকোয়েস্ট আসা পর্যন্ত অপেক্ষা, তারপর সব শেষ না হওয়া পর্যন্ত একসাথে চালানো।
* *Dynamic batching* - batch ভরলে **অথবা** সবচেয়ে পুরনো রিকোয়েস্ট সর্বোচ্চ সময় অপেক্ষা করে ফেললে পাঠানো, যেটি আগে ঘটে। Embedding ও
  classification মডেলে প্রচলিত।
* *Continuous (in-flight) batching* - text generation-এর জন্য। Scheduler step ধরে কাজ করে: একটি sequence শেষ হলে পরের step-এই অপেক্ষমাণ একটি
  রিকোয়েস্ট তার জায়গা নেয়। vLLM এর সাথে *PagedAttention* জোড়ে, যা KV cache-কে ছোট ছোট page-এ রাখে, তাই আগাম সংরক্ষিত অথচ অব্যবহৃত জায়গায়
  memory নষ্ট হয় না।

**Streaming।** প্রথম শব্দগুলো আধা সেকেন্ডে দেখা গেলে ব্যবহারকারী 10 সেকেন্ডের উত্তরও সহ্য করেন। সার্ভার token stream করে **Server-Sent Events
(SSE)** দিয়ে: `Content-Type: text/event-stream`-সহ একটি লম্বা HTTP response, যেখানে প্রতিটি event হলো একটি `data: ...` লাইন ও তারপর একটি
ফাঁকা লাইন। OpenAI-compatible chat format - যাতে vLLM, llama.cpp-র সার্ভার, LM Studio আর Ollama (`/v1`-এর নিচে) সবাই কথা বলে - তারের উপর
দেখতে এমন:

```text
data: {"choices":[{"index":0,"delta":{"role":"assistant"}}]}

data: {"choices":[{"index":0,"delta":{"content":"Dha"}}]}

data: {"choices":[{"index":0,"delta":{"content":"ka"},"finish_reason":"stop"}]}

data: [DONE]
```

**সার্ভারকে রক্ষা করা।**

* *Concurrency limit* - একসাথে কেবল N টি রিকোয়েস্ট চলে; বাকিরা queue-তে অপেক্ষা করে।
* *Bounded queue* - queue ভরলে সাথে সাথে `429` বা `503` ও `Retry-After` header দিয়ে প্রত্যাখ্যান করুন।
* *Timeout* - প্রতিটি রিকোয়েস্টের একটি deadline থাকে, যার মধ্যে queue-তে অপেক্ষা **এবং** generation দুটোই পড়ে।
* *Retry* - শুধু সাময়িক error-এ, exponential backoff ও jitter-সহ, একটি সীমার মধ্যে। সীমাহীন retry ধীরগতিকে outage বানিয়ে দেয়।
* *ব্যবহারকারীভিত্তিক rate limit* - একটি token bucket একটি script-কে সবার জায়গা দখল করতে দেয় না।

**Caching।** *Exact* cache হুবহু একই রিকোয়েস্টের (একই model, prompt, প্যারামিটার) উত্তর রাখে; temperature 0-র মতো deterministic setting-এ এটি
নিরাপদ। *Semantic* cache প্রশ্নটি embed করে *সদৃশ* প্রশ্নের উত্তর পুনর্ব্যবহার করে। FAQ ধাঁচের traffic-এ অনেক বাঁচায়, কিন্তু শব্দের ছোট
পরিবর্তন গুরুত্বপূর্ণ হলে ভুল উত্তর দিতে পারে; তাই কড়া similarity threshold দিন এবং cache করা ব্যক্তিগত উত্তর কখনো ব্যবহারকারীদের মধ্যে ভাগ
করবেন না। Inference server-এর একটি *prefix cache*-ও থাকে, যা সাধারণ system prompt-এর KV cache পুনর্ব্যবহার করে - লম্বা, স্থির নির্দেশনাওয়ালা
RAG অ্যাপের জন্য বিনামূল্যের গতি।

**সার্ভারের দুনিয়া।**

| Server | শক্তির জায়গা |
|---|---|
| vLLM | continuous batching, PagedAttention, OpenAI-compatible API, বহু মডেলের সাপোর্ট |
| SGLang | একই লক্ষ্য, structured generation ও prefix reuse-এ শক্তিশালী |
| TGI (Hugging Face) | Hugging Face ecosystem-এ বহুল ব্যবহৃত production server; নতুন কাজে বেছে নেওয়ার আগে বর্তমান maintenance অবস্থা দেখে নিন |
| NVIDIA Triton | বহু framework-এর (TensorRT, ONNX, PyTorch, Python) সাধারণ inference server; dynamic batching ও model ensemble; LLM সাধারণত TensorRT-LLM backend দিয়ে |
| llama.cpp server / Ollama | একক মেশিন, CPU বা ছোট GPU, সবচেয়ে সরল setup |

## বাস্তব জীবনের উপমা

একটি ব্যস্ত restaurant-এর রান্নাঘর। Waiter (API layer) order নেন, যাচাই করেন এবং সৎভাবে বলেন "প্রায় 20 মিনিট" বা "আমরা ভর্তি, পরে আসুন"
(bounded queue, 503)। Chef (inference server) এক প্লেট করে ভাত রাঁধেন না - বড় হাঁড়িতে রেঁধে একসাথে অনেক order মেটান (batching)। Continuous
batching-এ একটি প্লেট বেরোনোর সাথে সাথেই তিনি নতুন একটি যোগ করেন। মূল পদ রান্না হতে হতে starter দিয়ে যাওয়া হলো streaming, আর fridge-এ
বানানো pudding হলো cache: তৎক্ষণাৎ, তবে কেবল হুবহু একই order-এর জন্য।

## কোড উদাহরণ

প্রথমে batching-এর trade-off-এর একটি চালানোর মতো simulation, একটি সরল খরচের মডেল দিয়ে: প্রতিটি decode step-এ 20 ms আর batch-এর প্রতি
sequence-এ 1 ms:

```python
STEP_BASE_MS, PER_SEQ_MS, TOKENS = 20, 1, 50

def run(batch_size, requests=8):
    batches = -(-requests // batch_size)          # ceiling division
    step_ms = STEP_BASE_MS + PER_SEQ_MS * batch_size
    batch_ms = TOKENS * step_ms
    total_ms = batches * batch_ms
    throughput = requests * TOKENS / (total_ms / 1000)
    return batch_ms, total_ms, throughput

for size in (1, 4, 8):
    latency, total, tps = run(size)
    print(f"batch={size}: each request {latency} ms, all 8 done in {total} ms, {tps:.0f} tokens/s")
```

দ্বিতীয়ত, API layer-এর guard rail, এটিও চালানো যায়: একটি semaphore concurrency সীমিত করে আর `asyncio.timeout` একটি deadline চাপায়।

```python
import asyncio

async def fake_inference(prompt, seconds):
    await asyncio.sleep(seconds)                  # stands in for the model
    return prompt.upper()

async def handle(gate, prompt, seconds, timeout=0.3):
    try:
        async with asyncio.timeout(timeout):      # deadline covers queue wait AND generation (Python 3.11+)
            async with gate:
                return await fake_inference(prompt, seconds)
    except TimeoutError:
        return "504 timeout"

async def main():
    gate = asyncio.Semaphore(2)                   # at most 2 requests on the model at once
    jobs = [("hi", 0.05), ("long essay", 1.0), ("ok", 0.05)]
    print(await asyncio.gather(*(handle(gate, p, s) for p, s in jobs)))

asyncio.run(main())
```

সবশেষে, যেকোনো OpenAI-compatible সার্ভারের (Ollama, vLLM, LM Studio) জন্য একটি client। এটির `openai` package ও চলন্ত সার্ভার লাগে, তাই
`norun`:

```python norun
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="local")  # local servers accept any key
stream = client.chat.completions.create(
    model="llama3.2",
    messages=[{"role": "user", "content": "Name the capital of Bangladesh."}],
    stream=True,
    timeout=30,
)
for chunk in stream:
    piece = chunk.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
```

## ধাপে ধাপে বিশ্লেষণ

1. Simulation-এ batch size 1 প্রতি রিকোয়েস্টে সবচেয়ে কম latency দেয় (1050 ms), কিন্তু 8টি রিকোয়েস্টে মোট 8.4 s লাগে। Batch size 8 প্রতিটিকে
   1400 ms-এ তোলে, তবে সবগুলো শেষ হয় 1.4 s-এ - ছয় গুণ throughput। আসল GPU-ও compute বা memory না ফুরানো পর্যন্ত একই রকম আচরণ করে।
2. `-(-requests // batch_size)` হলো ceiling division: 3 করে batch-এ 8টি রিকোয়েস্টে 3টি batch লাগে।
3. asyncio-র উদাহরণে `Semaphore(2)` একসাথে কেবল দুটি রিকোয়েস্টকে "মডেল" ধরতে দেয়; তৃতীয়টি অপেক্ষা করে।
4. `asyncio.timeout` (Python 3.11+) semaphore-এর অপেক্ষা আর generation দুটোই মুড়ে রাখে, তাই queue-তে বেশিক্ষণ থাকা রিকোয়েস্টও timeout হয়।
   লম্বা essay-টি deadline ছুঁয়ে `504 timeout` ফেরত দেয়; বাকিরা সফল হয়। `gather` ক্রম ধরে রাখে, তাই ফলাফল রিকোয়েস্টের ক্রমেই আসে।
5. `norun` client-টি official OpenAI SDK-কে একটি local base URL দেখিয়ে দেয়। API-র আকার সবার এক হওয়ায় দুটি স্ট্রিং বদলেই একই কোড পরে vLLM বা
   কোনো hosted provider-এর সাথে কথা বলে - এজন্যই OpenAI-compatible API গুরুত্বপূর্ণ।
6. কিছু chunk-এ `delta.content` অনুপস্থিত বা `None` থাকতে পারে (প্রথম chunk-এ প্রায়ই শুধু role থাকে), তাই client প্রিন্টের আগে যাচাই করে।

## আরেকটি উদাহরণ

আগের উদাহরণগুলো সার্ভারকে রক্ষা করেছিল। এটি সার্ভারের ভদ্র **client** হওয়া নিয়ে: কেবল সেটিই retry করুন যা পরে সফল হতে পারে, প্রতিবার বেশি
অপেক্ষা করুন, আর ব্যবহারকারীর ধৈর্য ফুরানোর আগেই হাল ছাড়ুন। এখানে সত্যিকারের কোনো অপেক্ষা হয় না।

```python
import random

class TransientError(Exception):
    pass

def call_with_retry(send, max_attempts=4, deadline_s=10.0, base_s=0.5):
    waited = 0.0
    for attempt in range(1, max_attempts + 1):
        status = send()
        if status == 200:
            return f"ok on attempt {attempt}"
        if status not in (429, 503):
            return f"gave up: {status} is not retryable"
        if attempt == max_attempts:
            break
        delay = base_s * 2 ** (attempt - 1)
        delay += random.uniform(0, delay / 2)          # jitter
        if waited + delay > deadline_s:
            return "gave up: deadline"
        waited += delay
        print(f"  attempt {attempt} got {status}, waiting")
    return f"gave up after {max_attempts} attempts"

def server(*statuses):
    replies = iter(statuses)
    return lambda: next(replies)

random.seed(1)
print(call_with_retry(server(503, 429, 200)))
print(call_with_retry(server(400)))
print(call_with_retry(server(503, 503, 503, 503)))
print(call_with_retry(server(503, 503, 200), deadline_s=1.0))
```

এখানে নতুন যা আছে:

* কেবল `429` আর `503` retry হয়। `400` সাথে সাথে `gave up: 400 is not retryable` দিয়ে ফেরে।
* Delay প্রতিবার দ্বিগুণ হয় এবং random **jitter** যোগ হয়। `random.seed(1)` এই run-টিকে পুনরাবৃত্তিযোগ্য করে।
* দুটি আলাদা সীমা: চেষ্টার সংখ্যা আর মোট অপেক্ষার সময়। তৃতীয় কেস শেষ হয় `gave up after 4 attempts` দিয়ে; শেষ কেসে 1 সেকেন্ডের deadline, তাই
  প্রিন্ট হয় `gave up: deadline`।
* প্রথম কেসটি সামলে ওঠে: দুটি অপেক্ষার লাইন, তারপর `ok on attempt 3`।

## সাধারণ ভুলগুলো

* **সীমাহীন queue।** সব রিকোয়েস্ট নিলে latency সীমা ছাড়া বাড়ে; তার বদলে আগেভাগে প্রত্যাখ্যান করুন।
* **Queue-র সময় উপেক্ষা করা timeout।** রিকোয়েস্ট যদি আগেই queue-তে 90 সেকেন্ড কাটিয়ে থাকে, 30 সেকেন্ডের generation timeout অর্থহীন।
* **সবকিছু retry করা।** `400 Bad Request` retry করলে একই ব্যর্থতাই ফিরে আসে; overload-এর সময় backoff ছাড়া retry অবস্থা আরও খারাপ করে।
* **Stream buffer হয়ে যাওয়া।** Response buffer করা reverse proxy (কিছু default-ই করে) শেষে পুরো "stream" একবারে পৌঁছে দেয়।
  `text/event-stream` route-এ buffering বন্ধ করুন।
* **Non-deterministic বা ব্যক্তিগত উত্তর cache করা।** বেশি temperature বা ব্যবহারকারী-নির্দিষ্ট context-এর উত্তর cache থেকে অন্যকে দেওয়া চলবে না।
* **শুধু গড় মাপা।** ব্যবহারকারী টের পান ধীর লেজটা; p95 ও p99 latency, time to first token আর queue-র দৈর্ঘ্য নজরে রাখুন।
* **Inference server সরাসরি উন্মুক্ত করা।** Authentication সামলানো API layer-এর পেছনে private network-এ রাখুন।

## নিজে চেষ্টা করুন

Retry ফাংশন নিয়ে তিনটি ছোট অনুশীলন।

1. **কোনো ঝামেলা নেই।** `server(200)` দিয়ে call করুন।
   *প্রত্যাশিত:* `ok on attempt 1`, কোনো অপেক্ষার লাইন নেই।
2. **কম ধৈর্য।** `server(503, 503, 200)`-এর সাথে `max_attempts=2` দিন।
   *প্রত্যাশিত:* `gave up after 2 attempts`।
3. **আরেকটি status।** `502`-কে retry-যোগ্য করে `server(502, 200)` দিয়ে call করুন।
   *প্রত্যাশিত:* একটি অপেক্ষার লাইন, তারপর `ok on attempt 2`।

Retry policy সার্ভারের capacity পরিকল্পনারই অংশ, তাই প্রতিটি status কেন তালিকায় আছে লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

Ollama (বা llama.cpp-র `llama-server`) local-এ চালিয়ে তার OpenAI-compatible `/v1` endpoint-কে streaming-সহ call করুন। একটি রিকোয়েস্টের time to
first token আর মোট সময় মাপুন। তারপর একই রিকোয়েস্ট একসাথে 1, 2, 4 ও 8টি পাঠান (thread বা asyncio) এবং প্রতিটি স্তরের মোট সময় ও tokens per
second লিখে রাখুন। ফলাফল plot বা টেবিল করুন এবং কোথায় throughput আর বাড়ে না ও কেন, ব্যাখ্যা করুন।

## সারসংক্ষেপ

* Serving = API layer + queue/scheduler + inference server, প্রত্যেকের দায়িত্ব স্পষ্ট।
* Batching সামান্য latency ছেড়ে অনেক বেশি throughput দেয়; continuous batching তা করে step ধরে ধরে।
* SSE দিয়ে token stream করুন; OpenAI-compatible chat format local ও hosted সার্ভারের সাধারণ ভাষা।
* Concurrency সীমিত করুন, queue বেঁধে দিন, অপেক্ষাসহ deadline দিন, আর শুধু সাময়িক error backoff-সহ retry করুন।
* Deterministic রিকোয়েস্টে exact cache নিরাপদ; semantic cache-এ কড়া threshold আর ব্যবহারকারীভিত্তিক বিচ্ছিন্নতা লাগে।
