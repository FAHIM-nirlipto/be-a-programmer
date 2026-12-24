---
title: "নির্দেশনা এবং Structured Output"
objectives:
  - role, goal, কারণসহ নিয়ম এবং output format দিয়ে একটি system prompt লেখা।
  - আপনার যে রেসপন্স দরকার তা একটি schema হিসেবে বর্ণনা করা এবং কোডে যাচাই করা।
  - কাজের validation error মডেলকে ফেরত পাঠানো এবং নির্দিষ্ট সংখ্যক চেষ্টার পর থেমে যাওয়া।
  - API-র schema enforcement কোন সমস্যা সমাধান করে আর কোনটি করে না তা ব্যাখ্যা করা।
quiz:
  - question: একটি system prompt-এ কোন নিয়মটি সবচেয়ে কাজের?
    options:
      - "অত্যন্ত সতর্ক থাকুন এবং কখনো ভুল করবেন না।"
      - "গুরুত্বপূর্ণ!!! সবসময় প্রতিটি নিয়ম মানুন এবং কখনো ভুল করবেন না, কারণ ভুল কোম্পানির জন্য খুব ব্যয়বহুল!!!"
      - "শুধু গ্রাহক যখন প্রোডাক্টটি একেবারেই ব্যবহার করতে পারেন না তখন priority 5 দিন, কারণ priority 5 ডিউটিতে থাকা ইঞ্জিনিয়ারকে ঘুম থেকে তোলে।"
      - "আপনি বিশ্বের সেরা সাপোর্ট বিশেষজ্ঞ।"
    explanation: এটি যাচাই করা যায় এমন একটি পরিস্থিতির নাম বলে, কী করতে হবে বলে এবং কারণ দেয়। নিয়মে যেসব ক্ষেত্রের উল্লেখ নেই সেখানে কারণটি মডেলকে সাহায্য করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: JSON টি বৈধ, কিন্তু মানটি একটি স্ট্রিং। যে কোড একে সংখ্যার সাথে তুলনা করে, সে কোনো error ছাড়াই False পায়। এই জন্যই type যাচাই করতে হয়।
  - question: validation ব্যর্থ হলো। মডেলকে পাঠানো পরের মেসেজে কী থাকা উচিত?
    options:
      - "কোনো পরিবর্তন ছাড়া একই রিকোয়েস্ট আবার"
      - "শুধু invalid শব্দটি"
      - "সব ফাইলের নামসহ আপনার validator-এর পুরো পাইথন traceback"
      - "কোন ফিল্ডটি ভুল, কী পাওয়া গেছে এবং কী অনুমোদিত"
    explanation: মডেল যা দেখতে পায় শুধু তাই ঠিক করতে পারে। একটি নির্দিষ্ট error সাধারণত আর এক চেষ্টাতেই ঠিক হয়ে যায়।
  - question: আপনার provider আপনার JSON Schema বাধ্যতামূলকভাবে মানায়। তারপরও কোন যাচাইটি আপনার দরকার?
    options:
      - "রেসপন্সের order number টি সত্যিই আছে কি না"
      - "কিছুই না, output সঠিক হওয়ার গ্যারান্টি আছে"
      - "প্রতিটি সফল রেসপন্সে schema-র দরকারি ফিল্ডগুলো আছে কি না"
      - "ব্র্যাকেটগুলো বন্ধ হয়েছে কি না"
    explanation: Schema রেসপন্সের আকৃতি নিয়ন্ত্রণ করে। কোনো মান সত্য কি না তা সে জানতে পারে না। stop reason-ও যাচাই করতে হয়, কারণ রেসপন্স কেটে যেতে বা refuse হতে পারে।
  - question: gate টি প্রথম opening এবং শেষ closing brace খোঁজে। এটি কী প্রিন্ট করে?
    explanation: find দেয় প্রথম { এর অবস্থান, rfind দেয় শেষ } এর অবস্থান। closing brace টি রাখতে slice-এ end + 1 লাগে, তাই দুই পাশের ভদ্র কথাগুলো বাদ পড়ে।
  - question: একটি ticket-এ কোনো order number নেই। কোন schema ডিজাইনে বানানো নম্বর আসার সম্ভাবনা সবচেয়ে কম?
    options:
      - "order_id কে আবশ্যক স্ট্রিং বানানো এবং অনুপস্থিত মান নিয়ে কিছু না লেখা"
      - "order_id-তে null অনুমোদন করা এবং নির্দেশনায় কখন এটি ব্যবহার করতে হবে তা বলা"
      - "meaning check সরিয়ে দেওয়া, যাতে কোনো error না দেখায়"
      - "মডেলকে সংখ্যার ব্যাপারে খুব সতর্ক থাকতে বলা"
    explanation: মডেলকে যদি একটি স্ট্রিং ফিল্ড ভরতেই হয়, সে সেখানে কিছু একটা বসাবে। "নেই" বলার একটি অনুমোদিত উপায় থাকলে অনুমান করার চাপ চলে যায়।
exercise:
  prompt: >
    `errors_in(data)` সম্পূর্ণ করুন। এটিকে মেসেজের একটি লিস্ট রিটার্ন করতে হবে। `priority` অনুপস্থিত থাকলে, `int` না হলে,
    `bool` হলে বা সীমার বাইরে হলে `priority must be a whole number from 1 to 5` যোগ করুন। category-র যাচাইটি যেমন আছে তেমনই
    রাখুন।
  hint: "পাইথনে True হলো int-এর একটি instance, তাই isinstance(p, bool) আলাদাভাবে পরীক্ষা করুন। সীমার তুলনা করুন সবার শেষে।"
---

## কেন এটা গুরুত্বপূর্ণ

একজন মানুষ "মনে হচ্ছে এটি billing-এর সমস্যা, বেশ জরুরি" পড়তে পারেন। আপনার প্রোগ্রাম পারে না। তার দরকার
`{"category": "billing", "priority": 4}`, প্রতিবার, ঠিক এই নামগুলো দিয়ে। agent ব্যাপারটিকে আরও কঠিন করে, কারণ এক ধাপের
output পরের ধাপের input। তৃতীয় ধাপে অপ্রত্যাশিত আকৃতির একটি রেসপন্স চতুর্থ থেকে দশম ধাপ পর্যন্ত নষ্ট করে দিতে পারে।

দুটি দক্ষতা রেসপন্সকে নির্ভরযোগ্য করে: এমন নির্দেশনা যা অনুমানের জায়গা কম রাখে, এবং এমন কোড যা যাচাই না করে কোনো
রেসপন্সকে বিশ্বাস করে না।

## সহজ ব্যাখ্যা

**নির্দেশনা।** system prompt হলো সেই briefing যা আপনি আপনার কোম্পানি সম্পর্কে কিছুই না জানা একজন যোগ্য নতুন সহকর্মীকে
দিতেন। একটি কাজের ক্রম:

1. **Role এবং goal** - প্রোগ্রামটি কীসের জন্য এবং ফলাফল কে পড়বে।
2. মডেলের পক্ষে জানা সম্ভব নয় এমন **তথ্য**: আপনার category গুলো, সীমাগুলো, এখানে "urgent" বলতে কী বোঝায়।
3. **কারণসহ নিয়ম।** "X করুন, কারণ Y" কথাটি "সবসময় X"-এর চেয়ে ভালো কাজ করে, কারণ কারণটি আপনার না ভাবা ক্ষেত্রও ঢেকে দেয়।
4. **Output format** - হুবহু ফিল্ডগুলো এবং অনুমোদিত মান।
5. **উদাহরণ** - দুই-তিনটি, একটি কঠিন ক্ষেত্রসহ।

তথ্য অনুপস্থিত থাকলে কী করতে হবে তা বলে দিন। না বললে মডেলকে ফিল্ডটি কিছু একটা দিয়ে ভরতেই হয়, এবং সে ভরবেই।

**কাঠামো।** রেসপন্সটিকে একটি *schema* হিসেবে বর্ণনা করুন, এবং প্রতিটি রেসপন্সকে একই gate দিয়ে পার করুন:

```text
   prompt + schema
         |
         v
   +-> [ model ] --reply--> [ stop reason ok? ] --no--> handle: cut off / refused
   |                              | yes
   |                              v
   |                        [ parse JSON ] --error--+
   |                              |                 |
   |                              v                 |
   |                        [ shape: fields, types ]+
   |                              |                 |
   |                              v                 |
   |                        [ meaning: does it exist? ]
   |                              |                 |
   |                              v                 v
   |                          use it        attempts left?
   |                                          | yes      | no
   +------- "priority must be 1 to 5" --------+          v
                                                    give up, tell a person
```

যাচাইয়ের তিনটি স্তর আছে। *Parsing* জিজ্ঞেস করে এটি JSON কি না। *Shape* জিজ্ঞেস করে ফিল্ড ও type ঠিক আছে কি না। *Meaning*
জিজ্ঞেস করে মানগুলো আপনার সিস্টেমে সত্য কি না, যেমন এই order number টি আদৌ আছে কি না।

## বাস্তব জীবনের উপমা

সরকারি অফিসের একটি কাগজের ফর্মের কথা ভাবুন। "আপনার সমস্যা লিখুন" লেখা একটি সাদা কাগজ দিলে প্রতিটি দর্শনার্থী একেক রকম
চিঠি দিয়ে যান। ঘর, পছন্দের তালিকা আর উপরে একটি উদাহরণওয়ালা ফর্ম দিলে এমন উত্তর আসে যা কেরানি প্রসেস করতে পারেন।

তবুও কেরানি কাউন্টারে ফর্মটি যাচাই করেন। কোনো ঘর ভুল হলে তিনি "invalid" বলে জানালা বন্ধ করে দেন না। ঘরটি দেখিয়ে বলেন,
"তারিখটি ভবিষ্যতের হতে হবে"। দর্শনার্থী একটি ঘর ঠিক করেন। তৃতীয়বার ভুল হলে তিনি একজন সহকর্মীকে ডাকেন।

## কোড উদাহরণ

এই প্রোগ্রামে পুরো gate টি আছে, সাথে একটি scripted মডেল যার তিনবার চেষ্টা লাগে।

```python
import json

CATEGORIES = ["billing", "bug", "other"]

def check(text):
    """Return (data, errors). Exactly one of them is useful."""
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end < start:
        return None, ["reply must contain one JSON object"]
    try:
        data = json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        return None, [f"invalid JSON: {e.msg}"]
    errors = []
    if data.get("category") not in CATEGORIES:
        errors.append(f"category is {data.get('category')!r}, allowed: {', '.join(CATEGORIES)}")
    priority = data.get("priority")
    if type(priority) is not int or not 1 <= priority <= 5:
        errors.append(f"priority is {priority!r}, it must be a whole number from 1 to 5")
    return (None, errors) if errors else (data, [])

class ScriptedModel:
    def __init__(self, replies):
        self.replies = iter(replies)
    def ask(self, messages):
        return next(self.replies)

def classify(model, ticket, max_attempts=3):
    messages = [{"role": "user", "content": f"Classify this ticket:\n{ticket}"}]
    for attempt in range(1, max_attempts + 1):
        reply = model.ask(messages)
        data, errors = check(reply)
        if data is not None:
            print(f"attempt {attempt}: accepted")
            return data
        print(f"attempt {attempt}: {'; '.join(errors)}")
        messages.append({"role": "assistant", "content": reply})
        messages.append({"role": "user", "content": "Fix these problems and send only the JSON: " + "; ".join(errors)})
    return {"category": "other", "priority": None, "needs_human": True}

ticket = "I was charged twice this month!"
good = ScriptedModel(["Sure! It is a billing ticket.",
                      '{"category": "payments", "priority": "high"}',
                      'Here you go: {"category": "billing", "priority": 4}'])
print(classify(good, ticket))
print(classify(ScriptedModel(["no", "no", "no"]), ticket))
```

অনেক provider মডেল লেখার সময়ই **schema বাধ্য করে মানাতে** পারে। Anthropic SDK-তে schema টি যায় `output_config`-এ:

```python norun
import anthropic, json

client = anthropic.Anthropic()
schema = {
    "type": "object",
    "properties": {
        "category": {"type": "string", "enum": ["billing", "bug", "other"]},
        "priority": {"type": "integer", "enum": [1, 2, 3, 4, 5]},
    },
    "required": ["category", "priority"],
    "additionalProperties": False,
}
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system="You sort support tickets. Priority 5 means the customer cannot work at all, because 5 wakes an engineer.",
    messages=[{"role": "user", "content": "I was charged twice this month!"}],
    output_config={"format": {"type": "json_schema", "schema": schema}},
)
if response.stop_reason != "end_turn":
    raise RuntimeError(f"no usable output: {response.stop_reason}")
text = next(b.text for b in reversed(response.content) if b.type == "text")
print(json.loads(text))
```

অন্য provider এবং Ollama-ও ভিন্ন নামে একই ধরনের অপশন দেয়। অপশনটি থাকলে ব্যবহার করুন, আর পেছনে নিজের gate রাখুন।

## ধাপে ধাপে বিশ্লেষণ

1. `check` প্রথম `{` এবং শেষ `}` খোঁজে। এতে JSON-এর আশেপাশের ভদ্র টেক্সট গ্রহণযোগ্য হয়, কিন্তু ভাঙা JSON মেরামত হয় না।
2. রিটার্ন করার আগে এটি **সব** error জড়ো করে। দুটি সমস্যাসহ একটি মেসেজ দুটি মেসেজের তুলনায় একটি round trip বাঁচায়।
3. প্রতিটি error বলে কী পাওয়া গেছে এবং কী অনুমোদিত। `type(priority) is not int` `True`-কেও বাতিল করে, যাকে পাইথন নইলে
   সংখ্যা 1 হিসেবে মেনে নিত।
4. `classify` ভুল রেসপন্স ও error-এর লিস্ট messages-এ যোগ করে। এগুলো না থাকলে মডেল জানত না সে কী পাঠিয়েছিল।
5. লুপটির একটি সীমা আছে। সীমার পরে ফাংশনটি মানুষ চেয়ে একটি সৎ ফলাফল রিটার্ন করে। কোনো category বানিয়ে দেয় না।
6. enforce করা সংস্করণে shape error বিরল হওয়ার কথা। stop reason যাচাই থেকেই যায়, কারণ রেসপন্স তবুও কেটে যেতে বা refuse
   হতে পারে, আর বিরল ক্ষেত্রে API জানায় যে output schema-র সাথে মেলেনি।

## আরেকটি উদাহরণ

এবার রেসপন্সটি অবজেক্টের একটি **লিস্ট**: একটি মিটিং নোটের action item গুলো। প্রতিটি item-এর নিজস্ব যাচাই দরকার, আর একটি
যাচাই meaning নিয়ে, কারণ owner-কে টিমের আসল সদস্য হতে হবে, অথবা কারও নাম না এলে `null`।

```python
import json

TEAM = {"rina", "tanvir"}

def check_items(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return ["reply is not valid JSON"]
    items = data.get("items")
    if not isinstance(items, list):
        return ["items must be a list"]
    errors = []
    for i, item in enumerate(items):
        if not item.get("task"):
            errors.append(f"items[{i}].task is missing")
        owner = item.get("owner")
        if owner is not None and owner not in TEAM:
            errors.append(f"items[{i}].owner {owner!r} is not in the team, use null if unknown")
    return errors

replies = [
    '{"items": [{"task": "fix login", "owner": "karim"}, {"owner": "rina"}]}',
    '{"items": [{"task": "fix login", "owner": null}, {"task": "write tests", "owner": "rina"}]}',
    '{"items": []}',
]
for reply in replies:
    print(check_items(reply) or "ok")
```

এখানে নতুন যা আছে:

* error মেসেজে **path** থাকে, যেমন `items[0].owner`, তাই মডেল জানে কোন item ঠিক করতে হবে।
* `null` একটি বৈধ মান। কোনো ব্যক্তি বানিয়ে না ফেলে "কারও নাম বলা হয়নি" জানানোর এটাই মডেলের উপায়।
* খালি লিস্ট গ্রহণযোগ্য। action item ছাড়া মিটিং একটি বৈধ ফলাফল, ব্যর্থতা নয়।
* প্রথম রেসপন্সটি দুটি error প্রিন্ট করে (অজানা owner `karim` এবং `items[1]`-এ অনুপস্থিত task); অন্য দুটি `ok` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **চালাক replacement দিয়ে ভাঙা JSON মেরামত করা।** এতে একটি ভুল উত্তর বৈধ উত্তরে পরিণত হতে পারে। বরং আবার চান।
* **error টেক্সট ছাড়া retry করা।** তাহলে দ্বিতীয় রেসপন্সের ভুল হওয়ার সম্ভাবনা প্রথমটির মতোই থাকে।
* **অন্তহীন retry।** দুই-তিনবার চেষ্টাই যথেষ্ট। আরও ব্যর্থতা মানে prompt বা schema অস্পষ্ট।
* **"জানা নেই" বলার কোনো উপায় না রাখা।** `other`-এর মতো একটি মান যোগ করুন বা `null` অনুমোদন করুন, নইলে মডেলকে অনুমান করতে
  হয়।
* **উদাহরণে schema-র থেকে ভিন্ন ফিল্ড নাম দেওয়া।** মডেলকে তখন দুটোর একটি বেছে নিতে হয়।
* **শুধু চূড়ান্ত ব্যর্থতাটি log করা।** প্রতিটি বাতিল রেসপন্স রাখুন। সেগুলো দেখায় কোন নির্দেশনায় কাজ করতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **type টা অনুভব করুন।** প্রথম উদাহরণ থেকে `check('{"category": "bug", "priority": 2.0}')` কল করুন। *প্রত্যাশিত:* একটি
   error, যা বলে priority হলো `2.0` এবং তাকে পূর্ণ সংখ্যা হতে হবে।
2. **একটি নিয়ম যোগ করুন।** `check_items`-এ 40 অক্ষরের বেশি লম্বা task বাতিল করুন। 50 অক্ষরের একটি task দিয়ে টেস্ট করুন।
   *প্রত্যাশিত:* `items[0].task` উল্লেখ করা একটি error।
3. **retry ট্রেস করুন।** এমন একটি `ScriptedModel` দিয়ে `classify` চালান যার প্রথম রেসপন্স `'{"category": "bug"}'` এবং
   দ্বিতীয়টি `'{"category": "bug", "priority": 2}'`। *প্রত্যাশিত:* priority `None` হওয়া নিয়ে একটি error, তারপর
   `attempt 2: accepted`।

prompt উন্নত করার আগে বাতিল রেসপন্সগুলো পড়ুন; সাধারণত সেগুলোই জানিয়ে দেয় কোন বাক্যটি অস্পষ্ট ছিল।

## ছোট অ্যাসাইনমেন্ট

উদাহরণের schema-তে `order_id` নামে একটি ফিল্ড যোগ করুন। এটি হতে হবে অঙ্কের একটি স্ট্রিং, অথবা ticket-এ কোনো অর্ডারের উল্লেখ
না থাকলে `null`। তারপর একটি meaning check যোগ করুন: অর্ডারের একটি ছোট dictionary-তে id টি থাকতে হবে। এমন একটি scripted মডেল
লিখুন যা প্রথমে একটি order id বানিয়ে দেয়, তারপর আপনার error মেসেজের পরে `null`-এ শোধরায়। কোন স্তর ভুলটি ধরল?

## সারসংক্ষেপ

* system prompt লিখুন briefing হিসেবে: goal, তথ্য, কারণসহ নিয়ম, format, উদাহরণ।
* প্রতিটি রেসপন্স তিন স্তরে যাচাই করুন: parsing, shape এবং meaning।
* মডেলকে নির্দিষ্ট error ফেরত দিন, চেষ্টার সংখ্যা সীমিত করুন, এবং সব চেষ্টা ব্যর্থ হওয়ার ক্ষেত্রে একটি সৎ ফলাফল রাখুন।
* API-র schema enforcement বেশিরভাগ shape error দূর করে। মানগুলোকে সত্য বানায় না।
