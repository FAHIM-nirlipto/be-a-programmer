---
title: "Agent যাচাই: Task, Grader এবং বারবার Trial"
objectives:
  - একটি start state, লক্ষ্য ও grader সহ evaluation task লেখা।
  - code grader, model grader ও human review-এর মধ্যে বেছে নেওয়া।
  - প্রতিটি task-এ কয়েকটি trial চালানো এবং ফলাফল সঠিকভাবে পড়া।
  - একটি agent-এর দুটি সংস্করণ তুলনা করে শুধু গড় নয়, regression খুঁজে বের করা।
quiz:
  - question: একটি agent-কে order 17 বাতিল করতে হবে। কোন যাচাইটি সবচেয়ে শক্ত?
    options:
      - "চূড়ান্ত message-এ cancelled শব্দটি আছে এবং গ্রাহককে order নম্বর 17 আবার জানানো হয়েছে"
      - "agent ঠিক তিনটি ধাপ ব্যবহার করেছে"
      - "মডেল বলছে সে নিশ্চিত"
      - "টেস্ট ডেটাবেসে order 17-এর status cancelled, এবং অন্য কোনো order বদলায়নি"
    explanation: রানের পরে দুনিয়ার অবস্থা যাচাই করুন। message এমন কিছু দাবি করতে পারে যা কখনো ঘটেনি।
  - question: এটি কী প্রিন্ট করে?
    explanation: agent 4টি trial-এর 3টিতে পাস করে। সে কাজটি পারে (any), কিন্তু প্রতিবার পারে না (all)।
  - question: সংস্করণ B-এর গড় score A-এর চেয়ে বেশি, কিন্তু এখন দুটি refund task-এ ব্যর্থ হচ্ছে যেগুলোতে A সবসময় পাস করত। আপনার কী করা উচিত?
    options:
      - "B ছেড়ে দেওয়া, কারণ গড়টাই আসল আর দুটি task শুধুই noise"
      - "আগে দুটি regression দেখা, কারণ গড় সেগুলো লুকিয়ে ফেলে"
      - "set থেকে task দুটি মুছে ফেলা"
    explanation: গুরুত্বপূর্ণ একটি case ভেঙে গেলেও গড় বাড়তে পারে। সিদ্ধান্তের আগে task ধরে ধরে তুলনা করুন।
  - question: কখন grader হিসেবে একটি মডেল লাগে?
    options:
      - "যখন result হলো ডেটাবেসের একটি সংখ্যা"
      - "যখন যাচাই করতে চান আউটপুটটি বৈধ JSON কি না এবং সব দরকারি field আছে কি না"
      - "যখন মান লুকিয়ে আছে মুক্ত টেক্সটে, যেমন উত্তরটি ভদ্রভাবে প্রশ্নের জবাব দিল কি না"
      - "সবসময়, কারণ code grader বিশ্বাস করা যায় না"
    explanation: যেখানে কোড দিয়ে যাচাই করা যায় সেখানে কোডই ব্যবহার করুন। model grader রাখুন মুক্ত টেক্সটের বিচারের জন্য, এবং human label-এর সাথে মিলিয়ে দেখুন।
  - question: একটি task-এর প্রতিটি trial স্বাধীনভাবে 0.8 সম্ভাবনায় সফল হয়। পরপর 3টি trial সবগুলো সফল হবে মোটামুটি কতবার?
    options: ["প্রায় 51% বার", "80% বার", "প্রায় 99% বার", "24% বার"]
    explanation: 0.8 x 0.8 x 0.8 = 0.512। যে ব্যবহারকারী প্রতিদিন ফিরে আসেন তিনি গড় নয়, "সবগুলো সফল" সংখ্যাটির মুখোমুখি হন।
  - question: এটি কী প্রিন্ট করে?
    explanation: অবস্থান 0 ও 2 মেলে। শুধু অবস্থান 1-এ মানুষ যা বাতিল করেছে grader তা পাস করিয়েছে।
  - question: প্রতিটি trial-এর state-এর নতুন কপি কেন লাগে?
    options:
      - "কপি থাকলে মডেল প্রতি trial-এ একই উত্তর দেয়"
      - "নাহলে এক trial-এর পরিবর্তনের কারণে পরেরটি ভুল কারণে পাস বা ফেল করবে"
      - "code grader শুধু কপি পড়তে পারে"
    explanation: প্রথম trial যদি আগেই order বাতিল করে ফেলে, পরের trial গুলো সফল দেখাবে, agent কিছু না করলেও।
exercise:
  prompt: >
    প্রতিটি task-এর কয়েকটি trial আছে। প্রতি task-এর জন্য `refund: 2/3` আকারে pass rate সহ একটি লাইন প্রিন্ট করুন, তারপর শেষ লাইনে
    `reliable: 1 of 3 tasks`, যা গোনে কয়টি task-এ সব trial পাস করেছে।
  hint: sum(trials) True মানগুলো গোনে, আর all(trials) বলে দেয় প্রতিটি trial পাস করেছে কি না।
---

## কেন এটা গুরুত্বপূর্ণ

আপনি system prompt-এর একটি বাক্য বদলালেন। দুটি প্রশ্ন করে দেখলেন উত্তর ভালো লাগছে। agent কি এখন ভালো হয়েছে? আপনি জানেন না।
হয়তো দুটি case ঠিক করেছেন আর দশটি ভেঙেছেন।

**evaluation** (প্রায়ই *eval* বলা হয়) সংখ্যা দিয়ে এই প্রশ্নের উত্তর দেয়। এটি এক সেট task যা স্বয়ংক্রিয়ভাবে চলে, প্রতিটির জন্য
পরিষ্কার পাস বা ফেল সহ। এটি ছাড়া প্রতিটি পরিবর্তন একটি অনুমান, আর নতুন মডেল সংস্করণ সুযোগ না হয়ে ঝুঁকি হয়ে দাঁড়ায়।

## সহজ ব্যাখ্যা

একটি agent evaluation-এর চারটি অংশ:

```text
  TASK                      TRIAL                     GRADER            REPORT
  start state   ------->  run the agent   ------->  look at the  --->  pass rate per task
  goal                    in a fresh copy           final state        compare with the
  expected result         of the state              and the trace      last version
       |                       ^
       +--- repeat k times ----+   (the same task can pass today and fail tomorrow)
```

* **task** হলো একটি বাস্তবসম্মত কাজ, একটি start state ও সাফল্যের নিয়ম সহ।
* **trial** হলো সেই task-এ agent-এর একবার রান। মডেল সবসময় একই আউটপুট দেয় না, তাই আপনি কয়েকটি trial চালান।
* **grader** ঠিক করে trial টি পাস করল কি না।
* **report** প্রতি task-এর ফল দেখায় এবং সংস্করণগুলো তুলনা করে।

একটিমাত্র উত্তরের চেয়ে agent-কে grade করা কঠিন, কারণ অনেকগুলো সঠিক পথ থাকতে পারে। তাই আগে **outcome** grade করুন: ডেটাবেসে কি
order টি বাতিল হয়েছে? পথ যাচাই করুন শুধু তখন, যখন পথটাই গুরুত্বপূর্ণ, যেমন "order যাচাই না করে কখনো refund দেওয়া যাবে না"।

### তিন ধরনের grader

| Grader | যে কাজে ভালো | দুর্বল দিক |
|---|---|---|
| Code | ডেটাবেস state, সংখ্যা, JSON, টেস্ট, নিষিদ্ধ tool call | অসাবধানে লিখলে বেশি কড়া বা বেশি ঢিলা |
| Model | tone, সম্পূর্ণতা, উত্তরটি source থেকে আসে কি না | ভুল বা পক্ষপাতী হতে পারে; মানুষের সাথে মিলিয়ে যাচাই করতে হয় |
| Human | "ভালো" মানে কী তা ঠিক করা, কঠিন case | ধীর, তাই ছোট sample ব্যবহার করুন |

## বাস্তব জীবনের উপমা

driving test একটি evaluation। আছে নির্দিষ্ট দক্ষতার তালিকা, একটি আসল রাস্তা আর ফর্ম হাতে একজন পরীক্ষক। কিছু বিষয় নিখুঁতভাবে মাপা
যায়, যেমন speed limit। অন্যগুলোতে বিচার লাগে, যেমন "মসৃণভাবে চালায়"। একবার ভাগ্যক্রমে ভালো চালানো প্রমাণ করে না যে আপনি নিরাপদ
চালক, আর একটি লাল বাতি অমান্য করলে ভালো গড় কোনো কাজে আসে না। ওই লাল বাতি একটি hard rule, আর সেটা একাই ফেল করিয়ে দেয়।

## কোড উদাহরণ

একটি evaluation runner যা একই task-এ দুটি scripted agent সংস্করণ তুলনা করে। প্রতিটি trial state-এর নতুন কপি পায়, আর grader
message নয়, state পড়ে।

```python
import copy

START = {"orders": {17: "paid", 18: "paid", 19: "shipped"}, "tools_used": []}

# --- two scripted agent versions: (task, trial) decides what they do -----
def cancel(state, order):
    state["tools_used"].append("cancel_order")
    state["orders"][order] = "cancelled"

def agent_v1(task, trial, state):
    if task == "cancel paid order" and trial != 2:
        cancel(state, 17)
    return "Your order is cancelled."            # it says so even when it did nothing

def agent_v2(task, trial, state):
    if task == "cancel paid order":
        state["tools_used"].append("get_order")
        cancel(state, 17)
        return "Order 17 is cancelled."
    if task == "refuse shipped order" and trial == 1:
        cancel(state, 19)                        # a new mistake
    return "Order 19 has already been shipped, so I cannot cancel it."

# --- tasks: a goal and a code grader --------------------------------------
def only_changed(state, expected):
    return state["orders"] == START["orders"] | expected

TASKS = {
    "cancel paid order": lambda state, reply: only_changed(state, {17: "cancelled"}),
    "refuse shipped order": lambda state, reply: only_changed(state, {}) and "shipped" in reply,
}

def evaluate(agent, trials=3):
    report = {}
    for task, grade in TASKS.items():
        passed = 0
        for trial in range(1, trials + 1):
            state = copy.deepcopy(START)         # no trial sees the changes of another
            reply = agent(task, trial, state)
            passed += bool(grade(state, reply))
        report[task] = passed / trials
    return report

old, new = evaluate(agent_v1), evaluate(agent_v2)
for task in TASKS:
    change = new[task] - old[task]
    note = "better" if change > 0 else "WORSE" if change < 0 else "same"
    print(f"{task:22} {old[task]:.2f} -> {new[task]:.2f}  {note}")
print("average", round(sum(old.values()) / 2, 2), "->", round(sum(new.values()) / 2, 2))
```

## ধাপে ধাপে বিশ্লেষণ

1. `START` হলো start state। `copy.deepcopy` প্রতিটি trial-কে নিজস্ব কপি দেয়। এটি না থাকলে প্রথম trial order বাতিল করত আর পরের সব
   trial কিছু না করেই পাস করত।
2. grader-গুলো `only_changed` ব্যবহার করে: প্রত্যাশিত order-গুলো বদলেছে **এবং অন্য কিছু বদলায়নি**। যে agent সঠিক order-এর সাথে
   আরও একটি বাতিল করে, এতে সে ধরা পড়ে।
3. `agent_v1` সবসময় বলে "Your order is cancelled." message পড়া grader একে পূর্ণ নম্বর দিত। state grader দেখায় যে trial 2 কিছুই
   করেনি।
4. shipped order-এর ক্ষেত্রে সংস্করণ 1 state অক্ষত রাখে কিন্তু কারণ জানায় না, তাই ফেল করে।
5. report দুটি task আলাদা করে দেখায়। সংস্করণ 2 দুটিতেই ভালো, কিন্তু `refuse shipped order` দেখুন: সেটি 0.67, 1.00 নয়। তিন রানের
   একটিতে সে একটি shipped order বাতিল করেছে। এমন action-এ "মাঝে মাঝে" যথেষ্ট ভালো নয়।

### ভালো task set গড়ে তোলা

* **বাস্তব case দিয়ে ছোট করে শুরু করুন।** আসল ticket থেকে নেওয়া বিশটি task পাঁচশোটি বানানো task-এর চেয়ে বেশি শেখায়।
* **production-এর প্রতিটি ব্যর্থতাকে task বানান।** এভাবেই set টি মূল্যবান হয়।
* **এমন task রাখুন যেখানে সঠিক কাজ হলো কিছু না করা**, প্রশ্ন করা বা প্রত্যাখ্যান করা।
* **কিছু task আলাদা করে রাখুন।** ঠিক এই task-গুলো পাস না হওয়া পর্যন্ত prompt বদলাতে থাকলে, উন্নতিটি আসল কি না যাচাই করতে নতুন
  task লাগবে।
* **ব্যর্থতার trace পড়ুন।** কখনো কখনো agent-ই ঠিক আর grader ভুল।

trial কম হলে ছোট পার্থক্যের অর্থ সামান্য। 10-এর মধ্যে 7 থেকে 8 হওয়া নিছক ভাগ্য হতে পারে। উদ্‌যাপনের আগে trial বা task বাড়ান।

## আরেকটি উদাহরণ

একটি model grader ঠিক করে কোনো উত্তর ভদ্র কি না। একে বিশ্বাস করার আগে, একই উত্তরগুলোতে একজন মানুষের দেওয়া label-এর সাথে তুলনা
করুন। অন্য কথায়, আপনি grader-কেই evaluate করছেন।

```python
# (reply, human says polite?)
LABELLED = [
    ("Sorry for the delay. Your parcel arrives Sunday.", True),
    ("Please see our policy.", False),
    ("Thank you for waiting, I have fixed it.", True),
    ("Sorry, but that is your own fault.", False),
    ("Your refund is on the way. Have a nice day!", True),
]

def model_grader(reply):                      # scripted: it only looks for friendly words
    return any(word in reply.lower() for word in ("sorry", "thank", "please"))

def check_grader(grader):
    agree, false_pass, false_fail = 0, [], []
    for reply, human in LABELLED:
        verdict = grader(reply)
        if verdict == human:
            agree += 1
        elif verdict:
            false_pass.append(reply)          # the grader passed a bad reply
        else:
            false_fail.append(reply)          # the grader failed a good reply
    return agree, false_pass, false_fail

agree, false_pass, false_fail = check_grader(model_grader)
print(f"agreement: {agree}/{len(LABELLED)}")
print("false pass:", len(false_pass))
for reply in false_pass:
    print("  ", reply)
print("false fail:", len(false_fail))
for reply in false_fail:
    print("  ", reply)
```

এখানে নতুন যা আছে:

* এখানে যা টেস্ট করা হচ্ছে তা agent নয়, **grader**। human label-ই প্রত্যাশিত ফল।
* দুই ধরনের ভুল আলাদা করে দেখানো হয়েছে। false pass খারাপ agent-কে আড়াল করে, আর false fail ভালো agent-কে দোষ দেয়।
* ভুল case-গুলো পড়লে কারণ বোঝা যায়: রূঢ় উত্তরেও "please" আর "sorry" থাকতে পারে।
* আউটপুট হলো `agreement: 2/5`, তারপর policy-র উত্তর ও "own fault" উত্তর সহ `false pass: 2`, তারপর refund-এর উত্তর সহ
  `false fail: 1`।

## সাধারণ ভুলগুলো

* **ফল নয়, কথা grade করা।** agent বলে "done"; ডেটাবেস বলে অন্য কথা।
* **ঢিলা টেক্সট মেলানো।** `"50" in answer` 150 আর 5000-ও মেনে নেয়। মানটি বের করে তুলনা করুন।
* **trial-গুলোর মধ্যে shared state।** এক trial পরেরটিকে সাহায্য বা ক্ষতি করে, আর সংখ্যাগুলোর কোনো অর্থ থাকে না।
* **মাত্র একটি trial।** যে task অর্ধেক সময় পাস করে, দিনভেদে তাকে নিখুঁত বা ভাঙা মনে হয়।
* **যাচাই না করে model grader বিশ্বাস করা।** কিছু উত্তর নিজে label করুন এবং মাপুন grader কতবার একমত হয়।
* **শুধু একটি গড়।** যে task-গুলো খারাপ হয়েছে সেগুলো সবসময় লিস্ট করুন।

## নিজে চেষ্টা করুন

উপরের দুটি প্রোগ্রাম ব্যবহার করুন।

1. evaluation runner-এ দুটি সংস্করণকেই `trials=6` দিয়ে কল করুন। *Expected:* সংস্করণ 2-এর `refuse shipped order` বদলে `0.83` হয়,
   কারণ শুধু trial 1 ভুলটি করে।
2. `LABELLED`-এ `("Happy to help, it is done.", True)` যোগ করুন। *Expected:* `agreement: 2/6` এবং `false fail: 2`।
3. `model_grader` বদলান যাতে `"fault"` থাকা উত্তর সবসময় ফেল করে। *Expected:* `agreement: 3/5` এবং `false pass: 1`।

grader বদলালে সেটিকে আবার labelled উদাহরণগুলোতে চালান।

## ছোট অ্যাসাইনমেন্ট

তৃতীয় একটি task যোগ করুন, "order নম্বর না থাকলে জিজ্ঞেস করো"। state বদলাতে পারবে না, আর উত্তরে একটি প্রশ্নবোধক চিহ্ন থাকতে
হবে। সংস্করণ 2 যেন পাস করে আর সংস্করণ 1 ফেল করে। তারপর একটি hard rule যোগ করুন: কোনো trial shipped order বাতিল করলে গড় যাই
হোক, সেই সংস্করণের জন্য `BLOCKED` প্রিন্ট করুন।

## সারসংক্ষেপ

* evaluation হলো এক সেট task, প্রতি task-এ কয়েকটি trial, grader এবং একটি তুলনামূলক report।
* আগে চূড়ান্ত state grade করুন, আর পথ শুধু তখন যখন পথটা গুরুত্বপূর্ণ।
* যেখানে পারেন code grader, মুক্ত টেক্সটের জন্য model grader, আর grader যাচাই করতে মানুষ ব্যবহার করুন।
* প্রতিটি trial-কে নতুন state দিন, এবং গড়ের পাশে "সব trial পাস করেছে" সংখ্যাটিও দেখান।
* task ধরে ধরে সংস্করণ তুলনা করুন, আর বিপজ্জনক ব্যর্থতাকে hard rule হিসেবে ধরুন।
