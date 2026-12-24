---
id: ml-feature-selection
title: "Feature Selection: Keeping the Columns That Earn Their Place"
module: ml-feature-selection
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ml-cross-validation, ml-overfitting]
objectives:
  - Explain why removing features can make a model better, cheaper and easier to trust.
  - Apply filter methods (variance threshold, correlation, mutual information) and know their blind spots.
  - Describe wrapper (RFE, forward selection) and embedded (L1/Lasso, tree importances) methods.
  - Measure permutation importance and explain why it beats impurity importance for interpretation.
  - Keep feature selection inside cross-validation so it does not leak.
challenges: [ml-feature-selection-ch-variance-threshold, ml-feature-selection-ch-drop-correlated, ml-feature-selection-ch-select-inside-cv]
projects: [ml-house-price-prediction]
quiz:
  - type: output
    question: VarianceThreshold keeps a feature only if its variance is strictly greater than the threshold. What does this print?
    code: |
      col = [1, 1, 1, 0]
      m = sum(col) / len(col)
      var = sum((v - m) ** 2 for v in col) / len(col)
      print(round(var, 4), var > 0.2)
    answer: "0.1875 False"
    explanation: The mean is 0.75 and the population variance is 0.75 * 0.25 = 0.1875, which is not above 0.2, so the column would be removed.
  - type: choice
    question: Which family does RFE (recursive feature elimination) belong to?
    options:
      - "Filter - it scores each feature on its own with a statistic"
      - "Wrapper - it repeatedly trains a model and removes the weakest features"
      - "Embedded - selection is a side effect of training one model"
      - "It is not a selection method"
    answer: 1
    explanation: RFE fits the estimator, drops the least important feature(s), refits, and repeats - the model is wrapped inside the search.
  - type: choice
    question: A data scientist selects the 20 best of 5,000 features using correlation with the label on the WHOLE dataset, then reports 5-fold cross-validation accuracy of a model on those 20 features. What is wrong?
    options:
      - "Nothing, the selection does not train a model"
      - "The selection already looked at the labels of every validation fold, so the CV score is optimistic - selection must be refitted inside each training fold, e.g. inside a Pipeline"
      - "5 folds are too few for 20 features"
      - "Correlation cannot be used with classification"
    answer: 1
    explanation: Any step that looks at y is part of training. With thousands of noise features, some correlate with the labels by pure chance, and selecting them on all rows leaks that chance pattern into every fold.
  - type: choice
    question: Why is permutation importance on a held-out set usually more trustworthy than a random forest's feature_importances_?
    options:
      - "It is faster to compute"
      - "Impurity importance is computed on training data and favours features with many distinct values; permutation importance measures how much the score on unseen data drops when the feature is shuffled"
      - "Permutation importance never changes between runs"
      - "feature_importances_ only works for regression"
    answer: 1
    explanation: An ID-like column can get high impurity importance just because it offers many split points. Shuffling it on test data shows it does not help prediction at all.
  - type: output
    question: What does this print?
    code: |
      kept = []
      for name, r_with_kept in [("area_m2", 0.0), ("area_sqft", 0.999), ("rooms", 0.62)]:
          if r_with_kept <= 0.9:
              kept.append(name)
      print(kept)
    answer: "['area_m2', 'rooms']"
    explanation: area_sqft is almost a perfect copy of area_m2 (|r| above 0.9), so the correlation filter drops it; rooms is related but not redundant.
  - type: output
    question: What does this print?
    code: |
      x = [-2, -1, 0, 1, 2]
      y = [v * v for v in x]
      mx, my = sum(x) / 5, sum(y) / 5
      print(sum((a - mx) * (b - my) for a, b in zip(x, y)))
    answer: "0.0"
    explanation: The covariance, and so the Pearson correlation, is zero although y depends completely on x. A linear filter cannot see a U-shaped relationship; mutual information or a tree can.
  - type: choice
    question: Two columns are near-copies and permutation importance shows both close to zero. What should you do before deleting both?
    options:
      - "Delete both, the numbers are clear"
      - "Shuffle the two together (or remove one and re-check), because each one is covering for the other"
      - "Add a third copy"
      - "Switch to accuracy"
    answer: 1
    explanation: When one column is shuffled the model still reads the same information from its twin. Only the group shows how much that information is worth.
exercise:
  prompt: >
    Compute **permutation importance** for an already-trained rule that uses only `hours` and `attendance`. For each
    feature, shuffle that one column (with the shared `rng`), measure accuracy, and print `baseline - shuffled
    accuracy`. The starter has a bug: it shuffles the columns of the original `rows` list in place, so every later
    feature is measured on already-damaged data - and shoe size (which the model never uses) looks important. Make
    each feature start from a fresh copy of the real data.
  language: python
  starter: |
    import random

    names = ["hours", "attendance", "shoe_size"]
    rows = [[1, 60, 41], [2, 95, 38], [3, 70, 44], [4, 85, 40], [5, 50, 43],
            [6, 90, 39], [7, 65, 42], [8, 80, 37], [2, 55, 45], [9, 75, 41]]
    labels = [0, 1, 0, 1, 0, 1, 1, 1, 0, 1]


    def model(row):
        """An already-trained rule: it uses hours and attendance, never shoe size."""
        return 1 if 8 * row[0] + 0.5 * row[1] >= 70 else 0


    def accuracy(data):
        return sum(model(r) == l for r, l in zip(data, labels)) / len(labels)


    rng = random.Random(4)
    baseline = accuracy(rows)
    print(f"baseline accuracy {baseline:.2f}")
    for j, name in enumerate(names):
        shuffled = rows
        column = [r[j] for r in shuffled]
        rng.shuffle(column)
        for r, v in zip(shuffled, column):
            r[j] = v
        print(f"{name} importance {baseline - accuracy(shuffled):.2f}")
  expectedOutput: |
    baseline accuracy 0.90
    hours importance 0.20
    attendance importance 0.20
    shoe_size importance 0.00
  hint: "shuffled = rows only creates a second name for the same list. Copy every inner row: shuffled = [r[:] for r in rows]."
  solution: |
    import random

    names = ["hours", "attendance", "shoe_size"]
    rows = [[1, 60, 41], [2, 95, 38], [3, 70, 44], [4, 85, 40], [5, 50, 43],
            [6, 90, 39], [7, 65, 42], [8, 80, 37], [2, 55, 45], [9, 75, 41]]
    labels = [0, 1, 0, 1, 0, 1, 1, 1, 0, 1]


    def model(row):
        """An already-trained rule: it uses hours and attendance, never shoe size."""
        return 1 if 8 * row[0] + 0.5 * row[1] >= 70 else 0


    def accuracy(data):
        return sum(model(r) == l for r, l in zip(data, labels)) / len(labels)


    rng = random.Random(4)
    baseline = accuracy(rows)
    print(f"baseline accuracy {baseline:.2f}")
    for j, name in enumerate(names):
        shuffled = [r[:] for r in rows]
        column = [r[j] for r in shuffled]
        rng.shuffle(column)
        for r, v in zip(shuffled, column):
            r[j] = v
        print(f"{name} importance {baseline - accuracy(shuffled):.2f}")
---

## Why it matters

Real datasets arrive with far more columns than the problem needs: IDs, timestamps, five versions of the same
measurement, columns that are constant, and columns that only exist *after* the event you want to predict. Every
extra feature costs something - more noise for the model to overfit, slower training and prediction, more data to
collect and validate in production, and a model that is harder to explain. **Feature selection** is the discipline
of keeping only the columns that earn their place. Done carelessly, it is one of the most common sources of data
leakage in ML projects.

## The simple explanation

There are three families of methods, plus one tool for checking the result.

**Filter methods** score each feature with a quick statistic, without training the final model:

* **Variance threshold** - drop features that (almost) never change. A column that is always `1` cannot help.
  scikit-learn's `VarianceThreshold(threshold=0.0)` removes constant columns; it keeps a feature only if its
  variance is strictly greater than the threshold.
* **Correlation** - drop near-copies (area in m2 and in sqft) and check each feature's correlation with the target.
  Pearson correlation only sees *linear* relationships.
* **Mutual information** - measures any kind of dependency between a feature and the target, including
  non-linear ones (`mutual_info_classif`, `mutual_info_regression`, used with `SelectKBest`).

Filters are fast but judge features **one at a time**: a feature that is useless alone but powerful together with
another can be thrown away.

**Wrapper methods** search over feature *subsets* by training a model on each candidate:

* **Forward selection** starts empty and adds the feature that improves the cross-validated score most, step by
  step (`SequentialFeatureSelector(direction="forward")`). Backward selection starts full and removes.
* **RFE** (recursive feature elimination) trains a model, drops the least important feature(s) according to the
  model's coefficients or importances, and repeats (`RFE`, or `RFECV` to pick the count by CV).

Wrappers see feature interactions but are expensive: many model fits.

**Embedded methods** select as a side effect of training:

* **L1 regularisation (Lasso)** pushes many coefficients to exactly zero; the surviving ones are the selected
  features (`SelectFromModel(Lasso(alpha=...))`). Scale features first, or the penalty treats them unfairly.
* **Tree-based importances** from forests and boosting rank features by how much they reduce impurity.

**Permutation importance** answers "how much worse does the model get on *unseen* data if this column becomes
random noise?" Shuffle one column of the validation set, re-score, and compare with the original score.

## Real-world analogy

Packing for a trek. A filter is weighing every item and dropping anything useless on its own (a second identical
torch). A wrapper is doing practice walks with different packs and keeping the best combination - thorough but
tiring. An embedded method is packing under a strict weight limit, so weak items stay behind naturally.
Permutation importance is leaving one item at home for a day and seeing how much harder the walk became.

## Visual explanation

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

## Code example

Filters and a forward-selection wrapper in plain Python on 12 flats (rent in thousand taka):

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

The scikit-learn tools, always inside a pipeline (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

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

## Step-by-step walkthrough

1. The variance filter removes `has_gas`: every flat has gas, so the column carries no information.
2. The correlation filter drops `area_sqft`: it is `area_m2` times a constant, so its correlation with `area_m2` is
   1.0. Keeping both adds nothing but instability (for linear models, the two coefficients can swing wildly).
3. Look at the target correlations: `area_m2` is strong (+0.81), but `listing_id` - a random number - shows -0.44
   purely by chance in 12 rows, while `dist_km`, which really does affect rent, shows about -0.01 on its own. A
   pure correlation filter would keep the ID and throw away distance. Small samples make filters unreliable.
4. Forward selection judges *combinations* with leave-one-out error. It adds `area_m2`, then `dist_km` (useful once
   area is known), then `floor`, and never adds `listing_id` because it does not lower the error.
5. In scikit-learn every selector is a transformer, so it goes **inside** the pipeline and `cross_val_score`
   refits it on each training fold.
6. `SequentialFeatureSelector(n_features_to_select="auto", tol=...)` keeps adding features while the CV score
   improves by more than `tol`. `SelectFromModel` with a Lasso keeps features whose coefficient is not (almost)
   zero.
7. `permutation_importance` on the **test** set shuffles each column `n_repeats` times and reports the average
   drop in score - a model-agnostic check of what the final model really uses.

## Another worked example

The walkthrough warned that permutation importance can mislead when columns carry the same information. Watch it
happen: a flat-price rule uses the area **twice** (in m² and in sqft) plus the floor. We shuffle columns one at a
time, then shuffle the two area columns **together**.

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

What is new here:

* Here importance is **how much the error grows** (MAE after shuffling minus MAE before), averaged over 20
  shuffles so one lucky shuffle does not decide.
* The two area columns each score `2.89` (and `floor` only `0.79`), because shuffling one still leaves the model
  half of the information in the other.
* `both areas` scores `6.44`, more than the two single values added together (`5.78`): area matters far more than
  either column alone suggests.
* Shuffling the **same row order** for all chosen columns keeps them consistent with each other. That is grouped
  permutation importance; use it for columns you know are related.

## Common mistakes

* **Selecting features on the full dataset before splitting or cross-validating.** The classic leak, and it can turn
  pure noise into "80% accuracy" (try the debugging challenge).
* **Trusting impurity-based `feature_importances_`** for interpretation; they are computed on training data and
  inflate high-cardinality features such as IDs. Use permutation importance on held-out data.
* **Reading permutation importance of correlated features naively.** If two columns carry the same information,
  shuffling one barely hurts because the model uses the other - both can look unimportant.
* **Running Lasso on unscaled features**, so the penalty depends on units rather than usefulness.
* **Keeping features that will not exist at prediction time** (a "refund issued" flag when predicting fraud at
  checkout). That is leakage, and no selection method will catch it - only domain thinking will.

## Try it yourself

Three short drills. Do them with the plain-Python code from this lesson.

1. **Variance by hand.** A column is `[5, 5, 5, 5, 9]`. Compute its population variance. Does a threshold of 2
   keep it? *Expected:* `2.56`, and yes, it is kept.
2. **A perfect correlation that is negative.** Compute the Pearson correlation of `[1, 2, 3, 4]` and
   `[8, 6, 4, 2]` with `corr`. Would the 0.95 filter treat them as copies? *Expected:* `-1.0`, and yes, because it
   compares the absolute value.
3. **Invisible to correlation.** Compute `corr([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4])`. *Expected:* `0.0`, although the
   second list is exactly the square of the first.

Never drop a column only because one number is small - check it in a model on data that did not take part in the
choice.

## Mini assignment

Add a column `rooms = area_m2 // 25` to the plain-Python example and rerun it: which step removes it? Then
implement **backward elimination** - start with all surviving features and repeatedly remove the one whose removal
lowers the leave-one-out MAE most, until no removal helps. Does it end with the same set as forward selection?

## Summary

* Filters (variance, correlation, mutual information) are fast but judge one feature at a time.
* Wrappers (forward/backward selection, RFE) test subsets with a model - better but costly.
* Embedded methods (L1/Lasso, tree importances) select while training.
* Permutation importance on held-out data shows what a trained model really relies on.
* Any selection that looks at `y` is training: put it in a pipeline so it is refitted inside every CV fold.
