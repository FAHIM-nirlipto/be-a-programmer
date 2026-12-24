---
id: ml-gradient-boosting-in-practice
title: "Gradient Boosting in Practice: Early Stopping, HistGradientBoosting and the Big Libraries"
module: ml-gradient-boosting
order: 2
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-gradient-boosting, ml-overfitting]
objectives:
  - Explain the trade-off between learning_rate and the number of trees.
  - Use a validation set and early stopping to choose the number of boosting rounds.
  - Train HistGradientBoostingRegressor/Classifier with early stopping, missing values and categorical features.
  - Compare XGBoost, LightGBM and CatBoost at a high level and know when each is worth trying.
challenges: [ml-gradient-boosting-ch-early-stopping]
projects: [ml-house-price-prediction]
quiz:
  - type: choice
    question: Training MSE keeps falling with every boosting round, but validation MSE starts rising after round 120. What does that mean?
    options:
      - "The model is underfitting; add more rounds"
      - "After about 120 rounds the new trees mostly fit noise in the training data - the model is overfitting, so keep about 120 trees"
      - "The validation set is broken because the two curves disagree"
      - "The learning rate is too small"
    answer: 1
    explanation: This is the classic overfitting picture. Early stopping watches the validation curve and stops near its minimum.
  - type: output
    question: A boosted model has a starting value of 50 and three trees whose outputs for one row are 20, 20 and 20. With learning_rate 0.1, what does this print?
    code: |
      base, lr = 50.0, 0.1
      tree_outputs = [20, 20, 20]
      pred = base
      for v in tree_outputs:
          pred += lr * v
      print(round(pred, 1))
    answer: "56.0"
    explanation: Each tree adds only 0.1 * 20 = 2, so three trees move the prediction from 50 to 56.
  - type: choice
    question: Which statement about HistGradientBoostingRegressor (scikit-learn 1.5+) is correct?
    options:
      - "It cannot handle missing values; you must impute first"
      - "It bins each feature into at most 255 buckets, which makes it much faster than GradientBoostingRegressor on large data, and it handles NaN natively"
      - "It is a random forest with a different name"
      - "It ignores the learning_rate parameter"
    answer: 1
    explanation: Histogram binning turns split finding into counting per bin. Missing values are sent to whichever side of each split works best during training.
  - type: choice
    question: Your validation set is also the set you report as the final score after choosing the number of trees with early stopping. What is the problem?
    options:
      - "None, early stopping is not tuning"
      - "The number of trees was chosen to look good on that set, so its score is optimistic; report on a separate test set"
      - "Early stopping only works with cross-validation"
      - "The model will have too few trees"
    answer: 1
    explanation: Early stopping is a form of tuning. The data used to decide when to stop is no longer an unbiased judge.
  - type: choice
    question: You have a dataset with many high-cardinality categorical columns (city, shop id, product code) and want a boosting library that handles them well with little preprocessing. Which one is designed for exactly that?
    options: ["CatBoost", "LinearRegression", "KMeans", "StandardScaler"]
    answer: 0
    explanation: CatBoost encodes categories with ordered target statistics that are built to avoid target leakage. LightGBM and HistGradientBoosting also support categorical features natively.
  - type: output
    question: What does this print?
    code: |
      losses = [9, 7, 6, 6.5, 6.2, 6.4, 5]
      best, wait = float("inf"), 0
      for i, loss in enumerate(losses, start=1):
          if loss < best:
              best, wait = loss, 0
          else:
              wait += 1
              if wait == 3:
                  break
      print(i, best)
    answer: "6 6"
    explanation: The best loss 6 comes at round 3. Rounds 4, 5 and 6 do not improve it, so training stops at round 6 and never reaches the 5 at round 7.
  - type: choice
    question: How does HistGradientBoosting decide where a row with a missing value goes at a split?
    options:
      - "It always sends it to the left child"
      - "During training it tries both sides and keeps the one with the better gain"
      - "It fills the value with 0 first"
      - "It drops the row"
    answer: 1
    explanation: The direction for missing values is learned separately at every split, so "missing" can carry information of its own.
exercise:
  prompt: >
    A trained boosted model is stored as a starting value, a learning rate and five stumps `(threshold, left value,
    right value)`. For each x in `[1, 4, 8]` print the **staged predictions** - the prediction after 0, 1, 2, ... 5
    trees, rounded to 2 decimals (this is what `staged_predict` does in scikit-learn). The starter forgets to scale
    each stump by the learning rate.
  language: python
  starter: |
    # A trained boosted model: starting value, learning rate and 5 stumps (threshold, left value, right value).
    base = 30.0
    learning_rate = 0.2
    stumps = [(5, -12.0, 15.0), (2, -8.0, 4.0), (7, -3.0, 9.0), (5, -2.5, 2.0), (3, 1.5, -1.0)]

    for x in [1, 4, 8]:
        pred = base
        staged = [pred]
        for t, left, right in stumps:
            pred += left if x <= t else right
            staged.append(round(pred, 2))
        print(f"x={x} staged {staged}")
  expectedOutput: |
    x=1 staged [30.0, 27.6, 26.0, 25.4, 24.9, 25.2]
    x=4 staged [30.0, 27.6, 28.4, 27.8, 27.3, 27.1]
    x=8 staged [30.0, 33.0, 33.8, 35.6, 36.0, 35.8]
  hint: "Every stump's output is multiplied by learning_rate before it is added: pred += learning_rate * (left if x <= t else right)."
  solution: |
    # A trained boosted model: starting value, learning rate and 5 stumps (threshold, left value, right value).
    base = 30.0
    learning_rate = 0.2
    stumps = [(5, -12.0, 15.0), (2, -8.0, 4.0), (7, -3.0, 9.0), (5, -2.5, 2.0), (3, 1.5, -1.0)]

    for x in [1, 4, 8]:
        pred = base
        staged = [pred]
        for t, left, right in stumps:
            pred += learning_rate * (left if x <= t else right)
            staged.append(round(pred, 2))
        print(f"x={x} staged {staged}")
---

## Why it matters

The previous lesson showed that boosting can drive the training error towards zero. That is exactly the danger:
after enough rounds the new trees are fitting noise. In real projects the two most important decisions for a
boosted model are **how big each step is** (`learning_rate`) and **how many steps to take** (`n_estimators` or
`max_iter`). Getting them right by hand is tedious; **early stopping** lets a validation set decide. You also need
to know which implementation to reach for - scikit-learn's classic `GradientBoosting*` is a teaching tool on large
data, while `HistGradientBoosting*`, XGBoost, LightGBM and CatBoost are what teams ship.

## The simple explanation

**Learning rate vs number of trees.** Each tree's output is multiplied by the learning rate, so a smaller rate means
smaller steps and more trees to reach the same fit. Small steps are a form of regularisation: the model approaches
the data gently and the validation curve usually has a wider, lower valley. The usual recipe: pick a fairly small
rate (0.05-0.1), then let early stopping find the number of trees.

**Early stopping.** Hold back part of the training data as a **validation set**. After every round, measure the
loss on it. Keep track of the best round so far. If the validation loss has not improved (by more than a tolerance
`tol`) for `patience` rounds in a row, stop and keep the model from the best round. Libraries name this
differently: `n_iter_no_change` in scikit-learn, `early_stopping_rounds` in XGBoost, an `early_stopping` callback
in LightGBM, `early_stopping_rounds` / `od_wait` in CatBoost.

One detail worth knowing: scikit-learn's estimators stop training at that point but keep **all** trees built so far
(`n_iter_` or `n_estimators_` tells you how many), whereas XGBoost and LightGBM remember the best iteration and use
it for prediction. The difference is only `patience` trees, but it explains small score differences.

**Other regularisation knobs:** `max_depth` / `max_leaf_nodes` (smaller trees), `min_samples_leaf` (leaves need
enough rows), `subsample` (each tree sees a random fraction of rows), and `l2_regularization` (shrinks leaf values).

## Real-world analogy

Think of reducing a sauce on the stove. Turn the heat to maximum (big learning rate) and it reduces fast but is easy
to burn; low heat (small learning rate) takes longer but you have a wide window in which it is perfect. Either way,
someone has to taste it regularly (the validation set) and take it off the stove once it stops getting better -
that is early stopping. Tasting from the same spoon you will serve to the guests, then telling them "it was
perfect", is the mistake of reporting the validation score as the final score.

## Visual explanation

```text
 loss
  |\
  | \   validation
  |  \__                    ____----
  |     \______      ___----
  |            ------          <- rises again: overfitting
  |  \                ^
  |   \  training     | best round (keep this many trees)
  |    \____          |<-- patience -->| stop here
  |         \_______________________________
  +------------------------------------------- boosting rounds
```

## Code example

Boosting with three learning rates on noisy data, with a validation set and early stopping (patience 15):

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

The production version with scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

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

## Step-by-step walkthrough

1. The plain-Python example splits 90 noisy points into 60 training and 30 validation rows. The validation rows
   are never used to fit a stump - they only judge.
2. In every round both the training and the validation predictions are updated with the same stump.
3. With `learning_rate 1.0` the best validation MSE (about 1.02) is reached after only 8 trees, and the model
   then starts chasing noise; patience runs out at round 23.
4. With 0.3 the best round is 63 with a lower validation MSE (about 0.94). With 0.1 it takes 191 trees to get a
   similar score (about 0.96). Smaller steps need many more rounds; below some point they stop paying off and only
   cost time. That is why people pick a moderate rate and let early stopping choose the count.
5. In the scikit-learn version, `max_iter` is just a ceiling. `early_stopping=True` carves `validation_fraction` of
   the training rows out internally and stops after `n_iter_no_change` rounds without improvement; `n_iter_`
   reports how many trees were built.
6. `HistGradientBoosting*` buckets every feature into at most 255 bins before training, which makes split search
   very fast (use it instead of `GradientBoosting*` once you have more than a few thousand rows). It accepts `NaN`
   directly and treats pandas `category` columns as categorical without one-hot encoding.

### The big three outside scikit-learn

| Library | What makes it different | Reach for it when |
|---|---|---|
| **XGBoost** | Regularised objective (L1/L2 on leaf weights, `gamma` for minimum split gain), fast `hist` tree method, GPU support | you want a battle-tested default with many deployment options |
| **LightGBM** | Grows trees **leaf-wise** (always splits the leaf with the largest gain), very fast on large data; tune `num_leaves` | data is large and training speed matters |
| **CatBoost** | **Ordered target statistics** for categorical features and symmetric (oblivious) trees; strong defaults | many categorical columns, little time to tune |

All three provide a scikit-learn-compatible wrapper (`XGBRegressor`, `LGBMRegressor`, `CatBoostRegressor`), so they
fit inside pipelines and cross-validation like any other estimator.

## Another worked example

Real data has holes. `HistGradientBoosting*` does not fill them: at every split it **learns** which side the missing
values should go to. This example does that for one split, predicting monthly spend from age when some ages are
unknown.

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

What is new here:

* Every candidate threshold is tried **twice**: with the missing rows on the left and on the right.
* It prints `split age <= 34.5, missing go right, error 49.9`: the people with unknown age spend like the older
  group.
* The second line is `leaf values: 22.33 and 59.40`.
* No imputation was needed. If "missing" is informative, the tree uses it; filling with the average age would have
  hidden that signal.

## Common mistakes

* **Fixing `n_estimators` by guesswork** instead of using early stopping or cross-validation.
* **Reporting the early-stopping validation score as the final result.** It was used to choose the number of trees;
  keep a separate test set.
* **Running early stopping on tiny data** where the validation split holds 20 rows - the curve is too noisy to
  trust. Use cross-validation to choose the number of rounds instead.
* **Tuning ten hyperparameters before the basics.** Learning rate, number of trees and tree size give most of the
  gain.
* **One-hot encoding a 5,000-level category** for a library that supports categorical features natively.
* **Leakage through the validation split** with time-ordered data: the validation rows must come *after* the
  training rows, not be sampled at random.

## Try it yourself

1. Validation losses are `[10, 8, 7, 7.2, 7.1, 7.3]` and patience is 2. At which round does training stop and
   which round is best? *Expected:* stop at round `5`, best round `3`.
2. If each round removes the fraction `lr` of the remaining error, find the smallest `n` with `(1 - lr) ** n < 0.05`
   for `lr = 0.5` and `lr = 0.1`. *Expected:* `5` and `29`.
3. A model has base `40`, learning rate `0.05` and four trees that each output `10` for a row. Compute the
   prediction. *Expected:* `42.0`.

Decide the number of trees on validation data, then leave that data out of the final score.

## Mini assignment

Extend the plain-Python example with `patience` values 5, 15 and 50 for `learning_rate 0.3`. For each, print the
stopping round, the best round and the best validation MSE. Then add a separate **test** set of 30 new points
generated the same way and report the test MSE of the model at its best round. Write down which patience you would
choose and why.

## Summary

* Learning rate and number of trees trade off: smaller steps need more trees and usually generalise a bit better.
* Early stopping uses a validation set to stop when the validation loss stops improving for `patience` rounds.
* The validation set used for stopping is part of tuning - report the final score on untouched test data.
* Prefer `HistGradientBoosting*` over `GradientBoosting*` on real data; know XGBoost, LightGBM and CatBoost.
