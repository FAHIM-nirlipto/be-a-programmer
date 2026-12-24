---
title: "Recommender System: Similarity, পছন্দ আর Cold Start"
objectives:
  - Popularity, content-based আর collaborative filtering recommendation-এর পার্থক্য ব্যাখ্যা করা।
  - গড় বাদ দেওয়া (mean-centred) rating-এর উপর cosine similarity দিয়ে item-based collaborative filtering বানানো।
  - নতুন ব্যবহারকারী, নতুন item আর দুর্বল প্রমাণের জন্য যুক্তিসঙ্গত fallback রাখা।
  - Hit rate দিয়ে recommendation মাপা এবং popularity baseline-এর সাথে তুলনা করা।
quiz:
  - question: একটি বই recommend করতে collaborative filtering কী ব্যবহার করে?
    options:
      - "অনেক পাঠকের আচরণ, যেমন কে কোন বই কিনেছেন বা rating দিয়েছেন"
      - "বইয়ের বিবরণে থাকা শব্দ"
      - "বইয়ের দাম"
      - "একজন সম্পাদকের মতামত"
    explanation: Collaborative filtering মানুষ আর item-এর মধ্যকার pattern থেকে শেখে। বিবরণ আর দাম content-based পদ্ধতির জিনিস।
  - question: Rating তুলনা করার আগে প্রতিটি পাঠকের নিজের গড় বিয়োগ করা হয় কেন?
    options:
      - "সব সংখ্যা ধনাত্মক করতে"
      - "পাঠকদের নাম লুকাতে"
      - "কারণ cosine similarity শুধু ঋণাত্মক সংখ্যা নেয়"
      - "কারণ একজন পাঠকের 4 মানে হয়তো দারুণ উচ্ছ্বাস, আরেকজনের 4 মানে মোটামুটি"
    explanation: কেউ কেউ সবকিছুতেই 5 তারকা দেন। গড় বাদ দিলে rating-এর অর্থ হয় "এই মানুষটির কাছে সাধারণের চেয়ে ভালো না খারাপ"।
  - question: চায়ের সাথে কোন পণ্যগুলো সবচেয়ে বেশি আসে? এটি কী প্রিন্ট করে?
    explanation: তিনটি অর্ডারে চা আছে। দুধ আছে তিনটিতেই, চিনি দুটিতে। শুধু দুধের অর্ডারটি বাদ পড়ে।
  - question: একজন নতুন ব্যবহারকারী এইমাত্র নিবন্ধন করেছেন, তাঁর কোনো ইতিহাস নেই। প্রথম পর্দায় কী দেখানো যুক্তিসঙ্গত?
    options:
      - "ফাঁকা তালিকা, কারণ কোনো ডেটা নেই"
      - "এলোমেলোভাবে বেছে নেওয়া অন্য কারও recommendation"
      - "জনপ্রিয় item, সম্ভব হলে শুরুর ছোট একটি প্রশ্নে তাঁর বেছে নেওয়া বিভাগ থেকে"
      - "সবচেয়ে কম rating পাওয়া item"
    explanation: এটিই cold start। জনপ্রিয় item নিরাপদ ডিফল্ট, আর আগ্রহ নিয়ে একটি প্রশ্ন করলেই প্রথম signal পাওয়া যায়।
  - question: দুটি কাল্পনিক rating দিয়ে 3-এর দিকে টেনে আনা একটি গড়। এটি কী প্রিন্ট করে?
    explanation: একটিমাত্র 5 হয়ে যায় 11/3 = 3.67, আর ছয়টি ভালো rating থেকে আসে 34/8 = 4.25। শীর্ষে উঠতে হলে item-এর প্রমাণ লাগে।
  - question: Rating-এর টেবিলে বেশিরভাগ ঘর ফাঁকা থাকে। একটি ফাঁকা ঘরের অর্থ কী?
    options:
      - "ব্যবহারকারী item-টি অপছন্দ করেছেন, তাই 0 তারকা ধরা উচিত"
      - "সাধারণত শুধু এটুকুই যে আমরা জানি না - হয়তো তিনি item-টি কখনো দেখেনইনি"
      - "Item-টি মুছে ফেলা হয়েছে"
      - "ব্যবহারকারী মাঝারি rating দিয়েছেন"
    explanation: "\"জানা নেই\"-কে 0 তারকা ধরলে মডেল শেখে যে সবাই প্রায় সবকিছুই অপছন্দ করে। ঘরটি বাদ রাখুন, অথবা ব্যবহারকারীর নিজের গড় দিয়ে ভরুন।"
  - question: একটি offline test প্রতি গ্রাহকের একটি কেনাকাটা লুকিয়ে রেখে দেখে সেটি top 5-এ আছে কি না। Popularity তালিকা পেল 0.30, নতুন মডেল 0.31। ন্যায্য সারকথা কোনটি?
    options:
      - "মডেলটি স্পষ্টতই ভালো, তালিকার জায়গায় এটিই বসানো উচিত"
      - "Offline test কোনো কাজের নয়"
      - "মডেলটি সাধারণ একটি তালিকাকে কোনোমতে হারিয়েছে, তাই বাড়তি জটিলতার খরচ নেওয়ার আগে আরও গ্রাহক আর বৈচিত্র্যের মতো অন্য গুণও যাচাই করুন"
      - "মডেলটি এলোমেলো সংখ্যা দিয়ে আবার ট্রেইন করতে হবে"
    explanation: Popularity শক্তিশালী একটি baseline। 0.01-এর তফাত noise হতে পারে, আর আচরণ সত্যিই বদলায় কি না তা শুধু আসল ব্যবহারকারীদের নিয়ে পরীক্ষা করলেই বোঝা যায়।
exercise:
  prompt: >
    প্রোগ্রামটি score অনুযায়ী বই সাজায়, কিন্তু পাঠকের **কাছে আগে থেকেই আছে** এমন বইও recommend করে, আবার ঋণাত্মক score-এর বইও
    দেখায়। Filter-টি এমনভাবে ঠিক করুন যাতে শুধু হাতে না থাকা এবং 0-এর বেশি score-এর বই থাকে। সঠিক আউটপুট
    `['Clean Code', 'City of Rivers']`।
  hint: List comprehension-এ দুটি শর্তসহ একটি if যোগ করুন - একটি owned নিয়ে, একটি score নিয়ে।
---

## কেন এটা গুরুত্বপূর্ণ

যে দোকানে 20,000 পণ্য, সে ফোনের পর্দায় দেখাতে পারে দশটি। কোন দশটি? ভিডিও সাইট, খবরের অ্যাপ, চাকরির পোর্টাল, খাবার ডেলিভারি - সবার
সামনেই একই প্রশ্ন। **Recommender system** এর উত্তর দেয় মানুষ আগে কী করেছে তা থেকে শিখে। কাজের একটি system বানাতে deep learning
লাগে না: গোনা আর similarity-র একটি সূত্র দিয়েই অনেক দূর যাওয়া যায়। তবে ফাঁদ আছে। Demo-তে চালাক দেখানো একটি recommender-ও এমন জিনিস
দেখাতে পারে যা মানুষের কাছে আগেই আছে, প্রতিটি নতুন পণ্য উপেক্ষা করতে পারে, কিংবা স্রেফ bestseller তালিকাটাই ঘুরিয়ে-ফিরিয়ে দেখাতে পারে।

## সহজ ব্যাখ্যা

পদ্ধতি তিন ধরনের, আর আসল product-এ এগুলো মিশিয়ে ব্যবহার করা হয়:

* **Popularity** - বেশিরভাগ মানুষের যা পছন্দ, সবাইকে তা-ই দেখানো। একঘেয়ে, কিন্তু শক্তিশালী baseline, আর যখন কিছুই জানা নেই তখন
  এটিই সেরা উত্তর।
* **Content-based** - আপনার পছন্দের জিনিসের সাথে মেলে এমন item দেখানো, তাদের বৈশিষ্ট্য দেখে: লেখক, বিষয়, দাম।
* **Collaborative filtering** - শুধু আচরণ ব্যবহার করা: "যাঁদের A ভালো লেগেছে, তাঁদের B-ও ভালো লেগেছে"। কোনো বিবরণ লাগে না, আর এমন
  সম্পর্কও বেরিয়ে আসে যা কারও মাথায় আসেনি।

Signal দুই রকম। **Explicit** feedback হলো একটি rating। **Implicit** feedback হলো একটি কাজ, যেমন কেনা, click করা বা শেষ পর্যন্ত ভিডিও
দেখা। Implicit feedback পাওয়া যায় অনেক বেশি, কিন্তু সেটি কম স্পষ্ট: কেনা জিনিসটি হয়তো কারও জন্য উপহার ছিল।

**Item-based** collaborative filtering-এর তিনটি ধাপ:

1. প্রতিটি rating-কে পাঠকের নিজের গড় থেকে পার্থক্য হিসেবে লিখুন।
2. প্রতি জোড়া item-এর জন্য, যাঁরা দুটোকেই rating দিয়েছেন তাঁদের উপর **cosine similarity** হিসাব করুন।
3. ব্যবহারকারীর না-দেখা একটি item-এর score বের করুন: তাঁর নিজের rating-গুলোর ওজন-করা গড়, যেখানে ওজন হলো similarity।

Item-এর বদলে **ব্যবহারকারী**-ও তুলনা করা যায়: কাদের রুচি আপনার মতো তা খুঁজে দেখা, তারপর তাঁদের কী ভালো লেগেছে সেদিকে তাকানো।
দোকানগুলো প্রায়ই item-এর সংস্করণটিই বেছে নেয়। গ্রাহকের চেয়ে item সাধারণত কম, similarity-গুলো রাতে একবারে হিসাব করে রাখা যায়, আর
কারণটা দেখানোও সহজ: "কারণ আপনি *Python Basics* কিনেছেন"।

**Cold start** মানে ইতিহাস না থাকার পরিস্থিতি। নতুন ব্যবহারকারীর কোনো rating নেই, নতুন item-এরও নেই। ব্যবহারকারীর জন্য fallback হলো
popularity, আর item-এর জন্য content (একই লেখক, একই বিভাগ)।

## বাস্তব জীবনের উপমা

ভালো একজন বই বিক্রেতা তাঁর ক্রেতাদের মনে রাখেন। আপনি প্রোগ্রামিংয়ের একটি বই কিনলে তিনি ভাবেন, এই বইটি আর কাদের খুব ভালো লেগেছিল আর
তারপর তারা কী নিয়ে গিয়েছিল: এটিই collaborative filtering। যে বই আজ সকালেই এসেছে, কেউ পড়েনি, তার বেলায় তিনি মলাট আর লেখকের নাম
দেখেন: content-based। আর অচেনা কেউ ঢুকলে দরজার পাশের টেবিলটা দেখিয়ে দেন, যেখানে সবার কেনা বইগুলো সাজানো: popularity। গত সপ্তাহে
আপনি যে বইটি কিনেছেন, সেটি তিনি কখনো আবার গছাতে চান না।

## ছবিতে ব্যাখ্যা

```text
                 Python   SQL    Web    Poems   Tales
   Asha            5       5      4       1       ?
   Babul           4       5      ?       ?       1       ? = জানা নেই, শূন্য নয়
   Champa          2       ?      ?       5       5
   Dipu            ?       1      2       4       5
   Esha            5       ?      5       ?       2

   COLUMN তুলনা:      Python ও SQL      similarity  0.91   একই মানুষদের পছন্দ
                      Python ও Poems    similarity -0.79   বিপরীত মানুষদের পছন্দ

   Babul-এর পছন্দ Python ও SQL  ->  Web দুটোর সাথেই মেলে  ->  Web দেখান
```

## কোড উদাহরণ

```python
ratings = {                                   # reader -> {book: stars}
    "Asha":   {"Python Basics": 5, "SQL in Practice": 5, "Web Design": 4, "Monsoon Poems": 1},
    "Babul":  {"Python Basics": 4, "SQL in Practice": 5, "Village Tales": 1},
    "Champa": {"Monsoon Poems": 5, "Village Tales": 5, "Python Basics": 2},
    "Dipu":   {"Monsoon Poems": 4, "Village Tales": 5, "Web Design": 2, "SQL in Practice": 1},
    "Esha":   {"Python Basics": 5, "Web Design": 5, "Village Tales": 2},
}
books = sorted({book for stars in ratings.values() for book in stars})
mean = {user: sum(s.values()) / len(s) for user, s in ratings.items()}

def similarity(a, b):
    """Cosine of two books, over readers who rated both; stars relative to each reader's average."""
    both = [u for u, s in ratings.items() if a in s and b in s]
    va = [ratings[u][a] - mean[u] for u in both]
    vb = [ratings[u][b] - mean[u] for u in both]
    size = (sum(x * x for x in va) * sum(y * y for y in vb)) ** 0.5
    return sum(x * y for x, y in zip(va, vb)) / size if size else 0.0

def score(user, book):
    """How much this reader should like the book, compared with their own average."""
    pairs = [(similarity(book, liked), ratings[user][liked] - mean[user]) for liked in ratings[user]]
    weight = sum(abs(sim) for sim, _ in pairs)
    return sum(sim * diff for sim, diff in pairs) / weight if weight else 0.0

def popular():
    """Average stars, pulled towards 3 when only a few people have rated the book."""
    result = {}
    for book in books:
        stars = [s[book] for s in ratings.values() if book in s]
        result[book] = (sum(stars) + 3 * 2) / (len(stars) + 2)
    return sorted(books, key=lambda b: (-result[b], b))

def recommend(user, n=2):
    if user not in ratings:                   # cold start: we know nothing about this person
        return popular()[:n]
    good = [b for b in books if b not in ratings[user] and score(user, b) > 0]
    return sorted(good, key=lambda b: (-score(user, b), b))[:n]

print("Python/SQL  ", round(similarity("Python Basics", "SQL in Practice"), 2))
print("Python/Poems", round(similarity("Python Basics", "Monsoon Poems"), 2))
for user in ("Babul", "Champa", "Esha", "new reader"):
    print(f"{user:<10}", recommend(user))
```

বড় system-এ প্রায়ই **matrix factorisation** ব্যবহার হয়: প্রতিটি পাঠক আর প্রতিটি বইকে অল্প কয়েকটি লুকানো "রুচি"-র সংখ্যা দিয়ে
বর্ণনা করা, যেগুলো PCA-র component-এর নিকটাত্মীয়। scikit-learn দিয়ে ছোট একটি সংস্করণ (নিজের কম্পিউটারে চালান,
`pip install "scikit-learn>=1.5"`):

```python norun
import numpy as np
from sklearn.decomposition import TruncatedSVD

books = ["Monsoon Poems", "Python Basics", "SQL in Practice", "Village Tales", "Web Design"]
R = np.array([[1, 5, 5, 0, 4],                 # one row per reader, 0 = not rated
              [0, 4, 5, 1, 0],
              [5, 2, 0, 5, 0],
              [4, 0, 1, 5, 2],
              [0, 5, 0, 2, 5]], dtype=float)
rated = R > 0
means = R.sum(axis=1, keepdims=True) / rated.sum(axis=1, keepdims=True)
centred = np.where(rated, R - means, 0.0)      # "not rated" becomes "average", not "hated"

svd = TruncatedSVD(n_components=2, random_state=42)
readers = svd.fit_transform(centred)           # 5 readers x 2 hidden tastes
guess = means + readers @ svd.components_      # back to 5 x 5 predicted stars
print(readers.shape, svd.components_.shape)
for i, book in enumerate(books):
    if not rated[1, i]:
        print("Babul,", book, round(float(guess[1, i]), 1))
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রতিটি পাঠকের rating একটি dictionary, তাই অজানা rating স্রেফ সেখানে নেই। কোনো কিছু 0 সেজে বসে থাকে না।
2. `mean`-এ থাকে প্রতিটি পাঠকের গড়। Champa-র কাছে 5 মানে `+1.0`; Babul-এর কাছে 5 মানে `+1.67`, অর্থাৎ আরও জোরালো signal।
3. `similarity` শুধু সেই পাঠকদের রাখে যাঁরা দুটি বইকেই rating দিয়েছেন। Python আর SQL থেকে আসে `0.91`, Python আর Poems থেকে `-0.79`।
4. `score` ব্যবহারকারীর নিজের rating-গুলো একত্র করে। তাঁর পছন্দের কিছুর সাথে মেলে এমন বই score বাড়ায়, আর তাঁর অপছন্দের কিছুর
   *উল্টো* ধরনের বইও বাড়ায়।
5. `recommend("Babul")` প্রিন্ট করে `['Web Design']`। *Monsoon Poems*-ও তাঁর পড়া হয়নি, কিন্তু সেটির score ঋণাত্মক।
6. Champa পান ফাঁকা তালিকা। যে দুটি বই তিনি পড়েননি, দুটোই তাঁর পছন্দের বইগুলোর একেবারে আলাদা। খারাপ পরামর্শ দেওয়ার চেয়ে কিছু না
   বলা, কিংবা জায়গাটা নতুন আসা বই দিয়ে ভরা ভালো।
7. `popular` প্রতিটি বইয়ে দুটি কাল্পনিক 3-তারকা rating যোগ করে। এগুলো না থাকলে মাত্র একটি 5 পাওয়া বই তালিকার শীর্ষে উঠে যেত।
8. নতুন পাঠক পান fallback: `['Python Basics', 'SQL in Practice']`।
9. scikit-learn সংস্করণও একই কথা বলে: আমরা চালিয়ে দেখেছি, সেটি Babul-এর জন্য *Web Design*-এ 4.0 তারকা আর *Monsoon Poems*-এ 3.2
   তারকা অনুমান করে।

## আরেকটি উদাহরণ

বেশিরভাগ দোকানের কাছে অর্ডার থাকে, rating নয়। এই উদাহরণ শেখে কী কী **একসাথে** কেনা হয়েছে তা থেকে, তারপর নিজেই নিজের পরীক্ষা নেয়:
প্রতিটি অর্ডারের শেষ পণ্যটি লুকিয়ে রেখে দেখে মডেল সেটি আন্দাজ করতে পারে কি না।

```python
baskets = [                                    # a grocery shop: what was bought together
    ["rice", "lentils", "oil"], ["rice", "lentils"], ["rice", "eggs"], ["rice", "oil", "lentils"],
    ["tea", "sugar", "biscuits"], ["rice", "tea", "sugar"], ["tea", "biscuits", "rice"],
    ["rice", "lentils", "eggs"], ["tea", "sugar"], ["rice", "biscuits", "tea"],
]

def train(baskets):
    count, pair = {}, {}
    for basket in baskets:
        for a in basket:
            count[a] = count.get(a, 0) + 1
            for b in basket:
                if a != b:
                    pair[a, b] = pair.get((a, b), 0) + 1
    return count, pair

def together(rest, count, pair):
    # share of buyers of a who also bought b, divided by how common b is anyway (lift)
    total = sum(count.values())
    def lift(b):
        return sum(pair.get((a, b), 0) / count[a] / (count[b] / total) for a in rest if a in count)
    return sorted((b for b in count if b not in rest), key=lambda b: (-lift(b), b))

def popularity(rest, count, pair):
    return sorted((b for b in count if b not in rest), key=lambda b: (-count[b], b))

def hit_rate(model, k=1):
    hits = 0
    for i, basket in enumerate(baskets):
        others = baskets[:i] + baskets[i + 1:]         # the tested basket is not in the training data
        hidden, rest = basket[-1], basket[:-1]         # hide the last product and try to guess it
        hits += hidden in model(rest, *train(others))[:k]
    return hits / len(baskets)

for model in (popularity, together):
    print(f"{model.__name__:<10}", [hit_rate(model, k) for k in (1, 2, 3)])
print("with tea:", together(["tea"], *train(baskets))[:2])
```

এখানে নতুন যা আছে:

* Signal-টি **implicit**। কেউ কোনো rating দেননি; একই ঝুড়িতে থাকা দুটি পণ্যকেই একটি সম্পর্ক ধরা হয়।
* একটি পণ্য এমনিতেই কতটা প্রচলিত তা দিয়ে ভাগ করলে পাওয়া যায় **lift**। এটি না থাকলে সবকিছুর সাথেই চাল দেখানো হতো, কারণ 10টির মধ্যে
  8টি ঝুড়িতেই চাল আছে।
* **Hit rate at k** হলো সেই ঝুড়িগুলোর অংশ, যাদের লুকানো পণ্যটি top k-তে আছে। k = 1, 2, 3-এর জন্য popularity তালিকা পায়
  `[0.1, 0.2, 0.5]`, আর জোড়ার মডেল পায় `[0.5, 1.0, 1.0]`।
* যে ঝুড়ির পরীক্ষা হচ্ছে, training-এর আগে সেটি সরিয়ে রাখা হয়। নইলে মডেল উত্তরটা আগেই দেখে ফেলত।
* দশটি ঝুড়ি শুধু শেখানোর উদাহরণ। আসল ডেটায় সংখ্যাগুলো অনেক ছোট হবে আর লড়াইও হবে অনেক কাছাকাছি।

## সাধারণ ভুলগুলো

* **"Rating নেই"-কে 0 তারকা ধরা।** এতে মডেল শেখে যে সবাই প্রায় সবকিছু অপছন্দ করে।
* **ব্যবহারকারীর কাছে যা আছে তা-ই আবার দেখানো।** এগুলো ছেঁকে ফেলুন, তবে চালের মতো যেসব জিনিস মানুষ বারবার কেনে সেগুলো বাদে।
* **দুজন মানুষের উপর দাঁড়ানো similarity বিশ্বাস করা।** দুটোকেই rating দিয়েছেন এমন মানুষ কম হলে cosine সহজেই 1.0 ছুঁয়ে ফেলে। ন্যূনতম
  একটি সংখ্যা বেঁধে দিন, অথবা মানটি কমিয়ে ধরুন।
* **Popularity baseline না রাখা।** অনেক জটিল মডেলও একে তেমন হারাতে পারে না।
* **নতুন item ভুলে যাওয়া।** Rating নেই বলে সেগুলো কখনো দেখানো হয় না, আর দেখানো হয় না বলে rating-ও পায় না। তাদের জন্য কয়েকটি জায়গা
  আলাদা রাখুন।
* **ভবিষ্যৎ দিয়ে পরীক্ষা করা।** এলোমেলো কেনাকাটা নয়, *সবচেয়ে সাম্প্রতিক*গুলো লুকান, ঠিক যেমন time series-এর backtest-এ করেছেন।
* **শুধু click মাপা।** সস্তা চমক দেখিয়ে click জেতা যায়, কিন্তু বিশ্বাস হারায়। পণ্য ফেরত, অভিযোগ আর বৈচিত্র্যের দিকেও নজর রাখুন।

## নিজে চেষ্টা করুন

1. **একই ঘরানার দুটি বই।** `"Monsoon Poems"` ও `"Village Tales"`-এর similarity দুই দশমিক ঘরে প্রিন্ট করুন।
   *প্রত্যাশিত:* `0.95`।
2. **একটি rating যথেষ্ট নয়।** `ratings`-এ `"Farid": {"Web Design": 5}` পাঠকটি যোগ করে `recommend("Farid")` প্রিন্ট করুন।
   *প্রত্যাশিত:* `[]`। তাঁর একমাত্র rating-টিই তাঁর গড়, তাই পার্থক্য 0, আর তা থেকে কিছুই জানা যায় না।
3. **দ্বিতীয় একটি মতামত।** Farid-কে বদলে `{"Web Design": 5, "Monsoon Poems": 2}` করুন।
   *প্রত্যাশিত:* `['Python Basics', 'SQL in Practice']`।

2 নম্বরের পর ভেবে দেখুন, তালিকা ফাঁকা হলে `recommend`-এর কী করা উচিত, আর সেটি এক বাক্যে লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

আপনার চেনা কোনো দোকানের দশটি অর্ডার লিখুন, প্রতিটিতে দুই থেকে চারটি পণ্য। জোড়ার মডেলটি এর উপর চালিয়ে তিনটি পণ্যের জন্য সেরা দুটি সঙ্গী
প্রিন্ট করুন। দোকানদারের চোখে প্রতিটি পরামর্শ বিচার করুন: যুক্তিসঙ্গত, অকেজো, নাকি বিব্রতকর? তারপর `recommend` বা `together` এমনভাবে
বদলান যাতে কিছু না পেলে জনপ্রিয় পণ্যে ফিরে যায়, আর দুই বাক্যে ব্যাখ্যা করুন, আজ সকালে আসা একটি পণ্যকে আপনি কীভাবে পরিচয় করাবেন।

## সারসংক্ষেপ

* Popularity, content আর collaborative filtering আলাদা আলাদা পরিস্থিতির সমাধান; ভালো system এগুলো মিলিয়ে ব্যবহার করে।
* Item-based filtering প্রতিটি ব্যবহারকারীর গড় বাদ দিয়ে rating-এর column-গুলো cosine similarity দিয়ে তুলনা করে।
* জানা নেই মানে শূন্য নয়, আর প্রমাণ কম হলে মানটিকে গড়ের দিকে টেনে আনা উচিত।
* নতুন ব্যবহারকারী আর নতুন item-এর জন্য আগে থেকেই fallback ঠিক করে রাখতে হয়।
* Popularity তালিকার বিপরীতে hit rate at k হলো প্রথম সৎ পরীক্ষা।
* এরপর: সাধারণভাবে সঠিক metric বেছে নেওয়া আর পড়া - **model evaluation**।
