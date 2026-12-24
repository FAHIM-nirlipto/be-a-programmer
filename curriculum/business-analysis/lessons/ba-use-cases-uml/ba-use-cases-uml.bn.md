---
title: "Use Case ও UML"
objectives:
  - "actor, precondition, main scenario, extension ও guarantee-সহ একটি use case লেখা।"
  - "আপনার প্রশ্নের উত্তর দেয় এমন UML diagram বেছে নেওয়া: use case, activity, sequence বা state।"
  - "একটি sequence diagram পড়া এবং কোনো উত্তর না পৌঁছালে কী হয় তা খুঁজে বের করা।"
  - "একটি state model-এ কানাগলি আর নিষিদ্ধ পরিবর্তন আছে কি না দেখা, এবং use case থেকে টেস্টের scenario বানানো।"
quiz:
  - question: "Use case কী?"
    options:
      - "অ্যাপের একটি স্ক্রিন, তার সব বাটনসহ"
      - "একজন ব্যবহারকারী সিস্টেম দিয়ে একটি লক্ষ্যে কীভাবে পৌঁছান, কিছু ভুল হলে কী হয় সেটাসহ"
      - "প্রথম release-এ সিস্টেমে যত ফাংশন থাকবে তার তালিকা"
      - "নাম, বয়স আর ছবিসহ একজন উদাহরণ-গ্রাহক"
    explanation: "Use case গড়ে ওঠে একজন actor-এর লক্ষ্যকে ঘিরে। স্ক্রিন বদলাতে পারে, use case একই থাকে।"
  - question: "একটি আবেদন \"on hold\", \"offered\" বা \"rejected\" হতে পারে, আর আপনি জানতে চান কোন অবস্থা থেকে কোথায় যাওয়া যায়। কোন diagram সবচেয়ে কাজে দেবে?"
    options:
      - "Use case diagram"
      - "Sequence diagram"
      - "State machine diagram"
      - "Activity diagram"
    explanation: "State machine diagram একটিমাত্র জিনিসের পুরো জীবন অনুসরণ করে, আর দেখায় কোন event তাকে কোন state থেকে কোন state-এ নেয়।"
  - question: "একটি use case diagram-এ \"Cash out\" থেকে \"Confirm with PIN\"-এ একটি «include» তীর গেছে। এর মানে কী?"
    options:
      - "প্রতিবার cash out করলে \"Confirm with PIN\"-ও চলে"
      - "গ্রাহক চাইলে PIN দিয়ে নিশ্চিত করতে পারেন"
      - "\"Cash out\" শেষ হওয়ার পরে \"Confirm with PIN\" আসে"
      - "\"Cash out\" হলো \"Confirm with PIN\"-এর একটি বিশেষ ধরন"
    explanation: "Include করা আচরণ মূল use case-এর বাধ্যতামূলক অংশ। ঐচ্ছিক বাড়তি আচরণ দেখানো হয় «extend» দিয়ে, আর সেই তীর যায় বাড়তিটা থেকে মূলটার দিকে।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "DRAFT অবস্থায় accept event চলে না, তাই state DRAFT-ই থাকে। এরপর submit সেটিকে SUBMITTED করে। Event কোন ক্রমে আসে সেটা জরুরি।"
  - question: "কোন লাইনটি main success scenario-তে মানায়?"
    options:
      - "গ্রাহক নিচের ডান দিকের সবুজ বাটনে ক্লিক করেন"
      - "Wallet balance টেবিলে একটি UPDATE চালায়"
      - "গ্রাহক PIN দিয়ে পেমেন্ট নিশ্চিত করেন"
      - "Wallet দ্রুত ও সহজ হওয়া উচিত"
    explanation: "একটি ধাপ বলে কে কী করেন, উদ্দেশ্যের স্তরে। রং আর টেবিল হলো ডিজাইন, আর \"দ্রুত\" হলো সংখ্যা ছাড়া একটি quality requirement।"
  - question: "Use case-এর প্রতিটি extension থেকে অন্তত একটি বাড়তি scenario আসে। এটি কী প্রিন্ট করে?"
    explanation: "একটি main scenario আর চারটি extension মিলে পাঁচটি scenario, অর্থাৎ অন্তত পাঁচটি টেস্ট। এর মধ্যে মাত্র একটি সফল না হয়ে শেষ হয়।"
  - question: "Use case-এ minimal guarantee কেন লেখা হয়?"
    options:
      - "Actor লক্ষ্যে না পৌঁছালেও শেষে কোন কথাটা সত্যি থাকবে, সেটা বলতে"
      - "সবচেয়ে খারাপ অবস্থায় সিস্টেম কত দ্রুত উত্তর দেবে, সেটা বলতে"
      - "প্রথম release-এর জন্য সবচেয়ে ছোট feature তালিকা দিতে"
      - "Use case শুরুর আগে কী সত্যি হতে হবে, সেটা বলতে"
    explanation: "যেমন: টাকা কখনো হারায় না, আর প্রতিটি চেষ্টার রেকর্ড থাকে। শুরুর আগে যা সত্যি হতে হবে সেটা হলো precondition।"
exercise:
  prompt: |
    ভর্তির মডেলে যে আবেদন কোনো কাগজের জন্য অপেক্ষা করছে, সেটি `ON_HOLD` থেকে আর কখনো বেরোতে পারে না: একটা কানাগলি। **একটি move** যোগ করুন:
    `ON_HOLD` অবস্থায় `document received` event ঘটলে আবেদনটি আবার `SUBMITTED` হবে। তখন প্রোগ্রামটি প্রিন্ট করবে:

    ```text
    ask for document -> ON_HOLD
    document received -> SUBMITTED
    accept -> OFFERED
    pay fee -> ADMITTED
    ```
  hint: "moves-এর একটি লাইন পড়তে হয় এভাবে: (যে state থেকে, event): যে state-এ। একটি লাইন কপি করে তার তিনটি লেখা বদলে দিন।"
---

## কেন এটা গুরুত্বপূর্ণ

মেঘনা ওয়ালেট (একটি কাল্পনিক মোবাইল ওয়ালেট) ম্যানেজারদের নতুন "Cash out" ফাংশন দেখাল। টাকার অঙ্ক লিখুন, PIN দিন, শেষ। সবাই হাততালি দিলেন। Pilot-এর
প্রথম সপ্তাহে support টিমে ফোন এল: "আমি ভুল এজেন্ট নম্বর দিয়ে ফেলেছি।" "এজেন্টের কাছে নগদ নেই, অথচ আমার টাকা কেটে গেছে।" "স্ক্রিনে দেখাল failed, তাই
আবার চেষ্টা করলাম, এখন দেখি দুবার টাকা গেছে।"

কোডে কেউ ভুল করেননি। Requirement-এ লেখা ছিল শুধু সেই দিনটার কথা, যেদিন সবকিছু ঠিকঠাক চলে। **Use case** আপনাকে প্রতিটি ধাপে জিজ্ঞেস করতে বাধ্য করে: "আর যদি
তা না হয়?" উত্তরটা দেখার জন্য **UML** diagram দেয় চারটি আলাদা ক্যামেরা। কাগজে দুটো মিলিয়ে লাগে এক ঘণ্টা। একই প্রশ্ন গ্রাহকেরা করলে লাগে কয়েক সপ্তাহ।

## সহজ ব্যাখ্যা

**Use case** বলে একজন **actor** সিস্টেম দিয়ে কীভাবে একটি **লক্ষ্যে** পৌঁছান। Actor হলো সিস্টেমের বাইরের একটি ভূমিকা: গ্রাহক, অফিস সহকারী, কিংবা অন্য একটি সিস্টেম।
লেখাটায় কয়েকটি নির্দিষ্ট অংশ থাকে:

* **Precondition** - শুরুর আগে কী সত্যি হতে হবে।
* **Main success scenario** - তিন থেকে নয়টি নম্বর দেওয়া ধাপ, যেখানে সব ঠিকঠাক চলে। প্রতিটি ধাপ বলে কে কী করেন।
* **Extension** - একটি ধাপে আর কী ঘটতে পারে। `3a` হলো ধাপ 3-এর প্রথম বিকল্প। প্রতিটিতে লেখা থাকে এরপর কোথায় ফিরবে, নাকি ওখানেই শেষ।
* **Guarantee** - শেষে কী সত্যি থাকবে। লক্ষ্যে পৌঁছালে খাটে *success guarantee*, আর *minimal guarantee* খাটে সবসময়।

**UML** (Unified Modeling Language) হলো সফটওয়্যার সিস্টেমের diagram আঁকার একটি standard, প্রকাশ করে OMG। এতে অনেক ধরনের diagram আছে। অ্যানালিস্টের সাধারণত লাগে চারটি,
আর প্রতিটি আলাদা প্রশ্নের উত্তর দেয়:

| Diagram | যে প্রশ্নের উত্তর দেয় | কোথায় কাজে লাগে |
|---|---|---|
| Use case diagram | সিস্টেমের কাছে কে কী চায়? | এক পাতায় scope |
| Activity diagram | ধাপগুলো কোন ক্রমে চলে, কোথায় কী সিদ্ধান্ত? | একটি use case-এর ভেতরের প্রবাহ; BPMN-এর কাছাকাছি |
| Sequence diagram | কে কাকে কী পাঠায়, আর কখন? | কয়েকটি সিস্টেম বা মানুষ মিলে কাজ করলে |
| State machine diagram | একটি জিনিস কোন কোন state-এ থাকতে পারে, আর কী তাকে এগিয়ে নেয়? | অর্ডার, আবেদন, টিকিট |

Use case diagram-এর দুটি তীর নিয়ে প্রায়ই গোলমাল বাধে। **«include»** যায় মূল use case থেকে এমন অংশের দিকে, যা **সবসময়** চলে। **«extend»** যায় ঐচ্ছিক বাড়তি অংশ থেকে মূলটার দিকে;
বাড়তিটা ছাড়াও মূলটা সম্পূর্ণ।

Use case আর user story একে অন্যের বিপরীত নয়। Story হলো আলাপের জন্য ছোট একটা চিরকুট। Use case দেখায় পুরো পথ, তার সব বেরোনোর দরজাসহ, আর প্রায়ই একটা use case ভেঙে কয়েকটা story হয়।

## বাস্তব জীবনের উপমা

একটা মঞ্চনাটকের কথা ভাবুন। পোস্টারে থাকে কারা অভিনয় করছেন আর কী কী নাটক আছে: সেটা use case diagram। Script একটা দৃশ্য লাইন ধরে ধরে বলে, বাতি নিভে গেলে অভিনেতারা কী করবেন সেই
নোটসহ: সেটা use case-এর লেখা। পরিচালকের খাতায় থাকে কে কার সাথে কথা বলবেন আর কে উত্তরের অপেক্ষায় থাকবেন: sequence diagram। আর পোশাকের তালিকা একটামাত্র পোশাকের সারা সন্ধ্যার খবর
রাখে, "পরিষ্কার" থেকে "ছেঁড়া" থেকে "সেলাই করা": state diagram।

শুধু পোস্টার হাতে নিয়ে কেউ প্রথম প্রদর্শনী করতে নামেন না। অথচ বহু প্রজেক্ট ঠিক সেটাই করে।

## ছবিতে ব্যাখ্যা

প্রথমে use case-এর লেখা। Extension-গুলো দুবার পড়ুন, আসল দামি অংশ ওটাই:

```text
UC-07  CASH OUT AT AN AGENT                      Primary actor: Customer     Supporting actor: Agent
Precondition        Customer is logged in and the account is active.
Main scenario       1  Customer enters the agent number and the amount.
                    2  Wallet shows the agent's name, the fee and the total.
                    3  Customer confirms with the PIN.
                    4  Wallet moves the amount to the agent and takes the fee.
                    5  Wallet sends a receipt to customer and agent.
                    6  Agent hands over the cash.
Extensions          1a Number belongs to no agent: Wallet says so. Back to 1.
                    2a Total is above the balance: Wallet shows the largest possible amount. Back to 1.
                    3a PIN is wrong: Wallet shows the remaining tries. Back to 3.
                    3b PIN is wrong for the third time: Wallet locks the account. Use case ends.
                    5a Receipt cannot be delivered: Wallet shows it in the history. Continue with 6.
Success guarantee   Customer has the cash, the balance is lower by amount + fee.
Minimal guarantee   Money is never lost between two accounts. Every attempt is recorded.
```

এবার এমন একটা জিনিস, যাকে state machine হিসেবে দেখা যায়। কাল্পনিক সুরমা কলেজে ভর্তির একটি আবেদন:

```text
             submit                accept              pay fee
 (*)-->[DRAFT]------>[SUBMITTED]----------->[OFFERED]---------->[ADMITTED]--->(end)
          |            |   |   |
          |   withdraw |   |   | ask for document
          |            |   |   +------------------>[ON_HOLD]     ???
          v            |   | reject
     [WITHDRAWN]<------+   +------>[REJECTED]--->(end)
          |
          +-->(end)
```

## কোড উদাহরণ

State diagram আসলে একটা টেবিলও: কোন state থেকে, কোন event-এ, কোন state-এ। ছোট একটা প্রোগ্রাম এই টেবিল পড়ে জিজ্ঞেস করতে পারে আপনি কী ভুলে গেছেন। এর জন্য পাইথন তেমন জানা লাগবে না।
`moves`-এর লাইনগুলো শব্দ করে পড়ুন।

```python
# (from state, event): to state
moves = {
    ("DRAFT", "submit"): "SUBMITTED",
    ("DRAFT", "withdraw"): "WITHDRAWN",
    ("SUBMITTED", "accept"): "OFFERED",
    ("SUBMITTED", "reject"): "REJECTED",
    ("SUBMITTED", "withdraw"): "WITHDRAWN",
    ("SUBMITTED", "ask for document"): "ON_HOLD",
    ("OFFERED", "pay fee"): "ADMITTED",
}
final = {"ADMITTED", "REJECTED", "WITHDRAWN"}

events = sorted({event for _, event in moves})
states = {state for state, _ in moves} | set(moves.values())

for state in sorted(states - final):
    missing = [event for event in events if (state, event) not in moves]
    if len(missing) == len(events):
        print(state, "is a dead end")
    else:
        print(state, "- what if:", ", ".join(missing))
```

## ধাপে ধাপে বিশ্লেষণ

1. `moves`-ই হলো diagram। প্রতিটি তীর একটি লাইন। ভর্তি অফিসের সাথে বসে এই টেবিল পূরণ করতে পারলে ধরে নিন process-টা আপনি বুঝেছেন।
2. `final`-এ থাকে সেই state-গুলো, যেখানে একটি আবেদন চিরকাল থেকে যেতে পারে। এই সিদ্ধান্ত ব্যবসার, তাই জিজ্ঞেস করে নিন।
3. `events` আর `states` টেবিল থেকেই জোগাড় করা। কোনো তীর বাদ পড়ে না, আর `OFERED`-এর মতো বানান ভুল নতুন একটা state হয়ে ধরা দেয়।
4. যে state-গুলো শেষ অবস্থা নয়, প্রতিটির জন্য প্রোগ্রামটি দেখায় কোন কোন event-এর কোনো তীর নেই। `ON_HOLD` থেকে কিছুই বেরোয়নি: `ON_HOLD is a dead end`। পরিবার কাগজ পাঠিয়ে দিল, আর সিস্টেম জানেই না কী
   করতে হবে।
5. `OFFERED`-এর তালিকায় আছে `withdraw`। অন্য কোথাও ভালো সুযোগ পেলে পরিবারটি আসন ফেরত দিতে পারছে না। এটা কি ইচ্ছা করেই?

না-থাকা জোড়াগুলোর বেশির ভাগই আসলে অসম্ভব, যেমন `DRAFT` অবস্থায় ফি দেওয়া। অফিসের সাথে পাঁচ মিনিটে তালিকাটা দেখে ফেলুন আর প্রতিটির পাশে লিখুন: *অসম্ভব*, *নিষেধ, একটা বার্তা দেখাতে হবে*, অথবা *ভুলে গেছি*।

একটা প্রশ্ন প্রোগ্রামটা করতে পারে না, কারণ তার জন্য কোনো event-ই নেই: পরিবার যদি **কখনো** টাকা না দেয়? BPMN-এর timer-এর মতোই, আগে কাউকে "7 দিন টাকা আসেনি" event-টার নাম দিতে হবে। তবেই আসনটা পরের
শিক্ষার্থী পাবে।

## আরেকটি উদাহরণ

Use case আসলে টেস্টের একটা তালিকাও, শুধু কেউ এখনো সেটা লিখে রাখেনি। এই প্রোগ্রাম UC-07 ধরে হাঁটে, আর main path-এর জন্য একটি ও প্রতিটি extension-এর জন্য একটি করে scenario প্রিন্ট করে।

```python
last_step = 6
# name, what happens, where it continues (None = use case ends)
extensions = [
    ("1a", "unknown agent number", 1),
    ("2a", "total above the balance", 1),
    ("3a", "wrong PIN", 3),
    ("3b", "third wrong PIN", None),
    ("5a", "receipt not delivered", 6),
]

print("S0:", *range(1, last_step + 1), "(all goes well)")
for number, (name, text, back) in enumerate(extensions, start=1):
    branch = int(name[0])                       # "3a" leaves the main path at step 3
    path = [*range(1, branch + 1), name]
    if back is None:
        path.append("END")
    else:
        path += range(back, last_step + 1)
    print(f"S{number}:", *path, f"({text})")
```

এখানে নতুন যা আছে:

* **একটার জায়গায় ছয়টা scenario।** ম্যানেজারদের demo-তে দেখানো হয়েছিল শুধু `S0`। Support-এর ফোনগুলো আসে বাকি পাঁচটা থেকে।
* **কোন ধাপ আবার আসছে, পথেই দেখা যায়।** `S1: 1 1a 1 2 3 4 5 6` ধাপ 1 দিয়ে যায় দুবার। দ্বিতীয়বার কি টাকার অঙ্কটা লেখা থাকবে? ডিজাইনারকে করার মতো ভালো একটা প্রশ্ন।
* **বেরোনোর দরজা চোখে পড়ে।** `S4: 1 2 3 3b END` একমাত্র পথ, যেখানে সফলতা নেই। এমন প্রতিটি পথে লাগবে একটা বার্তা, গ্রাহকের ফেরার একটা উপায় আর minimal guarantee।
* **এটা ন্যূনতম, সবটুকু নয়।** একজন গ্রাহক নম্বরও ভুল দিতে পারেন, *আবার* PIN-ও। যেসব ভুল একটা আরেকটাকে প্রভাবিত করে শুধু সেগুলো মিলিয়ে টেস্ট করুন, সব জোড়া নয়।

## সাধারণ ভুলগুলো

* **শুধু রোদেলা দিন।** Extension ছাড়া use case মানে বিজ্ঞাপনের লিফলেট। প্রতিটি ধাপে জিজ্ঞেস করুন: ভুল ইনপুট, উত্তর নেই, অনুমতি নেই, দেরি হয়ে গেছে, দুবার হয়েছে?
* **ধাপের মধ্যে স্ক্রিন ডিজাইন করা।** "নীল বাটনে ক্লিক করেন" প্রথম ডিজাইন মিটিংয়ের পরেই বাসি। উদ্দেশ্যটা লিখুন: "নিশ্চিত করেন"।
* **ফাংশনকে use case বানানো।** "PIN যাচাই" গ্রাহকের কোনো লক্ষ্য নয়। PIN যাচাই হয়েছে বলে কেউ খুশি মনে বাড়ি ফেরেন না। জিজ্ঞেস করুন: "Actor কি এর পরে থেমে গিয়ে সন্তুষ্ট থাকতে পারবেন?"
* **সবকিছু «include» দিয়ে ভাঙা।** 30টা ছোট ডিম্বাকৃতির ঘরে scope হারিয়ে যায়। কয়েকটি use case সত্যিই যে অংশ ভাগাভাগি করে, include রাখুন শুধু তার জন্য।
* **শুধু পৌঁছানো উত্তরগুলো আঁকা।** Sequence diagram-এ ফিরতি প্রতিটি তীর একবার করে আঙুল দিয়ে ঢাকুন। প্রেরক এখন কী করবেন?
* **State আর ধাপ গুলিয়ে ফেলা।** "কাগজ যাচাই করা" একটা কাজ। "জমা হয়েছে" একটা state, যেখানে আবেদনটা হয়তো কয়েক দিন বসে থাকে।
* **সবকিছুর জন্য একটাই diagram।** আগে প্রশ্ন ঠিক করুন, তারপর diagram। একটা টেবিল বা তিনটা বাক্যেই উত্তর মিললে কিছুই আঁকবেন না।

## নিজে চেষ্টা করুন

1. **Diagram বাছুন।** (a) কুরিয়ারের সিস্টেম আর শপের সিস্টেম একে অন্যের সাথে কথা বলে (b) ক্লিনিকের সফটওয়্যার আদৌ কোন কোন ভূমিকার মানুষ ব্যবহার করেন (c) টাকা ফেরতের আবেদন করা, অনুমোদিত, পরিশোধিত বা
   প্রত্যাখ্যাত হতে পারে। *প্রত্যাশিত:* sequence diagram, use case diagram, state machine diagram।
2. **মডেল সারান।** কোড উদাহরণে `ON_HOLD` থেকে `withdraw`-এ `WITHDRAWN`-এ যাওয়ার একটি লাইন যোগ করুন। *প্রত্যাশিত:* `ON_HOLD is a dead end` আর থাকবে না, তার বদলে আসবে
   `ON_HOLD - what if: accept, ask for document, pay fee, reject, submit`।
3. **বাদ পড়া extension খুঁজুন।** UC-07-এর ধাপ 6 আর লেসনের শুরুর ফোনগুলো মিলিয়ে দেখুন। *প্রত্যাশিত:* একটি extension `6a`: এজেন্টের কাছে নগদ নেই, অথচ টাকা আগেই চলে গেছে। আরও ভালো উত্তর ধাপের ক্রম নিয়েও প্রশ্ন
   তোলে: নগদ আছে কি না, এজেন্ট কি সেটা ধাপ 4-এর *আগেই* নিশ্চিত করবেন?

৩ নম্বরের সবচেয়ে ভালো সমাধান আরেকটা error message নয়, ধাপের ক্রম বদলানো। কিছু বানানোর আগে use case লেখার কারণ এটাই।

## ছোট অ্যাসাইনমেন্ট

নিজে ব্যবহার করেন এমন একটা কাজ বেছে নিন, যেমন বই ধার নেওয়া, মোবাইল রিচার্জ বা বাসের সিট বুক করা। একটি use case লিখুন: পাঁচ থেকে আট ধাপের main scenario, অন্তত চারটি extension, একটি precondition আর দুই রকম guarantee।

এরপর এর মধ্যে যে জিনিসটা সবচেয়ে বেশি দিন টেকে (ধার, রিচার্জ, সিট), তার state আর move-গুলো টেবিল আকারে লিখুন। কোড উদাহরণের প্রোগ্রামটা আপনার টেবিল দিয়ে চালান। না-থাকা প্রতিটি জোড়ার জন্য ঠিক করুন: অসম্ভব, নিষেধ, নাকি
ভুলে গেছেন। শেষে কোনো ব্যাখ্যা না দিয়ে use case-টা একজন বন্ধুকে দিন, আর এমন একটা পরিস্থিতি বলতে বলুন যা এতে নেই। সাধারণত দুই মিনিটের মধ্যেই একটা পেয়ে যাবেন।

## সারসংক্ষেপ

* Use case বলে একজন actor ধাপে ধাপে কীভাবে লক্ষ্যে পৌঁছান, আর যা কিছু অন্যরকম হতে পারে তার জন্য থাকে extension।
* Precondition খাটে শুরুর আগে, success guarantee সফল হলে, আর minimal guarantee সবসময়।
* Use case, activity, sequence আর state diagram চারটি আলাদা প্রশ্নের উত্তর দেয়। শুরু করুন প্রশ্ন দিয়ে।
* «include» বাধ্যতামূলক অংশ, «extend» ঐচ্ছিক সংযোজন।
* State model একটা টেবিল, যাতে কানাগলি আর বাদ পড়া move খোঁজা যায়। Extension-গুলোই আপনার প্রথম টেস্ট তালিকা।
* এরপর ধাপগুলোর পেছনের জিনিসগুলো বর্ণনা করবেন, যেমন গ্রাহক, অর্ডার আর চালান: **অ্যানালিস্টের জন্য data modelling**।
