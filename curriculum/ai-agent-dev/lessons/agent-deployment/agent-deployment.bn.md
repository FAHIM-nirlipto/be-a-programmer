---
title: "Agent Ship করা: Durable Run, Version ও Rollout"
objectives:
  - লম্বা agent রান কেন web রিকোয়েস্টের ভেতরে নয়, worker সহ একটি queue-তে থাকা উচিত তা ব্যাখ্যা করা।
  - প্রতিটি শেষ হওয়া ধাপ সেভ করা, যাতে ক্র্যাশ হওয়া রান action না দোহরিয়ে চলতে পারে।
  - prompt, tool, মডেল ও limit একটি version হিসেবে release করা, যা roll back করা যায়।
  - নতুন version আগে অল্প কিছু ব্যবহারকারীর কাছে পাঠানো, এবং পরিষ্কার নিয়মে তা থামানো।
  - আসল ব্যবহারকারীরা agent-এর উপর নির্ভর করার আগে একটি launch checklist ব্যবহার করা।
quiz:
  - question: তিন মিনিটের একটি রান একটিমাত্র web রিকোয়েস্টের ভেতরে হওয়া উচিত নয় কেন?
    options:
      - "কারণ পাইথন তিন মিনিট চলতে পারে না"
      - "কারণ browser, proxy বা কোনো deployment connection কেটে দিতে পারে, আর কাজটি হারিয়ে যায়"
      - "কারণ মডেল শুধু ছোট রিকোয়েস্টের উত্তর দেয়, তাই লম্বা রানকে অনেক ছোট prompt-এ ভাগ করতে হয়"
      - "কারণ queue মডেলকে দ্রুত করে"
    explanation: কাজটি গ্রহণ করুন, সাথে সাথে একটি run id ফেরত দিন এবং worker-কে কাজটি করতে দিন। ব্যবহারকারী status অনুসরণ করতে পারেন।
  - question: 6 ধাপের মধ্যে ধাপ 3-এর পর একটি worker ক্র্যাশ করল। অন্য worker যাতে নিরাপদে চালিয়ে যেতে পারে সেজন্য কী জমা রাখতে হবে?
    options:
      - "শুধু চূড়ান্ত উত্তর"
      - "ব্যবহৃত token-এর সংখ্যা"
      - "প্রতিটি শেষ হওয়া ধাপ তার result সহ, ধাপ শেষ হওয়ামাত্র সেভ করা"
      - "worker-এর পাইথন source code"
    explanation: নতুন worker সেভ করা ধাপ থেকে history আবার গড়ে ধাপ 4 থেকে চালায়, action 1 থেকে 3 না দোহরিয়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: ভাগশেষগুলো হলো 7, 42, 5, 30 ও 99। শুধু 7 ও 5 হলো 10-এর কম। একই ব্যবহারকারী সবসময় একই উত্তর পান।
  - question: একটি agent version-এর মধ্যে কী কী পড়ে?
    options:
      - "prompt, tool definition, model id ও limit, সব একসাথে"
      - "শুধু web page-এর Git commit"
      - "শুধু prompt, কারণ tool, মডেল ও limit খুব কম বদলায়"
    explanation: আচরণ নির্ভর করে সবগুলোর উপর। আলাদা আলাদা বদলালে কোন খারাপ রান কোন সমন্বয় ব্যবহার করেছিল তা বলা যায় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: setdefault শুধু key না থাকলে মান রাখে, তাই run-1 যে version দিয়ে শুরু করেছিল সেটিই রাখে।
  - question: প্রতি রিকোয়েস্টে random সংখ্যার বদলে user id-র hash দিয়ে rollout-এর ব্যবহারকারী কেন বাছবেন?
    options:
      - "hash মডেলকে দ্রুত উত্তর দিতে সাহায্য করে"
      - "একজন ব্যবহারকারী একটি version-এই থাকেন, তাই অভিজ্ঞতা সামঞ্জস্যপূর্ণ হয় এবং দুই দল তুলনা করা যায়"
      - "random সংখ্যা দিয়ে শতকরা হার বানানো যায় না"
      - "hash ব্যবহারকারীকে trace থেকে লুকায়"
    explanation: প্রতি রিকোয়েস্টে নতুন random বাছাই একজন মানুষের জন্য দুই version মিশিয়ে দিত এবং খারাপ ফল ব্যাখ্যা করা কঠিন করত।
exercise:
  prompt: >
    দুই ধাপের পর প্রোগ্রামটির worker হারিয়ে গেছে। শেষ হওয়া ধাপ বাদ দিতে `saved` ব্যবহার করুন। সেভ করা ধাপের জন্য `skip <step>` আর
    অন্যগুলোর জন্য `run <step>` প্রিন্ট করুন।
  hint: প্রিন্ট করার আগে যাচাই করুন ধাপের নামটি saved-এর key কি না।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার laptop-এ agent একবার চলে, আপনি দেখেন, ব্যর্থ হলে আবার শুরু করেন। production-এ কেউ দেখে না। server restart হয়, একসাথে দুইশো
ব্যবহারকারী আসেন, কেউ পরের দিন সকালে একটি action অনুমোদন করেন, আর prompt-এর ছোট একটি পরিবর্তন একই সময়ে সবাইকে প্রভাবিত করে।

এই শেষ মডিউল আপনার agent-কে একটি service বানায়। এর বেশিরভাগই সাধারণ software engineering, সাথে একটি নতুন বাস্তবতা: একটি **রান**
লম্বা, এতে টাকা খরচ হয় এবং side effect আছে, তাই এটি হারানো বা দোহরানো দুটোই গুরুতর।

## সহজ ব্যাখ্যা

```text
  user --> [ API ] -- run id at once --> user can follow the status
              |
              v
          [ QUEUE ] --> [ WORKER ] --> model API
                             |    \--> tools (behind the gate)
                             v
                     [ RUN STORE ]   step 1 done, step 2 done, waiting for approval ...
                             |
          crash or restart?  +--> another worker reads the steps and continues
```

চারটি ধারণা:

1. **Queue ও worker।** web রিকোয়েস্ট শুধু একটি রান তৈরি করে তার id ফেরত দেয়। worker-রা queue থেকে রান নেয়। একসাথে কতটা কাজ হবে
   তা worker-এর সংখ্যা সীমিত করে, যা আপনার rate limit ও budget-ও রক্ষা করে।
2. **Durable run।** প্রতি ধাপের পর result ডেটাবেসে লিখুন। রান হলো event-এর একটি তালিকা, আর শুরু থেকে সেগুলো পড়ে state আবার গড়া
   যায়। তখন human approval-এর জন্য থামা সহজ: রানটি store-এ অপেক্ষা করে।
3. **সবকিছুর জন্য একটি version।** আচরণ আসে prompt **এবং** tool **এবং** মডেল **এবং** limit থেকে। পুরো প্যাকেজটিকে একটি version নাম
   দিন, এবং প্রতিটি রানে নামটি লিখুন।
4. **ধীর rollout।** নতুন version আগে অল্প কিছু ব্যবহারকারীকে দিন, সংখ্যা তুলনা করুন, তারপর বাড়ান বা ফিরে যান।

## বাস্তব জীবনের উপমা

লম্বা ট্রেন যাত্রায় অনেক চালক থাকেন। প্রতিটি station-এ চালক log book-এ লেখেন: 10:40-এ পৌঁছেছি, দুটি দরজা পরীক্ষা করেছি, পরের
থামা বগুড়া। চালক অসুস্থ হলে পরের জন বই পড়ে শেষ station থেকে চালিয়ে যান। কেউ শুরুতে ফিরে যায় না। আর রেলওয়ের নতুন সময়সূচি হলে
আগে একটি লাইনে পরীক্ষা হয়, পুরনো সময়সূচি drawer-এ থাকে, ফিরে আসার জন্য প্রস্তুত।

## কোড উদাহরণ

SQLite ব্যবহার করা একটি durable run। worker ইচ্ছা করে ক্র্যাশ করে, refund হয়ে যাওয়ার পর কিন্তু ধাপটি সেভ হওয়ার আগে। দ্বিতীয়
worker চালিয়ে যায়।

```python
import json
import sqlite3

VERSION = {"name": "support-v4", "prompt": "prompts/v4.md", "model": "model-a", "max_steps": 8}

PLAN = [("get_order", {"id": 17}), ("refund", {"id": 17, "amount": 50}), ("send_reply", {"text": "Done"})]

db = sqlite3.connect(":memory:")          # a real service uses a database server or a file
db.execute("CREATE TABLE runs (id TEXT PRIMARY KEY, version TEXT, status TEXT)")
db.execute("CREATE TABLE steps (run_id TEXT, no INTEGER, call TEXT, result TEXT, PRIMARY KEY (run_id, no))")

class Tools:
    """Scripted services that remember keys, so a repeated call has no second effect."""
    def __init__(self):
        self.seen, self.effects = {}, []

    def execute(self, name, args, key):
        if key not in self.seen:
            self.effects.append(name)
            self.seen[key] = f"{name} ok"
        return self.seen[key]

class Crash(Exception):
    pass

def decide(history):
    """Scripted model: the next call depends only on the saved history."""
    return PLAN[len(history)] if len(history) < len(PLAN) else None

def work(run_id, tools, worker, crash_after=None):
    rows = db.execute("SELECT call, result FROM steps WHERE run_id = ? ORDER BY no", (run_id,))
    history = rows.fetchall()
    print(f"{worker}: found {len(history)} saved steps")
    while (call := decide(history)) is not None:
        if len(history) >= VERSION["max_steps"]:
            db.execute("UPDATE runs SET status = 'step limit' WHERE id = ?", (run_id,))
            db.commit()
            return
        no, (name, args) = len(history) + 1, call
        result = tools.execute(name, args, key=f"{run_id}:{no}")
        if crash_after == no:
            raise Crash                                  # the action happened, the save did not
        db.execute("INSERT INTO steps VALUES (?, ?, ?, ?)", (run_id, no, json.dumps(call), result))
        db.commit()
        history.append((json.dumps(call), result))
        print(f"{worker}: step {no} {result}")
    db.execute("UPDATE runs SET status = 'finished' WHERE id = ?", (run_id,))
    db.commit()

tools = Tools()
db.execute("INSERT INTO runs VALUES ('run-81', ?, 'running')", (VERSION["name"],))
db.commit()
try:
    work("run-81", tools, "worker A", crash_after=2)
except Crash:
    print("worker A: crashed")
work("run-81", tools, "worker B")
print(db.execute("SELECT * FROM runs").fetchone())
print("real effects:", tools.effects)
```

## ধাপে ধাপে বিশ্লেষণ

1. `VERSION`-এ পুরো recipe আছে। রান এর নাম জমা রাখে, তাই কয়েক মাস পরেও বলা যায় কোন prompt ও মডেল একটি খারাপ উত্তর বানিয়েছিল।
2. `work` সবসময় সেভ করা ধাপ পড়ে শুরু করে। নতুন রান আর চালিয়ে যাওয়া রান একই কোড ব্যবহার করে।
3. Worker A ধাপ 1 সেভ করে। ধাপ 2-তে refund হয়, তারপর সেভের **আগেই** worker মারা যায়। এটি সবচেয়ে খারাপ মুহূর্ত, আর বড় সিস্টেমে
   এটি ঘটবেই।
4. Worker B একটি সেভ করা ধাপ পায়, তাই ধাপ 2 আবার চালায়। key `run-81:2` একই, তাই service পুরনো result ফেরত দেয়, দ্বিতীয় refund
   হয় না। durable ধাপ আর idempotency key একে অন্যকে ছাড়া চলে না।
5. `real effects` প্রতিটি action ঠিক একবার দেখায়, আর রানের status `finished`।

আসল মডেলে দ্বিতীয় worker ধাপ 2-এর জন্য ভিন্ন সিদ্ধান্ত নিতে পারে। তাই চালানোর আগে মডেলের **সিদ্ধান্তটি** সেভ করুন, আর restart-এর
পর আবার জিজ্ঞেস না করে সেভ করা সিদ্ধান্তটি চালান।

### নতুন version rollout করা

```text
 evaluation passes -> 5% of users -> compare -> 25% -> compare -> 100%
                          |             |
                          +--- worse? --+--> back to the old version (one setting, no deployment)
```

একটি স্থির নিয়মে ব্যবহারকারী বাছুন, যেমন user id-র hash, যাতে একজন মানুষ version-এর মধ্যে লাফালাফি না করেন। চলমান job যে version
দিয়ে শুরু হয়েছে সেটি দিয়েই শেষ হতে দিন। শুরুর আগেই থামার নিয়ম ঠিক করুন: যেমন error rate 2 point-এর বেশি বাড়া, প্রতি সাফল্যের
খরচ 30% বাড়া, বা একটি নিষিদ্ধ action।

### Launch checklist

* injection টেস্ট সহ evaluation set পাস করে, আর critical task প্রতিটি trial-এ পাস করে।
* প্রতিটি tool-এর একটি risk level আছে, এবং gate কোডে।
* প্রতিটি রানের ধাপ, token, সময় ও টাকার limit আছে, সাথে পুরো service-এর একটি দৈনিক limit।
* version ও run id সহ trace জমা হয়, আর private data mask করা।
* একটি **off switch** deployment ছাড়াই নতুন রান ও সব action বন্ধ করে। আপনি এটি টেস্ট করেছেন।
* ব্যবহারকারী জানেন তিনি একটি AI-এর সাথে কথা বলছেন, এবং একজন মানুষের কাছে পৌঁছাতে পারেন।
* কেউ একজন alert-এর দায়িত্বে আছেন, প্রতি সপ্তাহে রানের একটি sample পড়েন এবং ব্যর্থতাকে টেস্ট বানান।

## আরেকটি উদাহরণ

একটি নতুন version যাবে 10% ব্যবহারকারীর কাছে। বাছাইটি স্থির হতে হবে: একই ব্যবহারকারী প্রতিটি রিকোয়েস্টে এবং প্রতিটি server-এ
একই version পাবেন। যে রান ইতিমধ্যে চলছে সেটি যে version দিয়ে শুরু হয়েছিল সেটিই রাখে।

```python
import hashlib

def bucket(user_id):
    digest = hashlib.sha256(f"support-rollout:{user_id}".encode()).hexdigest()
    return int(digest, 16) % 100                     # 0 to 99, the same on every server

def version_for(user_id, percent):
    return "v5" if bucket(user_id) < percent else "v4"

runs = {}

def start_run(run_id, user_id, percent):
    runs.setdefault(run_id, version_for(user_id, percent))   # decided once, then stored
    return runs[run_id]

users = range(1, 1001)
for percent in (0, 10, 25):
    new = sum(version_for(u, percent) == "v5" for u in users)
    print(f"{percent:3}% -> {new} of 1000 users on v5")

at_10 = {u for u in users if version_for(u, 10) == "v5"}
at_25 = {u for u in users if version_for(u, 25) == "v5"}
print("early users stay on v5:", at_10 <= at_25)

user = min(at_10)
print(start_run("run-1", user, percent=10))
print(start_run("run-1", user, percent=0), "<- old run keeps its version")
print(start_run("run-2", user, percent=0), "<- new run after rollback")
```

এখানে নতুন যা আছে:

* `sha256` সব জায়গায় একই সংখ্যা দেয়। পাইথনের স্ট্রিংয়ের `hash()` process-ভেদে বদলায়, তাই এখানে সেটি ব্যবহার করবেন না।
* শতকরা হার বাড়ালে শুধু ব্যবহারকারী **যোগ** হয়। কেউ ভুল করে পুরনো version-এ ফিরে যান না।
* rollback হলো একটি সংখ্যা, `percent=0`। নতুন রান সাথে সাথে `v4` ব্যবহার করে, আর `run-1` রাখে `v5`। `v5` নিষিদ্ধ কিছু করলে চলমান
  রানের জন্যও off switch ব্যবহার করুন।
* আউটপুট হলো `  0% -> 0 of 1000 users on v5`, ` 10% -> 101 of 1000 users on v5`, ` 25% -> 274 of 1000 users on v5`,
  `early users stay on v5: True`, `v5`, `v5 <- old run keeps its version` এবং `v4 <- new run after rollback`।

## সাধারণ ভুলগুলো

* **state শুধু memory-তে।** একটি সাধারণ deployment process restart করে সব চলমান রান মুছে ফেলে।
* **সরাসরি production-এ prompt বদলানো।** কোনো review নেই, evaluation নেই, ফেরার পথ নেই। prompt-কে কোডের মতোই দেখুন।
* **টেস্ট ছাড়া মডেল আর prompt একসাথে বদলানো।** ফল খারাপ হলে কেন হলো জানবেন না।
* **এক রানে দুই worker।** lock বা এমন lease দিয়ে রান নিন যা কিছু সময় পর শেষ হয়, যাতে মৃত worker সেটি চিরকাল ধরে না রাখে।
* **data না ভেবে rollback।** নতুন version হয়তো নতুন ধরনের event লেখে। পুরনো version সেগুলো পড়তে পারে কি না যাচাই করুন।

## নিজে চেষ্টা করুন

উপরের দুটি প্রোগ্রাম ব্যবহার করুন।

1. durable run-এ `crash_after=1` দিন। *Expected:* worker B `0`টি সেভ করা ধাপ পায়, আর `real effects`-এ তবুও প্রতিটি action
   একবারই থাকে।
2. একই প্রোগ্রামে `max_steps` বদলে `2` করুন। *Expected:* রানের status `step limit`, আর `send_reply` `real effects`-এ নেই।
3. rollout প্রোগ্রামে `100` শতাংশের হিসাব প্রিন্ট করুন। *Expected:* `1000 of 1000 users on v5`।

drill 1 আর 2-এ বলুন দ্বিতীয় worker শুরু হওয়ার আগে run store-এ কী আছে।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটি বদলান যাতে tool চালানোর আগে সিদ্ধান্তটি আলাদা একটি টেবিলে সেভ হয়। তারপর `decide`-কে এমন করুন যে দ্বিতীয়বার কল হলে
ধাপ 2-এর জন্য ভিন্ন পরিমাণ দেয়, আর দেখান worker B তবুও প্রথম সিদ্ধান্তটিই ব্যবহার করে। শেষে off switch লিখুন: `settings` টেবিলে
একটি সারি, যা `work` প্রতিটি ধাপের আগে পড়ে।

## সারসংক্ষেপ

* রান রাখুন queue-তে, একটি run id ফেরত দিন, আর সীমিত সংখ্যক worker কাজটি করুক।
* প্রতিটি সিদ্ধান্ত ও result সেভ করুন, আর ক্র্যাশের পর store থেকে চালিয়ে যান।
* prompt, tool, মডেল ও limit একটি প্যাকেজ হিসেবে version করুন, এবং প্রতিটি রানে version লিখুন।
* আগে থেকে ঠিক করা থামার নিয়ম ও দ্রুত ফেরার পথ রেখে ধাপে ধাপে rollout করুন।
* checklist, off switch এবং ফলের দায় নেওয়া একজন মানুষ নিয়ে launch করুন।
