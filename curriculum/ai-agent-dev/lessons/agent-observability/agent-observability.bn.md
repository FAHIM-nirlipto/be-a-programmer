---
title: "Agent-এর Tracing ও Debugging"
objectives:
  - trace, span ও attribute ব্যাখ্যা করা, এবং একটি agent রানের span tree আঁকা।
  - এলোমেলো print লাইনের বদলে মডেল কল ও tool call গোছানো event হিসেবে রেকর্ড করা।
  - শুধু শেষ error নয়, রান প্রথম যে ধাপে ভুল পথে গেল সেটি খুঁজে বের করা।
  - trace সংরক্ষণের আগে কী কী mask করতে হবে তা ঠিক করা।
quiz:
  - question: span কী?
    options:
      - "একটি রিকোয়েস্টে সর্বোচ্চ কত token থাকতে পারে"
      - "পুরো conversation-এর একটি কপি, রানের শেষে সেভ করা যাতে পরে আবার পড়া যায়"
      - "একটি trace-এর ভেতরে সময় মাপা একটি কাজ, যেমন একটি tool call, যার শুরু, শেষ ও attribute আছে"
      - "API থেকে আসা একটি error মেসেজ"
    explanation: span-গুলো একটি tree বানায়। একটি রানের পুরো tree-টিই trace।
  - question: একটি রান ধাপ 6-এ ভুল refund দিল। ধাপ 2 একটি খালি customer record রিটার্ন করেছিল এবং কেউ খেয়াল করেনি। কোথায় ঠিক করবেন?
    options:
      - "ধাপ 2-তে, যেখানে data প্রথম ভুল হলো, এবং খালি record-এর জন্য একটি যাচাই যোগ করব"
      - "ধাপ 6-এ, কারণ সেখানেই ভুল refund পাঠানো হয়েছে এবং গ্রাহক সেখানেই খেয়াল করেছেন"
      - "চূড়ান্ত message-এ, যাতে কম নিশ্চিত শোনায়"
    explanation: পরের ধাপগুলো খারাপ ইনপুট নিয়ে কাজ করেছে। প্রথম যে ধাপের আউটপুট যা হওয়া উচিত ছিল তা হয়নি সেটি খুঁজুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: agent span 900 ms নিয়েছে এবং তার child-গুলো 750 ms। বাকি 150 ms কলগুলোর মাঝে আপনার নিজের কোডে খরচ হয়েছে।
  - question: কোন মানটি কখনো যেমন আছে তেমন trace-এ লেখা উচিত নয়?
    options:
      - "tool-এর নাম"
      - "ইনপুট token-এর সংখ্যা"
      - "stop reason"
      - "একটি tool রিকোয়েস্টের Authorization header"
    explanation: trace অনেকে পড়ে এবং অনেকদিন রাখা হয়। সংরক্ষণের আগে secret ও ব্যক্তিগত data mask করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: তৃতীয় ও চতুর্থ কল আগে দেখা, তাই again হলো 2। set-এ আছে শুধু দুটি ভিন্ন মান।
  - question: একটি release-এর পর error rate দ্বিগুণ হলো। কারণ খুঁজতে কোনটি সবচেয়ে বেশি সাহায্য করবে?
    options:
      - "নতুন সংস্করণের কিছু ব্যর্থ trace পড়ে প্রথম অযৌক্তিক ধাপটি খুঁজে বের করা"
      - "error rate-এর chart আরও বেশিক্ষণ দেখা"
      - "পুরনো trace মুছে ফেলা যাতে শুধু নতুন data থাকে"
      - "প্রতিটি রানের শুধু চূড়ান্ত উত্তর প্রিন্ট করা"
    explanation: metric বলে কিছু একটা ভুল হয়েছে। trace দেখায় মডেল কী দেখেছে ও কী করেছে, তাই কেন হলো সেটা জানা যায়।
exercise:
  prompt: >
    প্রতি event-এর জন্য key sort করা একটি করে JSON অবজেক্ট প্রিন্ট করুন, এবং `SECRET`-এ থাকা প্রতিটি key-এর মান `***` দিয়ে
    বদলে দিন।
  hint: comprehension দিয়ে একটি নতুন dictionary বানান, তারপর sort_keys=True সহ json.dumps ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

সাধারণ বাগ সাধারণত আপনাকে একটি stack trace ও লাইন নম্বর দেয়। agent কোনো error ছাড়াই ব্যর্থ হতে পারে। প্রতিটি কল 200 দেয়, কোনো
exception ওঠে না, তবুও গ্রাহক ভুল উত্তর পান। বাগটি থাকে একটি *সিদ্ধান্তে*: মডেল ভুল tool বেছেছে, অথবা একটি অদ্ভুত result পেয়ে
তা বিশ্বাস করেছে।

মডেলের ভেতর দিয়ে আপনি debugger দিয়ে এক ধাপ করে এগোতে পারেন না। যা পারেন তা হলো সে কী দেখল আর কী করল তা রেকর্ড করা, যাতে রানটি
গল্পের মতো পড়া যায়। সেই রেকর্ডকে বলে **trace**।

## সহজ ব্যাখ্যা

একটি **trace** একটি রানের বর্ণনা। এটি **span**-এর একটি tree। প্রতিটি span একটি কাজ, যার আছে নাম, শুরু, শেষ, status এবং কিছু
**attribute** (কাজটি সম্পর্কে তথ্য)।

```text
 trace 7f3a   "Where is my order 17?"                      stop: finished
 |
 agent run  ........................................ 2100 ms
 |-- model call   in=850 out=40  -> tool get_order    700 ms
 |-- tool get_order {"id": 17}                        120 ms   ok
 |-- model call   in=960 out=35  -> tool track        650 ms
 |-- tool track {"code": null}                         30 ms   ok   <-- strange input!
 +-- model call   in=1010 out=60 -> final answer      600 ms
```

trace টি উপর থেকে পড়ুন। কিছুই লাল নয়। কিন্তু `track` কল হয়েছে `null` দিয়ে: order-টির কোনো tracking code ছিল না, তবুও agent
tracking তথ্য চেয়েছে। ওই লাইনটিই বাগ, আর কোনো error মেসেজ এটা দেখাত না।

প্রতিটি **মডেল কলের** জন্য রেকর্ড করুন মডেল id, prompt version, input ও output token, stop reason এবং request id। প্রতিটি
**tool call**-এর জন্য নাম, argument, result-এর সংক্ষিপ্ত রূপ, status ও সময়। **রানের** জন্য ব্যবহারকারীর লক্ষ্য, মোট ধাপ, খরচ
এবং চূড়ান্ত stop reason।

তিনটি শব্দ প্রায়ই গুলিয়ে যায়। *Log* হলো আলাদা আলাদা event। *Metric* হলো সময়ের সাথে সংখ্যা, যেমন error rate। *Trace* একটি রানের
event-গুলোকে যুক্ত করে। metric বলে যে কিছু একটা **ভুল হয়েছে**, আর trace বলে **কেন**।

## বাস্তব জীবনের উপমা

দেরিতে আসা parcel হাতে পেলে tracking page প্রতিটি থামার জায়গা দেখায়: গৃহীত, বাছাই হলো, ট্রাকে উঠল, ভুল শহরে গেল, ফেরত এল। এই
তালিকা ছাড়া আপনি শুধু জানেন "দেরি হয়েছে", আর প্রতিটি office বলে সে নিজের কাজ ঠিকমতো করেছে। তালিকাটি থাকলে আপনি সেই মুহূর্তটি
দেখতে পান যখন parcel ভুল রাস্তায় গেল। শেষ office-টি দোষী নয়। trace হলো একটি সিদ্ধান্তের tracking page।

## কোড উদাহরণ

শুধু standard library দিয়ে বানানো ছোট একটি tracer। কাজ ব্যর্থ হলেও context manager span টি রেকর্ড করে। clock টি একটি counter,
তাই প্রতিবার আউটপুট একই।

```python
import itertools
import json
from contextlib import contextmanager

class Tracer:
    def __init__(self, clock):
        self.clock, self.spans, self.stack = clock, [], []

    @contextmanager
    def span(self, name, **attributes):
        record = {"id": len(self.spans) + 1, "parent": self.stack[-1] if self.stack else None,
                  "name": name, "status": "ok", "attributes": attributes, "start": self.clock()}
        self.spans.append(record)
        self.stack.append(record["id"])
        try:
            yield record["attributes"]           # the caller can add more facts
        except Exception as problem:
            record["status"] = f"error: {problem}"
            raise
        finally:                                 # runs on success and on failure
            record["end"] = self.clock()
            self.stack.pop()

ticks = itertools.count(0, 10)
tracer = Tracer(clock=lambda: next(ticks))

ORDERS = {17: {"status": "packed", "tracking": None}}

def get_order(id):
    return ORDERS[id]

def track(code):
    if code is None:
        raise ValueError("code is empty")
    return "in transit"

TOOLS = {"get_order": get_order, "track": track}
SCRIPT = [("get_order", {"id": 17}), ("track", {"code": None}), ("final", {})]

with tracer.span("agent run", goal="Where is order 17?") as run:
    for tool, args in SCRIPT:
        with tracer.span("model call", prompt_version="v3") as facts:
            facts["decision"] = tool             # known only after the call
        if tool == "final":
            run["stop_reason"] = "finished"
            break
        try:
            with tracer.span(f"tool {tool}", args=args) as facts:
                facts["result"] = str(TOOLS[tool](**args))[:60]
        except (ValueError, KeyError):
            pass                                 # a real loop sends the error to the model

def show(parent=None, depth=0):
    for s in tracer.spans:
        if s["parent"] == parent:
            print("  " * depth + f"{s['name']} [{s['end'] - s['start']}ms] {s['status']}"
                  f" {json.dumps(s['attributes'])}")
            show(s["id"], depth + 1)

show()
```

## ধাপে ধাপে বিশ্লেষণ

1. `span` একটি context manager। `yield`-এর আগের কোড কাজের শুরুতে চলে, আর `finally` চলে শেষে, **exception-এর পরেও**। শেষ ছাড়া
   span ভাঙা trace-এর একটি সাধারণ কারণ।
2. `stack`-এ খোলা span-গুলো থাকে। একদম উপরের span টি পরেরটির parent, আর এভাবেই tree তৈরি হয়।
3. `yield record["attributes"]` caller-কে এমন তথ্য যোগ করতে দেয় যা পরে জানা যায়, যেমন সিদ্ধান্ত বা token সংখ্যা।
4. result কেটে 60 অক্ষর করা হয়। trace-এ একটি ধাপ বোঝার মতো যথেষ্ট থাকা উচিত, পুরো document কপি করা নয়।
5. আউটপুটে `tool track` দেখা যায় একটি error এবং `{"code": null}` argument সহ। এবার এক ধাপ উপরে দেখুন: `get_order` রিটার্ন
   করেছিল `tracking: None`। tool-এর result সঠিক ছিল; agent এমন order সামলায়নি যার এখনো কোনো code নেই।
6. রানটি তবুও `finished` দিয়ে শেষ হয়। শুধু ব্যর্থ রান গুনলে আপনি এটি কখনো খুঁজে পাবেন না।

### একটি খারাপ রান পড়া

1. লক্ষ্য ও চূড়ান্ত উত্তরটি পড়ুন। ঠিক কী ভুল?
2. উপর থেকে হাঁটুন। প্রতিটি ধাপে জিজ্ঞেস করুন: *মডেল এখানে যা দেখতে পাচ্ছিল, সে অনুযায়ী এটি কি যুক্তিসঙ্গত কাজ?*
3. **প্রথম** "না"-তে থামুন। তারপর জিজ্ঞেস করুন কেন: তথ্য কি ছিল না, কোনো tool description কি অস্পষ্ট ছিল, নাকি tool result
   বিভ্রান্তিকর ছিল?
4. রানটিকে একটি evaluation task বানান, যাতে একই বাগ অলক্ষ্যে ফিরে আসতে না পারে।

### একটি সাধারণ শব্দভাণ্ডার

OpenTelemetry হলো trace-এর একটি প্রচলিত open standard, এবং এতে generative AI-এর জন্য convention আছে। সেগুলো
`gen_ai.operation.name`, `gen_ai.agent.name` ও `gen_ai.tool.name`-এর মতো নাম ঠিক করে দেয়। এই লেসন লেখার সময় (December 2026)
convention-গুলোর status তখনো *Development*, তাই নাম বদলাতে পারে। span-এর কোড একটি ছোট module-এ রাখুন, যাতে একটি field-এর নাম এক
জায়গায় বদলালেই হয়।

## আরেকটি উদাহরণ

একটি trace একটি রান ব্যাখ্যা করে। অনেক সেভ করা রান থাকলে আপনি prompt version তুলনা করতে পারেন এবং এমন pattern খুঁজে পান যা একটি
রানে কেউ দেখে না, যেমন একটি agent যে একই tool call বারবার করে।

```python
# Saved runs, made short: (run id, prompt version, tool calls, final status)
RUNS = [
    ("r1", "v3", [("get_order", 17), ("track", "BD9")], "finished"),
    ("r2", "v3", [("get_order", 18), ("track", "BD4")], "finished"),
    ("r3", "v4", [("get_order", 17), ("get_order", 17), ("get_order", 17)], "turn_limit"),
    ("r4", "v4", [("get_order", 19), ("track", "BD7")], "finished"),
    ("r5", "v4", [("search", "refund"), ("search", "refund")], "finished"),
]

def repeated(calls):
    seen, again = set(), 0
    for call in calls:
        again += call in seen
        seen.add(call)
    return again

report = {}
for run_id, version, calls, status in RUNS:
    row = report.setdefault(version, {"runs": 0, "calls": 0, "not_finished": 0, "loops": []})
    row["runs"] += 1
    row["calls"] += len(calls)
    row["not_finished"] += status != "finished"
    if repeated(calls):
        row["loops"].append(run_id)

for version, row in sorted(report.items()):
    print(f"{version}: {row['runs']} runs, {row['calls'] / row['runs']:.1f} calls per run, "
          f"{row['not_finished']} not finished, repeated calls in {row['loops']}")
```

এখানে নতুন যা আছে:

* এটি trace থেকে বানানো একটি **metric**: অনেক রানের সংখ্যা, একটি field ধরে দল করা। এটি সম্ভব হয়েছে কারণ প্রতিটি রান তার prompt
  version রেকর্ড করেছে।
* tool **এবং** argument দুটিই আগেরটির মতো হলে কলটিকে repeated ধরা হয়।
* রান `r5` শেষ হয়েছে, তাই status ভালো দেখায়, কিন্তু সে একই search-এর জন্য দুবার খরচ করেছে।
* আউটপুট হলো `v3: 2 runs, 2.0 calls per run, 0 not finished, repeated calls in []` এবং
  `v4: 3 runs, 2.3 calls per run, 1 not finished, repeated calls in ['r3', 'r5']`।

## সাধারণ ভুলগুলো

* **শুধু চূড়ান্ত উত্তর log করা।** আপনি জানেন যে ব্যর্থ হয়েছে, কিন্তু কোথায় তা জানেন না।
* **field-এর বদলে মুক্ত টেক্সট।** `print("calling tool now...")` search বা count করা যায় না। প্রতিবার একই key সহ JSON লিখুন।
* **event জোড়ার মতো কোনো id না থাকা।** একই সময়ে দুজন ব্যবহারকারীর লাইন মিশে যায়। প্রতিটি event-এ একটি run id দিন।
* **trace-এ secret ও ব্যক্তিগত data।** লেখার **আগে** mask করুন। পরে মোছা কঠিন, কারণ কপি থেকে যায়।
* **যে ধাপ ক্র্যাশ করল শুধু সেটি ঠিক করা।** ক্র্যাশ প্রায়ই শুধু সেই জায়গা যেখানে আগের একটি ভুল চোখে পড়ল।
* **সবকিছু চিরকাল রাখা।** একটি সংরক্ষণকাল ঠিক করুন। সব ব্যর্থ রান আর সফল রানের একটি sample রাখুন।

## নিজে চেষ্টা করুন

উপরের দুটি প্রোগ্রাম ব্যবহার করুন।

1. tracer-এর `SCRIPT`-এ `track`-কে `None`-এর বদলে `{"code": "BD9"}` দিয়ে কল করুন। *Expected:* `tool track`-এর status `ok` এবং
   result `in transit`।
2. report-এ `("r6", "v3", [("track", "BD9"), ("track", "BD9")], "finished")` রানটি যোগ করুন। *Expected:* `v3` লাইন দেখায়
   `3 runs` এবং `repeated calls in ['r6']`।
3. প্রতিটি version লাইনের নিচে শেষ না হওয়া run id-গুলো একটি করে লাইনে প্রিন্ট করুন। *Expected:* শুধু `r3`, `v4`-এর নিচে।

কোনো সংখ্যা অদ্ভুত লাগলে তার পেছনের একটি রান খুলে trace পড়ুন।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটি বাড়ান। প্রতিটি মডেল কলে `input_tokens` ও `output_tokens` যোগ করুন এবং সংখ্যাগুলো বানিয়ে নিন। তারপর `summary()` নামে
একটি ফাংশন লিখুন যা মডেল কল, tool call ও tool error-এর সংখ্যা, মোট token এবং সবচেয়ে ধীর span প্রিন্ট করে। শেষে একটি নিয়ম যোগ
করুন: কোনো tool argument `None` হলে status ok থাকলেও `suspicious: <tool>` প্রিন্ট করুন।

## সারসংক্ষেপ

* trace হলো একটি রানের span tree; প্রতিটি span-এর সময়, status ও attribute আছে।
* agent কোনো error ছাড়াই ব্যর্থ হতে পারে, তাই শুধু exception নয়, সিদ্ধান্ত, argument ও result রেকর্ড করুন।
* উপর থেকে পড়ুন এবং প্রথম অযৌক্তিক ধাপটি খুঁজুন।
* গোছানো field ও run id ব্যবহার করুন, আর কিছু সংরক্ষণের আগে secret mask করুন।
* প্রতিটি খারাপ trace-এর একটি evaluation task হওয়া উচিত।
