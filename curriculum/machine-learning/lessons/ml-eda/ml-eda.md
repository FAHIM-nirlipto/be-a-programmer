---
id: ml-eda
title: "Exploratory Data Analysis: Questioning a Dataset"
module: ml-eda
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-matplotlib]
objectives:
  - Follow a repeatable EDA checklist - shape, types, missing values, distributions, relationships, target.
  - Produce a per-column summary table and a correlation with the target by hand.
  - Spot data problems and leakage risks before modelling.
  - Turn observations into written findings and modelling decisions.
challenges: [ml-eda-ch-column-profile, ml-eda-ch-spot-leakage]
projects: [ml-student-performance]
quiz:
  - type: choice
    question: What should come FIRST when you receive a new dataset?
    options:
      - "Train a random forest to see the accuracy"
      - "Check its shape, column types, missing values and what each row represents"
      - "Remove all outliers"
      - "Scale every column"
    answer: 1
    explanation: You cannot judge a model on data you do not understand. EDA starts with structure and quality.
  - type: choice
    question: "In a churn dataset, the column cancellation_date is filled only for customers who churned. Why is it dangerous as a feature?"
    options:
      - "It is a date, and models cannot read dates"
      - "It leaks the answer - it exists only because the target already happened"
      - "It has too many unique values"
      - "It is not dangerous"
    answer: 1
    explanation: A feature that is only known after the outcome is target leakage. The model will look perfect in testing and fail in production.
  - type: output
    question: What does this print?
    code: |
      labels = ["ham"] * 8 + ["spam"] * 2
      for value in sorted(set(labels)):
          print(value, labels.count(value) / len(labels))
    answer: |
      ham 0.8
      spam 0.2
    explanation: Checking the target's class balance is an EDA must. 80/20 means a model that always says ham already scores 80% accuracy.
  - type: choice
    question: A feature has the same value in 99.9% of rows. What does EDA suggest?
    options:
      - "It is the most important feature"
      - "It carries almost no information and is a candidate for removal"
      - "It must be scaled"
      - "It should become the target"
    answer: 1
    explanation: A near-constant column cannot help separate rows; it mostly adds noise and cost.
  - type: output
    question: What does this print?
    code: |
      rows = [(1, "a"), (2, "b"), (1, "a"), (3, "b"), (1, "a")]
      print(len(rows) - len(set(rows)))
    answer: "2"
    explanation: set keeps one copy of each distinct row. There are 3 distinct rows out of 5, so 2 rows are extra duplicates.
  - type: choice
    question: Hours and score have a correlation near 0, but a scatter plot shows a clear U shape. What is the right conclusion?
    options:
      - "The feature is useless and should be dropped"
      - "There is a relationship, but it is not a straight line, so correlation misses it"
      - "The scatter plot must be wrong"
      - "The two columns are duplicates"
    answer: 1
    explanation: Pearson correlation measures only straight-line association. A strong curve can give a value close to 0, which is why EDA plots the data as well.
exercise:
  prompt: >
    Write the first EDA report for two columns. For `hours` and `score` print
    `name count=N min=A max=B mean=M` (mean rounded to 2 decimals), then `corr R` - the Pearson correlation
    between hours and score rounded to 3 decimals, computed **by hand** (no `statistics.correlation`). The starter
    prints only the summaries.
  language: python
  starter: |
    data = {"hours": [1, 2, 3, 4, 5, 6], "score": [52, 55, 61, 64, 70, 72]}
    for name, values in data.items():
        mean = round(sum(values) / len(values), 2)
        print(f"{name} count={len(values)} min={min(values)} max={max(values)} mean={mean}")
  expectedOutput: |
    hours count=6 min=1 max=6 mean=3.5
    score count=6 min=52 max=72 mean=62.33
    corr 0.993
  hint: r = sum((x - mx) * (y - my)) / (sqrt(sum((x - mx)**2)) * sqrt(sum((y - my)**2))).
  solution: |
    data = {"hours": [1, 2, 3, 4, 5, 6], "score": [52, 55, 61, 64, 70, 72]}
    for name, values in data.items():
        mean = round(sum(values) / len(values), 2)
        print(f"{name} count={len(values)} min={min(values)} max={max(values)} mean={mean}")

    xs, ys = data["hours"], data["score"]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    cov = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sx = sum((x - mx) ** 2 for x in xs) ** 0.5
    sy = sum((y - my) ** 2 for y in ys) ** 0.5
    print("corr", round(cov / (sx * sy), 3))
---

## Why it matters

**Exploratory data analysis** (EDA) is the conversation you have with a dataset before you ask it to make
predictions. It answers: what is in here, is it trustworthy, what is related to what, and what will make modelling
hard? Skipping EDA is how teams ship models trained on duplicated rows, on a column that secretly contains the
answer, or on a target where 97% of rows are the same class. A good EDA also produces the story you tell
stakeholders: "attendance matters more than tutoring" is often more valuable than the model itself.

## The simple explanation

EDA is a checklist plus curiosity. A practical order:

1. **Shape and meaning** - how many rows and columns? What is one row (a student? a day?) What is the target?
2. **Types** - which columns are numbers, categories, dates, free text, IDs?
3. **Quality** - missing values per column, duplicates, impossible values, near-constant columns.
4. **Univariate** - one column at a time: summary statistics and a histogram or bar chart.
5. **Target** - its distribution. For classification: the class balance. For regression: skew and outliers.
6. **Bivariate** - each feature against the target: correlation, scatter plots, averages per category.
7. **Feature vs feature** - strongly correlated pairs (redundant information).
8. **Leakage check** - is any column only known *after* the outcome, or a disguised copy of the target?
9. **Write findings** - short sentences, each followed by a decision ("fill attendance with the median",
   "drop `student_id`", "use F1, not accuracy").

The point is not to compute everything - it is to find what will change your modelling decisions.

## Real-world analogy

A doctor does not prescribe medicine the moment a patient walks in. She asks questions, takes the temperature,
checks blood pressure, looks at the history and only then forms a diagnosis. EDA is the check-up for your data,
and the model is the prescription. A prescription without a check-up is a guess.

## Visual explanation

```text
  raw CSV
     |
     v
 [1 structure] -> rows, columns, types, what is a row, what is the target
     |
 [2 quality]   -> missing / duplicates / impossible / constant columns
     |
 [3 one column]-> describe(), histograms, value counts, class balance
     |
 [4 relations] -> feature vs target, feature vs feature, correlations
     |
 [5 findings]  -> "observation -> decision" list  ==> feature engineering & modelling
```

## Code example

A small but complete EDA pass in plain Python, on a slice of student data:

```python
import statistics

rows = [
    {"hours": 4.4, "attendance": 87, "sleep": 6.7, "tutor": 0, "score": 60},
    {"hours": 5.6, "attendance": 78, "sleep": 6.6, "tutor": 1, "score": 68},
    {"hours": 0.8, "attendance": 91, "sleep": 7.5, "tutor": 0, "score": 63},
    {"hours": 7.9, "attendance": None, "sleep": 7.1, "tutor": 0, "score": 81},
    {"hours": 2.1, "attendance": 64, "sleep": 5.2, "tutor": 0, "score": 38},
    {"hours": 6.3, "attendance": 95, "sleep": 7.8, "tutor": 1, "score": 85},
    {"hours": 3.0, "attendance": 70, "sleep": 8.9, "tutor": 0, "score": 49},
    {"hours": 5.0, "attendance": 88, "sleep": 7.0, "tutor": 1, "score": 74},
]

print(f"rows={len(rows)} columns={len(rows[0])}")
print(f"{'column':<11}{'missing':>8}{'min':>7}{'max':>7}{'mean':>8}{'corr_w_score':>14}")
scores = [r["score"] for r in rows]
for col in rows[0]:
    present = [(r[col], r["score"]) for r in rows if r[col] is not None]
    values = [v for v, _ in present]
    corr = statistics.correlation(values, [s for _, s in present]) if col != "score" else 1.0
    print(f"{col:<11}{len(rows) - len(values):>8}{min(values):>7}{max(values):>7}"
          f"{statistics.mean(values):>8.2f}{corr:>14.2f}")

passed = sum(1 for s in scores if s >= 50)
print(f"target balance: passed={passed} failed={len(rows) - passed}")
with_tutor = [r["score"] for r in rows if r["tutor"] == 1]
without = [r["score"] for r in rows if r["tutor"] == 0]
print("mean score with tutor:", round(statistics.mean(with_tutor), 1),
      "without:", round(statistics.mean(without), 1))
```

On the full file with pandas (run locally, `pip install "pandas>=2.2" "matplotlib>=3.9"`):

```python norun
import pandas as pd

df = pd.read_csv("datasets/ml/student_performance.csv")
print(df.shape, df.dtypes, df.isna().sum(), df.duplicated().sum(), sep="\n")
print(df.describe().T.round(2))
print(df["passed"].value_counts(normalize=True))           # class balance
print(df.drop(columns="student_id").corr()["final_score"].sort_values())
print(df.groupby("has_tutor")["final_score"].agg(["count", "mean"]))
df.hist(figsize=(10, 8), bins=20)                           # one histogram per numeric column
```

## Step-by-step walkthrough

1. The first print states the shape - always know how much data you have before judging any statistic.
2. The table loops over every column and reports missing values, range, mean and correlation with the target.
   Missing attendance is skipped (and counted) instead of crashing the maths.
3. Reading the table: `hours` and `attendance` correlate positively with `score`; `sleep` is weaker. Correlation
   only measures straight-line association, so follow up with scatter plots.
4. The target balance shows how many passed and failed - this decides your metric later.
5. Comparing means by group (`tutor`) is the categorical version of correlation. With eight rows it is a hint,
   not a conclusion: small groups produce noisy averages.
6. The pandas version does the same at full scale: `describe().T` puts one column per row, `corr()` gives every
   pair, `value_counts(normalize=True)` gives proportions.
7. A finding is written as *observation -> decision*, e.g. "attendance missing in 2 rows -> median impute inside
   the pipeline", "`passed` is derived from `final_score` -> never use one to predict the other".

## Another worked example

A delivery company wants to predict which orders will arrive late. The export looks clean at first sight, but a
quality-and-leakage pass (steps 3 and 8 of the checklist) finds four different problems in six rows.

```python
rows = [
    {"id": 1, "items": 2, "km": 3.2, "country": "BD", "refund_taka": 0, "late": 0},
    {"id": 2, "items": 5, "km": 8.5, "country": "BD", "refund_taka": 120, "late": 1},
    {"id": 3, "items": 1, "km": -4.0, "country": "BD", "refund_taka": 0, "late": 0},
    {"id": 4, "items": 3, "km": 9.1, "country": "BD", "refund_taka": 80, "late": 1},
    {"id": 5, "items": 4, "km": 2.0, "country": "BD", "refund_taka": 0, "late": 0},
    {"id": 2, "items": 5, "km": 8.5, "country": "BD", "refund_taka": 120, "late": 1},
]

seen, unique = set(), []
for row in rows:
    key = tuple(row.values())
    if key not in seen:
        seen.add(key)
        unique.append(row)
print("duplicates:", len(rows) - len(unique))
print("impossible km:", [r["id"] for r in unique if r["km"] < 0])

for col in unique[0]:
    if len({r[col] for r in unique}) == 1:
        print("constant column:", col)

for col in ("items", "refund_taka"):
    # does "value > 0" match the target on every single row?
    match = sum((r[col] > 0) == (r["late"] == 1) for r in unique) / len(unique)
    verdict = "LEAK?" if match == 1.0 else "ok"
    print(f"{col}: agrees with late on {match:.0%} -> {verdict}")
```

What is new here:

* A row is turned into a tuple so that a set can spot **exact duplicates**; the output is `duplicates: 1`.
* **Impossible values** come from domain knowledge, not statistics: a distance cannot be negative, so it prints
  `impossible km: [3]`.
* A column with one distinct value is **constant** and prints `constant column: country`.
* A column that agrees with the target **100%** of the time is suspicious: `refund_taka` prints `LEAK?`, because a
  refund is paid only *after* a delivery is already late. `items` agrees on only 40% and prints `ok`.
* The script only raises a question. A human who knows how the data was collected confirms the leak.

## Common mistakes

* **Exploring the test set.** Decisions influenced by test rows leak information. Split first, explore the
  training part (or at least make every decision on it).
* **Treating IDs as numbers.** `student_id` has a mean, but it means nothing.
* **Over-reading small groups**: a 10-point gap between groups of three students is noise.
* **Only looking at correlation.** It misses curves, thresholds and interactions; plot the data.
* **Ignoring the target distribution** and then being impressed by 90% accuracy on a 90/10 dataset.
* **No written conclusions.** An EDA notebook without a findings list is hard for anyone (including future you)
  to use.

## Try it yourself

Do these in plain Python, then write one "observation -> decision" line for each.

1. For `ages = [22, 25, None, 31, None, 40]` print how many values are missing and the median of the rest.
   *Expected:* `2` missing, median `28.0`.
2. A target list holds 45 times `"no"` and 5 times `"yes"`. Print the share of each class and decide whether
   accuracy is a good metric. *Expected:* `0.9` and `0.1`; a model that always says `no` already scores 90%, so
   accuracy is not enough.
3. For `hours = [1, 2, 3, 4, 5]` and `score = [40, 45, 55, 60, 95]` compute the correlation twice with
   `statistics.correlation`: on all rows and without the last row. *Expected:* `0.914` and `0.99` (3 decimals);
   one unusual row changes the picture.

Before you trust any number, ask yourself what one row means.

## Mini assignment

Do a full EDA of `datasets/ml/house_prices.csv` following the nine-step checklist. Deliver a short Markdown
report with: the shape, a missing-value table, the three features most correlated with `price_k`, the average
price per city, any suspicious rows, and at least five "observation -> decision" lines you will use in the
regression lessons.

## Summary

* EDA is a structured check-up: structure, quality, single columns, target, relationships, leakage.
* Correlation and group means point to useful features; plots confirm them.
* Always check class balance (classification) or target skew (regression) - it decides your metric.
* Finish with written observations, each tied to a decision.
