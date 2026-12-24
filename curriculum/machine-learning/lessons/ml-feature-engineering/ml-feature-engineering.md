---
id: ml-feature-engineering
title: "Feature Engineering: Encoding, Scaling and New Features"
module: ml-feature-engineering
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-eda]
objectives:
  - Turn categorical columns into numbers with one-hot encoding (and know when label encoding is wrong).
  - Scale numeric features with min-max scaling and standardisation.
  - Create derived features such as ratios, flags and bins.
  - Fit every transformation on training data only and reuse it on new data.
challenges: [ml-feature-engineering-ch-one-hot, ml-feature-engineering-ch-min-max-scale]
quiz:
  - type: choice
    question: Why is encoding cities as Dhaka=0, Sylhet=1, Khulna=2 risky for a linear model?
    options:
      - "Numbers use more memory than text"
      - "It invents an order and distances (Khulna is 'twice' Sylhet) that do not exist"
      - "Linear models cannot read the number 0"
      - "It is not risky"
    answer: 1
    explanation: A linear model multiplies the code by a weight, so it assumes the categories lie on a line. One-hot encoding avoids that.
  - type: output
    question: What does this print?
    code: |
      values = [10, 20, 40]
      lo, hi = min(values), max(values)
      print([round((v - lo) / (hi - lo), 2) for v in values])
    answer: "[0.0, 0.33, 1.0]"
    explanation: Min-max scaling maps the minimum to 0 and the maximum to 1; 20 is one third of the way.
  - type: choice
    question: A scaler is fitted on the training data with min=100, max=500. A new house has area 650. What does min-max scaling produce?
    options: ["1.0, it is clipped automatically", "1.375", "An error", "0.0"]
    answer: 1
    explanation: (650 - 100) / (500 - 100) = 1.375. Plain min-max scaling does not clip; values outside the training range fall outside 0..1. (scikit-learn's MinMaxScaler has clip=False by default.)
  - type: choice
    question: Which models generally do NOT need feature scaling?
    options:
      - "k-nearest neighbours and k-means"
      - "Decision trees and random forests"
      - "Logistic regression trained with gradient descent"
      - "Support vector machines"
    answer: 1
    explanation: Trees split on one feature at a time with thresholds, so the unit of a feature does not matter. Distance- and gradient-based models are sensitive to scale.
  - type: output
    question: What does this print?
    code: |
      categories = ["Dhaka", "Khulna", "Sylhet"]
      print([1 if "Rajshahi" == c else 0 for c in categories])
    answer: "[0, 0, 0]"
    explanation: A category that was never seen in training matches no column, so the row is all zeros. This mirrors handle_unknown="ignore".
  - type: choice
    question: You want to predict whether a customer will buy this week. Which derived feature is safe to use?
    options:
      - "Total amount the customer spends this week"
      - "Days since the customer's previous purchase, measured on Monday morning"
      - "Number of receipts printed for the customer this week"
      - "Whether a delivery was made to the customer this week"
    answer: 1
    explanation: Only the days since the previous purchase is known at the moment of prediction. The other three exist only because of the purchase you are trying to predict.
exercise:
  prompt: >
    Build model-ready rows: **one-hot encode** `city` using the categories in **sorted** order and **min-max scale**
    `area`. Print the column names list, then one list per row with the one-hot integers followed by the scaled
    area rounded to 3 decimals. The starter uses label encoding and raw areas.
  language: python
  starter: |
    cities = ["Dhaka", "Sylhet", "Dhaka", "Khulna"]
    areas = [1200, 800, 1500, 1000]
    codes = {c: i for i, c in enumerate(sorted(set(cities)))}
    print("columns", ["city_code", "area"])
    for c, a in zip(cities, areas):
        print([codes[c], a])
  expectedOutput: |
    columns ['Dhaka', 'Khulna', 'Sylhet', 'area_scaled']
    [1, 0, 0, 0.571]
    [0, 0, 1, 0.0]
    [1, 0, 0, 1.0]
    [0, 1, 0, 0.286]
  hint: For each row build [1 if c == cat else 0 for cat in categories] and append round((a - lo) / (hi - lo), 3).
  solution: |
    cities = ["Dhaka", "Sylhet", "Dhaka", "Khulna"]
    areas = [1200, 800, 1500, 1000]
    categories = sorted(set(cities))
    lo, hi = min(areas), max(areas)
    print("columns", categories + ["area_scaled"])
    for c, a in zip(cities, areas):
        one_hot = [1 if c == cat else 0 for cat in categories]
        print(one_hot + [round((a - lo) / (hi - lo), 3)])
---

## Why it matters

Models only understand numbers, and they only understand them *in the form you give them*. The same data can
produce a mediocre or an excellent model depending on how it is encoded. Turning "city" into numbers the right
way, putting features on comparable scales and adding a clever derived column (price per square foot, days since
last purchase) often improves results more than switching to a fancier algorithm. Feature engineering is where
your understanding of the problem enters the model.

## The simple explanation

**Categorical features** (city, colour, plan type) need encoding:

* **One-hot encoding** creates one 0/1 column per category. `city=Sylhet` becomes `Dhaka=0, Khulna=0, Sylhet=1`.
  No fake order. The cost is more columns, so very high-cardinality columns (thousands of product IDs) need other
  tricks (grouping rare categories into "other", target encoding).
* **Ordinal encoding** (`low=0, medium=1, high=2`) is fine when the order is real, such as sizes or education
  levels - and for tree models, which do not assume equal spacing.

**Numeric features** often need **scaling**, because many models compare or combine features directly. If area
goes up to 3,000 and bedrooms only to 5, distance-based models (k-NN, k-means) are dominated by area, and gradient
descent converges slowly.

* **Min-max scaling:** `(x - min) / (max - min)` -> values in 0..1 on the training data.
* **Standardisation (z-score):** `(x - mean) / std` -> mean 0, std 1. Less affected by a single extreme value
  than min-max, and the default choice for linear models, SVMs and neural networks.
* Trees and forests do not need scaling.

**Derived features** add knowledge: ratios (`price / area`), differences (`2026 - year_built`), flags
(`has_garden`), counts, bins (`age_band`), date parts (month, weekday) and text features (message length,
number of digits, count of words like "free").

The golden rule: **a transformation is "fitted"** - it learns numbers (min, max, mean, category list) from data.
Fit on the **training set only**, then apply the same fitted numbers to the test set and to live requests.

## Real-world analogy

Comparing athletes by "height in millimetres" and "medals won" without adjusting is like letting a 1,800 mm
height outvote 3 gold medals just because the number is bigger. Scaling puts each measure on the same ruler.
One-hot encoding is like a hotel's room-service form: instead of writing "breakfast type = 2", there is a
separate tick box for each option.

## Visual explanation

```text
 city     area           one-hot city              min-max area (train min 800, max 1500)
 +--------+------+       +-------+--------+--------+  +-------------+
 | Dhaka  | 1200 |  -->  |   1   |   0    |   0    |  | 400/700=0.571|
 | Sylhet |  800 |       |   0   |   0    |   1    |  |   0/700=0.0  |
 | Dhaka  | 1500 |       |   1   |   0    |   0    |  | 700/700=1.0  |
 | Khulna | 1000 |       |   0   |   1    |   0    |  | 200/700=0.286|
 +--------+------+       +-Dhaka-+-Khulna-+-Sylhet-+  +-area_scaled-+
```

## Code example

A small "fit on train, transform anything" encoder in plain Python:

```python
class OneHot:
    def fit(self, values):
        self.categories = sorted(set(values))
        return self

    def transform(self, values):
        # unknown categories become all zeros instead of crashing
        return [[1 if v == c else 0 for c in self.categories] for v in values]


class Standardiser:
    def fit(self, values):
        n = len(values)
        self.mean = sum(values) / n
        self.std = (sum((v - self.mean) ** 2 for v in values) / n) ** 0.5 or 1.0
        return self

    def transform(self, values):
        return [round((v - self.mean) / self.std, 3) for v in values]


train = [("Dhaka", 1200, 6100), ("Sylhet", 800, 2400), ("Dhaka", 1500, 7200), ("Khulna", 1000, 2500)]
test = [("Sylhet", 1100, 3300), ("Rajshahi", 900, 2100)]      # Rajshahi never seen in training

enc = OneHot().fit([r[0] for r in train])
scaler = Standardiser().fit([r[1] for r in train])
print("categories:", enc.categories)
print("area mean/std:", scaler.mean, round(scaler.std, 2))

for name, rows in (("train", train), ("test", test)):
    hot = enc.transform([r[0] for r in rows])
    z = scaler.transform([r[1] for r in rows])
    for r, h, s in zip(rows, hot, z):
        price_per_sqft = round(r[2] * 1000 / r[1])       # derived feature
        print(name, h, s, price_per_sqft)
```

The scikit-learn equivalent (run locally after `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train = pd.DataFrame({"city": ["Dhaka", "Sylhet", "Dhaka", "Khulna"], "area": [1200, 800, 1500, 1000]})
test = pd.DataFrame({"city": ["Sylhet", "Rajshahi"], "area": [1100, 900]})

prep = ColumnTransformer([
    ("city", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["city"]),
    ("area", StandardScaler(), ["area"]),
])
prep.fit(train)                      # learns categories, mean and std from TRAIN only
print(prep.get_feature_names_out())  # ['city__city_Dhaka' 'city__city_Khulna' 'city__city_Sylhet' 'area__area']
print(prep.transform(test))
```

## Step-by-step walkthrough

1. `OneHot.fit` remembers the sorted list of categories seen in training. `transform` builds one 0/1 column per
   remembered category.
2. `Rajshahi` was never seen, so it becomes all zeros - the same behaviour as scikit-learn's
   `handle_unknown="ignore"`. The default in scikit-learn is to raise an error, which is safer during development.
3. `Standardiser.fit` learns the training mean (1125) and population std. The `or 1.0` avoids dividing by zero for
   a constant column.
4. The test rows are transformed with the **training** mean and std - never refit on test data.
5. `price_per_sqft` is a derived feature. Careful: it uses the price, which is the *target* in a price model.
   It is fine for analysis, but feeding it to a price model would be leakage. Always ask "would I know this value
   at prediction time?"
6. `ColumnTransformer` applies a different transformer to each group of columns and glues the results together;
   you will put it inside a `Pipeline` in a later lesson.

## Another worked example

A subscription shop wants model-ready features for its members: a plan level, a city, a signup date and money
spent. This time the columns need ordinal encoding, grouping of rare categories, a date difference and a bin.

```python
from datetime import date

train = [("Basic", "Dhaka", "2026-01-05", 300), ("Gold", "Dhaka", "2026-03-20", 1500),
         ("Silver", "Sylhet", "2026-02-14", 900), ("Basic", "Dhaka", "2026-03-01", 200),
         ("Silver", "Sylhet", "2026-01-30", 700), ("Gold", "Bogura", "2026-02-02", 2100)]

PLAN_ORDER = {"Basic": 0, "Silver": 1, "Gold": 2}      # a real order, so ordinal codes are fine
TODAY = date(2026, 4, 1)

counts = {}
for _, city, _, _ in train:
    counts[city] = counts.get(city, 0) + 1
common = {city for city, n in counts.items() if n >= 2}   # learned from TRAIN only
print("common cities:", sorted(common))


def features(plan, city, joined, spent):
    days = (TODAY - date.fromisoformat(joined)).days
    band = "low" if spent < 500 else "mid" if spent < 1500 else "high"
    return [PLAN_ORDER[plan], city if city in common else "other", days, band]


print(["plan_code", "city_group", "days_since_join", "spend_band"])
for row in train[:2]:
    print(features(*row))
print(features("Silver", "Khulna", "2026-03-31", 1500))
```

What is new here:

* **Ordinal encoding** is correct for plans because `Basic < Silver < Gold` is a real order.
* **Rare categories** are grouped: only `Dhaka` and `Sylhet` appear at least twice, so the first line is
  `common cities: ['Dhaka', 'Sylhet']`, and an unseen city such as `Khulna` becomes `other`.
* A **date** is useless as text, but "days since joining" is a number: the rows print
  `[0, 'Dhaka', 86, 'low']` and `[2, 'Dhaka', 12, 'high']`.
* A **bin** turns money into three bands; `1500` falls in `high`, so the last line is
  `[1, 'other', 1, 'high']`.
* The list of common cities is a fitted value, exactly like a mean: it comes from training rows only.

## Common mistakes

* **Label-encoding nominal categories** for linear or distance-based models.
* **Fitting scalers or encoders on all data** before splitting - leakage.
* **Forgetting unknown categories** at prediction time; decide between raising an error and ignoring.
* **Scaling the target by accident** together with the features, then reporting errors in the wrong units.
* **Creating features from the target** (like price per sqft for a price model) - leakage in disguise.
* **One-hot encoding an ID column** with thousands of values - it explodes the feature count and learns nothing
  general.

## Try it yourself

Work these out by hand first, then check them in Python.

1. Min-max scale `[50, 75, 100, 150]`. *Expected:* `[0.0, 0.25, 0.5, 1.0]`.
2. A scaler learned `min=50` and `max=150` from those values. Scale the new value `200` with it.
   *Expected:* `1.5`, a value outside 0..1.
3. Standardise `[2, 4, 4, 4, 5, 5, 7, 9]` with the population std (divide by `n`). *Expected:* mean `5.0`, std
   `2.0`, result `[-1.5, -0.5, -0.5, -0.5, 0.0, 0.0, 1.0, 2.0]`.

After every transformation, ask which numbers it learned and from which rows.

## Mini assignment

For `datasets/ml/house_prices.csv`, build features by hand: one-hot `city`, standardise `area_sqft`,
`age_years` and `distance_km` (fit on the first 180 rows, apply to the last 60), and add `rooms = bedrooms +
bathrooms` and `is_new = age_years < 5`. Print the feature names and the first three transformed test rows.
Explain in a comment which of your features would be available when a new listing arrives.

## Summary

* One-hot encode nominal categories; use ordinal codes only for truly ordered values.
* Scale numeric features for distance- and gradient-based models (min-max or standardisation); trees do not
  care.
* Derived features carry domain knowledge - but never derive them from the target.
* Fit transformations on training data only, then apply them unchanged everywhere else.
