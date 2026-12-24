---
title: "Hyperparameter Tuning: নিজেকে ধোঁকা না দিয়ে setting খোঁজা"
objectives:
  - মডেলের parameter (যা শেখা হয়) ও hyperparameter (যা আপনি বেছে দেন) আলাদা করে চেনা।
  - হাতে cross-validation সহ grid search চালিয়ে সেরা setting বেছে নেওয়া।
  - নির্দিষ্ট বাজেটের জন্য grid search, random search ও Bayesian optimisation-এর মধ্যে বেছে নেওয়া।
  - পুরো Pipeline-এর উপর GridSearchCV ও RandomizedSearchCV ব্যবহার করা এবং test set না-ছোঁয়া রাখা।
  - nested cross-validation কী এবং কখন দরকার তা ব্যাখ্যা করা।
quiz:
  - question: নিচের কোনটি শেখা parameter নয়, বরং hyperparameter?
    options:
      - "linear regression-এর coefficient"
      - "fit করা decision tree-র ভেতরে বাছাই হওয়া threshold"
      - "decision tree-র max_depth"
      - "k-means-এর খুঁজে পাওয়া cluster centre"
    explanation: max_depth আপনি training-এর আগে বেছে দেন। coefficient, split threshold ও centre ডেটা থেকে fit() শেখে।
  - question: এই grid-এ কতটি প্রার্থী আছে, আর GridSearchCV(cv=5, refit=True) মোট কতবার fit চালায়?
    explanation: 3 x 2 = 6টি সংমিশ্রণ, প্রতিটি প্রতি fold-এ একবার fit (30টি fit), সাথে সেরা setting-টি সব training ডেটায় শেষবার একবার refit।
  - question: আপনার বাজেট 20টি মডেল fit এবং 6টি hyperparameter, যার মাত্র 2টি সত্যিই গুরুত্বপূর্ণ (কোনটি তা জানেন না)। এখানে random search সাধারণত grid search-কে কেন হারায়?
    options:
      - "Random search বেশি বুদ্ধিমান মডেল ব্যবহার করে"
      - "20 point-এর grid প্রতি hyperparameter-এর মাত্র 1-2টি মান পরখ করতে পারে, অথচ 20টি random point গুরুত্বপূর্ণগুলোসহ প্রতিটি hyperparameter-এর 20টি আলাদা মান পরখ করে"
      - "Grid search cross-validation ব্যবহার করতে পারে না"
      - "Random search কখনো validation ডেটায় overfit করে না"
    explanation: যে প্যারামিটার কিছু যায় আসে না সেগুলো বদলাতে grid অনেক fit নষ্ট করে। random sampling বাজেটটি প্রতিটি মাত্রার বহু আলাদা মানে ছড়িয়ে দেয়।
  - question: গড় cross-validation score-এ কোন setting জেতে?
    explanation: গড়গুলো 0.82, 0.84 ও 0.81। বাছাই হয় সব fold-এর গড় দেখে, একটি সেরা fold দেখে নয়।
  - question: GridSearchCV রিপোর্ট করল best_score_ = 0.91। নতুন ডেটায় পারফরম্যান্সের অনুমান হিসেবে সংখ্যাটি সাধারণত একটু বেশি আশাবাদী কেন?
    options:
      - "কারণ GridSearchCV-তে bug আছে"
      - "কারণ বিজয়ী setting-টি অনেকগুলো অস্থির CV score-এর সর্বোচ্চ হিসেবে বাছা, তাই তার সুবিধার কিছুটা ভাগ্য; না-ছোঁয়া test set (বা nested CV) পক্ষপাতহীন অনুমান দেয়"
      - "কারণ cross-validation সবসময় কম করে অনুমান করে"
      - "এটি আশাবাদী নয়; এটিই হুবহু test score"
    explanation: অনেক অস্থির অনুমানের সর্বোচ্চটি বাছলে সেই প্রার্থীরাই সুবিধা পায় যারা এই fold-গুলোতে ভাগ্যবান ছিল। আলাদা test set বা nested cross-validation-এর কারণ এটাই।
  - question: Successive halving 16টি প্রার্থী দিয়ে শুরু করে। এটি কী প্রিন্ট করে?
    explanation: 4টি রাউন্ডের প্রতিটির খরচ 16 একক (16x1, 8x2, 4x4, 2x8), মোট 64। 16টি প্রার্থীকেই 8 বাজেটে চালালে খরচ হতো 128।
  - question: একটি random search-এ C-এর সেরা মান পাওয়া গেল range-এর সবচেয়ে বড় মানটিই। আপনার কী করা উচিত?
    options:
      - "মেনে নিন, search শেষ"
      - "ঐ প্রান্তের বাইরে range চওড়া করে তার আশেপাশে আবার search করুন, কারণ আসল সেরা মানটি বাইরে থাকতে পারে"
      - "metric বদলান"
      - "test set-এ tune করুন"
    explanation: বিজয়ী সীমানায় থাকা মানে search space খুব আগেই কেটে ফেলা হয়েছে।
exercise:
  prompt: >
    একটি boosting মডেলের জন্য random search: 20টি trial নিন, প্রতিটিতে 0.001 থেকে 0.3-এর মধ্যে একটি `learning_rate` আর 2
    থেকে 8 (দুটোসহ) একটি `max_depth`। learning rate অবশ্যই **log scale**-এ নিতে হবে - `log10(lr)`-এ uniform ভাবে - যাতে
    0.001-0.01 ততগুলো trial পায় যতগুলো 0.03-0.3 পায়। প্রতি trial-এ আগে learning rate, তারপর depth টানুন। প্রথম পাঁচটি trial
    এবং কতটি trial-এর learning rate 0.01-এর নিচে তা প্রিন্ট করুন। starter কোড linear scale-এ sample নেয়, তাই ছোট rate প্রায়
    কখনোই পরখ হয় না।
  hint: "মান নয়, exponent-টি sample করুন: 10 ** rng.uniform(math.log10(low), math.log10(high))।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি মডেলেরই এমন কিছু setting আছে যা training-এর আগে আপনাকে বেছে দিতে হয়: tree-র depth, neighbour-এর সংখ্যা,
regularisation-এর জোর, boosted মডেলের learning rate। default মানগুলো চলনসই, কিন্তু সেরা মান নির্ভর করে আপনার ডেটার উপর, আর
default ও tune করা মডেলের ফারাক হতে পারে কয়েক পয়েন্ট accuracy বা error-এ বড় পতন। আবার tuning-এই সৎ প্রজেক্ট চুপচাপ অসৎ হয়ে
যায়: একই ডেটার বিপরীতে যথেষ্ট setting পরখ করলে একটি না একটি ভাগ্যের জোরেই দুর্দান্ত দেখাবে।

## সহজ ব্যাখ্যা

**Parameter বনাম hyperparameter।** *Parameter* গুলো ডেটা থেকে `fit()` শেখে - linear regression-এর coefficient, tree-র split
threshold, k-means-এর centre (scikit-learn এগুলো শেষে underscore দিয়ে রাখে, যেমন `coef_`)। *Hyperparameter* আপনি বেছে
constructor-এ দেন - `max_depth`, `n_neighbors`, `C`, `alpha`, `learning_rate`। tuning মানে ভালো hyperparameter খোঁজা।

**একটি setting কীভাবে বিচার করবেন।** কখনোই training score দিয়ে নয় (তা overfitting-কে পুরস্কৃত করে), কখনোই test set দিয়ে নয়
(তাহলে সেটি আর test থাকে না)। training ডেটায় cross-validation করুন: সব fold-এর **গড়** score-ই বাছাইয়ের মানদণ্ড। test set
ব্যবহার হয় **একবার**, একেবারে শেষে, বাছাই করা মডেলে।

**কীভাবে খুঁজবেন:**

* **Grid search** তালিকাভুক্ত মানের প্রতিটি সংমিশ্রণ পরখ করে। সহজ ও পূর্ণাঙ্গ, কিন্তু fit-এর সংখ্যা গুণ হয়ে বাড়ে: 5টি
  hyperparameter-এর প্রতিটির 4টি মান মানে 4^5 = 1,024 প্রার্থী, তার সাথে 5টি fold গুণ।
* **Random search** range বা distribution থেকে নির্দিষ্ট সংখ্যক সংমিশ্রণ sample করে। একই বাজেটে এটি প্রতিটি hyperparameter-এর
  অনেক বেশি আলাদা মান পরখ করে, যা জরুরি কারণ সাধারণত মাত্র কয়েকটিই সত্যিই গুরুত্বপূর্ণ। scale-জাতীয় প্যারামিটার (learning
  rate, `C`, `alpha`) **log scale**-এ sample করুন।
* **Bayesian optimisation** (Optuna, scikit-optimize, Hyperopt) আগের trial থেকে "কোন অঞ্চল ভালো score করল" তার একটি মডেল
  বানায় এবং সম্ভাবনাময় নতুন point প্রস্তাব করে; Optuna-র default sampler হলো TPE। এটি **pruning**-ও সমর্থন করে - হতাশাজনক
  trial আগেই থামানো। প্রতিটি fit ব্যয়বহুল হলে কাজে লাগে।
* **Successive halving** (`HalvingRandomSearchCV`, scikit-learn-এ experimental) অনেক প্রার্থীকে অল্প বাজেট দেয়, আর শুধু সেরাদের
  বড় বাজেট।

**Nested cross-validation।** `best_score_` অনেক অস্থির CV score-এর সর্বোচ্চ, তাই সেটি একটু আশাবাদী। আলাদা test set রাখার মতো
যথেষ্ট ডেটা না থাকলে পুরো search-টিকে একটি বাইরের CV লুপে মুড়ে দিন: প্রতিটি বাইরের fold তার training অংশে নিজের ভেতরের search
চালায় এবং আলাদা রাখা অংশে score পায়। বাইরের score গুলো *পুরো tuning প্রক্রিয়াটির* পারফরম্যান্স অনুমান করে।

**বাজেট।** আগেই ঠিক করুন কতগুলো fit করার সামর্থ্য আছে, মোটা দাগে শুরু করুন, তারপর সেরা অঞ্চলের আশেপাশে সরু করুন। যে কয়েকটি
hyperparameter সবচেয়ে বেশি গুরুত্বপূর্ণ সেগুলো আগে tune করুন।

## বাস্তব জীবনের উপমা

রান্নার প্রতিযোগিতার জন্য সেরা রেসিপি বাছা। আপনার পরিবার প্রতিটি সংস্করণ চেখে দেখে (training ডেটায় cross-validation), আর
আপনি সেটিই নেন যা কয়েক রাতের খাবারে গড়ে সবচেয়ে পছন্দ হলো - একবারের ভাগ্যবান প্রশংসা পাওয়াটি নয়। বিচারকরা (test set) চাখেন
শুধু চূড়ান্ত পদটি, একবার। বিচারকদের দশটি সংস্করণ চাখিয়ে তারপর "বিচারকরা মুগ্ধ" বলা হলো উঁকি দেওয়া - আপনি রেসিপিটি এই
বিচারকদের জন্য tune করেছেন, সাধারণ বিচারকদের জন্য নয়।

## ছবিতে ব্যাখ্যা

```text
 all data
 +-----------------------------------------------+-----------+
 |                 training data                 | test data |  <- locked until the end
 +-----------------------------------------------+-----------+
          |
          v   for every candidate setting:
   +-------+-------+-------+-------+-------+
   | fold1 | fold2 | fold3 | fold4 | fold5 |   train on 4 folds, score the 5th, 5 times
   +-------+-------+-------+-------+-------+   -> mean CV score per candidate
          |
          v   best mean CV score -> best_params_
   refit best setting on ALL training data -> best_estimator_
          |
          v
   score ONCE on the test data -> the number you report
```

## কোড উদাহরণ

k-nearest-neighbours classifier-এর জন্য হাতে লেখা 5-fold cross-validation সহ grid search:

```python
import random
from itertools import product

rng = random.Random(8)
# (hours studied, practice tests taken) -> passed (1) or not (0), with some noise
data = []
for _ in range(120):
    hours, tests = rng.uniform(0, 10), rng.uniform(0, 10)
    data.append((hours, tests, 1 if hours + 0.5 * tests + rng.gauss(0, 1.5) > 7 else 0))
train, test = data[:90], data[90:]            # the test set is locked away until the very end


def predict(row, fit_rows, k, p):
    def dist(r):
        return (abs(r[0] - row[0]) ** p + abs(r[1] - row[1]) ** p) ** (1 / p)
    nearest = sorted(fit_rows, key=dist)[:k]
    return 1 if 2 * sum(r[2] for r in nearest) > k else 0


def accuracy(fit_rows, eval_rows, k, p):
    return sum(predict(r, fit_rows, k, p) == r[2] for r in eval_rows) / len(eval_rows)


def cv_score(rows, k, p, folds=5):
    size = len(rows) // folds
    scores = []
    for f in range(folds):
        val = rows[f * size:(f + 1) * size]
        fit = rows[:f * size] + rows[(f + 1) * size:]
        scores.append(accuracy(fit, val, k, p))
    return sum(scores) / folds


grid = {"n_neighbors": [1, 5, 15, 31], "p": [1, 2]}
results = []
for k, p in product(grid["n_neighbors"], grid["p"]):
    score = cv_score(train, k, p)
    results.append((score, k, p))
    print(f"n_neighbors={k:<2} p={p}  mean CV accuracy {score:.3f}")

best_score, best_k, best_p = max(results, key=lambda r: r[0])   # max keeps the first on ties
print(f"best: n_neighbors={best_k}, p={best_p} (CV {best_score:.3f})")
print(f"test accuracy, measured once: {accuracy(train, test, best_k, best_p):.3f}")
```

scikit-learn-এর ধারা - পুরো pipeline-এর উপর search (নিজের কম্পিউটারে চালান,
`pip install "scikit-learn>=1.5" "pandas>=2.2" scipy optuna`):

```python norun
import pandas as pd
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import (GridSearchCV, RandomizedSearchCV, StratifiedKFold,
                                     cross_val_score, train_test_split)
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
X = df[["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]]
y = df["passed"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

# 1) grid search over a pipeline: the scaler is refitted inside every fold
pipe = Pipeline([("scale", StandardScaler()), ("knn", KNeighborsClassifier())])
grid = GridSearchCV(pipe, {"knn__n_neighbors": [1, 5, 15, 31], "knn__p": [1, 2]},
                    cv=cv, scoring="f1", n_jobs=-1)          # refit=True by default
grid.fit(X_train, y_train)
print(grid.best_params_, round(grid.best_score_, 3))   # grid.cv_results_ holds every candidate's scores

# 2) random search with distributions; log scale for the learning rate
search = RandomizedSearchCV(
    HistGradientBoostingClassifier(random_state=42),
    {"learning_rate": loguniform(1e-3, 0.3), "max_leaf_nodes": randint(8, 64),
     "l2_regularization": loguniform(1e-4, 10)},
    n_iter=40, cv=cv, scoring="f1", random_state=42, n_jobs=-1)
search.fit(X_train, y_train)
print(search.best_params_)

# 3) the final, honest number: the test set, used once
print("test F1:", round(search.score(X_test, y_test), 3))

# 4) nested CV: estimate the whole "search + fit" procedure (outer 5 x inner 5 folds)
outer = cross_val_score(grid, X_train, y_train, cv=StratifiedKFold(5, shuffle=True, random_state=1), scoring="f1")
print("nested CV F1:", outer.mean().round(3), "+/-", outer.std().round(3))

# 5) Bayesian optimisation with Optuna (TPE sampler by default)
import optuna

def objective(trial):
    model = HistGradientBoostingClassifier(
        learning_rate=trial.suggest_float("learning_rate", 1e-3, 0.3, log=True),
        max_leaf_nodes=trial.suggest_int("max_leaf_nodes", 8, 64),
        random_state=42)
    return cross_val_score(model, X_train, y_train, cv=cv, scoring="f1").mean()

study = optuna.create_study(direction="maximize")
study.optimize(objective, n_trials=40)
print(study.best_params, round(study.best_value, 3))
```

## ধাপে ধাপে বিশ্লেষণ

1. ডেটা একবার ভাগ হয়: 90টি training row ও 30টি test row। search-এ test row-এর কোনো ভূমিকা নেই।
2. `cv_score` **training row-এর ভেতরে** 5-fold CV চালায় এবং একটি setting-এর গড় accuracy ফেরত দেয়।
3. grid-এ 4 x 2 = 8টি প্রার্থী, তাই search চালায় 40টি fit। `n_neighbors=1` পায় 0.800 - সে noise মুখস্থ করে - অথচ Manhattan
   distance (`p=1`) সহ 5টি neighbour পৌঁছায় 0.878-এ।
4. বাছাইয়ের পরেই কেবল test set ছুঁই, একবার। এর accuracy (0.933) CV অনুমানের চেয়ে বেশি - মাত্র 30টি test row থাকলে কয়েকটি
   ভাগ্যবান row score অনেকটা নাড়িয়ে দেয়। এটি স্বাভাবিক noise, আবার tune করার কারণ নয়।
5. scikit-learn-এ search অবজেক্ট পুরো pipeline-কে মোড়ে, আর কোনো ধাপের hyperparameter ডাকা হয় `step__param` নামে।
   `refit=True` (default) থাকলে সেরা setting-টি পুরো `X_train`-এ refit হয়, তাই `search.predict` ও `search.score` সেই চূড়ান্ত
   মডেল ব্যবহার করে। `cv_results_`-এ প্রতিটি প্রার্থীর mean, standard deviation ও rank থাকে; গড় score সমান হলে আগে তালিকাভুক্ত
   প্রার্থী জেতে।
6. `loguniform(1e-3, 0.3)` sample গুলো order of magnitude জুড়ে সমানভাবে ছড়ায় - নিচের exercise-এর scikit-learn সংস্করণ।
   `grid`-কে `cross_val_score`-এ দেওয়াই nested CV: প্রতিটি বাইরের fold-এর ভেতরে একটি ভেতরের search চলে।

## আরেকটি উদাহরণ

grid search প্রতিটি প্রার্থীকে একই বাজেট দিয়েছিল। **Successive halving** মিতব্যয়ী: অনেক setting সস্তায় পরখ করুন, সেরা অর্ধেক
রাখুন, টিকে থাকাদের দ্বিগুণ বাজেট দিন, আবার করুন। এখানে একটি "training run" হলো ছোট একটি gradient descent, setting হলো
learning rate আর বাজেট হলো step-এর সংখ্যা।

```python
points = [(x, 3 * x + 1) for x in [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]]


def loss_after(rate, steps):
    w = b = 0.0
    for _ in range(steps):
        dw = sum(2 * (w * x + b - y) * x for x, y in points) / len(points)
        db = sum(2 * (w * x + b - y) for x, y in points) / len(points)
        w, b = w - rate * dw, b - rate * db
        if abs(w) > 1e6:                      # diverged: stop early
            return float("inf")
    return sum((w * x + b - y) ** 2 for x, y in points) / len(points)


candidates = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 0.9, 1.5]
steps, spent = 10, 0
while len(candidates) > 1:
    scored = sorted((loss_after(rate, steps), rate) for rate in candidates)
    spent += steps * len(candidates)
    candidates = [rate for _, rate in scored[:len(candidates) // 2]]
    print(f"budget {steps:>2} steps, keep {candidates}")
    steps *= 2
print(f"winner: {candidates[0]}, total steps spent {spent}")
```

এখানে নতুন যা আছে:

* তিন রাউন্ড: 10 step-এ 8টি প্রার্থী, 20 step-এ 4টি, 40 step-এ 2টি, তাই `total steps spent 240`। আটটিকেই পুরো 40 step দিলে খরচ
  হতো 320।
* অতিরিক্ত বড় rate-এ loss বিস্ফোরিত হয় এবং প্রথম রাউন্ডেই সেটি বাদ পড়ে - তার পেছনে আর সময় নষ্ট হয় না।
* ঝুঁকি: যে setting ধীরে শুরু করে অথচ শেষে সেরা হয়, সে আগেভাগেই বাদ পড়তে পারে। halving সেখানেই মানায় যেখানে শুরুর
  পারফরম্যান্স শেষের পারফরম্যান্সের মোটামুটি সৎ আভাস দেয়।
* আসল প্রজেক্টে score হয় validation score, কখনোই এই খেলনা উদাহরণের মতো training loss নয়।

## সাধারণ ভুলগুলো

* **test set-এ tune করা** - সেরা test score-এর setting বেছে সেই score-ই রিপোর্ট করা। সেটি আর test নয় (debugging challenge-টি
  করে দেখুন)।
* **search করা pipeline-এর বাইরে preprocessing**, ফলে scaling বা feature selection CV fold জুড়ে ফাঁস হয়।
* সেরা গড়ের বদলে **সেরা একটি fold বাছা**, অথবা দুটি প্রার্থী noise-এর ভেতরে থাকলে standard deviation উপেক্ষা করা।
* **বিশাল grid**, যা প্রায় কিছু যায় আসে না এমন প্যারামিটারের জন্য হাজার হাজার fit বানায়; random search ও বাজেট ব্যবহার করুন।
* **scale-জাতীয় প্যারামিটারে linear range** (`C` 0.001 থেকে 1000 সমান ধাপে) - প্রায় সব sample range-এর উপরের দিকে পড়ে।
* **প্রতিবার test set দেখে আবার tune করা।** প্রতিটি দেখায় একটু করে ফাঁস হয়; কয়েক রাউন্ড পর test set আরেকটি validation set ছাড়া
  কিছু নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। চালানোর আগে গুনে নিন।

1. **একটি grid-এর দাম।** একটি grid-এ `max_depth`-এর 5টি, `learning_rate`-এর 4টি ও `max_leaf_nodes`-এর 3টি মান, সাথে 5-fold
   CV ও একটি চূড়ান্ত refit। মোট কয়টি fit? *প্রত্যাশিত:* `301`।
2. **log scale।** `[-3, -2, -1, 0]`-এর `e`-এর জন্য `10 ** e` প্রিন্ট করুন। পাশাপাশি মানগুলোর সম্পর্ক কী? *প্রত্যাশিত:*
   `0.001 0.01 0.1 1`, প্রতিটি আগেরটির দশ গুণ।
3. **তৃতীয় একটি hyperparameter।** প্রথম কোড উদাহরণে `predict`-কে ঐচ্ছিকভাবে প্রতিটি neighbour-এর ভোটকে
   `1 / (distance + 0.001)` দিয়ে ওজন দিতে দিন এবং grid-এ `weighted` (False বা True) যোগ করুন। *প্রত্যাশিত:* 16টি প্রার্থী ও
   80টি fit।

শুরুর আগে আপনার বাজেট ও search space লিখে রাখুন; এতে ভাগ্য রাজি না হওয়া পর্যন্ত খুঁজতে থাকা থেকে বাঁচবেন।

## ছোট অ্যাসাইনমেন্ট

সাধারণ পাইথনের grid search-টিকে **random search** দিয়ে বাড়ান: `random.Random(0)` দিয়ে 8টি প্রার্থী টানুন, `n_neighbors` 1..40
থেকে এবং `p` {1, 2} থেকে, আর সেরা CV score 8-প্রার্থীর grid-এর সাথে তুলনা করুন। তারপর পুরো search-টিকে একটি 3-fold বাইরের লুপে
(nested CV) মুড়ে বাইরের গড় score রিপোর্ট করুন।

## সারসংক্ষেপ

* Parameter শেখে `fit`; hyperparameter আপনি বেছে tune করেন।
* **training ডেটায় গড় cross-validation score** দিয়ে বাছুন; test set ব্যবহার করুন একবার, শেষে।
* অল্প কয়েকটি ছোট discrete পছন্দে grid search; বড় space-এ random search (rate-এর জন্য log scale); fit ব্যয়বহুল হলে Bayesian
  optimisation।
* `GridSearchCV` / `RandomizedSearchCV` ও `step__param` নাম দিয়ে পুরো `Pipeline`-এর উপর search করুন।
* `best_score_` সামান্য আশাবাদী; nested CV বা না-ছোঁয়া test set সৎ অনুমান দেয়।
