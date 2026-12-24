---
id: ml-data-cleaning
title: "Data Cleaning: Missing Values, Duplicates and Messy Text"
module: ml-data-cleaning
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [ml-statistics]
objectives:
  - Recognise the common kinds of dirty data - missing values, duplicates, inconsistent text, wrong types, impossible values.
  - Decide between dropping and filling (imputing) missing values.
  - Clean a small table by hand with plain Python, step by step.
  - Know the pandas methods that do the same work on large tables.
challenges: [ml-data-cleaning-ch-fill-missing]
quiz:
  - type: output
    question: What does this print?
    code: |
      cities = [" Dhaka", "dhaka ", "DHAKA", "Sylhet"]
      print(sorted(set(c.strip().title() for c in cities)))
    answer: "['Dhaka', 'Sylhet']"
    explanation: After stripping spaces and fixing the case, the three spellings of Dhaka become one value.
  - type: choice
    question: A column "age" has 2 missing values out of 5,000 rows. What is usually a sensible first choice?
    options:
      - "Delete the whole column"
      - "Fill the gaps with the median age (or drop those 2 rows) and record that you did it"
      - "Fill the gaps with 0"
      - "Ignore it; models handle missing values automatically"
    answer: 1
    explanation: With very few gaps, median imputation or dropping the rows barely changes the data. 0 would invent babies, and most scikit-learn models reject NaN.
  - type: choice
    question: When should the fill value (for example the median) be computed?
    options:
      - "On the whole dataset before splitting"
      - "On the training set only, then reused for the test set"
      - "On the test set only"
      - "Separately for each row"
    answer: 1
    explanation: Statistics computed on the whole dataset leak information from the test set into training. Fit cleaning steps on the training data.
  - type: output
    question: What does this print?
    code: |
      rows = [(1, "a"), (2, "b"), (1, "a"), (3, "c")]
      seen, unique = set(), []
      for r in rows:
          if r not in seen:
              seen.add(r)
              unique.append(r)
      print(len(rows), len(unique))
    answer: "4 3"
    explanation: The repeated (1, "a") is skipped the second time, so 3 unique rows remain, in their original order.
  - type: output
    question: What does this print?
    code: |
      raw = ["1,200", " 950 ", "", "2,050"]
      values = [int(v.strip().replace(",", "")) for v in raw if v.strip()]
      print(values, len(raw) - len(values))
    answer: "[1200, 950, 2050] 1"
    explanation: The empty string is skipped, the other three are stripped, their thousands separators removed and converted to numbers. One value was missing.
  - type: choice
    question: A temperature sensor in Dhaka reports -999 several times a day. What is the best treatment?
    options:
      - "Keep it, because a sensor cannot be wrong"
      - "Treat -999 as a missing-value code before computing any statistics, then decide how to fill it"
      - "Replace it with 0"
      - "Delete every row of the whole dataset for those days without checking"
    answer: 1
    explanation: Many devices use a special number to mean "no reading". Left in place it would ruin the mean and the minimum. It is not a real temperature.
exercise:
  prompt: >
    Clean the raw customer lines. For each line: split on commas, strip spaces, turn the city into Title Case,
    treat an empty age or `NA` as missing. Remove duplicate rows (same id, keep the first). Fill missing ages with
    the **median of the known ages** (after removing duplicates). Print each row as `id name age city`.
  language: python
  starter: |
    raw = [
        "1, Rina ,23,Dhaka",
        "2,Tanvir,,dhaka",
        "3,Mitu,31, Sylhet",
        "2,Tanvir,,dhaka",
        "4,Arif,NA,Khulna",
        "5,Sumi,27,SYLHET",
    ]
    for line in raw:
        print(" ".join(line.split(",")))
  expectedOutput: |
    1 Rina 23 Dhaka
    2 Tanvir 27 Dhaka
    3 Mitu 31 Sylhet
    4 Arif 27 Khulna
    5 Sumi 27 Sylhet
  hint: First build a list of cleaned rows (age = None when missing) skipping ids you have already seen; then compute the median of the ages that are not None; then print.
  solution: |
    raw = [
        "1, Rina ,23,Dhaka",
        "2,Tanvir,,dhaka",
        "3,Mitu,31, Sylhet",
        "2,Tanvir,,dhaka",
        "4,Arif,NA,Khulna",
        "5,Sumi,27,SYLHET",
    ]
    rows, seen = [], set()
    for line in raw:
        rid, name, age, city = [p.strip() for p in line.split(",")]
        if rid in seen:
            continue
        seen.add(rid)
        age = None if age in ("", "NA") else int(age)
        rows.append([rid, name, age, city.title()])

    known = sorted(r[2] for r in rows if r[2] is not None)
    n = len(known)
    median = known[n // 2] if n % 2 else (known[n // 2 - 1] + known[n // 2]) / 2
    for r in rows:
        if r[2] is None:
            r[2] = median
        print(*r)
---

## Why it matters

Real data is messy. Forms let people type `dhaka`, ` Dhaka` and `DHAKA`; a sensor drops a reading; an export runs
twice and duplicates a thousand rows; someone enters an age of 250. A model cannot tell a typo from a fact - it
will happily learn from garbage and give you garbage back ("garbage in, garbage out"). Data scientists often say
that cleaning takes most of a project's time. It is not glamorous, but it is where a lot of model quality is won.

## The simple explanation

Cleaning means finding problems and making a **documented decision** about each one. The usual suspects:

| Problem | Example | Typical fix |
|---|---|---|
| Missing values | empty cell, `NA`, `None`, `?` | drop the row, drop the column, or **impute** (fill) |
| Duplicates | the same order twice | drop exact or key-based duplicates |
| Inconsistent text | `dhaka`, ` Dhaka ` | strip spaces, fix case, map synonyms |
| Wrong types | `"23"` as text, `"1,200"` | convert, remove thousands separators |
| Impossible values | age `-3`, attendance `140%` | treat as missing or fix at the source |
| Outliers | one flat at 50x the median price | investigate before deciding |

**Imputation choices:** the **median** is a safe default for numbers (robust to outliers), the **mean** works for
symmetric data, the **mode** (most frequent value) for categories, and sometimes a separate category like
`"unknown"` is best. You can also add a flag column such as `age_was_missing` - the fact that a value is missing
can itself be informative.

One rule that separates professionals from beginners: **cleaning statistics are learned from the training data
only.** If you compute the median on all rows and then split, the test set has leaked into your preparation.

## Real-world analogy

Cleaning data is like sorting a box of receipts before doing your taxes. You throw away the photocopy of a
receipt you already have (duplicate), you squint at a smudged total and look it up in your bank statement
(missing value), you rewrite "Groc." and "groceries" as the same category (inconsistent text), and you set aside the
receipt that claims you bought 900 kg of rice for a closer look (outlier). Only then do you add things up.

## Visual explanation

```text
 raw rows                       after cleaning
 +----+----------+------+--------+     +----+--------+-----+--------+
 | id | name     | age  | city   |     | id | name   | age | city   |
 +----+----------+------+--------+     +----+--------+-----+--------+
 | 1  | " Rina " | 23   | Dhaka  | --> | 1  | Rina   | 23  | Dhaka  |
 | 2  | Tanvir   | ""   | dhaka  | --> | 2  | Tanvir | 27* | Dhaka  |
 | 2  | Tanvir   | ""   | dhaka  |  x  (duplicate id - dropped)      |
 | 4  | Arif     | NA   | Khulna | --> | 4  | Arif   | 27* | Khulna |
 +----+----------+------+--------+     +----+--------+-----+--------+
                                         * filled with the median age
```

## Code example

```python
raw = [
    {"id": "101", "city": " dhaka", "rooms": "3", "price": "5,200"},
    {"id": "102", "city": "Sylhet ", "rooms": "", "price": "2,950"},
    {"id": "103", "city": "DHAKA", "rooms": "2", "price": "4,100"},
    {"id": "101", "city": " dhaka", "rooms": "3", "price": "5,200"},
    {"id": "104", "city": "Khulna", "rooms": "-1", "price": "2,300"},
]

report = {"duplicates": 0, "missing_rooms": 0, "impossible_rooms": 0}
clean, seen = [], set()
for r in raw:
    if r["id"] in seen:
        report["duplicates"] += 1
        continue
    seen.add(r["id"])
    rooms = int(r["rooms"]) if r["rooms"] else None
    if rooms is not None and rooms <= 0:
        report["impossible_rooms"] += 1
        rooms = None
    elif rooms is None:
        report["missing_rooms"] += 1
    clean.append({
        "id": int(r["id"]),
        "city": r["city"].strip().title(),
        "rooms": rooms,
        "rooms_was_missing": rooms is None,
        "price": int(r["price"].replace(",", "")),
    })

known = sorted(c["rooms"] for c in clean if c["rooms"] is not None)
fill = known[len(known) // 2]          # upper median (statistics.median gives 2.5 here)
for c in clean:
    if c["rooms"] is None:
        c["rooms"] = fill

print(report)
for c in clean:
    print(c)
```

With pandas (install locally with `pip install "pandas>=2.2"`) the same steps are one-liners:

```python norun
import pandas as pd

df = pd.read_csv("datasets/ml/house_prices.csv")
print(df.isna().sum())                        # missing values per column
df = df.drop_duplicates(subset="id")
df["city"] = df["city"].str.strip().str.title()
df["age_was_missing"] = df["age_years"].isna()
df["age_years"] = df["age_years"].fillna(df["age_years"].median())
```

## Step-by-step walkthrough

1. A small `report` dictionary counts every problem. Writing down what you changed is part of the job - your
   teammates need to know.
2. The `seen` set drops the second copy of id `101`. Deciding *what* makes two rows duplicates (whole row or just
   the id?) is a business decision.
3. Empty `rooms` becomes `None`; `-1` rooms is impossible, so it is also treated as missing instead of being
   trusted.
4. Text is normalised with `strip().title()`, and `"5,200"` becomes the number `5200` by removing the separator.
5. `rooms_was_missing` keeps the information that we filled the value.
6. The (upper) median of the known room counts fills the gaps. In a real project you would compute it on the training
   split and reuse that number for the test split and for live predictions.

## Another worked example

The first example filled one column with a single number. Here the categories are written in several ways, and one
price is missing. A flat in one area costs very differently from a flat in another, so we fill the gap with the
median **of the same area** instead of the overall median.

```python
import statistics

listings = [
    ("Gulshan", "25,000"), ("gulshan ", "31,000"), ("GLSN", "28,000"),
    ("Mirpur", "12,000"), ("Mirpur-10", "14,000"), ("mirpur", "N/A"),
    ("Gulshan", ""), ("Mirpur", "1,300,000"),
]
aliases = {"glsn": "gulshan", "mirpur-10": "mirpur"}
missing_codes = {"", "n/a", "na", "-"}

rows = []
for area, rent in listings:
    key = area.strip().lower()
    key = aliases.get(key, key)
    text = rent.strip().lower()
    value = None if text in missing_codes else int(text.replace(",", ""))
    if value is not None and not 3000 <= value <= 200000:
        print("suspicious rent set to missing:", area, value)
        value = None
    rows.append({"area": key.title(), "rent": value})

medians = {}
for area in {r["area"] for r in rows}:
    medians[area] = statistics.median(r["rent"] for r in rows if r["area"] == area and r["rent"] is not None)

for r in rows:
    if r["rent"] is None:
        r["rent"] = medians[r["area"]]

for area in sorted(medians):
    print(area, [r["rent"] for r in rows if r["area"] == area])
```

What is new here:

* A small `aliases` dictionary maps known variants to one spelling. `strip` and `lower` run first, so the dictionary
  stays short.
* A **range check** catches the impossible monthly rent and prints
  `suspicious rent set to missing: Mirpur 1300000`. You would ask where it came from - perhaps it is a sale price.
* The gaps are filled per group. The output lines are `Gulshan [25000, 31000, 28000, 28000]` and
  `Mirpur [12000, 14000, 13000.0, 13000.0]`.
* `13000.0` is a float because the median of an even number of values is the average of the middle two.

## Common mistakes

* **Filling with 0** when 0 is a real, meaningful value (0 rooms, 0 years). It quietly creates fake data.
* **Dropping every row with any missing value** - you can lose most of a dataset that way. Look at how many rows
  each choice removes.
* **Cleaning before splitting** with statistics from all rows - a form of data leakage.
* **Forgetting to clean the same way at prediction time.** Live inputs need exactly the same steps, which is why
  cleaning should live in reusable functions or a scikit-learn pipeline.
* **Silent type problems:** `"10" < "9"` is `True` for strings. Convert numbers before comparing or sorting.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Tidy the names.** Clean `[" rina", "RINA ", "Tanvir", "tanvir"]` with `strip` and `title`, remove duplicates
   and print the sorted list. *Expected:* `['Rina', 'Tanvir']`.
2. **Count the gaps.** In `["23", "", "NA", "31", "?"]` count the values that mean "missing".
   *Expected:* `3`.
3. **Fill with the median.** In `[50, None, 70, 90, None]` replace each `None` with the median of the known values
   and print the list. *Expected:* `[50, 70, 70, 90, 70]`.

After each cleaning step print how many rows changed. A step that changes far more rows than you expected is a bug.

## Mini assignment

Load `datasets/ml/house_prices.csv` with `csv.DictReader`. Count missing values per column, check for duplicate
ids, verify that `bathrooms <= bedrooms` on every row, and fill the missing `age_years` and `distance_km` with their
medians. Print a short cleaning report: how many cells you filled, with which values, and anything suspicious you
found but decided to keep.

## Summary

* Dirty data comes as missing values, duplicates, inconsistent text, wrong types and impossible values.
* For each problem choose drop, fix or impute - and document the choice.
* Median for numbers, mode or "unknown" for categories, plus an optional "was missing" flag.
* Learn cleaning statistics from training data only, and apply the same steps at prediction time.
