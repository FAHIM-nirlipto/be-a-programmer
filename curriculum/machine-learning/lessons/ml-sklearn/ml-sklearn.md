---
id: ml-sklearn
title: "Scikit-learn: The Estimator API (fit, predict, transform)"
module: ml-sklearn
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-feature-engineering]
objectives:
  - Describe the estimator contract - fit, predict, transform, fit_transform - and the X / y shapes it expects.
  - Split data into train and test sets reproducibly.
  - Train, predict and score a first scikit-learn model.
  - Build a tiny estimator in plain Python to see what fit and predict really do.
challenges: [ml-sklearn-ch-fit-transform-reading]
quiz:
  - type: choice
    question: In scikit-learn, what is the expected shape of X?
    options:
      - "(n_features, n_samples)"
      - "(n_samples, n_features) - one row per example, one column per feature"
      - "A flat list of numbers"
      - "Any shape; scikit-learn reshapes it"
    answer: 1
    explanation: X is 2-D with one row per sample. A single feature still needs a 2-D shape, e.g. X.reshape(-1, 1) or df[["area"]].
  - type: choice
    question: Which call should you use on the TEST set with an already fitted StandardScaler?
    options: ["scaler.fit(X_test)", "scaler.fit_transform(X_test)", "scaler.transform(X_test)", "scaler.predict(X_test)"]
    answer: 2
    explanation: transform reuses the mean and std learned on the training data. Fitting again on the test set would use different statistics and leak information.
  - type: choice
    question: What does random_state=42 in train_test_split do?
    options:
      - "Uses 42 rows for testing"
      - "Fixes the shuffling so the same split is produced every run"
      - "Makes the split more random"
      - "Trains 42 models"
    answer: 1
    explanation: The seed makes the split reproducible, so results can be compared between runs and colleagues.
  - type: output
    question: What does this print?
    code: |
      class MeanModel:
          def fit(self, X, y):
              self.mean_ = sum(y) / len(y)
              return self
          def predict(self, X):
              return [self.mean_ for _ in X]
      m = MeanModel().fit([[1], [2], [3]], [10, 20, 60])
      print(m.predict([[7], [8]]))
    answer: "[30.0, 30.0]"
    explanation: fit learns one number (the mean of y = 30.0) and stores it in an attribute ending in _. predict returns it for every row - a baseline model.
exercise:
  prompt: >
    Complete the `NearestCentroid` estimator: `fit` stores the mean point of each class (already done) and
    `predict` must return, for each row, the label of the **closest centroid** (squared Euclidean distance).
    The starter predicts class 0 for everything. Keep the seeded split exactly as it is.
  language: python
  starter: |
    import random

    X = [[1.0, 1.2], [1.5, 0.8], [0.9, 1.9], [1.2, 1.4], [2.0, 1.1], [1.1, 0.7],
         [4.0, 4.2], [4.5, 3.8], [3.8, 4.9], [4.2, 4.4], [5.0, 4.1], [4.4, 3.6]]
    y = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]


    def train_test_split(X, y, test_size, seed):
        idx = list(range(len(X)))
        random.seed(seed)
        random.shuffle(idx)
        n_test = round(len(X) * test_size)
        test, train = idx[:n_test], idx[n_test:]
        return ([X[i] for i in train], [X[i] for i in test], [y[i] for i in train], [y[i] for i in test])


    class NearestCentroid:
        def fit(self, X, y):
            self.centroids_ = {}
            for label in sorted(set(y)):
                rows = [x for x, t in zip(X, y) if t == label]
                self.centroids_[label] = [round(sum(c) / len(c), 3) for c in zip(*rows)]
            return self

        def predict(self, X):
            return [0 for x in X]


    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, seed=42)
    model = NearestCentroid().fit(X_train, y_train)
    pred = model.predict(X_test)
    acc = sum(p == t for p, t in zip(pred, y_test)) / len(y_test)
    print("train", len(X_train), "test", len(X_test))
    print("centroids", model.centroids_)
    print("predictions", pred)
    print("accuracy", acc)
  expectedOutput: |
    train 9 test 3
    centroids {0: [1.425, 1.125], 1: [4.28, 4.24]}
    predictions [1, 0, 0]
    accuracy 1.0
  hint: "For one row x, compute sum((p - q) ** 2 for p, q in zip(x, centroid)) for every label and return the label with the smallest value - min(self.centroids_, key=...) does that."
  solution: |
    import random

    X = [[1.0, 1.2], [1.5, 0.8], [0.9, 1.9], [1.2, 1.4], [2.0, 1.1], [1.1, 0.7],
         [4.0, 4.2], [4.5, 3.8], [3.8, 4.9], [4.2, 4.4], [5.0, 4.1], [4.4, 3.6]]
    y = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]


    def train_test_split(X, y, test_size, seed):
        idx = list(range(len(X)))
        random.seed(seed)
        random.shuffle(idx)
        n_test = round(len(X) * test_size)
        test, train = idx[:n_test], idx[n_test:]
        return ([X[i] for i in train], [X[i] for i in test], [y[i] for i in train], [y[i] for i in test])


    class NearestCentroid:
        def fit(self, X, y):
            self.centroids_ = {}
            for label in sorted(set(y)):
                rows = [x for x, t in zip(X, y) if t == label]
                self.centroids_[label] = [round(sum(c) / len(c), 3) for c in zip(*rows)]
            return self

        def predict(self, X):
            def dist2(a, b):
                return sum((p - q) ** 2 for p, q in zip(a, b))
            return [min(self.centroids_, key=lambda lab: dist2(x, self.centroids_[lab])) for x in X]


    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, seed=42)
    model = NearestCentroid().fit(X_train, y_train)
    pred = model.predict(X_test)
    acc = sum(p == t for p, t in zip(pred, y_test)) / len(y_test)
    print("train", len(X_train), "test", len(X_test))
    print("centroids", model.centroids_)
    print("predictions", pred)
    print("accuracy", acc)
---

## Why it matters

scikit-learn is the standard library for classical machine learning in Python. Its biggest gift is not any single
algorithm but a **consistent interface**: linear regression, random forests, k-means, scalers and encoders all
have the same few methods. Once you know `fit`, `predict` and `transform`, you can swap one model for another by
changing one line, put steps into pipelines, and run cross-validation and tuning tools on anything. Employers
expect you to be fluent in this API.

Install locally (scikit-learn code is marked "run locally"; the exercise builds an estimator in plain Python):

```bash
pip install "scikit-learn>=1.5" "pandas>=2.2" "numpy>=2.0,<3"
```

## The simple explanation

Everything in scikit-learn is an **estimator** - an object with settings and a `fit` method.

* **Hyperparameters** are set when you create the object: `KNeighborsClassifier(n_neighbors=5)`. You choose them.
* **`fit(X, y)`** learns from data. Learned values are stored in attributes ending with an underscore:
  `coef_`, `mean_`, `classes_`. `fit` returns the estimator itself, so you can chain: `Model().fit(X, y)`.
* **Predictors** (models) add `predict(X)`; classifiers often add `predict_proba(X)` and every model has
  `score(X, y)` (accuracy for classifiers, R² for regressors).
* **Transformers** (scalers, encoders, imputers) add `transform(X)`; `fit_transform(X)` is a shortcut for fit
  then transform **on the same data** - use it on training data only.

Data shapes: `X` is 2-D, `(n_samples, n_features)` - a DataFrame or array. `y` is 1-D, `(n_samples,)`.

The basic workflow:

1. Split: `X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)`.
2. Fit on train.
3. Predict on test.
4. Measure with a metric that matches the problem.

A **baseline** (such as `DummyClassifier` or "always predict the mean") tells you whether a real model is
actually learning anything.

## Real-world analogy

Think of scikit-learn estimators as kitchen appliances that all share the same three buttons. Whether it is a
blender or a toaster, you *load* it (`fit`), then *use* it (`predict` / `transform`). You learn the buttons once
and can operate any appliance in the shop - and you can line them up into a production line (a pipeline) because
they all connect the same way.

## Visual explanation

```text
            X (n_samples x n_features), y (n_samples)
                         |
              train_test_split(random_state=42)
                 /                         \
        X_train, y_train               X_test, y_test
               |                             |
   scaler.fit_transform(X_train)     scaler.transform(X_test)   <- same learned mean/std
               |                             |
     model.fit(Xs_train, y_train)    model.predict(Xs_test) --> y_pred
                                             |
                                 metric(y_test, y_pred)
```

## Code example

The real scikit-learn workflow on the student dataset (run locally from the repository root):

```python norun
import pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
X = df[["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]]
y = df["final_score"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

scaler = StandardScaler()
Xs_train = scaler.fit_transform(X_train)     # learn mean/std on TRAIN
Xs_test = scaler.transform(X_test)           # reuse them on TEST

baseline = DummyRegressor(strategy="mean").fit(Xs_train, y_train)
model = LinearRegression().fit(Xs_train, y_train)

print("baseline MAE:", round(mean_absolute_error(y_test, baseline.predict(Xs_test)), 2))
print("linear   MAE:", round(mean_absolute_error(y_test, model.predict(Xs_test)), 2))
print("R^2 on test:", round(model.score(Xs_test, y_test), 3))
print(dict(zip(X.columns, model.coef_.round(2))))
```

## Step-by-step walkthrough

1. `dropna()` keeps the example short; in a real project you would impute inside a pipeline instead.
2. `X` is a DataFrame of five feature columns, `y` a Series - exactly the `(n_samples, n_features)` and
   `(n_samples,)` shapes scikit-learn wants.
3. `train_test_split` shuffles with a fixed `random_state`, then holds back 20% of rows that the model never sees
   during training.
4. The scaler is fitted on training rows only; the test rows are transformed with the training statistics.
5. `DummyRegressor(strategy="mean")` predicts the training mean for everyone - the score to beat.
6. `LinearRegression().fit` learns `coef_` and `intercept_`. Because inputs are standardised, coefficient sizes
   can be compared: a larger absolute value means more influence per standard deviation.
7. In the runnable exercise you write a `NearestCentroid` estimator yourself. Its `fit` stores `centroids_` (note
   the trailing underscore, as in scikit-learn), and its `predict` picks the closest centroid. That is exactly the
   shape of every real estimator - only the maths inside changes.

## Common mistakes

* **Passing a 1-D X**: `model.fit(df["area"], y)` raises "Expected 2D array". Use `df[["area"]]`.
* **`fit_transform` on the test set** - it refits the transformer on test data (leakage and inconsistent scaling).
* **Evaluating on the training data** and reporting that number as performance.
* **No baseline**, so nobody knows whether R² 0.4 is good or bad for this problem.
* **Forgetting `random_state`** and getting different numbers each run.
* **Reading `coef_` of unscaled features** as importance - coefficients depend on units.

## Mini assignment

Run the code example locally. Then replace `LinearRegression` with `KNeighborsRegressor(n_neighbors=5)` and with
`DecisionTreeRegressor(random_state=0)` - only the model line changes. Record the MAE of the baseline and the
three models in a small table, and run the k-NN model once *without* the scaler. Explain why k-NN gets worse
without scaling while the tree does not care.

## Summary

* Every scikit-learn object is an estimator: hyperparameters in the constructor, learning in `fit`.
* Models `predict`; transformers `transform`; learned attributes end with `_`.
* `X` is `(n_samples, n_features)`, `y` is `(n_samples,)`.
* Split with a seed, fit on train, `transform`/`predict` on test, and always compare against a baseline.
