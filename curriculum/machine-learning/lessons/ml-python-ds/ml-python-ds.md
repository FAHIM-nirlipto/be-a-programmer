---
id: ml-python-ds
title: Python for Data Science
module: ml-python-ds
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-intro]
objectives:
  - Represent a table of data as a list of dictionaries and a list of lists.
  - Filter, transform and aggregate rows with comprehensions, sum(), min() and max().
  - Group rows by a key with a dictionary and compute an average per group.
  - Explain which data-science libraries you will meet next and how to install them.
challenges: [ml-python-ds-ch-column-stats]
quiz:
  - type: output
    question: What does this print?
    code: |
      prices = [120, 95, 140, 95]
      print([p for p in prices if p > 100])
    answer: "[120, 140]"
    explanation: The comprehension keeps only the items for which the condition is true, in their original order.
  - type: choice
    question: You have rows = [{"city":"Dhaka","price":50}, ...]. Which expression gives a list of all prices?
    options:
      - 'rows["price"]'
      - '[r["price"] for r in rows]'
      - 'rows.price'
      - 'list(rows.values())'
    answer: 1
    explanation: rows is a list, so you loop over it and pick the "price" key from each dictionary.
  - type: output
    question: What does this print?
    code: |
      counts = {}
      for city in ["Dhaka", "Sylhet", "Dhaka"]:
          counts[city] = counts.get(city, 0) + 1
      print(counts)
    answer: "{'Dhaka': 2, 'Sylhet': 1}"
    explanation: get(city, 0) returns 0 the first time a city is seen, so each city's counter starts at zero and grows by one.
  - type: choice
    question: Why do data scientists usually move from plain lists to NumPy and pandas?
    options:
      - "Plain Python cannot store numbers"
      - "Libraries are faster on large data and give ready-made tools such as group-by, joins and vector maths"
      - "Lists are deprecated in Python 3.12"
      - "pandas is required to read any file"
    answer: 1
    explanation: Everything is possible in plain Python, but NumPy and pandas run the heavy loops in optimised C code and save you a lot of typing.
  - type: output
    question: What does this print?
    code: |
      rows = [["a", 4], ["b", 10], ["a", 6]]
      groups = {}
      for name, value in rows:
          groups.setdefault(name, []).append(value)
      print({k: sum(v) / len(v) for k, v in groups.items()})
    answer: "{'a': 5.0, 'b': 10.0}"
    explanation: "setdefault creates an empty list the first time a name appears, so groups becomes {'a': [4, 6], 'b': [10]}. Dividing with / always gives a float, so the averages are 5.0 and 10.0."
  - type: choice
    question: "You filter a table to homes with 6 or more bedrooms and no row is left. What happens when the next line runs `sum(prices) / len(prices)`?"
    options:
      - "It prints 0, because the sum of an empty list is 0"
      - "It raises ZeroDivisionError, because len of an empty list is 0 - check the length before dividing"
      - "It prints None"
      - "Python skips the line automatically when the list is empty"
    answer: 1
    explanation: sum([]) is 0 and len([]) is 0, so the division is 0 / 0 and Python raises ZeroDivisionError. Real data produces empty groups all the time, so guard the division with a length check.
exercise:
  prompt: >
    Print the **average price per city**, but only for homes with **2 or more bedrooms**. Print one line per city,
    sorted alphabetically, in the form `City average` with the average as a float (for example `Dhaka 4650.0`).
    The starter prints the average of every home, which is not what the manager asked for.
  language: python
  starter: |
    houses = [
        {"city": "Dhaka", "beds": 3, "price": 5200},
        {"city": "Sylhet", "beds": 2, "price": 2100},
        {"city": "Dhaka", "beds": 1, "price": 2900},
        {"city": "Khulna", "beds": 3, "price": 2400},
        {"city": "Sylhet", "beds": 4, "price": 3300},
        {"city": "Dhaka", "beds": 2, "price": 4100},
    ]
    prices = [h["price"] for h in houses]
    print(sum(prices) / len(prices))
  expectedOutput: |
    Dhaka 4650.0
    Khulna 2400.0
    Sylhet 2700.0
  hint: Build a dictionary city -> list of prices, adding a price only when beds >= 2. Then loop over sorted(groups).
  solution: |
    houses = [
        {"city": "Dhaka", "beds": 3, "price": 5200},
        {"city": "Sylhet", "beds": 2, "price": 2100},
        {"city": "Dhaka", "beds": 1, "price": 2900},
        {"city": "Khulna", "beds": 3, "price": 2400},
        {"city": "Sylhet", "beds": 4, "price": 3300},
        {"city": "Dhaka", "beds": 2, "price": 4100},
    ]
    groups = {}
    for h in houses:
        if h["beds"] >= 2:
            groups.setdefault(h["city"], []).append(h["price"])
    for city in sorted(groups):
        values = groups[city]
        print(city, sum(values) / len(values))
---

## Why it matters

Machine learning starts long before any model. Somebody hands you a spreadsheet of house sales, exam results or
customer visits and asks a question: *which city is most expensive?*, *do students who sleep more score higher?*
Before you can answer, you have to load the rows, pick the columns you care about, filter out the noise and
summarise what is left. Data scientists spend most of their day on exactly this kind of work.

Python is the most common language for it because the core language already handles tables comfortably, and a
rich set of libraries - NumPy, pandas, matplotlib and scikit-learn - builds on top of the same ideas. If you
understand how to do a group-by with a plain dictionary, pandas will feel like a shortcut instead of magic.

## The simple explanation

A dataset is a **table**: each **row** is one thing you observed (one house, one student) and each **column** is
one property of it (price, bedrooms, city). In plain Python there are two natural ways to hold a table:

* **A list of dictionaries** - each row is a `dict` mapping column name to value. Easy to read: `row["price"]`.
* **A list of lists** - each row is a list and you remember that position 2 means "price". Compact and fast, but
  easier to get wrong.

Almost every data task is a combination of four moves:

1. **Select** - pick the columns you need: `[r["price"] for r in rows]`.
2. **Filter** - keep the rows that match a condition: `[r for r in rows if r["beds"] >= 2]`.
3. **Transform** - compute a new value from old ones: price per square foot.
4. **Aggregate** - reduce many values to one: `sum`, `len`, `min`, `max`, an average, a count per group.

In machine-learning vocabulary, the columns you use as inputs are **features** (often called `X`) and the column
you want to predict is the **target** or **label** (often called `y`).

## Real-world analogy

Imagine a shop owner with a notebook where every line is one sale: date, item, quantity, amount. At the end of the
month she runs her finger down the *amount* column (select), skips the returned items (filter), converts amounts
to profit (transform) and writes a total per item at the bottom of the page (aggregate by group). Python does the
same thing - it just never gets tired and never skips a line by accident.

## Visual explanation

```text
 rows (list of dicts)                       group by city, average price
 +--------+------+-------+                  +--------+---------------+
 | city   | beds | price |   filter         | city   | avg price     |
 +--------+------+-------+   beds >= 2      +--------+---------------+
 | Dhaka  | 3    | 5200  | ------------+--> | Dhaka  | (5200+4100)/2 |
 | Dhaka  | 1    | 2900  |  (dropped)  |    | Sylhet | (2100+3300)/2 |
 | Sylhet | 2    | 2100  | ------------+    +--------+---------------+
 | Dhaka  | 2    | 4100  | ------------+
 | Sylhet | 4    | 3300  | ------------+
 +--------+------+-------+
```

## Code example

```python
rows = [
    {"student": "Rina", "hours": 6.0, "score": 78},
    {"student": "Tanvir", "hours": 2.5, "score": 51},
    {"student": "Mitu", "hours": 8.0, "score": 88},
    {"student": "Arif", "hours": 4.0, "score": 64},
]

scores = [r["score"] for r in rows]                       # select one column
print("scores:", scores)
print("count:", len(scores), "min:", min(scores), "max:", max(scores))
print("mean:", round(sum(scores) / len(scores), 2))

hard_workers = [r["student"] for r in rows if r["hours"] >= 5]   # filter + select
print("studied 5h or more:", hard_workers)

for r in rows:                                            # transform: a new column
    r["points_per_hour"] = round(r["score"] / r["hours"], 1)

best = max(rows, key=lambda r: r["points_per_hour"])     # aggregate with a key
print("most efficient:", best["student"], best["points_per_hour"])

X = [[r["hours"]] for r in rows]                          # features (a list of rows)
y = [r["score"] for r in rows]                            # target
print("X:", X)
print("y:", y)
```

The same work with pandas (install it locally with `pip install "pandas>=2.2"`):

```python norun
import pandas as pd

df = pd.DataFrame(rows)
print(df["score"].describe())
print(df[df["hours"] >= 5]["student"].tolist())
df["points_per_hour"] = (df["score"] / df["hours"]).round(1)
```

## Step-by-step walkthrough

1. `rows` is a list of four dictionaries. Every dictionary has the same keys, which is what makes it a table.
2. `[r["score"] for r in rows]` is a **list comprehension**: for every row, take the score. The result is a plain
   list of numbers that `len`, `min`, `max` and `sum` understand.
3. The mean is `sum / count`. `round(..., 2)` keeps the printout readable; keep full precision in calculations
   and round only for display.
4. The second comprehension has an `if` at the end - it filters first, then selects the name.
5. The `for` loop adds a new key to every dictionary. That is a **derived feature**: information that was hidden
   in two columns becomes one useful number.
6. `max(rows, key=...)` compares rows by the value the `key` function returns and gives back the whole row.
7. Finally the data is split into `X` (a list of feature rows - even one feature goes in its own inner list) and
   `y` (one target per row). Every scikit-learn model you meet later expects exactly this shape.

## Another worked example

The first example kept the table as a list of dictionaries and never grouped anything. This time the data arrives
the way a CSV file or a spreadsheet export usually does - as a **list of lists** - and the manager asks a
group question: *how much does each city sell, and which city is on top?*

```python
sales = [
    ["Dhaka", "rice", 12, 720],
    ["Sylhet", "tea", 5, 450],
    ["Dhaka", "tea", 8, 760],
    ["Khulna", "rice", 20, 1100],
    ["Sylhet", "rice", 9, 540],
    ["Dhaka", "rice", 15, 900],
]
CITY, ITEM, QTY, AMOUNT = 0, 1, 2, 3            # column positions, named once

groups = {}                                      # city -> list of amounts
for row in sales:
    groups.setdefault(row[CITY], []).append(row[AMOUNT])

for city in sorted(groups):
    amounts = groups[city]
    print(city, len(amounts), "sales, average", round(sum(amounts) / len(amounts), 1))

totals = {city: sum(amounts) for city, amounts in groups.items()}
ranking = sorted(totals.items(), key=lambda pair: pair[1], reverse=True)
print("ranking:", ranking)

rice = [row for row in sales if row[ITEM] == "rice"]
unit_prices = [round(row[AMOUNT] / row[QTY], 1) for row in rice]
print("rice unit prices:", unit_prices)
print("Dhaka share:", round(totals["Dhaka"] / sum(totals.values()) * 100, 1), "%")
```

What is new here:

* A list of lists has no column names, so the positions get names once (`CITY, ITEM, QTY, AMOUNT = 0, 1, 2, 3`).
  `row[AMOUNT]` is as readable as `row["amount"]`, and nobody has to remember that position 3 means "amount".
* `groups.setdefault(key, []).append(value)` is the hand-made **group-by**: the first time a city appears it gets
  an empty list, after that the amount is added to the list that is already there. The loop prints
  `Dhaka 3 sales, average 793.3`, `Khulna 1 sales, average 1100.0` and `Sylhet 2 sales, average 495.0`.
* A **dictionary comprehension** turns every group into one number, and `sorted(..., key=..., reverse=True)` ranks
  the `(city, total)` pairs from largest to smallest:
  `ranking: [('Dhaka', 2380), ('Khulna', 1100), ('Sylhet', 990)]`.
* Filter and transform are chained: first keep the rice rows, then compute amount / quantity for each of them.
  Output: `rice unit prices: [60.0, 55.0, 60.0, 60.0]` - the 55.0 is the kind of odd value an analyst would ask
  about.
* A share is one group's total divided by the grand total: `Dhaka share: 53.2 %`.

## Common mistakes

* **Mixing up a row and a column.** `rows["score"]` fails because `rows` is a list. Loop over the rows and pick
  the key from each one.
* **Forgetting that CSV values are text.** `csv.DictReader` gives `"78"`, not `78`. `sum(["78", "51"])` raises a
  `TypeError`; convert with `int()` or `float()` first.
* **Dividing by zero on an empty group.** If a filter removes every row, `sum([]) / len([])` crashes. Check the
  length first.
* **Rounding too early.** Rounding inside a loop and then summing the rounded values builds up error. Round once,
  at the end, when printing.
* **Mutating while iterating carelessly.** Adding keys to each dict is fine; removing items from a list while you
  loop over it skips elements. Build a new filtered list instead.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Filter and select.** Copy the `rows` list of students from the code example and build a list with the names
   of the students who scored below 70. *Expected:* `['Tanvir', 'Arif']`.
2. **Count per group.** For `cities = ["Dhaka", "Sylhet", "Dhaka", "Khulna", "Dhaka", "Sylhet"]`, build a
   dictionary that counts how often each city appears. *Expected:* `{'Dhaka': 3, 'Sylhet': 2, 'Khulna': 1}`.
3. **Average per group.** Copy the `sales` table from the second example and print the average **quantity** per
   item, sorted by item name. *Expected:* `rice 14.0` and `tea 6.5`.

If a number looks wrong, print the `groups` dictionary before you aggregate it - seeing which values landed in
which group shows the mistake almost every time.

## Mini assignment

Open `datasets/ml/student_performance.csv` with `csv.DictReader`. Convert `study_hours` and `final_score` to
numbers (skip rows where a value is empty). Print: the number of students, the average final score, the average
score of students with a tutor versus without one, and the name of the student with the highest score per study
hour. Write down one question the numbers make you curious about - that question is the start of an analysis.

## Summary

* A table in plain Python is a list of dictionaries (readable) or a list of lists (compact).
* Most data work is select, filter, transform and aggregate - comprehensions and built-ins cover all four.
* A dictionary of lists is a hand-made **group-by**.
* Features `X` are a list of rows; the target `y` is one value per row.
* pandas and NumPy do the same things faster and with less code - the next lessons build on this foundation.
