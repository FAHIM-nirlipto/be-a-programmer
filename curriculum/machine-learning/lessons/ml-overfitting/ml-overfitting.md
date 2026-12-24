---
id: ml-overfitting
title: "Overfitting, Underfitting and Data Leakage"
module: ml-overfitting
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-cross-validation]
objectives:
  - Recognise overfitting and underfitting from training versus test scores.
  - Explain the bias-variance trade-off with model complexity.
  - Apply the main remedies - more data, simpler models, regularisation, early stopping.
  - Detect data leakage, the bug that makes a model look too good to be true.
challenges: [ml-overfitting-ch-leaky-evaluation]
quiz:
  - type: choice
    question: Training accuracy 99%, test accuracy 68%. What is the most likely diagnosis?
    options: ["Underfitting", "Overfitting", "A perfect model", "Wrong metric"]
    answer: 1
    explanation: A big gap between training and test performance means the model memorised the training data instead of learning general patterns.
  - type: choice
    question: Training R² = 0.21 and test R² = 0.19. What should you try?
    options:
      - "Regularise more strongly"
      - "Add informative features or use a more flexible model - it is underfitting"
      - "Remove training data"
      - "Nothing, the gap is small so the model is good"
    answer: 1
    explanation: Both scores are low and close together, so the model is too simple (high bias). More capacity or better features is the fix.
  - type: output
    question: A "model" that memorises the training rows is evaluated. What does this print?
    code: |
      train = {1: 10, 2: 20, 3: 30}
      test = {4: 40, 5: 50}
      def predict(x):
          return train.get(x, 0)
      def accuracy(data):
          return sum(predict(x) == y for x, y in data.items()) / len(data)
      print(accuracy(train), accuracy(test))
    answer: "1.0 0.0"
    explanation: A lookup table is perfect on rows it has seen and useless on new rows - the extreme case of overfitting.
  - type: choice
    question: Which of these is data leakage?
    options:
      - "Using 5-fold cross-validation"
      - "Fitting a StandardScaler on the full dataset before train_test_split"
      - "Using a random_state"
      - "Dropping an ID column"
    answer: 1
    explanation: The scaler's mean and std then include test rows, so information from the test set influences training.
  - type: choice
    question: What does L2 regularisation (Ridge) do to a linear model?
    options:
      - "Adds more features"
      - "Penalises large coefficients, pulling them towards zero and reducing variance"
      - "Removes the intercept"
      - "Makes training data larger"
    answer: 1
    explanation: The penalty makes the model prefer smaller, smoother weights, which generalise better when there are many features or few rows.
  - type: output
    question: Validation loss is recorded per round. What does this print?
    code: |
      losses = [0.9, 0.6, 0.5, 0.55, 0.45, 0.5, 0.6]
      best = min(range(len(losses)), key=lambda i: losses[i])
      print(best + 1, losses[best])
    answer: "5 0.45"
    explanation: The lowest validation loss is at round 5. The small rise at round 4 was not the end, which is why early stopping waits a few rounds (patience) before giving up.
  - type: choice
    question: A model predicts whether a customer will cancel. One feature is "cancellation_reason_code" and accuracy is 100%. What is going on?
    options:
      - "The model is excellent"
      - "Target leakage - the code only exists after a customer has cancelled, so it will be empty when a real prediction is needed"
      - "Underfitting"
      - "The test set is too large"
    answer: 1
    explanation: Ask of every feature whether its value is known at the moment of prediction. A consequence of the target is not.
exercise:
  prompt: >
    Compare a memorising **1-nearest-neighbour** model with a **least-squares line**. Print `name train MAE test X`
    for both models, i.e. `1-NN train A test B` and `line train C test D` (MAE rounded to 3). The starter only measures
    each model on the data it was trained on, which makes 1-NN look perfect.
  language: python
  starter: |
    train_x = [1, 2, 3, 4, 5, 6, 7, 8]
    train_y = [3.1, 4.8, 7.4, 8.6, 11.5, 12.2, 15.3, 16.4]
    test_x = [1.5, 3.5, 5.5, 7.5]
    test_y = [4.2, 7.9, 11.6, 15.1]


    def nn_predict(x):
        best = min(range(len(train_x)), key=lambda i: abs(train_x[i] - x))
        return train_y[best]


    mx = sum(train_x) / len(train_x)
    my = sum(train_y) / len(train_y)
    slope = sum((a - mx) * (b - my) for a, b in zip(train_x, train_y)) / sum((a - mx) ** 2 for a in train_x)
    intercept = my - slope * mx


    def line_predict(x):
        return intercept + slope * x


    def mae(model, xs, ys):
        return round(sum(abs(model(x) - y) for x, y in zip(xs, ys)) / len(xs), 3)


    for name, model in (("1-NN", nn_predict), ("line", line_predict)):
        print(name, "train", mae(model, train_x, train_y))
  expectedOutput: |
    1-NN train 0.0 test 0.475
    line train 0.388 test 0.265
  hint: Call mae a second time with test_x and test_y and print both numbers on the same line.
  solution: |
    train_x = [1, 2, 3, 4, 5, 6, 7, 8]
    train_y = [3.1, 4.8, 7.4, 8.6, 11.5, 12.2, 15.3, 16.4]
    test_x = [1.5, 3.5, 5.5, 7.5]
    test_y = [4.2, 7.9, 11.6, 15.1]


    def nn_predict(x):
        best = min(range(len(train_x)), key=lambda i: abs(train_x[i] - x))
        return train_y[best]


    mx = sum(train_x) / len(train_x)
    my = sum(train_y) / len(train_y)
    slope = sum((a - mx) * (b - my) for a, b in zip(train_x, train_y)) / sum((a - mx) ** 2 for a in train_x)
    intercept = my - slope * mx


    def line_predict(x):
        return intercept + slope * x


    def mae(model, xs, ys):
        return round(sum(abs(model(x) - y) for x, y in zip(xs, ys)) / len(xs), 3)


    for name, model in (("1-NN", nn_predict), ("line", line_predict)):
        print(name, "train", mae(model, train_x, train_y), "test", mae(model, test_x, test_y))
---

## Why it matters

The goal of machine learning is not to describe the past perfectly - it is to predict **new** data well. A model
that memorises its training rows looks brilliant in a notebook and fails on day one in production. The opposite
failure, a model too simple to capture the pattern, wastes the data you collected. Recognising which of the two
you have, and fixing it, is a core everyday skill. Data leakage - information from the answer sneaking into
training - produces the most embarrassing failure of all: a model that looks *too* good and is useless.

## The simple explanation

* **Underfitting (high bias):** the model is too simple. Training error is high *and* test error is high.
  Example: a straight line through clearly curved data.
* **Overfitting (high variance):** the model is too flexible for the amount of data. Training error is very low,
  test error much higher. It learned the noise. Example: a 1-nearest-neighbour model or an unlimited decision tree.
* **Good fit:** training and test errors are both reasonably low and close to each other.

As model complexity grows (tree depth, polynomial degree, number of features), training error keeps falling, but
test error falls and then rises again. The sweet spot in the middle is the **bias-variance trade-off**.

Remedies for **overfitting**: more training data; a simpler model (`max_depth`, fewer features); **regularisation**
(Ridge/L2 and Lasso/L1 for linear models, the `C` parameter in logistic regression - smaller `C` = stronger
regularisation); **early stopping** in iterative training; **ensembles** (random forests average away variance).

Remedies for **underfitting**: better or more features, a more flexible model, less regularisation, training
longer.

**Data leakage** is when training uses information that would not be available at prediction time:

* **Train-test contamination** - test rows (or duplicates of them) inside training data.
* **Preprocessing leakage** - scaler, imputer or feature selection fitted on all data before the split.
* **Target leakage** - a feature that is a consequence of the target (`refund_issued` for predicting
  complaints, `final_score` for predicting `passed`).
* **Time leakage** - training on the future to predict the past.

The warning sign: a score that is suspiciously high (99% on a hard problem) or a single feature with enormous
importance. Treat "too good to be true" as a bug report.

## Real-world analogy

Two students prepare for an exam. One memorises the answers to last year's paper word for word - perfect on that
paper, lost on new questions (overfitting). The other only reads the chapter titles - mediocre on every paper
(underfitting). The student who practises varied problems understands the ideas and does well on new questions.
Leakage is the student who saw this year's exam paper in advance: a perfect score that tells you nothing about
what they know.

## Visual explanation

```text
 error
   |\                                    test error
   | \                               ..''
   |  \  underfit          overfit ..'
   |   '.             .......''
   |     '.......''''        \
   |        '''''-----...__   \  <- gap = variance
   |                       '''---.....  training error
   +----------------------+---------------------------- model complexity
     simple (high bias)   sweet spot      complex (high variance)
```

## Code example

Polynomial models of growing degree on noisy data, fitted by plain least squares (normal equations solved with
Gaussian elimination), showing training and test error:

```python
import random

rng = random.Random(1)
def truth(x):
    return 2 + 1.5 * x - 0.2 * x * x
train = [(x / 2, truth(x / 2) + rng.gauss(0, 0.6)) for x in range(0, 20, 2)]   # 10 points
test = [(x / 2, truth(x / 2) + rng.gauss(0, 0.6)) for x in range(1, 20, 2)]    # 10 different points

def solve(A, b):
    n = len(A)
    M = [row[:] + [v] for row, v in zip(A, b)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                M[r] = [a - f * m for a, m in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

def features(x, degree):
    s = x / 10                                   # scale x into 0..1 so x**8 stays small
    return [s ** d for d in range(degree + 1)]

def fit_poly(data, degree, ridge=0.0):
    X = [features(x, degree) for x, _ in data]
    y = [t for _, t in data]
    k = degree + 1
    XtX = [[sum(r[i] * r[j] for r in X) + (ridge if i == j and i > 0 else 0) for j in range(k)]
           for i in range(k)]
    Xty = [sum(r[i] * t for r, t in zip(X, y)) for i in range(k)]
    return solve(XtX, Xty)

def mse(w, data):
    deg = len(w) - 1
    return sum((sum(c * f for c, f in zip(w, features(x, deg))) - t) ** 2 for x, t in data) / len(data)

for degree in (0, 1, 2, 5, 8):
    w = fit_poly(train, degree)
    print(f"degree {degree}: train MSE {mse(w, train):7.3f}   test MSE {mse(w, test):9.3f}")

w = fit_poly(train, 8, ridge=0.01)
print(f"degree 8 + ridge: train MSE {mse(w, train):7.3f}   test MSE {mse(w, test):9.3f}")
```

With scikit-learn (run locally, `pip install "scikit-learn>=1.5" "numpy>=2.0,<3"`):

```python norun
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(1)
X = rng.uniform(0, 10, size=(120, 1))
y = 2 + 1.5 * X[:, 0] - 0.2 * X[:, 0] ** 2 + rng.normal(0, 0.6, size=120)

depths = [1, 2, 3, 5, 8, 12, None]
train_scores, val_scores = validation_curve(DecisionTreeRegressor(random_state=0), X, y,
                                            param_name="max_depth", param_range=depths, cv=5)
for d, tr, va in zip(depths, train_scores.mean(axis=1), val_scores.mean(axis=1)):
    print(f"max_depth={d}: train R2 {tr:.3f}  validation R2 {va:.3f}")

poly_ridge = make_pipeline(PolynomialFeatures(8), StandardScaler(), Ridge(alpha=1.0)).fit(X, y)
```

## Step-by-step walkthrough

1. The true relationship is a gentle curve (degree 2) plus random noise. Training and test points come from the
   same process but are different points.
2. `fit_poly` builds the polynomial features `1, s, s², ...` (with `s = x / 10`, a simple scaling so high powers
   stay comparable) and solves the least-squares normal equations. The optional `ridge` term adds a penalty to the
   diagonal - that is L2 regularisation. Without the scaling, the penalty would barely touch the huge `x⁸` column.
3. Degree 0 (a constant) and degree 1 (a line) underfit: both errors are high.
4. Degree 2 matches the truth: test error is lowest.
5. Degree 5 and 8 drive training error towards zero while test error grows - at degree 8 the curve wiggles
   through the noise and the test MSE is several times worse than degree 2.
6. Adding a small ridge penalty to degree 8 tames the wiggles: training error rises slightly, test error drops back
   to the level of the degree-2 model, without changing the features.
7. `validation_curve` in scikit-learn automates the same experiment with cross-validation for any hyperparameter.

## Another worked example

The first example controlled complexity with the polynomial degree. In iterative training the dial is the **number
of rounds**. This tiny boosting model adds one small correction per round, and **early stopping** watches a
validation set to decide when to stop.

```python
import random

rng = random.Random(7)


def make(n):
    xs = [rng.uniform(0, 10) for _ in range(n)]
    return [(x, (3 if x > 4 else 0) + 0.5 * x + rng.gauss(0, 1.5)) for x in xs]

train, valid = make(30), make(30)

def best_stump(xs, residuals):
    options = []
    for cut in sorted(xs)[1:]:
        left = [r for x, r in zip(xs, residuals) if x < cut]
        right = [r for x, r in zip(xs, residuals) if x >= cut]
        a, b = sum(left) / len(left), sum(right) / len(right)
        sse = sum((r - a) ** 2 for r in left) + sum((r - b) ** 2 for r in right)
        options.append((sse, cut, a, b))
    return min(options)[1:]

def mse(pred, data):
    return sum((p - y) ** 2 for p, (_, y) in zip(pred, data)) / len(data)

xs = [x for x, _ in train]
fit_pred, val_pred = [0.0] * len(train), [0.0] * len(valid)
best_mse, best_round, waited = float("inf"), 0, 0
for i in range(1, 201):
    cut, a, b = best_stump(xs, [y - p for (_, y), p in zip(train, fit_pred)])
    fit_pred = [p + 0.3 * (a if x < cut else b) for p, (x, _) in zip(fit_pred, train)]
    val_pred = [p + 0.3 * (a if x < cut else b) for p, (x, _) in zip(val_pred, valid)]
    score = mse(val_pred, valid)
    if score < best_mse:
        best_mse, best_round, waited = score, i, 0
    else:
        waited += 1
    if waited == 15:                     # patience: 15 rounds without improvement
        break
print(f"stopped at round {i}, best round {best_round}")
print(f"validation MSE at best round {best_mse:.2f}, at stop {score:.2f}")
print(f"training MSE at stop {mse(fit_pred, train):.2f}")
```

What is new here:

* Each round fits a **stump** (one split) to what is still unexplained, and adds only 30% of it.
* `stopped at round 44, best round 29` shows that training went on for 15 more rounds, found nothing better and
  gave up. You keep the model as it was at round 29.
* The validation MSE was `2.42` at the best round and `2.49` at the stop, while the training MSE had already fallen
  to `0.80`: the extra rounds were learning noise.
* The validation set chose the number of rounds, so report the final quality on a third, untouched test set.

## Common mistakes

* **Judging a model by its training score.**
* **"Fixing" overfitting by tuning on the test set** - now the test set is overfitted too. Tune with CV on training
  data.
* **Ignoring a tiny gap with low scores** - that is underfitting, not success.
* **Celebrating 99% accuracy without checking for leakage** - duplicates across splits, preprocessing fitted on all
  rows, features that encode the target.
* **Regularising unscaled features** - the penalty then hits features unevenly. Scale before Ridge/Lasso.
* **Assuming more complex models always win**; with small data, simpler models often generalise better.

## Try it yourself

Three short drills. Think about the diagnosis before you write any code.

1. **Name the problem.** Decide for each pair of (training, test) accuracy: (0.99, 0.71), (0.62, 0.60),
   (0.86, 0.84). *Expected:* overfitting, underfitting, good fit.
2. **Early stopping by hand.** Validation errors per round are `[9, 7, 5, 4.5, 4.6, 4.4, 4.8, 4.9, 5.1]` and the
   patience is 3. At which round does training stop, and which round do you keep? *Expected:* stops at round `9`,
   keeps round `6`.
3. **More ridge.** In the first code example, fit degree 8 with `ridge=10` and compare it with `ridge=0.01`.
   *Expected:* both the training and the test MSE become much worse - too much regularisation underfits.

One change at a time: if you add data, simplify and regularise all at once, you never learn which one helped.

## Mini assignment

On `datasets/ml/student_performance.csv`, predict `final_score` from `study_hours` with the polynomial code above
(degrees 1, 2, 4, 8) using the first 150 rows for training and the last 50 for testing. Print train and test MSE
for each degree, then add one deliberately leaky feature (`passed`) and show how the test error collapses - and
explain why that model would fail in real life.

## Summary

* Underfitting: both errors high. Overfitting: training error low, test error much higher.
* Complexity trades bias for variance; find the sweet spot with validation data.
* Fix overfitting with more data, simpler models, regularisation, early stopping or ensembles.
* Data leakage makes models look too good; check splits, preprocessing and features whenever scores surprise you.
