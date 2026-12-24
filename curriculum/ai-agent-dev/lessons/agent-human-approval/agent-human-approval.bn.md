---
title: "Human Approval ও Autonomy: বোতামটি কে চাপবে?"
objectives:
  - প্রভাব, আকার এবং ফেরানো যায় কি না, তার ভিত্তিতে প্রতিটি action-কে একটি risk level দেওয়া।
  - এমন approval gate বানানো যা রান থামিয়ে রাখে এবং পরে আবার চালু করে।
  - approval-কে ঠিক ওই action-এর সাথে বেঁধে দেওয়া, যাতে action বদলালে নতুন approval লাগে।
  - প্রমাণের ভিত্তিতে ধাপে ধাপে agent-এর autonomy বাড়ানো।
quiz:
  - question: কোন action-টির human approval সবচেয়ে বেশি দরকার?
    options:
      - "help centre-এ search করা"
      - "এমন একটি খসড়া উত্তর সেভ করা যা কেউ পাঠায়নি"
      - "একটি order-এর status পড়া"
      - "একজন গ্রাহককে 20,000 টাকার refund পাঠানো"
    explanation: সিস্টেমের বাইরে এর বড় প্রভাব আছে এবং ফেরানো কঠিন। অন্য action-গুলো শুধু data পড়ে বা মুছে ফেলা যায়।
  - question: একজন মানুষ "order 17-এ 100 refund" অনুমোদন করলেন। তারপর agent 1000 দিয়ে tool কল করল। কী হওয়া উচিত?
    options:
      - "refund চলবে, কারণ order 17-এর একটি refund অনুমোদিত ছিল আর পরিমাণটি সামান্য বিষয়"
      - "gate প্রত্যাখ্যান করবে, কারণ approval শুধু মানুষটি যে argument দেখেছিলেন ঠিক সেগুলোর জন্য"
      - "gate পরিমাণটি আবার 100 করে দিয়ে চালিয়ে যাবে"
    explanation: একটি approval ঠিক একটি action-এর। tool-এর নাম ও argument-এর একটি fingerprint রাখুন, এবং চালানোর আগে মিলিয়ে দেখুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: ফেরানো যায় এমন ছোট পরিমাণ নিজে নিজে চলে। undo ছাড়া একই পরিমাণের জন্য মানুষ লাগে, আর অনেক বড় পরিমাণ প্রত্যাখ্যাত হয়।
  - question: একজন reviewer দিনে 300টি approval রিকোয়েস্ট পান এবং সবগুলো দুই সেকেন্ডের মধ্যে গ্রহণ করেন। সবচেয়ে ভালো সিদ্ধান্ত কী?
    options:
      - "gate টি অভ্যাসে পরিণত হয়েছে। কম জিজ্ঞেস করুন, তবে যে action-গুলো গুরুত্বপূর্ণ সেগুলোর জন্য, আর তথ্য আরও পরিষ্কার দেখান।"
      - "agent প্রমাণ করেছে সে নির্ভরযোগ্য, তাই refund সহ সব approval gate আজই সরিয়ে ফেলা যায়।"
      - "reviewer-এর একটি দ্রুত কম্পিউটার দরকার"
    explanation: বেশি রিকোয়েস্ট মানুষকে না ভেবে হ্যাঁ চাপতে শেখায়। approval রাখুন ঝুঁকিপূর্ণ action-এর জন্য, আর প্রতিটি রিকোয়েস্ট বিচার করা সহজ করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম pop approval সরিয়ে নামটি রিটার্ন করে। দ্বিতীয়টি কিছুই পায় না, তাই একটি approval একবারই কাজ করে।
  - question: "\"আগে করো, তারপর undo সহ জানাও\" কোন action-এর জন্য সবচেয়ে উপযুক্ত?"
    options:
      - "সব গ্রাহককে email পাঠানো"
      - "ডেটাবেসের একটি backup মুছে ফেলা"
      - "একটি support ticket-এ label যোগ করা"
      - "একজন supplier-কে 2 লাখ টাকা পরিশোধ করা"
    explanation: label ছোট এবং সহজে সরানো যায়। অন্য action-গুলো এমন ক্ষতি করে যা ফেরানো যায় না বা অনেক বড়।
exercise:
  prompt: >
    প্রতিটি action-এর জন্য `auto`, `ask` বা `never` প্রিন্ট করুন। নিয়ম - read action-গুলো `auto`; `NEVER`-এ থাকা action `never`;
    অন্য প্রতিটি action `ask`, কেউ তালিকায় রাখেনি এমন action-ও।
  hint: if ও elif দিয়ে set দুটি যাচাই করুন, আর অজানা সবকিছু else সামলাক।
---

## কেন এটা গুরুত্বপূর্ণ

"agent কি একা কাজ করবে?" প্রশ্নটাই ভুল। order পড়ার সময় তার একা কাজ করা উচিত, আর বড় অঙ্কের টাকা ফেরত দেওয়ার সময় একা কাজ করা
উচিত নয়। autonomy হলো **প্রতিটি action**-এর জন্য আলাদা সিদ্ধান্ত, পুরো product-এর জন্য নয়।

approval gate একটি টিমের agent সম্পর্কে অনুভূতিও বদলে দেয়। নতুন assistant কী করতে চায় তা দেখতে পেলে, না বলতে পারলে এবং ভুল
ফেরাতে পারলে মানুষ তাকে সহজে মেনে নেয়। তখন বিশ্বাস গড়ে ওঠে প্রমাণ থেকে, demo থেকে নয়।

## সহজ ব্যাখ্যা

প্রতিটি tool call-এর আগে আপনার কোড **প্রভাব** নিয়ে তিনটি প্রশ্ন করে:

1. এটি কি কিছু বদলায়, নাকি শুধু পড়ে?
2. এটি কি ফেরানো যায়? খসড়া মোছা যায়; পাঠানো email যায় না।
3. ভুল হলে ক্ষতি কত বড়? টাকা, মানুষ ও সুনামের কথা ভাবুন।

উত্তরগুলো তিনটি level-এর একটি বেছে দেয়:

```text
   tool call from the model
            |
            v
     [ POLICY (code) ]
       |       |        |
     auto     ask      never
       |       |        |
       |       v        +--> error result: "not allowed, offer to contact a person"
       |   save the request, PAUSE the run
       |       |
       |   person sees: what, why, exact values, effect
       |       |            |
       |    approve      reject (with a reason)
       |       |            |
       v       v            v
     run the tool     the reason goes back to the model as a result
            |
            v
        audit log: who, what, when, result
```

তিনটি বিষয় একটি gate-কে সত্যিকারের gate বানায়:

* **gate থাকে tool layer-এ।** মডেল একে এড়াতে পারে না, কারণ tool-এ যাওয়ার একমাত্র পথ এর ভেতর দিয়ে। prompt-এ "টাকা দেওয়ার আগে
  সবসময় জিজ্ঞেস করো" লেখা বাক্যটি কোনো gate নয়।
* **একটি approval ঠিক একটি action-এর।** পরিমাণ বা প্রাপক বদলালে approval আর বৈধ নয়।
* **থামিয়ে রাখা মানে thread আটকে রাখা নয়।** মানুষ দুই ঘণ্টা পরে উত্তর দিতে পারেন। state সেভ করুন, থামুন, পরে আবার চালু করুন।

## বাস্তব জীবনের উপমা

একটি হাসপাতালের কথা ভাবুন। নার্স কাউকে জিজ্ঞেস না করেই আপনার তাপমাত্রা মাপেন। শক্তিশালী ওষুধের জন্য তাঁর ডাক্তারের সই লাগে।
সেই সইয়ে রোগী, ওষুধ ও মাত্রার নাম থাকে। ডাক্তার যেখানে 5 mg-তে সই করেছেন সেখানে কেউ 50 mg লিখলে সইটির কোনো মূল্য থাকে না। আর
কিছু কাজ ward-এ করাই হয় না, যে-ই সই করুক। নতুন নার্সরা কম অধিকার নিয়ে শুরু করেন, আর মাসের পর মাস ভালো রেকর্ডের পর বেশি পান।

## কোড উদাহরণ

policy, pause ও resume, exact fingerprint এবং audit log সহ একটি gate।

```python
import hashlib
import json

READ_ONLY = {"get_order"}
REFUND_AUTO, REFUND_MAX = 200, 5000

def policy(name, args):
    """Return auto, ask or never. An unknown tool is never automatic."""
    if name in READ_ONLY:
        return "auto"
    if name == "refund":
        amount = args.get("amount")
        if not isinstance(amount, int) or isinstance(amount, bool) or not 0 < amount <= REFUND_MAX:
            return "never"
        return "auto" if amount <= REFUND_AUTO else "ask"
    return "ask"

def fingerprint(name, args):
    text = json.dumps([name, args], sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

class Gate:
    def __init__(self, tools):
        self.tools, self.pending, self.approved, self.audit = tools, {}, {}, []

    def call(self, name, args):
        level = policy(name, args)
        key = fingerprint(name, args)
        if level == "never":
            return self._log(name, args, "refused", "policy")
        if level == "ask":
            person = self.approved.pop(key, None)            # pop: one approval, one use
            if person is None:
                self.pending[key] = {"tool": name, "args": args}
                return self._log(name, args, f"waiting for approval {key}", "policy")
        else:
            person = "policy"
        return self._log(name, args, self.tools[name](**args), person)

    def approve(self, key, person):
        self.pending.pop(key)                                # KeyError if it does not exist
        self.approved[key] = person

    def _log(self, name, args, result, who):
        self.audit.append(f"{name} {json.dumps(args)} by {who}: {result}")
        return result

gate = Gate({
    "get_order": lambda id: "paid",
    "refund": lambda id, amount: f"refunded {amount} for order {id}",
})

print(gate.call("get_order", {"id": 17}))
print(gate.call("refund", {"id": 17, "amount": 150}))
print(gate.call("refund", {"id": 17, "amount": 900}))

request = next(iter(gate.pending))                           # hours later, a person decides
gate.approve(request, person="nadia")
print("changed call :", gate.call("refund", {"id": 17, "amount": 4900}).split(" approval")[0])
print("exact call   :", gate.call("refund", {"id": 17, "amount": 900}))
print("second time  :", gate.call("refund", {"id": 17, "amount": 900}).split(" approval")[0])
print("too large    :", gate.call("refund", {"id": 17, "amount": 90000}))
print("--- audit")
print(*gate.audit, sep="\n")
```

## ধাপে ধাপে বিশ্লেষণ

1. `policy` ছোট একটি ফাংশন, যাতে কোনো মডেল নেই। একজন security reviewer এক মিনিটে পড়ে ফেলতে পারেন। শেষ লাইনটি খেয়াল করুন: কেউ
   শ্রেণিবিন্যাস করেনি এমন tool পায় `ask`, `auto` নয়।
2. পরিমাণের যাচাই যুক্তিসঙ্গত সীমার মধ্যে শুধু পূর্ণসংখ্যা গ্রহণ করে। ঋণাত্মক refund বা "900" টেক্সট প্রত্যাখ্যাত হয়।
3. `fingerprint` tool-এর নাম ও argument-কে একটি ছোট টেক্সটে রূপ দেয়। `sort_keys=True` নিশ্চিত করে যে ভিন্ন ক্রমের একই argument
   একই ফল দেয়।
4. 900-এর কলটি চলে না। সেটি `pending`-এ জমা হয়, আর লুপ এখানে `waiting for approval` কারণ দিয়ে থামতে পারে।
5. Nadia অনুমোদন করার পরও 4900-এর কল অপেক্ষায় থাকে, কারণ তার fingerprint ভিন্ন। 900-এর কলটি চলে।
6. `pop` approval-টি খরচ করে ফেলে। একই refund দ্বিতীয়বার করতে নতুন সিদ্ধান্ত লাগে।
7. audit log প্রত্যাখ্যাত সহ প্রতিটি চেষ্টা দেখায়, মানুষটির নাম সহ।

### reviewer-এর কী দেখা উচিত

যে মানগুলো আসলেই ব্যবহার হবে সেগুলো দেখান, নিন tool call থেকে, মডেলের দেওয়া বর্ণনা থেকে নয়। দেখান agent কেন কাজটি চায়, কী ঘটবে
এবং ফেরানো যাবে কি না। "Approve action?" হ্যাঁ বলার জন্য যথেষ্ট তথ্য নয়।

### autonomy অর্জন করা

```text
 level 0  suggest    the agent writes a proposal, a person does the work
 level 1  approve    the agent acts after a yes
 level 2  notify     the agent acts, a person is told and can undo it
 level 3  alone      the agent acts, people check samples
```

সংখ্যা সমর্থন করলে **একটি action type**-কে এক level উপরে তুলুন, যেমন 200টি রিকোয়েস্টের পর যখন 1%-এর কম প্রত্যাখ্যাত বা সংশোধিত
হয়েছে। নিয়মটি আগেই লিখে রাখুন। কী হলে আবার নিচে নামবে তাও ঠিক করুন: একটি গুরুতর ভুল, বা এমন নতুন মডেল সংস্করণ যা এখনো
evaluation পাস করেনি।

## আরেকটি উদাহরণ

সব action চালানোর আগে হ্যাঁ লাগে না। ফেরানো যায় এমন ছোট পরিবর্তনে agent কাজটি করে, একজনকে জানায় এবং **undo** করার উপায় রাখে।
এটি উপরের autonomy সিঁড়ির level 2।

```python
tickets = {17: "open", 18: "open", 19: "closed"}
journal = []                                    # what was done, and how to reverse it
notices = []

def close_ticket(ticket_id):
    before = tickets[ticket_id]
    if before == "closed":
        return "nothing to do"
    tickets[ticket_id] = "closed"
    journal.append((len(journal) + 1, ticket_id, before))
    notices.append(f"action {len(journal)}: ticket {ticket_id} closed, undo possible")
    return "closed"

def undo(action_no, person):
    for no, ticket_id, before in journal:
        if no == action_no:
            if tickets[ticket_id] != "closed":
                return "cannot undo: the ticket has changed since"
            tickets[ticket_id] = before
            return f"reopened {ticket_id} by {person}"
    return "no such action"

for ticket_id in (17, 18, 19):
    print(ticket_id, close_ticket(ticket_id))
print(*notices, sep="\n")
print(undo(2, "nadia"))
print(undo(2, "nadia"))
print(tickets)
```

এখানে নতুন যা আছে:

* কোনো pause নেই। মানুষ কাজের **পরে** জানেন এবং সেটি ফেরাতে পারেন।
* পরিবর্তনের আগে journal পুরনো মানটি রাখে, কারণ সেটি ছাড়া ফেরার কোনো জায়গা থাকে না।
* `undo` আগে বর্তমান অবস্থা যাচাই করে। দুবার undo করা, বা অন্য কেউ ticket বদলানোর পর undo করা প্রত্যাখ্যাত হয়।
* আউটপুট হলো `17 closed`, `18 closed`, `19 nothing to do`, action 1 ও 2-এর দুটি notice লাইন, `reopened 18 by nadia`,
  `cannot undo: the ticket has changed since` এবং `{17: 'closed', 18: 'open', 19: 'closed'}`।

## সাধারণ ভুলগুলো

* **সবকিছুর জন্য অনুমতি চাওয়া।** মানুষ পড়া বন্ধ করে হ্যাঁ চাপেন। যে gate কেউ পড়ে না তা কিছুই রক্ষা করে না।
* **action-এর বদলে tool অনুমোদন করা।** "agent refund ব্যবহার করতে পারে" আর "order 17-এ 900 refund" এক কথা নয়।
* **যে approval-এর মেয়াদ কখনো শেষ হয় না।** গতকালের পর order বদলে যেতে পারে। সময়সীমা দিন, এবং action চালানোর আগে state আবার
  যাচাই করুন।
* **কারণ না জানিয়ে প্রত্যাখ্যান।** মডেল প্রায়ই অন্য ভাষায় আবার চাইবে। কারণটি ফেরত দিন এবং প্রত্যাখ্যান গুনুন।
* **undo-র কোনো পরিকল্পনা না থাকা।** ফেরানো যায় এমন action পছন্দ করুন: খসড়া, দেরি দিয়ে scheduled send, বা soft delete।

## নিজে চেষ্টা করুন

উপরের দুটি প্রোগ্রাম ব্যবহার করুন।

1. gate-এ `REFUND_AUTO`-কে `1000` করুন। *Expected:* 900-এর কল সাথে সাথে `refunded 900 for order 17` রিটার্ন করে, আর সেই মুহূর্তে
   `gate.pending` খালি। পরের approval-এর লাইনগুলো মুছে দিন, কারণ কোনো রিকোয়েস্ট অপেক্ষায় নেই।
2. প্রথম তিনটি কলের পরে gate-এর `refund` `-5` পরিমাণ দিয়ে চালান। *Expected:* `refused`, আর audit log-এ `by policy` সহ একটি
   লাইন।
3. undo প্রোগ্রামে কে কোন action undo করল তা একটি নতুন লিস্টে রেকর্ড করে প্রিন্ট করুন। *Expected:* একটি entry, `nadia`-র করা
   action 2; প্রত্যাখ্যাত দ্বিতীয় চেষ্টা কিছুই যোগ করে না।

কোনো action-এর tool লেখার আগে তার level ঠিক করুন।

## ছোট অ্যাসাইনমেন্ট

gate-এ একটি মেয়াদ যোগ করুন। clock হিসেবে একটি counter ব্যবহার করুন: প্রতিটি `call` 1 যোগ করে, আর `approve`-এর পর মাত্র 3টি কল
পর্যন্ত approval বৈধ। তারপর `reject(key, reason)` যোগ করুন, এবং agent একই action আবার চেষ্টা করলে `rejected: <reason>` রিটার্ন
করুন। দুটি নিয়মই টেস্ট করুন, শেষ অনুমোদিত কলেই approval ব্যবহার হওয়ার case সহ।

## সারসংক্ষেপ

* প্রভাব, আকার ও undo দেখে প্রতিটি action-এর autonomy আলাদা করে ঠিক করুন।
* gate রাখুন tool layer-এ, আর অজানা tool-কে ঝুঁকিপূর্ণ ধরুন।
* approval-কে ঠিক argument-গুলোর সাথে বাঁধুন, একবার ব্যবহার করুন এবং মেয়াদ দিন।
* state সেভ করে থামুন, reviewer-কে আসল মান দেখান এবং প্রতিটি সিদ্ধান্ত log করুন।
* প্রমাণ ও ফেরার পথ রেখে একবারে একটি action-এর autonomy বাড়ান।
