---
id: ml-numpy
title: "NumPy: Fast Arrays, Vectorisation and Broadcasting"
module: ml-numpy
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [ml-data-cleaning]
objectives:
  - Explain why NumPy arrays are faster than Python lists for numeric work.
  - Create arrays and read their shape, dtype and number of dimensions.
  - Use vectorised operations, boolean masks and axis-based aggregations.
  - Predict the result shape of a broadcasting operation.
challenges: [ml-numpy-ch-broadcast-shape]
quiz:
  - type: choice
    question: "np.array([[1, 2, 3], [4, 5, 6]]).shape is ..."
    options: ["(3, 2)", "(2, 3)", "(6,)", "2"]
    answer: 1
    explanation: Shape is (rows, columns). There are 2 inner lists (rows) of 3 values each.
  - type: choice
    question: "X has shape (100, 4). What is the shape of X.mean(axis=0)?"
    options: ["(100,)", "(4,)", "(1,)", "(100, 4)"]
    answer: 1
    explanation: axis=0 collapses the rows, leaving one mean per column - 4 values.
  - type: choice
    question: Which pair of shapes can be broadcast together?
    options: ["(3, 4) and (3,)", "(3, 4) and (4,)", "(2, 3) and (3, 2)", "(5,) and (4,)"]
    answer: 1
    explanation: Broadcasting compares trailing dimensions. 4 matches 4, and the missing leading dimension is stretched to 3. (3, 4) and (3,) fail because 4 and 3 differ.
  - type: output
    question: This plain-Python code imitates what NumPy does for `prices[prices > 100] * 2`. What does it print?
    code: |
      prices = [80, 120, 95, 300]
      print([p * 2 for p in prices if p > 100])
    answer: "[240, 600]"
    explanation: The mask keeps 120 and 300, then each kept value is doubled.
  - type: output
    question: This plain-Python code imitates `X.sum(axis=0)` and `X.sum(axis=1)`. What does it print?
    code: |
      X = [[1, 2, 3], [4, 5, 6]]
      print([sum(c) for c in zip(*X)])
      print([sum(r) for r in X])
    answer: |
      [5, 7, 9]
      [6, 15]
    explanation: axis=0 adds down the rows and gives one total per column (3 values). axis=1 adds across the columns and gives one total per row (2 values).
  - type: choice
    question: "a has shape (3, 1) and b has shape (4,). What is the shape of a + b?"
    options: ["(3, 4)", "(4, 3)", "(3,)", "It raises an error"]
    answer: 0
    explanation: b is treated as (1, 4). Each size-1 dimension is stretched, so the result is a 3 x 4 table.
exercise:
  prompt: >
    Imitate NumPy's `X.shape`, `X.mean(axis=0)` and broadcasting `X - X.mean(axis=0)` with plain lists. Print the
    shape as a tuple, the column means as floats, then each centred row. The starter subtracts each **row's** mean
    instead of each **column's** mean.
  language: python
  starter: |
    X = [[1, 200], [2, 300], [3, 400]]
    shape = (len(X), len(X[0]))
    row_means = [sum(r) / len(r) for r in X]
    print("shape", shape)
    print("col means", row_means)
    for r, m in zip(X, row_means):
        print([v - m for v in r])
  expectedOutput: |
    shape (3, 2)
    col means [2.0, 300.0]
    [-1.0, -100.0]
    [0.0, 0.0]
    [1.0, 100.0]
  hint: zip(*X) gives you the columns. Then subtract means[j] from the value in column j of every row.
  solution: |
    X = [[1, 200], [2, 300], [3, 400]]
    shape = (len(X), len(X[0]))
    col_means = [sum(c) / len(c) for c in zip(*X)]
    print("shape", shape)
    print("col means", col_means)
    for r in X:
        print([v - m for v, m in zip(r, col_means)])
---

## Why it matters

Every serious Python data library - pandas, scikit-learn, matplotlib, PyTorch - stores numbers in NumPy arrays
or something that behaves like them. When scikit-learn's `fit(X, y)` receives your data, it converts it to a NumPy
array first. NumPy is fast because the loops run in compiled C code over a compact block of memory instead of
Python objects scattered around. Summing ten million numbers with a Python loop takes about a second; with NumPy it
takes a few milliseconds. More importantly, NumPy code is *shorter*: one line replaces a nested loop.

Install it locally (this lesson's NumPy snippets run on your own machine; the runnable examples below use plain
Python to show what NumPy does under the hood):

```bash
pip install "numpy>=2.0,<3"
```

## The simple explanation

A NumPy **array** is a grid of numbers that all share one type (its **dtype**, e.g. `int64` or `float64`).

* `ndim` - number of dimensions: a vector has 1, a table has 2.
* `shape` - size along each dimension: `(rows, columns)` for a table.
* **Vectorised operations** work on the whole array at once: `prices * 1.15` multiplies every element, no loop.
* **Boolean masks** filter: `prices > 100` gives an array of `True/False`; `prices[prices > 100]` keeps the
  matching values.
* **Aggregations** like `sum`, `mean`, `std`, `min`, `max` take an `axis`. `axis=0` works *down the rows* and gives
  one answer per column; `axis=1` works *across columns* and gives one answer per row.
* **Broadcasting** lets arrays of different shapes combine. NumPy lines the shapes up from the right; two sizes
  are compatible if they are equal or one of them is 1 (a missing dimension counts as 1). The size-1 side is
  virtually stretched. So a `(3, 2)` table minus a `(2,)` vector of column means subtracts the vector from
  every row.

## Real-world analogy

A Python list is like a bag of letters: each item is a separate envelope that can hold anything, and you open
them one by one. A NumPy array is like a printed spreadsheet page: same-sized cells packed in rows, all numbers of
the same kind. A photocopier (vectorised code) can process the whole page in one pass, instead of you reading each
envelope by hand.

## Visual explanation

```text
 X  shape (3, 2)            X.mean(axis=0)  shape (2,)      X - mean (broadcast)
 +-----+-------+            +-----+-------+                 +------+--------+
 |  1  |  200  |            | 2.0 | 300.0 |  stretched  ->  | -1.0 | -100.0 |
 |  2  |  300  |            +-----+-------+  to 3 rows      |  0.0 |    0.0 |
 |  3  |  400  |              ^ axis=0 collapses rows       |  1.0 |  100.0 |
 +-----+-------+                                            +------+--------+

 shapes aligned from the right:   (3, 2)
                                     (2,)   -> 2 == 2 ok, missing dim -> 3   => (3, 2)
```

## Code example

The NumPy way (run locally):

```python norun
import numpy as np

X = np.array([[1, 200], [2, 300], [3, 400]], dtype=float)
print(X.shape, X.ndim, X.dtype)          # (3, 2) 2 float64
print(X.mean(axis=0))                     # [  2. 300.]  one mean per column
print(X.sum(axis=1))                      # [201. 302. 403.] one sum per row

centred = X - X.mean(axis=0)              # broadcasting (3,2) - (2,)
scaled = centred / X.std(axis=0)          # standardised features
print(scaled.round(3))

prices = np.array([80, 120, 95, 300])
print(prices[prices > 100])               # boolean mask -> [120 300]
print(np.arange(6).reshape(2, 3))         # [[0 1 2] [3 4 5]]

rng = np.random.default_rng(42)          # modern, seeded random generator
print(rng.normal(0, 1, size=3).round(3))
```

What those lines do, written out in plain Python so you can run it here:

```python
X = [[1, 200], [2, 300], [3, 400]]
shape = (len(X), len(X[0]))
col_means = [sum(col) / len(col) for col in zip(*X)]         # mean(axis=0)
row_sums = [sum(row) for row in X]                            # sum(axis=1)
centred = [[v - m for v, m in zip(row, col_means)] for row in X]
col_std = [(sum(v * v for v in col) / len(col)) ** 0.5 for col in zip(*centred)]
scaled = [[round(v / s, 3) for v, s in zip(row, col_std)] for row in centred]
print(shape, col_means, row_sums)
print(scaled)

prices = [80, 120, 95, 300]
mask = [p > 100 for p in prices]
print(mask, [p for p, keep in zip(prices, mask) if keep])
```

## Step-by-step walkthrough

1. `np.array(..., dtype=float)` packs the nested list into one block of 6 floats with shape `(3, 2)`.
2. `X.mean(axis=0)` collapses the row axis: one mean per column. In plain Python that is `zip(*X)` plus a mean of
   each column.
3. `X - X.mean(axis=0)` is broadcasting. The `(2,)` vector is reused for each of the 3 rows. The plain version
   needs a nested comprehension - that is the boilerplate NumPy removes.
4. Dividing by the column standard deviation gives **standardised** features (mean 0, std 1), the same thing
   scikit-learn's `StandardScaler` does.
5. `prices > 100` makes a mask; indexing with it keeps only the `True` positions.
6. `np.random.default_rng(42)` is the recommended random API in NumPy 2; the old `np.random.seed` still works but
   new code should use a `Generator`.

## Another worked example

The first example centred the columns of a tiny table. Here we take exam marks and use the other direction too:
a **weighted total per student** (an `axis=1` style operation), a **mask** that finds failures, and **min-max
scaling** per column, which must survive a column where every value is the same. The comments show the NumPy line
each step imitates.

```python
names = ["Rina", "Tanvir", "Mitu"]
marks = [[80, 70, 10],        # columns: exam, assignment, attendance
         [35, 60, 10],
         [90, 95, 10]]
weights = [0.6, 0.3, 0.1]

# marks @ weights
totals = [round(sum(m * w for m, w in zip(row, weights)), 1) for row in marks]
print("totals:", totals)

# (marks[:, :2] < 40).any(axis=1)
failed = [any(m < 40 for m in row[:2]) for row in marks]
print("failed:", [n for n, f in zip(names, failed) if f])

# (marks - lo) / (hi - lo), one lo and hi per column
columns = list(zip(*marks))
lows = [min(c) for c in columns]
highs = [max(c) for c in columns]
scaled = [[round((v - lo) / (hi - lo), 2) if hi > lo else 0.0
           for v, lo, hi in zip(row, lows, highs)] for row in marks]
for name, row in zip(names, scaled):
    print(name, row)
```

What is new here:

* Weights times a row, added up, is a dot product per student. The output is `totals: [70.0, 40.0, 83.5]`.
* `any(...)` over part of a row is what `.any(axis=1)` does. Only the exam and assignment columns are checked, and
  the line printed is `failed: ['Tanvir']`.
* **Min-max scaling** squeezes every column into 0..1: `Rina [0.82, 0.29, 0.0]`, `Tanvir [0.0, 0.0, 0.0]`,
  `Mitu [1.0, 1.0, 0.0]`.
* The attendance column never changes, so `hi - lo` is 0. NumPy would produce `nan` with only a warning, so check
  for this case yourself.

## Common mistakes

* **Looping over an array element by element.** It works, but throws away NumPy's speed. Look for a vectorised
  operation or an `axis=` argument first.
* **Confusing axis 0 and axis 1.** Remember: `axis=0` gives one result *per column*.
* **Unexpected broadcasting.** `(3,)` plus `(3, 1)` silently becomes a `(3, 3)` table. Print shapes when a result
  looks too big.
* **Integer arrays truncating.** Assigning `0.7` into an `int64` array stores `0`. Create float arrays when you
  will store fractions.
* **Views vs copies.** A slice like `X[:, 0]` is a view; changing it changes `X`. Use `.copy()` when you need
  independence.
* **`and`/`or` with arrays.** Use `&` and `|` with parentheses: `(a > 1) & (a < 5)`.

## Try it yourself

Three short drills. Write each one in the Playground with plain lists, run it, and compare with the expected result.

1. **Vectorise by hand.** Raise every price in `[100, 250, 40]` by 10% and round to whole numbers.
   *Expected:* `[110, 275, 44]`.
2. **Mask.** From `[5, 18, 7, 22, 30]` keep the values that are both above 6 and below 25.
   *Expected:* `[18, 7, 22]`.
3. **Both axes.** For `[[2, 4], [6, 8], [10, 12]]` print the column means, then the row means.
   *Expected:* `[6.0, 8.0]` and `[3.0, 7.0, 11.0]`.

If NumPy is installed on your computer, repeat each drill in one line and compare the two results.

## Mini assignment

Install NumPy locally and load the numeric columns of `datasets/ml/customers.csv` with
`np.genfromtxt(..., delimiter=",", skip_header=1, usecols=(1, 2, 3, 4))`. Print the shape, the mean and std of
each column, how many customers have a spending score above 70, and the standardised array's column means (they
should all be about 0). Then write the same column-mean computation in plain Python and time both with `time.perf_counter()`.

## Summary

* A NumPy array is a typed grid of numbers with a `shape`; it is the common currency of Python ML.
* Vectorised operations, masks and `axis=` aggregations replace explicit loops.
* `axis=0` -> one result per column; `axis=1` -> one result per row.
* Broadcasting aligns shapes from the right; sizes must match or be 1.
