---
title: "Reliability, খরচ ও গতি"
objectives:
  - যে error-এ retry করা সার্থক সেগুলোকে যেগুলো কখনো সফল হবে না সেগুলো থেকে আলাদা করা।
  - exponential backoff, jitter ও limit সহ retry করা, এবং retry-after header মেনে চলা।
  - action-কে idempotent করা, যাতে retry-তে side effect দ্বিতীয়বার না ঘটে।
  - প্রতি ধাপে agent-এর খরচ কেন দ্রুত বাড়ে তা ব্যাখ্যা করা, এবং caching, ছোট context ও ছোট মডেল দিয়ে কমানো।
  - খরচের limit-এ পৌঁছালে রান পরিষ্কারভাবে থামানো।
quiz:
  - question: একটি রিকোয়েস্ট status 400, invalid request দিয়ে ব্যর্থ হলো। agent-এর কী করা উচিত?
    options:
      - "exponential backoff দিয়ে retry করা"
      - "সাথে সাথে পাঁচবার পর্যন্ত retry করা, কারণ বেশিরভাগ error কিছুক্ষণ পরে চলে যায়"
      - "retry বন্ধ করে রিকোয়েস্টটি ঠিক করা, কারণ একই রিকোয়েস্ট আবার ব্যর্থ হবে"
      - "retry-after সময় পর্যন্ত অপেক্ষা করা"
    explanation: 400 মানে রিকোয়েস্টটিই ভুল। অপেক্ষা করলে তা বদলায় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিবার অপেক্ষা দ্বিগুণ হয়, সর্বোচ্চ 8-এ পৌঁছানো পর্যন্ত, তারপর সেখানেই থাকে।
  - question: idempotency key কী করে?
    options:
      - "server-কে পুনরাবৃত্ত রিকোয়েস্ট চিনতে দেয়, যাতে দ্বিতীয়বার কাজ না করে প্রথম result ফেরত দেয়"
      - "রিকোয়েস্টটি encrypt করে"
      - "মডেলকে প্রতিবার একই উত্তর দিতে বাধ্য করে, তাই পুনরাবৃত্ত রিকোয়েস্টে দ্বিতীয়বার কোনো খরচ নেই"
      - "rate limit বাড়িয়ে দেয়"
    explanation: key-টি অভিপ্রেত action-এর নাম। একই key সহ দ্বিতীয় রিকোয়েস্ট দ্বিতীয় payment তৈরি করে না।
  - question: একটি agent তার system prompt-এর শুরুতে বর্তমান সময় বসায়। এতে prompt caching-এর ক্ষতি হয় কেন?
    options:
      - "সময় লেখা লম্বা এবং অনেক token খায়"
      - "মডেল সময় বোঝে না, তাই সংখ্যাগুলোর মানে বের করতে পুরো prompt আবার পড়ে"
      - "cache মেলায় হুবহু একই শুরুর অংশ, তাই শুরুতে পরিবর্তন হলে তার পরের সবকিছু miss হয়"
    explanation: prompt cache কাজ করে prefix-এর উপর। স্থির content আগে রাখুন আর পরিবর্তনশীল content শেষে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম attempt-এ সবসময় 100 খরচ। দ্বিতীয়টি অর্ধেক সময়ে ঘটে এবং 50 যোগ করে। এক-চতুর্থাংশ task তবুও ব্যর্থ হয়।
  - question: SDK retry করার পর একটি মডেল কল সফল হয়, আবার আপনার নিজের লুপও 3 বার retry করে। এই ব্যবস্থার বিপদ কী?
    options:
      - "দুই স্তরের retry গুণ হয়ে যায়, তাই একটি ভাঙা service আপনার পরিকল্পনার চেয়ে অনেক বেশি রিকোয়েস্ট পেতে পারে"
      - "SDK আর আপনার লুপ একে অন্যকে বাতিল করে, তাই কিছুই retry হয় না"
      - "retry করা রিকোয়েস্ট সবসময় ফ্রি, তাই কোনো বিপদ নেই"
    explanation: বাইরের প্রতিটি attempt-এর ভেতরে সব অভ্যন্তরীণ attempt থাকে। retry policy এক জায়গায় রাখুন।
exercise:
  prompt: >
    একটি খরচের limit যোগ করুন। প্রতিটি ধাপের আগে যাচাই করুন ধাপটি budget-এ আঁটে কি না। না আঁটলে
    `stopped: budget 1000 would be exceeded at step 4` (আসল ধাপ নম্বর সহ) প্রিন্ট করে থামুন।
  hint: খরচ যোগ করার আগে, লুপের শুরুতেই used + cost > BUDGET যাচাই করুন।
---

## কেন এটা গুরুত্বপূর্ণ

ধরুন আপনার agent-এর একটি ধাপ 99% সময় কাজ করে। তাহলে 20 ধাপের একটি রান কোনো সমস্যা ছাড়া শেষ হয় মাত্র প্রায় 82% সময়, কারণ
0.99-কে নিজের সাথে 20 বার গুণ করলে প্রায় 0.82 হয়। লম্বা রান ছোট সমস্যাকে প্রতিদিনের সমস্যা বানিয়ে ফেলে।

খরচেও একই রকম চমক আছে। মডেল কিছুই মনে রাখে না, তাই প্রতিটি ধাপ পুরো conversation আবার পাঠায়। ধাপ 20 টাকা দেয় ধাপ 1 থেকে 19-এর
টেক্সটের জন্য। limit না থাকলে একটি বিভ্রান্ত রান একশোটি ভালো রানের চেয়ে বেশি খরচ করতে পারে।

## সহজ ব্যাখ্যা

**Reliability**-র দুটি অর্ধেক। প্রথমত, ব্যর্থতা সাময়িক হলে আবার চেষ্টা করুন। দ্বিতীয়ত, আবার চেষ্টা করা যেন নিরাপদ হয় তা নিশ্চিত
করুন।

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

* **Exponential backoff** মানে প্রতিটি অপেক্ষা আগেরটির চেয়ে লম্বা: 0.5 সেকেন্ড, 1, 2, 4।
* **Jitter** একটি random অংশ যোগ করে, যাতে হাজার client একই সেকেন্ডে ফিরে না আসে।
* **Idempotent** মানে দুবার করলেও ফল একবার করার মতো। status-কে "cancelled" করা idempotent। "50 টাকার refund যোগ করো" তা নয়,
  যতক্ষণ না আপনি একটি key দেন।

**খরচ ও গতি** মূলত চারটি জিনিসের উপর নির্ভর করে: কত ধাপ, প্রতি ধাপে কত context, কত আউটপুট এবং কোন মডেল।

```text
 input tokens sent per step (system + tools = 3000, each step adds 1000)

 step 1  ###                 3000
 step 2  ####                4000
 step 3  #####               5000
 step 4  ######              6000      total for 4 steps: 18000, not 6000
```

## বাস্তব জীবনের উপমা

আপনি ফোনে কেক অর্ডার করছেন আর লাইন কেটে গেল। বেকারি কি শুনেছে? আবার ফোন করে "একটি chocolate cake দিন" বললে দুটি পেতে পারেন।
যদি বলেন "এটা *Rima, শুক্রবার* অর্ডার, পেয়েছেন?", baker তালিকা দেখে নেন। অর্ডারের ওই নামটিই idempotency key। আর লাইন busy থাকলে
আপনি মিনিটে একশোবার redial চাপেন না। একটু অপেক্ষা করেন, তারপর আরেকটু বেশি।

## কোড উদাহরণ

একটি retry ফাংশন এবং idempotency key সহ একটি payment service। network ও clock scripted, তাই কিছুই অপেক্ষা করে না।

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

## ধাপে ধাপে বিশ্লেষণ

1. `is_temporary` সবচেয়ে গুরুত্বপূর্ণ সিদ্ধান্ত। status 429 (too many requests) ও 5xx error পরে সফল হতে পারে। 400 হবে না, তাই
   সাথে সাথে raise হয়।
2. server `retry_after` পাঠালে অপেক্ষার সময় সেখান থেকে আসে। নিজের limit সে আপনার formula-র চেয়ে ভালো জানে।
3. নাহলে প্রতি attempt-এ limit দ্বিগুণ হয়, `cap` পর্যন্ত, আর তার অর্ধেক থেকে পুরোটার মধ্যে একটি random মান ব্যবহার হয়।
4. key ছাড়া ব্যাংক টাকা দেয়, উত্তরটি হারায়, আর retry আবার টাকা দেয়: 50-এর বদলে 100। **retry কোড সঠিক ছিল, তবুও ফল ভুল।**
5. key থাকলে ব্যাংক দ্বিতীয় রিকোয়েস্টটি চিনে প্রথম receipt ফেরত দেয়। key বানানো হয় রান ও ধাপ থেকে, তাই একই ধাপের retry-র key
   একই, আর নতুন ধাপের key নতুন।

### আসল SDK আপনার হয়ে কী করে

Anthropic Python SDK সাময়িক ব্যর্থতায় নিজেই retry করে, default-এ দুবার, এবং `retry-after` মানে। এর চারপাশে অনেক attempt-এর
দ্বিতীয় retry লুপ বসাবেন না, কারণ attempt-গুলো গুণ হয়ে যায়। API cache ব্যবহারের হিসাবও দেয়। অন্য provider-রা ভিন্ন নামে একই রকম
setting দেয়।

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

এই API-তে `input_tokens` শুধু শেষ cache point-এর পরের অংশ গোনে, তাই আসল আকার পেতে তিনটি field যোগ করুন। caching-এর একটি
সর্বনিম্ন দৈর্ঘ্যও আছে, যা মডেলভেদে আলাদা। আপনার provider-এর page দেখে নিন।

### কোথায় সাশ্রয় করবেন

1. **কম ধাপ।** পুরো order ফেরত দেয় এমন একটি tool চারটি ছোট tool-এর চেয়ে ভালো।
2. **ছোট result।** tool-এর আউটপুট ছাঁটুন, আর পুরনো turn সংক্ষিপ্ত করুন।
3. **স্থির শুরু।** instruction ও tool হুবহু একই রাখুন, পরিবর্তনশীল data শেষে রাখুন, যাতে caching কাজ করে।
4. **সহজ ধাপে ছোট মডেল**, যেমন routing। মান তখনও ভালো আছে কি না তা আপনার evaluation set ঠিক করুক।
5. গতির জন্য **parallel tool call**। এতে tool-এর খরচ কমে না, তবে অপেক্ষা এবং প্রায়ই ধাপ বাঁচে।

প্রতি কল নয়, **প্রতি সফল task-এর খরচ** হিসাব রাখুন। যে সস্তা মডেলের তিনবার চেষ্টা লাগে সেটাই হয়তো দামি।

## আরেকটি উদাহরণ

একটি টিম সস্তা মডেলে যেতে চায়। প্রতি attempt-এর দাম কম, কিন্তু মডেলটি কম বার সফল হয়। এই প্রোগ্রাম বানানো দাম দিয়ে **প্রতি সফল
task-এর খরচ** তুলনা করে।

```python
# invented prices in paisa per attempt, and the share of attempts that succeed
MODELS = {
    "small": {"price": 40, "success": 0.50},
    "medium": {"price": 90, "success": 0.90},
    "large": {"price": 400, "success": 0.96},
}
HUMAN_COST = 3000            # a person finishes a task that failed every attempt

def expected(price, success, max_attempts):
    cost, still_failing = 0.0, 1.0
    for _ in range(max_attempts):
        cost += still_failing * price        # we pay only if we reach this attempt
        still_failing *= 1 - success
    return cost, still_failing

for name, m in MODELS.items():
    model_cost, failed = expected(m["price"], m["success"], max_attempts=3)
    total = model_cost + failed * HUMAN_COST
    per_success = model_cost / (1 - failed)
    print(f"{name:6} model {model_cost:6.1f}  failed {failed:6.1%}  "
          f"per success {per_success:6.1f}  with people {total:6.1f}")
```

এখানে নতুন যা আছে:

* পরের attempt-এর দাম তখনই দিতে হয় যখন আগের সবগুলো ব্যর্থ, তাই দামটি সেই সম্ভাবনা দিয়ে গুণ করা হয়।
* **per success** শুধু মডেলের টাকা গোনে। শেষ কলামটি মানুষের ঘাড়ে পড়া কাজও গোনে।
* প্রতি সাফল্যে ছোট মডেল সবচেয়ে সস্তা দেখায়, কিন্তু সে 12.5% task-এ ব্যর্থ। মানুষ সহ হিসাবে medium মডেল জেতে। এতে ধরে নেওয়া
  হয়েছে attempt-গুলো স্বাধীন এবং আপনি ব্যর্থতা ধরতে পারেন।
* আউটপুট হলো:

```text
small  model   70.0  failed  12.5%  per success   80.0  with people  445.0
medium model   99.9  failed   0.1%  per success  100.0  with people  102.9
large  model  416.6  failed   0.0%  per success  416.7  with people  416.8
```

## সাধারণ ভুলগুলো

* **সবকিছু retry করা।** ভুল API key পঞ্চম চেষ্টায় সঠিক হয়ে যায় না।
* **প্রতি স্তরে retry।** SDK-তে তিন, tool-এ তিন আর লুপে তিন attempt মিলে 27টি রিকোয়েস্ট হতে পারে।
* **প্রতি attempt-এ নতুন key।** প্রথম চেষ্টার আগে একবার key বানান এবং জমা রাখুন।
* **কোনো timeout না থাকা।** একটি ঝুলে থাকা tool রানটিকে চিরকাল আটকে রাখে।
* **শুধু শেষে budget যাচাই।** প্রতি ধাপের আগে যাচাই করুন, আর ব্যবহারকারীকে শেষ একটি বার্তা দেওয়ার মতো বাকি রাখুন।

## নিজে চেষ্টা করুন

উপরের দুটি প্রোগ্রাম ব্যবহার করুন।

1. খরচের প্রোগ্রামে `HUMAN_COST = 0` দিন। *Expected:* `with people` কলাম `model` কলামের সমান, আর `small` সবচেয়ে সস্তা।
2. retry প্রোগ্রামে `attempts=3` সহ `with_retry` কল করুন এমন ফাংশনে যা সবসময় `ApiError(500)` দেয়। *Expected:* দুটি `waiting`
   লাইন, তারপর error-টি raise হয়।
3. খরচের প্রোগ্রামে `HUMAN_COST` আবার `3000` করুন, আর `max_attempts` বদলে `1` করুন। *Expected:* `small` দেখায় `failed  50.0%` এবং `with people 1540.0`।

সস্তা বিকল্পটি বেছে নেওয়ার আগে একটি ব্যর্থতার দাম লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

একটি fallback যোগ করুন: মূল মডেলের সব attempt সাময়িক error দিয়ে ব্যর্থ হলে দ্বিতীয় একটি scripted মডেল একবার চেষ্টা করুন, এবং
কোনটি উত্তর দিল তা রেকর্ড করুন। তারপর ডায়াগ্রামের সংখ্যা দিয়ে 10 ধাপের input token হিসাব করুন। tool result প্রতি ধাপে 400
token-এ ছেঁটে আবার হিসাব করুন। শতকরা কত সাশ্রয় হলো?

## সারসংক্ষেপ

* শুধু সাময়িক error-এ retry করুন, backoff, jitter, সর্বোচ্চ সীমা ও `retry-after` মেনে।
* হারানো উত্তর দেখতে ব্যর্থতার মতো, তাই প্রতিটি action-কে এমন idempotency key দিন যা retry-তেও টিকে থাকে।
* প্রতিটি ধাপ history আবার পাঠায়, তাই ধাপের সংখ্যার চেয়ে খরচ দ্রুত বাড়ে।
* কম ধাপ, ছোট result, cached prefix ও ছোট মডেল দিয়ে সাশ্রয় করুন, আর evaluation দিয়ে মান প্রমাণ করুন।
* প্রতি ধাপের আগে budget যাচাই করুন এবং পরিষ্কার কারণ দিয়ে থামুন।
