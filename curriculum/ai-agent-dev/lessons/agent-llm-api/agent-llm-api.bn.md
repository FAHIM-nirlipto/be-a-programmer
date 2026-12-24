---
title: "Model API-এর সাথে কথা বলা"
objectives:
  - একটি system prompt, message-এর একটি লিস্ট এবং একটি output limit দিয়ে রিকোয়েস্ট তৈরি করা।
  - মডেল কেন কিছুই মনে রাখে না এবং কথোপকথনটি কাকে রাখতে হয় তা ব্যাখ্যা করা।
  - রেসপন্সকে content block-এর একটি লিস্ট হিসেবে পড়া এবং ব্যবহারের আগে stop reason যাচাই করা।
  - Stream করা রেসপন্সের event গুলো থেকে পুরো উত্তরটি জোড়া লাগানো।
quiz:
  - question: একজন ব্যবহারকারী আপনার বটকে তার নাম বলেন। পরের রিকোয়েস্টে আপনি শুধু তার সবচেয়ে নতুন মেসেজটি পাঠান। কী হবে?
    options:
      - "API তার API key দিয়ে আগের মেসেজটি খুঁজে রিকোয়েস্টে যোগ করে দেয়"
      - "মডেল তার নাম জানতে পারবে না, কারণ এই রিকোয়েস্টে নামটি নেই"
      - "API একটি হারিয়ে যাওয়া conversation সম্পর্কে error রিটার্ন করে"
      - "মডেল প্রায় পাঁচ মিনিট নামটি মনে রাখে"
    explanation: মডেল কল stateless। মডেল শুধু বর্তমান রিকোয়েস্টের ভেতরে যা আছে তাই দেখে, তাই আপনার প্রোগ্রামকেই আগের মেসেজগুলো আবার পাঠাতে হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: লিস্টটি একটি মেসেজ দিয়ে শুরু হয় এবং প্রতি রাউন্ডে দুটি করে বাড়ে। এটি একটি user মেসেজ দিয়ে শেষ হয়, তাই পাঠানোর জন্য প্রস্তুত।
  - question: একটি রেসপন্স এল `max_tokens` stop reason সহ। এটি আপনাকে কী জানায়?
    options:
      - "প্রশ্নটি খুব লম্বা ছিল, তাই মডেল শুধু প্রথম অংশ পড়েছে"
      - "আপনার অ্যাকাউন্টে কোনো ক্রেডিট বাকি নেই"
      - "টেক্সটটি আপনার output limit-এ এসে কেটে গেছে এবং অসম্পূর্ণ হতে পারে"
      - "মডেল একেবারে ঠিক সময়ে শেষ করেছে"
    explanation: রিকোয়েস্টটি HTTP 200 দিয়ে সফলই হয়েছে, কিন্তু আপনার বেঁধে দেওয়া limit মডেলকে থামিয়ে দিয়েছে। এমন রেসপন্সের ভেতরের JSON বা tool call ভাঙা থাকতে পারে।
  - question: লম্বা চ্যাটের খরচ কেন turn-এর সংখ্যার চেয়ে দ্রুত বাড়ে?
    options:
      - "প্রতিটি রিকোয়েস্ট পুরো history আবার input token হিসেবে পাঠায়"
      - "মডেল ধীর হয়ে যায় এবং সেকেন্ড হিসেবে বিল করা হয়"
      - "Streaming প্রতিটি event-এর জন্য একটি ফি যোগ করে"
      - "দশ turn-এর পরে assistant মেসেজের দাম বেড়ে যায়"
    explanation: ২০ নম্বর turn আগের 19টি turn-এর টেক্সট বহন করে। Trimming, compaction এবং prompt caching এই কারণেই আছে।
  - question: একটি প্রোগ্রাম প্রতিটি ব্যর্থ কলের পরে বেশি সময় অপেক্ষা করে। এটি কী প্রিন্ট করে?
    explanation: প্রথম ব্যর্থতায় 1 সেকেন্ড যোগ হয় এবং delay দ্বিগুণ হয়ে 2 হয়। দ্বিতীয়টিতে 2 যোগ হয় এবং delay হয় 4। তৃতীয় status 200, তাই লুপ শেষ।
  - question: আপনার প্রোগ্রাম HTTP 200 এবং `refusal` stop reason সহ একটি রেসপন্স পেল। যুক্তিসঙ্গত পরের পদক্ষেপ কী?
    options:
      - "কাজ না হওয়া পর্যন্ত হুবহু একই রিকোয়েস্ট আবার পাঠানো"
      - "এটিকে 500 error-এর মতো ধরে আরও বেশি অপেক্ষা করে retry করা"
      - "আংশিক টেক্সটটিকে সম্পূর্ণ উত্তর হিসেবে দেখানো"
      - "একই রিকোয়েস্ট আবার না পাঠানো; ব্যবহারকারীকে জানানো অথবা পদ্ধতি বদলানো"
    explanation: refusal একটি সফল রেসপন্স যেখানে মডেল রাজি হয়নি। হুবহু একই রিকোয়েস্ট আবার পাঠানো কোনো সমাধান নয়।
exercise:
  prompt: >
    `reply_text` নেয় `content[0]["text"]`। প্রথম block টেক্সট না হলে এটি ক্র্যাশ করে, আর একাধিক text block থাকলে টেক্সট
    হারায়। এটি ঠিক করুন, যাতে `text` ধরনের সব block-এর টেক্সট ক্রম অনুযায়ী জোড়া লাগায় এবং অন্য block গুলো উপেক্ষা করে।
  hint: "str.join-এর ভেতরে শর্তসহ একটি generator ব্যবহার করুন: যেসব block-এর type হলো text, প্রতিটির জন্য একটি করে অংশ।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিটি agent, যত জটিলই হোক, আসলে এমন একটি প্রোগ্রাম যা একটি মডেলকে HTTP রিকোয়েস্ট পাঠায় এবং রেসপন্স পড়ে। Framework
গুলো এই রিকোয়েস্টটি আড়াল করে রাখে। কিছু ভুল না হওয়া পর্যন্ত সেটা আরামদায়ক: বট একটি তথ্য ভুলে যায়, উত্তর বাক্যের
মাঝখানে থেমে যায়, অথবা বিল আপনার ধারণার পাঁচ গুণ আসে। তিনটিরই সরল কারণ আছে, আর রিকোয়েস্ট ও রেসপন্সে কী থাকে তা জানলেই
সেগুলো দেখতে পাবেন।

## সহজ ব্যাখ্যা

একটি রিকোয়েস্টের চারটি গুরুত্বপূর্ণ অংশ:

* **model** id, যা বলে কোন মডেল উত্তর দেবে;
* **system prompt**, যাতে ডেভেলপার হিসেবে আপনার নির্দেশনা থাকে;
* **messages**, একটি লিস্ট যার প্রতিটি আইটেমে একটি role (`user` বা `assistant`) এবং content থাকে;
* একটি **output limit**, যাকে প্রায়ই `max_tokens` বলা হয়।

মডেল পুরোটা পড়ে, একটি উত্তর লেখে, তারপর **সবকিছু ভুলে যায়**। পরের রিকোয়েস্ট শূন্য থেকে শুরু হয়। চ্যাটের স্মৃতি আছে
বলে মনে হয় শুধু এই কারণে যে আপনার প্রোগ্রাম প্রতিবার পুরো লিস্টটি আবার পাঠায়।

```text
 রিকোয়েস্ট 1:  system + [user: "I am Rina"]
 রেসপন্স 1  :  "Hello Rina!"

 রিকোয়েস্ট 2:  system + [user: "I am Rina", assistant: "Hello Rina!", user: "Who am I?"]
 রেসপন্স 2  :  "You are Rina."
                      ^
                      মডেল এটি আবার পড়ে; সে এটি মনে রাখে না

 আপনার প্রোগ্রাম:   messages = messages + reply + next user message
```

টেক্সট গোনা হয় **token**-এ, যা শব্দের টুকরো। আপনি যে token পাঠান (input) এবং মডেল যে token লেখে (output), দুটোর জন্যই দাম
দেন। দুটো মিলিয়ে মডেলের **context window**-এর মধ্যে আঁটতে হবে। একটি টেক্সটে কত token তা মডেলের উপর নির্ভর করে, তাই অনুমান
না করে আপনার provider-এর counter দিয়ে মেপে নিন।

রেসপন্স শুধু একটি স্ট্রিং নয়। এটি **content block-এর একটি লিস্ট**: টেক্সট, একটি tool call, কখনো মডেলের thinking-সহ একটি
block। এতে একটি **stop reason**-ও থাকে, যা বলে মডেল কেন লেখা থামাল। Anthropic Messages API-তে সবচেয়ে বেশি যেগুলো দেখবেন:

| stop reason | অর্থ | আপনার কোড যা করবে |
|---|---|---|
| `end_turn` | মডেল শেষ করেছে | রেসপন্সটি ব্যবহার করুন |
| `tool_use` | সে চায় আপনি একটি tool চালান | চালিয়ে ফলাফল পাঠান |
| `max_tokens` | আপনার output limit-এ পৌঁছে গেছে | রেসপন্সটিকে অসম্পূর্ণ ধরুন |
| `refusal` | মডেল রাজি হয়নি | একই রিকোয়েস্ট আবার পাঠাবেন না; ব্যবহারকারীকে জানান বা পদ্ধতি বদলান |

stop reason কোনো HTTP error নয়। 429 (অতিরিক্ত রিকোয়েস্ট) বা 500-এর মতো error মানে কোনো উত্তরই নেই। stop reason আসে একটি
সফল রেসপন্সের সাথে, যা তবুও আপনাকে যাচাই করতে হবে।

## বাস্তব জীবনের উপমা

খুব ভালো একজন উপদেষ্টার কথা ভাবুন যিনি প্রতিটি ফোন কল শেষে সব স্মৃতি হারিয়ে ফেলেন। আপনি একটি খাতা রাখেন। প্রতিটি নতুন
প্রশ্নের আগে পুরো খাতা জোরে পড়ে শোনান, তারপর প্রশ্ন করেন, তারপর উত্তরটি লিখে রাখেন।

কোনো উত্তর লিখতে ভুলে গেলে উপদেষ্টা পরের বার সেটির কথা তুলতে পারবেন না। খাতা লম্বা হলে প্রতিটি কলের বেশিরভাগ সময় যায়
পড়তে। আর বাক্যের মাঝখানে লাইন কেটে গেলে শোনা অর্ধেকটার উপর ভিত্তি করে কাজ করা উচিত নয়।

## কোড উদাহরণ

নিচের `FakeModel` যেসব দিক গুরুত্বপূর্ণ সেগুলোতে আসল API-এর মতো আচরণ করে: এটি stateless, block ও stop reason রিটার্ন করে
এবং usage গোনে। সরলতার জন্য এটি token-এর বদলে শব্দ গোনে।

```python
class FakeModel:
    """Stateless, like the real thing: it knows only what is in the request."""
    def create(self, system, messages, max_tokens):
        name = None
        for m in messages:
            if m["role"] == "user" and m["content"].startswith("I am "):
                name = m["content"][5:]
        last = messages[-1]["content"]
        if last.startswith("I am "):
            text = f"Hello {name}!"
        elif last == "Who am I?":
            text = f"You are {name}." if name else "I do not know your name."
        else:
            text = "Here is a long answer that needs more room than you allowed."
        words = text.split()
        cut = len(words) > max_tokens
        size = len(system.split()) + sum(len(m["content"].split()) for m in messages)
        return {
            "content": [{"type": "text", "text": " ".join(words[:max_tokens])}],
            "stop_reason": "max_tokens" if cut else "end_turn",
            "usage": {"input": size, "output": min(len(words), max_tokens)},
        }

class Chat:
    def __init__(self, model, system):
        self.model, self.system, self.messages = model, system, []

    def send(self, text, max_tokens=8):
        self.messages.append({"role": "user", "content": text})
        reply = self.model.create(self.system, self.messages, max_tokens)
        answer = "".join(b["text"] for b in reply["content"] if b["type"] == "text")
        self.messages.append({"role": "assistant", "content": answer})
        note = "" if reply["stop_reason"] == "end_turn" else f"  [{reply['stop_reason']}]"
        print(f"{answer}{note}   input={reply['usage']['input']}")

model = FakeModel()
chat = Chat(model, "You are brief and polite.")
chat.send("I am Rina")
chat.send("Who am I?")
chat.send("Explain tokens")

print("--- a new request without the history ---")
Chat(model, "You are brief and polite.").send("Who am I?")
```

আসল API-তে একই কল দেখতে এমন। এটি Anthropic Python SDK ব্যবহার করে, এবং এর জন্য নেটওয়ার্ক সংযোগ ও credentials লাগে:

```python norun
import anthropic

client = anthropic.Anthropic()          # reads its credentials from the environment

messages = [{"role": "user", "content": "I am Rina. What is a token?"}]
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system="You are brief and polite.",
    messages=messages,
)
if response.stop_reason == "end_turn":
    print("".join(b.text for b in response.content if b.type == "text"))
print(response.usage.input_tokens, response.usage.output_tokens)

messages.append({"role": "assistant", "content": response.content})   # keep every block, not only the text
```

অন্য provider এবং Ollama-র মতো লোকাল সার্ভারগুলোরও একই আকৃতি: একটি মডেলের নাম, role সহ message-এর লিস্ট, একটি limit এবং
থামার একটি কারণ। ফিল্ডের নামগুলো আলাদা, তাই কলটি নিজের লেখা একটিমাত্র ফাংশনের আড়ালে রাখুন।

## ধাপে ধাপে বিশ্লেষণ

1. স্মৃতির মালিক `Chat`। `FakeModel`-এর এমন কোনো attribute নেই যেখানে সে কিছু জমা রাখতে পারে।
2. `send` ব্যবহারকারীর মেসেজ যোগ করে, **সব** মেসেজ পাঠায়, তারপর উত্তরটি যোগ করে। দ্বিতীয় `append` বাদ দিলে মডেল আগে কী
   বলেছিল তা আর কখনো দেখে না।
3. ব্যবহারকারী খুব অল্প টাইপ করলেও প্রতি turn-এ input সংখ্যাটি বাড়ে।
4. তৃতীয় উত্তরটি আট শব্দের চেয়ে লম্বা। stop reason বলে `max_tokens`, তাই অর্ধেক বাক্যকে সম্পূর্ণ বলে না দেখিয়ে প্রোগ্রাম
   উত্তরটিকে কাটা বলে চিহ্নিত করে।
5. শেষ কলটি একটি নতুন লিস্ট শুরু করে, আর নামটি উধাও। কিছু মোছা হয়নি; শুধু পাঠানো হয়নি।
6. SDK সংস্করণে `response.content` যেমন আছে তেমনই রাখা হয়। পরে আপনি tool call ফেরত পাঠাবেন, আর API মূল block গুলোই আশা করে।

## Streaming

একটি লম্বা উত্তরে অনেক সেকেন্ড লাগতে পারে। **Streaming**-এ মডেল লিখতে লিখতেই সার্ভার ছোট ছোট event পাঠায়, তাই ব্যবহারকারী
সাথে সাথে পড়তে পারেন। Anthropic API-তে ক্রমটি হলো `message_start`; তারপর প্রতিটি block-এর জন্য `content_block_start`,
কয়েকটি `content_block_delta` এবং `content_block_stop`; তারপর `message_delta`, যাতে stop reason থাকে; এবং শেষে
`message_stop`। tool-এর argument আসে **JSON টেক্সটের টুকরো** হিসেবে। block শেষ না হওয়া পর্যন্ত সেগুলো বৈধ JSON নয়। যেকোনো
সময় একটি `ping` আসতে পারে এবং পরে নতুন ধরনের event যোগ হতে পারে, তাই যেগুলো চেনেন না সেগুলো উপেক্ষা করুন। SDK
`client.messages.stream(...)` এবং `get_final_message()` দিয়ে জোড়া লাগানোর কাজটি আপনার হয়ে করতে পারে। প্রথম চ্যালেঞ্জে
আপনি একবার নিজে লিখবেন।

## আরেকটি উদাহরণ

আসল কল মাঝেমধ্যে ব্যর্থ হয়। এই প্রোগ্রাম একটি অনির্ভরযোগ্য মডেলকে আপনার নিজের একটি ফাংশনে মুড়ে দেয়, যা দুটি আলাদা কাজ
করে: *error* হলে, অর্থাৎ যখন কোনো উত্তরই নেই, সে retry করে; আর *stop reason* যাচাই করে, অর্থাৎ যখন উত্তর আছে কিন্তু হয়তো
ব্যবহারযোগ্য নয়। অপেক্ষাটা শুধু লিখে রাখা হয়, আসলে sleep করা হয় না, তাই প্রোগ্রামটি মুহূর্তেই চলে।

```python
class RateLimit(Exception):
    pass

def make_model(outcomes):
    """A scripted API: each call takes the next outcome."""
    remaining = list(outcomes)
    def create():
        outcome = remaining.pop(0)
        if outcome == "429":
            raise RateLimit()
        return {"stop_reason": outcome, "text": "Dhaka is warm."}
    return create

def ask(create, attempts=3):
    wait = 1
    for attempt in range(1, attempts + 1):
        try:
            reply = create()
        except RateLimit:
            print(f"attempt {attempt}: rate limited, wait {wait}s")
            wait *= 2
            continue
        if reply["stop_reason"] == "end_turn":
            return reply["text"]
        return f"unusable reply: {reply['stop_reason']}"
    return "gave up"

print(ask(make_model(["429", "429", "end_turn"])))
print(ask(make_model(["max_tokens"])))
print(ask(make_model(["429", "429", "429"])))
```

এখানে নতুন যা আছে:

* error আর stop reason আলাদা জায়গায় সামলানো হয়। retry হয় শুধু error-এর।
* প্রতিটি ব্যর্থতার পর অপেক্ষা দ্বিগুণ হয় (1, 2, 4 সেকেন্ড)। একে বলে **exponential backoff**।
* চেষ্টার সংখ্যা সীমিত, তাই একটি অচল সার্ভিস আপনার প্রোগ্রামকে অনন্তকাল লুপে ঘোরাতে পারে না।
* প্রথম কলটি দুটি "rate limited" লাইন প্রিন্ট করে, তারপর `Dhaka is warm.`। দ্বিতীয়টি প্রিন্ট করে
  `unusable reply: max_tokens`। তৃতীয়টি তিনটি "rate limited" লাইন এবং তারপর `gave up`।

## সাধারণ ভুলগুলো

* **যাচাই ছাড়া `content[0].text` পড়া।** প্রথম block একটি tool call বা thinking block হতে পারে।
* **stop reason উপেক্ষা করা।** কাটা JSON দেখে মনে হয় মডেল "মাঝে মাঝে খারাপ JSON দেয়"।
* **ব্যবহারকারীর টেক্সট system prompt-এ রাখা।** আপনার নির্দেশনা আর অন্যের টেক্সট আলাদা জায়গায় রাখুন।
* **429-এর পরে টানা লুপে একই রিকোয়েস্ট পাঠানো।** প্রতিটি ব্যর্থতার পরে আরও বেশি অপেক্ষা করুন। SDK ডিফল্টভাবেই কয়েকবার
  retry করে, তাই নিজের লুপ লেখার আগে সেটা দেখে নিন।
* **সোর্স কোডে API key লেখা।** environment থেকে পড়ুন এবং Git-এর বাইরে রাখুন।

## নিজে চেষ্টা করুন

এই লেসনের কোড নিয়ে তিনটি ছোট অনুশীলন।

1. **স্মৃতিটা দেখুন।** `chat.send("Who am I?")`-এর পরে `len(chat.messages)` এবং শেষ আইটেমের role প্রিন্ট করুন।
   *প্রত্যাশিত:* `4 assistant`।
2. **আরও ছোট করে কাটুন।** একটি নতুন `Chat`-এ `max_tokens=3` দিয়ে `"Explain tokens"` পাঠান। *প্রত্যাশিত:* উত্তর
   `Here is a`, তারপর `[max_tokens]`।
3. **নতুন একটি stop reason।** দ্বিতীয় উদাহরণের `ask` বদলান, যাতে `tool_use`-ও আলাদাভাবে সামলায় এবং `run the tool` রিটার্ন করে।
   `make_model(["429", "tool_use"])` দিয়ে টেস্ট করুন। *প্রত্যাশিত:* একটি "rate limited" লাইন, তারপর `run the tool`।

কোনো রেসপন্স আপনাকে অবাক করলে আগে পুরো রিকোয়েস্টটি প্রিন্ট করুন; বেশিরভাগ বিস্ময়ের কারণ সেখানেই দেখা যায়।

## ছোট অ্যাসাইনমেন্ট

`Chat`-এ একটি মেথড `total_input()` যোগ করুন যা এ পর্যন্ত সব রিকোয়েস্টের input সংখ্যার যোগফল রিটার্ন করে। দশটি ছোট মেসেজ
পাঠান এবং প্রতিটির পরে মানটি প্রিন্ট করুন। তারপর `send` বদলান, যাতে শুধু শেষ চারটি মেসেজ পাঠায়। দুটি সংখ্যার ধারা তুলনা
করুন, এবং লিখে রাখুন বট এখন কোন প্রশ্নের উত্তর আর দিতে পারে না।

## সারসংক্ষেপ

* একটি রিকোয়েস্টে থাকে model id, system prompt, messages এবং output limit। মডেল এর বাইরে কিছুই জানে না।
* আপনার প্রোগ্রাম কথোপকথন রাখে এবং প্রতিবার আবার পাঠায়, তাই লম্বা চ্যাটে প্রতি turn-এর খরচ বেশি।
* রেসপন্স হলো type-সহ block-এর একটি লিস্ট। type গুলো দেখুন, আর content বিশ্বাস করার আগে stop reason যাচাই করুন।
* Streaming একই উত্তর টুকরো টুকরো করে দেয়। block শেষ হওয়ার পরেই কেবল tool argument parse করুন।
