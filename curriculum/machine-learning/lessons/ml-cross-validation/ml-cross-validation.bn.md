---
title: "Cross-Validation: একটি মডেলকে একাধিকবার পরীক্ষা করা"
objectives:
  - একটি মাত্র train/test split কেন অস্থির অনুমান দেয় এবং k-fold cross-validation কীভাবে সাহায্য করে তা ব্যাখ্যা করা।
  - হাতে k-fold train/test index তৈরি করা।
  - KFold, StratifiedKFold, GroupKFold ও TimeSeriesSplit-এর মধ্যে সঠিকটি বেছে নেওয়া।
  - tuning-এর জন্য আলাদা validation কৌশল ব্যবহার করা, যাতে চূড়ান্ত test score সৎ থাকে।
quiz:
  - question: 5-fold cross-validation-এ প্রতিটি row কত বার testing-এ ব্যবহৃত হয়?
    options: ["0", "ঠিক একবার", "5 বার", "random seed-এর উপর নির্ভর করে"]
    explanation: ডেটা 5টি fold-এ ভাগ হয়; প্রতিটি fold ঠিক একবার test set হয়, আর বাকি 4টি fold দিয়ে মডেল train হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: গড় হলো 4.0 / 5 = 0.8। সেরা আর সবচেয়ে খারাপ fold-এর মধ্যে 0.10 ফারাক দেখায় একটি মাত্র split আপনাকে কতটা ভুল পথে নিতে পারত।
  - question: আপনি গত মাসগুলো দেখে আগামী মাসের বিক্রি অনুমান করবেন। কোন splitter মানানসই?
    options: ["KFold with shuffle=True", "StratifiedKFold", "TimeSeriesSplit", "LeaveOneOut"]
    explanation: সময়ক্রমে সাজানো ডেটায় মডেলকে শুধু অতীত দিয়ে train করে ভবিষ্যতে test করতে হয়; shuffle করলে সে আগাম উঁকি দিতে পারত।
  - question: একটি ডেটাসেটে প্রতিটি রোগীর কয়েকটি করে row আছে। groups=patient_id দিয়ে GroupKFold কেন ব্যবহার করবেন?
    options:
      - "এটি দ্রুততর"
      - "যাতে একই রোগী কখনো train ও test দুই জায়গায় না থাকে, যা থাকলে score ফুলে যেত"
      - "ক্লাসগুলো সমান করতে"
      - "scikit-learn-এ এটি বাধ্যতামূলক"
    explanation: এক রোগীর row-গুলো খুব একই রকম। কিছু train-এ আর কিছু test-এ থাকলে মডেল generalise না করে আংশিকভাবে রোগীকেই চিনে ফেলে।
  - question: এটি কী প্রিন্ট করে?
    explanation: 14 // 4 হলো 3 আর ভাগশেষ 2, তাই প্রথম দুটি fold একটি করে বাড়তি row পায়। প্রতিটি row ঠিক একটি test fold-এর অংশ।
  - question: 5-fold CV-তে মডেল A পেল 0.81 +/- 0.06 আর মডেল B পেল 0.82 +/- 0.07। যুক্তিসঙ্গত সিদ্ধান্ত কী?
    options:
      - "B স্পষ্টতই ভালো"
      - "ফারাকটি fold থেকে fold-এর ওঠানামার চেয়ে অনেক ছোট, তাই এই ফলাফল দুটোকে আলাদা করে না; সহজ বা সস্তাটি নিন, অথবা আরও প্রমাণ জোগাড় করুন"
      - "A স্পষ্টতই ভালো, কারণ এর ওঠানামা কম"
      - "Cross-validation ব্যর্থ হয়েছে"
    explanation: প্রায় 0.06 ওঠানামার মধ্যে 0.01 ফারাক সহজেই কাকতালীয় হতে পারে। ছোট পার্থক্যকে বেশি গুরুত্ব না দেওয়ার জন্যই standard deviation রিপোর্ট করা হয়।
exercise:
  prompt: >
    **shuffle ছাড়া** 3-fold cross-validation চালান এমন একটি baseline মডেলের জন্য, যে **training fold-এর গড়** অনুমান করে।
    fold-গুলো পরপর 3টি row-এর ব্লক। প্রতিটি fold-এর জন্য `fold K MAE X` (3 ঘরে round করে) প্রিন্ট করুন, তারপর
    `mean MAE M`। starter কোডটি চুরি করছে - সে test fold-সহ *সব* row-এর গড় ব্যবহার করে। (ফলাফলটি খেয়াল করুন: target সাজানো,
    তাই shuffle না করলে fold-গুলোর score খুব অসমান হয় - এজন্যই KFold সাধারণত shuffle করা হয়।)
  hint: test ব্লক বাদে বাকি সবই training row - y[:start] + y[end:]। শুধু ওগুলোর গড় বের করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একটি মাত্র train/test split হলো একবার ছক্কা ছোড়ার মতো। কয়েকশো row থাকলে ভাগ্যবান split একটি মডেলকে আসলের চেয়ে 5 পয়েন্ট
ভালো দেখাতে পারে, আবার দুর্ভাগা split আপনাকে ভালো একটি আইডিয়া ফেলে দিতে বাধ্য করতে পারে। **Cross-validation** (CV)
মডেলকে কয়েকটি আলাদা split-এ মূল্যায়ন করে ফলাফলের গড় নেয়, ফলে আরও নির্ভরযোগ্য অনুমান পাওয়া যায় এবং সেটি কতটা ওঠানামা
করে তাও বোঝা যায়। মডেল তুলনা ও hyperparameter tuning-এর এটাই প্রচলিত উপায়, আর `cross_val_score` / `GridSearchCV`
scikit-learn-এর সবচেয়ে বেশি ব্যবহৃত ফাংশনগুলোর মধ্যে পড়ে।

## সহজ ব্যাখ্যা

**k-fold cross-validation:**

1. (training) ডেটাকে মোটামুটি সমান `k`টি **fold**-এ ভাগ করুন - সাধারণত 5 বা 10।
2. প্রতিটি fold-এর জন্য: বাকি `k - 1`টি fold দিয়ে train করুন, এই fold-এ test করুন, score টুকে রাখুন।
3. `k`টি score-এর **গড়** ও **standard deviation** রিপোর্ট করুন।

প্রতিটি row ঠিক একবার test হয়, আর প্রতিটি row `k - 1` বার training-এ কাজে লাগে। খরচ হলো একটির বদলে `k`টি মডেল train করা।

`n` যখন সমানভাবে ভাগ হয় না, scikit-learn-এর `KFold` প্রথম `n % k`টি fold-কে এক row বড় করে। `shuffle=True` না দিলে
fold-গুলো হয় পরপর ব্লক, যা বিপজ্জনক যদি ফাইলটি সাজানো থাকে (তারিখ, দাম বা ক্লাস অনুযায়ী) - স্বাধীন row সবসময়
`random_state` সহ shuffle করুন।

মডেলটি বাস্তবে যেভাবে ব্যবহার হবে, splitter সেভাবেই বাছুন:

| পরিস্থিতি | Splitter |
|---|---|
| স্বাধীন row, regression | `KFold(shuffle=True)` |
| Classification, বিশেষ করে imbalanced | `StratifiedKFold` - প্রতিটি fold-এ ক্লাসের অনুপাত সমান রাখে |
| প্রতি ব্যক্তি/দোকান/ডিভাইসের একাধিক row | `GroupKFold` - একটি group কখনো train ও test দুই দিকে থাকে না |
| সময়ক্রমে সাজানো ডেটা | `TimeSeriesSplit` - সবসময় অতীত দিয়ে train, ভবিষ্যতে test |

**CV আর test set একসাথে কাজ করে।** প্রচলিত পেশাদার ধারা: শুরুতেই একটি চূড়ান্ত **test set** আলাদা করে রাখুন; মডেল তুলনা
ও hyperparameter tune করতে CV চালান *training অংশের উপর*; বাছাই করা একটি মডেল test set-এ **একবার** মূল্যায়ন করুন। test
set-এ tune করলে সেটি আর সৎ অনুমান থাকে না।

## বাস্তব জীবনের উপমা

নতুন একজন বাবুর্চিকে বিচার করতে আপনি শুধু একটি পদ চেখে দেখবেন না - হয়তো সেটিই সে অনুশীলন করে এসেছে। আপনি তাকে পাঁচ দিনে
পাঁচটি আলাদা পদ রাঁধতে বলবেন এবং নম্বরগুলোর গড় নেবেন। নম্বর যদি 3/10 থেকে 9/10 পর্যন্ত দোলে, আরেকটি জরুরি কথাও জানলেন:
তার হাতের মান স্থির নয়। cross-validation হলো এই পাঁচ দিনের চেখে দেখা।

## ছবিতে ব্যাখ্যা

```text
 5-fold CV on the training data          (T = test fold, . = train)

 fold 1:  [ T ][ . ][ . ][ . ][ . ]  -> score 0.82
 fold 2:  [ . ][ T ][ . ][ . ][ . ]  -> score 0.78
 fold 3:  [ . ][ . ][ T ][ . ][ . ]  -> score 0.85
 fold 4:  [ . ][ . ][ . ][ T ][ . ]  -> score 0.80
 fold 5:  [ . ][ . ][ . ][ . ][ T ]  -> score 0.75
                                        mean 0.80 +/- 0.034

 TimeSeriesSplit:  [ train ][ T ]
                   [ train      ][ T ]
                   [ train           ][ T ]
```

## কোড উদাহরণ

হাতে লেখা k-fold index, shuffle করা ও stratified:

```python
import random

def kfold_indices(n, k, shuffle=False, seed=0):
    idx = list(range(n))
    if shuffle:
        random.Random(seed).shuffle(idx)
    sizes = [n // k + (1 if i < n % k else 0) for i in range(k)]
    start = 0
    for size in sizes:
        test = idx[start:start + size]
        train = idx[:start] + idx[start + size:]
        yield sorted(train), sorted(test)
        start += size

for fold, (train, test) in enumerate(kfold_indices(10, 3), 1):
    print(f"fold {fold}: test={test} train size={len(train)}")

def stratified_folds(labels, k, seed=0):
    rng = random.Random(seed)
    folds = [[] for _ in range(k)]
    for cls in sorted(set(labels)):
        members = [i for i, lab in enumerate(labels) if lab == cls]
        rng.shuffle(members)
        for j, i in enumerate(members):
            folds[j % k].append(i)               # deal each class round-robin
    return [sorted(f) for f in folds]

labels = [0] * 12 + [1] * 3                      # imbalanced: 3 positives
for f in stratified_folds(labels, 3):
    print(f"fold {f} positives={sum(labels[i] for i in f)}")
```

scikit-learn দিয়ে (নিজের কম্পিউটারে চালান, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
X = df[["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]]
y = df["passed"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
models = {
    "logreg": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
    "forest": RandomForestClassifier(n_estimators=300, random_state=42),
}
for name, model in models.items():
    scores = cross_val_score(model, X_train, y_train, cv=cv, scoring="f1")
    print(f"{name}: F1 {scores.mean():.3f} +/- {scores.std():.3f}")
# pick the winner, fit it on all of X_train, and score X_test ONCE
```

## ধাপে ধাপে বিশ্লেষণ

1. `kfold_indices` scikit-learn যেভাবে করে সেভাবেই fold-এর আকার হিসাব করে - 10টি row 3টি fold-এ হলে আকার 4, 3, 3।
2. প্রতিটি fold-এর test ব্লক ক্রম অনুযায়ী নেওয়া হয়; বাকি সবই training row। আগে shuffle করলে (seed সহ) ফাইলের যেকোনো ক্রম
   ভেঙে যায়।
3. `stratified_folds` প্রতিটি ক্লাসের সদস্যদের পালা করে fold-গুলোতে বিলি করে, তাই প্রতিটি fold তিনটি positive-এর একটি করে
   পায়। সাধারণ shuffle-ছাড়া split তিনটিকেই এক fold-এ রাখতে পারত, তখন অন্য fold-গুলোর recall অনির্ণেয় হয়ে যেত।
4. scikit-learn-এ scaler থাকে pipeline-এর *ভেতরে*, তাই `cross_val_score` প্রতিটি fold-এর training অংশে তাকে নতুন করে fit
   করে - fold-গুলোর মধ্যে কোনো leakage হয় না।
5. `scoring="f1"` imbalanced target-এর সাথে মানানসই; fold-গুলোর গড় ও std একসাথে রিপোর্ট করা হয়।
6. তুলনার সময় test set ছোঁয়াই হয় না। একেবারে শেষে, বাছাই করা মডেলের জন্য একবার ব্যবহার হয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণ row ধরে ধরে ভাগ করেছিল। এখানে প্রতিটি রোগীর **তিনটি** row আছে যেগুলো প্রায় হুবহু এক, আর "মডেল" শুধু সবচেয়ে
কাছাকাছি training row-এর label নকল করে। আমরা একে দুবার score করি: একবার row ধরে ভাগ করে, আরেকবার প্রতিটি রোগীকে একসাথে
রেখে - `GroupKFold` ঠিক এই কাজটিই করে।

```python
import random

rng = random.Random(5)
rows = []                                   # (patient, measurement, label)
for patient in range(12):
    base = rng.uniform(0, 100)              # each patient has their own typical value
    label = rng.randint(0, 1)               # the label has nothing to do with the value
    for _ in range(3):
        rows.append((patient, base + rng.uniform(-0.01, 0.01), label))


def accuracy(train, test):
    hits = 0
    for _, x, label in test:
        nearest = min(train, key=lambda r: abs(r[1] - x))
        hits += nearest[2] == label
    return hits / len(test)


def cross_validate(fold_of, k=3):
    scores = []
    for f in range(k):
        test = [r for i, r in enumerate(rows) if fold_of(i, r) == f]
        train = [r for i, r in enumerate(rows) if fold_of(i, r) != f]
        scores.append(accuracy(train, test))
    return round(sum(scores) / k, 2)


print("split by row:    ", cross_validate(lambda i, r: i % 3))
print("split by patient:", cross_validate(lambda i, r: r[0] % 3))
```

এখানে নতুন যা আছে:

* label-গুলো নিছক এলোমেলো, তাই সৎ score কোনোভাবেই নিখুঁতের কাছাকাছি হওয়ার কথা নয়।
* `split by row:     1.0` - `i % 3` এক রোগীর তিনটি row-কে তিনটি আলাদা fold-এ ফেলে, তাই মডেল test row-এর যমজকে সবসময়
  training-এ পেয়ে যায়।
* `split by patient: 0.5` - `r[0] % 3` এক রোগীর সব row একই fold-এ পাঠায়। এবার মডেলকে এমন কাউকে সামলাতে হয় যাকে সে কখনো
  দেখেনি, আর সে কয়েন টসের চেয়ে ভালো করতে পারে না - এই ডেটার সত্যি কথা এটাই।
* দুই রানে ডেটা ও মডেল একই; বদলেছে শুধু splitter। splitter পরীক্ষাটিরই অংশ, খুঁটিনাটি কিছু নয়।

## সাধারণ ভুলগুলো

* **CV-এর আগে পুরো ডেটাসেট preprocess করা** (scaling, imputing, feature বাছাই) - এতে fold-গুলোর মধ্যে তথ্য ফাঁস হয়।
  preprocessing রাখুন pipeline-এর ভেতরে।
* **time series shuffle করা**, এতে মডেল ভবিষ্যৎ থেকে শিখে ফেলে।
* **group উপেক্ষা করা** - একই গ্রাহক বা রোগী একাধিক fold-এ থাকলে score ফুলে যায়।
* ওঠানামা ছাড়া **শুধু গড় রিপোর্ট করা**।
* **tuning-এর CV score-কে চূড়ান্ত ফলাফল ধরা**; অনেক setting থেকে সেরাটি বাছার পর CV score একটু বেশি আশাবাদী হয়। না-ছোঁয়া
  test set-এ নিশ্চিত হয়ে নিন।
* **বড় ডেটায় খুব বেশি fold** - সাধারণত 5টিই যথেষ্ট; leave-one-out ব্যয়বহুল এবং অস্থির।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। দরকার হলে কোড উদাহরণের `kfold_indices` ব্যবহার করুন।

1. **fold-এর আকার।** 23টি row 5টি fold-এ ভাগ করলে test fold-গুলো কত বড় হবে? *প্রত্যাশিত:* `5 5 5 4 4`।
2. **Time-series split।** 6 মাসের জন্য সবসময় test মাসের আগের সব মাস দিয়ে train করুন এবং মাস 4 থেকে testing শুরু করুন।
   প্রতিটি train/test জোড়া প্রিন্ট করুন। *প্রত্যাশিত:* `[1, 2, 3] [4]`, `[1, 2, 3, 4] [5]`, `[1, 2, 3, 4, 5] [6]`।
3. **গড় ও ছড়ানো।** fold score `[0.90, 0.70, 0.80, 0.60, 1.00]`-এর গড় ও population standard deviation 3 দশমিক ঘরে round
   করে প্রিন্ট করুন। *প্রত্যাশিত:* `0.8` ও `0.141`।

কোনো score বিশ্বাস করার আগে একটি প্রশ্ন করুন: training fold-এর কিছু কি test fold-কে ফাঁস করে দিতে পারে?

## ছোট অ্যাসাইনমেন্ট

regression লেসনের least-squares regression-এর জন্য `datasets/ml/house_prices.csv`-এ (`price_k ~ area_sqft`) হাতে 5-fold CV
implement করুন। একবার shuffle ছাড়া, আরেকবার `random.Random(42)` দিয়ে shuffle করে চালান, এবং দুটোর জন্য প্রতি fold-এর MAE,
গড় ও standard deviation প্রিন্ট করুন। দুই ফলাফল কেন আলাদা ব্যাখ্যা করুন (ইঙ্গিত: ফাইলটিতে কোনো ক্রম আছে কি না দেখুন)।

## সারসংক্ষেপ

* একটি split মানে একটি অস্থির অনুমান; k-fold CV k টি অনুমানের গড় নেয় এবং তাদের ছড়ানো দেখায়।
* প্রতিটি row একবার test হয়; fold-এর আকারে বড়জোর একটি row-এর ফারাক থাকে।
* স্বাধীন row shuffle করুন; ডেটার দাবি অনুযায়ী stratified, group বা time-series split ব্যবহার করুন।
* training ডেটায় CV দিয়ে tune করুন, তারপর চূড়ান্ত মডেলকে আলাদা রাখা test set-এ একবার পরীক্ষা করুন।
