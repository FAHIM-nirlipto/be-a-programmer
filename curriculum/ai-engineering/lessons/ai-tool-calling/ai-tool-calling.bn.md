---
title: "Tool Calling: মডেলকে আপনার ফাংশন ব্যবহার করতে দেওয়া"
objectives:
  - আপনার অ্যাপ ও মডেলের মধ্যে tool-calling-এর যাওয়া-আসা ব্যাখ্যা করা।
  - JSON Schema দিয়ে একটি tool বর্ণনা করা - name, description ও typed প্যারামিটার।
  - নিরাপদে tool call dispatch করা - চালানোর আগে নাম ও আর্গুমেন্ট validate করা।
  - Tool-এর ফলাফল ও error মডেলকে ফেরত দেওয়া, যাতে সে কাজ চালিয়ে যেতে পারে।
quiz:
  - question: মডেল যখন "একটি tool call করে", তখন ফাংশনটি আসলে কে চালায়?
    options:
      - "মডেল নিজেই Python কোড চালায়"
      - "আপনার অ্যাপ - মডেল শুধু tool-এর নাম আর আর্গুমেন্ট structured data হিসেবে ফেরত দেয়"
      - "সবসময় model provider-এর সার্ভার চালায়"
      - "ব্যবহারকারীর ব্রাউজার"
    explanation: মডেল একটি call-এর প্রস্তাব দেয়; চালানো হবে কি না ঠিক করে আপনার কোড, চালায় এবং ফলাফল ফেরত পাঠায়।
  - question: প্রতিটি tool-এর একটি ভালো description আর typed প্যারামিটার কেন দরকার?
    options:
      - "শুধু documentation-এর জন্য - মডেল এগুলো উপেক্ষা করে"
      - "কখন tool-টি ব্যবহার করবে আর আর্গুমেন্ট কীভাবে ভরবে, মডেল তা এগুলো পড়ে ঠিক করে"
      - "JSON ছোট করার জন্য"
      - "কারণ Python-এ type hint বাধ্যতামূলক"
    explanation: Schema-টি prompt-এরই অংশ। অস্পষ্ট description দিলে ভুল বা হারানো tool call হয়।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: আর্গুমেন্টের ডিকশনারিটি keyword আর্গুমেন্টে খুলে যায়, তাই add(a=2, b=5) 7 ফেরত দেয়।
  - question: মডেল এমন একটি id দিয়ে `delete_user` call করল যার মালিক বর্তমান ব্যবহারকারী নন। আপনার dispatcher-এর কী করা উচিত?
    options:
      - "চালিয়ে দেওয়া - মডেল ঠিক করেছে"
      - "প্রত্যাখ্যান করা, মডেলকে একটি error ফলাফল ফেরত দেওয়া এবং কোডেই permission প্রয়োগ করা"
      - "মডেলকে জিজ্ঞেস করা সে নিশ্চিত কি না"
      - "অ্যাপ crash করানো"
    explanation: Authorisation প্রয়োগ করে আপনার কোড, কখনোই মডেলের হাতে ছাড়া হয় না। স্পষ্ট error ফেরত দিন যাতে কথোপকথন চলতে পারে।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: bool হলো int-এর subclass, তাই isinstance True গ্রহণ করে। হুবহু type তুলনা করলে সেটি বাতিল হয়।
  - question: একটি tool-এর জানা দরকার কোন ব্যবহারকারী জিজ্ঞেস করছেন। এই মানটি কোথা থেকে আসা উচিত?
    options:
      - "মডেলের ভরা কোনো আর্গুমেন্ট থেকে"
      - "আপনার কোডের authenticated session থেকে"
      - "ব্যবহারকারীর মেসেজের টেক্সট থেকে"
      - "Tool-এর description থেকে"
    explanation: মডেল যা ভরে তা ভুল হতে পারে বা কারসাজির শিকার হতে পারে। পরিচয় আসতে হবে আপনার নিজের authentication থেকে।
exercise:
  prompt: >
    `dispatch(raw)` সম্পূর্ণ করুন যাতে এটি JSON tool call parse করে, `TOOLS`-এ tool-টি খুঁজে তার ফলাফল ফেরত দেয়। Tool-এর নাম অজানা
    হলে `error: unknown tool <name>` স্ট্রিং ফেরত দিন। প্রোগ্রামটি দুটি ফলাফল প্রিন্ট করে।
  hint: "call = json.loads(raw); fn = TOOLS.get(call['name']); fn None হলে error ফেরত দিন; নইলে return fn(**call['arguments'])।"
---

## কেন এটা গুরুত্বপূর্ণ

একা একটি language model কেবল টেক্সট বানাতে পারে। আজকের exchange rate দেখা, আপনার ডেটাবেসে একটি order খোঁজা বা calendar-এ event
তৈরি করা - কিছুই পারে না; আর স্মৃতি থেকে উত্তর দিতে গেলে hallucinate করে। **Tool calling** (বা *function calling*) মডেলকে সুযোগ দেয়
*আপনার কোডকে* এসব করতে বলার, তারপর আসল ফলাফল ব্যবহার করার। এটি chatbot আর product-এর মাঝের সেতু, এবং প্রতিটি AI agent-এর ভিত্তি।

## সহজ ব্যাখ্যা

আপনি মডেলকে আপনার ফাংশনগুলোর বর্ণনা দেন। কোনো রিকোয়েস্টে সেগুলোর দরকার হলে মডেল গদ্যে উত্তর না দিয়ে একটি structured
**tool call** ফেরত দেয়: tool-এর নাম আর JSON আর্গুমেন্ট। আপনার অ্যাপ ফাংশনটি চালিয়ে **ফলাফল** একটি নতুন মেসেজ হিসেবে পাঠায়। তারপর
মডেল সেই ফলাফল ব্যবহার করে চূড়ান্ত উত্তর লেখে।

```text
  আপনার অ্যাপ                                 মডেল
     | -- ব্যবহারকারীর প্রশ্ন + tool definition -->  |
     | <-- tool_call: get_weather {"city":...} - |   (মডেল ঠিক করল একটি tool দরকার)
     |  get_weather() validate + execute         |
     | -- tool result: "31C, humid" ----------->  |
     | <-- "It is 31C and humid in Dhaka." -----  |   (চূড়ান্ত উত্তর, ফলাফলের উপর দাঁড়ানো)
```

একটি tool definition হলো **JSON Schema** বর্ণনা:

```json
{
  "type": "function",
  "function": {
    "name": "get_weather",
    "description": "Current weather for a city. Use for questions about temperature or rain right now.",
    "parameters": {
      "type": "object",
      "properties": {
        "city": {"type": "string", "description": "City name, e.g. Dhaka"},
        "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
      },
      "required": ["city"]
    }
  }
}
```

মডেল কখনো নিজে কিছু চালায় না। এটি ভালো খবর: **নিয়ন্ত্রণ থাকে আপনার কোডের হাতে**। Dispatcher - প্রস্তাবিত call-কে আসল function call-এ
রূপ দেওয়া কোড - হলো সেই জায়গা যেখানে আপনি নাম আর আর্গুমেন্টের type যাচাই করেন, permission প্রয়োগ করেন, timeout দেন এবং সবকিছু log
করেন।

## বাস্তব জীবনের উপমা

একটি হোটেলের receptionist (মডেল) আর হোটেলের কর্মীদের (আপনার tool) কথা ভাবুন। একজন অতিথি taxi চাইলেন। Receptionist নিজে গাড়ি চালান
না; তিনি একটি অনুরোধের slip পূরণ করেন - "taxi, সকাল 7টা, airport-এ" - এবং transport desk-এ দেন। Desk দেখে slip-টি যুক্তিসঙ্গত কি না
(সময় সত্যি, গন্তব্য সত্যি, অতিথি সত্যিই এখানে থাকছেন), taxi বুক করে এবং জানায় "বুকড, গাড়ি নম্বর 12"। Receptionist অতিথিকে জানিয়ে
দেন। Slip-টি হলো tool call; যাচাইগুলো হলো আপনার validation।

## কোড উদাহরণ

Schema-চালিত আর্গুমেন্ট যাচাইসহ একটি সম্পূর্ণ dispatcher। "মডেলের output" এখানে নকল, তাই প্রোগ্রামটি offline চলে; Ollama-তে একই JSON
পাবেন `/api/chat` রেসপন্সের `message.tool_calls`-এ।

```python
import json

def get_weather(city, unit="celsius"):
    data = {"dhaka": 31, "sylhet": 24}
    temp = data.get(city.lower())
    if temp is None:
        return {"error": f"no data for {city}"}
    if unit == "fahrenheit":
        temp = round(temp * 9 / 5 + 32)
    return {"city": city, "temperature": temp, "unit": unit}

TOOLS = {
    "get_weather": {
        "fn": get_weather,
        "params": {"city": str, "unit": str},
        "required": ["city"],
    },
}

def dispatch(tool_call_json):
    try:
        call = json.loads(tool_call_json)
    except json.JSONDecodeError:
        return {"error": "tool call was not valid JSON"}
    spec = TOOLS.get(call.get("name"))
    if spec is None:
        return {"error": f"unknown tool {call.get('name')}"}
    args = call.get("arguments", {})
    for name in spec["required"]:
        if name not in args:
            return {"error": f"missing argument {name}"}
    for name, value in args.items():
        expected = spec["params"].get(name)
        if expected is None:
            return {"error": f"unexpected argument {name}"}
        if not isinstance(value, expected):
            return {"error": f"argument {name} must be {expected.__name__}"}
    return spec["fn"](**args)

simulated_model_calls = [
    '{"name": "get_weather", "arguments": {"city": "Dhaka"}}',
    '{"name": "get_weather", "arguments": {"city": "Sylhet", "unit": "fahrenheit"}}',
    '{"name": "get_weather", "arguments": {"town": "Dhaka"}}',
    '{"name": "book_flight", "arguments": {}}',
    '{"name": "get_weather", "arguments": {"city": 42}}',
]
for raw in simulated_model_calls:
    result = dispatch(raw)
    print(json.dumps(result))   # this string is what you send back as the tool message
```

## ধাপে ধাপে বিশ্লেষণ

1. `get_weather` একটি সাধারণ Python ফাংশন। অজানা শহরের জন্য এটি `error` key-সহ ডিকশনারি ফেরত দেয়, কারণ মডেল error পড়ে সাড়া দিতে
   পারে।
2. `TOOLS` হলো registry: callable, অনুমোদিত প্রতিটি প্যারামিটার তার Python type-সহ, আর আবশ্যিকগুলো। আসল অ্যাপে এই একই registry থেকে
   মডেলের JSON Schema তৈরি করবেন, যাতে দুটো কখনো আলাদা হয়ে না যায়।
3. `dispatch` সাবধানে JSON parse করে - মডেল মাঝে মাঝে বিকৃত আর্গুমেন্ট বানায়।
4. অজানা tool নাম প্রত্যাখ্যান করা হয়। `eval`, কোনো module-এর `getattr` বা এমন কিছু কখনো ব্যবহার করবেন না যা মডেলকে ইচ্ছেমতো ফাংশনের
   নাম বলার সুযোগ দেয়।
5. আবশ্যিক আর্গুমেন্ট থাকতেই হবে, অজানাগুলো বাতিল, আর প্রতিটি মানের type যাচাই হয়।
6. এরপরই কেবল `**args` দিয়ে ফাংশনটি call হয়।
7. সফল বা ব্যর্থ, প্রতিটি ফলাফল আবার JSON হয়ে যায়। আপনি সেটি `tool` role-এর মেসেজ হিসেবে কথোপকথনে যোগ করে মডেলকে আবার call করেন, যাতে
   সে উত্তর দিতে বা নিজের call শুধরে নিতে পারে।

## আরেকটি উদাহরণ

এবার tool-গুলো ব্যক্তিগত ডেটা ছোঁয় এবং একটি ডেটা বদলায়ও। একটি দোকানের assistant order-এর অবস্থা দেখাতে ও order বাতিল করতে পারে,
তবে শুধু signed-in ব্যবহারকারীর জন্য, আর বাতিল করতে মানুষের "হ্যাঁ" লাগে।

```python
import json

ORDERS = {5521: {"owner": "rina", "status": "delivered"}, 7001: {"owner": "karim", "status": "packed"}}

def order_status(user, order_id):
    order = ORDERS.get(order_id)
    if order is None or order["owner"] != user:
        return {"error": "order not found"}
    return {"order_id": order_id, "status": order["status"]}

def cancel_order(user, order_id):
    result = order_status(user, order_id)
    if "error" in result:
        return result
    return {"order_id": order_id, "status": "cancelled"}

TOOLS = {"order_status": order_status, "cancel_order": cancel_order}
NEEDS_CONFIRMATION = {"cancel_order"}

def dispatch(user, call, confirmed=False):
    name, args = call["name"], call["arguments"]
    if name not in TOOLS:
        return {"error": f"unknown tool {name}"}
    if set(args) != {"order_id"} or type(args["order_id"]) is not int:
        return {"error": "arguments must be exactly {order_id: integer}"}
    if name in NEEDS_CONFIRMATION and not confirmed:
        return {"confirm": f"Cancel order {args['order_id']}?"}
    return TOOLS[name](user, **args)            # user comes from the session, never from the model

status = {"name": "order_status", "arguments": {"order_id": 7001}}
cancel = {"name": "cancel_order", "arguments": {"order_id": 5521}}
sneaky = {"name": "order_status", "arguments": {"order_id": 7001, "user": "karim"}}
for call, ok in ((status, False), (sneaky, False), (cancel, False), (cancel, True)):
    print(json.dumps(dispatch("rina", call, ok)))
```

এখানে নতুন যা আছে:

* `user` দেয় আপনার কোড, মডেল নয়। `sneaky` call-টি `"user": "karim"` ঢোকাতে চায় এবং বাতিল হয়, কারণ আর্গুমেন্ট হতে হবে হুবহু
  `order_id`।
* Rina যখন Karim-এর order 7001-এর কথা জিজ্ঞেস করে, সে পায় `order not found`। "নেই" আর "আপনার নয়" - দুই ক্ষেত্রে একই উত্তর দিলে কোন
  order আছে তা ফাঁস হয় না।
* `cancel_order` আগে `{"confirm": "Cancel order 5521?"}` ফেরত দেয়। আপনার user interface `confirmed=True` সেট করে দ্বিতীয়বার call
  করলে তবেই `cancelled` দেখায়।
* `type(...) is not int` `True`-কেও বাতিল করে, যা `isinstance` মেনে নিত।

## সাধারণ ভুলগুলো

* **আর্গুমেন্টকে বিশ্বাস করা।** মডেল ভুল type, হারানো field বা prompt injection থেকে আসা মান বানাতে পারে। একটি public HTTP API-র মতোই
  কড়াভাবে validate করুন।
* **Permission-এর সিদ্ধান্ত মডেলের হাতে ছাড়া।** বর্তমান ব্যবহারকারী কাজটি করতে পারেন কি না, কোডে যাচাই করুন। ধ্বংসাত্মক কাজে
  (payment, delete, email) মানুষের কাছে নিশ্চিতকরণ চান।
* **Error ফেরত না দিয়ে exception তোলা।** Crash হলে কথোপকথন শেষ; error ফলাফল দিলে মডেল ভালো আর্গুমেন্ট দিয়ে আবার চেষ্টা করতে বা সমস্যাটি
  বুঝিয়ে বলতে পারে।
* **অস্পষ্ট tool description।** "Gets data" মডেলকে কিছুই জানায় না। Tool-টি কী করে, কখন ব্যবহার করতে হবে আর প্রতিটি প্যারামিটারের মানে
  কী, উদাহরণ মানসহ লিখুন।
* **অনেকগুলো একই রকম tool।** কুড়িটি overlap করা tool মডেলকে বিভ্রান্ত করে। অল্প কিন্তু ভালো নামের tool ভালো কাজ করে।
* **Timeout আর logging ভুলে যাওয়া।** আটকে থাকা tool পুরো assistant-কে জমিয়ে দেয়; log না থাকা call debug বা audit করা অসম্ভব।

## নিজে চেষ্টা করুন

Order assistant নিয়ে তিনটি ছোট অনুশীলন।

1. **সঠিক মালিক।** `"karim"` হিসেবে `status` dispatch করুন।
   *প্রত্যাশিত:* `{"order_id": 7001, "status": "packed"}`।
2. **মনগড়া tool।** `refund` নামের একটি call dispatch করুন।
   *প্রত্যাশিত:* `{"error": "unknown tool refund"}`।
3. **ঢিলেঢালা type।** `order_id` একবার `"5521"` আর একবার `true` হিসেবে পাঠান।
   *প্রত্যাশিত:* দুটিতেই `arguments must be exactly` error ফেরত আসে।

বাতিল হওয়ার কেসগুলো আগে লিখুন; আপনার ব্যবহারকারীদের রক্ষা করে সেগুলোই।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি স্থির rate টেবিল দিয়ে `convert_currency(amount, from_code, to_code)` tool যোগ করুন। সঠিক প্যারামিটার type দিয়ে register
করুন (খেয়াল রাখুন: `amount`-কে `int` আর `float` দুটোই নিতে হবে - `isinstance` type-এর tuple নেয়; তবে মনে রাখুন `bool` হলো `int`-এর
subclass, তাই তা বাতিল করতে হবে)। পাঁচটি নকল tool-call স্ট্রিং লিখুন - সফল পথ, অজানা মুদ্রা, স্ট্রিং amount, boolean amount আর হারানো
আর্গুমেন্ট - এবং দেখুন প্রতিটি error বার্তা এতটাই সহায়ক কি না যে মডেল নিজের call শুধরে নিতে পারবে।

## সারসংক্ষেপ

* Tool calling মডেলকে কাজের অনুরোধ করতে দেয়; validate, execute আর ফলাফল ফেরত দেয় আপনার অ্যাপ।
* Tool বর্ণনা করা হয় নাম, স্পষ্ট description আর প্যারামিটারের JSON Schema দিয়ে।
* Dispatcher একটি security boundary: নাম whitelist করুন, আর্গুমেন্ট validate করুন, কোডে permission প্রয়োগ করুন।
* Error-কে ডেটা হিসেবে ফেরত দিন যাতে মডেল সামলে উঠতে পারে; প্রতিটি call log করুন।
* এরপর: কাজ শেষ না হওয়া পর্যন্ত এই লুপ বারবার চালানো - **AI agent**।
