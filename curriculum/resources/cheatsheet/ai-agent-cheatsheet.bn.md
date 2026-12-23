---
title: "AI Agent চিট শিট"
summary: "agent loop, stop reason, tool design, context, memory, citation ও MCP এক পৃষ্ঠায় - সাথে কোনো রান বিশ্বাস করার আগে যা যা যাচাই করবেন।"
---

# AI Agent চিট শিট

API-র নামগুলো Anthropic Messages API অনুসরণ করে, আর MCP অংশটি revision 2026-07-28 অনুসরণ করে। অন্য provider-রা একই
ধারণা ভিন্ন নামে ব্যবহার করে। কিছু বানানোর আগে official docs দেখে নিন।

## 1. কোন design?

| পরের ধাপ কে ঠিক করে? | Design | কখন ব্যবহার করবেন |
|---|---|---|
| কেউ না, ধাপ একটিই | single call | classify, summarise, extract |
| আপনার কোড | workflow | ধাপগুলো আগে থেকেই জানা |
| মডেল | agent | পরের ধাপ আগের ফলাফলের ওপর নির্ভর করে |

agent বানাবেন কেবল তখনই, যখন ধাপগুলো অনির্ধারিত, ফলাফলটি খরচের যোগ্য, এবং ভুলগুলো ধরা **ও** শোধরানো যায়।

## 2. Loop

```python norun
messages = [{"role": "user", "content": question}]
for turn in range(MAX_TURNS):
    response = client.messages.create(model="claude-opus-5-6", max_tokens=16000,
                                      system=system, tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": response.content})   # unchanged
    if response.stop_reason != "tool_use":
        return outcome_for(response.stop_reason), response
    messages.append({"role": "user", "content": [run_tool(b) for b in response.content if b.type == "tool_use"]})
return "turn_limit", None
```

* **প্রতিটি** call-এর জন্য একটি করে result, সবগুলো **একটিমাত্র** user message-এ, `tool_use_id` দিয়ে মেলানো।
* ব্যর্থ tool `is_error: true` সহ একটি result দেয়। এতে রান শেষ হয়ে যায় না।
* call-গুলো parallel চালান কেবল যদি সেগুলো স্বাধীন হয় এবং শুধু read করে।
* turn, tool call, সময় ও টাকার সীমা দিন। শেষ হওয়ার প্রতিটি পথের একটি নাম দিন।

## 3. Stop reason

| stop reason | যা করবেন |
|---|---|
| `end_turn` | reply-টি ব্যবহার করুন |
| `tool_use` | tool-গুলো চালান, result পাঠান |
| `max_tokens` | কেটে গেছে বলে ধরুন; এর tool call চালাবেন না |
| `model_context_window_exceeded` | কেটে গেছে বলে ধরুন; compact করে আবার চেষ্টা করুন |
| `pause_turn` | provider-এর দিকের কোনো tool-এর আরও সময় লাগছে; চালিয়ে যেতে reply-টি ফেরত পাঠান |
| `refusal` | user-কে জানান অথবা পদ্ধতি বদলান; একই রিকোয়েস্ট আবার পাঠাবেন না |

HTTP error (429, 500, 529) আলাদা ব্যাপার: সেখানে কোনো reply-ই নেই। প্রতিবার ব্যর্থ হলে অপেক্ষার সময় বাড়ান, এবং আপনার SDK
আগে থেকেই কী retry করে তা দেখে নিন।

## 4. Tool design

| অংশ | নিয়ম |
|---|---|
| name | ক্রিয়া ও কর্ম, প্রতিটি সিস্টেমের জন্য একটি prefix সহ: `shop_search_orders` |
| description | এটি কী করে, কখন ব্যবহার করবেন, কখন নয়, কী বাদ রাখে, side effect |
| parameters | free text-এর বদলে `enum`, স্পষ্ট নাম, একটি উদাহরণ, অল্প কয়েকটি required field |
| result | শুধু পরের ধাপের যা দরকার, সীমিত পরিমাণে, সাথে "showing 3 of 57" |
| error | ভুল মানটি + অনুমোদিত মান + এরপর কী চেষ্টা করা যায় |
| safety | অধিকার যাচাই করুন tool-এর ভেতরে; user id নিন login থেকে, মডেলের কাছ থেকে কখনো নয় |

## 5. Structured output

1. stop reason যাচাই করুন। 2. parse করুন। 3. গঠন (shape) যাচাই করুন। 4. অর্থ যাচাই করুন (এই id কি আছে?)।

error হলে reply-টি এবং error-এর একটি সুনির্দিষ্ট তালিকা ফেরত পাঠান। দুই-তিনবার চেষ্টার পরে সৎ একটি ফলাফল দিয়ে থামুন।
মডেলকে "unknown" বলার একটি উপায় দিন। পাইথনে `True` একটি `int`, তাই সংখ্যা যাচাই করার সময় `bool` বাদ দিন।

## 6. Context

```text
tools -> system -> pinned facts -> summary -> recent turns -> newest result
স্থির, cache করা যায় -------------------------> প্রতি turn-এ বদলায়
```

1. ভেতরে ঢুকতেই দেবেন না: উৎসেই result ছোট করুন, আর কী কাটা হলো তা জানান।
2. বাইরে রাখুন: একটি ফাইল ও একটি preview।
3. পুরোনো turn-গুলো compact করে একটি summary বানান। id, সীমা ও সিদ্ধান্তগুলো pinned fact হিসেবে রাখুন।
4. পুরো turn বাদ দিন। কোনো call-কে তার result থেকে কখনো আলাদা করবেন না।

## 7. Memory

| কোথায় | কতদিন থাকে | উদাহরণ |
|---|---|---|
| run state | একটি রান | plan, step counter |
| session | একটি কথোপকথন | message list |
| দীর্ঘমেয়াদি note | বদলানো বা মোছা পর্যন্ত | "prefers Bangla" |

কোনো note জমা রাখুন কেবল যদি সেটি সত্যই থেকে যায়, কাজে লাগে, সিদ্ধান্ত নেওয়ার অধিকার আছে এমন কারও কাছ থেকে আসে, এবং
নিরাপদ হয়। মালিক, উৎস ও তারিখ রাখুন। key দিয়ে update করুন। secret কখনো জমা রাখবেন না। user-দের আলাদা করুন কোডে, prompt-এ নয়।

## 8. Retrieval

* `search` সস্তা এবং id ও snippet দেয়। `read` দেয় একটি section-এর পুরো লেখা।
* কিছু না পেলে: শব্দ কমান বা প্রতিশব্দ দিন। খুব বেশি পেলে: একটি শব্দ যোগ করুন।
* থামুন যখন প্রতিটি অংশের একটি উৎস পাওয়া গেছে, যখন নতুন কিছু আর আসছে না, অথবা যখন budget শেষ।
* কোডে যাচাই করুন: উৎসটি কি খোলা হয়েছিল, আর উদ্ধৃতিটি কি তার লেখায় আছে? বাকিটা বাদ দিন।
* "পাওয়া যায়নি, আমি ... দিয়ে খুঁজেছি" একটি ভালো উত্তর।

## 9. সংক্ষেপে MCP

| ধরন | কে বেছে নেয় | Method |
|---|---|---|
| tool | মডেল | `tools/list`, `tools/call` |
| resource | অ্যাপ্লিকেশন | `resources/list`, `resources/read` |
| prompt | user | `prompts/list`, `prompts/get` |

* stdio বা Streamable HTTP-র ওপর JSON-RPC 2.0। `id` ছাড়া message কোনো reply পায় না।
* প্রতিটি request `params._meta`-তে `io.modelcontextprotocol/protocolVersion` ও `io.modelcontextprotocol/clientCapabilities`
  বহন করে। 2025-11-25 পর্যন্ত revision-গুলো এর বদলে একটি `initialize` handshake দিয়ে শুরু হয়।
* `error` (যেমন `-32601`, `-32602`, `-32022`) মানে request-টি ভুল। `isError: true` সহ `result` মানে tool-টির একটি সমস্যা
  হয়েছে এবং মডেল সে অনুযায়ী ব্যবস্থা নিতে পারে।
* stdio server log লেখে শুধু standard error-এ।
* `npx @modelcontextprotocol/inspector` দিয়ে টেস্ট করুন।

## 10. বিশ্বাস করার আগে

- [ ] প্রতিটি রান একটি নাম দেওয়া outcome দিয়ে শেষ হয়, সীমায় পৌঁছালেও।
- [ ] প্রতিটি outcome ও ব্যর্থ হওয়া প্রতিটি tool-এর জন্য scripted model দিয়ে টেস্ট আছে।
- [ ] tool, document ও memory থেকে আসা লেখাকে ডেটা হিসেবে ধরা হয়, আদেশ হিসেবে নয়।
- [ ] ঝুঁকিপূর্ণ কাজ একজন মানুষের অনুমোদনের অপেক্ষা করে, এবং সেগুলো পুনরাবৃত্তি করলে ক্ষতি হয় না।
- [ ] আপনি শুধু দশটি উত্তর নয়, দশটি সম্পূর্ণ রান পড়েছেন।
- [ ] একটি নির্দিষ্ট task-সেট আপনাকে জানায় শেষ পরিবর্তনটি অবস্থার উন্নতি করেছে কি না।
