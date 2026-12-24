---
id: ai-python-data-pipelines
title: "Python for AI: Data Pipelines and Structured Outputs"
module: ai-python
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: []
objectives:
  - Transform and filter records with list and dict comprehensions instead of manual loops.
  - Stream large datasets in batches with generators so memory stays flat.
  - Describe the shape of model output with dataclasses and type hints, and validate untrusted JSON.
  - Set up a reproducible environment with a virtual env and pinned dependencies.
  - Run many slow API calls concurrently with asyncio while respecting a rate limit.
challenges: [ai-python-ch-batch-generator, ai-python-ch-validate-llm-json]
projects: []
quiz:
  - type: output
    question: What does this print?
    code: |
      scores = {"spam": 0.91, "ham": 0.42, "promo": 0.77}
      kept = {k: round(v, 1) for k, v in scores.items() if v >= 0.5}
      print(kept)
    answer: "{'spam': 0.9, 'promo': 0.8}"
    explanation: "The comprehension keeps only pairs whose value is at least 0.5 and rounds each value to one decimal. Dicts keep insertion order."
  - type: choice
    question: Why do training scripts usually read data through a generator instead of building one huge list?
    options:
      - "Generators run on the GPU"
      - "A generator produces one item (or batch) at a time, so memory use stays small even for a dataset bigger than RAM"
      - "Lists cannot hold numbers"
      - "Generators sort the data automatically"
    answer: 1
    explanation: A generator is lazy - it computes the next value only when asked, so only the current batch lives in memory.
  - type: output
    question: What does this print?
    code: |
      def gen():
          for i in range(3):
              print("making", i)
              yield i * 10

      g = gen()
      print(next(g))
      print(next(g))
    answer: |
      making 0
      0
      making 1
      10
    explanation: "Nothing runs when gen() is called. Each next() resumes the function until the following yield, so the 'making' lines interleave with the values."
  - type: choice
    question: An LLM was asked to return JSON with an integer field "age". Which check is MOST important before using the reply?
    options:
      - "Check that the reply is shorter than 1000 characters"
      - "Parse it with json.loads inside try/except and validate every field's type and range"
      - "Trust it, because the prompt said to return JSON"
      - "Convert it to upper case"
    answer: 1
    explanation: Model output is untrusted input. It can be invalid JSON, miss fields or use the wrong types, so you parse defensively and validate.
  - type: choice
    question: "What is the main benefit of `asyncio.gather` when calling an LLM API 20 times?"
    options:
      - "Each call uses less CPU"
      - "The calls wait for the network at the same time instead of one after another, so total time is close to the slowest call"
      - "The answers become more accurate"
      - "It removes the need for an API key"
    answer: 1
    explanation: API calls spend almost all their time waiting on the network. Overlapping those waits is what makes async useful for I/O-bound work.
  - type: output
    question: What does this print?
    code: |
      def numbers():
          yield from [1, 2, 3]

      g = numbers()
      print(sum(g))
      print(sum(g))
    answer: |
      6
      0
    explanation: "The first sum consumes the generator. The second one receives no items and returns 0, with no error."
  - type: choice
    question: A dataclass declares `confidence` as `float`. What happens when you pass the string "high"?
    options:
      - "Python raises TypeError when the object is created"
      - "The string is converted to a float automatically"
      - "The object is created and holds the string, because type hints are not checked at run time"
      - "The field is left empty"
    answer: 2
    explanation: "A standard dataclass does not validate types. Validate where the data enters your program, with explicit checks or a library such as pydantic."
exercise:
  prompt: >
    An LLM labelled some support tickets. Complete the two comprehensions: `confident` must keep only the
    predictions with confidence of at least 0.7, and `counts` must map each label in `confident` to how many times it
    appears. The program prints both.
  language: python
  starter: |
    predictions = [
        {"id": 1, "label": "billing", "confidence": 0.93},
        {"id": 2, "label": "bug", "confidence": 0.55},
        {"id": 3, "label": "billing", "confidence": 0.71},
        {"id": 4, "label": "login", "confidence": 0.88},
        {"id": 5, "label": "bug", "confidence": 0.97},
    ]

    confident = predictions          # TODO: list comprehension with a filter
    labels = [p["label"] for p in confident]
    counts = {}                      # TODO: dict comprehension over set(labels), sorted

    print([p["id"] for p in confident])
    print(counts)
  expectedOutput: |
    [1, 3, 4, 5]
    {'billing': 2, 'bug': 1, 'login': 1}
  hint: "Use [p for p in predictions if p['confidence'] >= 0.7] and {label: labels.count(label) for label in sorted(set(labels))}."
  solution: |
    predictions = [
        {"id": 1, "label": "billing", "confidence": 0.93},
        {"id": 2, "label": "bug", "confidence": 0.55},
        {"id": 3, "label": "billing", "confidence": 0.71},
        {"id": 4, "label": "login", "confidence": 0.88},
        {"id": 5, "label": "bug", "confidence": 0.97},
    ]

    confident = [p for p in predictions if p["confidence"] >= 0.7]
    labels = [p["label"] for p in confident]
    counts = {label: labels.count(label) for label in sorted(set(labels))}

    print([p["id"] for p in confident])
    print(counts)
---

## Why it matters

Most of an AI engineer's day is not spent inventing neural networks. It is spent moving data around: cleaning a
CSV of customer messages, streaming a million documents into an embedding model in batches, calling an LLM API a
few thousand times without hitting the rate limit, and checking that the JSON the model sent back really has the
fields your code expects. Python is the language of that work. You already know basic Python; this lesson
collects the handful of features that show up in almost every AI codebase, so the code in the PyTorch and RAG
lessons reads naturally instead of looking like a puzzle.

## The simple explanation

Five tools cover most of the daily work:

1. **Comprehensions** turn "make an empty list, loop, append" into one readable line:
   `[clean(t) for t in texts if t]`. Dict comprehensions do the same for mappings: `{w: i for i, w in enumerate(vocab)}`
   builds the word-to-id table every tokenizer needs.
2. **Generators** are functions that `yield` values one at a time. Calling one does not run it; each `next()`
   resumes it until the following `yield`. This laziness lets you stream data that does not fit in memory.
3. **Dataclasses and type hints** describe what a record looks like: `label: str`, `confidence: float`. Type hints
   are not enforced at run time, but editors and type checkers use them, and libraries such as **pydantic** turn
   them into real validation.
4. **JSON handling** with the `json` module, plus defensive checks, because an LLM's "JSON" is only a string that
   is *usually* valid.
5. **asyncio** for I/O-bound work. While one API request waits for the network, others can be in flight.

Around all of this sits the **environment**: a virtual environment per project and pinned versions, because AI
libraries change quickly and a model that trained fine last month may break with a newer release.

## Real-world analogy

Think of a rice mill. Trucks (your data source) arrive all day; the mill does not unload every truck onto the
floor at once - a conveyor belt (a **generator**) feeds sacks to the machine a few at a time. A sorter
(a **comprehension**) throws away stones and keeps grains. Every sack is weighed and labelled against a spec sheet
(the **dataclass** and **validation**) before it is sold, because a sack labelled "50 kg" that weighs 38 kg causes
trouble downstream. And the mill manager phones several suppliers at once instead of waiting on hold with each
in turn (**async**).

## Code example

The program below runs with only the standard library. A fake `call_llm` stands in for a real API so you can run it
offline; the shape of the code is what you would write against a real client.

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

The same validation with pydantic (v2) is shorter. It is a third-party package, so this block is not runnable here:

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

And the environment setup you do once per project:

```bash norun
python -m venv .venv
.venv\Scripts\activate          # Windows; on Linux/macOS: source .venv/bin/activate
pip install "pydantic==2.*" httpx
pip freeze > requirements.txt   # exact versions, so teammates get the same environment
```

## Step-by-step walkthrough

1. `@dataclass` generates `__init__`, `__repr__` and `__eq__` from the annotated fields, so printing a `Label`
   shows all of its values. The hints (`str`, `float`) document intent; they are not checked.
2. `batched` is a generator. It holds at most one batch in memory and hands it out with `yield`. The final `if batch`
   emits the last, partial batch - forgetting it silently drops data. (Python 3.12 also ships `itertools.batched`,
   which yields tuples.)
3. In `main`, the comprehension strips whitespace and drops empty strings in one pass. Note it calls `strip()` twice;
   that is fine for short lists, and clarity wins.
4. `asyncio.Semaphore(2)` is a rate limiter: `async with limiter` lets only two coroutines past at a time. Real
   providers return HTTP 429 if you send too many requests at once.
5. `asyncio.gather` starts all calls in the batch and returns their results **in the same order** as the inputs, so
   `zip(batch, replies)` pairs each text with its own reply.
6. `parse_reply` treats the reply as untrusted. `json.loads` can raise `JSONDecodeError`; the result may be a list
   instead of an object; `confidence` may be missing, a string, or out of range. Note the explicit `bool` check:
   in Python `True` is an `int`, so `isinstance(True, int)` is `True`.
7. Invalid replies are reported, not crashed on. In production you would log them and perhaps retry with a stricter
   prompt.

## Another worked example

The first example classified texts one batch at a time. Before any of that, raw data usually needs cleaning. Here a
pipeline of **generators** reads JSON Lines (one JSON object per line), drops broken and duplicate records, and
reports what it threw away.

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

What is new here:

* Generators are **chained**: `dedupe` pulls from `parse`, one record at a time, so no stage builds a full list. With a
  real file you would pass the open file object instead of `RAW`.
* `before reading: {}` is printed first: creating the pipeline runs nothing until something consumes it.
* Then come `[1, 2, 5]` and `{'bad_json': 1, 'duplicate': 1, 'no_text': 1}`. Record 3 is a duplicate only after
  `strip().lower()` normalises it.
* The last line prints `[]`, because the generator is already used up.
* Counting rejects matters: a silent filter can throw away half a dataset without anyone noticing.

## Common mistakes

* **Building a list where a generator would do.** `all_rows = list(read_rows())` on a 20 GB file ends with a
  `MemoryError`. Keep the pipeline lazy until the batch you actually need.
* **Reusing an exhausted generator.** A generator can be consumed once. Looping over it a second time yields nothing,
  with no error - a classic source of "the second epoch trained on zero samples".
* **Trusting type hints.** `Label("x", "y", "high")` runs fine; the hint `float` does not stop a string. Validate at
  the boundary where data enters your program (pydantic, or explicit checks).
* **`json.loads` without `try`.** Models sometimes wrap JSON in prose or Markdown fences. Many providers now offer a
  structured-output or JSON mode; use it, but still validate.
* **Unbounded `gather`.** Firing 10,000 requests at once gets you rate-limited or banned. Bound concurrency with a
  semaphore and retry with exponential backoff.
* **Installing into the global Python.** Two projects needing different `torch` versions cannot share one
  interpreter. One `.venv` per project, and pin versions (`requirements.txt`, or a lock file from a tool such as
  `uv` or `poetry`).

## Try it yourself

Three short drills, each only a few lines long.

1. **Build a vocabulary.** From `["red", "green", "red", "blue"]`, make a word-to-id dict over the sorted unique words.
   *Expected:* `{'blue': 0, 'green': 1, 'red': 2}`.
2. **Batch it.** Pass `range(7)` to the `batched` function above with size 3 and print every batch. *Expected:*
   `[0, 1, 2]`, `[3, 4, 5]`, `[6]`.
3. **Reject a trap.** Call `parse_reply("hi", '{"label": "praise", "confidence": true}')`. *Expected:* `None`. Then
   remove the `bool` check, run it again and explain the new result.

Try each drill from memory before you scroll back to the examples.

## Mini assignment

Extend the code example: (1) add a `"neutral"` label for texts that contain neither "late" nor "great"; (2) make
`call_llm` return the JSON wrapped in a Markdown fence for one of the texts, and teach `parse_reply` to strip the
fence before parsing; (3) count how many replies were rejected with a dict comprehension over the results. Then
change the semaphore to `Semaphore(1)` and time the program with `time.perf_counter()` - explain the difference.

## Summary

* Comprehensions express "transform and filter" in one readable line, for lists and dicts.
* Generators stream data lazily; always emit the final partial batch, and remember they can be consumed only once.
* Dataclasses and type hints describe records; validation (pydantic or explicit checks) enforces them.
* LLM output is untrusted text: parse with `try`, check types (including the `bool`-is-`int` trap) and ranges.
* `asyncio.gather` overlaps network waits; a semaphore keeps you under the rate limit.
* One virtual environment per project, with pinned versions, makes your results reproducible.
