---
title: "NumPy: দ্রুত Array, Vectorisation ও Broadcasting"
objectives:
  - সংখ্যার কাজে NumPy array কেন পাইথন লিস্টের চেয়ে দ্রুত তা ব্যাখ্যা করা।
  - array তৈরি করা এবং তার shape, dtype ও dimension সংখ্যা পড়া।
  - vectorised অপারেশন, boolean mask ও axis-ভিত্তিক aggregation ব্যবহার করা।
  - একটি broadcasting অপারেশনের ফলাফলের shape অনুমান করা।
quiz:
  - question: "np.array([[1, 2, 3], [4, 5, 6]]).shape হলো ..."
    options: ["(3, 2)", "(2, 3)", "(6,)", "2"]
    explanation: shape হলো (rows, columns)। 3টি করে মানের 2টি ভেতরের লিস্ট (সারি) আছে।
  - question: "X-এর shape (100, 4)। X.mean(axis=0)-এর shape কী?"
    options: ["(100,)", "(4,)", "(1,)", "(100, 4)"]
    explanation: axis=0 সারিগুলোকে গুটিয়ে ফেলে, প্রতি কলামে একটি করে mean থাকে - 4টি মান।
  - question: কোন shape জোড়াটি একসাথে broadcast করা যায়?
    options: ["(3, 4) ও (3,)", "(3, 4) ও (4,)", "(2, 3) ও (3, 2)", "(5,) ও (4,)"]
    explanation: broadcasting শেষের দিকের dimension থেকে তুলনা করে। 4-এর সাথে 4 মেলে, আর অনুপস্থিত সামনের dimension টেনে 3 করা হয়। (3, 4) ও (3,) ব্যর্থ হয় কারণ 4 ও 3 আলাদা।
  - question: এই সাধারণ পাইথন কোডটি `prices[prices > 100] * 2`-এর জন্য NumPy যা করে তা অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: mask-টি 120 ও 300 রাখে, তারপর রাখা প্রতিটি মান দ্বিগুণ হয়।
  - question: এই সাধারণ পাইথন কোডটি `X.sum(axis=0)` ও `X.sum(axis=1)` অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: axis=0 সারি বরাবর নিচে যোগ করে প্রতি কলামে একটি মোট দেয় (3টি মান)। axis=1 কলাম বরাবর পাশে যোগ করে প্রতি সারিতে একটি মোট দেয় (2টি মান)।
  - question: "a-র shape (3, 1) এবং b-র shape (4,)। a + b-র shape কী?"
    options: ["(3, 4)", "(4, 3)", "(3,)", "এটি error তোলে"]
    explanation: b-কে (1, 4) ধরা হয়। প্রতিটি 1 মাপের dimension টেনে বড় করা হয়, তাই ফলাফল একটি 3 x 4 টেবিল।
exercise:
  prompt: >
    সাধারণ লিস্ট দিয়ে NumPy-র `X.shape`, `X.mean(axis=0)` এবং broadcasting `X - X.mean(axis=0)` অনুকরণ করুন। shape একটি tuple
    হিসেবে, কলামের mean গুলো float হিসেবে, তারপর প্রতিটি centred সারি প্রিন্ট করুন। starter কোডটি প্রতিটি **কলামের** mean-এর বদলে
    প্রতিটি **সারির** mean বিয়োগ করে।
  hint: zip(*X) আপনাকে কলামগুলো দেয়। তারপর প্রতিটি সারির j-তম কলামের মান থেকে means[j] বিয়োগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

পাইথনের প্রতিটি গুরুত্বপূর্ণ ডেটা লাইব্রেরি - pandas, scikit-learn, matplotlib, PyTorch - সংখ্যা রাখে NumPy array-তে বা তার মতো
আচরণ করে এমন কিছুতে। scikit-learn-এর `fit(X, y)` আপনার ডেটা পেলে আগে সেটিকে NumPy array বানায়। NumPy দ্রুত, কারণ লুপগুলো চলে
compiled C কোডে, মেমরির এক গুচ্ছ পাশাপাশি জায়গার উপর, ছড়িয়ে থাকা পাইথন অবজেক্টের উপর নয়। পাইথন লুপে এক কোটি সংখ্যা যোগ করতে
প্রায় এক সেকেন্ড লাগে; NumPy-তে কয়েক মিলিসেকেন্ড। তার চেয়েও বড় কথা, NumPy কোড *ছোট*: এক লাইন একটি nested লুপের জায়গা নেয়।

নিজের কম্পিউটারে ইনস্টল করুন (এই লেসনের NumPy অংশগুলো আপনার মেশিনে চলবে; নিচের রানযোগ্য উদাহরণগুলো সাধারণ পাইথন দিয়ে দেখায়
NumPy ভেতরে কী করে):

```bash
pip install "numpy>=2.0,<3"
```

## সহজ ব্যাখ্যা

NumPy **array** হলো সংখ্যার একটি গ্রিড, যেখানে সবার টাইপ এক (তার **dtype**, যেমন `int64` বা `float64`)।

* `ndim` - dimension সংখ্যা: ভেক্টরের 1, টেবিলের 2।
* `shape` - প্রতিটি dimension বরাবর আকার: টেবিলের জন্য `(rows, columns)`।
* **Vectorised অপারেশন** পুরো array-র উপর একবারে কাজ করে: `prices * 1.15` প্রতিটি উপাদান গুণ করে, কোনো লুপ ছাড়া।
* **Boolean mask** ছাঁকে: `prices > 100` দেয় `True/False`-এর একটি array; `prices[prices > 100]` মিলে যাওয়া মানগুলো রাখে।
* `sum`, `mean`, `std`, `min`, `max`-এর মতো **aggregation** একটি `axis` নেয়। `axis=0` কাজ করে *সারি বরাবর নিচে* এবং প্রতি কলামে
  একটি উত্তর দেয়; `axis=1` কাজ করে *কলাম বরাবর পাশে* এবং প্রতি সারিতে একটি উত্তর দেয়।
* **Broadcasting** ভিন্ন shape-এর array মেলাতে দেয়। NumPy ডান দিক থেকে shape গুলো সারিবদ্ধ করে; দুটি মাপ মানানসই যদি তারা সমান
  হয় বা একটি 1 হয় (অনুপস্থিত dimension-কে 1 ধরা হয়)। 1 মাপের দিকটি কার্যত টেনে বড় করা হয়। তাই একটি `(3, 2)` টেবিল থেকে
  কলাম mean-এর `(2,)` ভেক্টর বিয়োগ করলে প্রতিটি সারি থেকেই ভেক্টরটি বিয়োগ হয়।

## বাস্তব জীবনের উপমা

পাইথন লিস্ট হলো চিঠির থলের মতো: প্রতিটি আইটেম আলাদা খাম, যাতে যেকোনো কিছু থাকতে পারে, আর আপনি একটি একটি করে খোলেন। NumPy
array হলো ছাপানো স্প্রেডশিটের পাতার মতো: সমান মাপের ঘর সারিতে গাদাগাদি, সব সংখ্যা একই ধরনের। একটি ফটোকপিয়ার (vectorised কোড)
পুরো পাতা একবারে প্রসেস করতে পারে, আপনার মতো প্রতিটি খাম হাতে পড়তে হয় না।

## ছবিতে ব্যাখ্যা

```text
 X  shape (3, 2)            X.mean(axis=0)  shape (2,)      X - mean (broadcast)
 +-----+-------+            +-----+-------+                 +------+--------+
 |  1  |  200  |            | 2.0 | 300.0 |  stretched  ->  | -1.0 | -100.0 |
 |  2  |  300  |            +-----+-------+  to 3 rows      |  0.0 |    0.0 |
 |  3  |  400  |              ^ axis=0 collapses rows       |  1.0 |  100.0 |
 +-----+-------+                                            +------+--------+

 shapes aligned from the right:   (3, 2)
                                     (2,)   -> 2 == 2 ok, missing dim -> 3   => (3, 2)
```

## কোড উদাহরণ

NumPy-র পদ্ধতি (নিজের মেশিনে চালান):

```python norun
import numpy as np

X = np.array([[1, 200], [2, 300], [3, 400]], dtype=float)
print(X.shape, X.ndim, X.dtype)          # (3, 2) 2 float64
print(X.mean(axis=0))                     # [  2. 300.]  one mean per column
print(X.sum(axis=1))                      # [201. 302. 403.] one sum per row

centred = X - X.mean(axis=0)              # broadcasting (3,2) - (2,)
scaled = centred / X.std(axis=0)          # standardised features
print(scaled.round(3))

prices = np.array([80, 120, 95, 300])
print(prices[prices > 100])               # boolean mask -> [120 300]
print(np.arange(6).reshape(2, 3))         # [[0 1 2] [3 4 5]]

rng = np.random.default_rng(42)          # modern, seeded random generator
print(rng.normal(0, 1, size=3).round(3))
```

ওই লাইনগুলো যা করে, এখানে চালাতে পারবেন বলে সাধারণ পাইথনে লেখা:

```python
X = [[1, 200], [2, 300], [3, 400]]
shape = (len(X), len(X[0]))
col_means = [sum(col) / len(col) for col in zip(*X)]         # mean(axis=0)
row_sums = [sum(row) for row in X]                            # sum(axis=1)
centred = [[v - m for v, m in zip(row, col_means)] for row in X]
col_std = [(sum(v * v for v in col) / len(col)) ** 0.5 for col in zip(*centred)]
scaled = [[round(v / s, 3) for v, s in zip(row, col_std)] for row in centred]
print(shape, col_means, row_sums)
print(scaled)

prices = [80, 120, 95, 300]
mask = [p > 100 for p in prices]
print(mask, [p for p, keep in zip(prices, mask) if keep])
```

## ধাপে ধাপে বিশ্লেষণ

1. `np.array(..., dtype=float)` nested লিস্টটিকে `(3, 2)` shape-এর 6টি float-এর একটি ব্লকে গুছিয়ে রাখে।
2. `X.mean(axis=0)` সারির axis গুটিয়ে ফেলে: প্রতি কলামে একটি mean। সাধারণ পাইথনে এটি `zip(*X)` আর প্রতিটি কলামের mean।
3. `X - X.mean(axis=0)` হলো broadcasting। `(2,)` ভেক্টরটি 3টি সারির প্রতিটির জন্য পুনঃব্যবহৃত হয়। সাধারণ সংস্করণে লাগে একটি nested
   comprehension - NumPy সেই boilerplate-টাই সরিয়ে দেয়।
4. কলামের standard deviation দিয়ে ভাগ করলে পাওয়া যায় **standardised** feature (mean 0, std 1), scikit-learn-এর
   `StandardScaler` যা করে ঠিক তা-ই।
5. `prices > 100` একটি mask বানায়; সেটি দিয়ে index করলে কেবল `True` অবস্থানগুলো থাকে।
6. `np.random.default_rng(42)` হলো NumPy 2-তে প্রস্তাবিত random API; পুরনো `np.random.seed` এখনও কাজ করে, তবে নতুন কোডে
   `Generator` ব্যবহার করা উচিত।

## আরেকটি উদাহরণ

প্রথম উদাহরণ একটি ছোট টেবিলের কলামগুলো centre করেছিল। এখানে পরীক্ষার নম্বর নিয়ে অন্য দিকটাও কাজে লাগাব: **প্রতি শিক্ষার্থীর
weighted total** (`axis=1` ধাঁচের অপারেশন), ফেল খোঁজার একটি **mask**, আর কলাম ধরে **min-max scaling**, যাকে এমন কলামও সামলাতে
হবে যেখানে সব মান এক। comment গুলো দেখায় প্রতিটি ধাপ কোন NumPy লাইন অনুকরণ করছে।

```python
names = ["Rina", "Tanvir", "Mitu"]
marks = [[80, 70, 10],        # columns: exam, assignment, attendance
         [35, 60, 10],
         [90, 95, 10]]
weights = [0.6, 0.3, 0.1]

# marks @ weights
totals = [round(sum(m * w for m, w in zip(row, weights)), 1) for row in marks]
print("totals:", totals)

# (marks[:, :2] < 40).any(axis=1)
failed = [any(m < 40 for m in row[:2]) for row in marks]
print("failed:", [n for n, f in zip(names, failed) if f])

# (marks - lo) / (hi - lo), one lo and hi per column
columns = list(zip(*marks))
lows = [min(c) for c in columns]
highs = [max(c) for c in columns]
scaled = [[round((v - lo) / (hi - lo), 2) if hi > lo else 0.0
           for v, lo, hi in zip(row, lows, highs)] for row in marks]
for name, row in zip(names, scaled):
    print(name, row)
```

এখানে নতুন যা আছে:

* একটি সারির সাথে weight গুণ করে যোগ করা হলো প্রতি শিক্ষার্থীর একটি dot product। আউটপুট `totals: [70.0, 40.0, 83.5]`।
* সারির একাংশের উপর `any(...)` হলো `.any(axis=1)`-এর কাজ। কেবল exam ও assignment কলাম দেখা হয়, আর প্রিন্ট হওয়া লাইনটি
  `failed: ['Tanvir']`।
* **Min-max scaling** প্রতিটি কলামকে 0..1-এর মধ্যে চেপে আনে: `Rina [0.82, 0.29, 0.0]`, `Tanvir [0.0, 0.0, 0.0]`,
  `Mitu [1.0, 1.0, 0.0]`।
* attendance কলামটি কখনো বদলায় না, তাই `hi - lo` হলো 0। NumPy কেবল একটি warning দিয়ে `nan` বানাত, তাই এই ক্ষেত্রটি নিজেই
  পরীক্ষা করুন।

## সাধারণ ভুলগুলো

* **array-র উপাদান ধরে ধরে লুপ চালানো।** কাজ করে, কিন্তু NumPy-র গতি নষ্ট হয়। আগে vectorised অপারেশন বা `axis=` আর্গুমেন্ট খুঁজুন।
* **axis 0 ও axis 1 গুলিয়ে ফেলা।** মনে রাখুন: `axis=0` *প্রতি কলামে* একটি ফলাফল দেয়।
* **অপ্রত্যাশিত broadcasting।** `(3,)` যোগ `(3, 1)` নীরবে একটি `(3, 3)` টেবিল হয়ে যায়। ফলাফল বেশি বড় লাগলে shape প্রিন্ট করুন।
* **Integer array-র দশমিক কেটে ফেলা।** `int64` array-তে `0.7` বসালে জমা হয় `0`। ভগ্নাংশ রাখবেন এমন হলে float array বানান।
* **View বনাম copy।** `X[:, 0]`-এর মতো slice হলো view; এটি বদলালে `X` বদলায়। স্বাধীন কপি দরকার হলে `.copy()` ব্যবহার করুন।
* **array-তে `and`/`or`।** বন্ধনীসহ `&` ও `|` ব্যবহার করুন: `(a > 1) & (a < 5)`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি সাধারণ লিস্ট দিয়ে Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **হাতে vectorise।** `[100, 250, 40]`-এর প্রতিটি দাম 10% বাড়িয়ে পূর্ণসংখ্যায় রাউন্ড করুন। *প্রত্যাশিত:* `[110, 275, 44]`।
2. **Mask।** `[5, 18, 7, 22, 30]` থেকে সেই মানগুলো রাখুন যা 6-এর বেশি এবং 25-এর কম। *প্রত্যাশিত:* `[18, 7, 22]`।
3. **দুটি axis।** `[[2, 4], [6, 8], [10, 12]]`-এর আগে কলাম mean, তারপর সারি mean প্রিন্ট করুন।
   *প্রত্যাশিত:* `[6.0, 8.0]` এবং `[3.0, 7.0, 11.0]`।

আপনার কম্পিউটারে NumPy ইনস্টল থাকলে প্রতিটি অনুশীলন এক লাইনে আবার করুন এবং দুই ফলাফল মেলান।

## ছোট অ্যাসাইনমেন্ট

নিজের কম্পিউটারে NumPy ইনস্টল করুন এবং `np.genfromtxt(..., delimiter=",", skip_header=1, usecols=(1, 2, 3, 4))` দিয়ে
`datasets/ml/customers.csv`-এর সংখ্যার কলামগুলো লোড করুন। shape, প্রতিটি কলামের mean ও std, কতজন কাস্টমারের spending score
70-এর বেশি, এবং standardised array-র কলাম mean গুলো (সবগুলো প্রায় 0 হওয়ার কথা) প্রিন্ট করুন। তারপর সাধারণ পাইথনে একই কলাম mean-এর
হিসাব লিখে `time.perf_counter()` দিয়ে দুটোরই সময় মাপুন।

## সারসংক্ষেপ

* NumPy array হলো `shape`-যুক্ত, একই টাইপের সংখ্যার গ্রিড; এটি পাইথন ML-এর সাধারণ মুদ্রা।
* vectorised অপারেশন, mask ও `axis=` aggregation স্পষ্ট লুপের জায়গা নেয়।
* `axis=0` -> প্রতি কলামে একটি ফলাফল; `axis=1` -> প্রতি সারিতে একটি।
* broadcasting ডান দিক থেকে shape সারিবদ্ধ করে; মাপগুলো সমান হতে হবে বা 1।
