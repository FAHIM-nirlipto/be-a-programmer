---
title: "AI Application Deploy করা: Prototype থেকে Production"
objectives:
  - Environment-ভিত্তিক configuration ও secret store দিয়ে API key ও মডেলের setting কোডের বাইরে রাখা।
  - Prompt-কে কোডের মতো version করা এবং কোন prompt version কোন উত্তর বানাল তা লিখে রাখা।
  - Token budget আর প্রতি রিকোয়েস্টের খরচ হিসাব করে খরচ নিয়ন্ত্রণ করা।
  - ব্যক্তিগত ডেটা redact করে latency, token ও খরচ log করা এবং CI-তে evaluation score দিয়ে release আটকানো।
  - Provider fallback ডিজাইন করা এবং container ও GPU-তে মডেল host করার অপশনগুলো বর্ণনা করা।
quiz:
  - question: Deploy করা web অ্যাপে hosted model provider-এর API key কোথায় থাকা উচিত?
    options:
      - "JavaScript bundle-এ, যাতে ব্রাউজার সরাসরি provider-কে call করতে পারে"
      - "Git repository-র একটি config ফাইলে"
      - "সার্ভারে environment variable বা secret manager-এ, চালুর সময় পড়া হয় এবং কখনো client-এ পাঠানো হয় না"
      - "System prompt-এ"
    explanation: ব্রাউজারে পাঠানো বা Git-এ commit করা যেকোনো কিছুকে প্রকাশ্য ধরতে হবে। Key থাকে সার্ভারের কাছে, সে ব্যবহারকারীর হয়ে provider-কে call করে।
  - question: "একটি কাল্পনিক দাম-তালিকা (প্রতি দশ লাখ token-এ ডলার) ধরে, নিচের কোডটি কী প্রিন্ট করে?"
    explanation: "1200 x 0.50 / 1e6 = 0.0006 এবং 300 x 1.50 / 1e6 = 0.00045। Output token-এর দাম সাধারণত input-এর চেয়ে বেশি।"
  - question: আপনার প্রধান provider একটি error দিল। কোনটির ক্ষেত্রে retry বা অন্য provider-এ fallback করা উচিত NOT?
    options:
      - "429 Too Many Requests"
      - "503 Service Unavailable"
      - "Network timeout"
      - "400 Bad Request, কারণ আপনার request body অবৈধ"
    explanation: বিকৃত রিকোয়েস্ট সবখানেই ব্যর্থ হয়। Retry করলে কেবল সময় আর টাকা নষ্ট - বরং বাগটি ঠিক করুন।
  - question: LLM application-এর CI pipeline-এ "evaluation gate" কী?
    options:
      - "মডেলের সামনে একটি firewall rule"
      - "একটি ধাপ, যা বদলানো prompt বা মডেলের উপর evaluation set চালায় এবং score সীমার নিচে নামলে merge আটকে দেয়"
      - "Deploy-এর আগে হাতে তিনটি উত্তর পড়ে দেখা"
      - "একটি rate limiter"
    explanation: "Prompt ও মডেলের পরিবর্তনও কোড পরিবর্তন। Gate \"দেখে তো ঠিকই লাগল\"-কে মাপা ও পুনরাবৃত্তিযোগ্য যাচাইয়ে বদলে দেয়।"
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: Structured log debug-এর দরকারি তথ্য (version, latency) রাখে, আর লেখার আগেই ব্যক্তিগত ডেটা বদলে দেয়।
  - question: প্রতিটি log হওয়া রিকোয়েস্টের সাথে একটি prompt version id রাখা হয় কেন?
    options:
      - "Provider-রা তা বাধ্যতামূলক করে"
      - "যাতে উত্তরের মান খারাপ হলে বলা যায় কোন prompt সেগুলো বানিয়েছে এবং আগের version-এ rollback করা যায়"
      - "এতে response দ্রুত হয়"
      - "এতে token খরচ কমে"
    explanation: Version ছাড়া মানের পতন বা অভিযোগকে তার কারণ হওয়া পরিবর্তনের সাথে মেলানো যায় না।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: তৃতীয় ব্যর্থতাটি আবার খোলার সময়কে 3 + 30 = 33-এ সরিয়ে দেয়, তাই 10 সময়ে call তখনো বন্ধ।
  - question: প্রধান provider বন্ধ থাকলে circuit breaker-এর প্রধান সুবিধা কী?
    options:
      - "এটি provider-কে মেরামত করে"
      - "প্রায় নিশ্চিত ব্যর্থ একটি call-এর জন্য ব্যবহারকারীকে বসিয়ে রাখা হয় না, আর চাপে থাকা service সেরে ওঠার সময় পায়"
      - "Token সস্তা করে"
      - "Fallback-এর প্রয়োজন দূর করে"
    explanation: বারবার ব্যর্থতার পর breaker কিছুক্ষণের জন্য প্রধানটিকে এড়িয়ে সোজা fallback-এ যায়।
exercise:
  prompt: >
    প্রত্যেক ব্যবহারকারী দিনে 1000 token খরচ করতে পারেন। `check(user, tokens)` সম্পূর্ণ করুন: বাকি budget-এ রিকোয়েস্টটি আঁটলে বিয়োগ করে
    "ALLOW (<left> left)" ফেরত দিন, নইলে বিয়োগ না করে "DENY (<left> left)"। কোনো ব্যবহারকারীকে প্রথমবার দেখলে তাঁর budget LIMIT থেকে
    শুরু হয়।
  hint: "left = remaining.setdefault(user, LIMIT); tokens <= left হলে left - tokens রেখে নতুন মানটি জানান।"
---

## কেন এটা গুরুত্বপূর্ণ

তিনটি প্রশ্নের সুন্দর উত্তর দেওয়া notebook demo একটি AI product-এর প্রায় 10 %। বাকি 90 % হলো আসল ব্যবহারকারী আসার দিনে যা ঘটে: ফাঁস হওয়া
API key যা রাতারাতি হাজার হাজার টাকা খরচ করায়, "ছোট্ট একটা prompt বদল" যা নীরবে refund-এর উত্তর ভেঙে দেয়, sales campaign-এর মাঝে provider
outage, গ্রাহকদের phone নম্বরে ভরা log, আর এমন মাসিক বিল যার ব্যাখ্যা কেউ দিতে পারে না। দলগুলো AI engineer নেয় এই ফাঁকটা পার করে prototype-কে
production-এ নেওয়ার জন্য। সুখবর হলো, এর বেশিরভাগই সাধারণ backend শৃঙ্খলা - configuration, logging, testing, deployment - সাথে মডেল-নির্দিষ্ট
কয়েকটি অভ্যাস।

## সহজ ব্যাখ্যা

Production-এর একটি AI রিকোয়েস্ট এমন একটি pipeline পার হয়:

```text
 request
   |-> auth + rate limit + input validation (size, type, injection heuristic)
   |-> token budget যাচাই (প্রতি user / প্রতি দিন)
   |-> VERSION করা template থেকে prompt তৈরি
   |-> provider A call  --(429 / 5xx / timeout)-->  backoff-সহ retry --> provider B (fallback)
   |-> output validation (schema, দৈর্ঘ্য, PII scan, অনুমোদিত link)
   |-> structured log: prompt version, model, latency, token, cost (ব্যক্তিগত ডেটা redact করা)
   v
 response
```

**Configuration ও secret।** API key, মডেলের নাম আর সীমাগুলো পড়ুন environment variable (12-factor ধাঁচে) বা secret manager (cloud key vault,
Kubernetes secret, Docker secret) থেকে। Key কখনো commit করবেন না, frontend bundle-এ রাখবেন না, আর দরকারি কোনোটি না থাকলে চালুর সময়ই ব্যর্থ
হোন। Local development-এ `.env` ফাইল ঠিক আছে - `.gitignore`-এ যোগ করুন। Key rotate করুন, আর প্রতিটি environment-কে (dev, staging, prod) নিজস্ব
key দিন, provider-এ খরচের সীমাসহ।

**Prompt ও version ব্যবস্থাপনা।** Prompt আচরণ বদলায় কোডের মতোই। সেগুলো repository-তে ফাইল হিসেবে (বা prompt registry-তে) রাখুন, প্রতিটিকে
`support-v3`-এর মতো id দিন, pull request-এ পরিবর্তন review করুন এবং প্রতিটি রিকোয়েস্টের সাথে id log করুন, যাতে version তুলনা ও rollback করা
যায়।

**Guardrail।** ঢোকার পথে: input-এর আকার সীমিত করুন, type validate করুন, অপ্রয়োজনীয় ব্যক্তিগত ডেটা redact করুন, সন্দেহজনক নির্দেশ চিহ্নিত
করুন। বেরোনোর পথে: JSON-কে schema-র সাথে validate করুন, দৈর্ঘ্য দেখুন, ব্যক্তিগত ডেটা বা secret scan করুন, আর validation ব্যর্থ হলে নিরাপদ
একটি বার্তায় fallback করুন (স্তরগুলোর জন্য AI Safety লেসন দেখুন)।

**খরচ নিয়ন্ত্রণ।** Provider বিল করে token ধরে, আর output token সাধারণত input-এর চেয়ে দামি। প্রতিটি call-এ `max_tokens` দিন, ব্যবহারকারী ও
দিনভিত্তিক budget রাখুন, কথোপকথনের ইতিহাস ছাঁটুন, নিরাপদ হলে cache করুন, আর সহজ রিকোয়েস্ট ছোট মডেলে পাঠান। প্রতিটি রিকোয়েস্টের খরচ লিখে
রাখুন, যাতে বিলের ব্যাখ্যা থাকে।

**Observability।** প্রতিটি call-এ log করুন: request id, prompt version, model, provider, latency (এবং time to first token), input/output token,
খরচ, ফলাফল (ok, refused, validation failed, error)। Log pipeline-এ পৌঁছানোর **আগেই** ব্যক্তিগত ডেটা redact করুন - third-party tool-এ log
পাঠিয়ে দিলে আর ফিরিয়ে আনা যায় না। p95 latency, error rate আর দৈনিক খরচের dashboard ব্যবহারকারী অভিযোগ করার আগেই সমস্যা ধরে।

**Evaluation gate।** Model Evaluation লেসনের evaluation set-টি repository-তে রাখুন এবং prompt, মডেল setting বা retrieval-এর প্রতিটি পরিবর্তনে
CI-তে চালান। Score একটি সীমার নিচে (বা main branch-এর চেয়ে নির্দিষ্ট ব্যবধানের বেশি নিচে) নামলে merge আটকে যায়।

**Fallback।** সাময়িক error (429, 500, 502, 503, timeout) exponential backoff-সহ কয়েকবার retry করুন, তারপর দ্বিতীয় provider বা local মডেলে
যান। `400` retry করবেন না (আপনার রিকোয়েস্টই ভুল), আর `401`/`403` একই provider-এ retry করবেন না (key ভুল - তবে অন্য provider হয়তো কাজ করবে)।
মনে রাখবেন, fallback মডেল একটি ভিন্ন মডেল: একই test set দিয়ে তাকে মূল্যায়ন করুন।

**Hosting।** শুধু API ব্যবহার করা অ্যাপ যেকোনো web service-এর মতোই deploy হয়: পছন্দের platform-এ একটি container image। নিজে মডেল host করলে GPU
যোগ হয়: NVIDIA driver ও NVIDIA Container Toolkit-সহ সার্ভার (`docker run --gpus all`), managed GPU endpoint, বা zero-তে scale করা serverless
GPU platform। অলস GPU ব্যয়বহুল, তাই সবসময়-চালু খরচকে আপনার আসল traffic-এর সাথে তুলনা করুন।

## বাস্তব জীবনের উপমা

বন্ধুদের জন্য চমৎকার রান্না করার পর restaurant খোলা। রেসিপি (prompt) এখন তারিখ আর version-সহ রেসিপি খাতায় যায়, যাতে গ্রাহক "তরকারিটা বদলে
গেছে" বললে জানেন কোন বদলে তা হলো। Cash register (খরচ হিসাব) প্রতিটি order লিখে রাখে। স্বাস্থ্য পরিদর্শক (evaluation gate) প্রতিবার খোলার আগে
রান্নাঘর যাচাই করেন। চাবি থাকে সিন্দুকে (secret manager), fridge-এ সাঁটা কাগজে নয়। আর gas সরবরাহ বন্ধ হলে আপনি backup cylinder-এ
(fallback provider) যান - তবে আগে খাবার চেখে দেখেন, কারণ রান্নাটা অন্যরকম হয়।

## কোড উদাহরণ

Pipeline-টির একটি চালানোর মতো, provider-হীন খসড়া। Provider নকল করা, তাই কোড সবখানে চলে; দামগুলো **কাল্পনিক**।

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

Packaging আর evaluation gate Python নয়, configuration - তাই `norun` হিসেবে দেখানো:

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

## ধাপে ধাপে বিশ্লেষণ

1. `load_config` একটি ডিকশনারি নেয় যাতে টেস্ট করা যায়; production-এ `os.environ` দেবেন। Key না থাকলে প্রথম ব্যবহারকারীর রিকোয়েস্টে ব্যর্থ না
   হয়ে অ্যাপ চালুর সময়ই থেমে যায়।
2. Key প্রিন্ট হয় mask করে (`****real`) - পূর্ণ secret কখনো log করবেন না, debug mode-এও না।
3. `PROMPTS` version করা template রাখে; environment-এ `PROMPT_VERSION` বদলালে কোড না বদলেই সামনে বা পেছনে যাওয়া যায়।
4. `handle` টাকা খরচের আগেই input-এর আকার যাচাই করে, তারপর prompt বানিয়ে `max_tokens`-সহ provider-কে call করে, যাতে কোনো উত্তর budget নিয়ে
   পালাতে না পারে।
5. খরচ হিসাব হয় provider-এর ফেরত দেওয়া token সংখ্যা আর দাম-তালিকা গুণ করে। তালিকাটি configuration-এ রাখলে দাম বদল মানে config বদল, কোড বদল
   নয়।
6. Log লাইনটি structured JSON (কুয়েরি করা সহজ) এবং তাতে আছে redact করা মেসেজ: কিছু লেখার আগেই email ও phone নম্বর `[EMAIL]` ও `[PHONE]`
   হয়ে যায়।

## আরেকটি উদাহরণ

Retry করে তারপর fallback করলেও প্রত্যেক ব্যবহারকারীকে আগে মরা provider-এর জন্য অপেক্ষা করতে হয়। একটি **circuit breaker** সাম্প্রতিক ব্যর্থতা
মনে রাখে এবং কিছুক্ষণের জন্য সেই provider-কে এড়িয়ে যায়। সময় এখানে সাধারণ সংখ্যা দিয়ে simulate করা।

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

এখানে নতুন যা আছে:

* পরপর `threshold` বার ব্যর্থ হলে breaker **open** হয়: `open_until` পর্যন্ত `allow` `False` ফেরত দেয়।
* `t=10` ও `t=20`-এ প্রধানটি চেষ্টা করে ব্যর্থ হয়; `t=30` ও `t=45`-এ আউটপুট বলে `skip primary, use fallback`, তাই সময় নষ্ট হয় না।
* `t=50`-এ cooldown শেষ, একটি সত্যিকারের call চেষ্টা হয়, সফল হয় এবং ব্যর্থতার গণনা `0`-তে ফেরে।
* বর্তমান সময় `now` হিসেবে পাঠানো হয়, তাই ঘুমিয়ে অপেক্ষা না করেই আচরণ টেস্ট করা যায়।

## সাধারণ ভুলগুলো

* **Git history-তে key।** পরে ফাইল মুছলে লাভ নেই; key history-তে থেকে যায়। সাথে সাথে rotate করুন।
* **ব্রাউজার থেকে provider call করা।** Key প্রকাশ্য হয়ে যায়। সবসময় নিজের সার্ভার হয়ে যান।
* **`max_tokens` আর budget না রাখা।** লুপে আটকানো একটি agent এক ঘণ্টায় এক মাসের বাজেট শেষ করতে পারে।
* **Version ছাড়া production-এ prompt বদলানো।** আচরণের পরিবর্তন ব্যাখ্যা করা বা ফিরিয়ে আনা যায় না।
* **আগে log, পরে redact।** Log প্রক্রিয়া ছেড়ে বেরোনোর আগেই redaction হতে হবে।
* **Redaction regex শুধু এক ধরনের format-এ টেস্ট করা।** বড় হাতের email, `+88` prefix আর space দেওয়া phone নম্বর ফসকে যায়; বাস্তবসম্মত নানা রূপ
  দিয়ে টেস্ট করুন।
* **Retry-অযোগ্য error retry করা।** `400` পাঁচবার retry করলে পাঁচ গুণ খরচ হয়, তবু ব্যর্থ।
* **টেস্ট না করা fallback।** Backup provider তখনই কাজের, যখন তার উত্তরও আপনার evaluation set পাস করে।

## নিজে চেষ্টা করুন

Breaker নিয়ে তিনটি ছোট অনুশীলন।

1. **আগে trip করুক।** `Breaker(threshold=1)` ব্যবহার করুন।
   *প্রত্যাশিত:* `t=45`-এ চেষ্টা হয়ে ব্যর্থ, আর `t=50` ও `t=60` দুটোই বাদ পড়ে।
2. **ছোট cooldown।** `Breaker(cooldown_s=5)` ব্যবহার করুন।
   *প্রত্যাশিত:* একটিও `skip` লাইন নেই।
3. **মাপুন।** মূল run-এ বাদ পড়া call-গুলো গুনে শেষে সংখ্যাটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `2`।

Threshold আর cooldown ঠিক করুন আসল outage-এর ডেটা থেকে, আর breaker যতবার open হয় log করুন।

## ছোট অ্যাসাইনমেন্ট

আপনার বানানো একটি ছোট AI অ্যাপ (যেমন RAG বা chat প্রজেক্ট) নিয়ে এক পৃষ্ঠার deployment plan লিখুন: কোন environment variable লাগে আর secret
কোথায় থাকে; prompt ফাইলগুলো ও version-এর নামকরণ; structured log লাইনের field-গুলো ও কী redact হয়; ব্যবহারকারীপ্রতি দৈনিক token budget;
fallback-এর ক্রম ও কোন error-এ তা চালু হয়; এবং merge আটকাবে যে evaluation command ও threshold। তারপর structured log লাইন আর চালুর সময়ের
configuration যাচাইটি implement করুন।

## সারসংক্ষেপ

* Secret আসে environment বা secret manager থেকে, কখনো commit বা ব্রাউজারে পাঠানো হয় না, আর চালুর সময় যাচাই হয়।
* Prompt কোডের মতো version হয়; প্রতিটি log হওয়া রিকোয়েস্টে তার prompt version থাকে।
* Budget, `max_tokens` আর প্রতি রিকোয়েস্টের খরচ হিসাব বিলকে অনুমানযোগ্য রাখে।
* ব্যক্তিগত ডেটা আগে redact করে latency, token, খরচ ও ফলাফল log করুন, আর evaluation score দিয়ে release আটকান।
* শুধু সাময়িক error retry করুন, টেস্ট করা দ্বিতীয় provider-এ fallback করুন, আর আসল traffic দেখে hosting (container, GPU server, managed
  endpoint) বেছে নিন।
