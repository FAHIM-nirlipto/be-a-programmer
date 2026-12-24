---
title: "Ollama: নিজের মেশিনে Language Model চালান"
objectives:
  - Ollama install করা, একটি মডেল pull করা এবং terminal থেকে তার সাথে chat করা।
  - localhost:11434-এর local HTTP API call করা - /api/generate, /api/chat ও /api/embed।
  - Streaming response (প্রতি লাইনে একটি JSON অবজেক্ট) সামলানো এবং timing field পড়া।
  - নিজের RAM-এ আঁটে এমন আকারের মডেল বেছে নেওয়া এবং এক বাক্যে quantisation ব্যাখ্যা করা।
quiz:
  - question: কোন command chat শুরু না করেই একটি মডেল ডাউনলোড করে?
    options: ["ollama run llama3.2", "ollama pull llama3.2", "ollama serve llama3.2", "ollama get llama3.2"]
    explanation: "`ollama pull` ডাউনলোড করে; `ollama run` দরকার হলে ডাউনলোড করে তারপর interactive chat খোলে।"
  - question: Ollama সার্ভার default হিসেবে কোন ঠিকানায় শোনে?
    options: ["http://localhost:8080", "http://localhost:11434", "http://localhost:5000", "https://api.ollama.com"]
    explanation: Local API শোনে 11434 port-এ। আপনি port-টি উন্মুক্ত না করলে কিছুই আপনার মেশিনের বাইরে যায় না।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: Streaming-এ প্রতিটি লাইন একটি JSON অবজেক্ট, যাতে টেক্সটের পরের টুকরোটি থাকে। জুড়লে পুরো উত্তর পাওয়া যায়।
  - question: আপনার laptop-এ 8 GB RAM। শুরু করার জন্য কোন মডেল সবচেয়ে বাস্তবসম্মত?
    options:
      - "70 billion প্যারামিটারের একটি মডেল"
      - "ছোট (প্রায় 1-4 billion প্যারামিটার) quantise করা একটি মডেল"
      - "যেকোনো মডেল - RAM-এ কিছু যায় আসে না"
      - "শুধু নামে 'large' আছে এমন মডেল"
    explanation: 4-bit quantise করা মডেলে প্রতি billion প্যারামিটারে মোটামুটি 0.5-0.7 GB আর কিছু overhead লাগে; ছোট মডেল 8 GB-তে অনায়াসে আঁটে।
  - question: "\"Quantisation\" (যেমন একটি q4 মডেল) মানে কী?"
    options:
      - "মডেলটি কম ডকুমেন্টে train করা"
      - "Weight কম bit-এ রাখা হয়, ফলে মডেল ছোট ও দ্রুত হয়, মান সামান্য কমে"
      - "মডেলটি শুধু সংখ্যার প্রশ্নের উত্তর দেয়"
      - "মডেলটি cloud-এ চলে"
    explanation: Quantise করা weight (16-এর বদলে 4-8 bit) memory অনেক কমায়, আর এ কারণেই local মডেল বাস্তবে চালানো যায়।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: প্রতিটি turn একটিমাত্র system মেসেজের সাথে একটি user মেসেজ ও একটি assistant মেসেজ যোগ করে।
  - question: /api/chat-এ আপনার দ্বিতীয় প্রশ্ন "Give an example", কিন্তু মডেল জানে না কিসের উদাহরণ। কেন?
    options:
      - "Ollama একটি রিকোয়েস্টের পর মডেল ভুলে যায়"
      - "আপনার প্রোগ্রাম আগের মেসেজগুলো আবার পাঠায়নি"
      - "Port বদলে গেছে"
      - "Streaming চালু ছিল"
    explanation: API কথোপকথন মনে রাখে না। Client-কেই ইতিহাস রাখতে হয় এবং প্রতিটি রিকোয়েস্টে পাঠাতে হয়।
exercise:
  prompt: >
    Ollama-র শেষ streamed অবজেক্টে থাকে `eval_count` (generate হওয়া token) আর `eval_duration` (nanosecond)।
    `tokens_per_second(final)` সম্পূর্ণ করুন এবং 1 দশমিক ঘরে গতি প্রিন্ট করুন।
  hint: "seconds = final['eval_duration'] / 1_000_000_000; return final['eval_count'] / seconds।"
---

## কেন এটা গুরুত্বপূর্ণ

Paid AI API সুবিধাজনক, কিন্তু প্রতি token-এ টাকা লাগে, internet লাগে, আর আপনার ডেটা অন্যের সার্ভারে যায় - অনেক কোম্পানি, স্কুল আর
হাসপাতালের কাছে যা একেবারেই অগ্রহণযোগ্য। **Ollama** এক command-এ open-weight language ও embedding মডেল local-এ চালায় এবং একটি সরল HTTP
API দিয়ে সেগুলো ব্যবহার করতে দেয়। এই academy-র জন্য এর মানে প্রতিটি AI প্রজেক্ট বিনামূল্যে ও offline বানানো যায়। আপনার career-এর জন্য
মানে দ্রুত prototype করতে পারা, সংবেদনশীল ডেটা মেশিনেই রাখা, আর মডেলের আকারের সাথে performance-এর আসল trade-off বোঝা।

## সহজ ব্যাখ্যা

Ollama দুটি জিনিস: মডেল ডাউনলোড ও সামলানোর একটি **command-line tool**, এবং **11434** port-এ HTTP রিকোয়েস্টের উত্তর দেওয়া একটি
**local সার্ভার**।

Official website থেকে install করুন (Windows ও macOS-এ installer; Linux-এ এক লাইনের install script)। তারপর:

```bash norun
ollama pull llama3.2            # download a small chat model (a few GB)
ollama pull nomic-embed-text    # download an embedding model for RAG
ollama list                     # show downloaded models and their sizes
ollama run llama3.2             # interactive chat in the terminal (type /bye to quit)
ollama ps                       # which models are loaded in memory right now
ollama rm llama3.2              # delete a model to free disk space
```

Desktop অ্যাপ সার্ভারটি নিজেই চালু করে; Linux-এ বা terminal থেকে `ollama serve` চালাতে পারেন।

যে তিনটি API endpoint সবচেয়ে বেশি লাগবে:

| Endpoint | কাজ | প্রধান field |
|---|---|---|
| `POST /api/generate` | একটি prompt দিলে টেক্সট | `model`, `prompt`, `stream`, `options` |
| `POST /api/chat` | মেসেজ লিস্ট দিলে পরের মেসেজ; `tools` সাপোর্ট করে | `model`, `messages`, `stream`, `tools` |
| `POST /api/embed` | টেক্সট দিলে embedding vector | `model`, `input` |

Default হিসেবে response **stream** হয়: token তৈরি হওয়ার সাথে সাথে সার্ভার প্রতি লাইনে একটি করে JSON অবজেক্ট পাঠায়, আর শেষ অবজেক্টে থাকে
`"done": true` ও timing-এর পরিসংখ্যান। একটিমাত্র JSON অবজেক্ট পেতে `"stream": false` দিন। Generation-এর setting যায় `options`-এ, যেমন
`{"temperature": 0, "num_ctx": 4096}`।

মডেলের আকার গুরুত্বপূর্ণ। প্যারামিটার সংখ্যা (1B, 3B, 8B, 70B) মোটামুটিভাবে মান আর memory-র চাহিদা ঠিক করে। Ollama-র default ডাউনলোড
**quantise করা** (সাধারণত 4-bit), তাই একটি 8B মডেলে লাগে মোটামুটি 5 GB RAM বা GPU memory। GPU থাকলে অনেক দ্রুত হয়, তবে ছোট মডেল আধুনিক CPU-
তেও মেনে নেওয়ার মতো চলে।

## বাস্তব জীবনের উপমা

Cloud AI API ব্যবহার করা মানে খাবার delivery order করা: সুবিধাজনক, কিন্তু প্রতিবার টাকা দিতে হয় আর restaurant আপনার ঠিকানা দেখে। Ollama
হলো বাড়িতে রান্নাঘর থাকা: উপকরণ একবার কেনেন (মডেল ডাউনলোড), যতবার খুশি বিনামূল্যে রাঁধেন, আর কী খাচ্ছেন বাইরের কেউ জানে না। বড় রান্নাঘর
(বেশি RAM, GPU) হলে শৌখিন পদ (বড় মডেল) দ্রুত রাঁধা যায়।

## কোড উদাহরণ

নিচের client-টি শুধু standard library ব্যবহার করে। এটির জন্য চলন্ত Ollama সার্ভার দরকার, তাই `norun` চিহ্নিত - `ollama pull llama3.2`-এর পর
নিজের মেশিনে চালান।

```python norun
import json
import urllib.request

OLLAMA = "http://localhost:11434"

def post(path, body):
    req = urllib.request.Request(OLLAMA + path, data=json.dumps(body).encode("utf-8"),
                                 headers={"Content-Type": "application/json"})
    return urllib.request.urlopen(req, timeout=120)

# 1) one-shot generation, no streaming
with post("/api/generate", {"model": "llama3.2", "prompt": "Name three rivers in Bangladesh.",
                            "stream": False, "options": {"temperature": 0}}) as resp:
    data = json.loads(resp.read())
    print(data["response"])

# 2) chat with streaming: read one JSON object per line
messages = [{"role": "system", "content": "You are a concise tutor."},
            {"role": "user", "content": "What is an embedding? One sentence."}]
with post("/api/chat", {"model": "llama3.2", "messages": messages}) as resp:
    for line in resp:
        chunk = json.loads(line)
        print(chunk["message"]["content"], end="", flush=True)
        if chunk.get("done"):
            print(f"\n[{chunk['eval_count']} tokens]")

# 3) embeddings for RAG
with post("/api/embed", {"model": "nomic-embed-text", "input": ["annual leave policy"]}) as resp:
    vector = json.loads(resp.read())["embeddings"][0]
    print(len(vector), "dimensions")
```

একই API terminal থেকে curl দিয়েও call করা যায়:

```bash norun
curl http://localhost:11434/api/generate -d '{"model": "llama3.2", "prompt": "Hello", "stream": false}'
```

আর এখনই চালিয়ে দেখার মতো একটি টুকরো - রেকর্ড করা একটি stream parse করা, client ঠিক যেভাবে করে:

```python
import json

recorded = [
    '{"model":"llama3.2","message":{"role":"assistant","content":"Dhaka "},"done":false}',
    '{"model":"llama3.2","message":{"role":"assistant","content":"is the capital."},"done":false}',
    '{"model":"llama3.2","message":{"role":"assistant","content":""},"done":true,'
    '"eval_count":6,"eval_duration":300000000,"total_duration":900000000}',
]
text = ""
for line in recorded:
    chunk = json.loads(line)
    text += chunk["message"]["content"]
    if chunk["done"]:
        speed = chunk["eval_count"] / (chunk["eval_duration"] / 1e9)
        print(text)
        print(f"{chunk['eval_count']} tokens at {speed:.1f} tokens/s, total {chunk['total_duration'] / 1e9:.1f}s")
```

## ধাপে ধাপে বিশ্লেষণ

1. `post` শুধু `urllib` দিয়ে JSON body-সহ একটি HTTP POST বানায় - বাড়তি কোনো package install করতে হয় না।
2. `"stream": False` দিলে `/api/generate` একটি JSON অবজেক্ট ফেরত দেয়, যার `response` field-এ পুরো টেক্সট। `temperature: 0` বারবার চালালেও একই
   উত্তর দেয়, টেস্টের জন্য যা চাই।
3. `/api/chat` নেয় পরিচিত `messages` লিস্ট। Streaming default, তাই response body লাইন ধরে পড়া হয়; প্রতিটি লাইন assistant মেসেজের পরের টুকরোসহ
   একটি পূর্ণ JSON অবজেক্ট।
4. শেষ অবজেক্টে থাকে `done: true` আর পরিসংখ্যান: `eval_count` (generate হওয়া token) ও **nanosecond**-এ সময়কাল। ভাগ করলে পাওয়া যায় tokens per
   second - আপনার প্রধান performance সংখ্যা।
5. `/api/embed` `embeddings`-এর নিচে vector-এর একটি লিস্ট ফেরত দেয়, প্রতিটি input স্ট্রিংয়ের জন্য একটি - এটাই আপনার vector store-এর input।
6. চালানোর মতো উদাহরণটি রেকর্ড করা stream আবার চালায়, যাতে সার্ভার ছাড়াই parsing-এর অনুশীলন করতে পারেন।

## আরেকটি উদাহরণ

আসল chat-এর স্মৃতি লাগে, আর `/api/chat` কিছুই মনে রাখে না। আপনার প্রোগ্রাম মেসেজগুলো রাখে এবং প্রতিবার পুরো লিস্ট পাঠায়। সার্ভারটি এখানে নকল,
তাই Ollama ছাড়াই চালাতে পারবেন।

```python
import json

history = [{"role": "system", "content": "You are a concise tutor."}]

def fake_ollama(body):
    # stands in for POST /api/chat with "stream": false
    turns = sum(1 for m in body["messages"] if m["role"] == "user")
    text = f"answer {turns}, after reading {len(body['messages'])} messages"
    return json.dumps({"message": {"role": "assistant", "content": text}, "done": True,
                       "prompt_eval_count": 20 * len(body["messages"]), "eval_count": 8})

def ask(question):
    history.append({"role": "user", "content": question})
    body = {"model": "llama3.2", "messages": history, "stream": False,
            "options": {"temperature": 0, "num_ctx": 4096}}
    data = json.loads(fake_ollama(body))
    history.append(data["message"])                 # remember the reply for the next turn
    used = data["prompt_eval_count"] + data["eval_count"]
    print(f"{data['message']['content']} | {used} of {body['options']['num_ctx']} tokens")

ask("What is a token?")
ask("Give an example.")
ask("And in Bangla?")
print(len(history), "messages stored")
```

এখানে নতুন যা আছে:

* `history` শুরু হয় system মেসেজ দিয়ে, আর প্রতি turn-এ দুটি entry বাড়ে: আপনার প্রশ্ন ও উত্তর।
* Request body-টি ঠিক যা `/api/chat`-এ পাঠাতেন, `stream` বন্ধ এবং `options`-এ `num_ctx`-সহ।
* `prompt_eval_count` (input token) আর `eval_count` (output token) যোগ করলে বোঝা যায় context কতটা ভরেছে: `4096`-এর মধ্যে `48`, তারপর `88`,
  তারপর `128`। এখানকার সংখ্যা নকল সার্ভারের বানানো; আসল সার্ভার token গোনে এবং cache করা prompt পুনর্ব্যবহার করলে কম input token জানাতে
  পারে।
* তিনটি প্রশ্নের পর প্রোগ্রাম প্রিন্ট করে `7 messages stored`। লম্বা chat-এ context ভরার আগেই ছাঁটতে বা সংক্ষেপ করতে হবে।

## সাধারণ ভুলগুলো

* **11434 port-এ "Connection refused"।** সার্ভার চলছে না - Ollama অ্যাপ বা `ollama serve` চালু করুন।
* **Model not found।** আগে pull করুন (`ollama pull <name>`) এবং `ollama list` যে নাম দেখায় হুবহু সেটি ব্যবহার করুন, `:3b`-এর মতো tag নামালে
  সেটিসহ।
* **Streamed body-কে একটি JSON document ভাবা।** পুরো body-তে `json.loads` ব্যর্থ হয় - লাইন ধরে parse করুন, অথবা `"stream": false` দিন।
* **RAM-এর তুলনায় বড় মডেল বাছা।** Disk-এ swap করে হামাগুড়ি দেবে, নয়তো load-ই হবে না। ছোট দিয়ে শুরু করে tokens per second মাপুন।
* **11434 port network-এ উন্মুক্ত করা।** API-তে কোনো authentication নেই। localhost-এই বেঁধে রাখুন বা সামনে authentication-সহ proxy দিন।
* **Context-এর আকার ভুলে যাওয়া।** লম্বা RAG prompt default context ছাড়িয়ে যেতে পারে; `options`-এ `num_ctx` দিন (বড় context-এ বেশি memory
  লাগে)।

## নিজে চেষ্টা করুন

Chat-এর স্মৃতি নিয়ে তিনটি ছোট অনুশীলন।

1. **আরেকটি turn।** চতুর্থ একটি প্রশ্ন করুন।
   *প্রত্যাশিত:* `answer 4, after reading 8 messages | 168 of 4096 tokens`।
2. **নতুন chat।** শুধু system মেসেজ রেখে দেয় এমন `reset()` লিখুন, call করুন, তারপর আবার জিজ্ঞেস করুন।
   *প্রত্যাশিত:* `answer 1, after reading 2 messages`।
3. **ছাঁটা।** পুরো `history` রাখুন, কিন্তু পাঠান শুধু system মেসেজ ও শেষ 3টি মেসেজ।
   *প্রত্যাশিত:* তৃতীয় প্রশ্নে প্রিন্ট হয় `answer 2, after reading 4 messages | 88 of 4096 tokens`।

এগুলো কাজ করলে একই কোড আসল সার্ভারের দিকে ঘুরিয়ে token-এর সংখ্যা তুলনা করুন।

## ছোট অ্যাসাইনমেন্ট

Ollama install করে একটি ছোট chat মডেল আর `nomic-embed-text` pull করুন। `norun` client-টি নিজের মেশিনে চালান। তারপর মাপুন: একই প্রশ্ন
`temperature` 0 দিয়ে তিনবার আর 1.0 দিয়ে তিনবার করে উত্তরগুলো তুলনা করুন; দুটি ভিন্ন আকারের মডেলে tokens per second লিখে রাখুন। মডেল, disk-এ
আকার (`ollama list` থেকে), ব্যবহৃত RAM (`ollama ps` থেকে) আর tokens per second দিয়ে একটি ছোট টেবিল বানান।

## সারসংক্ষেপ

* `ollama pull` মডেল নামায়, `ollama run` chat করে, `ollama list/ps/rm` সেগুলো সামলায়।
* `http://localhost:11434`-এর local API দেয় `/api/generate`, `/api/chat` (tool-সহ) এবং `/api/embed`।
* Response stream হয় প্রতি লাইনে একটি JSON অবজেক্ট হিসেবে; শেষ অবজেক্টে থাকে token সংখ্যা আর nanosecond-এ সময়।
* Quantise করা ছোট মডেল সাধারণ laptop-এ চলে; আপনার RAM যে আকার ধরতে পারে সেটি বেছে নিন।
* API localhost-এই রাখুন - এতে কোনো authentication নেই।
