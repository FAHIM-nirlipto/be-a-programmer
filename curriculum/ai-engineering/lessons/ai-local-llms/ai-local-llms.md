---
id: ai-local-llms
title: "Local LLMs: Memory, Quantisation and Choosing a Model That Fits"
module: ai-local-llms
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ai-llms]
objectives:
  - Explain when running a model locally beats a cloud API - privacy, cost, offline use - and when it does not.
  - Estimate the memory a model needs from its parameter count, its quantisation and its KV cache.
  - Describe GGUF and common quantisation levels (8-bit, 4-bit) and their trade-offs.
  - Compare local runtimes - llama.cpp, Ollama, LM Studio and vLLM - and pick one for a situation.
  - Predict rough generation speed (tokens per second) from memory bandwidth.
challenges: [ai-local-llms-ch-estimate-memory, ai-local-llms-ch-largest-fit, ai-local-llms-ch-bits-bytes-bug]
projects: [ai-local-rag]
quiz:
  - type: choice
    question: Roughly how much memory do the WEIGHTS of a 7-billion-parameter model need at 4 bits per weight?
    options: ["About 28 GB", "About 14 GB", "About 3.5 GB", "About 0.9 GB"]
    answer: 2
    explanation: "7 billion weights x 4 bits = 28 billion bits = 3.5 billion bytes. Forgetting to divide by 8 gives the wrong answer of 28 GB."
  - type: output
    question: What does this print?
    code: |
      params_b = 8
      for bits in (16, 8, 4):
          print(bits, params_b * bits / 8)
    answer: |
      16 16.0
      8 8.0
      4 4.0
    explanation: "Gigabytes of weights = billions of parameters x bits / 8. Halving the bits halves the memory."
  - type: choice
    question: You raise the context length of a local model from 4,096 to 32,768 tokens. What happens to memory use?
    options:
      - "Nothing - context length only affects speed"
      - "The KV cache grows about 8 times, because it stores keys and values for every token in the context"
      - "The weights grow 8 times"
      - "Memory goes down because the model needs fewer calls"
    answer: 1
    explanation: The weights stay the same size, but the KV cache is linear in the number of tokens it must remember.
  - type: choice
    question: A model is described as "open-weight". What can you safely assume?
    options:
      - "It is public domain and you may use it for anything"
      - "You can download the weights, but the licence terms vary by model and must be read before commercial use"
      - "The training data is published too"
      - "It is smaller than any closed model"
    answer: 1
    explanation: Some open-weight models use permissive licences such as Apache 2.0 or MIT; others use custom licences with usage policies or conditions. Read the licence file.
  - type: output
    question: Generating one token reads (roughly) every weight once. What ceiling in tokens per second does this print?
    code: |
      bandwidth_gb_s = 100
      model_gb = 5
      print(bandwidth_gb_s / model_gb)
    answer: "20.0"
    explanation: Decoding is usually limited by memory bandwidth, so bandwidth divided by model size gives an upper bound. Real speed is lower.
  - type: choice
    question: Your team must serve one local model to 200 colleagues at once on a Linux server with a big NVIDIA GPU. Which runtime is designed for that?
    options: ["LM Studio", "vLLM", "A Jupyter notebook", "The model's README"]
    answer: 1
    explanation: vLLM targets high-throughput GPU serving with continuous batching. LM Studio and Ollama shine on a single desktop.
  - type: output
    question: What does this print?
    code: |
      budget_gb = 10
      for name, size in [("FP16", 17.0), ("Q8", 9.5), ("Q4", 5.8)]:
          if size <= budget_gb:
              print(name)
              break
    answer: "Q8"
    explanation: The list is ordered from best quality down, so the first size that fits is the best one you can load.
  - type: choice
    question: A 16 GB laptop can run an 8B model either at 8-bit with a 4K context or at 4-bit with a 32K context. How should you choose?
    options:
      - "Always take more bits"
      - "Always take the longer context"
      - "By the task - long documents need the context, otherwise the extra precision may matter more - and test both"
      - "It makes no difference"
    answer: 2
    explanation: Memory is one budget shared by weights and KV cache. Your own evaluation set decides which spending gives better answers.
exercise:
  prompt: >
    Complete `kv_cache_gb(context)` for a model with 32 layers, 8 key/value heads and a head dimension of 128,
    storing values in 16-bit (2 bytes). The cache holds one key AND one value vector per layer, per KV head, per token.
    Print the size in GB (1 GB = 1,000,000,000 bytes) with 2 decimals for each context length.
  language: python
  starter: |
    LAYERS, KV_HEADS, HEAD_DIM, BYTES = 32, 8, 128, 2

    def kv_cache_gb(context):
        # TODO: 2 (key + value) x layers x kv heads x head dim x tokens x bytes, then convert to GB
        return 0.0

    for context in (4096, 8192, 32768):
        print(context, f"{kv_cache_gb(context):.2f}")
  expectedOutput: |
    4096 0.54
    8192 1.07
    32768 4.29
  hint: "bytes = 2 * LAYERS * KV_HEADS * HEAD_DIM * context * BYTES; return bytes / 1_000_000_000."
  solution: |
    LAYERS, KV_HEADS, HEAD_DIM, BYTES = 32, 8, 128, 2

    def kv_cache_gb(context):
        total_bytes = 2 * LAYERS * KV_HEADS * HEAD_DIM * context * BYTES
        return total_bytes / 1_000_000_000

    for context in (4096, 8192, 32768):
        print(context, f"{kv_cache_gb(context):.2f}")
---

## Why it matters

The Ollama lesson showed you *how* to pull and call a model on your own machine. This lesson is about the
engineering decisions behind it: **which** model, at **which** quantisation, with **how much** context, on **which**
runtime. These choices decide whether a model loads at all, whether it answers at a useful speed, and whether you
are even allowed to ship it in a product.

Teams choose local models for three recurring reasons:

* **Privacy and compliance** - medical notes, legal files or school records never leave the building.
* **Predictable cost** - after buying the hardware, a million extra tokens costs only electricity.
* **Offline and low-latency use** - a field laptop, a factory floor or a train with no signal.

They also pay a price: smaller models are usually less capable than the largest hosted ones, you maintain the
hardware yourself, and you must check licences. An engineer who can estimate memory on a napkin avoids a week of
"why does it crash on load?"

## The simple explanation

A model is mostly a giant list of numbers called **parameters** (weights). An "8B" model has about eight billion of
them. Memory needed for the weights is simply:

```text
weight bytes = number of parameters x bits per parameter / 8
```

| Format | Bits per weight | 8B model weights |
|---|---|---|
| FP32 (training default) | 32 | ~32 GB |
| FP16 / BF16 | 16 | ~16 GB |
| 8-bit (e.g. GGUF Q8_0) | ~8.5 | ~8.5 GB |
| 4-bit (e.g. GGUF Q4_K_M) | ~4.5-5 | ~4.5-5 GB |

**Quantisation** stores each weight with fewer bits. Weights are grouped into small blocks and each block keeps a
shared scale factor, so the rounding error stays small. That shared scale is why "4-bit" formats really cost a bit
more than 4 bits per weight. Quality drops only slightly at 8 bits and noticeably but acceptably at 4 bits for most
chat tasks; below about 3 bits answers degrade quickly.

**GGUF** is the single-file format used by llama.cpp and the tools built around it. One `.gguf` file contains the
quantised weights, the tokenizer and metadata. Names like `Q4_K_M` or `Q8_0` describe the quantisation scheme.

The weights are not the whole story. While generating, the model keeps a **KV cache**: a key and a value vector for
every token in the context, in every layer. It grows linearly with context length:

```text
KV bytes = 2 x layers x kv_heads x head_dim x context_tokens x bytes_per_value
```

Add some runtime overhead (buffers, the tokenizer, the program itself) and you have the total.

### Model families and licences

Popular open-weight families include Llama (Meta), Mistral, Gemma (Google), Qwen (Alibaba), Phi (Microsoft) and
DeepSeek. Each comes in several sizes, and many have "instruct" variants tuned for chat. Licences differ: some are
plain Apache 2.0 or MIT, others are custom licences with acceptable-use rules or special conditions for very large
companies. "I could download it" is not the same as "I may sell a product with it" - read the licence of the exact
model you ship.

### Runtimes

| Runtime | Best for | Notes |
|---|---|---|
| llama.cpp | maximum control, CPU or mixed CPU/GPU | C/C++, GGUF, `llama-server` offers an OpenAI-compatible API |
| Ollama | developers on one machine | model registry, simple CLI and API, GGUF models |
| LM Studio | non-programmers, trying models | desktop app with a model browser and a local server |
| vLLM | many users on GPU servers | high throughput, continuous batching, Hugging Face weights |

### Speed

Producing each new token reads essentially all the weights from memory once, so generation speed is usually limited
by **memory bandwidth**, not raw compute. A useful ceiling is `bandwidth / model size`. Reading the prompt
("prefill") is much faster per token because the work can be done in parallel. That is why tools report two
numbers: prompt tokens per second and generated tokens per second.

## Real-world analogy

Think of the model as a reference library you must carry in a backpack. The number of books is the parameter count.
Quantisation is printing the same books in a smaller font on thinner paper: the backpack gets much lighter and you
can still read nearly everything, although very tiny print starts to blur. The KV cache is your notebook of what has
been said in the current conversation - a longer conversation needs a thicker notebook. And your walking speed
depends on how fast you can flip through the whole library (bandwidth), because you consult every book for every
word you write.

## Code example

This estimator uses only the standard library. The architecture numbers (layers, KV heads, head size) are typical of
3B, 8B and 70B models that use grouped-query attention; real values are in each model's config file.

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

## Step-by-step walkthrough

1. `weight_bytes` multiplies parameters by bits and divides by 8 to get bytes. The division by 8 is the step people
   forget - and then they buy hardware for a model eight times larger than reality.
2. `kv_cache_bytes` follows the formula above. Modern models share each key/value head between several query heads
   (grouped-query attention), which is why `kv_heads` (8) is much smaller than the number of attention heads.
3. For the 8B-class model the cache costs about 1.07 GB at 8,192 tokens (the `kv` column) - and would cost about 17 GB at 131,072
   tokens, more than the 4-bit weights themselves. Long context is not free.
4. `total` adds a flat runtime overhead. Real runtimes vary; leave a safety margin of 10-20 % and memory for your
   operating system and other programs.
5. `speed` is only a ceiling: `bandwidth / weight size`. It explains why a 4-bit model is not just smaller but also
   faster than FP16 - it moves fewer bytes per token.
6. Reading the table for a 16 GB laptop: the 8B model fits at Q4_K_M (6.4 GB) and Q8_0 (10.1 GB), FP16 (17.6 GB)
   does not, and the 70B model does not fit at any quantisation shown. Notice the speed column too: the 3B model at
   Q4_K_M has a ceiling about eight times higher than the 8B model at FP16.

## Another worked example

Instead of printing a whole table, turn the question around: "this much RAM is free, what is the best setup I can
load?" The planner keeps 6 GB for the operating system and tries longer context first, then more precise weights.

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

What is new here:

* The budget is RAM **minus** what other programs need, not the number on the laptop's sticker.
* With 8 GB only 2 GB remain, so the answer is `an 8B model does not fit`.
* With 16 GB the result is `Q4_K_M with context 32768 needs 9.6 GB`: because context is the outer loop, the planner
  gives up precision to keep a long context.
* With 32 GB even `FP16 with context 32768` fits, at `20.8 GB`.
* The order of the two loops is a product decision written as code.

## Common mistakes

* **Mixing bits and bytes.** `params x bits` is bits, not bytes. Divide by 8.
* **Mixing GB and GiB.** Vendors print GB (10^9 bytes); operating systems often show GiB (2^30 bytes). The difference
  is about 7 % - enough to turn "just fits" into "does not load". Be explicit about which you mean.
* **Ignoring the KV cache.** A model that loads fine can run out of memory when a user pastes a long document.
  Set the context length you actually need.
* **Forgetting the operating system.** A 16 GB laptop does not give 16 GB to the model; the OS, browser and IDE
  take several gigabytes.
* **Assuming GPU memory and system RAM add up freely.** Layers offloaded to the CPU run at CPU speed. Partial
  offload works, but speed falls sharply.
* **Shipping without reading the licence.** Check commercial-use terms and attribution requirements for the exact
  model and version.
* **Choosing the biggest model that loads.** A smaller model at 25 tokens per second often gives a better product
  than a bigger one at 3 tokens per second. Test both on your own evaluation set.

## Try it yourself

Three short drills on the planner.

1. **12 GB.** Print `best_setup(12, 8.0, 32)`.
   *Expected:* `Q4_K_M` with context `4096`, about `5.8` GB.
2. **Precision first.** Swap the two loops and run the 16 GB case.
   *Expected:* `Q8_0` with context `4096`, about `9.5` GB.
3. **A big model.** With the original loop order, run `best_setup(64, 70.0, 80)`.
   *Expected:* `Q4_K_M` with context `32768`, about `53.2` GB.

An estimate tells you what to try; only a real load on your machine confirms it.

## Mini assignment

Find the config of two open-weight models you are interested in (number of layers, KV heads, head dimension and
parameter count are on the model card or in `config.json`). Using the estimator, build a table for your own machine:
weights at Q4 and Q8, KV cache at 4K and 32K context, and the tokens-per-second ceiling with your hardware's memory
bandwidth. Then run one of them with Ollama or llama.cpp and compare the real speed and memory use with your
estimate. Write two sentences on where the estimate was wrong and why.

## Summary

* Run locally for privacy, predictable cost and offline use; accept smaller models and hardware upkeep.
* Weight memory = parameters x bits / 8. Quantisation (8-bit, 4-bit, GGUF formats such as Q4_K_M) shrinks it.
* The KV cache grows linearly with context length and can rival the weights in size.
* llama.cpp and Ollama for single machines, LM Studio for a GUI, vLLM for many users on GPU servers.
* Generation speed is bounded by memory bandwidth divided by model size; measure and compare with your estimate.
* "Open-weight" does not mean "no rules" - read each model's licence.
