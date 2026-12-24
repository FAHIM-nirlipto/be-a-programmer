---
id: ml-cross-validation
title: "Cross-Validation: Testing a Model More Than Once"
module: ml-cross-validation
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ml-evaluation]
objectives:
  - Explain why one train/test split gives a noisy estimate and how k-fold cross-validation helps.
  - Generate k-fold train/test indexes by hand.
  - Choose between KFold, StratifiedKFold, GroupKFold and TimeSeriesSplit.
  - Use a separate validation strategy for tuning so the final test score stays honest.
challenges: [ml-cross-validation-ch-kfold-indexes]
quiz:
  - type: choice
    question: In 5-fold cross-validation, how many times is each row used for testing?
    options: ["0", "Exactly once", "5 times", "It depends on the random seed"]
    answer: 1
    explanation: The data is split into 5 folds; each fold is the test set exactly once while the other 4 folds train the model.
  - type: output
    question: What does this print?
    code: |
      scores = [0.82, 0.78, 0.85, 0.80, 0.75]
      mean = sum(scores) / len(scores)
      print(round(mean, 3), round(max(scores) - min(scores), 2))
    answer: "0.8 0.1"
    explanation: The mean is 4.0 / 5 = 0.8. The 0.10 gap between best and worst fold shows how much a single split could have misled you.
  - type: choice
    question: You predict next month's sales from past months. Which splitter fits?
    options: ["KFold with shuffle=True", "StratifiedKFold", "TimeSeriesSplit", "LeaveOneOut"]
    answer: 2
    explanation: With time-ordered data the model must only train on the past and test on the future; shuffling would let it peek ahead.
  - type: choice
    question: A dataset has several rows per patient. Why use GroupKFold with groups=patient_id?
    options:
      - "It is faster"
      - "So the same patient never appears in both train and test, which would inflate scores"
      - "To balance classes"
      - "It is required by scikit-learn"
    answer: 1
    explanation: Rows from one patient are very similar. If some are in training and some in testing, the model partly recognises the patient instead of generalising.
  - type: output
    question: What does this print?
    code: |
      n, k = 14, 4
      sizes = [n // k + (1 if i < n % k else 0) for i in range(k)]
      print(sizes, sum(sizes))
    answer: "[4, 4, 3, 3] 14"
    explanation: 14 // 4 is 3 and the remainder is 2, so the first two folds get one extra row. Every row belongs to exactly one test fold.
  - type: choice
    question: Model A scores 0.81 +/- 0.06 and model B scores 0.82 +/- 0.07 in 5-fold CV. What is the sensible conclusion?
    options:
      - "B is clearly better"
      - "The difference is much smaller than the fold-to-fold spread, so these results do not separate the two; prefer the simpler or cheaper one, or gather more evidence"
      - "A is clearly better because its spread is smaller"
      - "Cross-validation failed"
    answer: 1
    explanation: A gap of 0.01 with a spread of about 0.06 can easily be noise. The standard deviation is reported exactly so that you do not over-read small differences.
exercise:
  prompt: >
    Run 3-fold cross-validation **without shuffling** for a baseline model that predicts the **mean of the training
    fold**. Folds are consecutive blocks of 3 rows. For each fold print `fold K MAE X` (rounded to 3), then
    `mean MAE M`. The starter cheats - it uses the mean of *all* rows, including the test fold. (Look at the result:
    the target is sorted, so unshuffled folds give very uneven scores - that is why KFold is usually shuffled.)
  language: python
  starter: |
    y = [10, 12, 14, 20, 22, 24, 30, 32, 34]
    k = 3
    size = len(y) // k
    maes = []
    overall = sum(y) / len(y)
    for fold in range(k):
        test = y[fold * size:(fold + 1) * size]
        mae = sum(abs(v - overall) for v in test) / len(test)
        maes.append(mae)
        print(f"fold {fold + 1} MAE {round(mae, 3)}")
    print("mean MAE", round(sum(maes) / k, 3))
  expectedOutput: |
    fold 1 MAE 15.0
    fold 2 MAE 1.333
    fold 3 MAE 15.0
    mean MAE 10.444
  hint: The training rows are everything except the test block - y[:start] + y[end:]. Compute the mean of those only.
  solution: |
    y = [10, 12, 14, 20, 22, 24, 30, 32, 34]
    k = 3
    size = len(y) // k
    maes = []
    for fold in range(k):
        start, end = fold * size, (fold + 1) * size
        test = y[start:end]
        train = y[:start] + y[end:]
        prediction = sum(train) / len(train)
        mae = sum(abs(v - prediction) for v in test) / len(test)
        maes.append(mae)
        print(f"fold {fold + 1} MAE {round(mae, 3)}")
    print("mean MAE", round(sum(maes) / k, 3))
---

## Why it matters

A single train/test split is one roll of the dice. With a few hundred rows, a lucky split can make a model look
5 points better than it is, and an unlucky one can make you throw away a good idea. **Cross-validation** (CV)
evaluates the model on several different splits and averages the results, giving a more reliable estimate and a
sense of how much it varies. It is the standard way to compare models and tune hyperparameters, and
`cross_val_score` / `GridSearchCV` are among the most used functions in scikit-learn.

## The simple explanation

**k-fold cross-validation:**

1. Split the (training) data into `k` roughly equal **folds** - typically 5 or 10.
2. For each fold: train on the other `k - 1` folds, test on this fold, record the score.
3. Report the **mean** and the **standard deviation** of the `k` scores.

Every row is tested exactly once, and every row is used for training `k - 1` times. The cost is training `k`
models instead of one.

When `n` does not divide evenly, scikit-learn's `KFold` makes the first `n % k` folds one row larger. Without
`shuffle=True` the folds are consecutive blocks, which is dangerous when the file is sorted (by date, by price, by
class) - always shuffle independent rows, with a `random_state`.

Pick the splitter that matches how the model will be used:

| Situation | Splitter |
|---|---|
| Independent rows, regression | `KFold(shuffle=True)` |
| Classification, especially imbalanced | `StratifiedKFold` - keeps class ratios equal in every fold |
| Several rows per person/shop/device | `GroupKFold` - a group never spans train and test |
| Time-ordered data | `TimeSeriesSplit` - always train on the past, test on the future |

**CV and the test set work together.** The usual professional workflow: hold out a final **test set** first; use
CV *on the training part* to compare models and tune hyperparameters; evaluate the single chosen model on the test
set **once**. If you tune on the test set, it stops being an honest estimate.

## Real-world analogy

To judge a new cook, you would not taste just one dish - it might be the one they practised. You ask them to cook
five different dishes on five days and average your ratings. If the ratings swing from 3/10 to 9/10, you also
learned something important: they are inconsistent. Cross-validation is the five-day tasting.

## Visual explanation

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

## Code example

k-fold indexes, shuffled and stratified, by hand:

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

With scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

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

## Step-by-step walkthrough

1. `kfold_indices` computes fold sizes the way scikit-learn does - 10 rows in 3 folds gives sizes 4, 3, 3.
2. Each fold's test block is taken in order; the training rows are everything else. Shuffling first (with a seed)
   breaks any ordering in the file.
3. `stratified_folds` deals the members of each class round-robin into the folds, so each fold gets one of the
   three positives. A plain unshuffled split could put all three in one fold, making the other folds' recall
   undefined.
4. In scikit-learn, the scaler lives *inside* a pipeline, so `cross_val_score` refits it on each fold's training
   part - no leakage across folds.
5. `scoring="f1"` matches the imbalanced target; the mean and std across folds are reported together.
6. The test set is not touched during the comparison. It is used once at the end, for the chosen model.

## Another worked example

The first example chose rows one by one. Here every patient has **three** rows that look almost the same, and the
"model" simply copies the label of the most similar training row. We score it twice: once splitting by row, once
keeping each patient together - the job `GroupKFold` does.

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

What is new here:

* The labels are pure chance, so an honest score should be nowhere near perfect.
* `split by row:     1.0` - `i % 3` puts the three rows of one patient into three different folds, so the model
  always finds a twin of the test row in training.
* `split by patient: 0.5` - `r[0] % 3` sends all rows of a patient into the same fold. Now the model must handle
  someone it has never seen, and it can do no better than a coin flip - which is the truth about this data.
* The data and the model are identical in both runs; only the splitter changed. The splitter is part of the
  experiment, not a detail.

## Common mistakes

* **Preprocessing the whole dataset before CV** (scaling, imputing, selecting features) - leaks information
  between folds. Put preprocessing in a pipeline.
* **Shuffling time series**, which lets the model learn from the future.
* **Ignoring groups** - duplicate customers or patients across folds inflate scores.
* **Reporting only the mean** without the spread.
* **Using CV scores from tuning as the final result**; after picking the best of many settings, the CV score is
  slightly optimistic. Confirm on the untouched test set.
* **Too many folds on big data** - 5 folds are usually enough; leave-one-out is expensive and noisy.

## Try it yourself

Three short drills. Use `kfold_indices` from the code example where it helps.

1. **Fold sizes.** How large are the test folds when 23 rows are split into 5 folds? *Expected:* `5 5 5 4 4`.
2. **Time-series splits.** For 6 months, always train on all months before the test month and start testing at
   month 4. Print each train/test pair. *Expected:* `[1, 2, 3] [4]`, `[1, 2, 3, 4] [5]`, `[1, 2, 3, 4, 5] [6]`.
3. **Mean and spread.** For the fold scores `[0.90, 0.70, 0.80, 0.60, 1.00]` print the mean and the population
   standard deviation, rounded to 3 decimals. *Expected:* `0.8` and `0.141`.

Before you trust any score, ask one question: could something in the training folds give away the test fold?

## Mini assignment

Implement 5-fold CV by hand for the least-squares regression from the regression lesson on
`datasets/ml/house_prices.csv` (`price_k ~ area_sqft`). Run it once without shuffling and once with
`random.Random(42)` shuffling, and print the MAE per fold, the mean and the standard deviation for both. Explain
why the two results differ (hint: check whether the file has any order).

## Summary

* One split is one noisy estimate; k-fold CV averages k estimates and shows their spread.
* Every row is tested once; fold sizes differ by at most one.
* Shuffle independent rows; use stratified, group or time-series splits when the data demands it.
* Tune with CV on the training data, then test the final model once on the held-out test set.
