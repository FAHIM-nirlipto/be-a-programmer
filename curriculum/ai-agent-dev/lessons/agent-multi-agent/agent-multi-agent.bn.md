---
title: "Multi-Agent System: Orchestrator, Worker এবং Hand-off"
objectives:
  - worker সহ একটি orchestrator বর্ণনা করা, এবং প্রতিটি worker-এর আলাদা context কেন থাকে তা ব্যাখ্যা করা।
  - এমন task brief লেখা যা দেখে worker কোনো প্রশ্ন না করেই কাজ শেষ করতে পারে।
  - worker-এর result একত্র করার আগে কোডে যাচাই করা।
  - কখন একটি single agent ভালো design তা ঠিক করা।
quiz:
  - question: একটি নতুন worker agent শুরু হওয়ার সময় কী কী জানে?
    options:
      - "শুধু তার instruction, তার tool এবং সে যে brief পায় তাতে যা আছে"
      - "ব্যবহারকারীর message সহ orchestrator এ পর্যন্ত যা দেখেছে সব"
      - "অন্য worker-রা যা পেয়েছে সব"
      - "ব্যবহারকারীর পুরো conversation history"
    explanation: প্রতিটি worker-এর context আলাদা। brief থেকে যা বাদ দেন, worker-এর কাছে তার কোনো অস্তিত্ব নেই।
  - question: কোন কাজটি কয়েকটি worker দিয়ে parallel-এ করার সবচেয়ে উপযোগী?
    options:
      - "একটি ছোট ফাইলে একটি ফাংশনের নাম বদলানো"
      - "এমন গল্প লেখা যার প্রতিটি অধ্যায় আগেরটিতে কী ঘটেছে তার উপর নির্ভর করে"
      - "আটটি supplier-এর return policy তুলনা করা, প্রত্যেকের একটি করে document"
      - "একটি search-এই যার উত্তর মেলে এমন প্রশ্ন"
    explanation: আটটি document স্বাধীন এবং প্রতিটিতে অনেক পড়তে হয়। অন্য কাজগুলো হয় ছোট, নয়তো শক্তভাবে পরস্পর যুক্ত।
  - question: এটি কী প্রিন্ট করে?
    explanation: b-এর result None, যা false ধরা হয়। ভালো orchestrator ফাঁকটি লুকায় না, জানিয়ে দেয়।
  - question: দুটি worker একই সময়ে একই configuration ফাইল edit করছে। সবচেয়ে ভালো সমাধান কী?
    options:
      - "দুটি worker-কেই ভদ্রভাবে সাবধান থাকতে বলা"
      - "দুটি worker-এর জন্য বড় মডেল ব্যবহার করা, যাতে তারা একে অন্যের পরিবর্তন খেয়াল করে"
      - "ফাইলটির একজন মালিক ঠিক করা, অথবা কাজ দুটি একটির পর একটি চালানো"
      - "শেষে যে লিখল তারটাই থাকুক"
    explanation: shared write-এর জন্য একজন মালিক বা নির্দিষ্ট ক্রম লাগে। prompt দিয়ে race condition দূর করা যায় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: owner বদলায় billing, triage, billing। তৃতীয় পরিবর্তনের পর hop limit লুপটি থামিয়ে দেয়।
  - question: কখন worker-এর চেয়ে hand-off ভালো পছন্দ?
    options:
      - "যখন একজন বিশেষজ্ঞের দায়িত্ব নিয়ে এখন থেকে ব্যবহারকারীর সাথে কথা বলা উচিত"
      - "যখন আটটি document একসাথে পড়ে result একত্র করতে হবে"
      - "যখন চূড়ান্ত উত্তর লেখার দায়িত্ব একটি agent-এরই থাকতে হবে"
      - "যখন আপনি চান দ্বিতীয় agent conversation সম্পর্কে কিছুই না জানুক"
    explanation: hand-off পুরো conversation নতুন agent-এর কাছে সরিয়ে দেয়। worker result ফেরত দেয় এমন agent-এর কাছে যে দায়িত্বে থেকে যায়।
exercise:
  prompt: >
    orchestrator worker-দের result জোড়া দেয়, কিন্তু একটি worker কিছুই ফেরত দেয়নি। report-এর পরে একটি লাইন
    `missing: pricing` প্রিন্ট করুন (সব বাদ পড়া topic, comma ও space দিয়ে জোড়া), যাতে ফাঁকটি চোখে পড়ে।
  hint: যেসব topic-এর টেক্সট falsy সেগুলোর একটি লিস্ট বানান, তারপর ", " দিয়ে join করুন।
---

## কেন এটা গুরুত্বপূর্ণ

কিছু কাজ একটি context-এর জন্য বেশি বড়। চল্লিশটি document পড়লে window এমন টেক্সটে ভরে যায় যা এক মিনিটের জন্য কাজের, তারপর
শুধুই noise। একটি সমাধান হলো কাজটি কয়েকটি agent-এর মধ্যে ভাগ করা, প্রত্যেকের পরিষ্কার context আর ছোট একটি লক্ষ্য।

তবে কয়েকটি agent মানে একটি distributed system-ও। তারা একই কাজ বারবার করতে পারে, একমত না হতে পারে, hand-off-এ তথ্য হারাতে
পারে এবং আপনার খরচ কয়েক গুণ বাড়াতে পারে। অনেক টিম multi-agent system বানিয়ে পরে দেখে যে ভালো tool সহ একটি agent-ই যথেষ্ট
ছিল। এই লেসন প্যাটার্নটি **এবং** সেটি এড়ানোর কারণগুলো শেখায়।

## সহজ ব্যাখ্যা

সবচেয়ে কাজের design হলো **worker সহ একটি orchestrator**:

```text
                     user goal
                         |
                         v
                 [ ORCHESTRATOR ]
                 plan, brief, check, combine
                  |       |       |
        brief A   |       |       |   brief C
                  v       v       v
              [worker] [worker] [worker]     each has its own context,
              reads 20  reads 15 reads 30    tools and step limit
              pages     pages    pages
                  |       |       |
                  +--- short, structured results ---+
                                                    v
                                   check -> combine -> final answer
```

orchestrator লক্ষ্যটিকে ভাগ করে, প্রতিটি অংশ একটি worker-এর কাছে পাঠায়, যা ফিরে আসে তা যাচাই করে এবং চূড়ান্ত উত্তর লেখে।
worker হলো একটি সাধারণ agent loop। orchestrator-এর চোখে worker একটি ধীর tool-এর মতো: একটি brief ভেতরে যায়, একটি result
বেরিয়ে আসে।

এটি কেন কাজে দিতে পারে তা দুটি ধারণা ব্যাখ্যা করে:

* **Context isolation।** একটি worker ত্রিশ পৃষ্ঠা পড়ে পাঁচ লাইন ফেরত দেয়। orchestrator শুধু ওই পাঁচ লাইনেই মনোযোগ দেয়।
* **Parallel কাজ।** স্বাধীন অংশগুলো একই সময়ে চলতে পারে।

দ্বিতীয় একটি design হলো **hand-off**। একটি agent পুরো conversation আরেকটির হাতে দিয়ে সরে যায়, যেমন একজন receptionist আপনার
কল transfer করে দেন। নতুন agent-ই এখন ব্যবহারকারীর সাথে কথা বলে। অন্য বিশেষজ্ঞের দায়িত্ব নেওয়া উচিত হলে hand-off ব্যবহার
করুন, আর চূড়ান্ত উত্তরের দায় একটি agent-এর কাছেই থাকতে হলে worker ব্যবহার করুন।

### brief হলো একটি চুক্তি

worker আপনার conversation দেখতে পায় না। একটি brief-এ থাকা উচিত:

1. **লক্ষ্য**, এক বা দুই বাক্যে;
2. **ইনপুট**: id, ফাইলের নাম, link এবং আগে থেকে জানা তথ্য;
3. **সীমা**: কী কাজের বাইরে, কোন কোন tool ব্যবহার করা যাবে, কত ধাপ;
4. **আউটপুট ফরম্যাট**, যাতে কোড দিয়ে যাচাই করা যায়;
5. **কাজ শেষ করতে না পারলে** কী করবে: সেটা জানাবে, এবং কী বাদ আছে তা বলবে।

## বাস্তব জীবনের উপমা

একজন পত্রিকার সম্পাদক তিনজন রিপোর্টারকে তিন শহরে পাঠান। তিনি শুধু "বন্যা নিয়ে লেখো" বলে পাঠান না। তিনি বলেন "সিলেটের
হাসপাতালে যাও, খালি bed গোনো, তোমার source-এর নাম দাও, পাঁচটার মধ্যে 100 শব্দ"। রিপোর্ট এলে ছাপানোর আগে তিনি source যাচাই
করেন। কোনো রিপোর্টার সাড়া না দিলে খবরে সেটা লেখা থাকে। আর দুই লাইনের আবহাওয়ার খবরের জন্য তিনি কাউকে পাঠান না, নিজেই লেখেন।

## কোড উদাহরণ

scripted worker সহ একটি ছোট orchestrator। এটি প্রতিটি result কোডে যাচাই করে, feedback দিয়ে একবার আবার চেষ্টা করে এবং ফাঁকগুলো
জানায়।

```python
from concurrent.futures import ThreadPoolExecutor

# Scripted workers: (supplier, attempt) -> reply. A real worker runs its own agent loop.
SCRIPT = {
    ("Acme", 1):  {"supplier": "Acme", "return_days": 30, "source": "acme-terms.pdf"},
    ("Birch", 1): {"supplier": "Birch", "return_days": 14, "source": ""},
    ("Birch", 2): {"supplier": "Birch", "return_days": 14, "source": "birch-faq.html"},
    ("Cedar", 1): {"supplier": "Cedar", "error": "document not found"},
    ("Cedar", 2): {"supplier": "Cedar", "error": "document not found"},
}

def run_worker(brief, attempt):
    return SCRIPT[(brief["supplier"], attempt)]

def make_brief(supplier):
    return {
        "goal": f"Find how many days a customer has to return goods to {supplier}.",
        "supplier": supplier,
        "limits": "Read only this supplier's documents. At most 6 steps.",
        "output": "supplier, return_days (integer), source (file name)",
        "feedback": None,
    }

def check(result):
    """Plain code, not another model, decides whether a result is usable."""
    if "error" in result:
        return result["error"]
    if not isinstance(result.get("return_days"), int):
        return "return_days must be an integer"
    if not result.get("source"):
        return "source is missing"
    return None

def delegate(supplier, max_attempts=2):
    brief = make_brief(supplier)
    for attempt in range(1, max_attempts + 1):
        result = run_worker(brief, attempt)
        problem = check(result)
        if problem is None:
            return {"supplier": supplier, "ok": True, "attempts": attempt, "result": result}
        brief["feedback"] = problem              # the next attempt knows what was wrong
    return {"supplier": supplier, "ok": False, "attempts": max_attempts, "problem": problem}

def orchestrate(suppliers):
    with ThreadPoolExecutor(max_workers=3) as pool:
        reports = list(pool.map(delegate, suppliers))
    good = [r for r in reports if r["ok"]]
    for r in good:
        print(f"{r['supplier']}: {r['result']['return_days']} days "
              f"[{r['result']['source']}] attempts={r['attempts']}")
    for r in reports:
        if not r["ok"]:
            print(f"{r['supplier']}: NO ANSWER ({r['problem']})")
    print(f"coverage: {len(good)} of {len(suppliers)} suppliers")

orchestrate(["Acme", "Birch", "Cedar"])
```

## ধাপে ধাপে বিশ্লেষণ

1. `make_brief` চুক্তির পাঁচটি অংশ লেখে। খেয়াল করুন, supplier-এর নাম নিজের আলাদা field-এ data হিসেবে আছে, শুধু বাক্যের ভেতরে
   লুকানো একটি শব্দ হিসেবে নয়।
2. `run_worker` একটি পূর্ণ agent loop-এর জায়গায় দাঁড়িয়ে আছে। production-এ এর নিজস্ব system prompt, tool ও step limit থাকত।
3. `check` সাধারণ কোড। Birch-এর প্রথম উত্তরে কোনো source নেই, তাই সংখ্যাটি ঠিক মনে হলেও সেটি বাতিল হয়।
4. `delegate` **কারণ সহ** আবার চেষ্টা করে। feedback ছাড়া retry প্রায়ই একই ভুল আবার করে।
5. Cedar-এর document-টি নেই। দুটি attempt-এর পর worker-টিকে ব্যর্থ হিসেবে জানানো হয়। orchestrator অনুমান করে না।
6. শেষ লাইনটি **coverage** দেয়। "3টির মধ্যে 2টি supplier" একটি সৎ ফল; বানানো তৃতীয় সারি সহ টেবিল সৎ নয়।

## আরেকটি উদাহরণ

একটি দোকানে একটি triage agent প্রথমে সব গ্রাহকের সাথে কথা বলে। টাকা-সংক্রান্ত প্রশ্ন যায় billing agent-এর কাছে, যে পুরো
conversation-এর দায়িত্ব নেয়। এটি **hand-off**, আর কোড নিশ্চিত করে যে দুটি agent একজন গ্রাহককে অনন্তকাল এদিক-ওদিক ঠেলতে না
পারে।

```python
# Scripted agents. Each one returns ("reply", text) or ("handoff", agent name).
def triage(history):
    text = history[-1]
    if "charged" in text or "parcel" in text:
        return "handoff", "billing"
    return "reply", "We are open from 9 to 6."

def billing(history):
    if "parcel" in history[-1]:
        return "handoff", "triage"             # not a money question
    return "reply", f"I can see your {len(history)} message(s). I will check the charge."

AGENTS = {"triage": triage, "billing": billing}

def talk(messages, max_handoffs=2):
    owner, history = "triage", []
    for message in messages:
        history.append(message)
        handoffs = 0
        while True:
            kind, value = AGENTS[owner](history)
            if kind == "reply":
                print(f"{owner}: {value}")
                break
            handoffs += 1
            if handoffs > max_handoffs or value not in AGENTS:
                print("system: a person will help you")
                break
            print(f"  ({owner} -> {value})")
            owner = value

talk(["When are you open?", "I was charged twice", "Also, where is my parcel?"])
```

এখানে নতুন যা আছে:

* নতুন owner **পুরো history** পায়, তাই billing 2টি message দেখে এবং গ্রাহককে কিছু আবার বলতে হয় না। worker পেত শুধু একটি brief।
* hand-off-এর পর `owner` `billing`-ই থাকে। পরের message আগে সেখানে যায়।
* তৃতীয় message-এ দুটি agent গ্রাহককে একে অন্যের কাছে পাঠায়। 2টি hand-off-এর limit এটা থামায়।
* আউটপুট হলো `triage: We are open from 9 to 6.`, `  (triage -> billing)`,
  `billing: I can see your 2 message(s). I will check the charge.`, `  (billing -> triage)`, `  (triage -> billing)` এবং
  `system: a person will help you`।

## একটি agent নাকি অনেকগুলো?

| প্রশ্ন | একটি agent | কয়েকটি agent |
|---|---|---|
| অংশগুলো কি একে অন্যের উপর নির্ভরশীল? | হ্যাঁ, অনেক | বেশিরভাগ স্বাধীন |
| পড়ার সব জিনিস কি একটি context-এ আঁটে? | হ্যাঁ | না |
| edit করার মতো কি একটিই shared জিনিস আছে? | হ্যাঁ | প্রতিটি অংশের নিজস্ব এলাকা আছে |
| কম খরচ বা কম দেরি কি জরুরি? | হ্যাঁ | বাড়তি কল গ্রহণযোগ্য |

সিদ্ধান্ত নেওয়ার আগে মাপুন। একই task set-এ single agent আর multi-agent সংস্করণ চালান, এবং success rate, token ও সময় তুলনা
করুন। evaluation মডিউলে আপনি এই measurement বানাবেন।

## সাধারণ ভুলগুলো

* **অস্পষ্ট brief।** "supplier-দের নিয়ে research করো" বললে তিনটি worker একই search করে। প্রত্যেককে আলাদা এলাকা দিন।
* **পদবির নামে agent।** একটি "manager", একটি "analyst" আর একটি "writer" নিজেদের মধ্যে টেক্সট চালাচালি করলে দেরি বাড়ে, দক্ষতা
  বাড়ে না। role play দিয়ে নয়, *context* আর *tool* দিয়ে ভাগ করুন।
* **পুরো transcript ফেরত পাঠানো।** এতে isolation-এর লাভ নষ্ট হয়। ছোট, গোছানো result আর বিস্তারিতের একটি link ফেরত দিন।
* **আত্মবিশ্বাসী report বিশ্বাস করা।** worker টেস্ট না চালিয়েই বলতে পারে "all tests pass"। প্রমাণ যাচাই করুন।
* **কোনো global limit না রাখা।** 20 ধাপের তিনটি worker, যারা আবার নিজেদের worker চালু করতে পারে, আপনার পরিকল্পনার চেয়ে অনেক
  বেশি খরচ করতে পারে। পুরো tree-র জন্য একটি budget ঠিক করুন এবং সীমাহীন nesting হতে দেবেন না।
* **Shared write।** দুটি agent একই record edit করলে একজন মালিক লাগবে।

## নিজে চেষ্টা করুন

উপরের দুটি প্রোগ্রাম ব্যবহার করুন।

1. 7 দিনের একটি সঠিক প্রথম উত্তর সহ চতুর্থ supplier `"Dune"` `SCRIPT`-এ যোগ করুন, এবং চারটি নিয়ে `orchestrate` কল করুন।
   *Expected:* `coverage: 3 of 4 suppliers`।
2. `check` বদলান যাতে 15-এর কম `return_days`-ও `too short, check again` দিয়ে বাতিল হয়। *Expected:* Birch এখন `NO ANSWER`
   দেখায়, কারণ তার দ্বিতীয় উত্তরও 14।
3. `talk`-এ `billing`-কে parcel-এর প্রশ্নের উত্তর নিজেই `"I will ask the courier."` দিয়ে দিতে দিন। *Expected:* তৃতীয় message
   একটি `billing:` লাইন দেয় এবং কোনো hand-off হয় না।

কিছু বদলানোর আগে লিখে রাখুন conversation বা চূড়ান্ত উত্তরের মালিক কে।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটিতে একটি shared step budget যোগ করুন। প্রতিটি attempt-এর খরচ 5 ধাপ, আর পুরো রান 20 ধাপ ব্যবহার করতে পারে। budget
ফুরিয়ে গেলে `delegate`-কে `ok: False` এবং problem `budget empty` রিটার্ন করতে হবে। আগে thread ছাড়া চালান, যাতে ক্রমটি আগে
থেকে বোঝা যায়। তারপর লিখুন কোন supplier বাদ পড়ে এবং কেন। আপনি কি বাদ দেওয়ার জন্য ওই supplier-কেই বেছে নিতেন?

## সারসংক্ষেপ

* orchestrator পরিকল্পনা করে, brief দেয়, যাচাই করে ও একত্র করে; worker-রা নিজেদের context-এ নির্দিষ্ট কাজ করে।
* worker শুধু তার brief জানে, তাই লক্ষ্য, ইনপুট, সীমা, আউটপুট ফরম্যাট এবং ব্যর্থ হলে কী করবে তা লিখুন।
* কোড দিয়ে result যাচাই করুন, feedback দিয়ে retry করুন এবং বাদ পড়া অংশ জানান।
* অন্য বিশেষজ্ঞের conversation-এর দায়িত্ব নেওয়া উচিত হলে hand-off ব্যবহার করুন।
* কয়েকটি agent যে ভালো তা measurement-এ প্রমাণ না হওয়া পর্যন্ত একটি agent-ই পছন্দ করুন।
