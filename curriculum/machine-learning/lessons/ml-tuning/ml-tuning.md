---
id: ml-tuning
title: "Hyperparameter Tuning: Searching Settings Without Fooling Yourself"
module: ml-tuning
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ml-pipelines, ml-cross-validation]
objectives:
  - Tell model parameters (learned) apart from hyperparameters (chosen by you).
  - Run a grid search with cross-validation by hand and pick the best setting.
  - Choose between grid search, random search and Bayesian optimisation for a given budget.
  - Use GridSearchCV and RandomizedSearchCV on a whole Pipeline and keep the test set untouched.
  - Explain nested cross-validation and when you need it.
challenges: [ml-tuning-ch-param-grid, ml-tuning-ch-best-params, ml-tuning-ch-test-set-peeking]
projects: [ml-classification-pipeline]
quiz:
  - type: choice
    question: Which of these is a hyperparameter rather than a learned parameter?
    options:
      - "The coefficients of a linear regression"
      - "The thresholds chosen inside a fitted decision tree"
      - "max_depth of a decision tree"
      - "The cluster centres found by k-means"
    answer: 2
    explanation: You choose max_depth before training. Coefficients, split thresholds and centres are learned from the data by fit().
  - type: output
    question: How many candidates does this grid have, and how many fits does GridSearchCV(cv=5, refit=True) run in total?
    code: |
      grid = {"max_depth": [3, 5, None], "learning_rate": [0.1, 0.05]}
      n = 1
      for values in grid.values():
          n *= len(values)
      print(n, n * 5 + 1)
    answer: "6 31"
    explanation: 3 x 2 = 6 combinations, each fitted once per fold (30 fits), plus one final refit of the best setting on all the training data.
  - type: choice
    question: You have a budget of 20 model fits and 6 hyperparameters, of which only 2 really matter (you do not know which). Why does random search usually beat grid search here?
    options:
      - "Random search uses a smarter model"
      - "A grid with 20 points can try only 1-2 values per hyperparameter, while 20 random points try 20 different values of every hyperparameter, including the important ones"
      - "Grid search cannot use cross-validation"
      - "Random search never overfits the validation data"
    answer: 1
    explanation: Grids waste many fits varying parameters that do not matter. Random sampling spreads the budget over many distinct values of each dimension.
  - type: output
    question: Which setting wins on mean cross-validation score?
    code: |
      scores = {"C=0.1": [0.80, 0.84], "C=1": [0.86, 0.82], "C=10": [0.83, 0.79]}
      best = max(scores, key=lambda k: sum(scores[k]) / len(scores[k]))
      print(best)
    answer: "C=1"
    explanation: The means are 0.82, 0.84 and 0.81. Selection is by the mean over folds, not by the single best fold.
  - type: choice
    question: GridSearchCV reports best_score_ = 0.91. Why is that number usually a little optimistic as an estimate of performance on new data?
    options:
      - "Because GridSearchCV has a bug"
      - "Because the winning setting was chosen as the maximum of many noisy CV scores, so some of its advantage is luck; an untouched test set (or nested CV) gives an unbiased estimate"
      - "Because cross-validation always underestimates"
      - "It is not optimistic; it is exactly the test score"
    answer: 1
    explanation: Picking the maximum of many noisy estimates favours candidates that got lucky on these folds. This is the reason for a separate test set or nested cross-validation.
  - type: output
    question: Successive halving starts with 16 candidates. What does this print?
    code: |
      n, budget, spent = 16, 1, 0
      while n > 1:
          spent += n * budget
          n //= 2
          budget *= 2
      print(spent, budget)
    answer: "64 16"
    explanation: Each of the 4 rounds costs 16 units (16x1, 8x2, 4x4, 2x8), 64 in total. Running all 16 candidates with a budget of 8 would cost 128.
  - type: choice
    question: In a random search the best value of C is the largest value the range allows. What should you do?
    options:
      - "Accept it, the search is finished"
      - "Widen the range beyond that edge and search again around it, because the true optimum may lie outside"
      - "Switch the metric"
      - "Tune on the test set"
    answer: 1
    explanation: A winner on the boundary is a sign that the search space was cut too early.
exercise:
  prompt: >
    Random search for a boosting model: draw 20 trials, each with a `learning_rate` between 0.001 and 0.3 and a
    `max_depth` from 2 to 8 (inclusive). Learning rates must be sampled on a **log scale** - uniformly in
    `log10(lr)` - so that 0.001-0.01 gets as many trials as 0.03-0.3. Draw the learning rate first, then the depth,
    in every trial. Print the first five trials and how many trials have a learning rate below 0.01. The starter
    samples on a linear scale and almost never tries a small rate.
  language: python
  starter: |
    import math
    import random

    rng = random.Random(3)
    low, high = 0.001, 0.3
    trials = []
    for i in range(1, 21):
        learning_rate = rng.uniform(low, high)
        max_depth = rng.randint(2, 8)
        trials.append((learning_rate, max_depth))
        if i <= 5:
            print(f"trial {i}: learning_rate {learning_rate:.4f} max_depth {max_depth}")

    small = sum(1 for lr, _ in trials if lr < 0.01)
    print(f"trials with learning_rate below 0.01: {small} of {len(trials)}")
  expectedOutput: |
    trial 1: learning_rate 0.0039 max_depth 6
    trial 2: learning_rate 0.0021 max_depth 6
    trial 3: learning_rate 0.0149 max_depth 6
    trial 4: learning_rate 0.0015 max_depth 2
    trial 5: learning_rate 0.1783 max_depth 5
    trials with learning_rate below 0.01: 11 of 20
  hint: "Sample the exponent, not the value: 10 ** rng.uniform(math.log10(low), math.log10(high))."
  solution: |
    import math
    import random

    rng = random.Random(3)
    low, high = 0.001, 0.3
    trials = []
    for i in range(1, 21):
        learning_rate = 10 ** rng.uniform(math.log10(low), math.log10(high))
        max_depth = rng.randint(2, 8)
        trials.append((learning_rate, max_depth))
        if i <= 5:
            print(f"trial {i}: learning_rate {learning_rate:.4f} max_depth {max_depth}")

    small = sum(1 for lr, _ in trials if lr < 0.01)
    print(f"trials with learning_rate below 0.01: {small} of {len(trials)}")
---

## Why it matters

Almost every model has settings you must choose before training: the depth of a tree, the number of neighbours,
the strength of regularisation, the learning rate of a boosted model. The defaults are reasonable, but the best
values depend on your data, and the difference between default and tuned can be several points of accuracy or a
large drop in error. Tuning is also where honest projects quietly become dishonest: try enough settings against
the same data and one of them will look great by luck.

## The simple explanation

**Parameters vs hyperparameters.** *Parameters* are learned by `fit()` from the data - linear-regression
coefficients, the split thresholds of a tree, k-means centres (scikit-learn stores them with a trailing underscore,
like `coef_`). *Hyperparameters* are chosen by you and passed to the constructor - `max_depth`, `n_neighbors`,
`C`, `alpha`, `learning_rate`. Tuning means searching for good hyperparameters.

**How to judge a setting.** Never by training score (it rewards overfitting) and never by the test set (it would
stop being a test). Use cross-validation on the training data: the **mean** score across folds is the selection
criterion. The test set is used **once**, at the very end, on the chosen model.

**How to search:**

* **Grid search** tries every combination of listed values. Simple and exhaustive, but the number of fits
  multiplies: 4 values for each of 5 hyperparameters is 4^5 = 1,024 candidates, times 5 folds.
* **Random search** samples a fixed number of combinations from ranges or distributions. For the same budget it
  tries many more distinct values of each hyperparameter, which matters because usually only a few of them really
  matter. Sample scale-like parameters (learning rate, `C`, `alpha`) on a **log scale**.
* **Bayesian optimisation** (Optuna, scikit-optimize, Hyperopt) builds a model of "which regions scored well" from
  past trials and proposes promising new points; Optuna's default sampler is TPE. It also supports **pruning** -
  stopping hopeless trials early. Worth it when each fit is expensive.
* **Successive halving** (`HalvingRandomSearchCV`, experimental in scikit-learn) gives many candidates a small
  budget and only the best a bigger one.

**Nested cross-validation.** `best_score_` is the maximum of many noisy CV scores, so it is slightly optimistic.
When you have too little data for a separate test set, wrap the whole search in an outer CV loop: each outer fold
runs its own inner search on its training part and is scored on its held-out part. The outer scores estimate the
performance of *the whole tuning procedure*.

**Budget.** Decide up front how many fits you can afford, start coarse, then narrow around the best region. Tune
the few hyperparameters that matter most first.

## Real-world analogy

Choosing the best recipe for a cooking competition. Your family tastes every variation (cross-validation on
training data) and you pick the dish they like best on average across several dinners, not the one that got a
single lucky compliment. The judges (the test set) taste only the final dish, once. Letting the judges taste ten
versions and then saying "the judges loved it" is peeking - you tuned the recipe to these judges, not to judges in
general.

## Visual explanation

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

## Code example

Grid search with 5-fold cross-validation, written by hand for a k-nearest-neighbours classifier:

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

The scikit-learn way - search over a whole pipeline (run locally,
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

## Step-by-step walkthrough

1. The data is split once: 90 training rows and 30 test rows. The test rows play no part in the search.
2. `cv_score` runs 5-fold CV **inside the training rows** and returns the mean accuracy for one setting.
3. The grid has 4 x 2 = 8 candidates, so the search runs 40 fits. `n_neighbors=1` scores 0.800 - it memorises
   noise - while 5 neighbours with Manhattan distance (`p=1`) reaches 0.878.
4. Only after choosing do we touch the test set, once. Its accuracy (0.933) is higher than the CV estimate - with
   only 30 test rows, a few lucky rows move the score a lot. That is normal noise, not a reason to retune.
5. In scikit-learn, the search object wraps the whole pipeline, and hyperparameters of a step are addressed as
   `step__param`. With `refit=True` (default) the best setting is refitted on all of `X_train`, so `search.predict`
   and `search.score` use that final model. `cv_results_` holds the mean, standard deviation and rank of every
   candidate; on equal mean scores the candidate listed first wins.
6. `loguniform(1e-3, 0.3)` spreads samples evenly over orders of magnitude - the scikit-learn version of the
   exercise below. Passing `grid` to `cross_val_score` is nested CV: an inner search runs inside each outer fold.

## Another worked example

Grid search gave every candidate the same budget. **Successive halving** is thriftier: try many settings cheaply,
keep the best half, give the survivors twice the budget and repeat. Here a "training run" is a short gradient
descent, the setting is the learning rate and the budget is the number of steps.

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

What is new here:

* Three rounds: 8 candidates with 10 steps, 4 with 20, 2 with 40, so `total steps spent 240`. Giving all eight the
  full 40 steps would cost 320.
* A rate that is far too large makes the loss explode and is thrown out in the first round - no more time is
  wasted on it.
* The risk: a setting that starts slowly but finishes best can be eliminated early. Halving suits cases where
  early performance is a fair preview of final performance.
* In a real project the score is a validation score, never the training loss used in this toy.

## Common mistakes

* **Tuning on the test set** - choosing the setting with the best test score and then reporting that score. It is
  no longer a test (try the debugging challenge).
* **Preprocessing outside the searched pipeline**, so scaling or feature selection leaks across CV folds.
* **Picking the best single fold** instead of the best mean, or ignoring the standard deviation when two candidates
  are within noise of each other.
* **Huge grids** that multiply into thousands of fits for parameters that barely matter; use random search and a
  budget.
* **Linear ranges for scale parameters** (`C` from 0.001 to 1000 in equal steps) - almost all samples land at the
  top of the range.
* **Re-tuning after every test-set look.** Each look leaks a little; after a few rounds the test set is just
  another validation set.

## Try it yourself

Three short drills. Count before you run.

1. **Price of a grid.** A grid has 5 values of `max_depth`, 4 of `learning_rate` and 3 of `max_leaf_nodes`, with
   5-fold CV and a final refit. How many fits? *Expected:* `301`.
2. **A log scale.** Print `10 ** e` for `e` in `[-3, -2, -1, 0]`. How are neighbouring values related?
   *Expected:* `0.001 0.01 0.1 1`, each ten times the one before.
3. **A third hyperparameter.** In the first code example, let `predict` optionally weigh each neighbour's vote by
   `1 / (distance + 0.001)` and add `weighted` (False or True) to the grid. *Expected:* 16 candidates and 80 fits.

Write down your budget and your search space before you start; it stops you from searching until luck agrees.

## Mini assignment

Extend the plain-Python grid search with **random search**: draw 8 candidates with `random.Random(0)`,
`n_neighbors` from 1..40 and `p` from {1, 2}, and compare the best CV score with the 8-candidate grid. Then wrap
the whole search in a 3-fold outer loop (nested CV) and report the mean outer score.

## Summary

* Parameters are learned by `fit`; hyperparameters are chosen by you and tuned.
* Select by **mean cross-validation score on the training data**; use the test set once, at the end.
* Grid search for a few small, discrete choices; random search (log scale for rates) for larger spaces; Bayesian
  optimisation when fits are expensive.
* Search over the whole `Pipeline` with `GridSearchCV` / `RandomizedSearchCV` and `step__param` names.
* `best_score_` is slightly optimistic; nested CV or an untouched test set gives the honest estimate.
