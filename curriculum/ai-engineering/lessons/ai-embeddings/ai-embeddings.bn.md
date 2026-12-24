---
title: "Embedding: ভেক্টর হিসেবে অর্থ"
objectives:
  - embedding কী এবং কাছাকাছি অর্থ কেন কাছাকাছি ভেক্টর পায় তা ব্যাখ্যা করা।
  - হাতে ও কোডে dot product, ভেক্টরের দৈর্ঘ্য ও cosine similarity হিসাব করা।
  - cosine similarity ও Euclidean distance-এর মধ্যে বেছে নেওয়া।
  - ব্যবহারিক নিয়মগুলো জানা - ডকুমেন্ট ও কুয়েরির জন্য একই মডেল, স্থির dimension, normalisation।
quiz:
  - question: embedding কী?
    options:
      - "একটি ডকুমেন্টের compress করা zip ফাইল"
      - "সংখ্যার একটি list (ভেক্টর) যা একটি text, ছবি বা audio-র অর্থ উপস্থাপন করে"
      - "language model-কে পাঠানো prompt"
      - "একটি text কলামের উপর ডেটাবেস index"
    explanation: একটি embedding মডেল ইনপুটকে স্থির দৈর্ঘ্যের ভেক্টরে map করে, যাতে কাছাকাছি অর্থ কাছাকাছি জায়গায় পড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "1*2 + 2*1 + 0*3 = 2 + 2 + 0 = 4। এটিই dot product।"
  - question: দুটি ভেক্টর হুবহু একই দিকে, তবে একটি দ্বিগুণ লম্বা। তাদের cosine similarity কত?
    options: ["0", "0.5", "1", "2"]
    explanation: Cosine similarity শুধু কোণ দেখে, দৈর্ঘ্য নয়, তাই সমান্তরাল ভেক্টরের score 1।
  - question: আপনি মডেল A দিয়ে ডকুমেন্ট embed করেছেন। ব্যবহারকারীর প্রশ্ন embed করতে কোন মডেল ব্যবহার করতেই হবে?
    options:
      - "বেশি dimension-এর যেকোনো মডেল"
      - "সেই একই মডেল A"
      - "Llama-র মতো একটি chat মডেল"
      - "যেকোনোটি, কিছু যায় আসে না"
    explanation: ভিন্ন মডেলের ভেক্টর ভিন্ন space-এ থাকে; dimension মিললেও তুলনা অর্থহীন।
  - question: এটি কী প্রিন্ট করে?
    explanation: "[3, 4]-এর দৈর্ঘ্য (L2 norm) হলো sqrt(9 + 16) = 5.0।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "ভেক্টর দুটি একই দিকে, তাই cosine 1.0, যদিও dot product 5 এবং Euclidean distance 4.0। cosine দৈর্ঘ্য উপেক্ষা করে।"
  - question: আপনার ডকুমেন্টে নেই এমন একটি প্রশ্নে support search-এর প্রথম ফলাফলের cosine 0.41। সিস্টেমের কী করা উচিত?
    options:
      - "প্রথম হয়েছে বলে সেটিকেই উত্তর হিসেবে দেখানো"
      - "পরীক্ষা করে ঠিক করা একটি threshold প্রয়োগ করে বলা যে ভালো কোনো মিল পাওয়া যায়নি"
      - "score-কে 2 দিয়ে গুণ করা"
      - "শুধু এই একটি কুয়েরির জন্য ভিন্ন embedding মডেলে যাওয়া"
    explanation: "কিছুই প্রাসঙ্গিক না হলেও ranking সবসময় একটি প্রথম ফলাফল দেয়। নিজের ডেটায় বাছা threshold সিস্টেমকে সেটি স্বীকার করতে দেয়।"
exercise:
  prompt: >
    `cosine(a, b)` সম্পূর্ণ করুন এবং "cat" ও "kitten"-এর similarity, তারপর "cat" ও "car"-এর similarity 3 দশমিক ঘরে round
    করে প্রিন্ট করুন। কোনো একটি ভেক্টরের দৈর্ঘ্য শূন্য হলে 0.0 return করুন।
  hint: "dot = sum(x*y for x, y in zip(a, b)); a-এর দৈর্ঘ্য = math.sqrt(sum(x*x for x in a))।"
---

## কেন এটা গুরুত্বপূর্ণ

কম্পিউটার সংখ্যায় দুর্দান্ত, আর অর্থ বোঝায় আনাড়ি। "doctor" আর "physician" শব্দ দুটিতে কোনো মিল থাকা অক্ষর নেই, তাই
প্রচলিত keyword search এদের অসম্পর্কিত ধরে। **Embedding** এটি সমাধান করে: এটি text-কে সংখ্যার ভেক্টরে রূপান্তর করে, যেখানে
*কাছাকাছি অর্থ মানে কাছাকাছি ভেক্টর*। semantic search, recommendation, clustering, duplicate খোঁজা এবং - আপনার জন্য সবচেয়ে
গুরুত্বপূর্ণ - **retrieval-augmented generation (RAG)** সবই এই একটি ধারণার উপর দাঁড়িয়ে। cosine similarity বুঝলে প্রতিটি vector
database-এর মূলটি বুঝে গেলেন।

## সহজ ব্যাখ্যা

**embedding মডেল** হলো এমনভাবে train করা neural network যার আউটপুট ভেক্টর অর্থ ধারণ করে। আপনি একটি বাক্য দেন, আর ফেরত পান
ধরুন 384 বা 768টি floating-point সংখ্যা। প্রতিটি অবস্থান একটি শেখা feature; কোনো একক সংখ্যা একা "প্রাণী" বোঝায় না, কিন্তু
সবগুলো মিলে বাক্যটিকে একটি *semantic space*-এ বসায়।

দুটি embedding তুলনা করতে আমরা মাপি তারা কতটা একই দিকে তাক করে আছে।

* **Dot product** - মিলে যাওয়া অবস্থান গুণ করে যোগ করুন: `a . b = a1*b1 + a2*b2 + ...`
* **দৈর্ঘ্য** (L2 norm) - `|a| = sqrt(a1^2 + a2^2 + ...)`
* **Cosine similarity** - `cos(a, b) = (a . b) / (|a| * |b|)`

Cosine-এর মান -1 (বিপরীত) থেকে 0 (অসম্পর্কিত) হয়ে 1 (একই দিক) পর্যন্ত। দৈর্ঘ্য দিয়ে ভাগ করা হয় বলে এটি ভেক্টর কত *লম্বা*
তা উপেক্ষা করে শুধু *দিক* তুলনা করে - বেশিরভাগ text embedding মডেলে দিকই অর্থ বহন করে।

```text
          ^ feature 2
          |      kitten
          |    / cat        ছোট কোণ -> cosine 1-এর কাছে
          |   //
          |  //
          | //_____________ car   বড় কোণ -> cosine 0-এর কাছে
          +-------------------------> feature 1
```

**Euclidean distance** (`sqrt(sum((a_i - b_i)^2))`) এর বদলে সরলরেখার ব্যবধান মাপে। সব ভেক্টর যদি দৈর্ঘ্য 1-এ **normalise** করা
থাকে, তাহলে cosine similarity ও Euclidean distance একই ranking দেয়, আর cosine হয়ে যায় একটি সাধারণ dot product - এ কারণেই অনেক
সিস্টেম insert-এর সময় একবার normalise করে তারপর দ্রুত dot product ব্যবহার করে।

## বাস্তব জীবনের উপমা

slider দিয়ে ভাড়ার একটি flat বর্ণনা করার কথা ভাবুন: ভাড়া, অফিস থেকে দূরত্ব, আয়তন, শব্দ। প্রতিটি flat একটি বহুমাত্রিক
মানচিত্রে একটি বিন্দু হয়ে যায়। কাছাকাছি slider অবস্থানের দুটি flat একই রকম, যদিও তাদের বিজ্ঞাপনে সম্পূর্ণ আলাদা শব্দ। embedding
মডেল হলো এমন যন্ত্র যা যেকোনো বাক্যের জন্য এমন শত শত slider আপনাআপনি সেট করে, আর cosine similarity হলো মাপার ফিতা।

## কোড উদাহরণ

আসল embedding আসে কোনো মডেল থেকে (যেমন Ollama-তে `nomic-embed-text`), তবে খেলনা ভেক্টরেও গণিত হুবহু একই। এখানে প্রতিটি
ভেক্টরের তিনটি বানানো feature: *animal-ness*, *pet-ness* ও *vehicle-ness*।

```python
import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return math.sqrt(dot(a, a))

def cosine(a, b):
    if norm(a) == 0 or norm(b) == 0:
        return 0.0
    return dot(a, b) / (norm(a) * norm(b))

vectors = {
    "dog":     [0.9, 0.9, 0.0],
    "wolf":    [0.95, 0.2, 0.0],
    "bicycle": [0.0, 0.1, 0.9],
    "puppy":   [0.8, 0.95, 0.05],
}

query = vectors["dog"]
ranked = sorted(vectors.items(), key=lambda kv: cosine(query, kv[1]), reverse=True)
for word, vec in ranked:
    print(f"{word:8s} {cosine(query, vec):.3f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `dot(a, b)` `zip` দিয়ে অবস্থানগুলো জোড়া বাঁধে এবং গুণফল যোগ করে।
2. `norm(a)` হলো ভেক্টরের নিজের সাথে dot product-এর বর্গমূল - অনেক মাত্রায় পিথাগোরাস।
3. `cosine` dot product-কে দুটি দৈর্ঘ্য দিয়ে ভাগ করে। শূন্য পরীক্ষাটি ফাঁকা বা সব-শূন্য ভেক্টরে `ZeroDivisionError` আটকায় -
   ডকুমেন্ট খালি হলে যা বাস্তবেই ঘটে।
4. আমরা প্রতিটি শব্দকে `dog`-এর সাথে similarity অনুযায়ী rank করি। `dog` নিজে ঠিক 1.0 পায়, `puppy` খুব কাছে, `wolf` সম্পর্কিত
   (প্রাণী) তবে পোষা ভাব কম, আর `bicycle` অনেক দূরে।
5. এই sort-টিই একটি vector database করে - তবে প্রতিটি না দেখে চতুর index ব্যবহার করে লক্ষ লক্ষ ভেক্টরের উপর।

## আরেকটি উদাহরণ

প্রথম উদাহরণ একটি কুয়েরির বিপরীতে শব্দ rank করেছিল। embedding কোনো training ছাড়াই text **classify**-ও করতে পারে: প্রতিটি
label-এর কয়েকটি উদাহরণের ভেক্টরের গড় নিন (একটি *centroid*), তারপর নতুন মেসেজকে সবচেয়ে কাছেরটির label দিন, আর কিছুই কাছে না
হলে কোনো label দেবেন না।

```python
import math

def normalise(v):
    length = math.sqrt(sum(x * x for x in v))
    return [x / length for x in v] if length else v

def similarity(a, b):                     # vectors are already length 1, so dot = cosine
    return sum(x * y for x, y in zip(a, b))

def centroid(vectors):
    return normalise([sum(col) / len(col) for col in zip(*vectors)])

# toy features: money-ness, login-ness, food-ness
examples = {
    "billing": [[0.9, 0.1, 0.0], [0.8, 0.0, 0.1]],
    "login":   [[0.1, 0.9, 0.0], [0.0, 0.8, 0.1]],
}
centres = {label: centroid([normalise(v) for v in vs]) for label, vs in examples.items()}

messages = {
    "I was charged twice": [0.95, 0.05, 0.0],
    "Password reset fails": [0.05, 0.9, 0.0],
    "The biryani was cold": [0.05, 0.0, 0.95],
}

for text, vector in messages.items():
    v = normalise(vector)
    label, score = max(((name, similarity(v, c)) for name, c in centres.items()), key=lambda p: p[1])
    print(f"{text:22} {label if score >= 0.7 else 'unknown':8} {score:.2f}")
```

এখানে নতুন যা আছে:

* **centroid** হলো কয়েকটি embedding-এর গড়, একটি মাত্র ভেক্টর যা পুরো একটি label-এর প্রতিনিধি।
* সবকিছু **একবার normalise** করা হয়, তাই `similarity` একটি সাধারণ dot product। centroid-কে আবার normalise করা হয়, কারণ
  unit ভেক্টরের গড় সাধারণত 1-এর চেয়ে ছোট হয়।
* **threshold** সিস্টেমকে "আমি জানি না" বলতে দেয়। আউটপুট লাইনগুলো হলো `I was charged twice    billing  1.00`,
  `Password reset fails   login    1.00` এবং `The biryani was cold   unknown  0.11`।
* threshold না থাকলে খাবারের অভিযোগটিকে জোর করে দুই label-এর একটিতে ঢোকানো হতো।
* `0.7` মানটি শুধু এই খেলনা ডেটার জন্য মানায়; আসল মডেলে label করা মেসেজে পরীক্ষা করে এটি ঠিক করতে হয়।

## সাধারণ ভুলগুলো

* **embedding মডেল মেশানো।** `nomic-embed-text` ও অন্য মডেলের ভেক্টর তুলনা করা যায় না, দুটোতেই 768 dimension থাকলেও। মডেল
  বদলালে সবকিছু আবার embed করুন।
* **বিশাল ডকুমেন্ট একবারে embed করা।** মডেলের ইনপুট সীমা আছে, আর 50 পাতার PDF-এর একটি ভেক্টর সব বিষয়কে ঘোলা করে দেয়। আগে
  chunk-এ ভাগ করুন (RAG লেসন দেখুন)।
* **score-কে probability ভাবা।** 0.82 cosine মানে "82% প্রাসঙ্গিক" নয়। score অর্থপূর্ণ কেবল একে অপরের তুলনায় ও নির্দিষ্ট
  মডেলের ক্ষেত্রে; নিজের ডেটায় পরীক্ষা করে threshold বাছুন।
* ডেটাবেস dot-product similarity ব্যবহার করলে **normalise করতে ভুলে যাওয়া**। normalise না করা লম্বা ভেক্টর অন্যায্যভাবে জেতে।
* **embedding negation বা সংখ্যা ভালো বুঝবে আশা করা।** "Flights to Dhaka" আর "flights not to Dhaka" প্রায়ই খুব কাছাকাছি
  embed হয়। নির্ভুলতা জরুরি হলে keyword filter-এর সাথে মেলান।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কাগজে করুন।

1. **Dot ও দৈর্ঘ্য।** `a = [6, 8]` ও `b = [8, 6]`-এর dot product এবং `a`-র দৈর্ঘ্য বলুন। *প্রত্যাশিত:* `96` এবং `10.0`।
2. **Cosine।** একই ভেক্টর দুটির cosine similarity কত? *প্রত্যাশিত:* `0.96`।
3. **Normalise।** `[3, 4]`-কে দৈর্ঘ্য 1-এ আনুন, তারপর `[1, 0]`-র সাথে তার dot product নিন। *প্রত্যাশিত:* `[0.6, 0.8]` এবং
   `0.6`।

তারপর `b`-র একটি সংখ্যা বদলান এবং হিসাব করার আগে অনুমান করুন cosine বাড়বে না কমবে।

## ছোট অ্যাসাইনমেন্ট

`vectors` dictionary-তে আরও তিনটি শব্দ যোগ করুন - একটি প্রাণী, একটি যানবাহন, এবং একটি যা দুটোর কোনোটিই নয় (যেমন নতুন
চতুর্থ একটি feature-সহ "banana")। সব ভেক্টরে একটি চতুর্থ সংখ্যা দিতে হবে। কোড চালানোর *আগে* `bicycle` কুয়েরির ranking অনুমান
করুন, তারপর চালিয়ে তুলনা করুন। শেষে প্রতিটি ভেক্টর দৈর্ঘ্য 1-এ normalise করুন এবং নিশ্চিত করুন যে সাধারণ `dot` দিয়ে
ranking আর `cosine` দিয়ে ranking একই ক্রম দেয়।

## সারসংক্ষেপ

* embedding হলো অর্থ উপস্থাপনকারী একটি ভেক্টর; কাছাকাছি অর্থ কাছাকাছি ভেক্টর পায়।
* Cosine similarity = dot product ভাগ দৈর্ঘ্য দুটির গুণফল; এটি দিক তুলনা করে, সাইজ নয়।
* normalise করা ভেক্টরে cosine হলো dot product-এর সমান এবং Euclidean distance-এর মতোই ranking দেয়।
* কুয়েরি ও ডকুমেন্ট সবসময় একই মডেল দিয়ে embed করুন, আর লম্বা ডকুমেন্ট chunk করুন।
* এরপর: **vector database**-এ লক্ষ লক্ষ embedding রাখা ও খোঁজা।
