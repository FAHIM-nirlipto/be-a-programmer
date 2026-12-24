---
title: "Retrieval-Augmented Generation: Chunk, Retrieve, Ground"
objectives:
  - RAG pipeline ব্যাখ্যা করা - ingest, chunk, embed, store, retrieve, generate।
  - Chunk-এর আকার ও overlap বেছে নেওয়া এবং তার trade-off ব্যাখ্যা করা।
  - Standard library দিয়ে TF-IDF keyword retrieval লেখা।
  - উৎস উল্লেখ করে এবং "আমি জানি না" বলার সুযোগ রেখে একটি grounded prompt বানানো।
quiz:
  - question: RAG কোন সমস্যার সমাধান করে?
    options:
      - "মডেলকে ছোট করে"
      - "Retrain না করেই প্রশ্নের সময়ে মডেলকে প্রাসঙ্গিক, হালনাগাদ, ব্যক্তিগত তথ্য দেয়"
      - "Prompt-এর প্রয়োজন দূর করে"
      - "Embedding দ্রুত করে"
    explanation: RAG প্রাসঙ্গিক টেক্সট খুঁজে এনে prompt-এ রাখে, তাই মডেল আপনার ডকুমেন্ট থেকেই উত্তর দেয়।
  - question: খুব বড় chunk (যেমন গোটা 30 পৃষ্ঠার ডকুমেন্ট) ব্যবহারের প্রধান ঝুঁকি কী?
    options:
      - "সেগুলো সংরক্ষণ করা যায় না"
      - "প্রাসঙ্গিক বাক্যটি অপ্রাসঙ্গিক টেক্সটের ভিড়ে হারায়, retrieval কম নিখুঁত হয় আর prompt দ্রুত ভরে যায়"
      - "মডেল কম hallucinate করে"
      - "ভিন্ন embedding model লাগে"
    explanation: বড় chunk বিষয়গুলো ঘোলাটে করে আর context নষ্ট করে; খুব ছোট chunk প্রসঙ্গ হারায়। সাধারণত কয়েকশ token, সাথে কিছু overlap।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: জানালাটি size - overlap = 2 শব্দ করে সরে, তাই প্রতিটি chunk আগেরটির শেষ শব্দটি আবার ধরে।
  - question: HR handbook-এ "the" আর "policy"-র মতো শব্দের ওজন IDF (inverse document frequency) কমিয়ে দেয় কেন?
    options:
      - "কারণ সেগুলো ছোট"
      - "কারণ প্রায় প্রতিটি ডকুমেন্টে সেগুলো আছে, তাই প্রাসঙ্গিক ডকুমেন্ট আলাদা করতে সাহায্য করে না"
      - "কারণ সব ভাষাতেই সেগুলো stop word"
      - "কারণ IDF সব noun বাদ দেয়"
    explanation: সব জায়গায় থাকা শব্দ থেকে কোন ডকুমেন্টটি প্রাসঙ্গিক তা খুব কম জানা যায়; বিরল শব্দ বেশি তথ্য দেয়।
  - question: একটি প্রশ্নের জন্য retrieval প্রাসঙ্গিক কিছুই পেল না। ভালোভাবে বানানো RAG assistant-এর কী করা উচিত?
    options:
      - "কিছু না জানিয়ে সাধারণ জ্ঞান থেকে উত্তর দেওয়া"
      - "বলা যে ডকুমেন্টে উত্তরটি পাওয়া যায়নি (চাইলে কাকে জিজ্ঞেস করা যায় তা সাজেস্ট করা)"
      - "Temperature 2 দিয়ে আবার চেষ্টা করা"
      - "তবুও প্রথম ডকুমেন্টটি ফেরত দেওয়া"
    explanation: "\"আমি জানি না\" বলার অনুমতি দেওয়া hallucination ঠেকানোর সবচেয়ে কার্যকর নিয়মগুলোর একটি।"
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: y প্রথম ranking থেকে 1/2 আর দ্বিতীয়টি থেকে 1/1 পায়, যা x (1.0) আর z (0.5)-কে হারায়।
  - question: Keyword ranking আর semantic ranking-এর raw score যোগ না করে অবস্থান (rank) দিয়ে মেলানো হয় কেন?
    options:
      - "Raw score সবসময় শূন্য"
      - "দুই পদ্ধতির score আলাদা, সম্পর্কহীন স্কেলে; কিন্তু অবস্থান তুলনা করা যায়"
      - "অবস্থান ব্যবহার করলে embedding লাগে না"
      - "উৎস উল্লেখ করার এটাই একমাত্র উপায়"
    explanation: TF-IDF বা BM25 score আর cosine similarity একই অর্থ বহন করে না, তাই যোগ করলে ঘটনাচক্রে একটি পদ্ধতি আধিপত্য করে।
exercise:
  prompt: >
    `math.log(N / df) + 1` ব্যবহার করে `idf(term)` সম্পূর্ণ করুন, যেখানে N হলো chunk-এর সংখ্যা আর df হলো যতগুলো chunk-এ term-টি আছে।
    প্রোগ্রামটি প্রতিটি chunk-কে TF-IDF দিয়ে score করে এবং সেরাটির id প্রিন্ট করে।
  hint: "df = sum(1 for words in tokens.values() if term in words)। ভাগ করার আগে df == 0 সামলান।"
---

## কেন এটা গুরুত্বপূর্ণ

LLM শুধু তার training data-র কথাই জানে, আর সেই ডেটা একটি cut-off তারিখে থেমে যায়; আপনার কোম্পানির handbook, product manual বা গত
সপ্তাহের meeting note তাতে কখনোই ছিল না। সেগুলো দিয়ে মডেল fine-tune করা যায়, কিন্তু তা ধীর, ব্যয়বহুল এবং তবুও hallucinate করে।
প্রায় প্রতিটি আসল AI product তার বদলে যে pattern ব্যবহার করে তা হলো **retrieval-augmented generation (RAG)**: প্রশ্নের সময়ে
প্রয়োজনীয় অল্প কয়েকটি অংশ *খুঁজে বের করে* সেগুলো *prompt-এ রাখা*। মডেল তখন একজন পাঠক, যে আপনার নিয়ন্ত্রণের প্রমাণ থেকে উত্তর
দেয় - আর আপনি ব্যবহারকারীকে উৎসও দেখাতে পারেন।

## সহজ ব্যাখ্যা

RAG-এর দুটি পর্যায়।

```text
 INGEST (offline, প্রতি ডকুমেন্ট পরিবর্তনে একবার)
   documents --> টেক্সট পরিষ্কার --> CHUNK-এ ভাগ --> প্রতিটি chunk embed --> সংরক্ষণ (vector + text + source)

 QUERY (প্রতিটি প্রশ্নে)
   প্রশ্ন --> embed --> top-k সদৃশ chunk RETRIEVE --> GROUNDED PROMPT তৈরি --> LLM --> উত্তর + citation
```

**Chunking** ডকুমেন্টকে এমন টুকরোয় ভাগ করে যা নিখুঁত হওয়ার মতো ছোট, আবার একা অর্থ বোঝানোর মতো বড়। শুরু করার প্রচলিত মাপ হলো প্রতি
chunk-এ 200-500 token, সাথে 10-20% **overlap**, যাতে সীমানায় কাটা পড়া বাক্য অন্তত একটি chunk-এ পুরোটা থাকে। আগে heading আর অনুচ্ছেদ
ধরে, তারপর আকার ধরে ভাগ করলে সম্পর্কিত ভাবনাগুলো একসাথে থাকে।

**Retrieval** সেরা chunk-গুলো খুঁজে দেয়। এর দুটি ধারা:

* **Lexical (keyword)** retrieval, যেমন **TF-IDF** বা **BM25**, মিলে যাওয়া শব্দ দিয়ে score করে এবং বিরল শব্দকে বেশি ওজন দেয়। নাম,
  কোড ও হুবহু term-এর জন্য চমৎকার ("error E1043")।
* **Semantic** retrieval embedding আর vector database ব্যবহার করে। ভিন্ন ভাষায় বলা একই কথার জন্য চমৎকার ("time off" বনাম
  "annual leave")।

Production system প্রায়ই **hybrid search** করে: দুটোই চালায়, ফলাফল মেলায়, প্রয়োজনে একটি শক্তিশালী মডেল দিয়ে শীর্ষ প্রার্থীদের
আবার সাজায় (re-rank)।

এক লাইনে **TF-IDF**: কোনো chunk-এ একটি term-এর ওজন = সেখানে সেটি কত ঘন ঘন আছে (*term frequency*) গুণ সব chunk-এর মধ্যে সেটি কতটা
বিরল (*inverse document frequency*, `log(N / df)`)। কুয়েরির জন্য একটি chunk-এর score হলো কুয়েরির শব্দগুলোর ওজনের যোগফল।

সবশেষে, **grounded prompt** মডেলকে বলে শুধু সরবরাহ করা context থেকে উত্তর দিতে, source id উল্লেখ করতে, এবং context-এ উত্তর না
থাকলে তা স্বীকার করতে।

## বাস্তব জীবনের উপমা

RAG হলো open-book পরীক্ষা। যে ছাত্র কয়েক মাস আগে বই মুখস্থ করেছে (সাধারণ LLM), সে খুঁটিনাটি ভুল মনে করতে পারে। আর যাকে পরীক্ষায়
সঠিক তিনটি পৃষ্ঠা নিয়ে যেতে দেওয়া হয় (RAG), সে সেখান থেকে উদ্ধৃত করতে পারে। দক্ষতাটা তখন মনে রাখা থেকে সরে আসে *সঠিক পৃষ্ঠা
দ্রুত খুঁজে পাওয়ায়* - তাই বেশিরভাগ RAG system-এ মডেলের চেয়ে chunking আর retrieval-এর মান বেশি গুরুত্বপূর্ণ।

## কোড উদাহরণ

বাড়তি কোনো dependency ছাড়া একটি সম্পূর্ণ ছোট RAG pipeline: chunk করুন, TF-IDF দিয়ে index করুন, retrieve করে prompt বানান।
Retriever-টি embedding দিয়ে বদলে prompt-টি Ollama-তে পাঠালেই আপনার হাতে একটি আসল system।

```python
import math
import re
from collections import Counter

DOCS = {
    "handbook.md": "Annual leave is 20 working days per year. Unused annual leave can be carried over up to 5 days. "
                   "Sick leave needs a medical certificate after 3 consecutive days.",
    "it-guide.md": "Reset your VPN password from the self service portal. Laptops are replaced every 4 years. "
                   "Report a lost laptop to IT security within 24 hours.",
}

def chunk(text, size=12, overlap=3):
    words = text.split()
    step = size - overlap
    out = []
    for start in range(0, len(words), step):
        out.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
    return out

def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())

index = []                                  # (chunk_id, text, Counter of tokens, token count)
for source, text in DOCS.items():
    for i, piece in enumerate(chunk(text)):
        toks = tokenize(piece)
        index.append((f"{source}#{i}", piece, Counter(toks), len(toks)))

N = len(index)
df = Counter(term for _, _, counts, _ in index for term in counts)

def tfidf_score(query, counts, length):
    return sum(counts[t] / length * (math.log(N / df[t]) + 1) for t in set(tokenize(query)) if df[t])

def retrieve(query, k=2):
    scored = [(tfidf_score(query, c, n), cid, text) for cid, text, c, n in index]
    scored = [s for s in scored if s[0] > 0]
    return sorted(scored, key=lambda s: (-s[0], s[1]))[:k]

question = "How many days of annual leave can I carry over?"
hits = retrieve(question)
context = "\n".join(f"[{cid}] {text}" for _, cid, text in hits)
prompt = (
    "Answer the question using ONLY the context. Cite chunk ids in square brackets. "
    "If the context does not contain the answer, say you don't know.\n\n"
    f"<context>\n{context}\n</context>\n\nQuestion: {question}"
)
print(prompt)
```

## ধাপে ধাপে বিশ্লেষণ

1. `chunk` 12 শব্দের একটি জানালা সরায়, যা প্রতিবার `size - overlap = 9` শব্দ এগোয়, তাই পাশাপাশি chunk তিনটি শব্দ ভাগ করে নেয়।
   কোনো chunk শেষ পর্যন্ত পৌঁছালে `break` থামিয়ে দেয়, ফলে লেজে ছোট্ট একটি duplicate chunk তৈরি হয় না।
2. `tokenize` ছোট হাতের অক্ষরে নেয় এবং শুধু অক্ষর ও অঙ্ক রাখে, তাই "Leave," আর "leave" মিলে যায়।
3. Index-এ থাকে chunk id (`source#number`), citation-এর জন্য মূল টেক্সট, আর token-এর সংখ্যা।
4. `df` গোনে প্রতিটি term কয়টি chunk-এ আছে - এটিই IDF-এর input।
5. `tfidf_score` index-এ থাকা প্রতিটি আলাদা query শব্দের `tf * idf` যোগ করে। "annual", "leave" আর "carried"-এর মতো শব্দ handbook-এর
   chunk-গুলোকে উপরে তোলে; "the" আর "of" তেমন কিছু যোগ করে না।
6. `retrieve` শূন্য score (কোনো মিল নেই) বাদ দেয় এবং সবসময় একই ক্রমে সাজায়।
7. Prompt-টি context-কে delimiter-এর ভেতরে রাখে, citation দাবি করে এবং স্পষ্টভাবে "আমি জানি না" বলার অনুমতি দেয়। রান করে দেখুন মডেল
   কোন prompt পেত।

## আরেকটি উদাহরণ

Production system প্রায়ই keyword আর semantic search একসাথে চালায়। **Reciprocal rank fusion (RRF)** শুধু অবস্থান ব্যবহার করে দুটি
ফলাফল লিস্ট মেলায়। এখানে বর্তমান ব্যবহারকারী error আর VPN ডকুমেন্ট পড়তে পারেন, কিন্তু HR-এরগুলো নয়।

```python
keyword = ["err#1", "vpn#2", "vpn#1", "hr#4"]      # ranking from BM25 / TF-IDF
semantic = ["vpn#1", "vpn#3", "err#1", "vpn#2"]    # ranking from vector search

def fuse(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, chunk_id in enumerate(ranking, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (k + rank)
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))

allowed_docs = {"err", "vpn"}                      # what this user may read

visible = [
    [cid for cid in ranking if cid.split("#")[0] in allowed_docs]
    for ranking in (keyword, semantic)
]
for chunk_id, score in fuse(visible)[:3]:
    print(f"{chunk_id}  {score:.4f}")
print("hr#4 visible:", any("hr#4" in ranking for ranking in visible))
```

এখানে নতুন যা আছে:

* প্রতিটি লিস্ট একটি chunk-কে `1 / (60 + rank)` পয়েন্ট দেয়, তাই **দুটি** লিস্টেই উপরে থাকা chunk জেতে। 60 ধ্রুবকটি প্রথম আর দ্বিতীয়
  স্থানের ব্যবধান নরম করে।
* Fuse করার **আগেই** দুটি লিস্টে permission প্রয়োগ হয়, তাই `hr#4` কখনো prompt-এ পৌঁছায় না। শেষ লাইনে প্রিন্ট হয়
  `hr#4 visible: False`।
* `err#1` আর `vpn#1` প্রত্যেকে একবার প্রথম ও একবার তৃতীয় স্থানে, তাই দুটিই `0.0323`-এ সমান; সমতা ভাঙে id দিয়ে। এরপর `vpn#2`,
  `0.0318` নিয়ে।
* BM25 বা embedding model-এর কোনো score লাগে না, তাই retriever দুটির যেকোনোটি বদলালেও নতুন করে tune করতে হয় না।

## সাধারণ ভুলগুলো

* **Evaluation বাদ দেওয়া।** RAG-এর বেশিরভাগ ব্যর্থতা আসলে retrieval-এর ব্যর্থতা। কোন chunk আনা হলো তা log করুন, আর মডেলকে দোষ দেওয়ার
  আগে জানা উত্তর-অংশসহ প্রশ্নের একটি তালিকার সাথে মিলিয়ে দেখুন।
* **প্রসঙ্গহীন chunk।** "This is limited to 5 days" লেখা একটি chunk তার heading ছাড়া অর্থহীন। প্রতিটি chunk-এর শুরুতে ডকুমেন্টের
  শিরোনাম আর section heading জুড়ে দিন।
* **অনেক বেশি chunk ঠাসা।** ঢিলেঢালাভাবে সম্পর্কিত দশটি chunk মডেলের মনোযোগ নষ্ট করে আর token খরচ করে। 3-5 দিয়ে শুরু করে মাপুন।
* **উৎস হারিয়ে ফেলা।** Id আর পৃষ্ঠা নম্বর ছাড়া citation, debug বা পুরনো কনটেন্ট মোছা - কিছুই করা যায় না।
* **বাসি index।** ডকুমেন্ট বদলালে আবার chunk ও embed করুন; পরিবর্তন ধরতে একটি content hash রাখুন।
* **Permission উপেক্ষা করা।** বর্তমান ব্যবহারকারী যা দেখতে পারেন, retrieval অবশ্যই শুধু তার মধ্যেই filter করবে।

## নিজে চেষ্টা করুন

Fusion কোড নিয়ে তিনটি ছোট অনুশীলন।

1. **একটি লিস্ট।** `fuse([["a", "b"]])` প্রিন্ট করুন।
   *প্রত্যাশিত:* প্রায় `0.0164` নিয়ে `a`, তারপর প্রায় `0.0161` নিয়ে `b`।
2. **বেশি access।** `allowed_docs`-এ `"hr"` যোগ করুন।
   *প্রত্যাশিত:* শেষ লাইনটি হয়ে যায় `hr#4 visible: True`।
3. **তীক্ষ্ণ rank।** `fuse`-এ `k=0` দিন (মূল permission রেখে) এবং শীর্ষ তিনটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `err#1` ও `vpn#1` `1.3333`-এ, তারপর `vpn#2` `0.7500`-এ।

একবারে একটি setting বদলান, তাহলে বুঝবেন কোন পরিবর্তনে ranking নড়ল।

## ছোট অ্যাসাইনমেন্ট

`DOCS`-এ নিজের তৃতীয় একটি ডকুমেন্ট যোগ করুন (যেমন canteen-এর মেনু নীতি)। পাঁচটি প্রশ্ন লিখুন: তিনটি যার উত্তর ডকুমেন্টে আছে, একটি
যার উত্তর পেতে দুটি chunk মেলাতে হয়, আর একটি যার কোনো উত্তরই নেই। প্রতিটির জন্য আনা chunk id প্রিন্ট করুন এবং বিচার করুন retrieval
সঠিক প্রমাণ পেল কি না। তারপর `size=6` আর `size=30` দিয়ে দেখুন ফলাফল কীভাবে বদলায়।

## সারসংক্ষেপ

* RAG = প্রশ্নের সময়ে প্রাসঙ্গিক chunk retrieve করে মডেলের উত্তরকে সেগুলোর উপর দাঁড় করানো।
* গঠন আর আকার ধরে কিছু overlap রেখে chunk করুন; প্রতিটি chunk-এর সাথে source id আর heading রাখুন।
* TF-IDF ও BM25 হুবহু term সামলায়; embedding সামলায় ভিন্ন ভাষায় বলা একই অর্থ; hybrid search দুটোকে মেলায়।
* Grounded prompt দাবি করে context থেকে উত্তর, citation এবং সৎ "আমি জানি না"।
* এরপর: মডেলকে শুধু পড়তে নয়, কাজ *করতে* দেওয়া - **tool calling**।
