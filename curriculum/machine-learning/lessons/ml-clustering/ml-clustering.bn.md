---
title: "k-means দিয়ে Clustering: Label ছাড়াই গ্রুপ খুঁজে বের করা"
objectives:
  - unsupervised learning কী এবং clustering কখন কাজে লাগে তা ব্যাখ্যা করা।
  - হাতে কোড লিখে k-means algorithm চালানো - assign, update, স্থির না হওয়া পর্যন্ত পুনরাবৃত্তি।
  - inertia (elbow method) ও silhouette score দিয়ে k বেছে নেওয়া।
  - k-means-এর চিরচেনা ফাঁদগুলো এড়ানো - unscaled feature, random শুরু, cluster-এর ভুল আকৃতি।
quiz:
  - question: clustering-কে "unsupervised" বলা হয় কেন?
    options:
      - "ফলাফল কেউ যাচাই করে না"
      - "কোনো target কলাম নেই - algorithm শুধু সাদৃশ্য দেখে রো-গুলোকে গ্রুপ করে"
      - "এটি কম্পিউটার ছাড়াই চলে"
      - "এর কোনো feature লাগে না"
    explanation: supervised learning label করা উদাহরণ থেকে শেখে; clustering-এর হাতে থাকে শুধু feature, গঠনটি তাকে নিজেই আবিষ্কার করতে হয়।
  - question: (0,0), (0,2), (4,4) পয়েন্টগুলো একই cluster-এর। এর centroid কত?
    explanation: centroid হলো প্রতিটি coordinate-এর গড় - (0 + 0 + 4) / 3 এবং (0 + 2 + 4) / 3।
  - question: গ্রাহকদের বর্ণনা করা হয় age (18-75) ও টাকায় income (100,000-5,000,000) দিয়ে। scaling ছাড়া k-means চালালে কী হবে?
    options:
      - "কিছুই না; k-means নিজেই scale করে"
      - "income দূরত্বের হিসাবে রাজত্ব করে, তাই cluster-গুলো মূলত income-এর ব্যান্ড হয়ে যায়"
      - "age রাজত্ব করে"
      - "k-means চলতে অস্বীকার করে"
    explanation: Euclidean distance বর্গ করা পার্থক্যগুলো যোগ করে; income-এর পার্থক্য age-এর পার্থক্যের চেয়ে লক্ষ লক্ষ গুণ বড়। আগে standardise করুন।
  - question: k যত বাড়ে inertia তত কমতেই থাকে। তাহলে সবচেয়ে কম inertia-র k কেন বেছে নেওয়া যায় না?
    options:
      - "কারণ inertia আসল কোনো metric নয়"
      - "k যখন পয়েন্টের সংখ্যার সমান, inertia হয় 0 - প্রতিটি পয়েন্টই নিজের cluster, যা অকেজো"
      - "কারণ সবচেয়ে কম inertia সবসময় k = 2-এ"
      - "কারণ k = 3-এর পর inertia বাড়ে"
    explanation: বেশি cluster সবসময় বেশি আঁটসাঁট হয়ে বসে। যেখানে উন্নতি ধীর হয়ে যায় সেই elbow খুঁজুন, এবং silhouette ও ব্যবসায়িক অর্থ যাচাই করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি পয়েন্ট তার সবচেয়ে কাছের centroid নেয়। squared distance গুলো 0.25, 0.25, 1 এবং 1, আর এদের যোগফলই inertia।
  - question: আপনি ভিন্ন seed দিয়ে দুবার k-means চালালেন। একই গ্রাহকরা একসাথে আছে, কিন্তু cluster 0 আর cluster 2-এর নম্বর অদলবদল হয়ে গেছে। এর মানে কী?
    options:
      - "দ্বিতীয় রানটি ব্যর্থ হয়েছে"
      - "কোনো সমস্যা নেই; cluster নম্বর শুধু নাম, এর কোনো ক্রম নেই"
      - "k খুব ছোট ছিল"
      - "ডেটা scale করা হয়নি"
    explanation: k-means গ্রুপ আবিষ্কার করে, নাম নয়। নম্বরটি নির্ভর করে কোন শুরুর centroid শেষে কোন গ্রুপে গিয়ে পড়ল তার উপর।
exercise:
  prompt: >
    নিচের পয়েন্টগুলোতে দেওয়া centroid থেকে শুরু করে k = 2 দিয়ে k-means চালান। assignment না বদলানো পর্যন্ত **assign**
    (প্রতিটি পয়েন্টকে সবচেয়ে কাছের centroid-এ) এবং **update** (প্রতিটি centroid = তার পয়েন্টগুলোর mean) পুনরাবৃত্তি করুন।
    প্রিন্ট করুন `iterations N`, তারপর প্রতিটি centroid 2 দশমিক ঘরে round করা tuple হিসেবে, তারপর চূড়ান্ত assignment
    লিস্ট। starter কোড একবারই assign করে, centroid কখনো update করে না।
  hint: লুপ চালান - নতুন label হিসাব করুন; আগের label-এর সমান হলে থামুন; নইলে প্রতিটি centroid তার পয়েন্টগুলোর mean x ও mean y হিসেবে আবার হিসাব করুন এবং iteration গুনুন।
---

## কেন এটা গুরুত্বপূর্ণ

সব ডেটাসেটের সাথে উত্তর আসে না। একটি দোকানের হাজার হাজার গ্রাহক আছে কিন্তু "segment" নামে কোনো কলাম নেই; একটি সংবাদ
সাইটে আর্টিকেল আছে কিন্তু topic নেই; একটি কারখানায় sensor reading আছে কিন্তু অস্বাভাবিকগুলো কেউ label করেনি। **Clustering**
এমন ডেটায় স্বাভাবিক গ্রুপ খুঁজে বের করে, যাতে মানুষ সেগুলোর নাম দিয়ে কাজে লাগাতে পারে: "তরুণ বেশি-খরচকারী", "সাবধানী
উচ্চ-আয়ের", "মাঝেমধ্যে আসা ভিজিটর"। marketing টিম segment দিয়ে campaign সাজায়, analyst cluster দিয়ে বড় ডেটাসেটের
সারাংশ করেন, আর engineer রা distance-to-cluster দিয়ে anomaly ধরেন।

## সহজ ব্যাখ্যা

**Unsupervised learning** শুধু feature নিয়ে কাজ করে - কোনো `y` নেই। clustering একই রকম রো-গুলোকে একসাথে আর ভিন্নগুলোকে
দূরে রাখে, যেখানে "একই রকম" বলতে সাধারণত "feature space-এ কাছাকাছি" (Euclidean distance) বোঝায়।

**k-means** সবচেয়ে জনপ্রিয় clustering algorithm। আপনি `k` বেছে দেন, অর্থাৎ cluster-এর সংখ্যা। তারপর:

1. k টি centroid (cluster-এর কেন্দ্র) **initialise** করা হয়, যেমন k টি random রো।
2. প্রতিটি পয়েন্টকে সবচেয়ে কাছের centroid-এ **assign** করা হয়।
3. প্রতিটি centroid-কে তাকে দেওয়া পয়েন্টগুলোর mean-এ **update** করা হয়।
4. assignment না বদলানো পর্যন্ত (convergence) ধাপ 2-3 **পুনরাবৃত্তি** করা হয়।

k-means **inertia** minimise করে: প্রতিটি পয়েন্ট থেকে তার centroid-এর দূরত্বের বর্গের যোগফল। প্রতিটি রাউন্ড এটিকে শুধু
কমাতেই পারে, তাই algorithm সবসময় থামে - তবে হয়তো একটি দুর্বল local সমাধানে; এ কারণেই library গুলো বিভিন্ন শুরু থেকে কয়েকবার
চালায় (`n_init`) এবং বুদ্ধিমান **k-means++** initialisation ব্যবহার করে।

**k বেছে নেওয়া:**

* **Elbow method** - k = 1..10-এর জন্য inertia প্লট করুন; যে k-তে রেখাটি বাঁক নেয় আর বাড়তি cluster তেমন সাহায্য করে না
  সেটি বেছে নিন।
* **Silhouette score** (-1..1) - প্রতিটি পয়েন্ট পরের cluster-এর তুলনায় নিজের cluster-এর কতটা কাছে; যত বেশি তত ভালো।
* **ব্যবসায়িক বোধ** - marketing কাজে লাগাতে পারে এমন পাঁচটি segment, কেউ না বোঝা বারোটির চেয়ে ভালো।

k-means-এর লাগে **scale করা numeric feature**, এবং এটি গোল, প্রায় সমান আকারের blob পছন্দ করে। অদ্ভুত আকৃতি বা noise পয়েন্টের
জন্য DBSCAN বা hierarchical clustering দেখুন।

## বাস্তব জীবনের উপমা

ভাবুন সমুদ্রতীরে k টি আইসক্রিমের গাড়ি রাখলেন। রোদ পোহানো প্রত্যেকে সবচেয়ে কাছের গাড়িতে যান (assign)। দিনের শেষে প্রত্যেক
বিক্রেতা নিজের গাড়ি সরিয়ে নেন যাঁরা তাঁর কাছে এসেছিলেন তাঁদের মাঝখানে (update)। পরদিন মানুষ আবার সবচেয়ে কাছের গাড়ি বেছে
নেন, বিক্রেতারা আবার সরেন - কয়েক দিন পর গাড়িগুলো আর নড়ে না। প্রতিটি গাড়ির ভিড় একেকটি cluster।

## ছবিতে ব্যাখ্যা

```text
 iteration 1: সবচেয়ে কাছের X-এ assign     update-এর পর: X সরে যায় mean-এ
  y                                          y
  7 |              o  X2                     7 |              o
  5 |          o  o o                        5 |          o  o o   X2 (3.9, 5.1)
  4 |        o  o                            4 |        o  o
  2 |   o                                    2 |   o
  1 | X1                                     1 |  X1 (1.25, 1.5)
    +------------------- x                     +------------------- x
     1    3    5                                1    3    5
```

## কোড উদাহরণ

elbow method সহ শূন্য থেকে লেখা k-means:

```python
import random

def dist2(a, b):
    return sum((p - q) ** 2 for p, q in zip(a, b))

def kmeans(points, k, seed=0, max_iter=100):
    rnd = random.Random(seed)
    centroids = rnd.sample(points, k)              # k distinct starting points
    labels = None
    for _ in range(max_iter):
        new = [min(range(k), key=lambda c: dist2(p, centroids[c])) for p in points]
        if new == labels:
            break
        labels = new
        for c in range(k):
            members = [p for p, lab in zip(points, labels) if lab == c]
            if members:                             # keep an empty cluster's centroid
                centroids[c] = tuple(sum(v) / len(members) for v in zip(*members))
    inertia = sum(dist2(p, centroids[lab]) for p, lab in zip(points, labels))
    return centroids, labels, inertia

# customers: (scaled income, scaled spending score)
customers = [(0.1, 0.9), (0.2, 0.8), (0.15, 0.95), (0.8, 0.2), (0.9, 0.1), (0.85, 0.25),
             (0.8, 0.85), (0.9, 0.9), (0.75, 0.8), (0.3, 0.3), (0.25, 0.35), (0.2, 0.2)]

for k in range(1, 6):
    best = min((kmeans(customers, k, seed=s) for s in range(5)), key=lambda r: r[2])
    print(f"k={k} inertia={best[2]:.3f}")

centroids, labels, _ = min((kmeans(customers, 4, seed=s) for s in range(5)), key=lambda r: r[2])
for c in centroids:
    print("centroid", tuple(round(v, 2) for v in c))
```

customer ফাইলে scikit-learn দিয়ে (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/customers.csv")
X = StandardScaler().fit_transform(df[["age", "annual_income_k", "spending_score"]])

for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
    print(k, round(km.inertia_, 1), round(silhouette_score(X, km.labels_), 3))

df["segment"] = KMeans(n_clusters=4, n_init=10, random_state=42).fit_predict(X)
print(df.groupby("segment")[["age", "annual_income_k", "spending_score"]].mean().round(1))
```

## ধাপে ধাপে বিশ্লেষণ

1. `kmeans` একটি seed দেওয়া generator দিয়ে ডেটা থেকে `k` টি শুরুর centroid বেছে নেয়, ফলে রান reproducible হয়।
2. assign ধাপে প্রতিটি পয়েন্টের সবচেয়ে কাছের centroid খুঁজতে `min(range(k), key=...)` ব্যবহার করা হয়।
3. কোনো assignment না বদলালে algorithm converge করেছে, লুপ থেমে যায়।
4. update ধাপ member-দের প্রতিটি coordinate-এর গড় নেয় (`zip(*members)` coordinate-গুলো গ্রুপ করে)। খালি cluster শূন্য দিয়ে
   ভাগ না করে আগের centroid-টিই রাখে।
5. inertia নিজ নিজ centroid পর্যন্ত squared distance যোগ করে।
6. প্রতিটি k-র জন্য পাঁচটি ভিন্ন seed চালিয়ে সবচেয়ে কম inertia রাখা হয় - `n_init`-এর ছোট সংস্করণ।
7. প্রিন্ট হওয়া inertia k = 4 পর্যন্ত দ্রুত কমে, তার পর সামান্যই: elbow বলছে চারটি গ্রুপ, যা খেলনা ডেটাটি যেভাবে বানানো
   হয়েছে (বর্গের চার কোণা) তার সাথে মেলে।
8. scikit-learn সংস্করণে `StandardScaler` age, income ও spending-কে একই scale-এ আনে, আর প্রতি segment-এর গড় প্রতিটি
   cluster-কে মানুষের পড়ার উপযোগী একটি profile দেয়, যার আপনি নাম দিতে পারেন।

## আরেকটি উদাহরণ

একটি gym তার সদস্যদের বর্ণনা করে age ও টাকায় মাসিক খরচ দিয়ে। এই উদাহরণে একই দুই-cluster k-means দুবার চালানো হয়, একবার
কাঁচা সংখ্যায় আর একবার min-max scale করা সংখ্যায়, যাতে scaling কীভাবে উত্তর বদলে দেয় তা দেখতে পান।

```python
def kmeans(points, centroids):
    labels = None
    while True:
        new = [min(range(len(centroids)), key=lambda k: sum((a - b) ** 2 for a, b in zip(p, centroids[k])))
               for p in points]
        if new == labels:
            return labels
        labels = new
        centroids = [[sum(col) / len(col) for col in zip(*[p for p, l in zip(points, labels) if l == k])]
                     for k in range(len(centroids))]


def min_max(points):
    columns = list(zip(*points))
    return [[(v - min(c)) / (max(c) - min(c)) for v, c in zip(p, columns)] for p in points]


# (age, monthly spend in taka)
members = [[19, 1000], [20, 2000], [21, 3000], [59, 1100], [60, 2100], [61, 3100]]

for name, data in (("raw   ", members), ("scaled", min_max(members))):
    labels = kmeans(data, [data[0], data[-1]])
    print(name, labels)
```

এখানে নতুন যা আছে:

* scaling ছাড়া প্রিন্ট হয় `raw    [0, 0, 1, 0, 1, 1]`: cluster গুলো স্রেফ "কম খরচ" আর "বেশি খরচ", কারণ কয়েকশ টাকার
  পার্থক্য বয়সের যেকোনো পার্থক্যকে ছাপিয়ে যায়।
* scaling-এর পর প্রিন্ট হয় `scaled [0, 0, 0, 1, 1, 1]`: এবার cluster গুলো "তরুণ" আর "বয়স্ক"।
* কোনো উত্তরই আপনাআপনি "সঠিক" নয়। scaling দুটো feature-কে সমান ভোট দেয়; সেটি ব্যবসায়িক প্রশ্নের সাথে মেলে কি না তা আপনি
  ঠিক করবেন।
* শুরুর centroid বাইরে থেকে পাঠানো হয়, তাই রানটি পুরোপুরি পুনরাবৃত্তিযোগ্য।

## সাধারণ ভুলগুলো

* **feature scale না করা** - সবচেয়ে বড় সংখ্যাওয়ালা feature-ই সব ঠিক করে ফেলে।
* **একটিমাত্র random শুরুকে বিশ্বাস করা**; কয়েকটি (`n_init`) এবং k-means++ ব্যবহার করুন।
* **সবচেয়ে কম inertia দেখে k বাছা**; k বাড়লে এটি সবসময় কমে।
* সংখ্যায় কোড করা **category-তে k-means** চালানো - category কোডের mean অর্থহীন।
* k-means-এর কাছে **লম্বা, বাঁকা বা একটির ভেতরে আরেকটি আকৃতি** আশা করা; এটি মোটামুটি গোল এলাকা আঁকে।
* **cluster নম্বরকে অর্থপূর্ণ ক্রম ভাবা** - cluster 3 cluster 1-এর চেয়ে "বেশি" কিছু নয়, আর রানভেদে label অদলবদল হতে পারে।

## নিজে চেষ্টা করুন

1. 1-D পয়েন্ট `[1, 2, 8, 9]` ও centroid `0` এবং `10` দিয়ে প্রতিটি পয়েন্ট assign করুন। *Expected:* `[0, 0, 1, 1]`।
2. সেই assignment থেকে দুটি centroid-ই update করুন। *Expected:* `1.5` এবং `8.5`।
3. update-এর আগে ও পরে inertia হিসাব করুন। *Expected:* আগে `10`, পরে `1.0`।

কোনো রাউন্ডে inertia বাড়ার কথা নয়; বাড়লে কোনো বাগ খুঁজুন।

## ছোট অ্যাসাইনমেন্ট

`csv` module দিয়ে `datasets/ml/customers.csv` থেকে `age`, `annual_income_k` ও `spending_score` লোড করুন, প্রতিটি কলাম
min-max scale করুন, এবং শূন্য থেকে লেখা `kmeans`-টি k = 2..7-এর জন্য পাঁচটি করে seed দিয়ে চালান। elbow টেবিল প্রিন্ট করুন,
k বেছে নিন, এবং প্রতি cluster-এর গড় (unscaled) age, income ও spending score প্রিন্ট করুন। প্রতিটি cluster-কে এমন দুই
শব্দের একটি নাম দিন যা marketing টিম বুঝবে।

## সারসংক্ষেপ

* clustering label ছাড়া রো-গুলোকে সাদৃশ্য অনুযায়ী গ্রুপ করে; k-means হলো শুরু করার standard পছন্দ।
* k-means কিছু না বদলানো পর্যন্ত পালা করে assign-to-nearest ও move-to-mean করে, inertia minimise করতে করতে।
* feature scale করুন, কয়েকটি শুরু ব্যবহার করুন, আর elbow, silhouette ও সাধারণ বোধ দিয়ে k বেছে নিন।
* গড় feature দেখে profile করে cluster-এর নাম দিন - ব্যবসায়িক মূল্যটা সেখানেই।
