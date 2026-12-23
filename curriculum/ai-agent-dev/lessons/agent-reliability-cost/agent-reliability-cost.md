---
id: agent-reliability-cost
title: "Reliability, Cost and Speed"
module: agent-reliability-cost
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [agent-human-approval]
objectives:
  - Separate errors worth retrying from errors that will never succeed.
  - Retry with exponential backoff, jitter and a limit, and respect the retry-after header.
  - Make actions idempotent, so that a retry does not repeat a side effect.
  - Explain why agent cost grows quickly with each step, and reduce it with caching, shorter context and smaller models.
  - Stop a run cleanly when it reaches its spending limit.
challenges: [agent-reliability-cost-ch-retry-plan, agent-reliability-cost-ch-lost-reply]
quiz:
  - type: choice
    question: A request fails with status 400, invalid request. What should the agent do?
    options:
      - "Retry it with exponential backoff"
      - "Retry it at once, up to five times, because most errors disappear after a moment"
      - "Stop retrying and fix the request, because the same request will fail again"
      - "Wait for the retry-after time"
    answer: 2
    explanation: A 400 means that the request itself is wrong. Waiting does not change it.
  - type: output
    question: What does this print?
    code: |
      waits = [min(8, 2 ** attempt) for attempt in range(6)]
      print(waits)
    answer: "[1, 2, 4, 8, 8, 8]"
    explanation: The wait doubles each time until it reaches the maximum of 8, and then it stays there.
  - type: choice
    question: What does an idempotency key do?
    options:
      - "It lets the server recognise a repeated request and return the first result instead of acting twice"
      - "It encrypts the request"
      - "It makes the model give the same answer each time, so a repeated request costs nothing the second time"
      - "It increases the rate limit"
    answer: 0
    explanation: The key names the intended action. A second request with the same key does not create a second payment.
  - type: choice
    question: An agent puts the current time at the start of its system prompt. Why does this hurt prompt caching?
    options:
      - "Times are long and use many tokens"
      - "The model does not understand time, so it reads the whole prompt again to find out what the numbers mean"
      - "The cache matches an identical beginning, so a change at the start makes everything after it a miss"
    answer: 2
    explanation: Prompt caches work on prefixes. Put stable content first and changing content last.
exercise:
  prompt: >
    Add a spending limit. Before each step, check whether the step fits in the budget. If it does not, print
    `stopped: budget 1000 would be exceeded at step 4` (with the real step number) and stop.
  language: python
  starter: |
    BUDGET = 1000
    step_costs = [200, 300, 400, 500, 600]     # tokens; the context grows, so each step costs more

    used = 0
    for step, cost in enumerate(step_costs, start=1):
        used += cost                           # TODO: check the budget first
        print(f"step {step}: used {used}")
  expectedOutput: |
    step 1: used 200
    step 2: used 500
    step 3: used 900
    stopped: budget 1000 would be exceeded at step 4
  hint: Test used + cost > BUDGET at the start of the loop body, before you add the cost.
  solution: |
    BUDGET = 1000
    step_costs = [200, 300, 400, 500, 600]     # tokens; the context grows, so each step costs more

    used = 0
    for step, cost in enumerate(step_costs, start=1):
        if used + cost > BUDGET:
            print(f"stopped: budget {BUDGET} would be exceeded at step {step}")
            break
        used += cost
        print(f"step {step}: used {used}")
---

## Why it matters

Suppose one step of your agent works 99% of the time. A run with 20 steps then finishes without a problem only about 82%
of the time, because 0.99 multiplied by itself 20 times is about 0.82. Long runs turn small problems into daily problems.

Cost has a similar surprise. The model remembers nothing, so every step sends the whole conversation again. Step 20 pays
for the text of steps 1 to 19. Without limits, one confused run can cost more than a hundred good ones.

## The simple explanation

**Reliability** has two halves. First, ask again when a failure is temporary. Second, make sure that asking again is
safe.

```text
 call fails
   |
   +-- temporary?  (429, 5xx, timeout, connection lost)
   |        |
   |        +-- attempts left?  yes -> wait (retry-after, or backoff + jitter) -> try again
   |        |                    no -> report the failure honestly
   |
   +-- permanent?  (400, 401, 403, 404) -> do not retry; fix the cause

 before retrying an ACTION:   "did the first one work, and only the reply was lost?"
        -> send the same idempotency key again
```

* **Exponential backoff** means that each wait is longer than the one before: 0.5 seconds, 1, 2, 4.
* **Jitter** adds a random part, so that a thousand clients do not all come back in the same second.
* **Idempotent** means that doing it twice has the same effect as doing it once. Setting a status to "cancelled" is
  idempotent. "Add a refund of 50" is not, until you give it a key.

**Cost and speed** depend mainly on four things: how many steps, how much context per step, how much output, and which
model.

```text
 input tokens sent per step (system + tools = 3000, each step adds 1000)

 step 1  ###                 3000
 step 2  ####                4000
 step 3  #####               5000
 step 4  ######              6000      total for 4 steps: 18000, not 6000
```

## Real-world analogy

You order a cake by phone and the line goes dead. Did the bakery hear you? If you call again and say "one chocolate cake,
please", you may receive two. If you say "this is order *Rima, Friday*, did you get it?", the baker checks the list. The
name on the order is an idempotency key. And if the line is busy, you do not press redial a hundred times a minute. You
wait a little, then a little longer.

## Code example

A retry function and a payment service with idempotency keys. The network and the clock are scripted, so nothing
waits.

```python
import random

class ApiError(Exception):
    def __init__(self, status, retry_after=None):
        super().__init__(f"status {status}")
        self.status, self.retry_after = status, retry_after

def is_temporary(error):
    return isinstance(error, TimeoutError) or (
        isinstance(error, ApiError) and (error.status in (408, 429) or error.status >= 500))

def with_retry(call, sleep, rng, attempts=4, base=0.5, cap=8.0):
    for attempt in range(1, attempts + 1):
        try:
            return call()
        except (ApiError, TimeoutError) as error:
            if not is_temporary(error) or attempt == attempts:
                raise
            wait = getattr(error, "retry_after", None)
            if wait is None:
                limit = min(cap, base * 2 ** (attempt - 1))
                wait = rng.uniform(limit / 2, limit)          # jitter
            print(f"  attempt {attempt} failed ({error}), waiting {wait:.2f}s")
            sleep(wait)

class Bank:
    """Scripted service: the payment works, but the first reply is lost."""
    def __init__(self):
        self.paid, self.seen, self.calls = 0, {}, 0

    def refund(self, amount, key=None):
        self.calls += 1
        if key in self.seen:
            return self.seen[key]                             # recognised: no second payment
        self.paid += amount
        receipt = f"receipt-{self.calls}"
        if key is not None:
            self.seen[key] = receipt
        if self.calls == 1:
            raise TimeoutError("reply lost")
        return receipt

no_sleep, rng = (lambda seconds: None), random.Random(7)

print("without a key")
bank = Bank()
with_retry(lambda: bank.refund(50), no_sleep, rng)
print("  paid in total:", bank.paid)

print("with a key")
bank = Bank()
with_retry(lambda: bank.refund(50, key="run-81:step-4"), no_sleep, rng)
print("  paid in total:", bank.paid)

print("rate limit, then a permanent error")
replies = iter([ApiError(429, retry_after=3), ApiError(400)])
def failing():
    raise next(replies)
try:
    with_retry(failing, no_sleep, rng)
except ApiError as error:
    print("  gave up:", error)
```

## Step-by-step walkthrough

1. `is_temporary` is the most important decision. Status 429 (too many requests) and 5xx errors may succeed later. A 400
   will not, so it is raised at once.
2. The wait comes from `retry_after` if the server sent one. The server knows its limits better than your formula.
3. Otherwise the limit doubles for each attempt, up to `cap`, and a random value between half of it and all of it is used.
4. Without a key, the bank pays, the reply is lost, and the retry pays again: 100 instead of 50. **The retry code was
   correct, and the result was still wrong.**
5. With a key, the bank recognises the second request and returns the first receipt. The key is built from the run and the
   step, so a retry of the same step has the same key, and a new step has a new one.

### What a real SDK does for you

The Anthropic Python SDK retries temporary failures by itself, two times by default, and follows `retry-after`. Do not
put a second retry loop with many attempts around it, because the attempts multiply. The API also reports cache use.
Other providers offer similar settings with other names.

```python norun
import anthropic

client = anthropic.Anthropic(max_retries=3, timeout=60.0)

response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=1024,
    system=[{"type": "text", "text": LONG_STABLE_INSTRUCTIONS,
             "cache_control": {"type": "ephemeral"}}],       # cache the tools + system prefix
    tools=TOOLS,
    messages=messages,
)
u = response.usage
total_input = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens
print("from cache:", u.cache_read_input_tokens, "of", total_input)
```

In this API, `input_tokens` counts only the part after the last cache point, so add the three fields to get the real size.
There is also a minimum length for caching, which depends on the model. Check your provider's page.

### Where to save

1. **Fewer steps.** One tool that returns the whole order is better than four small ones.
2. **Shorter results.** Cut tool output, and compact old turns.
3. **A stable beginning.** Keep instructions and tools identical, and put changing data at the end, so that caching works.
4. **A smaller model for easy steps**, such as routing. Let your evaluation set decide if the quality is still good.
5. **Parallel tool calls** for speed. They do not lower the cost of the tools, but they save waiting and often steps.

Track the **cost per successful task**, not per call. A cheap model that needs three tries may be the expensive one.

## Common mistakes

* **Retrying everything.** A wrong API key does not become right on the fifth attempt.
* **Retries on every layer.** Three attempts in the SDK, three in the tool and three in the loop can make 27 requests.
* **A new key for each attempt.** Create the key once, before the first try, and store it.
* **No timeout.** One hanging tool blocks the run forever.
* **Checking the budget only at the end.** Check before each step, and keep enough for a last message to the user.

## Mini assignment

Add a fallback: when all attempts on the main model fail with a temporary error, try a second scripted model once, and
record which one answered. Then calculate the input tokens for 10 steps with the numbers from the diagram. Calculate again
with tool results cut to 400 tokens per step. How many percent do you save?

## Summary

* Retry only temporary errors, with backoff, jitter, a maximum and respect for `retry-after`.
* A lost reply looks like a failure, so give every action an idempotency key that survives the retry.
* Each step sends the history again, so cost grows faster than the number of steps.
* Save with fewer steps, shorter results, cached prefixes and smaller models, and prove the quality with evaluations.
* Check the budget before each step and stop with a clear reason.
