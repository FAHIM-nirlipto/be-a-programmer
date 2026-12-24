---
id: ml-regression
title: "Linear Regression: Predicting Numbers"
module: ml-regression
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ml-sklearn]
objectives:
  - Explain linear regression as fitting the best straight line (or plane) through data.
  - Compute the slope and intercept with the least-squares formulas by hand.
  - Evaluate a regression model with MAE, RMSE and R².
  - Read coefficients and residuals, and know the model's main assumptions.
challenges: [ml-regression-ch-least-squares, ml-regression-ch-gradient-descent-predict]
projects: [ml-house-price-prediction]
quiz:
  - type: choice
    question: What does "least squares" minimise?
    options:
      - "The number of wrong predictions"
      - "The sum of squared differences between predictions and true values"
      - "The largest error only"
      - "The number of features"
    answer: 1
    explanation: The line is chosen so that the sum (or mean) of squared residuals is as small as possible.
  - type: output
    question: What does this print?
    code: |
      y_true = [10, 20, 30]
      y_pred = [12, 18, 33]
      errors = [p - t for p, t in zip(y_pred, y_true)]
      print(sum(abs(e) for e in errors) / len(errors))
    answer: "2.3333333333333335"
    explanation: Absolute errors are 2, 2 and 3. Their mean (the MAE) is 7 / 3.
  - type: choice
    question: A model has R² = 0 on the test set. What does that mean?
    options:
      - "Perfect predictions"
      - "It does no better than always predicting the mean of y"
      - "It is 0% accurate"
      - "The data has no rows"
    answer: 1
    explanation: R² compares your squared error with that of the mean-only baseline. 1 is perfect, 0 equals the baseline, negative is worse than the baseline.
  - type: choice
    question: "price = 400 + 350 * area_100sqft. How should you read the 350?"
    options:
      - "Every house costs 350"
      - "Each extra 100 sqft adds about 350 (thousand taka) to the predicted price, other things equal"
      - "350 houses were used for training"
      - "The model is 350% accurate"
    answer: 1
    explanation: A coefficient is the change in the prediction for a one-unit increase of that feature, holding the other features fixed.
  - type: output
    question: What does this print?
    code: |
      errors = [3, -4]
      mae = sum(abs(e) for e in errors) / len(errors)
      rmse = (sum(e * e for e in errors) / len(errors)) ** 0.5
      print(mae, round(rmse, 2))
    answer: "3.5 3.54"
    explanation: The MAE is (3 + 4) / 2. The RMSE is the square root of (9 + 16) / 2 = 12.5, so the larger miss counts a little more.
  - type: choice
    question: Residuals from a straight line are positive for small and large x, and negative in the middle. What does this pattern tell you?
    options:
      - "The model is perfect"
      - "The relationship is curved, so a straight line in x is the wrong shape"
      - "The target column contains text"
      - "You need fewer rows"
    answer: 1
    explanation: Good residuals scatter around 0 with no shape. A U shape means there is structure left that a new feature such as x² could capture.
exercise:
  prompt: >
    Fit a simple linear regression `price = intercept + slope * area` with the **least-squares formulas** and print
    `slope S`, `intercept B` (both rounded to 2 decimals) and `predict(9) P` (rounded to 2). Area is in hundreds of
    square feet and price in thousand taka. The starter just draws a line through the first and last point.
  language: python
  starter: |
    area = [5, 7, 8, 10, 12]
    price = [2200, 2900, 3300, 4000, 4700]

    slope = (price[-1] - price[0]) / (area[-1] - area[0])
    intercept = price[0] - slope * area[0]
    print("slope", round(slope, 2))
    print("intercept", round(intercept, 2))
    print("predict(9)", round(intercept + slope * 9, 2))
  expectedOutput: |
    slope 358.22
    intercept 410.96
    predict(9) 3634.93
  hint: slope = sum((x - mean_x) * (y - mean_y)) / sum((x - mean_x) ** 2); intercept = mean_y - slope * mean_x.
  solution: |
    area = [5, 7, 8, 10, 12]
    price = [2200, 2900, 3300, 4000, 4700]

    mx = sum(area) / len(area)
    my = sum(price) / len(price)
    slope = sum((x - mx) * (y - my) for x, y in zip(area, price)) / sum((x - mx) ** 2 for x in area)
    intercept = my - slope * mx
    print("slope", round(slope, 2))
    print("intercept", round(intercept, 2))
    print("predict(9)", round(intercept + slope * 9, 2))
---

## Why it matters

"How much will this flat sell for?", "How many units will we sell next week?", "What score will this student
get?" - predicting a **number** is called **regression**, and linear regression is its foundation. It is fast,
explainable (each feature gets one number you can read out loud) and surprisingly strong when features are well
engineered. It is also the reference point for every fancier model: if a gradient-boosted ensemble cannot beat a
linear regression, something is wrong with the problem or the data.

## The simple explanation

Linear regression assumes the target is roughly a **weighted sum of the features plus a constant**:

`price ≈ b + w1 * area + w2 * bedrooms + w3 * age ...`

With one feature it is a straight line: `y = b + w * x`, where `w` is the **slope** and `b` the **intercept**
(the prediction when x is 0).

Which line is "best"? The one with the smallest **sum of squared residuals**. A **residual** is
`actual - predicted` for one row. Squaring makes all residuals positive and punishes big misses heavily. This is
called **ordinary least squares** (OLS), and for one feature it has a closed-form answer:

* `slope = Σ (x - x̄)(y - ȳ) / Σ (x - x̄)²`
* `intercept = ȳ - slope * x̄`

With many features scikit-learn solves the same problem with linear algebra; for huge datasets you can use
gradient descent instead (`SGDRegressor`), as in the maths lesson.

Measuring a regression model:

* **MAE** (mean absolute error) - average size of the miss, in the target's units. Easy to explain.
* **RMSE** (root mean squared error) - like MAE but punishes large errors more.
* **R²** - the share of the target's variance the model explains: 1 is perfect, 0 is "no better than predicting
  the mean", negative is worse than that.

Assumptions worth knowing: the relationship is roughly linear, errors have no strong pattern, and features are not
near-copies of each other (multicollinearity makes coefficients unstable). When the relationship curves, add
features like `area²` or use a tree-based model.

## Real-world analogy

A taxi fare is a textbook linear model: a fixed starting fee (the intercept) plus a price per kilometre (the
slope). If you only had a pile of old receipts with distances and totals, least squares is how you would work out
the starting fee and the per-km rate - finding the line that passes as close as possible to all receipts at once.

## Visual explanation

```text
 price
 4700 |                                   *  <- actual
      |                              . '
 4000 |                       * . '        residual = actual - predicted
      |                  . '   |
 3300 |            * '         |  (vertical distance to the line)
 2900 |       *. '
      |    . '
 2200 | *'          fitted line:  price = 410.96 + 358.22 * area
      +----+----+----+----+----+----+----+-- area (100 sqft)
           5    7    8        10        12
```

## Code example

Least squares and the three metrics, by hand:

```python
area = [5, 7, 8, 10, 12, 6, 9]               # hundreds of square feet
price = [2200, 2900, 3300, 4000, 4700, 2700, 3500]

n = len(area)
mx, my = sum(area) / n, sum(price) / n
slope = sum((x - mx) * (y - my) for x, y in zip(area, price)) / sum((x - mx) ** 2 for x in area)
intercept = my - slope * mx
print(f"price = {intercept:.1f} + {slope:.1f} * area")

pred = [intercept + slope * x for x in area]
residuals = [y - p for y, p in zip(price, pred)]
mae = sum(abs(r) for r in residuals) / n
rmse = (sum(r * r for r in residuals) / n) ** 0.5
ss_res = sum(r * r for r in residuals)
ss_tot = sum((y - my) ** 2 for y in price)
print(f"MAE={mae:.1f}  RMSE={rmse:.1f}  R2={1 - ss_res / ss_tot:.4f}")

for x, y, p in zip(area, price, pred):
    print(f"area={x:>2}  actual={y}  predicted={p:7.1f}  residual={y - p:6.1f}")
```

With scikit-learn on the full house dataset (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/house_prices.csv").dropna()
X = pd.get_dummies(df[["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km", "city"]],
                   columns=["city"], drop_first=True)
y = df["price_k"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
print("MAE ", round(mean_absolute_error(y_test, pred), 1))
print("RMSE", round(root_mean_squared_error(y_test, pred), 1))   # added in scikit-learn 1.4
print("R2  ", round(r2_score(y_test, pred), 3))
print(pd.Series(model.coef_, index=X.columns).round(1))
```

## Step-by-step walkthrough

1. The means `mx` and `my` are the centre of the data; the least-squares line always passes through that point.
2. The slope formula is the covariance of x and y divided by the variance of x: how much y moves together with x,
   per unit of x's own spread.
3. The intercept shifts the line so it passes through `(mx, my)`.
4. Residuals are actual minus predicted. Their squared sum is what least squares made as small as possible.
5. MAE and RMSE are in thousand taka, so you can say "we are off by about X on average". RMSE is never smaller than
   MAE; a big gap between them signals a few large misses.
6. R² compares the residual sum of squares with the total spread around the mean.
7. In the scikit-learn version, `get_dummies(..., drop_first=True)` one-hot encodes the city and drops one
   category to avoid perfectly redundant columns. `root_mean_squared_error` exists since scikit-learn 1.4; older
   code used `mean_squared_error(..., squared=False)`, which was later removed.
8. Each coefficient reads as "change in predicted price per unit of this feature, others held fixed".

## Another worked example

The area of a square plot grows with the square of its side, and so does its price. This example fits a straight
line twice, first on the side length and then on a new feature, `side²`, and reads the residuals to judge both.

```python
def fit(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return my - slope * mx, slope


def report(name, xs, ys):
    b, w = fit(xs, ys)
    residuals = [y - (b + w * x) for x, y in zip(xs, ys)]
    rmse = (sum(r * r for r in residuals) / len(residuals)) ** 0.5
    signs = "".join("+" if r > 0 else "-" for r in residuals)
    print(f"{name}: b={b:.1f} w={w:.1f} RMSE={rmse:.1f} signs={signs}")
    return b, w


side = [2, 3, 4, 5, 6, 7]                    # plot side, in units of 10 feet
price = [130, 190, 270, 350, 470, 590]       # thousand taka

report("side   ", side, price)
b, w = report("side^2 ", [s * s for s in side], price)
print("predicted price for side 8:", round(b + w * 8 ** 2, 1))
```

What is new here:

* The model is still linear regression. It is "linear" in the weights, so a squared **feature** lets it follow a
  curve.
* The first line prints `b=-80.7 w=92.0 RMSE=20.9 signs=+----+`: positive at both ends and negative in the middle,
  the classic sign of a curve.
* With `side²` it prints `b=97.7 w=10.2 RMSE=6.3 signs=-++-+-`: the error is more than three times smaller and the signs
  are mixed.
* The last line, `predicted price for side 8: 748.6`, goes outside the training range, so trust it less than
  predictions for sides 2 to 7.

## Common mistakes

* **Judging by training error.** Report MAE/RMSE/R² on the test set.
* **Extrapolating** far outside the training range - a line fitted on 500-2,000 sqft says little about 20,000 sqft.
* **Reading coefficients as causes.** They describe association in this data, given the other features.
* **Ignoring residual patterns.** A curved pattern in residuals vs predictions means the relationship is not
  linear; add features or change models.
* **Outliers dominating.** Squared errors let a few extreme rows pull the line; inspect them, or try a robust model
  such as `HuberRegressor`.
* **Highly correlated features** (area in sqft and in m²) - unstable, meaningless coefficients.

## Try it yourself

Use the formulas from this lesson in plain Python.

1. Fit a line to `x = [1, 2, 3]`, `y = [3, 5, 7]`. *Expected:* slope `2.0`, intercept `1.0`.
2. For the residuals `[1, -1, 4]` compute MAE and RMSE. *Expected:* `2.0` and `2.449` (3 decimals).
3. For `y_true = [2, 4, 6]` and `y_pred = [6, 4, 2]` compute R². *Expected:* `-3.0`, far worse than predicting
   the mean.

After every fit, look at the residuals before you look at R².

## Mini assignment

Using only the standard library, fit `price_k ~ area_sqft` on the first 180 rows of
`datasets/ml/house_prices.csv` and report MAE, RMSE and R² on the last 60 rows. Compare with a baseline that always
predicts the training mean price. Then, if you have scikit-learn, add the other features and the city one-hot
columns and see how much the test MAE improves.

## Summary

* Regression predicts numbers; linear regression models the target as a weighted sum plus an intercept.
* Least squares picks the line with the smallest sum of squared residuals; one feature has a simple formula.
* Report MAE/RMSE (in target units) and R² (vs the mean baseline) on test data.
* Coefficients are "per unit, other features fixed"; check residuals and avoid extrapolation.
