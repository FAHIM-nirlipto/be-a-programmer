---
id: ml-pandas
title: "Pandas: DataFrames, Selection and Group-By"
module: ml-pandas
order: 1
difficulty: beginner
minutes: 50
language: python
prerequisites: [ml-numpy]
objectives:
  - Load a CSV into a DataFrame and inspect it with head, info and describe.
  - Select columns and filter rows with boolean conditions, loc and iloc.
  - Create new columns and handle missing values.
  - Summarise data with groupby and aggregation - and know what it does under the hood.
challenges: [ml-pandas-ch-groupby-reading]
quiz:
  - type: choice
    question: "What does df[df[\"price_k\"] > 5000] return?"
    options:
      - "A boolean Series"
      - "A DataFrame with only the rows whose price_k is above 5000"
      - "The price_k column with values above 5000 set to True"
      - "An error - you must use a loop"
    answer: 1
    explanation: The inner expression builds a boolean mask; indexing the DataFrame with it keeps the matching rows and all columns.
  - type: choice
    question: What is the difference between df.loc and df.iloc?
    options:
      - "loc selects by labels (index labels, column names); iloc selects by integer positions"
      - "loc is for rows, iloc for columns"
      - "iloc is faster but otherwise identical"
      - "There is no difference"
    answer: 0
    explanation: "loc uses labels such as df.loc[5, \"city\"]; iloc uses positions such as df.iloc[0, 2]. Label slices in loc include the end."
  - type: output
    question: This plain-Python code does what df.groupby("city")["price"].mean() does. What does it print?
    code: |
      rows = [("Dhaka", 10), ("Sylhet", 4), ("Dhaka", 14)]
      groups = {}
      for city, price in rows:
          groups.setdefault(city, []).append(price)
      print({c: sum(v) / len(v) for c, v in sorted(groups.items())})
    answer: "{'Dhaka': 12.0, 'Sylhet': 4.0}"
    explanation: Split rows into groups by key, apply mean to each group, combine into one result - split-apply-combine.
  - type: choice
    question: You run df["age"].mean() on a column with some NaN values. What happens by default?
    options:
      - "It raises an error"
      - "It returns NaN"
      - "It skips the NaN values and averages the rest"
      - "It treats NaN as 0"
    answer: 2
    explanation: pandas aggregations use skipna=True by default. Check df["age"].isna().sum() so you know how many values were skipped.
  - type: output
    question: This plain-Python code imitates a left merge of orders with a customer table. What does it print?
    code: |
      city = {1: "Dhaka", 2: "Sylhet"}
      orders = [(1, 500), (3, 200), (2, 300)]
      print([(amount, city.get(cid)) for cid, amount in orders])
    answer: "[(500, 'Dhaka'), (200, None), (300, 'Sylhet')]"
    explanation: A left merge keeps every row of the left table. Customer 3 is not in the lookup, so its city is missing (NaN in pandas, None here).
  - type: choice
    question: Which line safely sets the column "vip" to True for rows with spent above 1000?
    options:
      - 'df[df["spent"] > 1000]["vip"] = True'
      - 'df.loc[df["spent"] > 1000, "vip"] = True'
      - 'df.iloc["spent" > 1000, "vip"] = True'
      - 'df["spent" > 1000].vip = True'
    answer: 1
    explanation: One loc call selects the rows and the column together, so the change is made on the original table. The first option writes to a temporary copy.
exercise:
  prompt: >
    Re-create `df.groupby("region")["amount"].agg(["count", "mean"]).sort_values("mean", ascending=False)` with plain
    Python. Print one line per region: `region count mean`, sorted by mean from highest to lowest. The starter
    prints totals sorted by region name.
  language: python
  starter: |
    orders = [("North", 120), ("South", 80), ("North", 200), ("East", 50), ("South", 100), ("North", 160)]
    totals = {}
    for region, amount in orders:
        totals[region] = totals.get(region, 0) + amount
    for region in sorted(totals):
        print(region, totals[region])
  expectedOutput: |
    North 3 160.0
    South 2 90.0
    East 1 50.0
  hint: "Collect a list of amounts per region, then build (region, count, mean) tuples and sort them with key=lambda t: t[2], reverse=True."
  solution: |
    orders = [("North", 120), ("South", 80), ("North", 200), ("East", 50), ("South", 100), ("North", 160)]
    groups = {}
    for region, amount in orders:
        groups.setdefault(region, []).append(amount)
    summary = [(r, len(v), sum(v) / len(v)) for r, v in groups.items()]
    for region, count, mean in sorted(summary, key=lambda t: t[2], reverse=True):
        print(region, count, mean)
---

## Why it matters

pandas is the spreadsheet of Python programmers. It reads CSV, Excel, JSON and SQL results into a **DataFrame** -
a table with named columns - and gives you hundreds of tested operations to clean, filter, join and summarise it.
Almost every ML project starts with `pd.read_csv(...)` and an hour of exploring the result. scikit-learn accepts
DataFrames directly, so the table you explore is the table you train on.

Install locally (pandas code below is marked "run locally"; the runnable examples show the same logic in plain
Python):

```bash
pip install "pandas>=2.2" "numpy>=2.0,<3"
```

Version note: many projects still run pandas 2.x, while pandas 3.0 (released in 2026) has Copy-on-Write always on and
a dedicated string dtype. The code in this lesson works the same way on both.

## The simple explanation

* A **Series** is one labelled column: values plus an **index** (row labels).
* A **DataFrame** is a set of Series sharing the same index - a table.
* **Inspect:** `df.head()`, `df.shape`, `df.info()` (types, non-null counts), `df.describe()` (count, mean, std,
  min, quartiles, max for every numeric column).
* **Select columns:** `df["price_k"]` (a Series), `df[["area_sqft", "price_k"]]` (a DataFrame).
* **Filter rows:** `df[df["city"] == "Dhaka"]`; combine conditions with `&` and `|` and parentheses.
* **loc / iloc:** `df.loc[row_labels, column_names]` by label, `df.iloc[row_positions, column_positions]` by
  position.
* **New columns:** `df["price_per_sqft"] = df["price_k"] * 1000 / df["area_sqft"]` - vectorised, no loop.
* **Missing values:** `df.isna().sum()`, `df.dropna()`, `df["col"].fillna(value)`.
* **Group-by** follows **split - apply - combine**: split the rows into groups by a key, apply an aggregation
  (`mean`, `count`, `sum`...) to each group, combine the results into a new table.

## Real-world analogy

A teacher has a stack of exam sheets. To find each class's average she **splits** the stack into piles by class,
**applies** "add up and divide" to each pile, and **combines** the answers into a small summary sheet. `groupby` is
that teacher, and she works through a stack of a million sheets in a second.

## Visual explanation

```text
  split                       apply (mean)        combine
 +--------+--------+
 | North  | 120    |--+
 | North  | 200    |--+-> North: [120, 200, 160] -> 160.0    +--------+-------+
 | North  | 160    |--+                                     | region | mean  |
 | South  |  80    |--+-> South: [80, 100]       ->  90.0    +--------+-------+
 | South  | 100    |--+                                     | North  | 160.0 |
 | East   |  50    |----> East:  [50]            ->  50.0    | South  |  90.0 |
 +--------+--------+                                        | East   |  50.0 |
                                                            +--------+-------+
```

## Code example

Exploring the house-price dataset with pandas (run locally from the repository root):

```python norun
import pandas as pd

df = pd.read_csv("datasets/ml/house_prices.csv")
print(df.shape)                    # (240, 8)
print(df.head())
df.info()                          # dtypes and non-null counts: age_years has 237 non-null
print(df.describe().round(1))

dhaka_big = df[(df["city"] == "Dhaka") & (df["bedrooms"] >= 3)]
print(len(dhaka_big), dhaka_big["price_k"].median())

df["price_per_sqft"] = (df["price_k"] * 1000 / df["area_sqft"]).round(0)
df["age_years"] = df["age_years"].fillna(df["age_years"].median())

summary = (df.groupby("city")["price_k"]
             .agg(["count", "mean", "median"])
             .sort_values("mean", ascending=False)
             .round(0))
print(summary)
print(df.loc[df["price_k"].idxmax(), ["id", "city", "area_sqft", "price_k"]])
```

The same split-apply-combine on a few rows in plain Python, so you can run it here:

```python
rows = [
    {"city": "Dhaka", "beds": 3, "price_k": 6100},
    {"city": "Sylhet", "beds": 2, "price_k": 2400},
    {"city": "Dhaka", "beds": 2, "price_k": 4300},
    {"city": "Khulna", "beds": 3, "price_k": 2500},
    {"city": "Sylhet", "beds": 3, "price_k": 3100},
]
# df[(df.city == "Dhaka") | (df.beds >= 3)]
print([r["price_k"] for r in rows if r["city"] == "Dhaka" or r["beds"] >= 3])

# df.groupby("city")["price_k"].agg(["count", "mean"])
groups = {}
for r in rows:
    groups.setdefault(r["city"], []).append(r["price_k"])
for city in sorted(groups):
    vals = groups[city]
    print(f"{city:<7} count={len(vals)} mean={sum(vals) / len(vals):.1f}")
```

## Step-by-step walkthrough

1. `read_csv` guesses column types: numbers become `int64`/`float64`, text becomes `object` (or `str` in
   pandas 3). Empty cells become `NaN`, which forces `age_years` to `float64`.
2. `info()` tells you about missing values before they surprise you; `describe()` gives the statistics from the
   previous lessons for every numeric column at once.
3. The filter combines two masks with `&`. Each condition needs its own parentheses because `&` binds more
   tightly than `==`.
4. The new column is computed for all 240 rows in one vectorised expression.
5. `fillna(df["age_years"].median())` imputes - in a modelling project you would compute that median on the
   training split only.
6. `groupby("city")["price_k"].agg([...])` is split-apply-combine; `sort_values` orders the summary; `round(0)`
   is for display.
7. `idxmax()` returns the index label of the most expensive home, and `loc` fetches chosen columns of that row.

## Another worked example

Data often lives in **two tables**: orders in one file, customers in another. pandas joins them with
`orders.merge(customers, on="customer_id", how="left")`. Here is the same left join followed by a group-by, written
in plain Python so you can see where missing values come from.

```python
customers = [
    {"customer_id": 1, "city": "Dhaka"},
    {"customer_id": 2, "city": "Sylhet"},
    {"customer_id": 3, "city": "Dhaka"},
]
orders = [(101, 1, 500), (102, 2, 1200), (103, 1, 700), (104, 9, 300), (105, 3, 900)]

# 1) left merge: keep every order, look up its city
city_of = {c["customer_id"]: c["city"] for c in customers}
merged = [{"order": o, "city": city_of.get(cid), "amount": amt} for o, cid, amt in orders]
unmatched = [m["order"] for m in merged if m["city"] is None]
print("orders without a customer:", unmatched)

# 2) groupby("city", dropna=False)["amount"].agg(["count", "sum"])
summary = {}
for m in merged:
    key = m["city"] or "(missing)"
    count, total = summary.get(key, (0, 0))
    summary[key] = (count + 1, total + m["amount"])

grand = sum(m["amount"] for m in merged)
for city, (count, total) in sorted(summary.items(), key=lambda kv: kv[1][1], reverse=True):
    print(f"{city:<9} orders={count} total={total} share={total / grand:.1%}")
```

What is new here:

* A **left join** keeps all rows of the left table even when nothing matches. Order 104 belongs to unknown customer
  9, so the program prints `orders without a customer: [104]`.
* The missing city gets its own group, as `dropna=False` would do. With the pandas default that order would silently
  disappear from the summary.
* The result is sorted by total: Dhaka has 3 orders worth 2100 (`58.3%`), Sylhet 1 worth 1200 (`33.3%`) and
  `(missing)` 1 worth 300 (`8.3%`).
* Always check that the row count after a merge is what you expect. A duplicated customer id in the right table
  would duplicate orders.

## Common mistakes

* **`and` / `or` instead of `&` / `|`** in filters - raises "The truth value of a Series is ambiguous".
* **Missing parentheses:** `df["a"] > 1 & df["b"] < 5` is parsed wrongly. Write `(df["a"] > 1) & (df["b"] < 5)`.
* **Chained assignment** such as `df[df.x > 0]["y"] = 1` may change a temporary copy. Use
  `df.loc[df.x > 0, "y"] = 1`.
* **Looping with `iterrows()`** for arithmetic. It is slow; use vectorised column operations.
* **Forgetting that `groupby` drops NaN keys** by default - rows with a missing city vanish from the summary
  unless you pass `dropna=False`.
* **Assuming `.std()` matches NumPy** - pandas divides by `n - 1`.

## Try it yourself

Three short drills. Write each one in the Playground with plain Python, run it, and compare with the expected result.

1. **Filter.** From `[("Dhaka", 3), ("Sylhet", 1), ("Dhaka", 1)]` (city, bedrooms) count the Dhaka rows with at
   least 2 bedrooms. *Expected:* `1`.
2. **New column.** For areas `[500, 1000]` and prices in thousands `[2500, 6000]` print the price per square foot in
   taka. *Expected:* `[5000.0, 6000.0]`.
3. **Group and sum.** For `[("a", 5), ("b", 7), ("a", 9)]` print the sum per key as a dictionary.
   *Expected:* `{'a': 14, 'b': 7}`.

If pandas is installed, redo the drills with a DataFrame and check that both ways agree.

## Mini assignment

With pandas installed, load `datasets/ml/student_performance.csv`. Print the shape and the missing-value counts,
fill missing numeric values with each column's median, then produce a table of mean `final_score` and pass rate
grouped by `has_tutor`. Add a column `study_band` (`low` < 3 h, `mid` 3-6 h, `high` > 6 h, using `pd.cut`) and
group by it as well. Write two sentences on what you see.

## Summary

* A DataFrame is a table of named columns (Series) sharing an index.
* Inspect with `head`, `info`, `describe`; select with `[]`, `loc`, `iloc`; filter with boolean masks.
* New columns are vectorised expressions; handle `NaN` deliberately with `isna`, `dropna`, `fillna`.
* `groupby` is split-apply-combine - the same dictionary-of-lists idea you can write by hand.
