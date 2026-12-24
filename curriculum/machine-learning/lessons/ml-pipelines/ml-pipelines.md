---
id: ml-pipelines
title: "Model Pipelines: Preprocessing and Model as One Object"
module: ml-pipelines
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-overfitting]
objectives:
  - Explain why preprocessing and model belong in one pipeline object.
  - Build a tiny fit/transform pipeline in plain Python that learns only from training data.
  - Combine ColumnTransformer and Pipeline in scikit-learn for numeric and categorical columns.
  - Cross-validate, tune and save a whole pipeline without leakage.
challenges: [ml-pipelines-ch-scaler-leakage]
projects: [ml-classification-pipeline, ml-house-price-prediction]
quiz:
  - type: choice
    question: What is the main benefit of putting a StandardScaler inside a Pipeline with the model?
    options:
      - "It trains faster"
      - "Every fit (including each cross-validation fold) learns scaling statistics from training data only, and prediction applies the same steps automatically"
      - "It removes the need for a test set"
      - "It makes the model more complex"
    answer: 1
    explanation: The pipeline guarantees the same steps in the same order, fitted at the right time - no leakage and no forgotten step at prediction time.
  - type: choice
    question: In Pipeline([("scale", StandardScaler()), ("model", LogisticRegression())]), what happens on pipe.predict(X_new)?
    options:
      - "The scaler is refitted on X_new, then the model predicts"
      - "X_new is transformed with the scaler fitted during pipe.fit, then the model predicts"
      - "Only the model runs"
      - "An error, because predict needs y"
    answer: 1
    explanation: predict calls transform (never fit) on each preprocessing step, then predict on the final estimator.
  - type: output
    question: What does this print?
    code: |
      steps = [lambda v: v - 10, lambda v: v * 2, lambda v: round(v / 3, 2)]
      value = 25
      for step in steps:
          value = step(value)
      print(value)
    answer: "10.0"
    explanation: (25 - 10) = 15, times 2 = 30, divided by 3 = 10.0. A pipeline is just steps applied in order.
  - type: choice
    question: How do you set the regularisation C of a step named "model" in GridSearchCV over a pipeline?
    options: ['{"C": [0.1, 1, 10]}', '{"model__C": [0.1, 1, 10]}', '{"model.C": [0.1, 1, 10]}', '{"pipeline_C": [0.1, 1, 10]}']
    answer: 1
    explanation: Pipeline parameters are addressed as <step name>__<parameter>, with two underscores.
  - type: output
    question: What does this print?
    code: |
      categories = sorted({"Dhaka", "Sylhet", "Dhaka", "Khulna"})
      row = [1 if "Sylhet" == c else 0 for c in categories]
      unknown = [1 if "Bogura" == c else 0 for c in categories]
      print(row, unknown)
    answer: "[0, 0, 1] [0, 0, 0]"
    explanation: The learned categories are Dhaka, Khulna, Sylhet in that order. A category that was not learned matches none of them, so every column is 0.
  - type: choice
    question: Your training set has no missing values in "age", but the live system sometimes sends none. What should the pipeline do?
    options:
      - "Nothing, training had no gaps"
      - "Still include an imputer fitted on training data, so live gaps are filled with a training statistic instead of crashing"
      - "Fit the imputer on each live request"
      - "Drop live rows silently"
    answer: 1
    explanation: A pipeline is designed for prediction-time data, not only for the file you trained on. An imputer costs almost nothing and uses only training statistics.
exercise:
  prompt: >
    Finish the tiny pipeline. `MedianImputer` and `MinMaxScaler` each have `fit(values)` and `transform(values)`;
    `Pipeline.fit` must **fit each step on the training data** (passing the transformed output to the next step)
    and `Pipeline.transform` must only **transform**. The program prints the learned median, the scaler's min and
    max, and the transformed **test** values. The starter fits the steps on the test data - leakage.
  language: python
  starter: |
    class MedianImputer:
        def fit(self, values):
            known = sorted(v for v in values if v is not None)
            n = len(known)
            self.median_ = known[n // 2] if n % 2 else (known[n // 2 - 1] + known[n // 2]) / 2
            return self

        def transform(self, values):
            return [self.median_ if v is None else v for v in values]


    class MinMaxScaler:
        def fit(self, values):
            self.min_, self.max_ = min(values), max(values)
            return self

        def transform(self, values):
            return [round((v - self.min_) / (self.max_ - self.min_), 3) for v in values]


    class Pipeline:
        def __init__(self, steps):
            self.steps = steps

        def fit(self, values):
            return self

        def transform(self, values):
            for step in self.steps:
                values = step.fit(values).transform(values)
            return values


    train = [10, None, 30, 20, 40]
    test = [None, 50, 25]
    imputer, scaler = MedianImputer(), MinMaxScaler()
    pipe = Pipeline([imputer, scaler]).fit(train)
    result = pipe.transform(test)
    print("imputer median", imputer.median_)
    print("scaler min", scaler.min_, "max", scaler.max_)
    print("test", result)
  expectedOutput: |
    imputer median 25.0
    scaler min 10 max 40
    test [0.5, 1.333, 0.5]
  hint: In fit, loop over the steps and do values = step.fit(values).transform(values). In transform, loop and only call step.transform(values).
  solution: |
    class MedianImputer:
        def fit(self, values):
            known = sorted(v for v in values if v is not None)
            n = len(known)
            self.median_ = known[n // 2] if n % 2 else (known[n // 2 - 1] + known[n // 2]) / 2
            return self

        def transform(self, values):
            return [self.median_ if v is None else v for v in values]


    class MinMaxScaler:
        def fit(self, values):
            self.min_, self.max_ = min(values), max(values)
            return self

        def transform(self, values):
            return [round((v - self.min_) / (self.max_ - self.min_), 3) for v in values]


    class Pipeline:
        def __init__(self, steps):
            self.steps = steps

        def fit(self, values):
            for step in self.steps:
                values = step.fit(values).transform(values)
            return self

        def transform(self, values):
            for step in self.steps:
                values = step.transform(values)
            return values


    train = [10, None, 30, 20, 40]
    test = [None, 50, 25]
    imputer, scaler = MedianImputer(), MinMaxScaler()
    pipe = Pipeline([imputer, scaler]).fit(train)
    result = pipe.transform(test)
    print("imputer median", imputer.median_)
    print("scaler min", scaler.min_, "max", scaler.max_)
    print("test", result)
---

## Why it matters

A real model is never just a model. It is "fill missing values, one-hot encode the city, scale the numbers, then
predict". If those steps live as loose lines in a notebook, three things go wrong: you leak test information by
fitting steps on all the data, you forget a step (or apply it differently) when the model goes to production, and
cross-validation cannot redo the preprocessing for each fold. A **pipeline** packages every step and the model
into one object with one `fit` and one `predict`. It is the single most important habit that separates
experiments from deployable ML.

## The simple explanation

A pipeline is an ordered list of steps:

* All steps except the last are **transformers** (`fit` + `transform`): imputers, encoders, scalers, feature
  selectors.
* The last step is usually a **model** (`fit` + `predict`).

`pipe.fit(X_train, y_train)` walks the steps in order: each transformer is **fitted on the training data** and
its output is passed to the next step; finally the model is fitted on the fully transformed training data.

`pipe.predict(X_new)` walks the same steps but only calls **`transform`** - every statistic (median, mean, list of
categories) comes from training. No refitting, no leakage, no forgotten steps.

Because a pipeline *is* an estimator, everything works on it: `cross_val_score(pipe, ...)` refits the
preprocessing inside each fold; `GridSearchCV` can tune parameters of any step with the
`stepname__parameter` syntax; `joblib.dump(pipe, ...)` saves preprocessing and model together.

Real tables mix column types, so scikit-learn adds **`ColumnTransformer`**: it sends numeric columns through one
sub-pipeline (impute median -> scale) and categorical columns through another (impute most frequent -> one-hot),
then glues the results side by side.

## Real-world analogy

A car factory assembly line: the frame enters, then welding, painting and fitting stations each do their job in a
fixed order. The stations are set up (calibrated) once, using the specification (the training data). Every new car
that comes down the line passes through exactly the same calibrated stations - nobody recalibrates the paint
robot for each car. A notebook full of loose preprocessing cells is a workshop where every car is built by hand
in a slightly different way.

## Visual explanation

```text
 fit(X_train, y_train)
   X_train --> [ imputer.fit -> transform ] --> [ scaler.fit -> transform ] --> [ model.fit ]
                 learns median=25              learns min=10, max=40           learns weights

 predict(X_new)
   X_new   --> [ imputer.transform ] --> [ scaler.transform ] --> [ model.predict ] --> y_pred
                 uses median=25           uses min=10, max=40     (nothing refitted)

 ColumnTransformer
   numeric  cols --> [ SimpleImputer(median) -> StandardScaler ] --+
                                                                    +--> [ model ]
   category cols --> [ SimpleImputer(most_frequent) -> OneHot ] ---+
```

## Code example

A full scikit-learn pipeline for the house-price data, cross-validated, tuned and saved (run locally,
`pip install "scikit-learn>=1.5" "pandas>=2.2" joblib`):

```python norun
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import GridSearchCV, KFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.read_csv("datasets/ml/house_prices.csv")
numeric = ["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km"]
categorical = ["city"]
X, y = df[numeric + categorical], df["price_k"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

preprocess = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")),
                      ("scale", StandardScaler())]), numeric),
    ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                      ("onehot", OneHotEncoder(handle_unknown="ignore"))]), categorical),
])
pipe = Pipeline([("prep", preprocess), ("model", Ridge())])

cv = KFold(n_splits=5, shuffle=True, random_state=42)
scores = -cross_val_score(pipe, X_train, y_train, cv=cv, scoring="neg_mean_absolute_error")
print(f"Ridge CV MAE {scores.mean():.1f} +/- {scores.std():.1f}")

search = GridSearchCV(pipe, {"model__alpha": [0.1, 1, 10, 100]}, cv=cv,
                      scoring="neg_mean_absolute_error")
search.fit(X_train, y_train)
print("best:", search.best_params_)

best = search.best_estimator_
print("test MAE:", round(mean_absolute_error(y_test, best.predict(X_test)), 1))
joblib.dump(best, "house_price_pipeline.joblib")      # preprocessing + model in one file

# swapping the model is one line - the preprocessing stays identical
forest = Pipeline([("prep", preprocess), ("model", RandomForestRegressor(random_state=42))])
```

The same idea in plain Python, runnable here - a pipeline is just steps fitted in order on training data:

```python
class Standardise:
    def fit(self, rows):
        cols = list(zip(*rows))
        self.mean_ = [sum(c) / len(c) for c in cols]
        self.std_ = [(sum((v - m) ** 2 for v in c) / len(c)) ** 0.5 or 1.0 for c, m in zip(cols, self.mean_)]
        return self
    def transform(self, rows):
        return [[round((v - m) / s, 3) for v, m, s in zip(r, self.mean_, self.std_)] for r in rows]

class NearestMean:
    def fit(self, rows, labels):
        self.means_ = {}
        for lab in sorted(set(labels)):
            members = [r for r, l in zip(rows, labels) if l == lab]
            self.means_[lab] = [sum(c) / len(c) for c in zip(*members)]
        return self
    def predict(self, rows):
        d = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))
        return [min(self.means_, key=lambda lab: d(r, self.means_[lab])) for r in rows]

class Pipeline:
    def __init__(self, steps):
        self.steps = steps
    def fit(self, X, y):
        for _, step in self.steps[:-1]:
            X = step.fit(X).transform(X)
        self.steps[-1][1].fit(X, y)
        return self
    def predict(self, X):
        for _, step in self.steps[:-1]:
            X = step.transform(X)
        return self.steps[-1][1].predict(X)

X_train = [[2, 60], [3, 65], [7, 90], [8, 85], [1, 70], [6, 95]]    # hours, attendance
y_train = ["fail", "fail", "pass", "pass", "fail", "pass"]
pipe = Pipeline([("scale", Standardise()), ("model", NearestMean())]).fit(X_train, y_train)
print("learned means:", pipe.steps[0][1].mean_)
print(pipe.predict([[5, 80], [2, 92], [9, 55]]))
```

## Step-by-step walkthrough

1. `numeric` and `categorical` list the columns once; the `ColumnTransformer` routes each list through its own
   small pipeline.
2. The outer `Pipeline` chains preprocessing and the model under the names `prep` and `model`.
3. `cross_val_score` receives the *whole* pipeline, so every fold fits its own imputer medians, scaler statistics
   and category lists on that fold's training rows only. scikit-learn reports errors as negative scores (higher is
   better), hence the minus sign.
4. `GridSearchCV` tunes `model__alpha`; the double underscore reaches into the `model` step.
5. The best pipeline is evaluated once on the test set and saved with `joblib`. Loading that one file later gives
   you preprocessing and model together - the API in the next module relies on exactly this.
6. In the plain-Python version, `Pipeline.fit` fits each transformer and passes its output on; `predict` only
   transforms. That is the whole trick.

## Another worked example

The first example scaled two numeric columns. Real rows mix numbers, **missing values and categories**, and live
data contains categories that training never saw. This mini version of `ColumnTransformer` handles all three.

```python
class RowPreparer:
    """Median-impute and scale 'area', one-hot encode 'city'."""

    def fit(self, rows):
        known = sorted(r["area"] for r in rows if r["area"] is not None)
        n = len(known)
        self.median_ = (known[(n - 1) // 2] + known[n // 2]) / 2
        filled = [r["area"] if r["area"] is not None else self.median_ for r in rows]
        self.low_, self.high_ = min(filled), max(filled)
        self.cities_ = sorted({r["city"] for r in rows})
        return self

    def transform(self, rows):
        out = []
        for r in rows:
            area = r["area"] if r["area"] is not None else self.median_
            scaled = round((area - self.low_) / (self.high_ - self.low_), 2)
            out.append([scaled] + [1 if r["city"] == c else 0 for c in self.cities_])
        return out


train = [{"area": 600, "city": "Dhaka"}, {"area": None, "city": "Sylhet"},
         {"area": 1000, "city": "Khulna"}, {"area": 1400, "city": "Dhaka"}]
live = [{"area": None, "city": "Khulna"}, {"area": 1800, "city": "Barishal"}]

prep = RowPreparer().fit(train)
print("median:", prep.median_, "range:", prep.low_, prep.high_)
print("columns:", ["area"] + prep.cities_)
for row in prep.transform(live):
    print(row)
```

What is new here:

* Each column type has its own treatment, and `fit` stores everything `transform` needs: median, range and the
  list of cities. The output is `median: 1000.0 range: 600 1400` and `columns: ['area', 'Dhaka', 'Khulna', 'Sylhet']`.
* The live row with a missing area gets the **training** median: `[0.5, 0, 1, 0]`.
* Barishal was never seen, so all city columns are 0: `[1.5, 0, 0, 0]` - the behaviour of
  `handle_unknown="ignore"`.
* 1800 is outside the training range and scales to 1.5. A transformer does not clip by itself; checking ranges is
  the job of input validation.

## Common mistakes

* **Preprocessing outside the pipeline** and then cross-validating only the model - leakage across folds.
* **Calling `fit_transform` on test data** instead of letting the fitted pipeline transform it.
* **Saving only the model** and re-implementing preprocessing in the API code - the two drift apart.
* **Wrong parameter names in grid search** (`alpha` instead of `model__alpha`).
* **`OneHotEncoder` without `handle_unknown="ignore"`** crashing in production when a new category appears (or
  deliberately leaving the default to fail loudly - decide consciously).
* **Loading a pickled pipeline with a different scikit-learn version** - pin versions in `requirements.txt`.

## Try it yourself

Three short drills. Change one of the plain-Python pipelines above and run it.

1. **Scale with training numbers.** A scaler learned mean 50 and standard deviation 10. Transform `[70, 45]`.
   *Expected:* `[2.0, -0.5]`.
2. **An unknown bucket.** Add an `other` column to `RowPreparer` that is 1 when the city was not seen in training.
   *Expected:* the Barishal row becomes `[1.5, 0, 0, 0, 1]`.
3. **A third step.** Write a transformer that squares every value and put it **before** `Standardise` in the first
   example. *Expected:* the pipeline still runs without any change to the `Pipeline` class, and the learned means
   become the means of the squared values, about `[27.167, 6179.167]`.

If a new step forces you to edit `Pipeline` itself, the step does not follow the `fit`/`transform` contract.

## Mini assignment

Rebuild the house-price pipeline locally and compare `Ridge` with `RandomForestRegressor` by 5-fold CV MAE, swapping
only the `model` step. Then, on purpose, scale the whole `X` before splitting and cross-validate the model alone.
Record both CV scores and explain in two sentences why the leaky version is not trustworthy even if the number
looks similar.

## Summary

* A pipeline chains transformers and a final model into one estimator with one `fit` and one `predict`.
* `fit` learns every step from training data; `predict` only transforms - no leakage, no forgotten steps.
* `ColumnTransformer` handles numeric and categorical columns differently inside the same pipeline.
* Cross-validate, tune (`step__param`) and save the whole pipeline, never the model alone.
