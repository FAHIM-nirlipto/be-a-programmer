---
title: "বাস্তবে Gradient Boosting: Early Stopping, HistGradientBoosting এবং বড় Library গুলো"
objectives:
  - learning_rate ও tree-র সংখ্যার মধ্যে trade-off ব্যাখ্যা করা।
  - validation set ও early stopping দিয়ে boosting round-এর সংখ্যা ঠিক করা।
  - early stopping, missing value ও categorical feature সহ HistGradientBoostingRegressor/Classifier ট্রেইন করা।
  - XGBoost, LightGBM ও CatBoost-এর উচ্চ-স্তরের তুলনা করা এবং কখন কোনটি চেষ্টা করার মতো তা জানা।
quiz:
  - question: প্রতিটি boosting round-এ training MSE কমছেই, কিন্তু round 120-এর পর validation MSE বাড়তে শুরু করল। এর মানে কী?
    options:
      - "মডেল underfit করছে; আরও round যোগ করুন"
      - "প্রায় 120 round-এর পর নতুন tree-গুলো মূলত training ডেটার noise fit করছে - মডেল overfit করছে, তাই প্রায় 120টি tree রাখুন"
      - "দুটি curve মিলছে না, তাই validation set-টি নষ্ট"
      - "learning rate খুব ছোট"
    explanation: এটি overfitting-এর চিরচেনা ছবি। early stopping validation curve-এর দিকে নজর রাখে এবং তার সর্বনিম্ন বিন্দুর কাছে থামে।
  - question: একটি boosted মডেলের শুরুর মান 50 এবং তিনটি tree-র একটি রো-তে আউটপুট 20, 20 ও 20। learning_rate 0.1 হলে এটি কী প্রিন্ট করে?
    explanation: প্রতিটি tree যোগ করে মাত্র 0.1 * 20 = 2, তাই তিনটি tree prediction-কে 50 থেকে 56-এ নেয়।
  - question: HistGradientBoostingRegressor (scikit-learn 1.5+) সম্পর্কে কোন কথাটি সঠিক?
    options:
      - "এটি missing value সামলাতে পারে না; আগে impute করতেই হবে"
      - "এটি প্রতিটি feature-কে সর্বোচ্চ 255টি bucket-এ ভাগ করে, তাই বড় ডেটায় GradientBoostingRegressor-এর চেয়ে অনেক দ্রুত, আর NaN নিজে থেকেই সামলায়"
      - "এটি ভিন্ন নামের একটি random forest"
      - "এটি learning_rate parameter উপেক্ষা করে"
    explanation: histogram binning split খোঁজাকে প্রতি bin-এ গণনায় পরিণত করে। training-এর সময় যে পাশটি ভালো কাজ করে, missing value সেই পাশেই পাঠানো হয়।
  - question: early stopping দিয়ে tree-র সংখ্যা ঠিক করার পর যে validation set ব্যবহার করলেন, সেটির score-ই আপনি চূড়ান্ত score হিসেবে রিপোর্ট করলেন। সমস্যা কোথায়?
    options:
      - "কোনো সমস্যা নেই, early stopping tuning নয়"
      - "ওই set-এ ভালো দেখানোর জন্যই tree-র সংখ্যা বাছা হয়েছে, তাই এর score অতি আশাবাদী; আলাদা test set-এ রিপোর্ট করুন"
      - "early stopping শুধু cross-validation-এর সাথে কাজ করে"
      - "মডেলে tree খুব কম হবে"
    explanation: early stopping এক ধরনের tuning। কখন থামতে হবে তা ঠিক করতে যে ডেটা ব্যবহার হয়েছে, সে আর নিরপেক্ষ বিচারক নয়।
  - question: আপনার ডেটাসেটে অনেক high-cardinality categorical কলাম (শহর, shop id, product code) আছে এবং অল্প preprocessing-এ এগুলো ভালো সামলায় এমন boosting library চান। ঠিক এই কাজের জন্য কোনটি বানানো?
    options: ["CatBoost", "LinearRegression", "KMeans", "StandardScaler"]
    explanation: CatBoost category-গুলো encode করে ordered target statistics দিয়ে, যা target leakage এড়াতেই বানানো। LightGBM ও HistGradientBoosting-ও categorical feature সরাসরি সমর্থন করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: সেরা loss 6 আসে round 3-এ। round 4, 5 ও 6 তা উন্নত করে না, তাই training round 6-এ থামে এবং round 7-এর 5-এ কখনো পৌঁছায় না।
  - question: কোনো split-এ missing value ওয়ালা রো কোন দিকে যাবে তা HistGradientBoosting কীভাবে ঠিক করে?
    options:
      - "সবসময় বাম সন্তানে পাঠায়"
      - "training-এর সময় দুই পাশই চেষ্টা করে এবং যেটির gain ভালো সেটি রাখে"
      - "আগে মানটি 0 দিয়ে পূরণ করে"
      - "রো-টি ফেলে দেয়"
    explanation: missing value-র দিক প্রতিটি split-এ আলাদাভাবে শেখা হয়, তাই "missing" নিজেই তথ্য বহন করতে পারে।
exercise:
  prompt: >
    একটি ট্রেইন করা boosted মডেল জমা আছে একটি শুরুর মান, একটি learning rate ও পাঁচটি stump `(threshold, left value,
    right value)` হিসেবে। `[1, 4, 8]`-এর প্রতিটি x-এর জন্য **staged prediction** প্রিন্ট করুন - 0, 1, 2, ... 5টি tree-র পরের
    prediction, 2 দশমিক ঘরে round করা (scikit-learn-এ `staged_predict` ঠিক এটাই করে)। starter কোড প্রতিটি stump-কে
    learning rate দিয়ে scale করতে ভুলে গেছে।
  hint: "প্রতিটি stump-এর আউটপুট যোগ করার আগে learning_rate দিয়ে গুণ হয়: pred += learning_rate * (left if x <= t else right)।"
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে দেখেছেন boosting training error-কে প্রায় শূন্যে নামাতে পারে। বিপদটা ঠিক সেখানেই: যথেষ্ট round-এর পর নতুন
tree-গুলো noise fit করতে থাকে। আসল প্রজেক্টে একটি boosted মডেলের সবচেয়ে গুরুত্বপূর্ণ দুটি সিদ্ধান্ত হলো **প্রতিটি পদক্ষেপ কত
বড়** (`learning_rate`) এবং **কতগুলো পদক্ষেপ নেওয়া হবে** (`n_estimators` বা `max_iter`)। হাতে ধরে এগুলো ঠিক করা ক্লান্তিকর;
**early stopping** সিদ্ধান্তটি validation set-এর হাতে ছেড়ে দেয়। কোন implementation বেছে নেবেন তাও জানতে হবে - scikit-learn-এর
ক্লাসিক `GradientBoosting*` বড় ডেটায় মূলত শেখার হাতিয়ার, আর টিমগুলো production-এ পাঠায় `HistGradientBoosting*`, XGBoost,
LightGBM ও CatBoost।

## সহজ ব্যাখ্যা

**Learning rate বনাম tree-র সংখ্যা।** প্রতিটি tree-র আউটপুট learning rate দিয়ে গুণ হয়, তাই ছোট rate মানে ছোট পদক্ষেপ এবং
একই fit পেতে বেশি tree। ছোট পদক্ষেপ এক ধরনের regularisation: মডেল ডেটার দিকে আলতোভাবে এগোয়, আর validation curve-এর উপত্যকা
সাধারণত চওড়া ও নিচু হয়। প্রচলিত রেসিপি: মোটামুটি ছোট rate (0.05-0.1) নিন, তারপর early stopping-কে tree-র সংখ্যা খুঁজতে দিন।

**Early stopping।** training ডেটার একটি অংশ **validation set** হিসেবে সরিয়ে রাখুন। প্রতি round-এর পর সেটির উপর loss মাপুন।
এখন পর্যন্ত সেরা round-টির হিসাব রাখুন। validation loss যদি পরপর `patience` round ধরে (একটি tolerance `tol`-এর চেয়ে বেশি)
উন্নত না হয়, থামুন এবং সেরা round-এর মডেলটি রাখুন। library ভেদে নাম আলাদা: scikit-learn-এ `n_iter_no_change`, XGBoost-এ
`early_stopping_rounds`, LightGBM-এ একটি `early_stopping` callback, CatBoost-এ `early_stopping_rounds` / `od_wait`।

একটি খুঁটিনাটি জেনে রাখা ভালো: scikit-learn-এর estimator সেই বিন্দুতে training থামায় কিন্তু তখন পর্যন্ত বানানো **সব** tree
রাখে (`n_iter_` বা `n_estimators_` বলে কতগুলো), অন্যদিকে XGBoost ও LightGBM সেরা iteration মনে রাখে এবং prediction-এ সেটিই
ব্যবহার করে। পার্থক্য মাত্র `patience`টি tree-র, তবু score-এর ছোট ছোট ফারাক এতেই ব্যাখ্যা হয়।

**অন্যান্য regularisation knob:** `max_depth` / `max_leaf_nodes` (ছোট tree), `min_samples_leaf` (leaf-এ যথেষ্ট রো চাই),
`subsample` (প্রতিটি tree রো-র একটি random অংশ দেখে), এবং `l2_regularization` (leaf-এর মান ছোট করে আনে)।

## বাস্তব জীবনের উপমা

চুলায় সস ঘন করার কথা ভাবুন। আঁচ সর্বোচ্চ করলে (বড় learning rate) দ্রুত ঘন হয় কিন্তু সহজেই পুড়ে যায়; অল্প আঁচে (ছোট learning
rate) সময় বেশি লাগে, তবে "ঠিকঠাক" অবস্থার সময়সীমাটা চওড়া থাকে। যেভাবেই হোক, কাউকে নিয়মিত চেখে দেখতে হয় (validation set) এবং
আর ভালো হচ্ছে না দেখলে চুলা থেকে নামাতে হয় - এটাই early stopping। অতিথিকে যে চামচে পরিবেশন করবেন সেই চামচেই চেখে তারপর বলা
"একদম নিখুঁত হয়েছিল" - এটাই validation score-কে চূড়ান্ত score হিসেবে রিপোর্ট করার ভুল।

## ছবিতে ব্যাখ্যা

```text
 loss
  |\
  | \   validation
  |  \__                    ____----
  |     \______      ___----
  |            ------          <- আবার বাড়ছে: overfitting
  |  \                ^
  |   \  training     | সেরা round (এতগুলো tree রাখুন)
  |    \____          |<-- patience -->| এখানে থামুন
  |         \_______________________________
  +------------------------------------------- boosting rounds
```

## কোড উদাহরণ

noisy ডেটার উপর তিনটি learning rate দিয়ে boosting, validation set ও early stopping (patience 15) সহ:

```python
import math
import random

rng = random.Random(3)
xs = [round(rng.uniform(0, 10), 2) for _ in range(90)]
ys = [3 * math.sin(v) + v + rng.gauss(0, 1.0) for v in xs]
x_train, y_train = xs[:60], ys[:60]
x_val, y_val = xs[60:], ys[60:]


def fit_stump(x, r):
    best = None
    for t in sorted(set(x))[:-1]:
        left = [ri for xi, ri in zip(x, r) if xi <= t]
        right = [ri for xi, ri in zip(x, r) if xi > t]
        lv, rv = sum(left) / len(left), sum(right) / len(right)
        sse = sum((v - lv) ** 2 for v in left) + sum((v - rv) ** 2 for v in right)
        if best is None or sse < best[0]:
            best = (sse, t, lv, rv)
    return best[1:]


def mse(y, pred):
    return sum((a - b) ** 2 for a, b in zip(y, pred)) / len(y)


def boost(learning_rate, max_rounds=300, patience=15):
    base = sum(y_train) / len(y_train)
    p_train = [base] * len(x_train)
    p_val = [base] * len(x_val)
    best_round, best_val, since_best = 0, mse(y_val, p_val), 0
    for m in range(1, max_rounds + 1):
        res = [a - b for a, b in zip(y_train, p_train)]
        t, lv, rv = fit_stump(x_train, res)
        p_train = [p + learning_rate * (lv if v <= t else rv) for p, v in zip(p_train, x_train)]
        p_val = [p + learning_rate * (lv if v <= t else rv) for p, v in zip(p_val, x_val)]
        val = mse(y_val, p_val)
        if val < best_val - 1e-4:              # improved by more than a small tolerance
            best_round, best_val, since_best = m, val, 0
        else:
            since_best += 1
            if since_best == patience:         # early stopping
                return m, best_round, best_val, mse(y_train, p_train)
    return max_rounds, best_round, best_val, mse(y_train, p_train)


for lr in (1.0, 0.3, 0.1):
    stopped, best_round, best_val, train_mse = boost(lr)
    print(f"learning_rate {lr}: stopped at round {stopped}, best round {best_round}, "
          f"best val MSE {best_val:.3f}, train MSE at stop {train_mse:.3f}")
```

scikit-learn দিয়ে production সংস্করণ (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/house_prices.csv")
df["city"] = df["city"].astype("category")         # pandas category dtype
X, y = df.drop(columns=["id", "price_k"]), df["price_k"]     # an ID is never a feature
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

hgb = HistGradientBoostingRegressor(
    learning_rate=0.05,
    max_iter=2000,               # an upper limit - early stopping picks the real number
    max_leaf_nodes=31,
    min_samples_leaf=20,
    l2_regularization=1.0,
    early_stopping=True,         # default "auto" only switches it on above 10,000 rows
    validation_fraction=0.15,    # carved out of X_train internally
    n_iter_no_change=20,
    categorical_features="from_dtype",   # the default since 1.6; on 1.5 pass it explicitly
    random_state=42,
).fit(X_train, y_train)            # NaN values are allowed - no imputer needed

print("trees actually built:", hgb.n_iter_)
print("test MAE:", round(mean_absolute_error(y_test, hgb.predict(X_test)), 1))
```

## ধাপে ধাপে বিশ্লেষণ

1. সাধারণ পাইথনের উদাহরণটি 90টি noisy পয়েন্টকে 60টি training ও 30টি validation রো-তে ভাগ করে। validation রো কখনো কোনো stump fit
   করতে ব্যবহার হয় না - তারা শুধু বিচার করে।
2. প্রতি round-এ training ও validation দুই prediction-ই একই stump দিয়ে update হয়।
3. `learning_rate 1.0`-এ সেরা validation MSE (প্রায় 1.02) আসে মাত্র 8টি tree-র পরে, তারপর মডেল noise-এর পেছনে ছুটতে শুরু করে;
   round 23-এ patience ফুরিয়ে যায়।
4. 0.3-এ সেরা round 63, validation MSE আরও কম (প্রায় 0.94)। 0.1-এ কাছাকাছি score (প্রায় 0.96) পেতে 191টি tree লাগে। ছোট
   পদক্ষেপে অনেক বেশি round লাগে; একটি সীমার নিচে তা আর লাভ দেয় না, শুধু সময় নেয়। এ কারণেই মানুষ মাঝারি একটি rate বেছে নিয়ে
   সংখ্যাটা early stopping-কে ঠিক করতে দেয়।
5. scikit-learn সংস্করণে `max_iter` কেবল একটি সর্বোচ্চ সীমা। `early_stopping=True` ভেতরে ভেতরে training রো থেকে
   `validation_fraction` অংশ আলাদা করে নেয় এবং `n_iter_no_change` round উন্নতি না হলে থামে; `n_iter_` জানায় কতগুলো tree বানানো
   হলো।
6. `HistGradientBoosting*` training-এর আগে প্রতিটি feature-কে সর্বোচ্চ 255টি bin-এ ভাগ করে, যা split খোঁজাকে খুব দ্রুত করে (কয়েক
   হাজারের বেশি রো হলে `GradientBoosting*`-এর বদলে এটি ব্যবহার করুন)। এটি `NaN` সরাসরি নেয় এবং pandas-এর `category` কলামকে
   one-hot encoding ছাড়াই categorical হিসেবে ধরে।

### scikit-learn-এর বাইরের বড় তিন library

| Library | কোথায় আলাদা | কখন বেছে নেবেন |
|---|---|---|
| **XGBoost** | Regularised objective (leaf weight-এ L1/L2, ন্যূনতম split gain-এর জন্য `gamma`), দ্রুত `hist` tree method, GPU সমর্থন | অনেক deployment অপশন সহ পরীক্ষিত একটি ডিফল্ট চাইলে |
| **LightGBM** | tree বাড়ায় **leaf-wise** (সবচেয়ে বেশি gain-এর leaf-টিই ভাগ করে), বড় ডেটায় খুব দ্রুত; `num_leaves` tune করুন | ডেটা বড় এবং training-এর গতি গুরুত্বপূর্ণ হলে |
| **CatBoost** | categorical feature-এর জন্য **ordered target statistics** এবং symmetric (oblivious) tree; শক্তিশালী ডিফল্ট | অনেক categorical কলাম, tune করার সময় কম হলে |

তিনটিই scikit-learn-সামঞ্জস্যপূর্ণ wrapper দেয় (`XGBRegressor`, `LGBMRegressor`, `CatBoostRegressor`), তাই অন্য যেকোনো
estimator-এর মতো pipeline ও cross-validation-এ বসে যায়।

## আরেকটি উদাহরণ

আসল ডেটায় ফাঁকা থাকে। `HistGradientBoosting*` সেগুলো পূরণ করে না: প্রতিটি split-এ সে **শেখে** missing value কোন পাশে যাবে। এই
উদাহরণ একটি split-এর জন্য সেটাই করে - কিছু বয়স অজানা থাকা অবস্থায় বয়স থেকে মাসিক খরচ predict করে।

```python
age = [22, 25, None, 31, 38, None, 45, 52]
spend = [20, 22, 61, 25, 55, 58, 60, 63]


def sse(values):
    mean = sum(values) / len(values)
    return sum((v - mean) ** 2 for v in values)


known = sorted({a for a in age if a is not None})
best = None
for low, high in zip(known, known[1:]):
    t = (low + high) / 2
    for side in ("left", "right"):                 # where should the missing ages go?
        left, right = [], []
        for a, s in zip(age, spend):
            goes_left = side == "left" if a is None else a <= t
            (left if goes_left else right).append(s)
        error = sse(left) + sse(right)
        if best is None or error < best[0]:
            best = (error, t, side, sum(left) / len(left), sum(right) / len(right))

error, t, side, left_value, right_value = best
print(f"split age <= {t}, missing go {side}, error {error:.1f}")
print(f"leaf values: {left_value:.2f} and {right_value:.2f}")
```

এখানে নতুন যা আছে:

* প্রতিটি সম্ভাব্য threshold **দুবার** চেষ্টা করা হয়: missing রো বামে রেখে এবং ডানে রেখে।
* প্রিন্ট হয় `split age <= 34.5, missing go right, error 49.9`: যাদের বয়স অজানা তারা বেশি বয়সের দলের মতো খরচ করে।
* দ্বিতীয় লাইন `leaf values: 22.33 and 59.40`।
* কোনো imputation লাগেনি। "missing" যদি তথ্য বহন করে, tree সেটি কাজে লাগায়; গড় বয়স দিয়ে পূরণ করলে সেই সংকেত চাপা পড়ে যেত।

## সাধারণ ভুলগুলো

* early stopping বা cross-validation না করে **আন্দাজে `n_estimators` ঠিক করা**।
* **early stopping-এর validation score-কে চূড়ান্ত ফলাফল হিসেবে রিপোর্ট করা।** সেটি tree-র সংখ্যা বাছতে ব্যবহার হয়েছে; আলাদা একটি
  test set রাখুন।
* এমন **ক্ষুদ্র ডেটায় early stopping** চালানো যেখানে validation split-এ মাত্র 20টি রো - curve এত noisy যে বিশ্বাস করা যায় না। এর
  বদলে cross-validation দিয়ে round-এর সংখ্যা বাছুন।
* **মৌলিক বিষয়ের আগেই দশটি hyperparameter tune করা।** বেশিরভাগ লাভ আসে learning rate, tree-র সংখ্যা ও tree-র আকার থেকে।
* যে library সরাসরি categorical feature সমর্থন করে তার জন্য **5,000 level-এর category one-hot encode করা**।
* সময়-ক্রমিক ডেটায় **validation split দিয়ে leakage**: validation রো অবশ্যই training রো-র *পরের* সময়ের হতে হবে, random ভাবে তোলা
  নয়।

## নিজে চেষ্টা করুন

1. validation loss `[10, 8, 7, 7.2, 7.1, 7.3]` এবং patience 2। কোন round-এ training থামবে আর কোন round সেরা?
   *Expected:* থামবে round `5`-এ, সেরা round `3`।
2. প্রতি round যদি বাকি error-এর `lr` অংশ দূর করে, তাহলে `lr = 0.5` ও `lr = 0.1`-এর জন্য `(1 - lr) ** n < 0.05` হয় এমন সবচেয়ে
   ছোট `n` বের করুন। *Expected:* `5` এবং `29`।
3. একটি মডেলের base `40`, learning rate `0.05`, আর চারটি tree একটি রো-র জন্য প্রত্যেকে `10` দেয়। prediction হিসাব করুন।
   *Expected:* `42.0`।

tree-র সংখ্যা ঠিক করুন validation ডেটায়, তারপর চূড়ান্ত score থেকে সেই ডেটাকে বাইরে রাখুন।

## ছোট অ্যাসাইনমেন্ট

সাধারণ পাইথনের উদাহরণটি `learning_rate 0.3`-এর জন্য `patience` মান 5, 15 ও 50 দিয়ে বাড়ান। প্রতিটির জন্য থামার round, সেরা round
ও সেরা validation MSE প্রিন্ট করুন। তারপর একইভাবে তৈরি 30টি নতুন পয়েন্টের আলাদা একটি **test** set যোগ করুন এবং মডেলের সেরা
round-এ test MSE রিপোর্ট করুন। কোন patience বেছে নেবেন ও কেন তা লিখুন।

## সারসংক্ষেপ

* learning rate ও tree-র সংখ্যার মধ্যে লেনদেন আছে: ছোট পদক্ষেপে বেশি tree লাগে এবং সাধারণত একটু ভালো generalise করে।
* early stopping একটি validation set ব্যবহার করে, `patience` round ধরে validation loss উন্নত না হলে থামে।
* থামানোর কাজে ব্যবহৃত validation set tuning-এরই অংশ - চূড়ান্ত score রিপোর্ট করুন স্পর্শ না করা test ডেটায়।
* আসল ডেটায় `GradientBoosting*`-এর চেয়ে `HistGradientBoosting*` বেছে নিন; XGBoost, LightGBM ও CatBoost চিনে রাখুন।
