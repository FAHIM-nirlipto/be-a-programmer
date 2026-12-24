---
title: "Dimensionality Reduction: ধারণা থেকে কাজের ছবি পর্যন্ত PCA"
objectives:
  - পরস্পর-সম্পর্কিত column-এর বদলে কেন কম সংখ্যক নতুন column রাখা যায় এবং তাতে কী হারায় তা ব্যাখ্যা করা।
  - সাধারণ পাইথনে principal component হিসাব করা - centre, covariance, প্রধান দিক, projection।
  - Explained variance ও component-এর weight পড়া এবং কয়টি component রাখবেন তা ঠিক করা।
  - কখন আগে scale করতে হবে তা বোঝা এবং দুই মাত্রার ছবি থেকে সৎ সিদ্ধান্ত টানা।
quiz:
  - question: প্রথম principal component কী?
    options:
      - "Centre করা ডেটার ভেতর দিয়ে যাওয়া সেই দিক, যেদিকে row-গুলো সবচেয়ে বেশি ছড়ানো"
      - "সবচেয়ে বড় মানের মূল column-টি"
      - "যে column target সবচেয়ে ভালো predict করে"
      - "সব column-এর গড়"
    explanation: PCA এমন একটি দিক খোঁজে, অর্থাৎ সব column-এর এমন একটি ওজন-করা মিশ্রণ, যার variance সবচেয়ে বেশি। এটি কখনো target-এর দিকে তাকায় না।
  - question: তিনটি component বরাবর variance দেওয়া আছে। এটি কী প্রিন্ট করে?
    explanation: মোট 10 একক variance-এর 9 একক আছে প্রথম দুটি component-এ, তাই তারা 90% ধরে রাখে।
  - question: একটি টেবিলে আছে টাকায় বেতন (হাজারের ঘরে) আর বছরে বয়স। Scale না করেই PCA চালালেন। PC1 মূলত কী দেখাবে?
    options:
      - "বয়স, কারণ মানুষের বয়স আলাদা আলাদা"
      - "দুটোর সমান মিশ্রণ, কারণ PCA নিজেই column scale করে নেয়"
      - "বেতন, কারণ এর সংখ্যাগুলোর তফাত হাজারে আর variance এককের উপর নির্ভর করে"
      - "কিছুই না, কারণ আলাদা একক থাকলে PCA কাজ করে না"
    explanation: PCA variance সর্বোচ্চ করে, আর variance এককের উপর নির্ভর করে। একক আলাদা হলে আগে column-গুলো standardise করুন।
  - question: Centre করা একটি row-কে একটি component-এর উপর project করা হচ্ছে। এটি কী প্রিন্ট করে?
    explanation: Score হলো একটি dot product, 3 * 0.6 + (-4) * (-0.8) = 1.8 + 3.2 = 5.0।
  - question: "দুটি কম্পিউটারে PCA চালালেন। একটিতে PC1-এর weight `[0.7, 0.7]`, অন্যটিতে `[-0.7, -0.7]`। কী ঘটেছে?"
    options:
      - "একটি কম্পিউটারে বাগ আছে"
      - "ডেটা shuffle হয়েছে, তাতে component বদলে যায়"
      - "কোনো ভুল নেই: একটি দিক আর তার উল্টো দিক একই রেখা বোঝায়, তাই চিহ্নটি ইচ্ছামতো"
      - "দ্বিতীয় কম্পিউটার PC2 পেয়েছে"
    explanation: PCA একটি রেখা খুঁজে বের করে। তার কোন প্রান্তকে ধনাত্মক বলা হবে সেটি স্বাধীন পছন্দ, তাই শুধু চিহ্নের উপর ভরসা করে কোনো নিয়ম বানাবেন না।
  - question: দুই component-এর একটি ছবি 28% variance ধরে রাখে, আর তাতে দুটি দল একে অপরের উপর পড়ে আছে। কী সিদ্ধান্ত নেওয়া যায়?
    options:
      - "দল দুটি হুবহু এক"
      - "ট্রেইনিংয়ের আগে দল দুটি এক করে ফেলা উচিত"
      - "PCA ব্যর্থ হয়েছে, অন্য random seed দিয়ে আবার চালাতে হবে"
      - "এই ছবিতে তারা মিশে আছে, কিন্তু যে 72% দেখা যাচ্ছে না সেখানে আলাদা হতে পারে"
    explanation: সমতল ছবি বাদ পড়া component-এ থাকা পার্থক্য লুকিয়ে ফেলতে পারে। ছবির পাশে সবসময় কত অংশ রাখা হয়েছে তা লিখুন।
  - question: Classifier-এর আগের ধাপ হিসেবে PCA থাকলে সেটি কোন ডেটায় fit করা উচিত?
    options:
      - "সব row-তে, কারণ PCA label ব্যবহার করে না"
      - "শুধু training row-তে; test row-গুলো একই mean ও component দিয়ে transform হবে"
      - "শুধু test row-তে"
      - "Training ও test row-তে আলাদা আলাদা, যাতে দুটোই centre হয়"
    explanation: Mean, scale আর দিক - সবই ডেটা থেকে শেখা। Test row থেকে এগুলো শিখলে তা leakage, label না থাকলেও।
exercise:
  prompt: >
    প্রোগ্রামটি তিনটি বিন্দুকে একটি component-এর উপর project করে, কিন্তু আগে ডেটা **centre** করতে ভুলে যায়, তাই score-গুলো
    ডেটার মাঝখান থেকে মাপা হচ্ছে না। Dot product-এর আগে প্রতিটি column-এর mean বিয়োগ করুন। সঠিক score হলো `-5.0`, `0.0`
    ও `5.0`।
  hint: "zip(point, means)-এর উপর একটি list comprehension দিয়ে centre করা row-টি বানান।"
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তবের টেবিল অনেক চওড়া। একটি জরিপে 60টি প্রশ্ন, ছোট একটি ছবিতেও হাজার হাজার pixel, কারখানার একটি মেশিনে 40টি sensor। 60টি
column একসাথে এঁকে দেখা যায় না, মডেল ধীর হয়ে যায়, আর অনেক column ঘুরেফিরে প্রায় একই কথা বলে। **Dimensionality reduction**
অনেক column-এর জায়গায় অল্প কয়েকটি নতুন column বসায়, যেগুলো বেশিরভাগ তথ্য ধরে রাখে। সবচেয়ে পরিচিত পদ্ধতি হলো
**principal component analysis (PCA)**। এটি আপনাকে দেখার মতো একটি ছবি দেয়, মডেলের জন্য ছোট ইনপুট দেয়, আর যেসব row স্বাভাবিক
pattern ভাঙে সেগুলো ধরার উপায় দেয়। তবে এটি ভুল পড়াও খুব সহজ, তাই এই লেসনের অর্ধেকটাই সৎভাবে পড়তে শেখা নিয়ে।

## সহজ ব্যাখ্যা

একজন ছাত্রের গণিতের নম্বর জানলে পদার্থবিজ্ঞানের নম্বরও মোটামুটি আন্দাজ করা যায়। column দুটি **correlated**, তাই দুটি সংখ্যা মিলে
একটি সংখ্যার চেয়ে খুব বেশি তথ্য দেয় না। PCA ঠিক এই ব্যাপারটাই কাজে লাগায়। এটি নতুন অক্ষ খোঁজে, যেগুলোর নাম
**principal component**:

* **PC1** হলো সেই দিক, যেদিকে row-গুলো সবচেয়ে বেশি ছড়ানো।
* **PC2** হলো PC1-এর সাথে সমকোণে থাকা সেই দিক, যেদিকে বাকি ছড়ানোর সবচেয়ে বেশি অংশ আছে। এভাবে চলতে থাকে।

প্রতিটি component আসলে **weight**-এর একটি তালিকা, প্রতিটি মূল column-এর জন্য একটি। তার উপর একটি row-এর নতুন মানকে বলে **score**:
centre করা row আর weight-গুলোর dot product। পুরো রেসিপিতে চারটি ধাপ:

1. প্রতিটি column **centre** করুন: তার mean বিয়োগ করুন। একক আলাদা হলে standard deviation দিয়েও ভাগ করুন।
2. **Covariance matrix** বানান। এর কর্ণে থাকে প্রতিটি column-এর variance; বাকি ঘরগুলো বলে দুটি column একসাথে কীভাবে নড়ে
   (ধনাত্মক: দুটোই বাড়ে, ঋণাত্মক: একটি বাড়লে অন্যটি কমে)।
3. Matrix-টির প্রধান দিকগুলো বের করুন। গণিতের ভাষায় এগুলো তার **eigenvector**, আর প্রতিটির দিক বরাবর variance হলো তার
   **eigenvalue**।
4. **Project** করুন: প্রথম কয়েকটি দিক রেখে score হিসাব করুন।

একটি component-এর **explained variance ratio** হলো তার variance ভাগ মোট variance। দুটি component 95% রাখলে সামান্যই হারায়। 30%
রাখলে আপনার ছবি ডেটার বেশিরভাগটাই লুকিয়ে ফেলছে।

## বাস্তব জীবনের উপমা

রোদে একটি সাইকেল ধরে তার ছায়ার দিকে তাকান। পাশ থেকে ধরলে ছায়ায় দুটি চাকা, একটি ফ্রেম আর একটি হ্যান্ডেল দেখা যায়: দেখামাত্র চেনা
যায়। সামনে থেকে ধরলে একই সাইকেলের ছায়া একটি সরু দাগ। দুটো ছায়াই সমতল, কিন্তু একটি অনেক বেশি তথ্য রাখে। PCA জিনিসটাকে ঘুরিয়ে
ঘুরিয়ে এমন জায়গায় আনে, যেখানে ছায়াটা সবচেয়ে চওড়া। আর সব ছায়ার মতোই, যে দুটি জিনিস কাছাকাছি দেখাচ্ছে, তারা হয়তো আপনার না-দেখা
দিকটায় একে অপরের থেকে অনেক দূরে।

## ছবিতে ব্যাখ্যা

নিচের উদাহরণে প্রতি ছাত্রের চারটি নম্বর আছে। PCA সেগুলোকে দুটি score বানিয়ে ফেলে, যা কাগজে আঁকা যায়:

```text
  PC2: + ভাষায় ভালো, - বেশিরভাগ বিষয়ে দুর্বল
   20 |                                Esha
      |  Champa Dipu
   10 |
    0 |.............................................. Asha
      |                                              Babul
  -20 |
  -40 |          Farid
      +--------------------------------------------------- PC1
       -30       -20       0           10            35
       ভাষায় বেশি ভালো                    বিজ্ঞানে বেশি ভালো
```

তিন ধরনের ছাত্র দেখা যাচ্ছে: বিজ্ঞানে ভালো, ভাষায় ভালো, আর একজন যার সব বিষয়েই সাহায্য দরকার।

## কোড উদাহরণ

সাধারণ পাইথনে PCA। প্রধান দিকটি বের করা হয় **power iteration** দিয়ে: যেকোনো একটি vector-কে বারবার matrix দিয়ে গুণ করুন, সেটি
ধীরে ধীরে প্রধান দিকের দিকে ঘুরে যাবে।

```python
subjects = ["maths", "physics", "bangla", "english"]
marks = {
    "Asha":  [92, 88, 61, 58],
    "Babul": [85, 90, 55, 60],
    "Champa": [50, 48, 90, 85],
    "Dipu":  [45, 52, 84, 88],
    "Esha":  [80, 78, 82, 79],
    "Farid": [44, 40, 42, 46],
}

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def matvec(M, v):
    return [dot(row, v) for row in M]

def first_component(C, rounds=200):
    """Power iteration: multiply by C again and again; the vector turns to the main direction."""
    v = [1.0] + [0.0] * (len(C) - 1)
    for _ in range(rounds):
        w = matvec(C, v)
        size = dot(w, w) ** 0.5
        v = [x / size for x in w]
    return v, dot(v, matvec(C, v))            # direction, variance along it

rows = list(marks.values())
n, d = len(rows), len(subjects)
means = [sum(col) / n for col in zip(*rows)]
X = [[x - m for x, m in zip(row, means)] for row in rows]                    # 1. centre
C = [[sum(r[i] * r[j] for r in X) / (n - 1) for j in range(d)] for i in range(d)]  # 2. covariance
total = sum(C[i][i] for i in range(d))

components = []
for k in (1, 2):                                                             # 3. two directions
    v, variance = first_component(C)
    components.append(v)
    weights = ", ".join(f"{s} {w:+.2f}" for s, w in zip(subjects, v))
    print(f"PC{k} keeps {variance / total:.1%}: {weights}")
    C = [[C[i][j] - variance * v[i] * v[j] for j in range(d)] for i in range(d)]  # remove it

for name, row in zip(marks, X):                                              # 4. project
    print(f"{name:<7}", " ".join(f"{dot(row, v):7.1f}" for v in components))
```

আসল কাজে scikit-learn এটি আপনার হয়ে করে দেয় (নিজের কম্পিউটারে চালান, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
import pandas as pd

X, y = load_digits(return_X_y=True)                 # 1797 images, 8 x 8 = 64 pixel columns
pca = PCA(n_components=2).fit(X)
print("picture:", pca.transform(X).shape, "keeps", pca.explained_variance_ratio_.round(3))

pca95 = PCA(n_components=0.95).fit(X)               # a fraction = "keep at least this much variance"
print("columns for 95%:", pca95.n_components_)

df = pd.read_csv("datasets/ml/customers.csv")[["age", "annual_income_k", "spending_score", "visits_per_month"]]
for name, data in (("raw", df), ("scaled", StandardScaler().fit_transform(df))):
    p = PCA(n_components=2).fit(data)
    print(name, p.explained_variance_ratio_.round(2), p.components_[0].round(2))
```

## ধাপে ধাপে বিশ্লেষণ

1. সব নম্বরই 100-র মধ্যে, তাই শুধু centre করাই যথেষ্ট। এরপর `+26` মানে "এই বিষয়ের গড়ের চেয়ে 26 নম্বর বেশি"।
2. `C`-এর আকার 4 x 4। গণিত-পদার্থবিজ্ঞানের ঘরটি বড় ও ধনাত্মক, কারণ একই ছাত্ররা দুটোতেই ভালো করে।
3. PC1 প্রিন্ট করে `keeps 62.0%`, weight `+0.67, +0.65, -0.25, -0.25`। চিহ্নগুলো একসাথে পড়ুন: বিজ্ঞান score বাড়ায়, ভাষা কমায়।
   এই অক্ষের একটি নাম হতে পারে "বিজ্ঞান বনাম ভাষা"।
4. `remove it` লেখা লাইনটি matrix থেকে PC1-এর অংশ বিয়োগ করে (একে বলে *deflation*)। যা বাকি থাকে তার উপর power iteration চালালে
   পাওয়া যায় PC2: `36.9%`, চারটি weight-ই ধনাত্মক, ভাষারগুলো সবচেয়ে বড়।
5. দুটি component মিলে 98.9% রাখে। চারটি column দুটি হয়ে গেল, অথচ প্রায় কিছুই হারাল না।
6. Asha (36.6, -0.7) আর Babul (34.2, -4.7) পাশাপাশি বসে; Farid একা, (-19.1, -45.4)-তে।
7. আমরা যখন scikit-learn সংস্করণটি চালিয়েছি, সেটি প্রিন্ট করেছে `(1797, 2)` ও `[0.149 0.136]`: হাতে লেখা অঙ্কের দুই মাত্রার ছবি মাত্র
   প্রায় 28% ধরে রাখে। 95%-এর জন্য 64টির মধ্যে 29টি column লাগে।
8. Customer টেবিলে raw ডেটায় PC1-এর weight `[0.15, 0.9, -0.4, -0.05]`: এটি মূলত আয়, কারণ সেই column-এর সংখ্যাগুলোই সবচেয়ে
   ছড়ানো। Scale করার পর weight হয় `[-0.56, -0.18, 0.57, 0.57]`, আয় প্রায় হারিয়ে যায়। একই customer, অন্য গল্প: scaling একটি
   সিদ্ধান্ত, তুচ্ছ খুঁটিনাটি নয়।

## আরেকটি উদাহরণ

PCA একটি row-কে তার score থেকে **আবার গড়েও** তুলতে পারে। যে row স্বাভাবিক pattern মেনে চলে, সেটি ভালোভাবে ফিরে আসে; যেটি ভাঙে, সেটি
আসে না। যে মেশিনের তাপমাত্রা, কম্পন আর শব্দ সাধারণত একসাথে বাড়ে, তার জন্য এভাবে সহজ একটি অ্যালার্ম বানানো যায়।

```python
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

# machine sensors, already standardised: temperature, vibration, noise
normal = [[-1.2, -1.1, -1.3], [-0.6, -0.7, -0.5], [0.1, 0.0, 0.2], [0.7, 0.8, 0.6], [1.0, 1.0, 1.0]]
direction = [0.577, 0.577, 0.577]                 # PC1 of normal days: all three rise together

def rebuild_error(row):
    score = dot(row, direction)                    # 3 numbers -> 1 number
    rebuilt = [score * w for w in direction]       # 1 number  -> 3 numbers
    return sum((a - b) ** 2 for a, b in zip(row, rebuilt)) ** 0.5, score

limit = 3 * max(rebuild_error(row)[0] for row in normal)
print(f"limit {limit:.2f}")

today = {"quiet": [-1.0, -0.9, -1.1], "very busy": [2.4, 2.5, 2.3], "strange": [1.0, -1.0, 0.9]}
for name, row in today.items():
    error, score = rebuild_error(row)
    print(f"{name:<9} score {score:+.2f}  error {error:.2f}  {'CHECK' if error > limit else 'ok'}")
```

এখানে নতুন যা আছে:

* Score-কে weight দিয়ে গুণ করলে আমরা **ফিরে** যাই তিনটি সংখ্যায়। মূল row থেকে এর দূরত্বের নাম **reconstruction error**: বাদ দেওয়া
  component-গুলোতে যা ছিল।
* খুব ব্যস্ত দিনটির মানগুলো চরম, score `+4.15`, কিন্তু error মাত্র `0.14`: সবকিছু একসাথে বেড়েছে, আর সেটাই স্বাভাবিক।
* অদ্ভুত দিনটির মানগুলো আলাদা আলাদা দেখলে সাধারণ। কিন্তু error `1.59`, যা `0.42` সীমার অনেক উপরে, তাই প্রিন্ট হয় `CHECK`: মেশিন গরম,
  শব্দও করছে, অথচ কাঁপছে না।
* `limit`-এর 3 গুণ আমাদের নিজেদের পছন্দ। আসল মেশিনে অনেকগুলো স্বাভাবিক দিনের ডেটা থেকে এটি ঠিক করবেন।

## সাধারণ ভুলগুলো

* **আলাদা এককের column scale না করা।** যে column-এর সংখ্যা সবচেয়ে বড়, সেটিই PC1 হয়ে যায়। সব column একই এককে না থাকলে
  standardise করুন।
* **কত অংশ রাখা হয়েছে তা না লিখে ছবি দেখানো।** Plot-এর উপরেই লিখুন "এই দুই অক্ষ 28% রাখে"। কম অংশের ছবিতে মিশে থাকা কিছুই প্রমাণ
  করে না।
* **PCA column বাছাই করে ভাবা।** প্রতিটি component সব column-এর মিশ্রণ, তাই আপনাকে তখনও সব column-এর ডেটাই সংগ্রহ করতে হবে।
* **বেশি variance মানেই কাজের ধরে নেওয়া।** PCA target দেখে না। কম variance-এর একটি শান্ত column-ই হয়তো target-টি predict করে।
* **সব ডেটায় fit করা।** Mean, scale আর দিক শুধু training row থেকে শিখুন।
* **চিহ্ন বা ছোট কোনো weight নিয়ে বেশি ভাবা।** একেক রানে চিহ্ন উল্টে যেতে পারে; অক্ষের নাম দিন তার অল্প কয়েকটি বড় weight দেখে।
* **বাঁকা আকৃতি আশা করা।** PCA সোজা দিক খোঁজে। t-SNE ও UMAP-এর মতো tool বাঁকা গঠনও আঁকে, কিন্তু সেখানে দলগুলোর মধ্যকার দূরত্ব
  নির্ভরযোগ্য মাপ নয়।

## নিজে চেষ্টা করুন

1. **মাঝামাঝি ছাত্র।** প্রথম উদাহরণের `means` এক দশমিক ঘর পর্যন্ত প্রিন্ট করুন।
   *প্রত্যাশিত:* `[66.0, 66.0, 69.0, 69.3]`।
2. **একা একটি sensor।** দ্বিতীয় উদাহরণের `today`-তে `"hot only": [2.0, 0.0, 0.0]` যোগ করুন।
   *প্রত্যাশিত:* score `+1.15`, error `1.63`, `CHECK`।
3. **অক্ষ উল্টে দিন।** Project করার আগে প্রথম component-এর প্রতিটি weight -1 দিয়ে গুণ করে score-গুলো মিলিয়ে দেখুন।
   *প্রত্যাশিত:* Asha হয় `-36.6` আর Farid `19.1`; ছাত্রদের মধ্যকার দূরত্ব বদলায় না।

নিজের টেবিলে PCA চালানোর আগে লিখে রাখুন, কোন column-গুলো একসাথে নড়বে বলে আপনি মনে করেন।

## ছোট অ্যাসাইনমেন্ট

`datasets/ml/student_performance.csv`-এর সংখ্যার column-গুলো নিন, তবে `final_score` ও `passed` বাদ দিন। `csv` module দিয়ে লোড করুন,
প্রতিটি column standardise করুন, তারপর সাধারণ পাইথনের PCA চালান। প্রথম দুটি component-এর অংশ ও weight প্রিন্ট করুন। প্রতিটি অক্ষকে একটি
ছোট নাম দিন, অথবা সৎভাবে বলুন যে এর স্পষ্ট কোনো অর্থ নেই। এরপর একজন প্রধান শিক্ষকের জন্য দুটি বাক্য লিখুন: ছবিটি কী দেখায় আর কতটা
লুকায়।

## সারসংক্ষেপ

* PCA পরস্পর-সম্পর্কিত column-এর বদলে অল্প কয়েকটি নতুন অক্ষ দেয়, কোনটি কতটা ছড়ানো ধরে রাখে সেই ক্রমে।
* ধাপগুলো হলো centre (আর সাধারণত scale), covariance, প্রধান দিক, projection।
* Explained variance বলে কতটা রাখলেন; weight বলে একটি অক্ষের অর্থ কী।
* Score থেকে row আবার গড়ে তুললে স্বাভাবিক pattern ভাঙা row ধরা পড়ে।
* এরপর: এমন ডেটা যেখানে row-এর ক্রমটাই সব - **time series forecasting**।
