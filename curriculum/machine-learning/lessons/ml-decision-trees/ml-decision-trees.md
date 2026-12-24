---
id: ml-decision-trees
title: "Decision Trees: Learning If-Else Rules from Data"
module: ml-decision-trees
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-clustering]
objectives:
  - Explain how a decision tree predicts by asking a sequence of yes/no questions.
  - Compute Gini impurity and the weighted impurity of a split by hand.
  - Find the best threshold for one feature the way a tree-building algorithm does.
  - Control tree size with max_depth and min_samples_leaf to avoid overfitting.
challenges: [ml-decision-trees-ch-gini]
quiz:
  - type: output
    question: What is the Gini impurity of a node with labels [1, 1, 1, 1]?
    code: |
      labels = [1, 1, 1, 1]
      p = labels.count(1) / len(labels)
      print(1 - p ** 2 - (1 - p) ** 2)
    answer: "0.0"
    explanation: A pure node (all the same class) has Gini 0 - there is nothing left to separate.
  - type: choice
    question: What is the Gini impurity of a node with two classes split 50/50?
    options: ["0.0", "0.25", "0.5", "1.0"]
    answer: 2
    explanation: 1 - 0.5² - 0.5² = 0.5, the maximum for two classes - the most mixed a node can be.
  - type: choice
    question: An unrestricted decision tree reaches 100% training accuracy and 71% test accuracy. What is the best first fix?
    options:
      - "Add more depth"
      - "Limit the tree with max_depth or min_samples_leaf (or prune it) and compare validation scores"
      - "Scale the features"
      - "Use accuracy on the training set instead"
    answer: 1
    explanation: A fully grown tree memorises noise. Limiting depth or leaf size makes it learn general rules. Trees do not need scaling.
  - type: choice
    question: Why do decision trees not need feature scaling?
    options:
      - "They convert every feature to text"
      - "Each split compares one feature with a threshold, so changing the feature's unit just moves the threshold"
      - "scikit-learn scales automatically"
      - "They only work with 0/1 features"
    answer: 1
    explanation: Whether area is in sqft or m², the same rows fall on each side of the matching threshold.
  - type: output
    question: What does this print?
    code: |
      tree = ("age", 30, "no", ("income", 50, "no", "yes"))
      def predict(node, row):
          while isinstance(node, tuple):
              feature, t, left, right = node
              node = left if row[feature] <= t else right
          return node
      print(predict(tree, {"age": 45, "income": 70}), predict(tree, {"age": 25, "income": 90}))
    answer: "yes no"
    explanation: The first row goes right at age and right again at income. The second stops at the left leaf of the root, so income is never asked.
  - type: choice
    question: A regression tree was trained on areas between 500 and 2000 sqft. What does it predict for 5000 sqft?
    options:
      - "A price about 2.5 times the price at 2000 sqft"
      - "The value of the leaf that holds the largest areas"
      - "An error"
      - "0"
    answer: 1
    explanation: A tree only returns leaf values learned from training rows. Every area above the last threshold lands in the same leaf.
exercise:
  prompt: >
    Find the best split for one feature, like a tree does. Print `root gini G` for all labels, then try every
    threshold halfway between neighbouring sorted values; the split puts `x <= threshold` left and the rest right.
    Score each split with the **weighted** Gini `(n_left/n) * gini_left + (n_right/n) * gini_right` and print
    `best threshold T` and `weighted gini W` (rounded to 3; keep the first threshold on ties). The starter averages
    the two sides without weighting.
  language: python
  starter: |
    hours = [1, 2, 3, 4, 5, 6, 7, 8]
    label = [0, 0, 0, 1, 1, 0, 1, 1]

    def gini(labels):
        if not labels:
            return 0.0
        p = sum(labels) / len(labels)
        return 1 - p ** 2 - (1 - p) ** 2

    print("root gini", round(gini(label), 3))
    best_t, best_g = None, None
    for a, b in zip(hours, hours[1:]):
        t = (a + b) / 2
        left = [l for h, l in zip(hours, label) if h <= t]
        right = [l for h, l in zip(hours, label) if h > t]
        g = (gini(left) + gini(right)) / 2
        if best_g is None or g < best_g:
            best_t, best_g = t, g
    print("best threshold", best_t)
    print("weighted gini", round(best_g, 3))
  expectedOutput: |
    root gini 0.5
    best threshold 3.5
    weighted gini 0.2
  hint: Multiply each side's Gini by its share of the rows - len(left) / len(label) and len(right) / len(label).
  solution: |
    hours = [1, 2, 3, 4, 5, 6, 7, 8]
    label = [0, 0, 0, 1, 1, 0, 1, 1]

    def gini(labels):
        if not labels:
            return 0.0
        p = sum(labels) / len(labels)
        return 1 - p ** 2 - (1 - p) ** 2

    print("root gini", round(gini(label), 3))
    n = len(label)
    best_t, best_g = None, None
    for a, b in zip(hours, hours[1:]):
        t = (a + b) / 2
        left = [l for h, l in zip(hours, label) if h <= t]
        right = [l for h, l in zip(hours, label) if h > t]
        g = len(left) / n * gini(left) + len(right) / n * gini(right)
        if best_g is None or g < best_g:
            best_t, best_g = t, g
    print("best threshold", best_t)
    print("weighted gini", round(best_g, 3))
---

## Why it matters

Decision trees are the models you can draw on a whiteboard and explain to anyone: "if attendance is below 70% and
study hours are below 2, the student is likely to fail". They handle numbers and categories, need no scaling,
capture non-linear patterns and interactions, and are the building block of random forests and gradient boosting
- the models that win most competitions on tabular data. Understanding how a single tree chooses its questions
explains the behaviour (and the weaknesses) of all of them.

## The simple explanation

A decision tree is a flowchart of yes/no questions. Each **internal node** asks about one feature
(`attendance_pct <= 72.5?`), each **branch** is an answer, and each **leaf** gives a prediction: the majority class
for classification, the mean value for regression.

How is the tree built? Greedily, from the top:

1. Start with all training rows in the **root**.
2. For every feature and every candidate threshold, split the rows into left and right.
3. Measure how **pure** each side is and keep the split that makes the children purest.
4. Repeat inside each child until a stopping rule says stop (max depth reached, too few rows, already pure).

**Gini impurity** measures how mixed a node is: `1 - Σ pᵢ²` where `pᵢ` is the share of class i. 0 means pure;
0.5 is the worst case for two classes. A split is scored with the **weighted** average of the children's
impurities - weighted by how many rows go to each side, so a tiny pure child does not look better than it is. The
drop from parent impurity to weighted child impurity is the split's **gain**. (Entropy / information gain is an
alternative criterion that usually gives similar trees.)

Stopping rules are your defence against overfitting: `max_depth`, `min_samples_split`, `min_samples_leaf`,
`max_leaf_nodes`, or cost-complexity pruning (`ccp_alpha`). An unlimited tree keeps splitting until every leaf is
pure - it memorises the training data, noise included.

## Real-world analogy

The game "twenty questions": you guess an animal by asking yes/no questions. A good player asks the question that
splits the remaining possibilities most evenly and usefully first ("does it live in water?"), not a narrow one
("is it a flamingo?"). A decision tree plays the same game with your data, choosing at every step the question that
best separates the classes.

## Visual explanation

```text
                  [ 8 students | gini 0.50 ]
                     study_hours <= 3.5 ?
                    /                    \
                 yes                      no
     [ 3 rows: 0 0 0 ]            [ 5 rows: 1 1 0 1 1 ]
       gini 0.00                     gini 0.32
       predict FAIL                 attendance <= 70 ?
                                    /             \
                          [ 1 row: 0 ]      [ 4 rows: 1 1 1 1 ]
                           predict FAIL       predict PASS

 weighted gini of the first split = 3/8 * 0.00 + 5/8 * 0.32 = 0.20   (gain 0.30)
```

## Code example

A complete depth-limited tree builder for numeric features, in plain Python:

```python
def gini(labels):
    n = len(labels)
    return 1 - sum((labels.count(c) / n) ** 2 for c in set(labels)) if n else 0.0

def best_split(rows, labels):
    best = None                                   # (weighted_gini, feature, threshold)
    n = len(rows)
    for f in range(len(rows[0])):
        values = sorted(set(r[f] for r in rows))
        for a, b in zip(values, values[1:]):
            t = (a + b) / 2
            left = [l for r, l in zip(rows, labels) if r[f] <= t]
            right = [l for r, l in zip(rows, labels) if r[f] > t]
            g = len(left) / n * gini(left) + len(right) / n * gini(right)
            if best is None or g < best[0]:
                best = (g, f, t)
    return best

def build(rows, labels, depth=0, max_depth=2):
    majority = max(set(labels), key=labels.count)
    split = best_split(rows, labels)
    if depth == max_depth or gini(labels) == 0 or split is None:
        return majority                           # leaf
    _, f, t = split
    L = [(r, l) for r, l in zip(rows, labels) if r[f] <= t]
    R = [(r, l) for r, l in zip(rows, labels) if r[f] > t]
    return (f, t,
            build([r for r, _ in L], [l for _, l in L], depth + 1, max_depth),
            build([r for r, _ in R], [l for _, l in R], depth + 1, max_depth))

def predict(tree, row):
    while isinstance(tree, tuple):
        f, t, left, right = tree
        tree = left if row[f] <= t else right
    return tree

def show(tree, names, indent=""):
    if not isinstance(tree, tuple):
        print(indent + "predict", tree)
        return
    f, t, left, right = tree
    print(f"{indent}if {names[f]} <= {t}:")
    show(left, names, indent + "    ")
    print(f"{indent}else:")
    show(right, names, indent + "    ")

# features: study hours, attendance %
X = [[1, 80], [2, 65], [3, 90], [4, 60], [5, 85], [6, 75], [7, 95], [8, 70], [2.5, 92], [6.5, 58]]
y = ["fail", "fail", "fail", "fail", "pass", "pass", "pass", "pass", "pass", "fail"]

tree = build(X, y, max_depth=2)
show(tree, ["hours", "attendance"])
correct = sum(predict(tree, r) == l for r, l in zip(X, y))
print(f"training accuracy: {correct}/{len(y)}")
```

With scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
features = ["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]
X_train, X_test, y_train, y_test = train_test_split(df[features], df["passed"], test_size=0.25,
                                                    stratify=df["passed"], random_state=42)
for depth in (2, 4, None):
    tree = DecisionTreeClassifier(max_depth=depth, min_samples_leaf=5, random_state=42).fit(X_train, y_train)
    print(depth, round(tree.score(X_train, y_train), 3), round(tree.score(X_test, y_test), 3))

tree = DecisionTreeClassifier(max_depth=3, random_state=42).fit(X_train, y_train)
print(export_text(tree, feature_names=features))
print(dict(zip(features, tree.feature_importances_.round(3))))
```

## Step-by-step walkthrough

1. `gini` works for any number of classes: one minus the sum of squared class shares.
2. `best_split` tries every feature and every midpoint between neighbouring distinct values - the same candidate
   set scikit-learn uses for numeric features.
3. Each candidate is scored with the weighted Gini; the lowest wins.
4. `build` stops when the node is pure, the depth limit is reached or no split exists, and returns the majority
   class as a leaf. Otherwise it stores `(feature, threshold, left_subtree, right_subtree)` and recurses.
5. `predict` walks from the root, going left or right at each question until it reaches a leaf.
6. `show` prints the tree as nested if/else rules - the model *is* readable code.
7. In scikit-learn, compare train and test scores for several depths. With scikit-learn 1.x, depth 2 gives 0.932 / 0.9,
   while depth 4 and the unlimited tree both give 0.932 / 0.84: the extra questions only hurt the test result.
   `min_samples_leaf=5` stops the tree early; without it, the unlimited tree memorises the training data (train 1.0).
   The test set is small, so do not trust a difference of a few points: use cross-validation. `export_text` prints the
   rules and `feature_importances_` shows how much total impurity reduction each feature produced.

## Another worked example

Trees can predict numbers too. Here one split of a **regression tree** estimates delivery time from distance. A
leaf predicts the mean of its rows, and a split is scored by squared error instead of Gini.

```python
km = [1, 2, 3, 4, 8, 9, 10]
minutes = [12, 14, 13, 17, 40, 44, 42]


def sse(values):
    mean = sum(values) / len(values)
    return sum((v - mean) ** 2 for v in values)


best = None
for a, b in zip(km, km[1:]):
    t = (a + b) / 2
    left = [m for d, m in zip(km, minutes) if d <= t]
    right = [m for d, m in zip(km, minutes) if d > t]
    score = sse(left) + sse(right)
    if best is None or score < best[0]:
        best = (score, t, sum(left) / len(left), sum(right) / len(right))

score, t, low, high = best
print(f"root error: {sse(minutes):.1f}")
print(f"split at km <= {t}: error {score:.1f}")
print(f"leaves: {low} and {high}")
for d in (2.5, 7, 50):
    print(d, "km ->", low if d <= t else high)
```

What is new here:

* **Squared error** plays the role that Gini played: it measures how far the rows in a node are from the node's
  own prediction.
* The output starts with `root error: 1366.0`, then `split at km <= 6.0: error 22.0`: one question removes almost
  all of the error.
* The leaves are means: `leaves: 14.0 and 42.0`.
* `2.5 km -> 14.0`, `7 km -> 42.0`, and `50 km -> 42.0` as well: a tree cannot extrapolate.

## Common mistakes

* **Growing trees without limits** and believing the 100% training score.
* **Reading feature importances as causal effects** - and forgetting they favour features with many distinct
  values.
* **Expecting smooth predictions.** A regression tree predicts step-wise constants and cannot extrapolate beyond
  the training range.
* **Instability:** a few changed rows can produce a very different tree. Forests fix this by averaging many trees.
* **Scaling features for a tree** - harmless but wasted effort.

## Try it yourself

1. Compute the Gini impurity of `[0, 0, 1]`. *Expected:* `0.444`.
2. Compute the Gini impurity of the three-class node `["a", "a", "b", "c"]`. *Expected:* `0.625`.
3. A parent `[1, 1, 1, 0, 0, 0]` is split into `[1, 1, 1, 0]` and `[0, 0]`. Compute the weighted Gini and the
   gain. *Expected:* `0.25` and `0.25`.

Always weight each child by its number of rows.

## Mini assignment

Use the from-scratch builder on 60 rows of `datasets/ml/student_performance.csv` (features: `study_hours`,
`attendance_pct`, `previous_score`; label: `passed`). Train with `max_depth` 1, 2, 3 and 5 on the first 45 rows,
then measure accuracy on the last 15. Print the rules of the depth-2 tree and describe in plain words what it
learned.

## Summary

* A decision tree predicts by asking a sequence of threshold questions, one feature at a time.
* Splits are chosen greedily to minimise weighted impurity (Gini or entropy).
* Trees need no scaling, handle non-linear patterns and are easy to explain.
* Limit depth and leaf size, or prune, otherwise the tree memorises the training set.
