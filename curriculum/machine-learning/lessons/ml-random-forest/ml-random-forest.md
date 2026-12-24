---
id: ml-random-forest
title: "Random Forests: Many Trees, One Better Answer"
module: ml-random-forest
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ml-decision-trees]
objectives:
  - Explain bagging - bootstrap samples plus voting - and why it reduces variance.
  - Generate bootstrap samples and out-of-bag rows with a seeded random generator.
  - Combine tree predictions with majority vote (classification) or averaging (regression).
  - Tune the key RandomForest hyperparameters and read feature importances carefully.
challenges: [ml-random-forest-ch-oob-accuracy, ml-random-forest-ch-overfit-importance]
projects: [ml-classification-pipeline]
quiz:
  - type: choice
    question: What is a bootstrap sample of n rows?
    options:
      - "The first n/2 rows"
      - "n rows drawn at random WITH replacement - some rows repeat, some are left out"
      - "n rows drawn without replacement, i.e. a shuffle"
      - "Only the rows the model got wrong"
    answer: 1
    explanation: Drawing with replacement makes each tree see a slightly different dataset. About 37% of rows are left out of each sample.
  - type: output
    question: What does this print?
    code: |
      from collections import Counter
      votes = ["spam", "ham", "spam", "spam", "ham"]
      print(Counter(votes).most_common(1)[0][0])
    answer: "spam"
    explanation: Three of the five trees voted spam, so the majority vote is spam.
  - type: choice
    question: Why does a random forest also pick a random subset of features at each split (max_features)?
    options:
      - "To run faster only"
      - "So trees are less alike; averaging very different trees removes more of their individual errors"
      - "Because trees cannot use all features"
      - "To make the forest deterministic"
    answer: 1
    explanation: If one feature is very strong, every tree would split on it first and the trees would be near-copies. Random feature subsets decorrelate them.
  - type: choice
    question: What are out-of-bag (OOB) rows useful for?
    options:
      - "Nothing, they are discarded"
      - "Estimating test performance - each row is scored only by trees that never saw it"
      - "Training the last tree"
      - "Scaling features"
    answer: 1
    explanation: With oob_score=True scikit-learn gives a free validation estimate without a separate hold-out set.
  - type: output
    question: What does this print?
    code: |
      n = 100
      print(round((1 - 1 / n) ** n, 3))
    answer: "0.366"
    explanation: This is the chance that one row is never drawn in n draws with replacement. It is why about 37% of rows are out-of-bag for each tree.
  - type: choice
    question: A forest has 500 trees, but all of them were trained on the same rows with the same features and settings, with no randomness. How does it compare with one of those trees?
    options:
      - "It is 500 times more accurate"
      - "It gives the same predictions, because identical errors do not cancel"
      - "It cannot overfit"
      - "It can now extrapolate"
    answer: 1
    explanation: Averaging helps only when the trees differ. Bootstrap rows and random feature subsets create that difference.
exercise:
  prompt: >
    Build the two ingredients of a random forest. (1) For 3 trees, draw a **bootstrap sample** of 6 row indexes
    **with replacement** using `rng.randrange(6)` six times, and print `tree K sample [...] oob [...]` (the sample
    sorted; oob = indexes never drawn, sorted). Use `rng = random.Random(7)`. (2) Combine the trees' predictions for 4
    new rows by **majority vote** and print `final [...]`. The starter shuffles without replacement and trusts only
    the first tree.
  language: python
  starter: |
    import random

    rng = random.Random(7)
    for k in range(1, 4):
        sample = rng.sample(range(6), 6)
        oob = sorted(set(range(6)) - set(sample))
        print(f"tree {k} sample {sorted(sample)} oob {oob}")

    tree_predictions = [
        [0, 1, 0, 0],   # tree 1
        [0, 0, 1, 1],   # tree 2
        [1, 1, 1, 0],   # tree 3
    ]
    print("final", tree_predictions[0])
  expectedOutput: |
    tree 1 sample [0, 0, 1, 2, 3, 5] oob [4]
    tree 2 sample [0, 0, 2, 4, 4, 4] oob [1, 3, 5]
    tree 3 sample [0, 0, 0, 1, 3, 3] oob [2, 4, 5]
    final [0, 1, 1, 0]
  hint: "Sampling with replacement: [rng.randrange(6) for _ in range(6)]. For the vote, zip(*tree_predictions) gives the votes for each row; pick the value that appears most often."
  solution: |
    import random
    from collections import Counter

    rng = random.Random(7)
    for k in range(1, 4):
        sample = [rng.randrange(6) for _ in range(6)]
        oob = sorted(set(range(6)) - set(sample))
        print(f"tree {k} sample {sorted(sample)} oob {oob}")

    tree_predictions = [
        [0, 1, 0, 0],   # tree 1
        [0, 0, 1, 1],   # tree 2
        [1, 1, 1, 0],   # tree 3
    ]
    final = [Counter(votes).most_common(1)[0][0] for votes in zip(*tree_predictions)]
    print("final", final)
---

## Why it matters

A single decision tree is easy to read but jumpy: change a few training rows and you may get a different tree with
different predictions. A **random forest** grows hundreds of slightly different trees and lets them vote. The
result is one of the most reliable "first serious model" choices for tabular data: it handles numbers and
categories, needs little tuning, rarely overfits badly, works without scaling and gives a useful feature-importance
ranking. Many production systems for credit scoring, churn and fraud started (and some stayed) as random forests.

## The simple explanation

A random forest is **bagging** (bootstrap aggregating) of decision trees, plus extra randomness:

1. **Bootstrap:** for each tree, draw `n` rows *with replacement* from the `n` training rows. Some rows appear
   twice or more, about 37% do not appear at all - those are the tree's **out-of-bag** (OOB) rows.
2. **Random features:** at every split, the tree only considers a random subset of features (`max_features`,
   default `"sqrt"` of the number of features for classifiers).
3. **Grow deep trees** on these samples - each tree alone overfits in its own direction.
4. **Aggregate:** classification uses a majority vote (scikit-learn actually averages the trees' class
   probabilities); regression averages the predictions.

Why does it work? Each tree makes errors, but because the trees are trained on different rows and features, their
errors are partly independent. Averaging cancels much of the random part of the error (**variance**) while keeping
the trees' ability to capture complex patterns (low **bias**).

Important hyperparameters in scikit-learn's `RandomForestClassifier` / `RandomForestRegressor`:

* `n_estimators` - number of trees (more is better up to a plateau; cost grows linearly). Default 100.
* `max_depth`, `min_samples_leaf` - limit individual trees if the forest still overfits.
* `max_features` - how many features each split may consider.
* `oob_score=True` - free validation estimate from OOB rows.
* `n_jobs=-1` - use all CPU cores; `random_state` - reproducibility.

## Real-world analogy

Asking one friend to estimate the weight of a cow at a fair can be way off. Ask 500 people and average their
guesses, and the average is often remarkably close - as long as people guess independently. If they all copy the
loudest person, averaging does not help. Bootstrap rows and random features are how the forest keeps its trees
"thinking independently".

## Visual explanation

```text
 training rows 0..5
   |
   +--> bootstrap [0,0,1,2,3,5]  oob {4}      --> tree 1 --> 1
   |
   +--> bootstrap [0,0,2,4,4,4]  oob {1,3,5}  --> tree 2 --> 0     majority vote --> 1
   |
   +--> bootstrap [0,0,0,1,3,3]  oob {2,4,5}  --> tree 3 --> 1
        (each split also sees only a random subset of features)
```

## Code example

A mini forest of decision stumps (depth-1 trees) built from scratch:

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

With scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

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

## Step-by-step walkthrough

1. Each of the 25 stumps gets its own bootstrap sample of 16 row indexes drawn with replacement.
2. `rng.sample([0, 1], 1)` picks one random feature for that stump - an extreme version of `max_features`.
3. `fit_stump` finds the best single threshold on the allowed feature, remembering the majority label on each
   side.
4. `predict_forest` asks all 25 stumps and returns the most common answer. A single stump is a weak, very simple
   model; the vote of many varied stumps is usually better, which is the whole idea of ensembles.
5. In scikit-learn, `oob_score_` estimates accuracy from rows each tree did not see - compare it with the test
   score; they should be close.
6. `feature_importances_` (impurity-based) is computed on training data and favours high-cardinality features;
   `permutation_importance` on the test set measures how much the score drops when a feature is shuffled, which is
   usually more trustworthy.

## Another worked example

Forests also predict numbers, by **averaging**. This example builds 200 regression stumps on bootstrap samples of
a delivery-time table and compares their answers with those of one stump.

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

What is new here:

* `rng.choice(rows)` called once per row is another way to draw a **bootstrap sample**.
* Each tree returns a number, and the forest returns their mean, not a vote.
* One stump knows only two values, so it prints `one_stump=15.3` for 2 km and `one_stump=35.8` for 4, 5 and 7 km.
* The forest thresholds differ from tree to tree, so the average rises step by step: `forest=18.9`, `30.9`, `34.3`
  and `37.3` for 2, 4, 5 and 7 km.
* The averaged curve is smoother than any single tree, but it still cannot go beyond the training values.

## Common mistakes

* **Too few trees** (10 or 20) and unstable results; start with a few hundred.
* **Expecting extrapolation** - like single trees, forests cannot predict beyond the training target range.
* **Trusting impurity importances blindly**; confirm with permutation importance.
* **Huge forests in production** without checking model size and latency; `max_depth` and `n_estimators` both
  matter.
* **Forgetting `random_state`**, then wondering why scores change on every run.
* **Using a forest as an excuse to skip feature engineering and leakage checks** - it will happily learn leaked
  answers too.

## Try it yourself

1. Three trees predict `10`, `12` and `17` for one house. *Expected:* the forest predicts `13.0`.
2. Three trees predict `[1, 0, 1]`, `[1, 1, 0]` and `[0, 0, 1]` for three rows. Take the majority vote per row.
   *Expected:* `[1, 0, 1]`.
3. Compute `(1 - 1/n) ** n` for `n = 10` and `n = 1000`. *Expected:* `0.349` and `0.368`.

Ask of every ensemble: how different are its members?

## Mini assignment

Extend the from-scratch forest so each tree is a depth-2 tree (reuse `build` from the decision-tree lesson) and
compute the **OOB accuracy**: for each row, collect votes only from trees whose bootstrap sample did not include
it. Compare OOB accuracy for 5, 25 and 100 trees on 100 rows of `datasets/ml/student_performance.csv`.

## Summary

* A random forest = many decision trees on bootstrap samples with random feature subsets, combined by voting or
  averaging.
* Bagging reduces variance: individual trees overfit in different directions and cancel out.
* OOB rows give a free validation estimate.
* Tune `n_estimators`, `max_features`, `max_depth`/`min_samples_leaf`; check importances with permutation
  importance.
