---
title: এজেন্ট আর্কিটেকচার প্যাটার্ন
summary: LLM সিস্টেমের জন্য সিদ্ধান্ত নেওয়ার গাইড - single call, chain, router, parallel, evaluator loop, agent এবং worker সহ orchestrator - সাথে প্রতিটি এজেন্টের দরকারি production লেয়ারগুলো (gate, run store, trace, evaluation)।
---
# এজেন্ট আর্কিটেকচার প্যাটার্ন

language model কল করে এমন কোনো সিস্টেম ডিজাইন বা রিভিউ করার সময় এই পেজটি ব্যবহার করুন। এটি দুটি প্রশ্নের উত্তর দেয়:
**এই সমস্যার জন্য কোন আকৃতি দরকার**, এবং আসল ব্যবহারকারীরা এর উপর নির্ভর করার আগে **মডেলের চারপাশে কোন লেয়ারগুলো থাকতেই
হবে**।

## 1. যেটি কাজ করে এমন সবচেয়ে সরল আকৃতিটি বেছে নিন

```text
 একটি ভালো prompt দিয়েই কি হয়?  -- হ্যাঁ --> SINGLE CALL
        | না
 ধাপগুলো কি লিখে ফেলতে পারেন?  -- হ্যাঁ --> WORKFLOW  (chain, route, parallel, evaluator loop)
        | না, ধাপগুলো কী পাওয়া যায় তার উপর নির্ভর করে
 সব পড়ার বিষয় কি এক context এ ধরে?  -- হ্যাঁ --> অল্প কিছু ভালো tool সহ ONE AGENT
        | না, এবং অংশগুলো একে অপরের থেকে স্বাধীন
        +--> WORKERS সহ ORCHESTRATOR
```

শুধু তখনই এক ধাপ নিচে নামুন যখন পরিমাপে দেখা যায় সরল আকৃতিটি যথেষ্ট ভালো নয়। প্রতিটি ধাপ নিচে নামলে খরচ বাড়ে, সময় বেশি
লাগে এবং টেস্ট করা কঠিন হয়।

## 2. এক নজরে প্যাটার্নগুলো

| প্যাটার্ন | পথ কে বেছে নেয় | কিসের জন্য ভালো | প্রধান ঝুঁকি | প্রথমে যে guard যোগ করবেন |
|---|---|---|---|---|
| Single call | কোড | classify, extract, rewrite | অবৈধ আউটপুট | schema check এবং একবার retry |
| Chain | কোড | নির্দিষ্ট ধাপ, যেমন আগে outline তারপর লেখা | শুরুর একটি ভুল ছড়িয়ে পড়ে | ধাপগুলোর মাঝে gate |
| Router | কোড, মডেলের দেওয়া label ব্যবহার করে | মিশ্র ধরনের ইনপুট | ভুল বা অজানা label | label এর নির্দিষ্ট তালিকা, ডিফল্ট পথ |
| Parallel | কোড | স্বাধীন যাচাই, voting | আংশিক ব্যর্থতা | অনুপস্থিত ফলাফলের জন্য নিয়ম |
| Evaluator loop | কোড | মানের স্পষ্ট নিয়ম আছে এমন আউটপুট | কখনোই সন্তুষ্ট না হওয়া | round limit, সেরাটি রেখে দিন |
| Agent | মডেল | খোলা ধরনের কাজ, অনুসন্ধান, coding | এলোমেলো ঘোরা, side effect | limit, gate, trace |
| Orchestrator এবং worker | মডেল | বিস্তৃত গবেষণা, বড় রিভিউ | খরচ, তথ্য হারিয়ে যাওয়া | brief template, শেয়ার করা budget |

প্যাটার্নগুলো ভালোভাবে একসাথে মেলানো যায়। একটি প্রচলিত production ডিজাইন হলো সামনে একটি **router**, বেশি আসা কেসগুলোর জন্য
সস্তা **chain**, আর বাকিগুলোর জন্য একটি **agent**।

## 3. একটি production এজেন্টের রেফারেন্স আর্কিটেকচার

```text
          users / other systems
                   |
                [ API ]  authentication, run id at once
                   |
                [ QUEUE ]
                   |
    +--------------v---------------------------------------------+
    | WORKER                                                     |
    |   context builder --> MODEL INTERFACE --> provider or local|
    |        ^                    |                              |
    |        |              tool call (untrusted)                |
    |        |                    v                              |
    |        |     [ GATE ] validate, identity, policy, limits   |
    |        |        | auto       | ask            | never       |
    |        |        v            v                v            |
    |        +----- TOOLS     APPROVAL queue     error result    |
    +--------|------------|-----------------|--------------------+
             v            v                 v
        [ RUN STORE: runs, decisions, results, approvals ]
             |                    |
        [ TRACES ]         [ EVALUATIONS ] --> release decision
```

| লেয়ার | এর কাজ | নিয়ম |
|---|---|---|
| Context builder | মডেল কী দেখবে তা বেছে নেওয়া | স্থির কনটেন্ট আগে, বদলায় এমন কনটেন্ট শেষে |
| Model interface | provider কে আড়াল করা | টেস্টের জন্য একটি scripted model এখানে বসতে পারতে হবে |
| Gate | অনুমতি দেওয়া, জিজ্ঞেস করা বা প্রত্যাখ্যান | সাধারণ কোড, কোনো মডেল নয়, প্রতিটি tool এ যাওয়ার একটিই পথ |
| Tools | আসল কাজ করা | ছোট, typed, স্পষ্ট error, idempotent action |
| Run store | প্রতিটি ধাপ মনে রাখা | action এর আগে সিদ্ধান্ত এবং পরে ফলাফল সেভ করুন |
| Traces | একটি run ব্যাখ্যা করা | masked, structured, run id দিয়ে যুক্ত |
| Evaluations | ভার্সন তুলনা করা | একই task, নতুন state, কয়েকবার trial |

## 4. ডিজাইন নমনীয় রাখে এমন interface

```python
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class ToolCall:
    name: str
    args: dict

@dataclass(frozen=True)
class Reply:
    text: str = ""
    call: ToolCall | None = None
    tokens: int = 0

class Model(Protocol):
    def next(self, history: list) -> Reply: ...

class ScriptedModel:
    """Fits the same interface as a real provider. Used in tests and offline work."""
    def __init__(self, replies):
        self.replies = list(replies)

    def next(self, history):
        return self.replies[len(history)]

def run(model: Model, tools: dict, max_steps: int = 5):
    history = []
    for _ in range(max_steps):
        reply = model.next(history)
        if reply.call is None:
            return reply.text, "finished", len(history)
        tool = tools.get(reply.call.name)          # the gate belongs here
        result = tool(**reply.call.args) if tool else f"unknown tool {reply.call.name}"
        history.append((reply.call, result))
    return "", "step limit", len(history)

model = ScriptedModel([
    Reply(call=ToolCall("get_order", {"id": 17})),
    Reply(text="Order 17 is packed."),
])
print(run(model, {"get_order": lambda id: "packed"}))
```

লুপটি জানে না সে কোন provider ব্যবহার করছে। এতে তিনটি জিনিস সহজ হয়: offline টেস্ট, মডেল তুলনা, এবং একটি provider এ সমস্যা
হলে fallback।

## 5. ব্যর্থতার ধরন এবং যে লেয়ার সেগুলো আটকায়

| ব্যর্থতা | যা দিয়ে আটকানো হয় |
|---|---|
| অগ্রগতি ছাড়া লুপ ঘোরা | step limit, বারবার একই কল শনাক্ত করা |
| অবৈধ বা বানানো আর্গুমেন্ট | gate এ validation, সহায়ক error ফলাফল |
| email বা web page এ লুকানো নির্দেশ | least privilege, session থেকে identity, বাইরের কনটেন্ট পড়ার পর অধিকার কমিয়ে দেওয়া |
| timeout এর পর একই payment দুইবার | প্রথম চেষ্টার আগেই সেভ করা idempotency key |
| run এর মাঝখানে worker restart | run store, সেভ করা ধাপ থেকে resume |
| মানুষ অনুমোদন দিয়েছিলেন অন্য কিছুর | নির্দিষ্ট আর্গুমেন্টের সাথে বাঁধা approval, একবার ব্যবহারযোগ্য, মেয়াদসহ |
| নতুন prompt আগের চেয়ে খারাপ | evaluation তুলনা, ধাপে ধাপে rollout, rollback |
| অপ্রত্যাশিত বিল | প্রতি run ও প্রতিদিনের token ও টাকার limit |
| কেন ঘটল কেউ জানে না | ভার্সন, সিদ্ধান্ত ও ফলাফলসহ trace |

## 6. ডিজাইন রিভিউয়ের প্রশ্ন

1. মডেল তার tool গুলো দিয়ে সবচেয়ে খারাপ যা করা সম্ভব তা করলে কী হবে? কে থামাবে?
2. context এর কোন লেখাটি অচেনা কেউ লিখেছে?
3. tool call এর প্রতিটি id কোথা থেকে আসে: session থেকে নাকি মডেল থেকে?
4. কোনো action এর ঠিক পরেই প্রসেস থেমে গেলে এরপর কী হয়?
5. কোন সংখ্যাটি বলে দেবে যে গতকালের পরিবর্তনটি আসলেই উন্নতি?
6. রাত তিনটায় কেউ এজেন্টটিকে কীভাবে থামাবে?

টিম যদি এর কোনো একটি প্রশ্নের উত্তর দিতে না পারে, সেটিই পরবর্তী কাজ।

## 7. সতর্কসংকেত (smell)

| Smell | ভালো বিকল্প |
|---|---|
| "জিজ্ঞেস না করে কখনো payment করবে না" জাতীয় নিয়ম শুধু prompt এই আছে | gate এ একটি নিয়ম |
| পদবিওয়ালা দশটি এজেন্ট একে অপরকে মেসেজ পাঠাচ্ছে | একটি এজেন্ট, অথবা আলাদা আলাদা এলাকার worker |
| এক তালিকায় চল্লিশটি tool | শুধু এই route এর tool গুলো |
| write access সহ `run_sql(query)` এর মতো একটি সাধারণ tool | সংকীর্ণ tool, read-only connection |
| production ডেটাবেসে সরাসরি prompt এডিট করা | ভার্সন করা ফাইল, evaluation, rollout |
| "কোনো exception হয়নি" দিয়ে সাফল্য মাপা | চূড়ান্ত state যাচাই করে এমন grader |

## 8. সারসংক্ষেপ

* একটি কল দিয়ে শুরু করুন, তারপর workflow, তারপর একটি এজেন্ট, তারপর একাধিক এজেন্ট।
* মডেল প্রস্তাব দেয় আর কোড সিদ্ধান্ত নেয়: সব tool এর সামনে একটি gate রাখুন।
* সিদ্ধান্ত ও ফলাফল সেভ করুন, যাতে run থামানো, আবার চালু করা এবং ব্যাখ্যা করা যায়।
* প্রমাণ দেখে release করুন, আর সবসময় দ্রুত আগের অবস্থায় ফেরার উপায় এবং একটি off switch রাখুন।
