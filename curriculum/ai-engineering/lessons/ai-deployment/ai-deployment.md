---
id: ai-deployment
title: "Deploying AI Applications: From Prototype to Production"
module: ai-deployment
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [ai-serving, ai-evaluation, ai-safety]
objectives:
  - Keep API keys and model settings out of code with environment-based configuration and secret stores.
  - Version prompts like code and record which prompt version produced every answer.
  - Control cost with token budgets and per-request cost tracking.
  - Log latency, tokens and cost with personal data redacted, and gate releases on evaluation scores in CI.
  - Design provider fallbacks and describe options for hosting models in containers and on GPUs.
challenges: [ai-deployment-ch-request-cost, ai-deployment-ch-provider-fallback, ai-deployment-ch-redaction-leak]
projects: [ai-chat-assistant, ai-local-rag]
quiz:
  - type: choice
    question: Where should the API key for a hosted model provider live in a deployed web application?
    options:
      - "In the JavaScript bundle so the browser can call the provider directly"
      - "In the Git repository, in a config file"
      - "In an environment variable or secret manager on the server, read at start-up and never sent to the client"
      - "In the system prompt"
    answer: 2
    explanation: Anything shipped to the browser or committed to Git should be considered public. The server holds the key and calls the provider on the user's behalf.
  - type: output
    question: "Using a hypothetical price table (dollars per million tokens), what does this print?"
    code: |
      input_tokens, output_tokens = 1200, 300
      price_in, price_out = 0.50, 1.50
      cost = input_tokens * price_in / 1_000_000 + output_tokens * price_out / 1_000_000
      print(f"${cost:.5f}")
    answer: "$0.00105"
    explanation: "1200 x 0.50 / 1e6 = 0.0006 and 300 x 1.50 / 1e6 = 0.00045. Output tokens are usually priced higher than input tokens."
  - type: choice
    question: Your primary provider returns an error. For which one should you NOT retry or fall back to another provider?
    options:
      - "429 Too Many Requests"
      - "503 Service Unavailable"
      - "A network timeout"
      - "400 Bad Request because your request body is invalid"
    answer: 3
    explanation: A malformed request fails everywhere. Retrying it only wastes time and money - fix the bug instead.
  - type: choice
    question: What is an "evaluation gate" in a CI pipeline for an LLM application?
    options:
      - "A firewall rule in front of the model"
      - "A step that runs the evaluation set against the changed prompt or model and blocks the merge if scores drop below a threshold"
      - "Manually reading three answers before deploying"
      - "A rate limiter"
    answer: 1
    explanation: Prompt and model changes are code changes. The gate turns "it looked fine" into a measured, repeatable check.
  - type: output
    question: What does this print?
    code: |
      import json, re
      event = {"prompt_version": "support-v3", "latency_ms": 840, "user": "rina@example.org"}
      event["user"] = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "[EMAIL]", event["user"])
      print(json.dumps(event))
    answer: '{"prompt_version": "support-v3", "latency_ms": 840, "user": "[EMAIL]"}'
    explanation: The structured log keeps what you need for debugging (version, latency) and replaces the personal data before it is written.
  - type: choice
    question: Why store a prompt version id with every logged request?
    options:
      - "Providers require it"
      - "So that when answers get worse you can tell which prompt produced them and roll back to the previous version"
      - "It makes responses faster"
      - "It reduces token cost"
    answer: 1
    explanation: Without the version you cannot connect a quality drop or a complaint to the change that caused it.
  - type: output
    question: What does this print?
    code: |
      failures, open_until = 0, 0
      for now in (1, 2, 3):
          failures += 1
          if failures >= 2:
              open_until = now + 30
      print(failures, open_until, 10 >= open_until)
    answer: "3 33 False"
    explanation: The third failure moves the reopening time to 3 + 30 = 33, so at time 10 calls are still blocked.
  - type: choice
    question: What is the main benefit of a circuit breaker when the primary provider is down?
    options:
      - "It repairs the provider"
      - "Users are not kept waiting for a call that will very likely fail, and the struggling service gets time to recover"
      - "It makes tokens cheaper"
      - "It removes the need for a fallback"
    answer: 1
    explanation: After repeated failures the breaker skips the primary for a while and goes straight to the fallback.
exercise:
  prompt: >
    Each user may spend 1000 tokens per day. Complete `check(user, tokens)`: if the user's remaining budget covers
    the request, subtract it and return "ALLOW (<left> left)", otherwise return "DENY (<left> left)" without
    subtracting. A user's budget starts at LIMIT the first time you see them.
  language: python
  starter: |
    LIMIT = 1000
    remaining = {}

    def check(user, tokens):
        # TODO: start at LIMIT, allow only if tokens fit, subtract on ALLOW
        return f"ALLOW ({LIMIT} left)"

    requests = [("rina", 400), ("rina", 500), ("karim", 900), ("rina", 200), ("karim", 100)]
    for user, tokens in requests:
        print(user, check(user, tokens))
  expectedOutput: |
    rina ALLOW (600 left)
    rina ALLOW (100 left)
    karim ALLOW (100 left)
    rina DENY (100 left)
    karim ALLOW (0 left)
  hint: "left = remaining.setdefault(user, LIMIT); if tokens <= left, store left - tokens and report the new value."
  solution: |
    LIMIT = 1000
    remaining = {}

    def check(user, tokens):
        left = remaining.setdefault(user, LIMIT)
        if tokens <= left:
            remaining[user] = left - tokens
            return f"ALLOW ({remaining[user]} left)"
        return f"DENY ({left} left)"

    requests = [("rina", 400), ("rina", 500), ("karim", 900), ("rina", 200), ("karim", 100)]
    for user, tokens in requests:
        print(user, check(user, tokens))
---

## Why it matters

A notebook demo that answers three questions nicely is about 10 % of an AI product. The other 90 % is what happens
on the day real users arrive: a leaked API key that costs thousands overnight, a "small prompt tweak" that silently
breaks refund answers, a provider outage during a sales campaign, logs full of customers' phone numbers, and a
monthly bill nobody can explain. Teams hire AI engineers who can take a prototype through this gap. The good news:
most of it is ordinary backend discipline - configuration, logging, testing, deployment - plus a few habits specific
to models.

## The simple explanation

A production AI request passes through a pipeline like this:

```text
 request
   |-> auth + rate limit + input validation (size, type, injection heuristics)
   |-> token budget check (per user / per day)
   |-> build prompt from a VERSIONED template
   |-> call provider A  --(429 / 5xx / timeout)-->  retry with backoff --> provider B (fallback)
   |-> output validation (schema, length, PII scan, allowed links)
   |-> structured log: prompt version, model, latency, tokens, cost (personal data redacted)
   v
 response
```

**Configuration and secrets.** Read API keys, model names and limits from environment variables (12-factor style)
or a secret manager (cloud key vaults, Kubernetes secrets, Docker secrets). Never commit keys, never put them in a
frontend bundle, and fail fast at start-up if a required one is missing. A `.env` file is fine for local
development - add it to `.gitignore`. Rotate keys, and give each environment (dev, staging, prod) its own key with a
spending limit set at the provider.

**Prompt and version management.** Prompts change behaviour as much as code does. Store them as files in the
repository (or a prompt registry), give each one an id such as `support-v3`, review changes in pull requests, and
log the id with every request so you can compare versions and roll back.

**Guardrails.** On the way in: limit input size, validate types, redact personal data you do not need, flag
suspicious instructions. On the way out: validate JSON against a schema, check length, scan for personal data or
secrets, and fall back to a safe message when validation fails (see the AI Safety lesson for the layers).

**Cost control.** Providers bill per token, with output tokens usually more expensive than input. Set
`max_tokens` on every call, keep per-user and per-day budgets, trim conversation history, cache where safe, and
route easy requests to a smaller model. Record the cost of every request so the bill is explainable.

**Observability.** For each call log: request id, prompt version, model, provider, latency (and time to first
token), input/output tokens, cost, outcome (ok, refused, validation failed, error). Redact personal data **before**
it reaches the log pipeline - once logs are shipped to a third-party tool you cannot take them back. Dashboards on
p95 latency, error rate and daily cost catch problems before users report them.

**Evaluation gates.** Keep the evaluation set from the Model Evaluation lesson in the repository and run it in CI on
every change to prompts, model settings or retrieval. If the score falls below a threshold (or below the main
branch by more than a margin), the merge is blocked.

**Fallbacks.** Retry transient errors (429, 500, 502, 503, timeouts) a few times with exponential backoff, then
switch to a second provider or a local model. Do not retry `400` (your request is wrong) and do not retry `401`/`403`
on the same provider (the key is wrong - but another provider may still work). Remember that the fallback model is
a different model: evaluate it with the same test set.

**Hosting.** API-only apps deploy like any web service: a container image on a platform of your choice. Hosting the
model yourself adds GPUs: a server with NVIDIA drivers and the NVIDIA Container Toolkit (`docker run --gpus all`),
a managed GPU endpoint, or a serverless GPU platform that scales to zero. Idle GPUs are expensive, so compare
always-on cost with your real traffic.

## Real-world analogy

Opening a restaurant after cooking great dinners for friends. The recipes (prompts) now go into a recipe book with
dates and versions, so when customers say "the curry changed", you know which change did it. The cash register
(cost tracking) records every order. The health inspector (evaluation gate) checks the kitchen before every
reopening. The safe (secret manager) holds the keys, not a note on the fridge. And when the gas supplier fails, you
switch to the backup cylinder (fallback provider) - but you taste the food first, because it cooks differently.

## Code example

A runnable, provider-free sketch of the pipeline. The provider is faked so the code runs anywhere; prices are
**hypothetical**.

```python
import json
import re

PROMPTS = {  # in a real project: files under prompts/, reviewed in pull requests
    "support-v2": "You are a support assistant for {shop}.",
    "support-v3": "You are a polite support assistant for {shop}. Answer only from the provided policy.",
}
PRICES = {"small-chat": (0.20, 0.80), "big-chat": (3.00, 12.00)}  # hypothetical USD per million tokens

def load_config(env):
    if not env.get("LLM_API_KEY"):
        raise SystemExit("LLM_API_KEY is not set - refusing to start")
    return {
        "api_key": env["LLM_API_KEY"],
        "model": env.get("LLM_MODEL", "small-chat"),
        "max_output_tokens": int(env.get("MAX_OUTPUT_TOKENS", "300")),
        "prompt_version": env.get("PROMPT_VERSION", "support-v3"),
    }

def redact(text):
    text = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "[EMAIL]", text)
    return re.sub(r"(\+?88)?01\d{9}", "[PHONE]", text)

def fake_provider(model, system, user, max_tokens):
    return {"text": "Refunds are possible within 7 days.", "input_tokens": 850,
            "output_tokens": min(120, max_tokens), "latency_ms": 640}

def handle(cfg, user_message):
    if len(user_message) > 2000:
        return "Your message is too long."
    system = PROMPTS[cfg["prompt_version"]].format(shop="Dokan")
    reply = fake_provider(cfg["model"], system, user_message, cfg["max_output_tokens"])
    price_in, price_out = PRICES[cfg["model"]]
    cost = (reply["input_tokens"] * price_in + reply["output_tokens"] * price_out) / 1_000_000
    print(json.dumps({
        "prompt_version": cfg["prompt_version"], "model": cfg["model"],
        "latency_ms": reply["latency_ms"], "input_tokens": reply["input_tokens"],
        "output_tokens": reply["output_tokens"], "cost_usd": round(cost, 6),
        "user_message": redact(user_message),
    }))
    return reply["text"]

cfg = load_config({"LLM_API_KEY": "test-key-not-real"})  # production: load_config(os.environ)
print("key loaded:", "****" + cfg["api_key"][-4:])
print(handle(cfg, "I am rina@example.org, phone 01712345678. Can I return my fan?"))
```

Packaging and the evaluation gate are configuration rather than Python, so they are shown as `norun`:

```dockerfile norun
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["gunicorn", "app.wsgi", "--bind", "0.0.0.0:8000"]
# secrets are passed at run time:  docker run -e LLM_API_KEY=... image
```

```yaml norun
# .github/workflows/eval-gate.yml (excerpt)
- name: Run evaluation set
  run: python evals/run.py --dataset evals/support.jsonl --min-score 0.85
  env:
    LLM_API_KEY: ${{ secrets.EVAL_LLM_API_KEY }}
```

## Step-by-step walkthrough

1. `load_config` takes a dictionary so it can be tested; in production you pass `os.environ`. A missing key stops
   the app at start-up instead of failing on the first user request.
2. The key is printed masked (`****real`) - never log a full secret, not even in debug mode.
3. `PROMPTS` keeps versioned templates; switching `PROMPT_VERSION` in the environment rolls forward or back without
   a code change.
4. `handle` validates input size before spending money, then builds the prompt and calls the provider with
   `max_tokens`, so no answer can run away with the budget.
5. Cost is computed from the token counts the provider returns, multiplied by the price table. Keeping the table in
   configuration means a price change is a config update, not a code change.
6. The log line is structured JSON (easy to query) and contains the redacted message: the email and the phone
   number become `[EMAIL]` and `[PHONE]` before anything is written.

## Another worked example

Retrying and then falling back still makes every user wait for the dead provider first. A **circuit breaker**
remembers recent failures and skips that provider for a while. Time is simulated with plain numbers.

```python
class Breaker:
    def __init__(self, threshold=2, cooldown_s=30):
        self.threshold, self.cooldown_s = threshold, cooldown_s
        self.failures, self.open_until = 0, 0

    def allow(self, now):
        return now >= self.open_until

    def record(self, ok, now):
        if ok:
            self.failures = 0
            return
        self.failures += 1
        if self.failures >= self.threshold:
            self.open_until = now + self.cooldown_s

def primary_is_up(now):
    return not 10 <= now < 50                  # simulated outage

breaker = Breaker()
for now in (0, 10, 20, 30, 45, 50, 60):
    if not breaker.allow(now):
        print(f"t={now:>2}: skip primary, use fallback")
        continue
    ok = primary_is_up(now)
    breaker.record(ok, now)
    print(f"t={now:>2}: primary {'ok' if ok else 'FAILED, use fallback'}")
```

What is new here:

* After `threshold` failures in a row the breaker **opens**: `allow` returns `False` until `open_until`.
* At `t=10` and `t=20` the primary is tried and fails; at `t=30` and `t=45` the output says
  `skip primary, use fallback`, so no time is wasted.
* At `t=50` the cooldown is over, one real call is tried, it succeeds and the failure count returns to `0`.
* The current time is passed in as `now`, so the behaviour can be tested without sleeping.

## Common mistakes

* **Keys in Git history.** Deleting the file later does not help; the key is in the history. Rotate it immediately.
* **Calling the provider from the browser.** The key becomes public. Always go through your server.
* **No `max_tokens` and no budgets.** One looping agent can spend a month's budget in an hour.
* **Editing prompts in production without versions.** You cannot explain or undo the change in behaviour.
* **Logging first, redacting later.** Redaction must happen before the log leaves the process.
* **Redaction regexes tested only on one format.** Upper-case emails, `+88` prefixes and spaced phone numbers slip
  through; test with realistic variants.
* **Retrying non-retryable errors.** Retrying a `400` five times costs five times as much and still fails.
* **Untested fallbacks.** The backup provider is only useful if its answers pass your evaluation set too.

## Try it yourself

Three short drills on the breaker.

1. **Trip sooner.** Use `Breaker(threshold=1)`.
   *Expected:* `t=45` tries and fails, and both `t=50` and `t=60` are skipped.
2. **Short cooldown.** Use `Breaker(cooldown_s=5)`.
   *Expected:* no `skip` line at all.
3. **Measure it.** Count the skipped calls in the original run and print the count at the end.
   *Expected:* `2`.

Choose the threshold and cooldown from real outage data, and log every time the breaker opens.

## Mini assignment

Take a small AI app you have built (for example the RAG or chat project) and produce a one-page deployment plan:
the environment variables it needs and where the secrets live; the prompt files and how versions are named; the
fields of your structured log line and what is redacted; a daily token budget per user; your fallback order with the
errors that trigger it; and the evaluation command and threshold that will gate merges. Then implement the
structured log line and the start-up configuration check.

## Summary

* Secrets come from the environment or a secret manager, are never committed or sent to the browser, and are
  checked at start-up.
* Prompts are versioned like code; every logged request records its prompt version.
* Budgets, `max_tokens` and per-request cost tracking keep the bill predictable.
* Log latency, tokens, cost and outcome - with personal data redacted first - and gate releases on evaluation scores.
* Retry only transient errors, fall back to a tested second provider, and choose hosting (container, GPU server,
  managed endpoint) based on real traffic.
