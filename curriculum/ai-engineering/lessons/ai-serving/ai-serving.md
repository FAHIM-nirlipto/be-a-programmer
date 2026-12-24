---
id: ai-serving
title: "Model Serving: Batching, Streaming, Queues and Caches"
module: ai-serving
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [ai-ollama, ai-local-llms]
objectives:
  - Draw a serving architecture - API layer, queue, inference server - and say what each part is responsible for.
  - Explain the latency versus throughput trade-off and why batching (especially continuous batching) helps.
  - Stream tokens to a client with Server-Sent Events and the OpenAI-compatible chat format.
  - Protect a model server with concurrency limits, bounded queues, timeouts and careful retries.
  - Decide when exact and semantic caching are safe, and compare vLLM, TGI and Triton at a high level.
challenges: [ai-serving-ch-parse-sse, ai-serving-ch-dynamic-batcher, ai-serving-ch-token-bucket]
projects: [ai-chat-assistant]
quiz:
  - type: choice
    question: What does "continuous batching" in servers such as vLLM mean?
    options:
      - "Requests are collected for a fixed time, then run together until all of them finish"
      - "The batch is updated at every generation step - finished sequences leave and waiting requests join immediately"
      - "Each request gets its own GPU"
      - "The model is retrained continuously on user prompts"
    answer: 1
    explanation: Working at the level of single steps avoids short answers waiting for the longest one in their batch, so the GPU stays busy.
  - type: output
    question: What does this print?
    code: |
      import json
      line = 'data: {"choices": [{"delta": {"content": "Hi"}}]}'
      print(json.loads(line[len("data: "):])["choices"][0]["delta"]["content"])
    answer: "Hi"
    explanation: "An SSE event line starts with `data: `; the rest is a JSON chunk whose `delta.content` holds the next piece of text."
  - type: output
    question: "A decode step takes 20 ms plus 1 ms per sequence in the batch. Each request needs 50 steps. What does this print?"
    code: |
      steps = 50
      alone = steps * (20 + 1 * 1)
      batch_of_8 = steps * (20 + 8 * 1)
      print(alone, batch_of_8)
    answer: "1050 1400"
    explanation: In the batch each user waits 1400 ms instead of 1050 ms, but eight answers finish in the time one almost took alone - much higher throughput for slightly higher latency.
  - type: choice
    question: Your inference queue is full. What should the API layer return?
    options:
      - "200 with an empty answer"
      - "404 Not Found"
      - "429 or 503 with a Retry-After header, quickly, instead of letting the request wait forever"
      - "Nothing - keep the connection open until a slot frees up, however long it takes"
    answer: 2
    explanation: Failing fast with a clear status lets clients back off and keeps latency bounded for the requests you do accept.
  - type: choice
    question: When is a SEMANTIC cache (match by embedding similarity) most dangerous?
    options:
      - "For a FAQ bot with identical questions"
      - "When similar-looking questions need different answers, e.g. 'refund policy for phones' versus 'for laptops', or answers are personalised"
      - "When temperature is 0"
      - "When the cache is stored in memory"
    answer: 1
    explanation: Similar is not the same. Use a strict threshold, include user or tenant in the key, and skip caching for personal data.
  - type: output
    question: What does this print?
    code: |
      base = 0.5
      print([base * 2 ** (attempt - 1) for attempt in (1, 2, 3, 4)])
    answer: "[0.5, 1.0, 2.0, 4.0]"
    explanation: Exponential backoff doubles the waiting time after every failed attempt.
  - type: choice
    question: Why add random jitter to retry delays?
    options:
      - "To make logs harder to read"
      - "So that many clients that failed together do not all retry at the same moment"
      - "To make retries faster than the first request"
      - "Because servers reject whole numbers"
    answer: 1
    explanation: Synchronised retries arrive as a new spike and can keep an overloaded server down.
exercise:
  prompt: >
    Complete `lookup(model, prompt, temperature)` for an exact-match response cache. Only cache when temperature is 0
    (return "SKIP" otherwise). The key is the model plus the prompt with surrounding whitespace removed and lower-cased.
    Return "HIT" if the key was seen before, otherwise remember it and return "MISS".
  language: python
  starter: |
    seen = set()

    def lookup(model, prompt, temperature):
        # TODO: skip when temperature != 0, build a normalised key, HIT or MISS
        return "MISS"

    requests = [
        ("small-chat", "What is RAG?", 0),
        ("small-chat", "  what is rag? ", 0),
        ("big-chat", "What is RAG?", 0),
        ("small-chat", "What is RAG?", 0.8),
    ]
    for model, prompt, temperature in requests:
        print(lookup(model, prompt, temperature))
  expectedOutput: |
    MISS
    HIT
    MISS
    SKIP
  hint: "key = (model, prompt.strip().lower()); check `key in seen` before adding it."
  solution: |
    seen = set()

    def lookup(model, prompt, temperature):
        if temperature != 0:
            return "SKIP"
        key = (model, prompt.strip().lower())
        if key in seen:
            return "HIT"
        seen.add(key)
        return "MISS"

    requests = [
        ("small-chat", "What is RAG?", 0),
        ("small-chat", "  what is rag? ", 0),
        ("big-chat", "What is RAG?", 0),
        ("small-chat", "What is RAG?", 0.8),
    ]
    for model, prompt, temperature in requests:
        print(lookup(model, prompt, temperature))
---

## Why it matters

Calling `ollama run` for yourself is easy. Serving the same model to fifty colleagues, or to the public, is a
different job. Without a design, the first busy morning looks like this: requests pile up, the GPU runs out of
memory, some users wait two minutes, others get timeouts, and a retry storm makes everything worse. **Model
serving** keeps a model fast, fair and available under load, using ideas you know from web backends - queues,
timeouts, caches - applied to a very expensive, very slow kind of request.

## The simple explanation

A typical setup has three layers:

```text
 clients (web, mobile, other services)
        |  HTTPS, auth, rate limits, input validation
 [ API LAYER ]  your app: prompts, RAG, tools, logging, caching
        |  OpenAI-compatible HTTP (/v1/chat/completions)
 [ QUEUE + SCHEDULER ]  bounded queue, concurrency limit, batching
        |
 [ INFERENCE SERVER ]  vLLM / llama.cpp server / TGI / Triton on GPUs
```

**Latency vs throughput.** Latency is how long one user waits (often split into *time to first token* and *time
per output token*). Throughput is how many tokens or requests the whole system completes per second. A GPU
generating one sequence at a time is mostly idle: each step reads all the weights from memory to compute a single
token. If eight sequences share the step, the weights are read once and used eight times. Throughput rises a lot;
each user's step gets a little slower.

**Batching styles.**

* *Static batching* - wait until N requests arrive, run them together until all finish.
* *Dynamic batching* - send a batch when it is full **or** when the oldest request has waited a maximum time,
  whichever comes first. Common for embedding and classification models.
* *Continuous (in-flight) batching* - for text generation. The scheduler works step by step: when one sequence
  finishes, a waiting request takes its place in the very next step. vLLM pairs this with *PagedAttention*, which
  stores the KV cache in small pages so memory is not wasted on reserved-but-unused space.

**Streaming.** Users tolerate a 10-second answer if the first words appear after half a second. Servers stream tokens
with **Server-Sent Events (SSE)**: one long HTTP response with `Content-Type: text/event-stream`, where each event is
a `data: ...` line followed by a blank line. The OpenAI-compatible chat format, which vLLM, llama.cpp's server,
LM Studio and Ollama (under `/v1`) all speak, looks like this on the wire:

```text
data: {"choices":[{"index":0,"delta":{"role":"assistant"}}]}

data: {"choices":[{"index":0,"delta":{"content":"Dha"}}]}

data: {"choices":[{"index":0,"delta":{"content":"ka"},"finish_reason":"stop"}]}

data: [DONE]
```

**Protecting the server.**

* *Concurrency limit* - only N requests run at once; the rest wait in a queue.
* *Bounded queue* - when the queue is full, reject immediately with `429` or `503` and a `Retry-After` header.
* *Timeouts* - every request has a deadline that covers queue time **and** generation time.
* *Retries* - only for transient errors, with exponential backoff and jitter, and a cap. Unlimited retries turn a
  slowdown into an outage.
* *Rate limits per user* - a token bucket stops one script from starving everyone else.

**Caching.** An *exact* cache stores answers for identical requests (same model, prompt, parameters); it is safe
for deterministic settings such as temperature 0. A *semantic* cache embeds the question and reuses an answer for
a *similar* one. It can save a lot on FAQ-style traffic but can return the wrong answer when small wording changes
matter, so use a strict similarity threshold and never share cached personal answers between users. Inference
servers also have a *prefix cache* that reuses the KV cache of a shared system prompt - free speed for RAG apps
with long, fixed instructions.

**The server landscape.**

| Server | Strengths |
|---|---|
| vLLM | continuous batching, PagedAttention, OpenAI-compatible API, broad model support |
| SGLang | similar goals, strong at structured generation and prefix reuse |
| TGI (Hugging Face) | production server used widely in the Hugging Face ecosystem; check its current maintenance status before choosing it for new work |
| NVIDIA Triton | general inference server for many frameworks (TensorRT, ONNX, PyTorch, Python); dynamic batching and model ensembles; LLMs usually via a TensorRT-LLM backend |
| llama.cpp server / Ollama | single machine, CPU or small GPU, simplest setup |

## Real-world analogy

A busy restaurant kitchen. The waiter (API layer) takes orders, checks them and tells you honestly "about 20
minutes" or "we are full, come back later" (bounded queue, 503). The chef (inference server) does not cook one
plate of rice at a time - she cooks a big pot and serves many orders at once (batching). With continuous batching
she adds a new portion the moment a plate leaves. Bringing out the starter while the main course cooks is
streaming, and the fridge of ready-made puddings is the cache: instant, but only for identical orders.

## Code example

First, a runnable simulation of the batching trade-off, using a simple cost model where each decode step costs 20 ms
plus 1 ms per sequence in the batch:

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

Second, the API layer's guard rails, also runnable: a semaphore limits concurrency and `asyncio.timeout` enforces a deadline.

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

Finally, a client for any OpenAI-compatible server (Ollama, vLLM, LM Studio). It needs the `openai` package and a
running server, so it is `norun`:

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

## Step-by-step walkthrough

1. In the simulation, batch size 1 gives the lowest latency per request (1050 ms) but 8 requests take 8.4 s in
   total. Batch size 8 raises each request to 1400 ms but finishes all of them in 1.4 s - six times the
   throughput. Real GPUs behave similarly until compute or memory runs out.
2. `-(-requests // batch_size)` is ceiling division: 8 requests in batches of 3 need 3 batches.
3. In the asyncio example, `Semaphore(2)` lets only two requests hold the "model" at once; the third waits.
4. `asyncio.timeout` (Python 3.11+) wraps both the wait for the semaphore and the generation, so a request that
   queues too long also times out. The long essay hits the deadline and returns `504 timeout`; the others succeed.
   Results come back in request order because `gather` preserves it.
5. The `norun` client points the official OpenAI SDK at a local base URL. Because the API shape is shared, the same
   code later talks to vLLM or a hosted provider by changing two strings - this is why OpenAI-compatible APIs matter.
6. `delta.content` can be missing or `None` in some chunks (the first chunk often carries only the role), so the
   client checks it before printing.

## Another worked example

The first examples protected the server. This one is about being a polite **client** of it: retry only what can
succeed later, wait longer each time and give up before the user stops caring. No real waiting happens here.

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

What is new here:

* Only `429` and `503` are retried. A `400` returns at once with `gave up: 400 is not retryable`.
* The delay doubles each time and gets random **jitter** added. `random.seed(1)` makes this run repeatable.
* There are two separate limits: attempts and total waiting time. The third case ends with
  `gave up after 4 attempts`; the last one, with a 1-second deadline, prints `gave up: deadline`.
* The first case recovers: two waiting lines and then `ok on attempt 3`.

## Common mistakes

* **Unbounded queues.** Accepting every request means latency grows without limit; reject early instead.
* **Timeouts that ignore queue time.** A 30-second generation timeout is useless if the request already waited 90
  seconds in the queue.
* **Retrying everything.** Retrying `400 Bad Request` just repeats the failure; retrying without backoff during an
  overload makes it worse.
* **Buffering the stream.** A reverse proxy that buffers responses (some do by default) delivers the "stream" all
  at once at the end. Disable buffering for `text/event-stream` routes.
* **Caching non-deterministic or personal answers.** High temperature or user-specific context must not be served
  to someone else from a cache.
* **Measuring only averages.** Users feel the slow tail; track p95 and p99 latency, time to first token and queue
  length.
* **Exposing the inference server directly.** Keep it on a private network behind the API layer that handles
  authentication.

## Try it yourself

Three short drills on the retry function.

1. **No trouble.** Call it with `server(200)`.
   *Expected:* `ok on attempt 1` and no waiting line.
2. **Less patience.** Use `max_attempts=2` with `server(503, 503, 200)`.
   *Expected:* `gave up after 2 attempts`.
3. **One more status.** Make `502` retryable and call it with `server(502, 200)`.
   *Expected:* one waiting line, then `ok on attempt 2`.

A retry policy is part of the server's capacity plan, so write down why each status is in the list.

## Mini assignment

Run Ollama (or llama.cpp's `llama-server`) locally and call it through its OpenAI-compatible `/v1` endpoint with
streaming. Measure time to first token and total time for one request. Then fire 1, 2, 4 and 8 identical requests
concurrently (threads or asyncio) and record total time and tokens per second for each level. Plot or tabulate the
results and explain where throughput stops improving and why.

## Summary

* Serving = API layer + queue/scheduler + inference server, each with clear responsibilities.
* Batching trades a little latency for much more throughput; continuous batching does it step by step.
* Stream tokens with SSE; the OpenAI-compatible chat format is the common language of local and hosted servers.
* Limit concurrency, bound the queue, set deadlines that include waiting, and retry only transient errors with backoff.
* Exact caches are safe for deterministic requests; semantic caches need strict thresholds and per-user isolation.
