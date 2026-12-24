---
title: "Feature Selection: যে column গুলো নিজের জায়গা অর্জন করে শুধু সেগুলো রাখা"
objectives:
  - feature বাদ দিলে কেন মডেল আরও ভালো, সস্তা ও বিশ্বাসযোগ্য হতে পারে তা ব্যাখ্যা করা।
  - filter method (variance threshold, correlation, mutual information) প্রয়োগ করা এবং সেগুলোর অন্ধ জায়গা জানা।
  - wrapper (RFE, forward selection) ও embedded (L1/Lasso, tree importance) method বর্ণনা করা।
  - permutation importance মাপা এবং ব্যাখ্যার জন্য এটি কেন impurity importance-এর চেয়ে ভালো তা বোঝানো।
  - feature selection-কে cross-validation-এর ভেতরে রাখা, যাতে leakage না হয়।
quiz:
  - question: VarianceThreshold একটি feature রাখে শুধু তখনই যখন তার variance threshold-এর চেয়ে কড়াভাবে বেশি। এটি কী প্রিন্ট করে?
    explanation: গড় 0.75 এবং population variance 0.75 * 0.25 = 0.1875, যা 0.2-এর বেশি নয়, তাই column-টি বাদ পড়বে।
  - question: RFE (recursive feature elimination) কোন পরিবারের?
    options:
      - "Filter - প্রতিটি feature-কে আলাদাভাবে একটি পরিসংখ্যান দিয়ে score করে"
      - "Wrapper - বারবার মডেল train করে সবচেয়ে দুর্বল feature গুলো বাদ দেয়"
      - "Embedded - একটি মডেল train করার পার্শ্বফল হিসেবে বাছাই হয়"
      - "এটি কোনো selection method নয়"
    explanation: RFE estimator fit করে, সবচেয়ে কম গুরুত্বপূর্ণ feature বাদ দেয়, আবার fit করে, এভাবে চলে - মডেলটি search-এর ভেতরে মোড়ানো।
  - question: একজন data scientist পুরো ডেটাসেটে label-এর সাথে correlation দেখে 5,000টি থেকে সেরা 20টি feature বাছলেন, তারপর সেই 20টির উপর মডেলের 5-fold cross-validation accuracy রিপোর্ট করলেন। ভুল কোথায়?
    options:
      - "কোনো ভুল নেই, বাছাইয়ে কোনো মডেল train হয় না"
      - "বাছাই আগেই প্রতিটি validation fold-এর label দেখে ফেলেছে, তাই CV score অতি আশাবাদী - প্রতিটি training fold-এর ভেতরে নতুন করে বাছাই করতে হবে, যেমন Pipeline-এর ভেতরে"
      - "20টি feature-এর জন্য 5টি fold কম"
      - "classification-এ correlation ব্যবহার করা যায় না"
    explanation: y দেখে এমন যেকোনো ধাপ training-এরই অংশ। হাজার হাজার noise feature-এর কিছু নিছক কাকতালীয়ভাবে label-এর সাথে মিলে যায়, আর সব row দেখে সেগুলো বাছলে সেই কাকতাল প্রতিটি fold-এ ফাঁস হয়।
  - question: আলাদা রাখা ডেটায় permutation importance সাধারণত random forest-এর feature_importances_-এর চেয়ে বেশি বিশ্বাসযোগ্য কেন?
    options:
      - "হিসাব করতে দ্রুত"
      - "Impurity importance হিসাব হয় training ডেটায় এবং বেশি আলাদা মানওয়ালা feature-এর পক্ষে ঝুঁকে থাকে; permutation importance মাপে feature-টি shuffle করলে না-দেখা ডেটায় score কতটা পড়ে"
      - "Permutation importance বিভিন্ন রানে কখনো বদলায় না"
      - "feature_importances_ শুধু regression-এ কাজ করে"
    explanation: ID-জাতীয় column অনেক split point দেয় বলেই উঁচু impurity importance পেতে পারে। test ডেটায় shuffle করলে বোঝা যায় এটি অনুমানে কোনো সাহায্যই করে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: area_sqft হলো area_m2-এর প্রায় নিখুঁত কপি (|r| 0.9-এর বেশি), তাই correlation filter একে বাদ দেয়; rooms সম্পর্কিত কিন্তু অপ্রয়োজনীয় পুনরাবৃত্তি নয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: y পুরোপুরি x-এর উপর নির্ভরশীল হলেও covariance, অতএব Pearson correlation, শূন্য। linear filter U-আকৃতির সম্পর্ক দেখতে পায় না; mutual information বা tree পায়।
  - question: দুটি column প্রায় কপি এবং permutation importance দুটোকেই শূন্যের কাছাকাছি দেখাচ্ছে। দুটো মুছে ফেলার আগে কী করবেন?
    options:
      - "দুটোই মুছে দিন, সংখ্যা তো স্পষ্ট"
      - "দুটোকে একসাথে shuffle করুন (অথবা একটি সরিয়ে আবার যাচাই করুন), কারণ প্রত্যেকে অন্যটিকে আড়াল করছে"
      - "তৃতীয় একটি কপি যোগ করুন"
      - "accuracy-তে চলে যান"
    explanation: একটি column shuffle হলেও মডেল তার যমজ থেকে একই তথ্য পড়ে। শুধু দলবেঁধে দেখলেই বোঝা যায় তথ্যটির দাম কত।
exercise:
  prompt: >
    আগে থেকে train করা একটি নিয়ম, যা শুধু `hours` ও `attendance` ব্যবহার করে, তার **permutation importance** হিসাব করুন।
    প্রতিটি feature-এর জন্য সেই একটি column shuffle করুন (শেয়ার করা `rng` দিয়ে), accuracy মাপুন, আর
    `baseline - shuffled accuracy` প্রিন্ট করুন। starter কোডে একটি বাগ আছে: এটি আসল `rows` লিস্টের column গুলোই জায়গায় বসে
    shuffle করে, তাই পরের প্রতিটি feature মাপা হয় আগে থেকেই নষ্ট ডেটায় - আর জুতার সাইজ (যা মডেল কখনো ব্যবহার করে না)
    গুরুত্বপূর্ণ দেখায়। প্রতিটি feature যেন আসল ডেটার নতুন কপি থেকে শুরু করে।
  hint: "shuffled = rows শুধু একই লিস্টের আরেকটি নাম বানায়। ভেতরের প্রতিটি row কপি করুন: shuffled = [r[:] for r in rows]।"
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তবের ডেটাসেটে সমস্যার প্রয়োজনের চেয়ে অনেক বেশি column থাকে: ID, timestamp, একই পরিমাপের পাঁচটি সংস্করণ, কখনো না
বদলানো column, এবং এমন column যা তৈরি হয় আপনি যে ঘটনা অনুমান করতে চান তার *পরে*। প্রতিটি বাড়তি feature-এর খরচ আছে - মডেলের
overfit করার মতো আরও noise, ধীর training ও অনুমান, production-এ সংগ্রহ ও যাচাই করার মতো আরও ডেটা, আর ব্যাখ্যা করা কঠিন এমন
একটি মডেল। **Feature selection** হলো শুধু সেই column গুলো রাখার শৃঙ্খলা যারা নিজের জায়গা অর্জন করে। অসাবধানে করলে এটি ML
প্রজেক্টে data leakage-এর সবচেয়ে সাধারণ উৎসগুলোর একটি।

## সহজ ব্যাখ্যা

method-এর তিনটি পরিবার আছে, আর ফলাফল যাচাইয়ের একটি হাতিয়ার।

**Filter method** চূড়ান্ত মডেল train না করেই দ্রুত কোনো পরিসংখ্যান দিয়ে প্রতিটি feature-কে score করে:

* **Variance threshold** - যে feature (প্রায়) কখনো বদলায় না তা বাদ দিন। সবসময় `1` থাকা column কোনো সাহায্য করতে পারে না।
  scikit-learn-এর `VarianceThreshold(threshold=0.0)` ধ্রুবক column সরায়; এটি feature রাখে শুধু তখনই যখন variance
  threshold-এর চেয়ে কড়াভাবে বেশি।
* **Correlation** - প্রায়-কপিগুলো বাদ দিন (m2 ও sqft-এ ক্ষেত্রফল) এবং target-এর সাথে প্রতিটি feature-এর correlation দেখুন।
  Pearson correlation শুধু *linear* সম্পর্ক দেখে।
* **Mutual information** - feature ও target-এর যেকোনো ধরনের নির্ভরতা মাপে, non-linear সহ (`mutual_info_classif`,
  `mutual_info_regression`, `SelectKBest`-এর সাথে ব্যবহার হয়)।

filter দ্রুত, তবে feature গুলোকে **একটি একটি করে** বিচার করে: যে feature একা অকেজো কিন্তু আরেকটির সাথে মিলে শক্তিশালী, সেটি
ফেলে দেওয়া হতে পারে।

**Wrapper method** প্রতিটি প্রার্থীর উপর মডেল train করে feature-এর *subset* খুঁজে বেড়ায়:

* **Forward selection** খালি থেকে শুরু করে এবং ধাপে ধাপে সেই feature যোগ করে যা cross-validated score সবচেয়ে বেশি বাড়ায়
  (`SequentialFeatureSelector(direction="forward")`)। Backward selection পুরোটা থেকে শুরু করে বাদ দিতে থাকে।
* **RFE** (recursive feature elimination) মডেল train করে, মডেলের coefficient বা importance অনুযায়ী সবচেয়ে কম গুরুত্বপূর্ণ
  feature বাদ দেয়, এবং পুনরাবৃত্তি করে (`RFE`, অথবা CV দিয়ে সংখ্যা ঠিক করতে `RFECV`)।

wrapper feature-দের পারস্পরিক প্রভাব দেখতে পায়, কিন্তু ব্যয়বহুল: অনেকবার মডেল fit করতে হয়।

**Embedded method** training-এর পার্শ্বফল হিসেবে বাছাই করে:

* **L1 regularisation (Lasso)** অনেক coefficient-কে ঠিক শূন্যে ঠেলে দেয়; যেগুলো টিকে থাকে সেগুলোই বাছাই করা feature
  (`SelectFromModel(Lasso(alpha=...))`)। আগে feature scale করুন, নইলে penalty অন্যায় আচরণ করে।
* forest ও boosting থেকে পাওয়া **tree-ভিত্তিক importance** feature গুলোকে সাজায় তারা impurity কতটা কমায় সে অনুযায়ী।

**Permutation importance** উত্তর দেয়: "এই column-টি এলোমেলো noise হয়ে গেলে *না-দেখা* ডেটায় মডেল কতটা খারাপ হয়?"
validation set-এর একটি column shuffle করুন, আবার score করুন, আর আসল score-এর সাথে তুলনা করুন।

## বাস্তব জীবনের উপমা

পাহাড়ে ট্রেকিং-এর ব্যাগ গোছানো। filter হলো প্রতিটি জিনিস ওজন করে একা অকেজো যা কিছু তা ফেলে দেওয়া (দ্বিতীয় একটি হুবহু টর্চ)।
wrapper হলো নানা রকম ব্যাগ নিয়ে অনুশীলনে হাঁটা আর সেরা সংমিশ্রণটি রাখা - পুঙ্খানুপুঙ্খ কিন্তু ক্লান্তিকর। embedded method
হলো কড়া ওজন-সীমার মধ্যে গোছানো, তাই দুর্বল জিনিস এমনিতেই বাদ পড়ে। permutation importance হলো একদিন একটি জিনিস বাড়িতে রেখে
যাওয়া আর দেখা হাঁটাটা কতটা কঠিন হলো।

## ছবিতে ব্যাখ্যা

```text
 WRONG: select first, then cross-validate            RIGHT: selection lives inside every fold
 +--------------------------------------+            +-----------------------------------------+
 | all rows --> SelectKBest(X, y) ---+  |            | fold k: train rows --> SelectKBest.fit  |
 |   (looked at labels of ALL rows)  |  |            |                     --> model.fit        |
 |                                   v  |            |         valid rows --> transform+predict |
 | cross_val_score(model, X_selected, y)|            | (validation labels never seen by either) |
 +--------------------------------------+            +-----------------------------------------+
   score on pure noise: often 0.75-0.90                 score on pure noise: about 0.50
```

## কোড উদাহরণ

12টি ফ্ল্যাটের উপর সাধারণ পাইথনে filter ও একটি forward-selection wrapper (ভাড়া হাজার টাকায়):

```python
import random

# 12 flats: features and monthly rent (thousand taka)
names = ["area_m2", "area_sqft", "floor", "has_gas", "listing_id", "dist_km"]
rng = random.Random(1)
rows, rent = [], []
for i in range(12):
    area = rng.randint(45, 130)
    floor = rng.randint(1, 10)
    dist = round(rng.uniform(1, 15), 1)
    rows.append([area, round(area * 10.764), floor, 1, rng.randint(1000, 9999), dist])
    rent.append(round(0.25 * area + 0.4 * floor - 0.9 * dist + rng.gauss(0, 2), 1))
cols = [[r[j] for r in rows] for j in range(len(names))]


def mean(v):
    return sum(v) / len(v)


def variance(v):
    m = mean(v)
    return sum((a - m) ** 2 for a in v) / len(v)


def corr(a, b):
    va, vb = variance(a), variance(b)
    if va == 0 or vb == 0:
        return 0.0
    ma, mb = mean(a), mean(b)
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / len(a) / (va * vb) ** 0.5


# 1) filter: variance threshold - drop constant columns
alive = [j for j in range(len(names)) if variance(cols[j]) > 0]
print("after variance filter:", [names[j] for j in alive])

# 2) filter: drop a feature that is almost a copy of an earlier kept one
kept = []
for j in alive:
    if all(abs(corr(cols[j], cols[k])) <= 0.95 for k in kept):
        kept.append(j)
print("after correlation filter:", [names[j] for j in kept])

# 3) filter: how strongly each feature relates to the target on its own
for j in kept:
    print(f"  corr({names[j]}, rent) = {corr(cols[j], rent):+.2f}")


# 4) wrapper: greedy forward selection scored by leave-one-out MAE of 2-nearest-neighbour regression
def scaled(j):
    m, s = mean(cols[j]), variance(cols[j]) ** 0.5
    return [(v - m) / s for v in cols[j]]


Z = {j: scaled(j) for j in kept}


def loo_mae(features):
    errors = []
    for i in range(len(rows)):
        dists = sorted((sum((Z[j][i] - Z[j][o]) ** 2 for j in features), o)
                       for o in range(len(rows)) if o != i)
        guess = mean([rent[o] for _, o in dists[:2]])
        errors.append(abs(guess - rent[i]))
    return mean(errors)


chosen, best_score = [], float("inf")
while True:
    options = [(loo_mae(chosen + [j]), j) for j in kept if j not in chosen]
    if not options:
        break
    score, j = min(options)
    if score >= best_score:            # adding anything makes it worse: stop
        break
    chosen.append(j)
    best_score = score
    print(f"forward step: add {names[j]:<10} LOO MAE {score:.2f}")
print("selected:", [names[j] for j in chosen])
```

scikit-learn-এর হাতিয়ার, সবসময় pipeline-এর ভেতরে (নিজের কম্পিউটারে চালান,
`pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.feature_selection import (RFE, SelectFromModel, SelectKBest, SequentialFeatureSelector,
                                       VarianceThreshold, mutual_info_regression)
from sklearn.inspection import permutation_importance
from sklearn.linear_model import Lasso, LinearRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/house_prices.csv").dropna()
X = df[["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km"]]
y = df["price_k"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

candidates = {
    "filter (MI, k=3)": make_pipeline(VarianceThreshold(), SelectKBest(mutual_info_regression, k=3),
                                      LinearRegression()),
    "wrapper (RFE, 3)": make_pipeline(StandardScaler(), RFE(LinearRegression(), n_features_to_select=3),
                                      LinearRegression()),
    "wrapper (forward)": make_pipeline(StandardScaler(),
                                       SequentialFeatureSelector(LinearRegression(), direction="forward",
                                                                 n_features_to_select="auto", tol=1.0,
                                                                 scoring="neg_mean_absolute_error", cv=5),
                                       LinearRegression()),
    "embedded (Lasso)": make_pipeline(StandardScaler(), SelectFromModel(Lasso(alpha=5.0)), LinearRegression()),
}
for name, pipe in candidates.items():   # selection is refitted inside every CV fold
    mae = -cross_val_score(pipe, X_train, y_train, cv=5, scoring="neg_mean_absolute_error").mean()
    print(f"{name:<18} CV MAE {mae:.1f}")

final = candidates["embedded (Lasso)"].fit(X_train, y_train)
perm = permutation_importance(final, X_test, y_test, n_repeats=20, random_state=42,
                              scoring="neg_mean_absolute_error")
print(dict(zip(X.columns, perm.importances_mean.round(2))))
```

## ধাপে ধাপে বিশ্লেষণ

1. variance filter `has_gas` সরিয়ে দেয়: প্রতিটি ফ্ল্যাটেই গ্যাস আছে, তাই column-টিতে কোনো তথ্য নেই।
2. correlation filter `area_sqft` বাদ দেয়: এটি `area_m2`-কে একটি ধ্রুবক দিয়ে গুণ, তাই `area_m2`-এর সাথে এর correlation 1.0।
   দুটোই রাখলে অস্থিরতা ছাড়া কিছু যোগ হয় না (linear model-এ coefficient দুটি বেপরোয়াভাবে দুলতে পারে)।
3. target correlation গুলো দেখুন: `area_m2` শক্তিশালী (+0.81), কিন্তু `listing_id` - একটি এলোমেলো সংখ্যা - 12টি row-তে নিছক
   কাকতালে -0.44 দেখাচ্ছে, অথচ `dist_km`, যা সত্যিই ভাড়ায় প্রভাব ফেলে, একা দেখাচ্ছে প্রায় -0.01। খাঁটি correlation filter
   ID-টি রেখে দূরত্ব ফেলে দিত। ছোট sample filter-কে অনির্ভরযোগ্য করে।
4. forward selection leave-one-out error দিয়ে *সংমিশ্রণ* বিচার করে। সে `area_m2` যোগ করে, তারপর `dist_km` (ক্ষেত্রফল জানা
   থাকলে কাজের), তারপর `floor`, আর `listing_id` কখনো যোগ করে না কারণ এটি error কমায় না।
5. scikit-learn-এ প্রতিটি selector একটি transformer, তাই এটি pipeline-এর **ভেতরে** যায় এবং `cross_val_score` প্রতিটি
   training fold-এ তাকে নতুন করে fit করে।
6. `SequentialFeatureSelector(n_features_to_select="auto", tol=...)` CV score যতক্ষণ `tol`-এর বেশি উন্নত হয় ততক্ষণ feature
   যোগ করে। Lasso সহ `SelectFromModel` সেই feature গুলো রাখে যাদের coefficient (প্রায়) শূন্য নয়।
7. **test** set-এ `permutation_importance` প্রতিটি column `n_repeats` বার shuffle করে score-এর গড় পতন রিপোর্ট করে - চূড়ান্ত
   মডেল আসলে কী ব্যবহার করে তার একটি মডেল-নিরপেক্ষ যাচাই।

## আরেকটি উদাহরণ

বিশ্লেষণে সতর্ক করা হয়েছিল যে column গুলো একই তথ্য বহন করলে permutation importance বিভ্রান্ত করতে পারে। ঘটনাটি চোখে দেখুন:
ফ্ল্যাটের দামের একটি নিয়ম ক্ষেত্রফল **দুবার** (m² ও sqft-এ) এবং floor ব্যবহার করে। আমরা একটি একটি করে column shuffle করি,
তারপর ক্ষেত্রফলের দুটি column **একসাথে**।

```python
import random

rng = random.Random(2)
rows = []
for _ in range(200):
    area = rng.uniform(40, 130)
    rows.append([area, area * 10.764, rng.randint(1, 10)])   # area_m2, area_sqft, floor


def model(row):
    area_m2, area_sqft, floor = row
    return 0.5 * (0.25 * area_m2) + 0.5 * (0.25 * area_sqft / 10.764) + 0.4 * floor


actual = [model(r) + rng.gauss(0, 1) for r in rows]


def mae(data):
    return sum(abs(model(r) - y) for r, y in zip(data, actual)) / len(actual)


def importance(columns, repeats=20):
    total = 0.0
    for seed in range(repeats):
        order = list(range(len(rows)))
        random.Random(seed).shuffle(order)
        shuffled = [[rows[order[i]][j] if j in columns else v for j, v in enumerate(r)]
                    for i, r in enumerate(rows)]
        total += mae(shuffled) - mae(rows)
    return total / repeats


for label, cols in [("area_m2", {0}), ("area_sqft", {1}), ("floor", {2}), ("both areas", {0, 1})]:
    print(f"{label:<10} importance {importance(cols):.2f}")
```

এখানে নতুন যা আছে:

* এখানে importance হলো **error কতটা বাড়ে** (shuffle-এর পরের MAE বিয়োগ আগের MAE), 20টি shuffle-এর গড়, যাতে একটি ভাগ্যবান
  shuffle সিদ্ধান্ত না নিয়ে ফেলে।
* ক্ষেত্রফলের দুটি column প্রত্যেকে পায় `2.89` (আর `floor` মাত্র `0.79`), কারণ একটি shuffle করলেও অন্যটিতে মডেলের কাছে
  অর্ধেক তথ্য থেকে যায়।
* `both areas` পায় `6.44`, যা আলাদা দুটি মানের যোগফলের (`5.78`) চেয়েও বেশি: ক্ষেত্রফল যেকোনো একটি column দেখে যা মনে হয় তার
  চেয়ে অনেক বেশি গুরুত্বপূর্ণ।
* বাছাই করা সব column-এ **একই row ক্রম** দিয়ে shuffle করলে তারা পরস্পরের সাথে সামঞ্জস্যপূর্ণ থাকে। এটাই grouped permutation
  importance; সম্পর্কিত বলে জানা column-এর জন্য এটি ব্যবহার করুন।

## সাধারণ ভুলগুলো

* **split বা cross-validation-এর আগে পুরো ডেটাসেটে feature বাছা।** ক্লাসিক leak, যা খাঁটি noise-কেও "80% accuracy" বানিয়ে
  দিতে পারে (debugging challenge-টি করে দেখুন)।
* ব্যাখ্যার জন্য impurity-ভিত্তিক **`feature_importances_`-এ ভরসা করা**; এগুলো training ডেটায় হিসাব হয় এবং ID-র মতো
  high-cardinality feature-কে ফুলিয়ে দেখায়। আলাদা রাখা ডেটায় permutation importance ব্যবহার করুন।
* **সম্পর্কিত feature-এর permutation importance সরল মনে পড়া।** দুটি column একই তথ্য বহন করলে একটি shuffle করলে তেমন ক্ষতি হয়
  না কারণ মডেল অন্যটি ব্যবহার করে - দুটোকেই গুরুত্বহীন দেখাতে পারে।
* **scale না করা feature-এ Lasso চালানো**, ফলে penalty উপযোগিতার বদলে এককের উপর নির্ভর করে।
* **অনুমানের সময় থাকবে না এমন feature রাখা** (checkout-এ fraud অনুমানের সময় "refund issued" flag)। এটি leakage, এবং কোনো
  selection method এটি ধরবে না - ধরবে শুধু সমস্যার ক্ষেত্র নিয়ে ভাবনা।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এই লেসনের সাধারণ পাইথন কোড দিয়েই করুন।

1. **হাতে variance।** একটি column `[5, 5, 5, 5, 9]`। এর population variance বের করুন। threshold 2 হলে কি এটি থাকবে?
   *প্রত্যাশিত:* `2.56`, এবং হ্যাঁ, থাকবে।
2. **ঋণাত্মক নিখুঁত correlation।** `corr` দিয়ে `[1, 2, 3, 4]` ও `[8, 6, 4, 2]`-এর Pearson correlation বের করুন। 0.95 filter কি
   এদের কপি ধরবে? *প্রত্যাশিত:* `-1.0`, এবং হ্যাঁ, কারণ এটি পরম মান তুলনা করে।
3. **correlation-এর চোখে অদৃশ্য।** `corr([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4])` বের করুন। *প্রত্যাশিত:* `0.0`, যদিও দ্বিতীয়
   লিস্টটি ঠিক প্রথমটির বর্গ।

শুধু একটি সংখ্যা ছোট বলে কখনো column ফেলবেন না - বাছাইয়ে অংশ নেয়নি এমন ডেটায় মডেলের ভেতরে সেটি যাচাই করুন।

## ছোট অ্যাসাইনমেন্ট

সাধারণ পাইথন উদাহরণে `rooms = area_m2 // 25` column যোগ করে আবার চালান: কোন ধাপ এটি সরায়? তারপর **backward elimination**
implement করুন - টিকে থাকা সব feature দিয়ে শুরু করে বারবার সেটিকে সরান যাকে বাদ দিলে leave-one-out MAE সবচেয়ে বেশি কমে,
যতক্ষণ না কোনো বাদ দেওয়াই আর সাহায্য করে না। শেষে কি forward selection-এর মতো একই সেট পান?

## সারসংক্ষেপ

* Filter (variance, correlation, mutual information) দ্রুত কিন্তু একবারে একটি feature বিচার করে।
* Wrapper (forward/backward selection, RFE) মডেল দিয়ে subset পরীক্ষা করে - ভালো কিন্তু ব্যয়বহুল।
* Embedded method (L1/Lasso, tree importance) train করতে করতেই বাছে।
* আলাদা রাখা ডেটায় permutation importance দেখায় একটি trained মডেল আসলে কীসের উপর ভর করে।
* y দেখে এমন যেকোনো বাছাই-ই training: pipeline-এ রাখুন যাতে প্রতিটি CV fold-এর ভেতরে নতুন করে fit হয়।
