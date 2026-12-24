---
id: ml-linear-algebra
title: "Linear Algebra: Vectors, Matrices and the Dot Product"
module: ml-linear-algebra
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ml-math]
objectives:
  - Describe vectors and matrices as lists of numbers with a shape.
  - Compute a dot product and explain why it is the heart of a linear model.
  - Multiply two matrices by hand and check that their shapes are compatible.
  - Use matrix multiplication to make predictions for many rows at once.
challenges: [ml-linear-algebra-ch-matrix-multiply]
quiz:
  - type: output
    question: What does this print?
    code: |
      a = [1, 2, 3]
      b = [4, 0, -1]
      print(sum(x * y for x, y in zip(a, b)))
    answer: "1"
    explanation: 1*4 + 2*0 + 3*(-1) = 4 + 0 - 3 = 1.
  - type: choice
    question: A has shape (5, 3) and B has shape (3, 2). What is the shape of A times B?
    options: ["(5, 2)", "(3, 3)", "(2, 5)", "It is not defined"]
    answer: 0
    explanation: The inner sizes (3 and 3) must match and disappear; the outer sizes give the result shape (5, 2).
  - type: choice
    question: Which product is NOT defined?
    options: ["(2, 3) x (3, 4)", "(4, 1) x (1, 4)", "(3, 2) x (3, 2)", "(1, 5) x (5, 1)"]
    answer: 2
    explanation: For (3, 2) x (3, 2) the inner sizes are 2 and 3, which differ, so the product is not defined.
  - type: output
    question: What does this print?
    code: |
      M = [[1, 2], [3, 4], [5, 6]]
      T = [list(col) for col in zip(*M)]
      print(T)
    answer: "[[1, 3, 5], [2, 4, 6]]"
    explanation: zip(*M) walks the rows in parallel and yields the columns, which is the transpose. A 3x2 matrix becomes 2x3.
  - type: output
    question: What does this print?
    code: |
      a = [1, 0, 1]
      b = [2, 2, 0]
      dot = sum(x * y for x, y in zip(a, b))
      print(dot, len(a), len(b))
    answer: "2 3 3"
    explanation: Only the first position has non-zero values in both vectors, so the dot product is 1*2 = 2. Both vectors have length 3.
  - type: choice
    question: "X is a dataset with shape (500, 4). Which weight shape gives exactly one prediction per row with X times w?"
    options: ["(500, 1)", "(1, 4)", "(4, 1)", "(4, 500)"]
    answer: 2
    explanation: The inner sizes must match, so w needs 4 rows. (500, 4) x (4, 1) gives (500, 1) - one number for each of the 500 rows.
exercise:
  prompt: >
    Implement `dot(a, b)` and `matmul(A, B)` with plain lists. The program must print the dot product of
    `[1, 2, 3]` and `[4, 5, 6]` as `dot 32`, then the product of the 2x3 matrix `A` and the 3x2 matrix `B`, one
    row per line. The starter multiplies element by element, which is not matrix multiplication.
  language: python
  starter: |
    def dot(a, b):
        return [x * y for x, y in zip(a, b)]

    def matmul(A, B):
        return [[a * b for a, b in zip(ra, rb)] for ra, rb in zip(A, B)]

    A = [[1, 2, 3], [4, 5, 6]]
    B = [[7, 8], [9, 10], [11, 12]]
    print("dot", dot([1, 2, 3], [4, 5, 6]))
    for row in matmul(A, B):
        print(row)
  expectedOutput: |
    dot 32
    [58, 64]
    [139, 154]
  hint: Entry (i, j) of the result is the dot product of row i of A with column j of B. Get the columns of B with zip(*B).
  solution: |
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    def matmul(A, B):
        cols = list(zip(*B))
        return [[dot(row, col) for col in cols] for row in A]

    A = [[1, 2, 3], [4, 5, 6]]
    B = [[7, 8], [9, 10], [11, 12]]
    print("dot", dot([1, 2, 3], [4, 5, 6]))
    for row in matmul(A, B):
        print(row)
---

## Why it matters

Open the source code of any machine-learning library and you will find the same operation everywhere: multiply
numbers in pairs and add them up. A linear regression prediction, a logistic regression score, a layer of a neural
network, the similarity between two documents - all of them are **dot products** and **matrix multiplications**.
Linear algebra is simply the language for doing that to many numbers at once. You do not need proofs; you need to
know what a vector and a matrix are, what shape they have and which products are allowed.

## The simple explanation

* A **scalar** is a single number: `7`.
* A **vector** is an ordered list of numbers: `[1200, 3, 2]` could describe one house (area, bedrooms, bathrooms).
  Its **length** (dimension) is 3.
* A **matrix** is a grid of numbers: a list of rows that all have the same length. A dataset of 100 houses with
  3 features is a matrix of **shape** `(100, 3)` - rows first, then columns.

The **dot product** of two vectors of the same length multiplies matching positions and adds the results:
`[1, 2, 3] · [4, 5, 6] = 1*4 + 2*5 + 3*6 = 32`. In a linear model, one vector is a row of features and the other
is the model's weights - the dot product *is* the prediction (plus an intercept).

**Matrix multiplication** `A × B` is many dot products organised in a grid: entry `(i, j)` of the result is the
dot product of row `i` of `A` with column `j` of `B`. It is only defined when the number of **columns of A** equals
the number of **rows of B**. Shapes `(m, n) × (n, p)` give `(m, p)`.

The **transpose** flips a matrix over its diagonal: rows become columns. Shape `(m, n)` becomes `(n, m)`.

## Real-world analogy

A shopping receipt is a dot product. The vector of quantities `[2, 1, 3]` (rice, oil, eggs) times the vector of
prices `[80, 190, 12]` gives `2*80 + 1*190 + 3*12 = 386` taka. Now imagine ten customers (a matrix of quantities,
one row per customer) and two shops with different price lists (a matrix of prices, one column per shop).
Multiplying the two matrices gives every customer's bill at every shop in one operation - a 10 x 2 table.

## Visual explanation

```text
        A (2 x 3)                 B (3 x 2)              A x B (2 x 2)
   +---+---+---+             +----+----+             +-----+-----+
   | 1 | 2 | 3 |  row 0      |  7 |  8 |             |  58 |  64 |
   +---+---+---+             +----+----+             +-----+-----+
   | 4 | 5 | 6 |             |  9 | 10 |             | 139 | 154 |
   +---+---+---+             +----+----+             +-----+-----+
                             | 11 | 12 |
                             +----+----+
                               col 0
   (0,0) = row 0 . col 0 = 1*7 + 2*9 + 3*11 = 58
   inner sizes must match:  (2 x 3) x (3 x 2)  ->  (2 x 2)
```

## Code example

```python
def dot(a, b):
    if len(a) != len(b):
        raise ValueError("vectors must have the same length")
    return sum(x * y for x, y in zip(a, b))

def transpose(M):
    return [list(col) for col in zip(*M)]

def matmul(A, B):
    if len(A[0]) != len(B):
        raise ValueError(f"shapes ({len(A)},{len(A[0])}) and ({len(B)},{len(B[0])}) do not align")
    return [[dot(row, col) for col in zip(*B)] for row in A]

# 3 houses x 3 features: area (100 sqft), bedrooms, age (years)
X = [[12, 3, 5],
     [8, 2, 20],
     [15, 4, 2]]
weights = [[250], [400], [-30]]      # a column vector (3 x 1)
intercept = 500

predictions = [row[0] + intercept for row in matmul(X, weights)]
print("predictions:", predictions)

print("X transposed:", transpose(X))
try:
    matmul(X, [[1, 2]])
except ValueError as e:
    print("error:", e)
```

The NumPy version (install with `pip install "numpy>=2.0,<3"`) uses the `@` operator:

```python norun
import numpy as np

X = np.array([[12, 3, 5], [8, 2, 20], [15, 4, 2]])
w = np.array([250, 400, -30])
print(X @ w + 500)      # [4550 2700 5790]
print(X.shape, X.T.shape)
```

## Step-by-step walkthrough

1. `dot` checks the lengths match, then pairs the numbers with `zip` and sums the products.
2. `transpose` relies on `zip(*M)`: the star unpacks the rows, and `zip` walks them side by side, producing
   columns.
3. `matmul` first checks the shapes. Columns of `A` must equal rows of `B`, otherwise the dot products would pair
   up numbers of different lengths. Then it computes one dot product per (row of A, column of B).
4. `X` is a small dataset: three houses, three features. `weights` is a 3 x 1 column, so `X x weights` is 3 x 1:
   one prediction per house. That single line is a whole linear model evaluated for every row.
5. For the first house: `12*250 + 3*400 + 5*(-30) + 500 = 3000 + 1200 - 150 + 500 = 4550`.
6. The deliberate bad call shows the error message you get when shapes do not align - NumPy's message
   (`np.dot` says "shapes ... not aligned") means exactly the same thing.

## Another worked example

The dot product also measures **how similar** two things are. We describe three articles by how often they use four
words, and ask which one is closest to a reader's search. Dividing the dot product by both vector lengths gives
**cosine similarity**: 1 means "same direction", 0 means "nothing in common".

```python
words = ["cricket", "run", "python", "code"]
articles = {
    "match report": [8, 6, 0, 0],
    "coding guide": [0, 1, 5, 7],
    "scoring app":  [3, 2, 4, 4],
}
query = [0, 0, 1, 1]                      # the reader searched "python code"

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def length(a):
    return dot(a, a) ** 0.5

def cosine(a, b):
    return dot(a, b) / (length(a) * length(b))

for title, counts in articles.items():
    print(f"{title:<13} dot={dot(counts, query):<3} cosine={cosine(counts, query):.3f}")

best = max(articles, key=lambda t: cosine(articles[t], query))
print("best match:", best)

long_guide = [c * 10 for c in articles["coding guide"]]
print(dot(long_guide, query), round(cosine(long_guide, query), 3))
```

What is new here:

* The **length** of a vector is the square root of its dot product with itself.
* The plain dot products are 0, 12 and 8. The cosine values are `0.000`, `0.980` and `0.843`, so the program prints
  `best match: coding guide`.
* Repeating the guide ten times makes its dot product ten times bigger (`120`) but leaves the cosine at `0.98`.
  Cosine similarity ignores how long a document is and looks only at the mix of words. The last line prints
  `120 0.98`.
* Search engines and recommendation systems use this same idea with vectors of hundreds of numbers.

## Common mistakes

* **Confusing element-wise and matrix multiplication.** In NumPy, `A * B` multiplies matching positions; `A @ B`
  is matrix multiplication. They give completely different results.
* **Getting the shape order wrong.** Shapes are always `(rows, columns)`. A dataset is `(samples, features)`.
* **Assuming `A x B == B x A`.** Matrix multiplication is not commutative; often only one order is even defined.
* **Ragged lists.** `[[1, 2], [3]]` is not a matrix. NumPy refuses to make a normal numeric array from it.
* **Forgetting the intercept.** A dot product alone always passes through zero. Add `b` separately, or add a
  column of ones to `X` so one of the weights plays the role of the intercept.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A receipt.** Quantities are `[3, 2, 5]` and prices are `[40, 150, 12]`. Print their dot product.
   *Expected:* `480`.
2. **Transpose.** Print the transpose of `[[7, 8, 9], [1, 2, 3]]` using `zip`.
   *Expected:* `[[7, 1], [8, 2], [9, 3]]`.
3. **Two shops.** Multiply the quantities `[[2, 1], [0, 4]]` (one row per customer) by the prices
   `[[50, 55], [20, 18]]` (one column per shop) and print the result.
   *Expected:* `[[120, 128], [80, 72]]`.

Write the two shapes on paper before you multiply - if the inner numbers differ, stop there.

## Mini assignment

Add a column of ones to the front of `X` and the intercept `500` to the top of `weights`, so the prediction is a
single `matmul` with no separate `+ intercept`. Then compute the predictions for five houses from
`datasets/ml/house_prices.csv` using weights you invent, and print the difference from the real price for each.

## Summary

* Vectors are lists of numbers, matrices are lists of equal-length rows; shape is `(rows, columns)`.
* The dot product multiplies pairs and adds - it is the prediction of a linear model.
* `(m, n) x (n, p) -> (m, p)`; inner sizes must match.
* Matrix multiplication computes predictions for every row at once - that is why libraries are built on it.
