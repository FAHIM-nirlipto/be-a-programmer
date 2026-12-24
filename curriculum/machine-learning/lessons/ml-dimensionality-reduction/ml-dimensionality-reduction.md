---
id: ml-dimensionality-reduction
title: "Dimensionality Reduction: PCA From the Idea to a Useful Picture"
module: ml-dimensionality-reduction
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-gradient-boosting]
objectives:
  - Explain why related columns can be replaced by fewer new columns, and what is lost.
  - Compute principal components in plain Python - centre, covariance, main direction, projection.
  - Read explained variance and component weights, and choose how many components to keep.
  - Decide when to scale first, and draw honest conclusions from a two-dimensional picture.
challenges: [ml-dimensionality-reduction-ch-choose-components, ml-dimensionality-reduction-ch-loudest-feature]
projects: [ml-customer-segmentation]
quiz:
  - type: choice
    question: What is the first principal component?
    options:
      - "The direction through the centred data along which the rows are spread out the most"
      - "The original column with the largest values"
      - "The column that best predicts the target"
      - "The average of all columns"
    answer: 0
    explanation: PCA looks for a direction, a weighted mix of all columns, with the largest variance. It never looks at a target.
  - type: output
    question: The variances along three components are listed. What does this print?
    code: |
      variances = [6, 3, 1]
      print(sum(variances[:2]) / sum(variances))
    answer: "0.9"
    explanation: The first two components hold 9 of the 10 units of variance, so they keep 90%.
  - type: choice
    question: A table has salary in taka (thousands) and age in years. You run PCA without scaling. What will PC1 mostly show?
    options:
      - "Age, because people differ in age"
      - "An equal mix of both, because PCA scales the columns by itself"
      - "Salary, because its numbers vary by thousands and variance depends on the unit"
      - "Nothing, because PCA fails on mixed units"
    answer: 2
    explanation: PCA maximises variance and variance depends on units. Standardise the columns first when their units differ.
  - type: output
    question: Projecting one centred row onto a component. What does this print?
    code: |
      row = [3, -4]
      component = [0.6, -0.8]
      print(sum(a * b for a, b in zip(row, component)))
    answer: "5.0"
    explanation: The score is a dot product, 3 * 0.6 + (-4) * (-0.8) = 1.8 + 3.2 = 5.0.
  - type: choice
    question: "You run PCA twice on two computers. One gives PC1 weights `[0.7, 0.7]`, the other `[-0.7, -0.7]`. What happened?"
    options:
      - "One of the computers has a bug"
      - "The data was shuffled, which changes the components"
      - "Nothing is wrong: a direction and its opposite describe the same line, so the sign is arbitrary"
      - "The second computer found PC2"
    answer: 2
    explanation: PCA finds a line. Which end is called positive is a free choice, so never build a rule on the sign alone.
  - type: choice
    question: A two-component picture keeps 28% of the variance, and two groups overlap in it. What may you conclude?
    options:
      - "The groups are identical"
      - "The groups should be merged before training"
      - "PCA failed and must be repeated with another random seed"
      - "They overlap in this view, but they may still be separated in the 72% you cannot see"
    answer: 3
    explanation: A flat picture can hide a difference that lives in the dropped components. Always quote the kept share next to the picture.
  - type: choice
    question: Where should PCA be fitted when it is a step before a classifier?
    options:
      - "On all rows, because PCA does not use the labels"
      - "On the training rows only; the test rows are transformed with the same means and components"
      - "On the test rows only"
      - "Separately on training and test rows, so both are centred"
    answer: 1
    explanation: The means, scales and directions are learned from data. Learning them from test rows is leakage, even without labels.
exercise:
  prompt: >
    The program projects three points onto a component, but it forgets to **centre** the data first, so the scores
    are not measured from the middle of the cloud. Subtract each column's mean before the dot product. The correct
    scores are `-5.0`, `0.0` and `5.0`.
  language: python
  starter: |
    points = [[1, 2], [4, 6], [7, 10]]
    component = [0.6, 0.8]

    means = [sum(column) / len(points) for column in zip(*points)]
    for point in points:
        centred = point
        score = sum(c * w for c, w in zip(centred, component))
        print(round(score, 1))
  expectedOutput: |
    -5.0
    0.0
    5.0
  hint: "Build the centred row with a list comprehension over zip(point, means)."
  solution: |
    points = [[1, 2], [4, 6], [7, 10]]
    component = [0.6, 0.8]

    means = [sum(column) / len(points) for column in zip(*points)]
    for point in points:
        centred = [p - m for p, m in zip(point, means)]
        score = sum(c * w for c, w in zip(centred, component))
        print(round(score, 1))
---

## Why it matters

Real tables are wide. A survey has 60 questions, a small image has thousands of pixels, a factory machine reports
40 sensors. You cannot plot 60 columns, models get slow, and many columns say nearly the same thing.
**Dimensionality reduction** replaces many columns with a few new ones that keep most of the information. The best
known method is **principal component analysis (PCA)**. It gives you a picture to look at, a smaller input for a
model, and a way to spot rows that break the usual pattern. It is also easy to misread, so half of this lesson is
about honest reading.

## The simple explanation

If you know a student's maths mark, you can already guess the physics mark. The two columns are **correlated**, so
two numbers carry little more than one number's worth of information. PCA uses exactly this. It looks for new
axes, called **principal components**:

* **PC1** is the direction in which the rows are spread out the most.
* **PC2** is the direction, at a right angle to PC1, with the most spread that is left. And so on.

Each component is a list of **weights**, one per original column. A row's new value on it is a **score**: the dot
product of the centred row with the weights. The recipe has four steps:

1. **Centre** each column: subtract its mean. If the units differ, also divide by the standard deviation.
2. Build the **covariance matrix**. The diagonal holds each column's variance; the other cells say how two columns
   move together (positive: both rise, negative: one rises while the other falls).
3. Find the matrix's main directions. In mathematics these are its **eigenvectors**, and the variance along each of
   them is its **eigenvalue**.
4. **Project**: keep the first few directions and compute the scores.

The **explained variance ratio** of a component is its variance divided by the total. If two components keep 95%,
little is lost. If they keep 30%, your picture hides most of the data.

## Real-world analogy

Hold a bicycle in the sun and look at its shadow. From the side, the shadow shows two wheels, a frame and a
handlebar: you recognise it at once. From the front, the same bicycle throws a thin line. Both shadows are flat, but
one keeps far more. PCA turns the object until the shadow is as wide as possible. And as with every shadow, two
things that look close together may be far apart in the direction you cannot see.

## Visual explanation

The example below has four marks per student. PCA turns them into two scores that fit on paper:

```text
  PC2: + good at languages, - weak in most subjects
   20 |                                Esha
      |  Champa Dipu
   10 |
    0 |.............................................. Asha
      |                                              Babul
  -20 |
  -40 |          Farid
      +--------------------------------------------------- PC1
       -30       -20       0           10            35
       languages stronger                 science stronger
```

Three kinds of student appear: science strong, language strong, and one who needs help in everything.

## Code example

PCA in plain Python. The main direction is found with **power iteration**: multiply any vector by the matrix again
and again, and it slowly turns towards the main direction.

```python
subjects = ["maths", "physics", "bangla", "english"]
marks = {
    "Asha":  [92, 88, 61, 58],
    "Babul": [85, 90, 55, 60],
    "Champa": [50, 48, 90, 85],
    "Dipu":  [45, 52, 84, 88],
    "Esha":  [80, 78, 82, 79],
    "Farid": [44, 40, 42, 46],
}

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def matvec(M, v):
    return [dot(row, v) for row in M]

def first_component(C, rounds=200):
    """Power iteration: multiply by C again and again; the vector turns to the main direction."""
    v = [1.0] + [0.0] * (len(C) - 1)
    for _ in range(rounds):
        w = matvec(C, v)
        size = dot(w, w) ** 0.5
        v = [x / size for x in w]
    return v, dot(v, matvec(C, v))            # direction, variance along it

rows = list(marks.values())
n, d = len(rows), len(subjects)
means = [sum(col) / n for col in zip(*rows)]
X = [[x - m for x, m in zip(row, means)] for row in rows]                    # 1. centre
C = [[sum(r[i] * r[j] for r in X) / (n - 1) for j in range(d)] for i in range(d)]  # 2. covariance
total = sum(C[i][i] for i in range(d))

components = []
for k in (1, 2):                                                             # 3. two directions
    v, variance = first_component(C)
    components.append(v)
    weights = ", ".join(f"{s} {w:+.2f}" for s, w in zip(subjects, v))
    print(f"PC{k} keeps {variance / total:.1%}: {weights}")
    C = [[C[i][j] - variance * v[i] * v[j] for j in range(d)] for i in range(d)]  # remove it

for name, row in zip(marks, X):                                              # 4. project
    print(f"{name:<7}", " ".join(f"{dot(row, v):7.1f}" for v in components))
```

In real work scikit-learn does this for you (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
import pandas as pd

X, y = load_digits(return_X_y=True)                 # 1797 images, 8 x 8 = 64 pixel columns
pca = PCA(n_components=2).fit(X)
print("picture:", pca.transform(X).shape, "keeps", pca.explained_variance_ratio_.round(3))

pca95 = PCA(n_components=0.95).fit(X)               # a fraction = "keep at least this much variance"
print("columns for 95%:", pca95.n_components_)

df = pd.read_csv("datasets/ml/customers.csv")[["age", "annual_income_k", "spending_score", "visits_per_month"]]
for name, data in (("raw", df), ("scaled", StandardScaler().fit_transform(df))):
    p = PCA(n_components=2).fit(data)
    print(name, p.explained_variance_ratio_.round(2), p.components_[0].round(2))
```

## Step-by-step walkthrough

1. The marks are all out of 100, so centring is enough. After it, a value of `+26` means "26 marks above the
   average of this subject".
2. `C` is 4 x 4. The maths-physics cell is large and positive, because the same students do well in both.
3. PC1 prints `keeps 62.0%` with weights `+0.67, +0.65, -0.25, -0.25`. Read the signs together: science pulls the
   score up, languages pull it down. A name for this axis could be "science versus languages".
4. The line marked `remove it` subtracts PC1's share from the matrix (this is called *deflation*). Power iteration
   on what remains finds PC2: `36.9%`, with all four weights positive and the languages largest.
5. Together the two components keep 98.9%. Four columns became two and almost nothing was lost.
6. Asha (36.6, -0.7) and Babul (34.2, -4.7) land next to each other; Farid sits alone at (-19.1, -45.4).
7. The scikit-learn version printed `(1797, 2)` and `[0.149 0.136]` when we ran it: a two-dimensional picture of the
   digits keeps only about 28%. For 95% you need 29 of the 64 columns.
8. On the customer table, raw data gives PC1 weights `[0.15, 0.9, -0.4, -0.05]`: it is mostly income, the column with
   the widest numbers. After scaling, the weights are `[-0.56, -0.18, 0.57, 0.57]` and income almost disappears.
   Same customers, different story: scaling is a decision, not a detail.

## Another worked example

PCA can also **rebuild** a row from its scores. A row that follows the usual pattern is rebuilt well; a row that
breaks it is not. That makes a simple alarm for a machine whose temperature, vibration and noise normally rise
together.

```python
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

# machine sensors, already standardised: temperature, vibration, noise
normal = [[-1.2, -1.1, -1.3], [-0.6, -0.7, -0.5], [0.1, 0.0, 0.2], [0.7, 0.8, 0.6], [1.0, 1.0, 1.0]]
direction = [0.577, 0.577, 0.577]                 # PC1 of normal days: all three rise together

def rebuild_error(row):
    score = dot(row, direction)                    # 3 numbers -> 1 number
    rebuilt = [score * w for w in direction]       # 1 number  -> 3 numbers
    return sum((a - b) ** 2 for a, b in zip(row, rebuilt)) ** 0.5, score

limit = 3 * max(rebuild_error(row)[0] for row in normal)
print(f"limit {limit:.2f}")

today = {"quiet": [-1.0, -0.9, -1.1], "very busy": [2.4, 2.5, 2.3], "strange": [1.0, -1.0, 0.9]}
for name, row in today.items():
    error, score = rebuild_error(row)
    print(f"{name:<9} score {score:+.2f}  error {error:.2f}  {'CHECK' if error > limit else 'ok'}")
```

What is new here:

* Multiplying the score by the weights goes **back** to three numbers. The distance to the original is the
  **reconstruction error**: what the dropped components contained.
* The very busy day has extreme values and a score of `+4.15`, but its error is only `0.14`: everything rose together,
  which is normal.
* The strange day has ordinary values one by one. Its error of `1.59` is far above the limit `0.42`, so it prints
  `CHECK`: the machine is hot and loud but does not vibrate.
* The factor 3 in `limit` is our own choice. On a real machine you would set it from many normal days.

## Common mistakes

* **Not scaling columns with different units.** The column with the largest numbers becomes PC1. Standardise unless
  all columns share one unit.
* **Showing a picture without the kept share.** Write "these two axes keep 28%" on the plot. Overlap in a
  low-share picture proves nothing.
* **Thinking PCA selects columns.** Every component mixes all columns, so you still have to collect all of them.
* **Assuming high variance means useful.** PCA ignores the target. A quiet column with little variance can be the
  one that predicts it.
* **Fitting on all the data.** Learn means, scales and directions from the training rows only.
* **Reading too much into the sign or a tiny weight.** Signs can flip between runs; name an axis by its few large
  weights.
* **Expecting curves.** PCA finds straight directions. Tools such as t-SNE and UMAP draw curved structure, but
  distances between their groups are not reliable measurements.

## Try it yourself

1. **The middle student.** Print `means` in the first example, rounded to one decimal.
   *Expected:* `[66.0, 66.0, 69.0, 69.3]`.
2. **One sensor alone.** In the second example, add `"hot only": [2.0, 0.0, 0.0]` to `today`.
   *Expected:* score `+1.15`, error `1.63`, `CHECK`.
3. **Flip an axis.** Multiply every weight of the first component by -1 before projecting and compare the scores.
   *Expected:* Asha becomes `-36.6` and Farid `19.1`; the distances between students do not change.

Before running PCA on your own table, write down which columns you expect to move together.

## Mini assignment

Take the numeric columns of `datasets/ml/student_performance.csv`, but leave out `final_score` and `passed`. Load them
with the `csv` module, standardise each column, and run the plain Python PCA. Print the share and the weights of the
first two components. Give each axis a short name, or say honestly that it has no clear meaning. Then write two
sentences for a head teacher: what the picture shows and how much it hides.

## Summary

* PCA replaces correlated columns with a few new axes, ordered by how much spread they keep.
* The steps are centre (and usually scale), covariance, main directions, projection.
* Explained variance tells you how much you kept; the weights tell you what an axis means.
* Rebuilding a row from its scores reveals rows that break the usual pattern.
* Next: data where the order of the rows is everything - **time series forecasting**.
