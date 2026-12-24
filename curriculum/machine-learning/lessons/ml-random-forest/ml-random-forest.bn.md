---
title: "Random Forests: অনেক Tree, একটি ভালো উত্তর"
objectives:
  - bagging - bootstrap sample আর voting - ব্যাখ্যা করা এবং কেন এটি variance কমায় তা বলা।
  - seed দেওয়া random generator দিয়ে bootstrap sample ও out-of-bag রো তৈরি করা।
  - majority vote (classification) বা গড় (regression) দিয়ে tree-দের prediction একত্র করা।
  - RandomForest-এর প্রধান hyperparameter tune করা এবং feature importance সাবধানে পড়া।
quiz:
  - question: n রো-র একটি bootstrap sample কী?
    options:
      - "প্রথম n/2 টি রো"
      - "প্রতিস্থাপন সহ (WITH replacement) এলোমেলোভাবে টানা n টি রো - কিছু রো বারবার আসে, কিছু বাদ পড়ে"
      - "প্রতিস্থাপন ছাড়া টানা n টি রো, অর্থাৎ একটি shuffle"
      - "শুধু যে রো-গুলোতে মডেল ভুল করেছে"
    explanation: প্রতিস্থাপন সহ টানার কারণে প্রতিটি tree সামান্য ভিন্ন ডেটাসেট দেখে। প্রতিটি sample থেকে প্রায় 37% রো বাদ পড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: পাঁচটি tree-র তিনটি spam-এ ভোট দিয়েছে, তাই majority vote হলো spam।
  - question: random forest প্রতিটি split-এ feature-এর একটি random subset (max_features) বেছে নেয় কেন?
    options:
      - "শুধু দ্রুত চালানোর জন্য"
      - "যাতে tree-গুলো কম একরকম হয়; খুব ভিন্ন tree-গুলোর গড় নিলে তাদের আলাদা আলাদা ভুল বেশি কাটা যায়"
      - "কারণ tree সব feature ব্যবহার করতে পারে না"
      - "forest-কে deterministic করার জন্য"
    explanation: কোনো একটি feature খুব শক্তিশালী হলে সব tree প্রথমে সেটিতেই ভাগ করত, আর tree-গুলো প্রায় কপি হয়ে যেত। random feature subset এদের decorrelate করে।
  - question: out-of-bag (OOB) রো কী কাজে লাগে?
    options:
      - "কোনো কাজে না, এগুলো ফেলে দেওয়া হয়"
      - "test performance অনুমান করতে - প্রতিটি রো-র score দেয় শুধু সেই tree-গুলো যারা তাকে কখনো দেখেনি"
      - "শেষ tree-টি ট্রেইন করতে"
      - "feature scale করতে"
    explanation: oob_score=True দিলে scikit-learn আলাদা hold-out set ছাড়াই বিনামূল্যে একটি validation অনুমান দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিস্থাপন সহ n বার টানলে একটি রো একবারও না আসার সম্ভাবনা এটি। এ কারণেই প্রতিটি tree-র জন্য প্রায় 37% রো out-of-bag থাকে।
  - question: একটি forest-এ 500টি tree আছে, কিন্তু সবগুলো কোনো randomness ছাড়া একই রো, একই feature ও একই setting-এ ট্রেইন করা। এর একটি tree-র তুলনায় এটি কেমন?
    options:
      - "এটি 500 গুণ বেশি accurate"
      - "এটি একই prediction দেয়, কারণ হুবহু একই ভুল একে অপরকে কাটে না"
      - "এটি overfit করতে পারে না"
      - "এটি এখন extrapolate করতে পারে"
    explanation: গড় নেওয়া তখনই কাজে দেয় যখন tree-গুলো ভিন্ন। bootstrap রো আর random feature subset সেই ভিন্নতা তৈরি করে।
exercise:
  prompt: >
    random forest-এর দুটি উপাদান বানান। (1) 3টি tree-র জন্য `rng.randrange(6)` ছয়বার ডেকে 6টি রো index-এর **প্রতিস্থাপন সহ**
    একটি **bootstrap sample** টানুন, এবং `tree K sample [...] oob [...]` প্রিন্ট করুন (sample sorted; oob = যে index
    কখনো টানা হয়নি, sorted)। `rng = random.Random(7)` ব্যবহার করুন। (2) 4টি নতুন রো-র জন্য tree-দের prediction
    **majority vote** দিয়ে একত্র করে `final [...]` প্রিন্ট করুন। starter কোড প্রতিস্থাপন ছাড়া shuffle করে এবং শুধু প্রথম
    tree-টিকে বিশ্বাস করে।
  hint: "প্রতিস্থাপন সহ sampling: [rng.randrange(6) for _ in range(6)]। ভোটের জন্য zip(*tree_predictions) প্রতি রো-র ভোটগুলো দেয়; সবচেয়ে বেশিবার আসা মানটি বেছে নিন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি মাত্র decision tree পড়া সহজ কিন্তু অস্থির: কয়েকটি training রো বদলালে ভিন্ন tree আর ভিন্ন prediction পেতে পারেন।
**random forest** কয়েকশ সামান্য ভিন্ন tree বানায় আর তাদের ভোট দিতে দেয়। ফলাফল হলো tabular ডেটার জন্য "প্রথম serious
মডেল"-এর সবচেয়ে নির্ভরযোগ্য পছন্দগুলোর একটি: এটি সংখ্যা ও category সামলায়, সামান্য tuning লাগে, খুব কমই বাজেভাবে
overfit করে, scaling ছাড়াই কাজ করে এবং কাজের একটি feature-importance ক্রম দেয়। credit scoring, churn ও fraud-এর অনেক
production system random forest হিসেবে শুরু হয়েছিল (কিছু আজও তাই আছে)।

## সহজ ব্যাখ্যা

random forest হলো decision tree-র **bagging** (bootstrap aggregating), সাথে বাড়তি randomness:

1. **Bootstrap:** প্রতিটি tree-র জন্য `n`টি training রো থেকে *প্রতিস্থাপন সহ* `n`টি রো টানা হয়। কিছু রো দুবার বা তার বেশি
   আসে, প্রায় 37% একবারও আসে না - এগুলোই সেই tree-র **out-of-bag** (OOB) রো।
2. **Random feature:** প্রতিটি split-এ tree শুধু feature-এর একটি random subset বিবেচনা করে (`max_features`, classifier-এর
   ডিফল্ট feature সংখ্যার `"sqrt"`)।
3. এই sample-গুলোতে **গভীর tree বাড়ানো** হয় - প্রতিটি tree একা নিজের দিকে overfit করে।
4. **Aggregate:** classification-এ majority vote (scikit-learn আসলে tree-দের class probability-র গড় নেয়); regression-এ
   prediction-গুলোর গড়।

এটি কাজ করে কেন? প্রতিটি tree ভুল করে, কিন্তু tree-গুলো ভিন্ন রো ও feature-এ ট্রেইন করা বলে তাদের ভুলগুলো আংশিক স্বাধীন।
গড় নিলে error-এর random অংশের অনেকটা (**variance**) কাটা যায়, অথচ tree-র জটিল প্যাটার্ন ধরার ক্ষমতা (কম **bias**)
অটুট থাকে।

scikit-learn-এর `RandomForestClassifier` / `RandomForestRegressor`-এর গুরুত্বপূর্ণ hyperparameter:

* `n_estimators` - tree-র সংখ্যা (একটি plateau পর্যন্ত বেশি মানেই ভালো; খরচ linear হারে বাড়ে)। ডিফল্ট 100।
* `max_depth`, `min_samples_leaf` - forest তবুও overfit করলে আলাদা tree-গুলোকে সীমিত করুন।
* `max_features` - প্রতিটি split কতগুলো feature বিবেচনা করতে পারে।
* `oob_score=True` - OOB রো থেকে বিনামূল্যে validation অনুমান।
* `n_jobs=-1` - সব CPU core ব্যবহার; `random_state` - reproducibility।

## বাস্তব জীবনের উপমা

মেলায় একজন বন্ধুকে গরুর ওজন আন্দাজ করতে বললে সে অনেক ভুল করতে পারে। 500 জনকে জিজ্ঞেস করে গড় নিন, দেখবেন গড়টি প্রায়ই
আশ্চর্যরকম কাছাকাছি - যতক্ষণ মানুষ স্বাধীনভাবে আন্দাজ করছে। সবাই যদি সবচেয়ে জোরে কথা বলা লোকটিকে নকল করে, গড় নিয়ে কোনো
লাভ হয় না। bootstrap রো আর random feature হলো সেই উপায় যা দিয়ে forest তার tree-গুলোকে "স্বাধীনভাবে ভাবতে" রাখে।

## ছবিতে ব্যাখ্যা

```text
 training রো 0..5
   |
   +--> bootstrap [0,0,1,2,3,5]  oob {4}      --> tree 1 --> 1
   |
   +--> bootstrap [0,0,2,4,4,4]  oob {1,3,5}  --> tree 2 --> 0     majority vote --> 1
   |
   +--> bootstrap [0,0,0,1,3,3]  oob {2,4,5}  --> tree 3 --> 1
        (প্রতিটি split-ও feature-এর শুধু একটি random subset দেখে)
```

## কোড উদাহরণ

শূন্য থেকে বানানো decision stump (depth-1 tree)-এর ছোট একটি forest:

```python
import random
from collections import Counter

# features: study hours, attendance %; label 1 = passed
X = [[1, 80], [2, 65], [3, 90], [4, 60], [5, 85], [6, 75], [7, 95], [8, 70], [2.5, 92], [6.5, 58],
     [3.5, 88], [4.5, 66], [7.5, 81], [1.5, 99], [5.5, 72], [8.5, 55]]
y = [0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1]

def gini(labels):
    n = len(labels)
    return 1 - sum((labels.count(c) / n) ** 2 for c in set(labels)) if n else 0.0

def fit_stump(rows, labels, features):
    best = None
    for f in features:
        for t in sorted(set(r[f] for r in rows)):
            left = [l for r, l in zip(rows, labels) if r[f] <= t]
            right = [l for r, l in zip(rows, labels) if r[f] > t]
            if not left or not right:
                continue
            g = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if best is None or g < best[0]:
                best = (g, f, t, Counter(left).most_common(1)[0][0], Counter(right).most_common(1)[0][0])
    return best[1:]

def predict_stump(stump, row):
    f, t, left_label, right_label = stump
    return left_label if row[f] <= t else right_label

rng = random.Random(42)
forest = []
for _ in range(25):
    idx = [rng.randrange(len(X)) for _ in range(len(X))]          # bootstrap
    features = rng.sample([0, 1], 1)                              # random feature subset
    forest.append(fit_stump([X[i] for i in idx], [y[i] for i in idx], features))

def predict_forest(row):
    return Counter(predict_stump(s, row) for s in forest).most_common(1)[0][0]

forest_acc = sum(predict_forest(r) == l for r, l in zip(X, y)) / len(y)
single_acc = sum(predict_stump(forest[0], r) == l for r, l in zip(X, y)) / len(y)
print("first stump:", forest[0], "accuracy", round(single_acc, 3))
print("forest of 25 stumps accuracy", round(forest_acc, 3))
print("prediction for 6 hours, 90% attendance:", predict_forest([6, 90]))
```

scikit-learn দিয়ে (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
features = ["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]
X_train, X_test, y_train, y_test = train_test_split(df[features], df["passed"], test_size=0.25,
                                                    stratify=df["passed"], random_state=42)

forest = RandomForestClassifier(n_estimators=300, min_samples_leaf=2, oob_score=True,
                                n_jobs=-1, random_state=42).fit(X_train, y_train)
print("OOB accuracy :", round(forest.oob_score_, 3))
print("test accuracy:", round(forest.score(X_test, y_test), 3))
print(dict(zip(features, forest.feature_importances_.round(3))))
perm = permutation_importance(forest, X_test, y_test, n_repeats=10, random_state=42)
print(dict(zip(features, perm.importances_mean.round(3))))
```

## ধাপে ধাপে বিশ্লেষণ

1. 25টি stump-এর প্রতিটি পায় প্রতিস্থাপন সহ টানা 16টি রো index-এর নিজস্ব bootstrap sample।
2. `rng.sample([0, 1], 1)` সেই stump-এর জন্য একটি random feature বেছে নেয় - `max_features`-এর চরম সংস্করণ।
3. `fit_stump` অনুমোদিত feature-এ একটিমাত্র সেরা threshold খুঁজে বের করে, দুই পাশের সংখ্যাগরিষ্ঠ label মনে রেখে।
4. `predict_forest` 25টি stump-কেই জিজ্ঞেস করে সবচেয়ে বেশি আসা উত্তরটি ফেরত দেয়। একটি stump দুর্বল, খুব সরল মডেল; অনেক ভিন্ন
   stump-এর ভোট সাধারণত ভালো হয় - ensemble-এর পুরো ধারণাটাই এটি।
5. scikit-learn-এ `oob_score_` প্রতিটি tree যে রো দেখেনি সেগুলো থেকে accuracy অনুমান করে - test score-এর সাথে তুলনা করুন;
   দুটো কাছাকাছি হওয়া উচিত।
6. `feature_importances_` (impurity-based) হিসাব হয় training ডেটায় এবং high-cardinality feature-এর পক্ষ নেয়; test set-এ
   `permutation_importance` মাপে একটি feature shuffle করলে score কতটা পড়ে যায়, যা সাধারণত বেশি বিশ্বাসযোগ্য।

## আরেকটি উদাহরণ

forest **গড় নিয়ে** সংখ্যাও predict করে। এই উদাহরণ ডেলিভারি-সময়ের একটি টেবিলের bootstrap sample-এ 200টি regression stump
বানায় এবং তাদের উত্তর একটি stump-এর উত্তরের সাথে তুলনা করে।

```python
import random

km = [1, 2, 3, 4, 5, 6, 7, 8]
minutes = [11, 16, 19, 27, 30, 37, 39, 46]


def fit_stump(rows):
    best = None
    for t in sorted({d for d, _ in rows}):
        sides = [[m for d, m in rows if d <= t], [m for d, m in rows if d > t]]
        if not all(sides):
            continue
        means = [sum(s) / len(s) for s in sides]
        error = sum((m - mean) ** 2 for s, mean in zip(sides, means) for m in s)
        if best is None or error < best[0]:
            best = (error, t, means[0], means[1])
    return best[1:]


rng = random.Random(1)
rows = list(zip(km, minutes))
forest = [fit_stump([rng.choice(rows) for _ in rows]) for _ in range(200)]

for d in (2, 4, 5, 7):
    votes = [low if d <= t else high for t, low, high in forest]
    t, low, high = fit_stump(rows)
    print(f"km={d} one_stump={low if d <= t else high:.1f} forest={sum(votes) / len(votes):.1f}")
```

এখানে নতুন যা আছে:

* প্রতি রো-র জন্য একবার করে `rng.choice(rows)` ডাকা **bootstrap sample** টানার আরেকটি উপায়।
* প্রতিটি tree একটি সংখ্যা ফেরত দেয়, আর forest ভোট নয়, তাদের mean ফেরত দেয়।
* একটি stump শুধু দুটি মান জানে, তাই 2 km-এর জন্য প্রিন্ট করে `one_stump=15.3` আর 4, 5 ও 7 km-এর জন্য `one_stump=35.8`।
* forest-এর threshold tree থেকে tree-তে ভিন্ন, তাই গড়টি ধাপে ধাপে বাড়ে: 2, 4, 5 ও 7 km-এর জন্য `forest=18.9`, `30.9`,
  `34.3` এবং `37.3`।
* গড় করা রেখাটি যেকোনো একটি tree-র চেয়ে মসৃণ, তবু training মানের বাইরে যেতে পারে না।

## সাধারণ ভুলগুলো

* **খুব কম tree** (10 বা 20) এবং অস্থির ফলাফল; কয়েকশ দিয়ে শুরু করুন।
* **extrapolation আশা করা** - একক tree-র মতো forest-ও training target range-এর বাইরে predict করতে পারে না।
* **impurity importance-কে চোখ বুজে বিশ্বাস করা**; permutation importance দিয়ে নিশ্চিত করুন।
* মডেলের আকার ও latency না দেখে **বিশাল forest production-এ** তোলা; `max_depth` ও `n_estimators` দুটোই গুরুত্বপূর্ণ।
* **`random_state` ভুলে যাওয়া**, তারপর প্রতি রানে score বদলায় কেন ভেবে অবাক হওয়া।
* **feature engineering ও leakage যাচাই বাদ দেওয়ার অজুহাত হিসেবে forest ব্যবহার করা** - সে leak হওয়া উত্তরও খুশিমনে শিখে নেবে।

## নিজে চেষ্টা করুন

1. একটি বাড়ির জন্য তিনটি tree `10`, `12` ও `17` predict করল। *Expected:* forest predict করে `13.0`।
2. তিনটি tree তিনটি রো-র জন্য `[1, 0, 1]`, `[1, 1, 0]` ও `[0, 0, 1]` predict করল। প্রতি রো-তে majority vote নিন।
   *Expected:* `[1, 0, 1]`।
3. `n = 10` ও `n = 1000`-এর জন্য `(1 - 1/n) ** n` হিসাব করুন। *Expected:* `0.349` এবং `0.368`।

প্রতিটি ensemble নিয়ে জিজ্ঞেস করুন: এর সদস্যরা একে অপরের থেকে কতটা ভিন্ন?

## ছোট অ্যাসাইনমেন্ট

শূন্য থেকে বানানো forest-টি এমনভাবে বাড়ান যাতে প্রতিটি tree হয় depth-2 tree (decision-tree লেসনের `build` আবার ব্যবহার
করুন) এবং **OOB accuracy** হিসাব করুন: প্রতিটি রো-র জন্য শুধু সেই tree-গুলোর ভোট নিন যাদের bootstrap sample-এ রো-টি ছিল না।
`datasets/ml/student_performance.csv`-এর 100টি রো-তে 5, 25 ও 100টি tree-র OOB accuracy তুলনা করুন।

## সারসংক্ষেপ

* random forest = bootstrap sample-এ random feature subset দিয়ে বানানো অনেক decision tree, voting বা গড় দিয়ে একত্র করা।
* bagging variance কমায়: আলাদা tree-গুলো ভিন্ন দিকে overfit করে এবং একে অপরকে কেটে দেয়।
* OOB রো বিনামূল্যে validation অনুমান দেয়।
* `n_estimators`, `max_features`, `max_depth`/`min_samples_leaf` tune করুন; permutation importance দিয়ে importance যাচাই করুন।
