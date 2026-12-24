---
title: "Vector Database এবং Similarity Search"
objectives:
  - Vector database কী সংরক্ষণ করে এবং কোন ধরনের প্রশ্নের উত্তর দেয় তা ব্যাখ্যা করা।
  - Brute-force top-k search নিজে লেখা এবং কখন এটি আর scale করে না তা বোঝা।
  - HNSW-এর মতো approximate nearest neighbour (ANN) index মোটা দাগে বর্ণনা করা।
  - Metadata filter ব্যবহার করা এবং প্রজেক্টের জন্য একটি অপশন (pgvector, Chroma, Qdrant, FAISS) বেছে নেওয়া।
quiz:
  - question: Vector database কী খোঁজে?
    options:
      - "যেসব row-এর টেক্সট কুয়েরির সাথে হুবহু মেলে"
      - "কুয়েরি vector-এর সবচেয়ে কাছের সংরক্ষিত vector-গুলো"
      - "সবচেয়ে লম্বা ডকুমেন্টগুলো"
      - "যোগ করার সময় অনুযায়ী সাজানো row"
    explanation: "Vector database nearest-neighbour কুয়েরির উত্তর দেয় - \"কোন সংরক্ষিত vector-গুলো এটির সবচেয়ে বেশি কাছাকাছি?\""
  - question: HNSW-এর মতো approximate nearest neighbour (ANN) index-এর trade-off কী?
    options:
      - "এটি ধীর কিন্তু নিখুঁত"
      - "এটি অনেক দ্রুত, তবে মাঝে মাঝে প্রকৃত কোনো nearest neighbour বাদ পড়তে পারে"
      - "এটি শুধু 1000-এর কম vector-এ কাজ করে"
      - "এটির embedding লাগে না"
    explanation: ANN index সামান্য recall ছেড়ে দিয়ে বিশাল গতি পায়। Index-এর প্যারামিটার দিয়ে এই ভারসাম্য ঠিক করা যায়।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: Score অনুযায়ী key-গুলো বড় থেকে ছোট সাজিয়ে দুটি নিলে প্রথমে b (0.9), তারপর c (0.5) আসে।
  - question: একজন ব্যবহারকারীর শুধু নিজের কোম্পানির ডকুমেন্ট দেখতে পাওয়া উচিত। এই নিয়মটি কোথায় থাকবে?
    options:
      - "Prompt-এ, মডেলকে অন্য কোম্পানিগুলো উপেক্ষা করতে বলে"
      - "Vector search-এর ভেতরেই প্রয়োগ করা একটি metadata filter হিসেবে"
      - "কোথাও না - similarity search নিজেই সামলে নেবে"
      - "Embedding model-এর ভেতরে"
    explanation: ফলাফল মডেলের কাছে পৌঁছানোর আগেই একটি কঠোর filter (যেমন tenant_id = 42) দিয়ে access control নিশ্চিত করতে হবে।
  - question: নিচের কোডটি কী প্রিন্ট করে?
    explanation: IVF ধাঁচের search শুধু probe করা bucket-গুলোর vector-এর score বের করে, তাই id 1 আর 2 দেখাই হয় না।
  - question: আপনার ANN index দ্রুত, কিন্তু মাঝে মাঝে সেরা ডকুমেন্টটি বাদ পড়ে। বুদ্ধিমানের মতো পরের পদক্ষেপ কী?
    options:
      - "Index-এর আরও বেশি অংশে খোঁজা (যেমন বেশি bucket বা বড় ef_search) এবং brute force-এর সাথে তুলনা করে recall মাপা"
      - "Re-index না করেই অন্য embedding model-এ চলে যাওয়া"
      - "Metadata filter-গুলো মুছে ফেলা"
      - "হারানো ডকুমেন্টটি language model-কে আন্দাজ করতে বলা"
    explanation: Search কতটা চওড়া হবে তার প্যারামিটার গতি ছেড়ে recall বাড়ায়। নমুনা কুয়েরিতে brute force-এর ফলাফলই আপনার তুলনার আসল মানদণ্ড।
exercise:
  prompt: >
    `top_k` সম্পূর্ণ করুন যাতে এটি dot product দিয়ে কুয়েরির সবচেয়ে কাছের `k`টি ডকুমেন্টের id ফেরত দেয় (সব vector আগে থেকেই
    normalise করা)। সমান score হলে ছোট id আগে আসবে। প্রোগ্রামটি k=2-এর ফলাফল প্রিন্ট করে।
  hint: "key=lambda item: (-score, doc_id) দিয়ে sort করুন, তাহলে বেশি score আগে আসবে আর সমান হলে ছোট id।"
---

## কেন এটা গুরুত্বপূর্ণ

টেক্সটকে embedding-এ রূপান্তর করতে শেখার সাথে সাথেই আপনার দুটি জিনিস লাগে: সেগুলো রাখার জায়গা, আর দ্রুত জিজ্ঞেস করার উপায় -
"এই নতুন vector-টির সবচেয়ে কাছে কোন সংরক্ষিত vector-গুলো?"। সাধারণ SQL index এর উত্তর দিতে পারে না: B-tree index একটি মাত্রা
ধরে সাজায়, আর embedding-এর মাত্রা কয়েকশ। **Vector database** (এবং সাধারণ ডেটাবেসের vector extension) ঠিক এই সমস্যাটিই সমাধান
করে। আপনি যত RAG system, semantic search box বা "related items" widget বানাবেন, প্রায় সবকটির স্মৃতি হলো এই জিনিস।

## সহজ ব্যাখ্যা

একটি vector database তিন অংশের **record** সংরক্ষণ করে:

```text
 +----+------------------------------+-----------------------------------------+
 | id | vector (যেমন 768টি float)    | metadata                                |
 +----+------------------------------+-----------------------------------------+
 | 17 | [0.012, -0.33, 0.08, ...]    | {source: "hr-policy.pdf", page: 4,      |
 |    |                              |  tenant_id: 42, text: "Annual leave..."}|
 +----+------------------------------+-----------------------------------------+
```

প্রধান কুয়েরিটি হলো **k-nearest-neighbour (k-NN)**: একটি query vector দেওয়া হলে সবচেয়ে বেশি similarity-র (বা সবচেয়ে কম
দূরত্বের) `k`টি record ফেরত দাও, চাইলে `tenant_id = 42`-এর মতো **metadata filter** দিয়ে সীমিত করে।

সবচেয়ে সহজ পদ্ধতি হলো **brute force**: সংরক্ষিত প্রতিটি vector-এর সাথে কুয়েরি মিলিয়ে সেরা `k`টি রাখা। এটি নিখুঁত, আর কয়েক
দশ হাজার vector পর্যন্ত দিব্যি চলে। কিন্তু লাখ লাখ vector আর অনেক ব্যবহারকারী হলে সবকিছু পরীক্ষা করা খুব ধীর হয়ে যায়। তখন
ডেটাবেস একটি **approximate nearest neighbour (ANN)** index তৈরি করে:

* **HNSW** (Hierarchical Navigable Small World) স্তরে স্তরে একটি graph বানায়, যেখানে প্রতিটি vector তার প্রতিবেশীদের সাথে যুক্ত।
  খোঁজা শুরু হয় সবচেয়ে পাতলা উপরের স্তর থেকে, তারপর লোভীর মতো (greedy) কাছের দিকে এগিয়ে এক স্তর করে নিচে নামে - ঠিক ম্যাপে
  zoom করার মতো।
* **IVF** (inverted file) vector-গুলোকে কয়েকটি bucket-এ cluster করে, আর শুধু কুয়েরির সবচেয়ে কাছের অল্প কয়েকটি bucket-এ খোঁজে।

ANN "approximate", কারণ এটি মাঝে মাঝে প্রকৃত কোনো প্রতিবেশীকে মিস করতে পারে। প্রকৃত প্রতিবেশীদের যত ভাগ এটি খুঁজে পায় তাকে বলে
**recall**। বিভিন্ন প্যারামিটার (যেমন HNSW-এর `ef_search`) বদলে আপনি গতি আর recall-এর ভারসাম্য ঠিক করেন।

জনপ্রিয় অপশনগুলো: **pgvector** (PostgreSQL-এ `vector` কলাম টাইপ যোগ করা extension - আগে থেকেই Postgres চালালে চমৎকার), **Chroma**
(অ্যাপের ভেতরে চলে, prototype-এর জন্য সহজ), **Qdrant** ও **Milvus** (আলাদা dedicated সার্ভার), **FAISS** (এটি library, ডেটাবেস
নয়) এবং পুরোপুরি local অ্যাপের জন্য **sqlite-vec**-এর মতো SQLite extension।

## বাস্তব জীবনের উপমা

দশ লাখ বইয়ের একটি লাইব্রেরিতে আপনি "এই বইটার মতো কিছু দিন" বললেই যদি প্রতিবার সব বই পড়তে হয়, তাহলে কোনো সাহায্যই হলো না।
লাইব্রেরিয়ানরা তাই বিষয় অনুযায়ী বই সাজিয়ে রাখেন। একই ধরনের বই খুঁজতে তাঁরা সঠিক বিভাগে গিয়ে আশেপাশের তাকগুলো দেখেন -
দ্রুত, আর প্রায় সবসময়ই যথেষ্ট ভালো, যদিও একটি আদর্শ বই অন্য সারিতে ভুল জায়গায় পড়ে থাকতে পারে। Brute force হলো প্রতিটি বই পড়া;
ANN index হলো তাকে সাজানোর ব্যবস্থাটি।

## কোড উদাহরণ

Brute-force search আর metadata filtering-সহ একটি ছোট in-memory vector store - আসল ডেটাবেসগুলোর API-ও দেখতে এমনই।

```python
import math

class TinyVectorStore:
    def __init__(self):
        self.records = []          # (id, normalised vector, metadata)

    @staticmethod
    def _normalise(v):
        n = math.sqrt(sum(x * x for x in v))
        return [x / n for x in v] if n else v

    def add(self, rec_id, vector, metadata):
        self.records.append((rec_id, self._normalise(vector), metadata))

    def search(self, query, k=3, where=None):
        q = self._normalise(query)
        hits = []
        for rec_id, vec, meta in self.records:
            if where and any(meta.get(key) != val for key, val in where.items()):
                continue                       # metadata filter
            score = sum(a * b for a, b in zip(q, vec))
            hits.append((score, rec_id, meta["text"]))
        hits.sort(key=lambda h: (-h[0], h[1]))
        return hits[:k]

store = TinyVectorStore()
store.add(1, [0.9, 0.1, 0.0], {"text": "How to apply for annual leave", "team": "hr"})
store.add(2, [0.8, 0.3, 0.1], {"text": "Sick leave rules", "team": "hr"})
store.add(3, [0.1, 0.9, 0.2], {"text": "Resetting your VPN password", "team": "it"})
store.add(4, [0.7, 0.2, 0.6], {"text": "Leave the building during a fire drill", "team": "facilities"})

for score, rec_id, text in store.search([1.0, 0.2, 0.0], k=2):
    print(f"{score:.3f}  #{rec_id}  {text}")
print("--- only IT documents ---")
for score, rec_id, text in store.search([1.0, 0.2, 0.0], k=2, where={"team": "it"}):
    print(f"{score:.3f}  #{rec_id}  {text}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `add` লেখার সময়ই প্রতিটি vector-কে একবার 1 দৈর্ঘ্যে normalise করে, যাতে search-এর সময় সস্তা dot product ব্যবহার করা যায়।
2. `search` কুয়েরিকেও একইভাবে normalise করে। এই ধাপ ভুলে যাওয়া একটি চিরচেনা বাগ।
3. `where` ডিকশনারিটি একটি metadata filter; যেসব record মেলে না সেগুলো score হিসাবের *আগেই* বাদ যায়।
4. বাকি প্রতিটি record একটি score পায়; আমরা বেশি score আগে, তারপর id অনুযায়ী সাজাই, যাতে ফলাফল সবসময় একই থাকে।
5. প্রথম কুয়েরি HR-এর ছুটি বিষয়ক দুটি ডকুমেন্ট ফেরত দেয়। Fire drill-এর record-এ "leave" শব্দটি থাকলেও তার vector অন্য দিকে
   নির্দেশ করে, তাই সেটি নিচে থাকে - search চলে অর্থের ভিত্তিতে, শব্দের মিলে নয়।
6. দ্বিতীয় কুয়েরিটি `team = it` দিয়ে filter করা, তাই খুব একটা মিল না থাকলেও এটি কেবল VPN-এর record-ই ফেরত দিতে পারে। Filter হলো
   কঠোর নিয়ম; যা বাকি থাকে similarity শুধু তার ক্রম ঠিক করে।

## আরেকটি উদাহরণ

Brute force সবকিছু পরীক্ষা করে, আর ANN index পরীক্ষা করে collection-এর শুধু *একটি অংশ*। IVF-এর ধারণার এই ছোট simulation পাঁচটি
vector-কে দুটি bucket-এ রাখে, আর দেখায় কেবল একটি bucket-এ খুঁজলে কী হারাতে পারেন।

```python
import math

def normalise(v):
    n = math.sqrt(sum(x * x for x in v))
    return [x / n for x in v] if n else v

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

vectors = {
    "leave-1": [0.9, 0.1], "leave-2": [0.8, 0.3], "vpn-1": [0.1, 0.9],
    "vpn-2": [0.2, 0.8], "mixed": [0.6, 0.55],
}
vectors = {key: normalise(v) for key, v in vectors.items()}
centroids = {"hr": normalise([1.0, 0.2]), "it": normalise([0.2, 1.0])}

buckets = {name: [] for name in centroids}
for key, vec in vectors.items():
    nearest = max(centroids, key=lambda c: dot(vec, centroids[c]))
    buckets[nearest].append(key)
print("buckets:", buckets)

def search(query, k, nprobe):
    q = normalise(query)
    order = sorted(centroids, key=lambda c: -dot(q, centroids[c]))[:nprobe]
    candidates = [key for c in order for key in buckets[c]]
    best = sorted(candidates, key=lambda key: -dot(q, vectors[key]))[:k]
    return best, len(candidates)

query = [0.68, 0.73]
exact, _ = search(query, k=2, nprobe=2)
for nprobe in (1, 2):
    found, checked = search(query, k=2, nprobe=nprobe)
    recall = len(set(found) & set(exact)) / len(exact)
    print(f"nprobe={nprobe}: {found} checked={checked} recall={recall:.1f}")
```

এখানে নতুন যা আছে:

* Index করার সময় প্রতিটি vector একবার তার সবচেয়ে কাছের **centroid**-এর bucket-এ যায়। আউটপুটে দেখা যায় `hr`-এ আছে `leave-1`,
  `leave-2` ও `mixed`, আর `it`-এ দুটি VPN vector।
* `nprobe` বলে দেয় একটি search কয়টি bucket খুলবে। `nprobe=1` হলে মাত্র 2টি vector পরীক্ষা হয় এবং ফলাফল `['vpn-2', 'vpn-1']`,
  `recall=0.0`: কুয়েরিটি সীমানার কাছে পড়েছে, আর তার প্রকৃত প্রতিবেশীরা অন্য bucket-এ।
* `nprobe=2` হলে 5টি vector-ই পরীক্ষা হয় এবং ফলাফল `['mixed', 'leave-2']`, `recall=1.0` - তবে দাম হিসেবে এই ছোট সেটে brute force-এর
  সমান কাজ করতে হয়।
* `recall` দ্রুত ফলাফলকে নিখুঁত ফলাফলের সাথে তুলনা করে। আসল index-ও এভাবেই tune করা হয়: মাপুন, তারপর recall যথেষ্ট ভালো না
  হওয়া পর্যন্ত search চওড়া করুন।

## সাধারণ ভুলগুলো

* **খুব আগেভাগে dedicated vector database ধরা।** কয়েক হাজার chunk-এর জন্য memory-তে brute force বা pgvector/sqlite-vec অনেক সরল,
  নিখুঁত এবং চালানোও সহজ।
* **Retrieve করার পরে filter করা।** আগে সেরা 5টি এনে *তারপর* অন্য tenant-এর record বাদ দিলে হয়তো কিছুই ফেরত যাবে না - আরও
  খারাপ, ভুলে গেলে ডেটা leak হবে। Search-এর ভেতরেই filter করুন।
* **মূল টেক্সট আর উৎস সংরক্ষণ না করা।** শুধু vector দিয়ে ব্যবহারকারীকে কিছু দেখানো যায় না। Citation আর re-index করার জন্য chunk
  text, document id, পৃষ্ঠা নম্বর আর একটি content hash metadata-তে রাখুন।
* **Re-index না করে embedding model বদলানো।** পুরনো আর নতুন vector তুলনাযোগ্য নয়; পুরো collection আবার তৈরি করুন।
* **Distance metric-এর setting উপেক্ষা করা।** Collection তৈরি হয় cosine, dot বা L2 দিয়ে। আপনার embedding model যে metric-এর জন্য
  train করা, সেটিই ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড বদলান, রান করুন, তারপর মিলিয়ে দেখুন।

1. **বেশি চেয়ে ফেলুন।** `TinyVectorStore`-এ কোনো filter ছাড়া `k=10` দিয়ে `[1.0, 0.2, 0.0]` search করুন।
   *প্রত্যাশিত:* 4টি ফলাফল, কোনো error নেই।
2. **আগে filter।** একই কুয়েরি `k=5` আর `where={"team": "hr"}` দিয়ে চালান।
   *প্রত্যাশিত:* শুধু `#1` ও `#2` record, এই ক্রমেই।
3. **সহজ কুয়েরি।** Bucket-এর উদাহরণে `query` বদলে `[0.9, 0.2]` করে `nprobe=1`-এর লাইনটি দেখুন।
   *প্রত্যাশিত:* `['leave-1', 'leave-2']`, `recall=1.0`।

একটি bucket-এর গভীরে থাকা কুয়েরি সহজ; দুর্বল index ধরা পড়ে সীমানার কাছের কুয়েরিতে।

## ছোট অ্যাসাইনমেন্ট

`TinyVectorStore`-এ `delete(rec_id)` এবং `update(rec_id, vector, metadata)` মেথড যোগ করুন। `search`-এ একটি `min_score` প্যারামিটার
দিন যা নির্দিষ্ট সীমার নিচের ফলাফল বাদ দেবে, আর এমন একটি কুয়েরি দিয়ে পরীক্ষা করুন যার সাথে কিছুই ভালোভাবে মেলে না - store-এর
উচিত অপ্রাসঙ্গিক ফলাফলের বদলে খালি লিস্ট ফেরত দেওয়া। কোন threshold বেছেছেন এবং সেটি কেন embedding model-এর উপর নির্ভর করে, লিখে
রাখুন।

## সারসংক্ষেপ

* Vector database vector-এর সাথে metadata সংরক্ষণ করে এবং k-nearest-neighbour কুয়েরির উত্তর দেয়।
* Brute force নিখুঁত এবং ছোট collection-এর জন্য যথেষ্ট; HNSW আর IVF-এর মতো ANN index বড় পরিসরে সামান্য recall ছেড়ে গতি পায়।
* Vector সবসময় একইভাবে normalise করুন, সঠিক metric ব্যবহার করুন এবং কুয়েরির ভেতরেই metadata দিয়ে filter করুন।
* বেশিরভাগ প্রয়োজন pgvector, Chroma, Qdrant, FAISS আর sqlite-vec দিয়েই মেটে - যেটি কাজ চালায় তার মধ্যে সবচেয়ে সরলটি দিয়ে শুরু করুন।
* এরপর: যে মডেলগুলো এই search-এর ফলাফল ব্যবহার করে - **large language model**।
