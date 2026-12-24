---
title: "AI Agent: লুপ, সীমা আর Log"
objectives:
  - Agent-কে মডেলের সিদ্ধান্ত, tool-এর কাজ ও observation-এর একটি লুপ হিসেবে বর্ণনা করা।
  - কঠোর step সীমা আর স্পষ্ট stop reason-সহ একটি agent loop লেখা।
  - Guardrail যোগ করা - budget, একই কাজ পুনরাবৃত্তি ধরা, ঝুঁকিপূর্ণ tool-এ মানুষের নিশ্চিতকরণ।
  - কখন agent দরকার আর কখন নির্দিষ্ট workflow ভালো, সেই সিদ্ধান্ত নেওয়া।
quiz:
  - question: একটি মাত্র tool call-এর তুলনায় কোন বৈশিষ্ট্য একটি প্রোগ্রামকে "agent" বানায়?
    options:
      - "এটি বড় মডেল ব্যবহার করে"
      - "মডেল আগের observation দেখে বারবার পরের কাজ বেছে নেয়, যতক্ষণ না সে ঠিক করে কাজ শেষ"
      - "এটি cloud-এ চলে"
      - "এর একটি নাম আর ব্যক্তিত্ব আছে"
    explanation: Agent লুপে চলে - ভাবো, করো, দেখো - আর লক্ষ্য পূরণ হলো কি না তা মডেল ঠিক করে।
  - question: প্রতিটি agent loop-এ সর্বোচ্চ step সংখ্যা থাকতেই হবে কেন?
    options:
      - "মডেল 10 step-এর বেশি চালাতে অস্বীকার করে"
      - "না থাকলে বিভ্রান্ত মডেল অনন্তকাল ঘুরতে পারে, টাকা পোড়াতে পারে এবং side effect বারবার ঘটাতে পারে"
      - "এতে উত্তর বেশি সৃজনশীল হয়"
      - "Python-এর লুপে সীমা বাধ্যতামূলক"
    explanation: Step (এবং token/সময়/খরচ) budget নিশ্চিত করে যে লুপ থামবেই, আর stop reason বলে দেয় কেন থামল।
  - question: এটি "step" কতবার প্রিন্ট করে?
    explanation: "step < 3 শর্তে ঠিক তিনটি iteration হয়। <= লিখলে চতুর্থটি হতো - চিরচেনা off-by-one।"
  - question: "আপনার কাজ সবসময় একই চারটি ধাপ - invoice-এর field বের করা, validate করা, সংরক্ষণ করা, receipt email করা। কী বানাবেন?"
    options:
      - "সব tool-সহ পুরোপুরি স্বাধীন একটি agent"
      - "কোডে লেখা একটি নির্দিষ্ট workflow, যা শুধু ভাষা বোঝার দরকার যেখানে সেখানেই মডেল call করে"
      - "একটি multi-agent system"
      - "কিছুই না - এটি automate করা যায় না"
    explanation: ধাপ আগে থেকে জানা থাকলে deterministic workflow সস্তা, দ্রুত, টেস্ট করা সহজ এবং নিরাপদ।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: তৃতীয় কাজটি মোট খরচ 12-তে নিয়ে যেত, তাই সেটি চালানোর আগেই লুপ থেমে যায়।
  - question: লম্বা agent run-এর প্রতিটি step সাধারণত আগেরটির চেয়ে বেশি খরচ করে কেন?
    options:
      - "Provider দিনের বেলায় দাম বাড়ায়"
      - "মডেলকে ক্রমশ বড় হতে থাকা ইতিহাস দিয়ে call করা হয়, তাই প্রতিবার input token বেশি হয়"
      - "ব্যবহারে tool ধীর হয়ে যায়"
      - "Temperature নিজে নিজে বাড়ে"
    explanation: প্রতিটি action আর observation পরের call-এ আবার পাঠানো হয়। শুধু step সীমা এই বৃদ্ধি দেখায় না; budget দেখায়।
exercise:
  prompt: >
    নিচের scripted "মডেল" কখনো FINAL বলে না। এমন একটি step সীমা যোগ করুন যাতে `MAX_STEPS`টি action-এর পর লুপ থামে এবং
    `stopped: step limit 3 reached` প্রিন্ট হয়। প্রতিটি action লাইনও প্রিন্ট হতে হবে।
  hint: "`while step < MAX_STEPS:` দিয়ে লুপ চালান এবং থামার বার্তা প্রিন্ট করতে লুপের else branch (বা একটি flag) ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

কিছু কাজ আগে থেকে script করা যায় না: "গত রাতের import কেন ব্যর্থ হলো খুঁজে বের করে একটা fix-এর খসড়া দাও", "এই তিনজন supplier সম্পর্কে
খোঁজ নিয়ে দাম তুলনা করো"। কয়টি ধাপ লাগবে আর কোন ক্রমে, তা নির্ভর করে পথে কী আবিষ্কার করলেন তার উপর। **AI agent** মডেলকে আগের ধাপের
ফলাফল দেখে পরের ধাপ ঠিক করতে দেয়। এটি শক্তিশালী - আবার বিপজ্জনকও। সীমাহীন agent অনন্তকাল ঘুরতে পারে, এক ঘণ্টায় এক মাসের বাজেট উড়িয়ে
দিতে পারে বা ধ্বংসাত্মক কাজ বারবার করতে পারে। Agent বানানো মানে মূলত তার *সীমাগুলো* বানানো।

## সহজ ব্যাখ্যা

Agent হলো tool calling-কে ঘিরে একটি লুপ:

```text
         +-------------------------------------------------+
         v                                                 |
   [ মডেল: পরের কাজ ঠিক করে ] --FINAL--> উত্তর, থামা       |
         | tool call                                       |
         v                                                 |
   [ আপনার কোড: validate + tool চালানো ]                    |
         |                                                 |
         v                                                 |
   [ observation ইতিহাসে যোগ ] ----------------------------+
         ^
   প্রতি iteration-এ guard যাচাই: step, token, সময়, খরচ, পুনরাবৃত্ত কাজ
```

প্রতিটি iteration-এ মডেল লক্ষ্য আর এ পর্যন্ত সব action ও observation-এর ইতিহাস দেখে, তারপর হয় আরেকটি tool call চায়, নয়তো চূড়ান্ত
উত্তর দেয়। এই pattern-কে প্রায়ই বলা হয় **ReAct** (reason + act)।

যেসব guard সবসময় যোগ করবেন:

* **Step limit** - iteration-এর কঠোর সর্বোচ্চ সংখ্যা। সেখানে পৌঁছালে থামুন এবং *কেন* থামলেন জানান।
* **Budget limit** - token, টাকা আর ঘড়ির সময়।
* **পুনরাবৃত্তি ধরা** - একই আর্গুমেন্টে একই tool পরপর তিনবার মানে agent আটকে গেছে।
* **Human-in-the-loop** - ঝুঁকিপূর্ণ tool-এ (email পাঠানো, payment, delete) ব্যবহারকারীর স্পষ্ট অনুমোদন লাগবে।
* **Least privilege** - agent-কে শুধু এই কাজের দরকারি tool দিন, যতটা সম্ভব সংকীর্ণ permission-সহ।

আর যে গুণটি সবসময় চাই: একটি **trace**। মডেলের প্রতিটি সিদ্ধান্ত, tool call, আর্গুমেন্ট, ফলাফল আর শেষের stop reason log করুন। Trace
ছাড়া ব্যর্থ agent run একটি রহস্য হয়ে থাকে।

## বাস্তব জীবনের উপমা

Agent হলো একজন নতুন intern-এর মতো, যাকে একটি লক্ষ্য দেওয়া হলো ("বৃহস্পতিবারের জন্য projector-সহ একটি meeting room বুক করো") আর কয়েকটি
system-এর access। ভালো manager পরিষ্কার tool দেন, সময় বেঁধে দেন ("সর্বোচ্চ 30 মিনিট"), একটি নিয়ম দেন ("টাকা খরচ করার আগে আমাকে
জিজ্ঞেস করবে") এবং কী কী চেষ্টা করল তার নোট চান। খারাপ manager বলেন "যা লাগে করো" - আর শুক্রবারে আবিষ্কার করেন intern ছয়টি room আর
একটি projector ভাড়া করে বসে আছে।

## কোড উদাহরণ

একটি সম্পূর্ণ agent loop - scripted মডেলসহ (তাই offline ও প্রতিবার একইভাবে চলে), step সীমা, পুনরাবৃত্তি ধরা আর trace।

```python
import json

def calculator(expression):
    allowed = set("0123456789+-*/(). ")
    if not set(expression) <= allowed or "**" in expression:   # "**" could freeze the program
        return {"error": "only arithmetic is allowed"}
    return {"value": eval(expression, {"__builtins__": {}})}   # safe only because of the whitelist above

def lookup_price(item):
    prices = {"notebook": 45, "pen": 12}
    return {"price": prices[item]} if item in prices else {"error": f"unknown item {item}"}

TOOLS = {"calculator": calculator, "lookup_price": lookup_price}

# A scripted "model": in a real agent this is a call to the LLM with the goal + history.
SCRIPT = [
    {"tool": "lookup_price", "args": {"item": "notebook"}},
    {"tool": "lookup_price", "args": {"item": "pen"}},
    {"tool": "calculator", "args": {"expression": "3*45 + 2*12"}},
    {"final": "3 notebooks and 2 pens cost 159 taka."},
]

def model_decide(history):
    return SCRIPT[len([h for h in history if h["type"] == "action"])]

def run_agent(goal, max_steps=5):
    history = [{"type": "goal", "text": goal}]
    last_action, repeats = None, 0
    for step in range(1, max_steps + 1):
        decision = model_decide(history)
        if "final" in decision:
            return decision["final"], "finished", history
        key = json.dumps(decision, sort_keys=True)
        repeats = repeats + 1 if key == last_action else 1
        last_action = key
        if repeats >= 3:
            return None, "stuck: same action 3 times", history
        tool = TOOLS.get(decision["tool"])
        result = tool(**decision["args"]) if tool else {"error": "unknown tool"}
        history.append({"type": "action", "step": step, "call": decision, "result": result})
        print(f"step {step}: {decision['tool']}({decision['args']}) -> {result}")
    return None, f"step limit {max_steps} reached", history

answer, reason, trace = run_agent("What do 3 notebooks and 2 pens cost?")
print("answer:", answer)
print("stop reason:", reason)
print("trace length:", len(trace))
```

## ধাপে ধাপে বিশ্লেষণ

1. দুটি tool register করা আছে। `calculator` evaluate করার আগে অক্ষর whitelist করে এবং `**` প্রত্যাখ্যান করে (`9**9**9`-এর মতো বিশাল
   ঘাত প্রোগ্রাম জমিয়ে দিত) - এমন কড়া যাচাই ছাড়া মডেলের টেক্সট কখনো `eval`-এ দেবেন না (আরও ভালো হয় একটি সঠিক expression parser ব্যবহার
   করলে)।
2. `model_decide` LLM-এর জায়গায় দাঁড়িয়ে আছে। Production-এ এটি লক্ষ্য, tool schema ও ইতিহাস পাঠিয়ে উত্তর থেকে tool call parse করত।
3. `run_agent` সর্বোচ্চ `max_steps` বার ঘোরে - `for ... range` সীমাটি ভুলে যাওয়া অসম্ভব করে দেয়।
4. চূড়ান্ত উত্তর `finished` কারণ দিয়ে লুপ শেষ করে।
5. প্রতিটি সিদ্ধান্ত serialize করা হয়; হুবহু একই action পরপর তিনবার হলে agent-কে আটকে গেছে ঘোষণা করা হয়।
6. Tool চলে, আর ফলাফল `history`-তে যোগ হয় - পরের সিদ্ধান্ত তা দেখতে পায়। Error-ও observation, যা মডেলকে সামলে ওঠার সুযোগ দেয়।
7. ফাংশনটি সবসময় একটি stop reason ফেরত দেয়। `max_steps=2` দিয়ে দেখুন agent কাজ শেষ করার ভান না করে সৎভাবে থামে।

## আরেকটি উদাহরণ

Step সীমা টাকার কথা কিছু বলে না। এই agent ব্যর্থভাবে খুঁজতেই থাকে, আর ইতিহাস বাড়ার কারণে প্রতিটি call-এর খরচও বাড়ে। একটি
**budget guard** step চালানোর আগেই দাম যাচাই করে। দামটি কাল্পনিক।

```python
import json

PRICE_PER_1K = 0.002          # hypothetical dollars per 1000 tokens
MAX_COST = 0.02

def fake_model(history):
    # each call re-reads the whole history, so it gets more expensive every step
    tokens = 800 + 1500 * len(history)
    return {"tool": "search", "args": {"page": len(history) + 1}}, tokens

def search(page):
    return f"page {page}: nothing useful"

def run_agent(max_steps=10):
    history, spent = [], 0.0
    for step in range(1, max_steps + 1):
        decision, tokens = fake_model(history)
        cost = tokens / 1000 * PRICE_PER_1K
        if spent + cost > MAX_COST:
            return f"budget limit before step {step}", spent, history
        spent += cost
        observation = search(**decision["args"])
        history.append({"call": decision, "observation": observation})
        print(f"step {step}: tokens={tokens} spent=${spent:.4f}")
    return f"step limit {max_steps} reached", spent, history

reason, spent, history = run_agent()
print("stop reason:", reason)
print(f"total ${spent:.4f} after {len(history)} actions")
```

এখানে নতুন যা আছে:

* Guard-টি হলো `spent + cost > MAX_COST`, যা টাকা খরচ হওয়ার **আগে** যাচাই হয়, তাই budget কখনো ছাড়ায় না।
* আসল API token-এর হিসাব জানায় call-এর পরে, তাই production-এ ইতিহাসের আকার থেকে পরের call-এর খরচ অনুমান করা হয়।
* তিনটি step ক্রমশ ব্যয়বহুল: 800, 2300 আর 3800 token। আউটপুট শেষ হয় `budget limit before step 4` এবং
  `total $0.0138 after 3 actions` দিয়ে।
* 10-এর step সীমাটি দ্বিতীয় safety net হিসেবে থেকেই যায়। একটি agent-এর কয়েকটি স্বাধীন সীমা থাকা উচিত।

## সাধারণ ভুলগুলো

* **সীমাহীন `while True`।** Demo-তে চলে, আর production-এ মডেল বিভ্রান্ত হলে অনন্তকাল ঘোরে।
* **Off-by-one সীমা।** `step` 0 থেকে শুরু করে `while step <= max_steps` লিখলে একটি বাড়তি step চলে। সীমাটি টেস্ট করুন।
* **Stop reason না থাকা।** "Agent কিছুই ফেরত দিল না" debug করা যায় না; "বারবার search call-এর পর step limit 5-এ পৌঁছেছে" থেকে
  ব্যবস্থা নেওয়া যায়।
* **অনেক tool আর অনেক স্বাধীনতা।** প্রতিটি বাড়তি tool ব্যর্থতার আরেকটি পথ। নির্দিষ্ট workflow দিয়ে শুরু করুন, কেবল দরকারি জায়গায়
  agent-এর স্বাধীনতা দিন।
* **অনুমোদন ছাড়া অপরিবর্তনীয় কাজ।** Email-এর খসড়া agent করুক; Send চাপবে মানুষ।
* **সীমাহীন ইতিহাস।** লম্বা run context window ছাপিয়ে যায়; পুরনো observation সংক্ষেপ করুন।

## নিজে চেষ্টা করুন

Budget guard নিয়ে তিনটি ছোট অনুশীলন।

1. **বড় budget।** `MAX_COST = 0.1` দিন।
   *প্রত্যাশিত:* 8টি action-এর পর `budget limit before step 9`।
2. **অন্য সীমাটি।** `MAX_COST = 1` দিন।
   *প্রত্যাশিত:* 10টি action-এর পর `step limit 10 reached`।
3. **ইতিহাস ছাঁটুন।** `MAX_COST = 0.1` রেখে token-এর সূত্রে শুধু শেষ 2টি history item গুনুন।
   *প্রত্যাশিত:* `step limit 10 reached`, কারণ প্রতি step-এর খরচ আর বাড়ে না।

প্রতিটি run-এর পর trace পড়ুন; কোন guard চলল আর কেন, সেখানেই লেখা থাকে।

## ছোট অ্যাসাইনমেন্ট

`SCRIPT` এমনভাবে বদলান যাতে মডেল পরপর তিনবার `"pencil"`-এর (অজানা) জন্য `lookup_price` চায়। নিশ্চিত করুন agent "stuck" কারণ দিয়ে থামে।
তারপর একটি `max_tool_errors` guard যোগ করুন: দুটি error ফলাফলের পর `too many tool errors` কারণ দিয়ে থামবে। শেষে ঝুঁকিপূর্ণ tool-এর
নামের একটি `confirm` সেট যোগ করুন এবং লুপ যেন সেগুলো না চালিয়ে `needs confirmation: <tool>` ফেরত দেয়।

## সারসংক্ষেপ

* Agent একটি লুপ: মডেল সিদ্ধান্ত নেয়, আপনার কোড কাজ করে, observation পরের সিদ্ধান্তে যায়।
* কঠোর সীমা (step, token, সময়, খরচ) আর পুনরাবৃত্তি ধরা থামা নিশ্চিত করে।
* সবসময় stop reason ফেরত দিন এবং সিদ্ধান্ত ও ফলাফলের পূর্ণ trace রাখুন।
* ঝুঁকিপূর্ণ tool মানুষের অনুমোদনের পেছনে রাখুন এবং যত কম সম্ভব tool দিন।
* ধাপ জানা থাকলে নির্দিষ্ট workflow বেছে নিন; agent ব্যবহার করুন সত্যিকারের খোলা-প্রান্তের কাজে।
