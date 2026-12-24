---
title: "Hugging Face দিয়ে tokenizer ও pretrained transformer"
objectives:
  - transformer কেন subword token ব্যবহার করে এবং BPE ও WordPiece কীভাবে শব্দ ভাগ করে তা ব্যাখ্যা করা।
  - context window-কে attention-এর খরচ ও KV cache-এর সাথে সম্পর্কিত করা।
  - Hugging Face pipeline, AutoTokenizer ও AutoModel ক্লাস দিয়ে pretrained মডেল লোড করে চালানো।
  - একটি আসল কাজের জন্য prompting, retrieval ও fine-tuning (LoRA-সহ)-এর মধ্যে সিদ্ধান্ত নেওয়া।
quiz:
  - question: আধুনিক transformer পুরো শব্দের বদলে subword token ব্যবহার করে কেন?
    options:
      - "subword থাকলে মডেল GPU ছাড়াই চলে"
      - "একটি স্থির, মাঝারি vocabulary দিয়েও যেকোনো শব্দ বানান করা যায় - বিরল ও নতুন শব্দ 'unknown' না হয়ে জানা টুকরো দিয়ে গড়া হয়"
      - "পুরো শব্দকে সংখ্যায় রূপান্তর করা যায় না"
      - "subword থাকলে embedding লাগে না"
    explanation: শব্দ-স্তরের vocabulary হয় বিশাল, নয় অজানা শব্দে ভরা। subword সাধারণ শব্দ অটুট রাখে এবং বিরলগুলোকে পুনর্ব্যবহারযোগ্য অংশে ভাগ করে।
  - question: "BPE training শুরু হয় পাশাপাশি জোড়া গুনে। এটি কী প্রিন্ট করে?"
    explanation: "জোড়াগুলো হলো (b,a), (a,n), (n,a), (a,n), (n,a)। (a,n) ও (n,a) দুবার করে আছে; সমান হলে most_common প্রথমে দেখা ক্রম রাখে, তাই (a,n) জেতে।"
  - question: আপনি "google-bert/bert-base-uncased" মডেলটি লোড করলেন। কোন tokenizer ব্যবহার করতেই হবে?
    options:
      - "যেকোনো ইংরেজি tokenizer"
      - "GPT-2 tokenizer, কারণ সেটি সবচেয়ে জনপ্রিয়"
      - "সেই একই checkpoint-এর সাথে save করা tokenizer, যেমন AutoTokenizer.from_pretrained(\"google-bert/bert-base-uncased\")"
      - "whitespace ধরে split"
    explanation: token id হলো একটি নির্দিষ্ট vocabulary-তে অবস্থান। ভিন্ন tokenizer এমন id দেয় যা মডেলের কাছে অন্য token বোঝায়।
  - question: "Attention প্রতিটি token-কে প্রতিটি token-এর সাথে তুলনা করে। এটি কী প্রিন্ট করে (মিলিয়ন হিসেবে score)?"
    explanation: sequence দৈর্ঘ্য দ্বিগুণ করলে প্রতি layer-এ প্রতি head-এর attention score-এর সংখ্যা চারগুণ হয় - context সীমার পেছনের বর্গাকার খরচ।
  - question: "একটি কোম্পানির ছুটির নীতি প্রতি মাসে বদলায় এবং assistant-কে বর্তমান সংস্করণ উদ্ধৃত করতে হবে। সবার আগে কোন পদ্ধতি সবচেয়ে ভালো?"
    options:
      - "প্রতি মাসে নীতির উপর একটি মডেল fine-tune করা"
      - "বর্তমান নীতির text retrieve করে স্পষ্ট নির্দেশনাসহ prompt-এ রাখা (RAG)"
      - "শূন্য থেকে একটি নতুন transformer train করা"
      - "temperature বাড়ানো"
    explanation: Fine-tuning ধরন ও format ভালো শেখায়, কিন্তু ঘন ঘন বদলানো তথ্য ঢোকানোর জন্য দুর্বল উপায়। Retrieval উত্তরকে হালনাগাদ ও উদ্ধৃতিযোগ্য রাখে।
  - question: "transformers.pipeline(\"sentiment-analysis\", model=...) আপনার জন্য কী কী একত্র করে দেয়?"
    options:
      - "শুধু মডেলের weight"
      - "tokenization, মডেলের forward pass এবং আউটপুটকে পাঠযোগ্য label ও score-এ post-processing"
      - "একটি web server"
      - "আপনার ডেটায় fine-tuning"
    explanation: pipeline একটি সুবিধাজনক মোড়ক - pre-process, রান, post-process। প্রতিটি ধাপে নিয়ন্ত্রণ দরকার হলে Auto ক্লাস ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: "## চিহ্নগুলো সরিয়ে জোড়া দিলে শব্দটি ফিরে আসে। এটি গণনায় একটি শব্দ, কিন্তু তিনটি token।"
  - question: আপনি truncation=True দিয়ে 512-token সীমার একটি encoder-এ লম্বা একটি চুক্তিপত্র পাঠালেন, আর উত্তর শেষ পাতাগুলো উপেক্ষা করল। কেন?
    options:
      - "মডেল শুধু যে পাতাগুলো গুরুত্বপূর্ণ মনে করে সেগুলো পড়ে"
      - "সীমার পরের সবকিছু মডেল দেখার আগেই কেটে ফেলা হয়েছে"
      - "tokenizer সংখ্যাগুলো সরিয়ে দিয়েছে"
      - "temperature খুব কম ছিল"
    explanation: "truncation সীমার বাইরের token ফেলে দেয়। লম্বা ডকুমেন্টকে chunk-এ ভাগ করুন, অথবা বড় context window-র মডেল ব্যবহার করুন।"
exercise:
  prompt: >
    BERT WordPiece tokenization ব্যবহার করে: বর্তমান অবস্থান থেকে vocabulary-তে থাকা সবচেয়ে LONGEST টুকরোটি বারবার নিন,
    যেখানে শব্দের শুরুতে নয় এমন টুকরো `##` prefix দিয়ে লেখা হয়। কোনো অবস্থানে কোনো টুকরো না মিললে পুরো শব্দটি `[UNK]`
    হয়ে যায়। `wordpiece(word, vocab)` সম্পূর্ণ করুন এবং প্রতিটি শব্দের token প্রিন্ট করুন।
  hint: "দুটি index ব্যবহার করুন: start, আর len(word) থেকে start + 1 পর্যন্ত ছোট হতে থাকা end। candidate হলো word[start:end], start > 0 হলে সামনে '##'।"
---

## কেন এটা গুরুত্বপূর্ণ

attention কীভাবে কাজ করে তা জানা গল্পের অর্ধেক। আসল প্রজেক্টে আপনি অন্য কারও pretrained transformer লোড করেন, তাকে text
দেন, আর তার আউটপুট পড়েন - এবং বেশিরভাগ বাগ ঘটে কিনারায়: ভুল tokenizer, context window-র চেয়ে লম্বা text, ভুলে যাওয়া
special token, ভুল কাজের জন্য বাছা মডেল, অথবা এমন কাজে সপ্তাহের পর সপ্তাহ fine-tuning যেখানে ভালো একটি prompt-ই যথেষ্ট ছিল।
এই লেসন সেই কিনারাগুলো নিয়ে: text কীভাবে token হয়, context window কী দিয়ে সীমিত, Hugging Face `transformers` লাইব্রেরি
কীভাবে ব্যবহার করতে হয়, এবং কখন (কদাচিৎ) fine-tune করতে হয়।

## সহজ ব্যাখ্যা

**Tokenization** text-কে মডেলের পড়ার integer id-তে রূপান্তর করে। তিনটি নকশা আছে:

* **Word-level** - প্রতি শব্দে একটি id। সরল, কিন্তু vocabulary বিস্ফোরিত হয় এবং প্রতিটি অদেখা শব্দ `[UNK]` হয়ে যায়।
* **Character-level** - ক্ষুদ্র vocabulary, কিন্তু sequence খুব লম্বা হয়, যা attention-এর জন্য ব্যয়বহুল।
* **Subword** - সেই আপস যা প্রতিটি আধুনিক মডেল ব্যবহার করে। ঘন ঘন আসা শব্দ অটুট থাকে (`the`), বিরলগুলো অংশ দিয়ে গড়া হয়
  (`token` + `izer` + `s`)।

প্রধান subword algorithm:

* **BPE (byte-pair encoding)** - GPT-2, GPT-4 শ্রেণির মডেল, Llama 3, Qwen। training শুরু হয় একক অক্ষর থেকে (আধুনিক সংস্করণ
  কাঁচা *byte* ব্যবহার করে, তাই যেকোনো text, emoji বা ভাষা encode করা যায়) এবং vocabulary লক্ষ্য সাইজে (মোটামুটি 32k থেকে
  200k) না পৌঁছানো পর্যন্ত বারবার **সবচেয়ে ঘন ঘন পাশাপাশি আসা জোড়াটি merge করে** একটি নতুন token বানায়। নতুন text encode
  করার সময় শেখা merge-গুলো একই ক্রমে আবার প্রয়োগ হয়।
* **WordPiece** - BERT। একই ধরনের ধারণা, একটি likelihood score দিয়ে merge বাছে, এবং শব্দের পরবর্তী টুকরোগুলোকে `##` দিয়ে
  চিহ্নিত করে।
* **Unigram / SentencePiece** - T5, Gemma ও অন্যান্য। space-কে একটি সাধারণ চিহ্ন `▁` হিসেবে ধরে, তাই শব্দের মাঝে space নেই
  এমন ভাষাতেও কাজ করে।

tokenizer **special token**-ও যোগ করে: BERT-এ `[CLS]` ও `[SEP]`, Llama-তে একটি beginning-of-text token, আর system, user ও
assistant-এর পালা আলাদা করার **chat template** চিহ্ন। প্রতিটি checkpoint-এর নিজস্ব।

**Context window** হলো মডেল যে সবচেয়ে লম্বা sequence process করতে পারে। দুটি খরচ এটিকে সীমিত করে: attention score দৈর্ঘ্যের
বর্গের সাথে বাড়ে, আর generation-এর সময় মডেল একটি **KV cache** রাখে - প্রতিটি layer-এ আগের প্রতিটি token-এর key ও value - যাতে
প্রতিটি নতুন token-এর জন্য সেগুলো আবার হিসাব করতে না হয়। সেই cache context-এর সাথে রৈখিকভাবে বাড়ে এবং প্রায়ই মানুষের
প্রত্যাশার চেয়ে বেশি GPU মেমরি নেয়।

**Hugging Face `transformers`** (নিচের কোড 4.4x রিলিজ ও নতুন v5 ধারা দুটিতেই চলে; v5 একই Auto ক্লাস রাখে, তবে শুধু PyTorch)
Hub-এর লক্ষ লক্ষ checkpoint-এর জন্য একটিই interface দেয়:

* `pipeline(task, model=...)` - এক কলে tokenize, রান ও post-process।
* `AutoTokenizer.from_pretrained(name)` - একটি checkpoint-এর মানানসই tokenizer।
* `AutoModel...` ক্লাস - `AutoModel` hidden state ফেরত দেয়, `AutoModelForSequenceClassification` একটি classification head
  যোগ করে, `AutoModelForCausalLM` একটি next-token head ও `generate()` যোগ করে।

নিজের কাজের জন্য **মডেল মানিয়ে নেওয়া**, সবচেয়ে সস্তা থেকে সবচেয়ে ব্যয়বহুল: ভালো একটি **prompt** লিখুন (উদাহরণসহ);
**retrieval** যোগ করুন যাতে মডেল আপনার ডকুমেন্ট পড়ে; label করা উদাহরণে weight **fine-tune** করুন। পূর্ণ fine-tuning প্রতিটি
weight update করে; **LoRA** (`peft` লাইব্রেরি দিয়ে) মডেলকে freeze করে ছোট low-rank adapter matrix train করে, যা মেমরির
প্রয়োজন নাটকীয়ভাবে কমায়। fine-tuning সবচেয়ে ভালো ধারাবাহিক format, tone বা সংকীর্ণ classification কাজে - তথ্য হালনাগাদ রাখার
জন্য নয়।

## বাস্তব জীবনের উপমা

Tokenization হলো এক বাক্স stamp হাতে একজন ছাপাকারের মতো। প্রতিটি শব্দের জন্য আলাদা stamp লাগলে গুদাম দরকার হতো; প্রতি অক্ষরে
একটি stamp হলে ছাপা অসহ্য ধীর হতো। তাই ছাপাকার সাধারণ শব্দ ও সাধারণ খণ্ডের (`ing`, `tion`, `pre`) stamp রাখেন আর অস্বাভাবিক
যেকোনো কিছু ছোট stamp দিয়ে বানান করেন। সেই stamp-এর বাক্স কীভাবে বাছা হয়েছিল তার উত্তরই BPE: যে দুটি stamp সবচেয়ে বেশি
পাশাপাশি ব্যবহার হতো, সেগুলো ঝালাই করে একটি নতুন stamp বানানো হলো। এক মডেলে আরেক মডেলের tokenizer ব্যবহার করা মানে ছাপাকারের
হাতে ভিন্ন বাক্সের stamp দেওয়া - আকৃতিগুলো খাপে বসে না।

## কোড উদাহরণ

আগে থেকে শেখা merge-এর একটি list দিয়ে BPE encoding (রান করা যায়, সাধারণ পাইথন)। আসল BPE tokenizer-এর মতোই merge-গুলো যে
ক্রমে শেখা হয়েছিল সেই ক্রমে প্রয়োগ হয়।

```python
def bpe_encode(word, merges):
    tokens = list(word)
    for a, b in merges:                     # earliest-learned merges first
        i = 0
        while i < len(tokens) - 1:
            if tokens[i] == a and tokens[i + 1] == b:
                tokens[i:i + 2] = [a + b]   # weld the pair into one token
            else:
                i += 1
    return tokens

merges = [("e", "r"), ("l", "o"), ("lo", "w"), ("n", "e"), ("ne", "w"),
          ("low", "er"), ("e", "s"), ("es", "t")]
vocab = sorted({ch for word in ["lower", "lowest", "newer", "slow", "flowers"] for ch in word}
               | {a + b for a, b in merges})
ids = {tok: i for i, tok in enumerate(vocab)}

for word in ["lower", "lowest", "newer", "slow", "flowers"]:
    tokens = bpe_encode(word, merges)
    print(f"{word:8} -> {tokens} ids={[ids[t] for t in tokens]}")
```

আসল pretrained মডেল ব্যবহার (weight download করে, তাই এখানে `norun`; install করুন `pip install transformers torch` দিয়ে):

```python norun
from transformers import pipeline, AutoTokenizer, AutoModel, AutoModelForCausalLM

# 1) one-line pipeline - always pin the model name instead of relying on the default
classifier = pipeline("sentiment-analysis",
                      model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
print(classifier("The delivery was late, but the food was excellent."))
# [{'label': 'POSITIVE', 'score': 0.99...}]

# 2) tokenizer + bare model: inspect tokens and hidden states
name = "google-bert/bert-base-uncased"
tok = AutoTokenizer.from_pretrained(name)
enc = tok("Tokenizers split unbelievable words.", return_tensors="pt")
print(tok.convert_ids_to_tokens(enc["input_ids"][0]))   # ['[CLS]', 'token', '##izer', '##s', ...]
model = AutoModel.from_pretrained(name)
out = model(**enc)
print(out.last_hidden_state.shape)                       # torch.Size([1, n_tokens, 768])

# 3) a small chat model: the chat template inserts the special tokens for you
chat_name = "Qwen/Qwen2.5-0.5B-Instruct"
chat_tok = AutoTokenizer.from_pretrained(chat_name)
lm = AutoModelForCausalLM.from_pretrained(chat_name)
messages = [{"role": "user", "content": "Explain self-attention in one sentence."}]
inputs = chat_tok.apply_chat_template(messages, add_generation_prompt=True,
                                      return_tensors="pt", return_dict=True)
generated = lm.generate(**inputs, max_new_tokens=60)
new_tokens = generated[0][inputs["input_ids"].shape[1]:]
print(chat_tok.decode(new_tokens, skip_special_tokens=True))
```

## ধাপে ধাপে বিশ্লেষণ

1. `bpe_encode` শুরু করে একক অক্ষর থেকে: `lower` হলো `l o w e r`।
2. merge 1 `(e, r)` দেয় `l o w er`; merge 2 `(l, o)` দেয় `lo w er`; merge 3 `(lo, w)` দেয় `low er`; merge 6 `(low, er)`
   পুরো শব্দটিকে ঝালাই করে একটি token `lower` বানায়।
3. `lowest` হয় `low` + `est`, `newer` হয় `new` + `er`, `slow` হয় `s` + `low`, আর অদেখা শব্দ `flowers`-ও পরিষ্কারভাবে
   `f` + `lower` + `s` হিসেবে encode হয় - কোনো unknown token লাগে না।
4. `ids` প্রতিটি token-কে একটি সংখ্যায় map করে। আসল vocabulary একইভাবে কাজ করে, শুধু হাজার হাজার entry-সহ; এই id-গুলো আগের
   লেসনের embedding টেবিলকে index করে।
5. Hugging Face কোডে `pipeline` তিনটি ধাপ লুকিয়ে রাখে। মডেলের নাম pin করলে ফলাফল পুনরুৎপাদনযোগ্য থাকে, কারণ লাইব্রেরির
   version বদলালে কোনো কাজের ডিফল্ট মডেল বদলাতে পারে।
6. `AutoTokenizer` ও `AutoModel` checkpoint-এর config পড়ে সঠিক ক্লাস বাছে। BERT tokenizer আপনাআপনি `[CLS]` ও `[SEP]` যোগ
   করে, আর `last_hidden_state`-এ প্রতি token-এ একটি 768-মাত্রিক ভেক্টর থাকে - এগুলো pool করলেই একটি sentence embedding পাবেন।
7. `apply_chat_template` মডেলের নিজস্ব role চিহ্ন দিয়ে কথোপকথনটি সাজায়; `generate` next-token prediction loop চালায় (ভেতরে
   KV cache ব্যবহার করে); prompt-এর token কেটে ফেললে শুধু উত্তরটি থাকে।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল শব্দ ভাগ করা নিয়ে। দ্বিতীয় একটি দৈনন্দিন সমস্যা হলো **লম্বা ডকুমেন্টকে context window-তে আঁটানো**। text-কে
চুপচাপ কেটে ফেলতে না দিয়ে token list-কে overlap-সহ chunk-এ ভাগ করুন।

```python
def chunk_tokens(tokens, max_len, overlap, specials=("[CLS]", "[SEP]")):
    room = max_len - len(specials)                 # special tokens use space too
    if not 0 <= overlap < room:
        raise ValueError("overlap must be smaller than the room left for text")
    start_token, end_token = specials
    chunks, start = [], 0
    while True:
        piece = tokens[start:start + room]
        chunks.append([start_token] + piece + [end_token])
        if start + room >= len(tokens):
            return chunks
        start += room - overlap                    # step back a little each time

tokens = "our refund policy allows returns within seven days of delivery only".split()
print("tokens:", len(tokens))
print("truncated:", " ".join(tokens[:6]))

for i, chunk in enumerate(chunk_tokens(tokens, max_len=8, overlap=2), start=1):
    print(i, len(chunk), " ".join(chunk))

try:
    chunk_tokens(tokens, max_len=8, overlap=6)
except ValueError as e:
    print("error:", e)
```

এখানে নতুন যা আছে:

* সাধারণ truncation প্রিন্ট করে `truncated: our refund policy allows returns within`: সময়সীমা, অর্থাৎ আসল অংশটাই হারিয়ে
  গেছে, আর কিছুই আপনাকে সতর্ক করে না।
* সীমার মধ্যে **special token**-ও গোনা হয়, তাই 8টি জায়গার মাত্র 6টিতে text থাকে।
* **overlap** 2টি token পুনরাবৃত্তি করে, যাতে সীমানা পার হওয়া কোনো তথ্য আধখানা না কাটা পড়ে:
  `1 8 [CLS] our refund policy allows returns within [SEP]`, `2 8 [CLS] returns within seven days of delivery [SEP]`
  এবং `3 5 [CLS] of delivery only [SEP]`।
* room-এর সমান overlap দিলে কখনো সামনে এগোত না, তাই ফাংশনটি তা প্রত্যাখ্যান করে:
  `error: overlap must be smaller than the room left for text`।
* আসল কোড মডেলের নিজস্ব tokenizer দিয়ে token গোনে; আউটপুট পাঠযোগ্য রাখতে এখানে শব্দ ব্যবহার করা হয়েছে।

## সাধারণ ভুলগুলো

* **tokenizer আর মডেল না মেলা।** সবসময় একই checkpoint নাম থেকে দুটোই লোড করুন।
* **ধরে নেওয়া 1 শব্দ = 1 token।** কোড, সংখ্যা, বিরল নাম ও অ-ইংরেজি text (বাংলাসহ)-এ প্রায়ই প্রতি শব্দে কয়েকটি token লাগে।
  context window-র বাজেট করার আগে আসল tokenizer দিয়ে গুনুন।
* **চুপচাপ কাটা পড়া ইনপুট।** BERT-এর মতো encoder 512 token নেয়। ভেবেচিন্তে `truncation=True` দিন এবং লম্বা ডকুমেন্ট chunk
  করুন, নাহলে আপনার text-এর শেষ অংশ সোজা উপেক্ষিত হয়।
* **হাতে chat prompt বানানো।** `"User: ...\nAssistant:"` জোড়া দিলে মডেল যে special token দিয়ে train হয়েছিল সেগুলো বাদ পড়ে
  এবং উত্তরের মান খারাপ হয়। `apply_chat_template` ব্যবহার করুন।
* **জ্ঞান যোগ করতে fine-tuning।** এটি ধীর, ভালো ডেটা লাগে, আর তথ্য পুরনো হয়ে যায়। আগে prompting ও retrieval চেষ্টা করুন;
  format, ধরন বা সংকীর্ণ classification-এর জন্য fine-tune করুন, আদর্শভাবে LoRA দিয়ে।
* **চোখ বুজে `trust_remote_code=True`-তে ভরসা।** এটি মডেল repository থেকে পাইথন কোড আপনার মেশিনে চালায়। কোডটি পড়ুন অথবা এমন
  মডেল ব্যবহার করুন যার এটি লাগে না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **merge প্রয়োগ করুন।** উপরের `bpe_encode` ফাংশন ও merge list দিয়ে `"slower"` কোন token দেয়? *প্রত্যাশিত:*
   `['s', 'lower']`।
2. **Greedy matching।** exercise-এর WordPiece vocabulary-তে কোনো `##ed` টুকরো নেই - তাহলে `"played"` কী দেয়?
   *প্রত্যাশিত:* `[UNK]`।
3. **chunk পরিকল্পনা।** একটি ডকুমেন্টে 1,000 token। প্রতিটি chunk-এ 200 token text থাকে এবং আগেরটির সাথে 50 overlap করে।
   কয়টি chunk লাগবে? *প্রত্যাশিত:* `7`।

অনুশীলন 1-এর জন্য, যে merge token list বদলায় তার প্রতিটির পরের list লিখুন।

## ছোট অ্যাসাইনমেন্ট

দশটি ছোট বাক্য জোগাড় করুন, পাঁচটি ইংরেজিতে ও পাঁচটি আপনার জানা আরেকটি ভাষায় (বাংলা ভালো কাজ করবে)। `transformers`
install করতে পারলে দুটি tokenizer দিয়ে, যেমন GPT-2 ও Qwen2.5-এর, প্রতিটির token গুনুন এবং প্রতি ভাষায় শব্দপ্রতি গড় token
হিসাব করুন। লাইব্রেরি ছাড়া, নিজের merge list দিয়ে `bpe_encode` ফাংশন ব্যবহার করুন এবং সাধারণ ও বিরল শব্দে কয়টি token লাগে
তুলনা করুন। আপনার সংখ্যাগুলো খরচ ও context window পরিকল্পনার জন্য কী বোঝায় তা তিনটি বাক্যে লিখুন।

## সারসংক্ষেপ

* Transformer subword token পড়ে; BPE ঘন ঘন জোড়া merge করে, WordPiece `##` দিয়ে পরবর্তী অংশ চিহ্নিত করে, আর প্রতিটি
  checkpoint-এর নিজস্ব tokenizer ও special token আছে।
* context দৈর্ঘ্য সীমিত হয় বর্গাকার attention খরচ ও বাড়তে থাকা KV cache-এর কারণে।
* Hugging Face `pipeline` দ্রুত পথ; `AutoTokenizer` ও `AutoModel...` ক্লাস পূর্ণ নিয়ন্ত্রণ দেয়।
* জ্ঞানের জন্য prompting ও retrieval-কে প্রাধান্য দিন; format, ধরন ও সংকীর্ণ কাজের জন্য fine-tune করুন (প্রায়ই LoRA দিয়ে)।
* এরপর transformer-এর আউটপুটকে **embedding** হিসেবে ব্যবহার করবেন - অর্থ ধারণ করা ভেক্টর।
