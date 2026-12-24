---
title: "Agent Loop"
objectives:
  - আসল message bookkeeping সহ লুপটি লেখা - assistant block, tool result এবং মিলে যাওয়া id।
  - একটি রেসপন্সের একাধিক tool call চালানো এবং প্রতিটির জন্য ঠিক একটি করে result রিটার্ন করা।
  - tool-এর ব্যর্থতাকে ক্র্যাশ না বানিয়ে observation-এ পরিণত করা।
  - একটি রান যত ভাবে শেষ হতে পারে তার প্রতিটির জন্য সৎ outcome রিটার্ন করা।
quiz:
  - question: একটি রেসপন্সে তিনটি tool call আছে, এবং দ্বিতীয়টি ব্যর্থ হলো। আপনি কী ফেরত পাঠাবেন?
    options:
      - "যে দুটি কল কাজ করেছে তাদের দুটি result"
      - "কিছুই না; turn টি আবার শুরু করুন"
      - "একটি message-এ তিনটি result, দ্বিতীয়টি error হিসেবে চিহ্নিত"
      - "প্রতিটি result-এর জন্য একটি করে তিনটি আলাদা user message, কলের ক্রম অনুযায়ী"
    explanation: প্রতিটি কলের id সহ একটি উত্তর দরকার, ব্যর্থ কলেরও। Anthropic API-তে সবগুলো থাকে পরের user message-এ। একটি result বাদ পড়লে রিকোয়েস্টটি অবৈধ হয়ে যায়।
  - question: tool গুলো যে ক্রমে শেষ হয় সেই ক্রমে result ফিরে আসে। এটি কী প্রিন্ট করে?
    explanation: result গুলো id দিয়ে মেলানো হয়, তাই শেষ হওয়ার ক্রম কোনো ব্যাপার নয়। কল গুলো থেকে লিস্ট বানালে কোনো কল বাদ পড়ে না, সেটাও নিশ্চিত হয়।
  - question: একই রেসপন্সের কোন দুটি tool call একসাথে চালানো উচিত নয়?
    options:
      - "দুটি আলাদা ফাইল পড়া"
      - "একটি ফাইল লেখা এবং সেই ফাইল ব্যবহার করে এমন টেস্ট চালানো"
      - "ওয়েবে খোঁজা এবং ঘড়ি দেখা"
      - "দুটি শহরের আবহাওয়া জিজ্ঞেস করা"
    explanation: টেস্ট রানটি লেখা শেষ হওয়ার উপর নির্ভর করে। শুধু পড়ে এমন কল একসাথে নিরাপদ। side effect বা নির্দিষ্ট ক্রম লাগে এমন কল একটির পর একটি চালানো উচিত।
  - question: turn limit-এ পৌঁছানোয় রান শেষ হলো। ফাংশনটির কী রিটার্ন করা উচিত?
    options:
      - "একটি outcome যা বলে limit-এ পৌঁছেছে, সাথে এ পর্যন্ত করা কাজ"
      - "মডেলের শেষ টেক্সট, যেন সেটাই শেষ হওয়া চূড়ান্ত উত্তর"
      - "একটি খালি স্ট্রিং"
      - "কিছুই না; limit বাড়িয়ে চালিয়ে যাওয়া উচিত"
    explanation: কলকারীকে সম্পূর্ণ উত্তর আর অসম্পূর্ণ উত্তর আলাদা করতে পারতে হবে। আংশিক কাজটি একজন মানুষ বা দ্বিতীয় রানের জন্য তবুও কাজে লাগে।
  - question: tool call-এর limit টি tool চালানোর আগে যাচাই করা হয়। এটি কী প্রিন্ট করে?
    explanation: প্রথম রেসপন্স 2টি কল ব্যবহার করে। দ্বিতীয়টি মোট 4 করত, যা 3-এর বেশি, তাই তার কোনো কলই চলে না। break-এর কারণে লুপের else অংশটি বাদ পড়ে।
  - question: একটি রান `turn_limit` দিয়ে থেমেছে, এবং আপনি তার message গুলো সেভ করেছেন। সেগুলো থেকে চালিয়ে যাওয়া নিরাপদ হয় কীসের কারণে?
    options:
      - "আপনি ফিরে না আসা পর্যন্ত মডেল সার্ভারে রানটি খোলা রাখে"
      - "শেষ tool result গুলো মুছে দিতে পারেন, কারণ মডেল সেগুলো মনে রাখে"
      - "সেভ করা message-এর প্রতিটি tool call-এর result আগেই আছে, তাই পরের রিকোয়েস্টটি সম্পূর্ণ"
      - "কিছুই না; থেমে যাওয়া রান শুধু শুরু থেকেই আবার চালানো যায়"
    explanation: message গুলোই রানের পুরো state। প্রতিটি কলের result থাকলে লিস্টটি আবার পাঠানো যায়, আর মডেল tool আবার না চালিয়ে সেখান থেকেই এগোয়।
exercise:
  prompt: >
    `run_calls` প্রথম যে tool exception দেয় সেখানেই থেমে যায়, তাই পরের কল গুলো কোনো result পায় না। এমনভাবে বদলান যাতে প্রতিটি
    কল তার id সহ একটি করে result পায়। ব্যর্থ কল পাবে `ValueError: <message>` content (exception type-এর নাম) এবং
    `"is_error": True`।
  hint: "try ও except রাখুন for লুপের ভেতরে, শুধু tool টির চারপাশে। exception-এর নামের জন্য type(e).__name__ ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

agent loop ছোট। ত্রিশ লাইনে লেখা যায়, আর প্রথম সফল demo-র পরেই মনে হবে কাজ শেষ। সমস্যাগুলো আসে পরে। মডেল একবারে চারটি tool চায়
আর আপনার কোড শুধু প্রথমটি চালায়। একটি tool exception দেয় আর পুরো রান হারিয়ে যায়। প্রোগ্রাম একটি উত্তর প্রিন্ট করে, কিন্তু কেউ
বুঝতে পারে না যে মডেলকে মাঝপথে থামানো হয়েছিল।

AI Engineer track-এর *AI Agents* লেসন loop, step limit এবং পুনরাবৃত্ত অ্যাকশনের যাচাই পরিচয় করিয়েছে। এখানে আমরা এমন সংস্করণ বানাই
যা আসল রেসপন্সের সামনে টিকে থাকে। tracing, approval এবং cost নিয়ে পরের মডিউলগুলো সবই এই লুপের সাথে জুড়ে যায়।

## সহজ ব্যাখ্যা

একটি **turn** হলো একটি মডেল কল এবং সেটির কারণে আপনার কোড যা যা করে:

1. **Decide।** message ও tool পাঠান। মডেল block এবং একটি stop reason সহ উত্তর দেয়।
2. **Act।** সে tool চাইলে প্রতিটি অনুরোধ করা কল চালান।
3. **Observe।** দুটি message যোগ করুন: assistant-এর রেসপন্স **অপরিবর্তিত**, আর একটি user message যাতে **প্রতিটি** কলের result আছে।
4. মডেল শেষ না করা বা আপনার কোনো limit রান না থামানো পর্যন্ত পুনরাবৃত্তি করুন।

```text
 messages
 +-----------------------------------------------------------+
 | user       "Is it warmer in Dhaka or in Sylhet?"          |
 | assistant  tool_use id=a weather(Dhaka)                   |  একটি রেসপন্স,
 |            tool_use id=b weather(Sylhet)                  |  দুটি কল
 | user       tool_result for a: "31"                        |  একটি message,
 |            tool_result for b: "ERROR: station offline"    |  দুটি result
 | assistant  tool_use id=c weather(Sylhet, source=backup)   |  মডেল সাড়া দেয়
 | user       tool_result for c: "24"                        |
 | assistant  "Dhaka is warmer: 31 against 24 degrees."      |  end_turn
 +-----------------------------------------------------------+
```

**id** গুলোই সবকিছু একসাথে ধরে রাখে। একটি result বলে সে কোন কলের উত্তর, তাই কলগুলো যেকোনো ক্রমে শেষ হতে পারে।

**Parallel call** স্বাধীন হলে সময় বাঁচায়। দুটি আবহাওয়ার রিকোয়েস্ট একসাথে চলতে পারে। "ফাইল লেখো" আর "টেস্ট চালাও" পারে না। API
আপনার হয়ে এটা ঠিক করে দেয় না। ঠিক করে আপনার কোড, কারণ কোন tool-এর side effect আছে তা শুধু আপনার কোডই জানে।

**ব্যর্থতাও একটি observation।** কোনো tool exception দিলে তা ধরুন এবং মেসেজটি error result হিসেবে ফেরত দিন। ডায়াগ্রামে মডেল
"station offline" পড়ে অন্য source চেষ্টা করে। ক্র্যাশ হলে সমাধানের এক ধাপ আগে রান শেষ হয়ে যেত।

**প্রতিটি রান একটি কারণে শেষ হয়।** প্রতিটি কারণের একটি নাম দিন এবং উত্তরের সাথে রিটার্ন করুন:

| outcome | কলকারীর করণীয় |
|---|---|
| `finished` | উত্তরটি ব্যবহার করুন |
| `turn_limit`, `tool_limit` | আংশিক কাজ দেখান, অনুমতি নিয়ে হয়তো চালিয়ে যান |
| `cut_off` | output limit বাড়িয়ে আবার চেষ্টা করুন |
| `refused` | ব্যবহারকারীকে জানান; একই রিকোয়েস্ট আবার পাঠাবেন না |

## বাস্তব জীবনের উপমা

একজন ডাক্তার একটি রক্ত পরীক্ষা, একটি X-ray এবং পারিবারিক ডাক্তারকে ফোন করতে বললেন। নার্স তিনটিই একসাথে শুরু করেন, কারণ কোনোটির
অন্যটি লাগে না। প্রতিটি ফর্মে রোগীর নম্বর আছে, তাই X-ray আগে ফিরে এলেও কোনো সমস্যা নেই।

আজ ল্যাবরেটরি বন্ধ। নার্স বাড়ি চলে যান না, ফর্মটিও খালি রাখেন না। তিনি লেখেন "ল্যাবরেটরি বন্ধ, কাল সকাল 8টায় খুলবে" এবং তিনটি
ফর্মই একসাথে দেন। তখন ডাক্তার ঠিক করতে পারেন কী করবেন। ফর্ম হারিয়ে যাওয়া হতো সবচেয়ে খারাপ, কারণ ডাক্তার সেটির জন্য অপেক্ষা
করতেন।

## কোড উদাহরণ

```python
from concurrent.futures import ThreadPoolExecutor

def weather(city, source="main"):
    if city == "Sylhet" and source == "main":
        raise ConnectionError("station offline, try source='backup'")
    return {"Dhaka": "31", "Sylhet": "24"}[city]

TOOLS = {"weather": weather}
READ_ONLY = {"weather"}                      # only these may run at the same time

def call(name, id, **args):
    return {"type": "tool_use", "id": id, "name": name, "input": args}

SCRIPT = [                                   # the scripted model: one reply for each turn
    ("tool_use", [call("weather", "a", city="Dhaka"), call("weather", "b", city="Sylhet")]),
    ("tool_use", [call("weather", "c", city="Sylhet", source="backup")]),
    ("end_turn", [{"type": "text", "text": "Dhaka is warmer: 31 against 24 degrees."}]),
]

def run_one(block):
    try:
        if block["name"] not in TOOLS:
            raise LookupError(f"unknown tool {block['name']}, available: {', '.join(TOOLS)}")
        content, failed = TOOLS[block["name"]](**block["input"]), False
    except Exception as e:                   # a failure becomes an observation
        content, failed = f"{type(e).__name__}: {e}", True
    return {"type": "tool_result", "tool_use_id": block["id"], "content": content, "is_error": failed}

def run_all(blocks):
    if all(b["name"] in READ_ONLY for b in blocks):
        with ThreadPoolExecutor(max_workers=4) as pool:
            return list(pool.map(run_one, blocks))      # map keeps the order of the calls
    return [run_one(b) for b in blocks]

def run_agent(question, script, max_turns=5, max_tool_calls=10):
    messages, used = [{"role": "user", "content": question}], 0
    for turn in range(max_turns):
        stop_reason, content = script[turn]                       # a real model call goes here
        messages.append({"role": "assistant", "content": content})
        if stop_reason != "tool_use":
            text = "".join(b["text"] for b in content if b["type"] == "text")
            outcome = {"end_turn": "finished", "max_tokens": "cut_off", "refusal": "refused"}.get(stop_reason, stop_reason)
            return outcome, text, messages
        blocks = [b for b in content if b["type"] == "tool_use"]
        if used + len(blocks) > max_tool_calls:
            return "tool_limit", "", messages
        used += len(blocks)
        results = run_all(blocks)
        for r in results:
            print(f"turn {turn + 1}: {r['tool_use_id']} -> {r['content']}")
        messages.append({"role": "user", "content": results})     # all results in one message
    return "turn_limit", "", messages

for limits in ({}, {"max_turns": 2}):
    outcome, text, messages = run_agent("Is it warmer in Dhaka or in Sylhet?", SCRIPT, **limits)
    print("outcome:", outcome, "|", text or "(no answer)", "|", len(messages), "messages\n")
```

Anthropic SDK-তে script-এর লাইনটি একটি আসল কল হয়ে যায়, বাকিটা প্রায় একই থাকে:

```python norun
response = client.messages.create(model="claude-opus-5-6", max_tokens=16000, tools=tools, messages=messages)
messages.append({"role": "assistant", "content": response.content})      # unchanged, with every block
if response.stop_reason == "tool_use":
    results = [
        {"type": "tool_result", "tool_use_id": b.id, "content": execute(b.name, b.input)}
        for b in response.content if b.type == "tool_use"
    ]
    messages.append({"role": "user", "content": results})
```

SDK-তে একটি *tool runner*-ও আছে যা এই লুপটি আপনার হয়ে লেখে। অন্য provider রা ভিন্ন নাম ব্যবহার করে, যেমন result-এর জন্য আলাদা
একটি `tool` role, কিন্তু ধাপগুলো একই।

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম রেসপন্সে দুটি কল। দুটি tool-ই শুধু পড়ে, তাই `run_all` সেগুলো thread-এ চালায়। `pool.map` কলের ক্রম অনুযায়ী result রিটার্ন করে।
2. Sylhet ব্যর্থ হয়। `run_one` exception টি ধরে, আর টেক্সটে backup source-এর একটি ইঙ্গিত থাকে।
3. দুটি result **একটি** user message-এ যায়। কলওয়ালা assistant message টি ঠিক তার আগে থাকে।
4. turn 2-তে মডেল ইঙ্গিতটি কাজে লাগায়। error টি তার কাছে পৌঁছেছিল বলেই এটা সম্ভব হলো।
5. turn 3-এ stop reason `end_turn`, আর লুপ টেক্সটসহ `finished` রিটার্ন করে।
6. দ্বিতীয় রানের limit দুই turn। এটি অনুমান নয়, `turn_limit` এবং message গুলো রিটার্ন করে। চাইলে এই message গুলো সেভ করে পরে
   চালিয়ে যেতে পারতেন।
7. tool call-এর limit যাচাই হয় tool চালানোর **আগে**। একটি রেসপন্সই অনেক কল চাইতে পারে, তাই শুধু turn-এর limit যথেষ্ট নয়।

## আরেকটি উদাহরণ

শুধু turn-ই শেষ হয়ে যায় না। এখানে limit হলো একটি **token budget**, আর থেমে যাওয়া রান শুরু থেকে আবার না চালিয়ে সেভ করা state
থেকে পরে **চালিয়ে যাওয়া** হয়। scripted রেসপন্সগুলো নিজেদের token সংখ্যা সাথে রাখে।

```python
REPLIES = [(400, "search"), (700, "read"), (900, "read"), (300, "done")]

def run(state, budget):
    while state["turn"] < len(REPLIES):
        cost, action = REPLIES[state["turn"]]
        if state["spent"] >= budget:            # checked BEFORE the next model call
            return "budget_limit"
        state["spent"] += cost
        state["turn"] += 1
        if action == "done":
            return "finished"
        state["log"].append(f"{action}#{state['turn']}")
    return "turn_limit"

state = {"turn": 0, "spent": 0, "log": []}
outcome = run(state, budget=1500)
print(outcome, state["spent"], state["log"])

outcome = run(state, budget=3000)               # a person allowed more
print(outcome, state["spent"], state["log"])
```

এখানে নতুন যা আছে:

* রানের যা যা লাগে সব `state`-এ আছে। তাই এটি থামতে পারে এবং কোনো tool আবার না চালিয়ে চালিয়ে যেতে পারে।
* budget যাচাই হয় কলের আগে। শেষ কলটি তবুও আপনাকে সীমার বাইরে নিতে পারে, তাই প্রতিটি রেসপন্সের আকারও সীমিত না করলে budget একটি
  নরম ছাদ মাত্র।
* `budget_limit` একটি আলাদা outcome, তাই কলকারী জানে সমাধান হলো আরও budget চাওয়া, নতুন prompt নয়।
* আউটপুট: `budget_limit 2000 ['search#1', 'read#2', 'read#3']`, তারপর
  `finished 2300 ['search#1', 'read#2', 'read#3']`।

## সাধারণ ভুলগুলো

* **শুধু প্রথম tool call সামলানো।** রেসপন্সের সব block ঘুরে দেখুন।
* **টেক্সট থেকে assistant message নতুন করে বানানো।** tool call ও অন্য block হারিয়ে যায়, আর পরের রিকোয়েস্ট মেলে না। content যেমন
  পেয়েছেন তেমনই যোগ করুন।
* **stop reason `tool_use` না হলেও tool চালানো।** রেসপন্স কেটে গেলে শেষ কলটি অসম্পূর্ণ হতে পারে।
* **পুরো লুপ ঘিরে exception ধরা।** তাহলে একটি ভাঙা tool পুরো রান শেষ করে দেয়। প্রতিটি tool ঘিরে ধরুন।
* **মডেলকে কাঁচা traceback দেখানো।** সেগুলো লম্বা, আর তাতে path বা secret থাকতে পারে। type ও একটি সাহায্যকারী বাক্য পাঠান, আর
  traceback আপনার log-এ রাখুন।
* **অনন্তকাল অপেক্ষা করা।** প্রতিটি নেটওয়ার্ক tool-কে তার নিজস্ব timeout দিন।

## নিজে চেষ্টা করুন

প্রথম উদাহরণ নিয়ে তিনটি ছোট অনুশীলন।

1. **নেই এমন tool।** দ্বিতীয় রেসপন্সের কলে নাম দিন `wether`। turn 2-এর লাইনটি দেখুন। *প্রত্যাশিত:* একটি `LookupError` যা `weather`-কে
   available হিসেবে দেখায়, এবং প্রথম রান তবুও `finished` দিয়ে শেষ হয়।
2. **tool-এর সীমা কমান।** `run_agent` চালান `max_tool_calls=2` দিয়ে। *প্রত্যাশিত:* `outcome: tool_limit`, এবং শুধু turn 1-এর দুটি
   কলের result প্রিন্ট হয়।
3. **কাটা রেসপন্স সামলান।** এমন একটি script যোগ করুন যার প্রথম রেসপন্সের stop reason `max_tokens` এবং একটি text block আছে, তারপর
   চালান। *প্রত্যাশিত:* `outcome: cut_off`, 2টি message সহ।

কোনো রান অদ্ভুত আচরণ করলে messages লিস্টটি প্রিন্ট করুন; লুপের বাগ সাধারণত result ছাড়া একটি কল হিসেবে চোখে পড়ে।

## ছোট অ্যাসাইনমেন্ট

উদাহরণে `save_note(text)` নামে একটি tool যোগ করুন, যা টেক্সটটি একটি লিস্টে যোগ করে। একে `READ_ONLY`-তে রাখবেন না। এমন একটি script
লিখুন যেখানে মডেল একই রেসপন্সে `weather` ও `save_note` চায়, এবং যাচাই করুন যে সেগুলো একটির পর একটি চলে। তারপর এমন একটি script
লিখুন যার প্রথম রেসপন্সে এগারোটি tool চাওয়া হয়। কোন outcome পান, আর কোনো tool কি চলেছে?

## সারসংক্ষেপ

* একটি turn হলো একটি মডেল কল এবং সে যত tool চেয়েছে সবগুলোর result।
* assistant-এর block অপরিবর্তিত রাখুন এবং প্রতিটি কলের id দিয়ে উত্তর দিন, সব এক message-এ।
* কল গুলো স্বাধীন এবং শুধু পড়ে তখনই parallel চালান।
* ব্যর্থতাকে error result হিসেবে মডেলকে ফেরত দিন। turn ও tool call দুটোই সীমিত করুন।
* রান যত ভাবে শেষ হতে পারে সবগুলোর নাম দিন, আর অসম্পূর্ণ রানকে কখনো উত্তর হিসেবে দেখাবেন না।
