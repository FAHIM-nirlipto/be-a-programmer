---
title: "Workflow প্যাটার্ন: Chain, Route, Parallel, Evaluate"
objectives:
  - workflow আর agent-এর পার্থক্য ব্যাখ্যা করা, এবং কোনটিতে পরের ধাপ কে বেছে নেয় তা বলা।
  - এমন একটি prompt chain বানানো যাতে একটি gate খারাপ আউটপুট শুরুতেই আটকে দেয়।
  - একটি রিকোয়েস্টকে বিশেষায়িত পথে পাঠানো, অচেনা label-এর জন্য একটি নিরাপদ default সহ।
  - স্বাধীন মডেল কলগুলো parallel-এ চালানো এবং নির্দিষ্ট ক্রমে result একত্র করা।
  - এমন একটি evaluator লুপ লেখা যা সবসময় শেষ হয় এবং সবচেয়ে ভালো attempt টি রিটার্ন করে।
quiz:
  - question: একটি workflow-তে পরের কোন ধাপ চলবে তা কে ঠিক করে?
    options:
      - "মডেল, প্রতিটি tool call-এর result পড়ার পর"
      - "ব্যবহারকারী, প্রতিটি ধাপ confirm করে"
      - "আপনার কোড, আপনি আগে থেকে লিখে রাখা পথ ধরে"
      - "API provider"
    explanation: workflow আগে থেকে ঠিক করা কোড path ধরে চলে। মডেল একটি ধাপের ভেতরের কাজটি করে, কিন্তু পথ নিজের ইচ্ছামতো বেছে নেয় না।
  - question: একটি router মডেলের কাছে label চায়, আর মডেল "billing" না বলে "Billing question!" বলে। কোডের কী করা উচিত?
    options:
      - "উত্তরটি সরাসরি dictionary key হিসেবে ব্যবহার করা"
      - "normalise করে পরিচিত label-গুলোর সাথে মিলিয়ে দেখা, না মিললে default route ব্যবহার করা"
      - "সবগুলো route চালিয়ে উত্তরগুলো জোড়া দেওয়া, আর গ্রাহককে তার কাছে যেটা ঠিক মনে হয় সেটা বেছে নিতে দেওয়া"
    explanation: মডেল থেকে আসা label হলো untrusted input। একটি নির্দিষ্ট লিস্টের সাথে মিলিয়ে দেখুন এবং একটি default পথ রাখুন, প্রায়ই সেটা একজন মানুষ বা একটি সাধারণ handler।
  - question: এটি কী প্রিন্ট করে?
    explanation: কোনো score 9-এ পৌঁছায় না, তাই লুপ শেষ index (2) পর্যন্ত চলে। সবচেয়ে ভালো attempt হলো দ্বিতীয়টি, index 1-এ।
  - question: তিনটি যাচাই 2, 5 ও 3 সেকেন্ড সময় নেয় এবং একটি অন্যটির উপর নির্ভর করে না। parallel-এ চালালে মোটামুটি কত সময় লাগবে?
    options: ["10 সেকেন্ড", "5 সেকেন্ড", "3.3 সেকেন্ড", "2 সেকেন্ড"]
    explanation: parallel কাজে সবচেয়ে ধীর অংশটির সমান সময় লাগে। খরচ বদলায় না, কারণ তিনটি কলের দামই দিতে হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: কোনো label 2টি ভোট পায়নি, তাই লুপ break ছাড়া শেষ হয় এবং else অংশটি চলে।
  - question: একটি chain-এ প্রথমে outline ধাপ, তারপর লেখার ধাপ। এদের মাঝে কোডের একটি যাচাই কেন রাখবেন?
    options:
      - "এতে লেখার মডেলটি দ্রুত হয়"
      - "এতে দুটি ধাপ একসাথে চলতে পারে, কারণ যাচাইটি এদের যুক্ত করে"
      - "খারাপ outline থেকে লেখার খরচ করার আগেই chain থেমে যায়"
      - "এটি workflow-কে agent বানিয়ে দেয়"
    explanation: gate হলো সস্তা কোড যা খারাপ আউটপুট শুরুতেই ধরে ফেলে, যাতে পরের ধাপগুলো তার উপর কিছু না গড়ে।
exercise:
  prompt: >
    নিচের chain টি outline খারাপ হলেও সেটা থেকে summary লিখে ফেলে। একটি gate যোগ করুন: outline-এ 3টির কম point থাকলে
    `gate failed: 2 points` প্রিন্ট করুন (আসল সংখ্যা সহ) এবং `write_summary` কল করবেন না।
  hint: কলের আগে len(points)-কে 3-এর সাথে তুলনা করুন, আর কলটি else অংশে রাখুন।
---

## কেন এটা গুরুত্বপূর্ণ

আপনি এখন একটি agent loop বানাতে পারেন। পরের দক্ষতা হলো জানা **কখন** সেটি ব্যবহার করবেন **না**। agent নিজের পথ নিজে বেছে
নেয়, তাই একই কাজের দুটি রান ভিন্ন ভিন্ন ধাপ নিতে পারে, ভিন্ন খরচ করতে পারে এবং ভিন্ন জায়গায় ব্যর্থ হতে পারে। অনেক business
কাজে এই স্বাধীনতার দরকার নেই। ধাপগুলো জানা: ticket পড়ো, শ্রেণিবিন্যাস করো, উত্তরের খসড়া লেখো, উত্তরটি যাচাই করো।

এ ধরনের কাজে একটি **workflow** টেস্ট করা সহজ, বোঝানো সহজ এবং সাধারণত সস্তা। AI Engineer track-এর agent লেসনে এই পছন্দের
ব্যাপারটি পরিচয় করানো হয়েছে। এখানে আপনি চারটি প্যাটার্ন শিখবেন যেগুলো বেশিরভাগ বাস্তব workflow সামলায়, আর কীভাবে সেগুলো
একসাথে জুড়তে হয় তাও শিখবেন।

## সহজ ব্যাখ্যা

workflow-তে পথের মালিক আপনার কোড, আর মডেল প্রতিটি ধাপের ভেতরের ভাষার কাজটি করে। agent-এ পথের মালিক মডেল।

```text
 CHAIN       input -> [step 1] -> gate -> [step 2] -> output
                                   |
                                   +--> stop, with a reason

 ROUTE       input -> [classify] --+--> billing path
                                   +--> technical path
                                   +--> default path

 PARALLEL    input --+--> [check A] --+
                     +--> [check B] --+--> combine -> output
                     +--> [check C] --+

 EVALUATE    input -> [draft] -> [score] -- good enough --> output
                         ^          |
                         +-feedback-+      (at most N rounds)
```

* **Prompt chaining** একটি কাজকে কয়েকটি ধাপে ভাগ করে। প্রতিটি ধাপ আগের ধাপের আউটপুট পায়। **gate** হলো দুই ধাপের মাঝের
  সাধারণ কোড, যা result যাচাই করে এবং খারাপ হলে chain থামিয়ে দেয়।
* **Routing** ইনপুটের ধরন ঠিক করে, তারপর সেই ধরনের জন্য বানানো পথে পাঠায়। প্রতিটি পথের নিজস্ব prompt, tool ও মডেল থাকতে
  পারে।
* **Parallelisation** একাধিক কল একসাথে চালায়। *sectioning*-এ প্রতিটি কল কাজের আলাদা অংশ করে। *voting*-এ কয়েকটি কল একই
  কাজ করে আর আপনি উত্তরগুলো তুলনা করেন।
* **Evaluator loop**-এ একটি কল লেখে, আরেকটি কল বিচার করে। সেই feedback পরের attempt-এ যায়।

পঞ্চম একটি প্যাটার্ন, *orchestrator and workers*, কাজটি কীভাবে ভাগ হবে তা মডেলকে ঠিক করতে দেয়। এটি multi-agent system-এর
দিকে যাওয়ার সেতু, যা পরের মডিউল।

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁর রান্নাঘরের কথা ভাবুন। প্রতিটি পদ ক্রমানুসারে এক station থেকে আরেকটিতে যায়: এটি একটি chain, আর যে রাঁধুনি
ঠান্ডা প্লেট ফেরত পাঠান তিনি হলেন gate। যে host আপনাকে family area বা bar-এ পাঠান তিনি router। তিনজন রাঁধুনি একই সময়ে ভাত,
মাছ আর সালাদ বানালে তাঁরা parallel-এ কাজ করছেন। প্রধান শেফ যিনি sauce চেখে বলেন "আরেকটু লবণ" তিনি evaluator, এবং তিনি একই
sauce চল্লিশবার চাখেন না, কারণ অতিথিরা অপেক্ষা করছেন।

## কোড উদাহরণ

একটি support-ticket workflow, যাতে চারটি প্যাটার্নই ব্যবহার হয়েছে। `model_...` নামের ফাংশনগুলো scripted; আসল সিস্টেমে
প্রতিটি একটি মডেল কল।

```python
from concurrent.futures import ThreadPoolExecutor

# --- scripted model calls -------------------------------------------------
def model_classify(ticket):
    if "refund" in ticket or "charged" in ticket:
        return " Billing "
    return "something else"

def model_draft(ticket, feedback):
    if feedback is None:
        return "We will look at it."
    return "Sorry about the double charge. We will check it and reply in 1 working day."

def model_check_tone(text):
    return "ok" if "sorry" in text.lower() else "add an apology"

def model_check_deadline(text):
    return "ok" if "day" in text else "say when we will reply"

# --- the workflow: plain code owns the path -------------------------------
ROUTES = {"billing": "billing queue", "technical": "technical queue"}

def route(ticket):
    label = model_classify(ticket).strip().lower()
    return ROUTES.get(label, "general queue")

def evaluate(text):
    checks = [model_check_tone, model_check_deadline]
    with ThreadPoolExecutor(max_workers=2) as pool:
        replies = list(pool.map(lambda check: check(text), checks))   # keeps input order
    return [r for r in replies if r != "ok"]

def write_reply(ticket, max_rounds=3):
    best, best_problems, feedback = None, None, None
    for round_no in range(1, max_rounds + 1):
        draft = model_draft(ticket, feedback)
        problems = evaluate(draft)
        print(f"  round {round_no}: {len(problems)} problem(s) {problems}")
        if best is None or len(problems) < len(best_problems):
            best, best_problems = draft, problems
        if not problems:
            return best, "accepted"
        feedback = problems
    return best, "round limit"

def handle(ticket):
    if len(ticket.strip()) < 10:                                      # gate
        return "stopped: ticket is too short to understand"
    queue = route(ticket)
    reply, reason = write_reply(ticket)
    return f"{queue} | {reason} | {reply}"

for ticket in ["help", "I was charged twice for one order"]:
    print("ticket:", ticket)
    print(" ", handle(ticket))
```

## ধাপে ধাপে বিশ্লেষণ

1. `handle`-ই পুরো পথ। উপর থেকে নিচে পড়লেই আপনি জানতে পারবেন কী কী ধাপ ঘটতে পারে।
2. প্রথম `if` টি একটি **gate**। "help" লেখা ticket টি সেখানেই থেমে যায়, কোনো মডেল কলের খরচ হওয়ার আগে।
3. `route` label টিকে `strip().lower()` দিয়ে পরিষ্কার করে `ROUTES`-এ খোঁজে। অচেনা label যায় `general queue`-তে। মডেল শুধু
   আপনার লেখা পথগুলোর মধ্য থেকেই বেছে নিতে পারে।
4. `evaluate` দুটি স্বাধীন যাচাই parallel-এ চালায়। `pool.map` result রিটার্ন করে ইনপুটের ক্রমে, কোনটি আগে শেষ হলো সেই ক্রমে
   নয়, তাই feedback প্রতিবার একই থাকে।
5. `write_reply` হলো **evaluator loop**। প্রথম খসড়ায় দুটি সমস্যা, আর সেগুলোই feedback হয়ে যায়। দ্বিতীয় খসড়ায় কোনো সমস্যা
   নেই, তাই লুপ `accepted` রিটার্ন করে।
6. লুপটির একটি round limit আছে এবং এটি সবচেয়ে ভালো attempt মনে রাখে। কোনো খসড়াই নিখুঁত না হলেও আপনি সবচেয়ে ভালোটি একটি সৎ
   কারণ সহ রিটার্ন করেন।

### প্যাটার্ন বেছে নেওয়া

| যদি এটি সত্য হয় | এটি দিয়ে শুরু করুন |
|---|---|
| একটি ভালো prompt-ই ভালো ফল দেয় | একটি মডেল কল |
| ধাপগুলো সবসময় একই | chain, gate সহ |
| ইনপুটগুলো পরিষ্কার কয়েকটি দলে পড়ে, যেগুলো আলাদাভাবে সামলাতে হয় | route |
| অংশগুলো একে অন্যের উপর নির্ভর করে না, বা আপনি কয়েকটি মতামত চান | parallel |
| "ভালো" মানে কী তা পরিষ্কার বলা যায়, এবং feedback কাজে দেয় | evaluator loop |
| শুরুর আগে ধাপগুলো লিস্ট করা যায় না | agent |

টেবিলটি উপর থেকে পড়ুন এবং প্রথম যে লাইনটি মেলে সেখানেই থামুন। কাঠামো বেশি মানে কল বেশি, দেরি বেশি এবং ব্যর্থ হওয়ার জায়গা
বেশি, তাই প্রতিটি বাড়তি ধাপকে measurement-এ নিজের প্রয়োজন প্রমাণ করতে হবে।

## আরেকটি উদাহরণ

একটি দোকান spam review লুকাতে চায়। একটিমাত্র মডেলের উত্তর সহজেই ভুল হতে পারে, তাই তিনটি কল একই review বিচার করে আর কোড ভোট
গোনে। এটি parallelisation-এর *voting* রূপ, এবং কলগুলোর একটি ব্যর্থ হতে পারে।

```python
from concurrent.futures import ThreadPoolExecutor

# Scripted voters. A real system sends the same question to a model three times.
def voter_a(review):
    return "spam" if "http" in review else "ok"

def voter_b(review):
    return "spam" if "free" in review.lower() else "ok"

def voter_c(review):
    if len(review) > 45:
        raise TimeoutError("no reply")
    return "spam" if "!!!" in review else "ok"

def safe_vote(voter, review):
    try:
        return voter(review)
    except TimeoutError:
        return None                               # a missing vote, not an "ok"

def moderate(review, needed=2):
    voters = [voter_a, voter_b, voter_c]
    with ThreadPoolExecutor(max_workers=3) as pool:
        votes = list(pool.map(lambda v: safe_vote(v, review), voters))
    for label in ("spam", "ok"):
        if votes.count(label) >= needed:
            return label, votes
    return "ask a person", votes

for review in ["Good rice cooker, works well.",
               "FREE phone!!! click http://win.example",
               "Free delivery was nice, the box arrived on time."]:
    print(moderate(review))
```

এখানে নতুন যা আছে:

* তিনটি কলই **একই** কাজ করে। প্রথম উদাহরণে প্রতিটি parallel যাচাই আলাদা কাজ করত।
* ব্যর্থ কল `None` হয়ে যায়। একে `ok` হিসেবে গোনা হয় না, তাই timeout কখনো কোনো review অনুমোদন করতে পারে না।
* কোড একটি নির্দিষ্ট নিয়মে সিদ্ধান্ত নেয়: অন্তত 2টি সমান ভোট। কোনো label তা না পেলে একজন মানুষ সিদ্ধান্ত নেন।
* আউটপুট হলো `('ok', ['ok', 'ok', 'ok'])`, তারপর `('spam', ['spam', 'spam', 'spam'])`, তারপর
  `('ask a person', ['ok', 'spam', None])`।

## সাধারণ ভুলগুলো

* **autonomous agent দিয়ে শুরু করা।** ধাপগুলো কাগজে আঁকতে পারলে আগে সেগুলো কোডে লিখুন।
* **router-এর label বিশ্বাস করা।** প্রথম অপ্রত্যাশিত উত্তরেই `ROUTES[label]` `KeyError` দেবে। default ব্যবহার করুন।
* **নিয়ম ছাড়া evaluator।** "এটা কি ভালো?" প্রশ্নে এলোমেলো score আসে। নির্দিষ্ট বিষয় ধরে জিজ্ঞেস করুন, আর কোড যা যাচাই করতে
  পারে, যেমন দৈর্ঘ্য বা বাদ পড়া order নম্বর, তার জন্য সাধারণ কোড ব্যবহার করুন।
* **সবচেয়ে ভালোটির বদলে শেষ খসড়া রিটার্ন করা।** পরের attempt খারাপও হতে পারে। এ পর্যন্ত সবচেয়ে ভালোটি রেখে দিন।
* **নির্ভরশীল ধাপ parallel-এ চালানো।** ধাপ B-এর যদি ধাপ A-এর result লাগে, তবে ওটা chain।
* **আংশিক ব্যর্থতার কথা ভুলে যাওয়া।** তিনটি parallel কলের একটি ব্যর্থ হলে কী করবেন তা আগেই ঠিক করুন: আবার চেষ্টা, সেটি ছাড়াই
  এগোনো, নাকি থেমে যাওয়া।

## নিজে চেষ্টা করুন

উপরের দুটি উদাহরণ বদলান এবং প্রতিটি ফল মিলিয়ে দেখুন।

1. `handle`-কে `"The app shows an error on login"` ticket দিয়ে কল করুন। *Expected:* result শুরু হয়
   `general queue | accepted` দিয়ে।
2. `moderate`-এ তিনটি review-এর জন্যই `needed=3` দিন। *Expected:* প্রথম দুটির label একই থাকে, আর তৃতীয়টি এখনো
   `ask a person`।
3. `handle`-এ দ্বিতীয় একটি gate যোগ করুন: 500 অক্ষরের বেশি লম্বা ticket কোনো মডেল কলের আগেই `stopped: ticket is too long`
   রিটার্ন করবে। `"refund " * 100` দিয়ে টেস্ট করুন। *Expected:* ওই মেসেজটি, আর কোনো `round` লাইন নেই।

কোনো পরিবর্তন রান করার আগে বলুন ইনপুটটি কোন পথে যাবে বলে আশা করছেন।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটিতে একটি `technical` পথ যোগ করুন। `model_classify` বাড়ান যাতে "error" থাকা ticket `technical` রিটার্ন করে। তারপর শুধু
সাধারণ কোড দিয়ে তৃতীয় একটি parallel যাচাই যোগ করুন: উত্তরটি 200 অক্ষরের কম হতে হবে। শেষে `model_draft`-কে সবসময় প্রথম
টেক্সটটি রিটার্ন করান, এবং নিশ্চিত করুন যে workflow তিন round পর `round limit` কারণ দিয়ে থামে।

## সারসংক্ষেপ

* workflow-তে পথ বেছে নেয় আপনার কোড; agent-এ বেছে নেয় মডেল।
* নির্দিষ্ট ধাপের জন্য chain, ভিন্ন ধরনের ইনপুটের জন্য route, স্বাধীন কাজের জন্য parallel, মানের জন্য evaluate।
* ধাপগুলোর মাঝে সস্তা কোড gate রাখুন যাতে খারাপ আউটপুট শুরুতেই থেমে যায়।
* router-এর label-কে untrusted input ধরুন এবং সবসময় একটি default পথ রাখুন।
* প্রতিটি লুপের একটি limit, একটি stop reason এবং এ পর্যন্ত সবচেয়ে ভালো result থাকতে হবে।
