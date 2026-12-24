---
title: "Context Engineering"
objectives:
  - একটি agent-এর context কী কী দিয়ে ভরে তার তালিকা করা এবং প্রতিটি অংশের ভাগ মাপা।
  - tool call ও result-এর জোড়া না ভেঙে একটি কথোপকথনকে token budget-এর ভেতরে রাখা।
  - পুরোনো ধাপগুলোকে একটি ছোট summary দিয়ে বদলানো এবং যেসব তথ্য টিকে থাকতেই হবে সেগুলো রাখা।
  - prompt cache যাতে পুনরায় ব্যবহার করতে পারে সেভাবে context সাজানো।
quiz:
  - question: একটি agent-এর context window অনেক বড়। তবুও কেন context ছোট রাখা উচিত?
    options:
      - "বড় window শুধু একবার ব্যবহার করা যায়"
      - "অপ্রাসঙ্গিক টেক্সট প্রতি turn-এ টাকা ও সময় খরচ করায়, আর গুরুত্বপূর্ণ তথ্য আড়াল করে ফেলতে পারে"
      - "window-এর অর্ধেকের বেশি ব্যবহার করা রিকোয়েস্ট API প্রত্যাখ্যান করে, তাই বড় context এলোমেলোভাবে ব্যর্থ হয়"
      - "ছোট context হলে মডেল লম্বা উত্তর লেখে"
    explanation: window একটি সীমা, লক্ষ্য নয়। প্রতিটি token প্রতি turn-এ আবার পাঠানো হয়, আর গুরুত্বপূর্ণ তথ্য চাপা না পড়লে ব্যবহার করা সহজ।
  - question: এটি কী প্রিন্ট করে?
    explanation: agent-এর context-এর সবচেয়ে বড় অংশ প্রায়ই tool result। আগে মাপুন, তারপর যে অংশটি সত্যিই বড় সেটি ছোট করুন।
  - question: বাকিটা না আঁটা পর্যন্ত আপনি সবচেয়ে পুরোনো message গুলো একটি একটি করে মুছছেন। একটি agent-এ কী ভুল হতে পারে?
    options:
      - "কিছুই না, পুরোনো message কখনো লাগে না"
      - "ব্যবহারকারী কোন ভাষায় লিখেছিলেন মডেল ভুলে যায়, আর তখন API ছোট রিকোয়েস্টটি বাতিল করে"
      - "system prompt ছোট হয়ে যায়"
      - "tool call মুছে গেলেও তার tool result থেকে যেতে পারে, ফলে রিকোয়েস্টটি অবৈধ হয়ে যায়"
    explanation: একটি কল ও তার result একসাথে থাকে। এদের একটি একক হিসেবে রাখুন বা সরান, অথবা পুরো turn-কে একক হিসেবে ধরুন।
  - question: prompt cache ভালোভাবে ব্যবহার করতে চাইলে বর্তমান সময়টি কোথায় থাকা উচিত?
    options:
      - "শেষের দিকে, যা যা অপরিবর্তিত থাকে সেসবের পরে"
      - "system prompt-এর প্রথম লাইনে, যেখানে মডেল আগে দেখে"
      - "tool definition গুলোর মাঝখানে"
      - "কোথায় থাকল তাতে কোনো পার্থক্য নেই"
    explanation: prompt cache রিকোয়েস্টের অপরিবর্তিত শুরুর অংশ পুনরায় ব্যবহার করে। প্রথম লাইনের একটি বদলে যাওয়া মান তার পরের সবকিছুকে নতুন বানিয়ে দেয়।
  - question: একটি agent লম্বা ফলাফলের শুধু preview রাখে। এটি কী প্রিন্ট করে?
    explanation: মডেল দুটি লাইন দেখে এবং এটাও জানে যে মোট 100টি আছে। তখন সে অন্য অংশ চাইতে পারে, তাই কিছু হারায় না আর জায়গাও কম লাগে।
  - question: ব্যবহারকারী শুরুতে বলেছিলেন "production সার্ভার কখনো restart করবে না"। লম্বা রানে কোন জায়গায় রাখলে নিয়মটি সবচেয়ে নিরাপদ?
    options:
      - "সবচেয়ে পুরোনো message-এ, কারণ মডেল আগে পড়েছে"
      - "পিন করা তথ্যে, যা আপনার কোড প্রতিটি রিকোয়েস্টে লেখে"
      - "compaction-এর সময় মডেল যে summary লেখে তাতে"
      - "আলাদা কোথাও নয়; গুরুত্বপূর্ণ নিয়ম মডেল নিজেই মনে রাখবে"
    explanation: পুরোনো message compact বা বাদ দেওয়া হয়, আর summary থেকে একটি খুঁটিনাটি বাদ পড়তে পারে। পিন করা তথ্য আপনার নিজের কোড রাখে এবং প্রতিবার আবার লেখে।
exercise:
  prompt: >
    লম্বা tool result context ভরে ফেলে। `shorten(text, limit)` লিখুন। টেক্সটে সর্বোচ্চ `limit` টি অক্ষর থাকলে সেটি অপরিবর্তিত
    রিটার্ন করুন। নইলে প্রথম `limit` টি অক্ষর রিটার্ন করুন, তার পরে ` [cut: <n> characters left out]`।
  hint: "আগে len(text)-কে limit-এর সাথে তুলনা করুন। বাদ পড়া অক্ষরের সংখ্যা len(text) - limit।"
---

## কেন এটা গুরুত্বপূর্ণ

একজন মানুষের সাথে চ্যাট প্রতি turn-এ কয়েকটি বাক্য করে বাড়ে। agent বাড়ে পুরো ফাইল ধরে ধরে। পনেরো ধাপ পরে তার context-এ তিনটি log
ফাইল, একটি database schema এবং বিশটি search result থাকতে পারে, আর তার মাঝখানে কোথাও থাকে সেই বাক্যটি যা আসলে গুরুত্বপূর্ণ:
"payments টেবিলে হাত দেবে না।"

মডেল যেহেতু রিকোয়েস্টে যা আছে শুধু তাই জানে, তাই রিকোয়েস্টের বিষয়বস্তু বেছে নেওয়া মানেই মডেল কী জানবে তা বেছে নেওয়া। এই কাজকে
বলে **context engineering**। একটি চ্যাটকে window-তে আঁটানো AI Engineer track দেখিয়েছে। agent-এ যোগ হয় tool result, লম্বা রান, আর
এমন তথ্য যা কখনো হারানো চলবে না।

## সহজ ব্যাখ্যা

প্রতিটি turn-এ প্রশ্ন করুন: **পরের সিদ্ধান্তটি ভালোভাবে নিতে মডেলের কী দরকার?** তারপর খুঁজে বের করুন context-এ আসলে কী আছে।

```text
 one request of a running agent
 +---------------------------+
 | tool definitions          |  stable        \
 | system prompt             |  stable         > the same in every turn: a cache can reuse it
 | facts that must survive   |  almost stable /
 +---------------------------+
 | summary of old steps      |  replaces many messages
 +---------------------------+
 | recent turns, complete    |  call + result, call + result
 | newest result             |  often the largest single item
 +---------------------------+
 | room for the reply        |  do not forget this part
 +---------------------------+
```

context গুছিয়ে রাখার চারটি হাতিয়ার আছে। এই ক্রমে ব্যবহার করুন:

1. **ঢুকতেই দেবেন না।** উৎসেই tool result ছোট করুন: limit, filter, শুধু দরকারি ফিল্ড। এটিই সবচেয়ে সস্তা ও নিরাপদ ব্যবস্থা।
2. **বাইরে জমা রাখুন।** পুরো log একটি ফাইলে সেভ করুন, মডেলকে একটি ছোট preview ও ফাইলের নাম দিন। পরে সে ফাইলের একটি অংশ পড়তে পারে।
   একে *just-in-time* loading বলে।
3. **Compact।** পুরোনো turn গুলোকে একটি summary দিয়ে বদলান: লক্ষ্য, সিদ্ধান্ত, খোলা সমস্যা, গুরুত্বপূর্ণ নাম ও সংখ্যা।
4. **বাদ দিন।** যে পুরোনো turn কারও লাগে না তা সরান। পুরো turn সরান, কল ও result জোড়ার অর্ধেক কখনো নয়।

এখানে একটি **turn** মানে একটি user request থেকে পরেরটি পর্যন্ত সবকিছু, মাঝের সব tool call সহ। কাটার জন্য এটি নিরাপদ একক, কারণ এতে
পূর্ণ জোড়া থাকে।

**পিন করা তথ্য (pinned facts)** হলো সেসব যা কোনো summary হারাতে পারবে না: ব্যবহারকারীর লক্ষ্য, "read only"-এর মতো সীমা, id, সিদ্ধান্ত।
এগুলো নিজের data structure-এ রাখুন এবং নিজেই context-এ লিখুন। summary উল্লেখ করবে বলে ভরসা করবেন না।

### prompt cache নিয়মটা একটু বদলে দেয়

অনেক provider রিকোয়েস্টের শুরুর অংশ cache করতে পারে, যাতে পুনরাবৃত্ত টেক্সট প্রসেস করা সস্তা ও দ্রুত হয়। cache কাজ করে শুধু শুরুর
অংশটি **হুবহু** একই থাকা পর্যন্ত। তাই স্থির বিষয় আগে ও পরিবর্তনশীল বিষয় শেষে রাখুন, আর প্রতি turn-এ পুরোনো message নতুন করে লিখবেন
না। context কিছুক্ষণ বাড়তে দিয়ে তারপর একবারে, পরিষ্কারভাবে compact করা ভালো।

পুরোনো message সম্পাদনা না করার দ্বিতীয় একটি কারণও আছে। কিছু মডেল এমন thinking block রিটার্ন করে যা তার আগের কথোপকথনের সাথে বাঁধা।
যেমন Claude Opus 5.6-এ, আগের message বদলে দেওয়ার পরে এই block গুলো ফেরত পাঠালে রিকোয়েস্টটি ডিফল্টভাবে বাতিল হয়। compaction-এর পরে
summary থেকে একটি **নতুন** message লিস্ট শুরু করুন, অথবা আপনার provider-এর compaction feature ব্যবহার করুন।

## বাস্তব জীবনের উপমা

একজন সার্জনের পাশে একটি ছোট টেবিল থাকে। হাসপাতালের হাজার হাজার যন্ত্র আছে, কিন্তু টেবিলে থাকে শুধু এই অপারেশনেরগুলো। একজন নার্স
যা আর লাগবে না সরিয়ে নেন এবং পরের জিনিসটি ঠিক সময়মতো এনে দেন।

দেয়ালের একটি কাগজ কখনো সরে না: রোগীর নাম, শরীরের কোন দিক, allergy। সেটিই পিন করা অংশ। কেউ বলে না, "টেবিল ভরে গেছে, allergy-র নোটটা
সরাই, এখানে ওটাই সবচেয়ে পুরোনো।"

## কোড উদাহরণ

এই context manager turn-কে একক ধরে কাজ করে, পিন করা তথ্য রাখে এবং limit পার হলে compact করে। এটি শব্দ গুনে আকার অনুমান করে। আসল
প্রোগ্রাম provider-এর token counter-কে জিজ্ঞেস করত।

```python
def size(item):
    return len(item["text"].split())

class Context:
    def __init__(self, system, limit, keep_turns=1):
        self.system, self.limit, self.keep_turns = system, limit, keep_turns
        self.pinned, self.summary, self.turns = [], "", []

    def start_turn(self, text):
        self.turns.append([{"kind": "user", "text": text}])

    def add(self, kind, text, max_words=12):
        words = text.split()
        if kind == "result" and len(words) > max_words:          # measure 1: shorten at the source
            text = " ".join(words[:max_words]) + f" [cut {len(words) - max_words} words]"
        self.turns[-1].append({"kind": kind, "text": text})

    def total(self):
        fixed = [self.system, self.summary, *self.pinned]
        return sum(len(t.split()) for t in fixed) + sum(size(m) for turn in self.turns for m in turn)

    def compact(self, summarise):
        """Replace old turns by a summary, but only when the limit is passed."""
        if self.total() <= self.limit or len(self.turns) <= self.keep_turns:
            return False
        old, self.turns = self.turns[:-self.keep_turns], self.turns[-self.keep_turns:]
        self.summary = summarise(self.summary, old)
        return True

    def build(self):
        lines = [f"system : {self.system}"] + [f"pinned : {p}" for p in self.pinned]
        if self.summary:
            lines.append(f"summary: {self.summary}")
        return "\n".join(lines + [f"{m['kind']:7}: {m['text']}" for turn in self.turns for m in turn])

def fake_summary(previous, old_turns):              # a model call in a real agent
    asked = "; ".join(turn[0]["text"] for turn in old_turns)
    last = old_turns[-1][-1]["text"]
    return " ".join(filter(None, [previous, f"Done: {asked}. Last answer: {last}"]))

ctx = Context("You are a careful database helper.", limit=60)
ctx.pinned.append("Never change the payments table.")
work = [("Which tables are large?", "SELECT sizes", "orders 90GB payments 40GB " + "small_table 1MB " * 20, "orders is the largest."),
        ("Why is orders large?", "SELECT columns", "column raw_json holds 70GB of old requests", "raw_json fills most of it."),
        ("Propose a fix.", "SELECT oldest", "oldest row is from 2019", "Move old raw_json values to an archive.")]
for question, call, result, answer in work:
    ctx.start_turn(question)
    ctx.add("call", call)
    ctx.add("result", result)
    ctx.add("answer", answer)
    before = ctx.total()
    print(f"{question:25} {before:3} words", "-> compacted to " + str(ctx.total()) if ctx.compact(fake_summary) else "")
print()
print(ctx.build())
```

Anthropic API-তে রিকোয়েস্ট পাঠানোর আগেই আসল আকার মাপা যায়:

```python norun
count = client.messages.count_tokens(model="claude-opus-5-6", system=system, tools=tools, messages=messages)
if count.input_tokens > 100_000:        # your own limit, far below the maximum of the model
    messages = compact(messages)
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম result-এ 44টি শব্দ। `add` বারোটি রাখে এবং কতটি কাটল তা বলে। আরও দরকার হলে মডেল আবার চাইতে পারে।
2. `total` যা যা পাঠানো হবে সব গোনে, system prompt ও পিন করা তথ্যসহ।
3. মোট limit-এর নিচে থাকলে `compact` কিছুই করে না। এতে cache-এর জন্য শুরুর অংশ স্থির থাকে।
4. limit পার হলে সবচেয়ে নতুনটি বাদে সব turn summary ফাংশনে যায়। নতুন turn টি তার কল ও result সহ সম্পূর্ণ থাকে।
5. payments টেবিলের নিয়মটি কোনো turn-এর অংশ নয়। যতবারই compaction হোক, প্রতিটি context-এ এটি আবার প্রিন্ট হয়।
6. `build` অংশগুলোকে একটি নির্দিষ্ট ক্রমে রাখে, সবচেয়ে স্থির থেকে সবচেয়ে সাম্প্রতিক।

## আরেকটি উদাহরণ

compaction ইতিহাস ছোট করে ঘটনার পরে। **Just-in-time loading** শুরু থেকেই একটি বড় ফলাফলকে context-এর বাইরে রাখে: পুরো টেক্সট আপনার
প্রোগ্রামে জমা থাকে, মডেল পায় একটি ছোট handle ও preview, আর দ্বিতীয় একটি tool শুধু সে যে অংশ চায় তাই পড়ে।

```python
STORE = {}

def save_result(text, preview_lines=2):
    name = f"result-{len(STORE) + 1}"
    STORE[name] = text.splitlines()
    head = "\n".join(STORE[name][:preview_lines])
    return f"{name}: {len(STORE[name])} lines. Preview:\n{head}\n(use read_part or find to see more)"

def read_part(name, start, count=3):
    if name not in STORE:
        return f"Error: unknown result {name}. Known: {', '.join(STORE) or 'none'}."
    return "\n".join(STORE[name][start - 1:start - 1 + count])

def find(name, word):
    hits = [f"{n}: {line}" for n, line in enumerate(STORE[name], 1) if word in line]
    return "\n".join(hits[:5]) or f"no line contains {word!r}"

log = "\n".join("ERROR disk full" if n == 137 else f"INFO request {n} ok" for n in range(1, 201))
context = save_result(log)
print(context)
print(find("result-1", "ERROR"))
print(read_part("result-1", 136))
print(len(log), "characters stored,", len(context), "sent")
```

এখানে নতুন যা আছে:

* 200টি লাইনের বদলে মডেল পায় পরে ব্যবহার করার মতো একটি **নাম**, মোট আকার আর দুটি নমুনা লাইন।
* `find` আসল প্রশ্নের সরাসরি উত্তর দেয়। `ERROR`-ওয়ালা একমাত্র লাইন হলো `137`।
* `read_part` সেই লাইনের প্রতিবেশীদের দেখায়: request 136, error, আর request 138।
* কিছুই হারায় না। আউটপুটের শেষ লাইনটি দেখুন: 3887টি অক্ষর জমা আছে, কিন্তু পাঠানো হয়েছে মাত্র 101টি।

## সাধারণ ভুলগুলো

* **না জানিয়ে কাটা।** টেক্সট সরালে বলে দিন। নইলে মডেল বাকিটাকে সম্পূর্ণ ভাবে।
* **summary-র summary।** প্রতিবার খুঁটিনাটি ফিকে হয়। id, path, সংখ্যার মতো হুবহু মান পিন করা অংশে রাখুন।
* **দেরিতে compact করা।** summary-রও জায়গা লাগে, পরের রেসপন্সেরও। window ভরার অনেক আগে শুরু করুন।
* **"নিরাপদে থাকতে" সবকিছু ঢোকানো।** দশটি ডকুমেন্টের মধ্যে একটি প্রাসঙ্গিক হলে সেই একটি দেওয়ার চেয়ে দশটি দেওয়া খারাপ।
* **system prompt-এর শুরুতে ঘড়ি বা random id।** এতে প্রতি turn-এ prompt cache অকেজো হয়ে যায়।
* **এক মডেলের জন্য অন্য provider-এর token গণনা ব্যবহার।** tokenizer আলাদা, তাই যে মডেল ব্যবহার করছেন সেটি দিয়েই গুনুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **কাটা বন্ধ করুন।** প্রথম উদাহরণে ডিফল্ট `max_words=12` বদলে `max_words=100` করুন এবং আবার চালান। *প্রত্যাশিত:* কোথাও `[cut ...]`
   নোট নেই; লাইনগুলো দেখায় `65 words`, তারপর `83 words -> compacted to 40`, তারপর `57 words`, অর্থাৎ compaction এখন এক প্রশ্ন আগে হয়।
2. **যা নেই তা খুঁজুন।** দ্বিতীয় উদাহরণে `find("result-1", "WARN")` কল করুন। *প্রত্যাশিত:* `no line contains 'WARN'`।
3. **শেষ পেরিয়ে পড়ুন।** `read_part("result-1", 199, 5)` কল করুন। *প্রত্যাশিত:* শুধু request 199 ও 200-এর দুটি লাইন, কোনো error ছাড়া।

কোনো রান ব্যয়বহুল হলে কিছু বদলানোর আগে context-এর প্রতিটি অংশের ওজন প্রিন্ট করুন।

## ছোট অ্যাসাইনমেন্ট

`Context`-এ `shares()` নামে একটি মেথড যোগ করুন যা মোটের তুলনায় system, pinned, summary ও turns-এর ভাগ শতাংশে রিটার্ন করে। প্রতিটি
প্রশ্নের পরে প্রিন্ট করুন। তারপর limit কমিয়ে 40 করুন এবং `keep_turns=2` সেট করুন। context কি এখনও আঁটে? নতুন turn গুলোই limit-এর চেয়ে
বড় হলে একটি আসল agent-এর কী করা উচিত তা নিয়ে এক বাক্য লিখুন।

## সারসংক্ষেপ

* context হলো এই turn-এ মডেল যা কিছু জানে তার সবটা। পরের সিদ্ধান্তের জন্য এটি গড়ুন।
* আগে অপ্রয়োজনীয় টেক্সট বাইরে রাখুন, তারপর বাইরে জমা রাখুন, তারপর compact করুন, আর তার পরেই কেবল পুরো turn বাদ দিন।
* লক্ষ্য, সীমা ও হুবহু মান এমন পিন করা অংশে রাখুন যা আপনি নিয়ন্ত্রণ করেন।
* tool call-কে কখনো তার result থেকে আলাদা করবেন না।
* স্থির বিষয় আগে রাখুন, আর সবসময় পুরোনো message সম্পাদনা না করে কদাচিৎ ও পরিষ্কারভাবে compact করুন।
