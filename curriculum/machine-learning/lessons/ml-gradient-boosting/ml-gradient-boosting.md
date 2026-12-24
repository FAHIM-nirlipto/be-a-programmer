---
id: ml-gradient-boosting
title: "Gradient Boosting: Small Trees That Fix Each Other's Mistakes"
module: ml-gradient-boosting
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-random-forest]
objectives:
  - Explain how boosting differs from bagging (random forests) and why it mainly reduces bias.
  - Build a gradient-boosted model in plain Python by fitting decision stumps to residuals.
  - Explain what the learning rate (shrinkage) does and how a boosted model makes a prediction.
  - Train GradientBoostingRegressor in scikit-learn and read its main hyperparameters.
challenges: [ml-gradient-boosting-ch-residual-rounds, ml-gradient-boosting-ch-stale-residuals]
projects: [ml-house-price-prediction]
quiz:
  - type: choice
    question: What is the key difference between bagging (random forest) and boosting?
    options:
      - "Bagging uses trees, boosting uses linear models"
      - "Bagging trains independent trees in parallel and averages them; boosting trains trees one after another, each one correcting the errors left by the trees before it"
      - "Boosting uses bootstrap samples, bagging does not"
      - "There is no difference, they are two names for the same algorithm"
    answer: 1
    explanation: A forest's trees never see each other. In boosting, tree number m is fitted to what trees 1..m-1 still get wrong, so the order matters and training is sequential.
  - type: output
    question: One boosting round with squared error. What does this print?
    code: |
      y = [10, 14, 18]
      pred = [14, 14, 14]
      residuals = [a - b for a, b in zip(y, pred)]
      pred = [p + 0.5 * r for p, r in zip(pred, residuals)]
      print(residuals, pred)
    answer: "[-4, 0, 4] [12.0, 14.0, 16.0]"
    explanation: The residuals are what is still wrong. Here the "tree" fits them perfectly, and the learning rate 0.5 moves each prediction only half of the way towards the truth.
  - type: choice
    question: Why are the trees in gradient boosting usually shallow (max_depth 2-5, or even depth-1 stumps)?
    options:
      - "Deep trees are not supported by scikit-learn"
      - "Each tree only needs to capture a little of the remaining error; many weak learners added together build the complex function, and shallow trees overfit less per step"
      - "Shallow trees make the model extrapolate beyond the training range"
      - "Shallow trees remove the need for a learning rate"
    answer: 1
    explanation: Boosting builds complexity by adding many small corrections. A deep tree per round would memorise noise very quickly.
  - type: choice
    question: You lower learning_rate from 0.1 to 0.01 and keep everything else the same. What usually happens?
    options:
      - "The model needs roughly 10 times more trees to reach a similar training fit, and often generalises a little better"
      - "The model trains 10 times faster"
      - "Nothing, learning_rate only matters for neural networks"
      - "The model can no longer overfit, whatever n_estimators is"
    answer: 0
    explanation: Each tree's contribution is multiplied by the learning rate, so smaller steps need more of them. Small steps are a form of regularisation, but with enough trees the model can still overfit.
  - type: output
    question: What does this print?
    code: |
      base, lr = 20.0, 0.5
      stumps = [(5, -4, 6), (3, -2, 2)]
      pred = base
      for t, left, right in stumps:
          pred += lr * (left if 4 <= t else right)
      print(pred)
    answer: "19.0"
    explanation: For x=4 the first stump takes its left value (-4) and the second its right value (2). Each is halved, so the prediction is 20 - 2 + 1 = 19.
  - type: choice
    question: With absolute error as the loss, what does each new tree try to predict?
    options:
      - "The squared residuals"
      - "The sign of the residual, which is the negative gradient of the absolute error"
      - "The original target again"
      - "The number of rows"
    answer: 1
    explanation: The gradient of |y - F| depends only on which side of y the prediction is, so the pseudo-residuals are +1 or -1. One huge outlier therefore cannot dominate.
exercise:
  prompt: >
    The starter runs 4 boosting rounds but the update line is wrong: it **replaces** the predictions with the
    scaled stump output instead of **adding** the stump's correction to the current predictions. Fix that one line
    so the training MSE goes down every round, and print the final predictions.
  language: python
  starter: |
    x = [1, 2, 3, 4, 5, 6]
    y = [3.0, 4.0, 8.0, 9.0, 10.0, 16.0]
    learning_rate = 0.5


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


    def mse(pred):
        return sum((a - b) ** 2 for a, b in zip(y, pred)) / len(y)


    pred = [sum(y) / len(y)] * len(y)
    for m in range(1, 5):
        residuals = [yi - pi for yi, pi in zip(y, pred)]
        t, lv, rv = fit_stump(x, residuals)
        pred = [learning_rate * (lv if xi <= t else rv) for xi in x]
        print(f"round {m}: split x <= {t}, train MSE {mse(pred):.3f}")
    print("predictions", [round(p, 2) for p in pred])
  expectedOutput: |
    round 1: split x <= 5, train MSE 9.406
    round 2: split x <= 2, train MSE 3.204
    round 3: split x <= 3, train MSE 1.402
    round 4: split x <= 4, train MSE 0.727
    predictions [4.42, 4.42, 7.47, 9.02, 10.03, 14.63]
  hint: "Each new prediction is the old prediction plus a small step: zip(pred, x) and compute p + learning_rate * (lv if xi <= t else rv)."
  solution: |
    x = [1, 2, 3, 4, 5, 6]
    y = [3.0, 4.0, 8.0, 9.0, 10.0, 16.0]
    learning_rate = 0.5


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


    def mse(pred):
        return sum((a - b) ** 2 for a, b in zip(y, pred)) / len(y)


    pred = [sum(y) / len(y)] * len(y)
    for m in range(1, 5):
        residuals = [yi - pi for yi, pi in zip(y, pred)]
        t, lv, rv = fit_stump(x, residuals)
        pred = [p + learning_rate * (lv if xi <= t else rv) for p, xi in zip(pred, x)]
        print(f"round {m}: split x <= {t}, train MSE {mse(pred):.3f}")
    print("predictions", [round(p, 2) for p in pred])
---

## Why it matters

If you look at the winning solutions of tabular-data competitions, or at the models behind many credit-risk,
pricing, ranking and fraud systems, you will find the same family again and again: **gradient-boosted trees**
(scikit-learn's `HistGradientBoosting*`, XGBoost, LightGBM, CatBoost). On structured data - rows and columns, not
images or text - they are usually the strongest model you can train without a GPU. They are also easy to misuse:
too many trees or too large a learning rate and they memorise noise. This lesson builds the idea from scratch so the
hyperparameters stop being magic numbers.

## The simple explanation

A random forest grows many deep trees **independently** and averages them. Boosting does the opposite: it grows
many **small** trees **one after another**, and every new tree is trained on the mistakes the current model still
makes.

For regression with squared error the recipe is:

1. Start with a constant prediction for every row - the mean of `y`.
2. Compute the **residuals**: `residual = y - current prediction`. They say "how far off are we, and in which
   direction".
3. Fit a small regression tree (often depth 1-3) that predicts the residuals from the features.
4. Add that tree's output to the model, scaled by a **learning rate** `ν` (nu, typically 0.05-0.1):
   `prediction = prediction + ν * tree(x)`.
5. Repeat steps 2-4 for `n_estimators` rounds.

The final model is a sum: `F(x) = mean + ν*tree1(x) + ν*tree2(x) + ... + ν*treeM(x)`.

Why "gradient"? For squared error, the residual is exactly the negative gradient of the loss with respect to the
prediction. For other losses (absolute error, log-loss for classification) the algorithm fits each tree to the
negative gradient, called the **pseudo-residuals**. For classification, the trees add up in log-odds space and a
sigmoid (or softmax) turns the sum into probabilities. Same idea, different loss.

Bagging mainly reduces **variance** (many noisy deep trees averaged). Boosting mainly reduces **bias** (many weak,
simple trees adding up to a strong, flexible model). That is why boosting uses shallow trees and why it can
overfit if you let it run too long.

## Real-world analogy

Imagine tuning a guitar string by ear. Your first guess is "about right". You listen, notice it is a little flat,
and turn the peg a small amount. You listen again - now slightly sharp - and turn it back a smaller amount. Each
adjustment responds to the error you hear *now*, and you never turn the peg the full distance at once because you
would overshoot. Residuals are what you hear, the small tree is the decision about which way to turn, and the
learning rate is how gently you turn the peg.

## Visual explanation

```text
 round 0   predict mean(y) = 22.0 for everybody           MSE 69.0
             |
             v   residuals = y - prediction
 round 1   stump: x <= 8 ? -4.17 : +12.50   (x 0.5)       MSE 29.9
             |
             v   new residuals (smaller)
 round 2   stump: x <= 5 ? -6.58 : +3.95    (x 0.5)       MSE 10.4
             |
            ...
 final     F(x) = 22.0 + 0.5*stump1(x) + 0.5*stump2(x) + ... + 0.5*stump5(x)
```

## Code example

Gradient boosting for regression, built from decision stumps (depth-1 trees). Flat size is in units of 10 m2, rent
in thousand taka:

```python
# flat size (10 m2 units) -> monthly rent (thousand taka)
x = [3, 4, 5, 6, 7, 8, 9, 10]
y = [12.0, 13.0, 15.0, 21.0, 22.0, 24.0, 33.0, 36.0]


def fit_stump(x, r):
    """Best single split of x for predicting r (least squared error)."""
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


learning_rate = 0.5
base = sum(y) / len(y)                      # round 0: predict the mean
pred = [base] * len(y)
stumps = []
print(f"start: predict {base:.2f} for everyone, train MSE {mse(y, pred):.3f}")

for m in range(1, 6):
    residuals = [yi - pi for yi, pi in zip(y, pred)]      # what is still wrong
    t, lv, rv = fit_stump(x, residuals)                    # a tiny tree learns the mistakes
    stumps.append((t, lv, rv))
    pred = [p + learning_rate * (lv if xi <= t else rv) for p, xi in zip(pred, x)]
    print(f"round {m}: split x <= {t}, left {lv:+.2f}, right {rv:+.2f}, train MSE {mse(y, pred):.3f}")


def predict(xi):
    return base + sum(learning_rate * (lv if xi <= t else rv) for t, lv, rv in stumps)


print("prediction for size 6.5:", round(predict(6.5), 2))
```

The same model in scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/house_prices.csv").dropna()
features = ["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km"]
X_train, X_test, y_train, y_test = train_test_split(df[features], df["price_k"],
                                                    test_size=0.2, random_state=42)

gbr = GradientBoostingRegressor(
    loss="squared_error",   # default; "absolute_error" or "huber" resist outliers
    n_estimators=300,       # number of trees (boosting rounds)
    learning_rate=0.05,     # shrinkage applied to every tree
    max_depth=3,            # shallow trees: the default
    subsample=0.8,          # < 1.0 = "stochastic gradient boosting", each tree sees 80% of rows
    random_state=42,
).fit(X_train, y_train)

print("test MAE:", round(mean_absolute_error(y_test, gbr.predict(X_test)), 1))
print(dict(zip(features, gbr.feature_importances_.round(3))))
```

## Step-by-step walkthrough

1. `base` is the mean rent, 22.0. Predicting the mean for everybody gives an MSE of 69.
2. In round 1 the residuals are large and positive for the big flats, so the best stump splits at `x <= 8`: the
   small flats need about -4.17, the two biggest about +12.50. Only half of that correction is applied
   (`learning_rate = 0.5`), and the MSE drops to about 29.9.
3. Round 2 fits a stump to the **new** residuals. The split moves to `x <= 5`, because that is now where most of
   the remaining error lives. Every round attacks whatever is left.
4. After five rounds the training MSE is about 1.1. `predict` simply replays the sum: start at the base and add
   `learning_rate * stump(x)` for every stored stump - this is exactly what `GradientBoostingRegressor.predict`
   does, with real trees instead of stumps.
5. In scikit-learn, `GradientBoostingRegressor` starts from the mean as well (for squared error), fits
   `n_estimators` trees of depth `max_depth`, and multiplies each one by `learning_rate`. With `subsample < 1.0`
   every tree is trained on a random fraction of the rows, which adds randomness and often helps generalisation.
6. Note what the loop never did: it never looked at a test set. Training MSE always keeps going down in boosting;
   whether the model *generalises* is the topic of the next lesson.

## Another worked example

The same loop can classify. Here the model predicts pass or fail from study hours. It adds up a raw score
(**log-odds**), turns it into a probability with the sigmoid, and fits each stump to `label - probability`.

```python
import math

hours = [1, 2, 3, 4, 5, 6, 7, 8]
passed = [0, 0, 0, 1, 0, 1, 1, 1]


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def fit_stump(x, r):
    best = None
    for t in sorted(set(x))[:-1]:
        sides = [[ri for xi, ri in zip(x, r) if xi <= t], [ri for xi, ri in zip(x, r) if xi > t]]
        means = [sum(s) / len(s) for s in sides]
        sse = sum((v - m) ** 2 for s, m in zip(sides, means) for v in s)
        if best is None or sse < best[0]:
            best = (sse, t, means[0], means[1])
    return best[1:]


score = [0.0] * len(hours)                    # log-odds 0 means probability 0.5
for m in range(1, 31):
    residuals = [y - sigmoid(s) for y, s in zip(passed, score)]
    t, left, right = fit_stump(hours, residuals)
    score = [s + 0.5 * (left if h <= t else right) for h, s in zip(hours, score)]
    if m in (1, 5, 30):
        loss = -sum(math.log(sigmoid(s) if y else 1 - sigmoid(s)) for y, s in zip(passed, score)) / len(hours)
        labels = [int(sigmoid(s) >= 0.5) for s in score]
        print(f"round {m}: split x <= {t}, log loss {loss:.3f}, labels {labels}")
```

What is new here:

* The **pseudo-residual** is `label - probability`: positive when the model is too low and negative when it is too
  high.
* The trees add up in log-odds space; the sigmoid is applied only to read a probability.
* The log loss printed after rounds 1, 5 and 30 falls from `0.623` to `0.445` and then to `0.238`.
* After round 1 the labels are `[0, 0, 0, 1, 1, 1, 1, 1]`. From round 5 on they are `[0, 0, 0, 0, 0, 1, 1, 1]`: the
  student who passed after 4 hours is still labelled fail, yet the log loss keeps improving because the
  probabilities keep changing.
* This version uses the plain mean of the residuals in each leaf. Real libraries choose better leaf values with a
  second-order step, but the idea is the same.

## Common mistakes

* **Treating `n_estimators` like in a random forest.** In a forest more trees almost never hurt. In boosting every
  extra tree fits the remaining error more closely - eventually that error is noise, and the model overfits.
* **Turning up `learning_rate` to "train faster"** without lowering `n_estimators`; big steps overshoot and overfit
  sooner. Change the two together.
* **Using deep trees** (`max_depth=10`) out of habit from forests. Start at 3.
* **Expecting extrapolation.** A sum of trees is still a step function; it predicts flat values beyond the range of
  the training data.
* **Comparing against a weak baseline only.** Always also train a plain linear model and a random forest; boosting
  is often better, but not always, and it costs more tuning.
* **Forgetting the residuals must be recomputed every round** when you implement it yourself - otherwise every tree
  learns the same thing again (try the debugging challenge).

## Try it yourself

1. For `y = [3, 5, 10]`, start from the mean and print the residuals. *Expected:* `[-3.0, -1.0, 4.0]`.
2. Suppose a stump predicts those residuals as `[-2.0, -2.0, 4.0]`. Update with learning rate `0.5`.
   *Expected:* predictions `[5.0, 5.0, 8.0]`.
3. Compute the MSE before and after that update. *Expected:* `8.667` before and `2.667` after (3 decimals).

After every round, print the error; a rising training error means a bug.

## Mini assignment

Change the code example so it records the training MSE for 30 rounds with `learning_rate` 1.0, 0.5 and 0.1. Print a
small table with the MSE after rounds 1, 5, 10 and 30 for each learning rate. Which one gets to an MSE below 2
first? Which curve is smoothest? Then write two sentences explaining why the training MSE alone cannot tell you
which learning rate is best.

## Summary

* Boosting trains small trees **sequentially**; each tree fits the residuals (negative gradients) of the current
  model.
* The prediction is the starting value plus the sum of all trees, each scaled by the learning rate.
* Bagging reduces variance; boosting reduces bias and therefore can overfit if it runs too long.
* Key knobs: `n_estimators`, `learning_rate` (tune them together), `max_depth`, `subsample`.
