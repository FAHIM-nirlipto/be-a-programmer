---
id: ai-python-arrays
title: "Array Thinking: Shapes, Broadcasting and Vectorization"
module: ai-python
order: 2
difficulty: intermediate
minutes: 40
language: python
prerequisites: [ai-python-data-pipelines]
objectives:
  - Read the shape of an array and say what each axis means (batch, features, tokens, channels).
  - Apply the broadcasting rules to predict whether two shapes combine, and the result shape.
  - Explain why vectorized NumPy code is much faster than a Python loop over elements.
  - Reduce along an axis (sum, mean) and predict the shape that remains.
challenges: [ai-python-ch-broadcast-shape]
projects: []
quiz:
  - type: choice
    question: A batch of 32 sentences, each 128 tokens long, each token an embedding of size 768. What is the usual shape?
    options:
      - "(768, 128, 32)"
      - "(32, 128, 768)"
      - "(32, 768)"
      - "(128, 32)"
    answer: 1
    explanation: "Convention is batch first, then sequence, then features: (batch, tokens, embedding_dim)."
  - type: choice
    question: "Which pair of shapes can NOT be broadcast together?"
    options:
      - "(4, 3) and (3,)"
      - "(4, 1) and (1, 5)"
      - "(4, 3) and (4,)"
      - "(2, 1, 3) and (5, 1)"
    answer: 2
    explanation: "Align shapes from the right: 3 vs 4 differ and neither is 1, so (4, 3) and (4,) fail. You would need (4, 1) to add one value per row."
  - type: output
    question: This plain-Python model of `matrix.sum(axis=0)` and `matrix.sum(axis=1)` prints what?
    code: |
      m = [[1, 2, 3],
           [4, 5, 6]]
      axis0 = [sum(col) for col in zip(*m)]
      axis1 = [sum(row) for row in m]
      print(axis0, axis1)
    answer: "[5, 7, 9] [6, 15]"
    explanation: "axis=0 collapses the rows (one result per column, shape (3,)); axis=1 collapses the columns (one result per row, shape (2,))."
  - type: choice
    question: Why is `x * 2` on a NumPy array of a million floats much faster than a Python for-loop doing the same?
    options:
      - "NumPy uses a smaller number type by default"
      - "The loop runs in compiled code over a contiguous block of memory, avoiding a Python-level operation per element"
      - "NumPy skips half of the elements"
      - "Python loops are not allowed on floats"
    answer: 1
    explanation: Vectorized operations push the loop into optimised C, often with SIMD instructions, instead of interpreting one Python bytecode sequence per element.
exercise:
  prompt: >
    Feature scaling, written the way NumPy thinks. Complete `column_means` (the mean of each column, like
    `x.mean(axis=0)`) and use it to subtract the mean from every row (broadcasting a shape (3,) vector over a
    (4, 3) matrix). Print the means and the centred matrix.
  language: python
  starter: |
    x = [[1.0, 10.0, 100.0],
         [2.0, 20.0, 200.0],
         [3.0, 30.0, 300.0],
         [6.0, 60.0, 600.0]]

    def column_means(m):
        # TODO: one mean per column
        return [0.0, 0.0, 0.0]

    means = column_means(x)
    centred = [[v - mu for v, mu in zip(row, means)] for row in x]
    print(means)
    print(centred[0], centred[3])
  expectedOutput: |
    [3.0, 30.0, 300.0]
    [-2.0, -20.0, -200.0] [3.0, 30.0, 300.0]
  hint: "zip(*m) gives you the columns; the mean of one column is sum(col) / len(col)."
  solution: |
    x = [[1.0, 10.0, 100.0],
         [2.0, 20.0, 200.0],
         [3.0, 30.0, 300.0],
         [6.0, 60.0, 600.0]]

    def column_means(m):
        return [sum(col) / len(col) for col in zip(*m)]

    means = column_means(x)
    centred = [[v - mu for v, mu in zip(row, means)] for row in x]
    print(means)
    print(centred[0], centred[3])
---

## Why it matters

Every model you will train or call works on **arrays** (in PyTorch they are called *tensors*). Images, token ids,
embeddings, attention scores and gradients are all multi-dimensional arrays of numbers. Experienced engineers say
that the single most common bug in deep-learning code is a **shape bug**: a matrix that is the wrong way round, a
missing batch dimension, or two arrays that silently broadcast into something nobody intended. Learning to "think
in shapes" turns those bugs from hours of confusion into a one-line fix. The ideas here carry over unchanged to
NumPy, PyTorch, TensorFlow and JAX.

## The simple explanation

An array is a grid of numbers of one type, plus a **shape** that says how big each **axis** is.

```text
scalar            5                      shape ()
vector            [1, 2, 3]              shape (3,)
matrix            [[1, 2, 3],
                   [4, 5, 6]]            shape (2, 3)   2 rows, 3 columns
batch of images   32 x 3 x 224 x 224     shape (32, 3, 224, 224)  batch, channels, height, width
```

Three rules do most of the work:

* **Element-wise operations** (`+`, `*`, `exp`) need compatible shapes and keep the shape.
* **Broadcasting** lets a smaller array stretch to match a bigger one *without copying*. Line the shapes up from the
  right. Each pair of sizes must be **equal**, or one of them must be **1**; a missing axis counts as 1. The result
  takes the larger size in each position.
* **Reductions** (`sum`, `mean`, `max`) along an axis remove that axis: `(32, 10).sum(axis=1)` has shape `(32,)`.
  With `keepdims=True` the axis stays with size 1, which is handy for broadcasting back.

**Matrix multiplication** has its own rule: `(a, b) @ (b, c) -> (a, c)`. The inner sizes must match. A dense layer is
exactly this: `(batch, in_features) @ (in_features, out_features)` gives `(batch, out_features)`.

## Real-world analogy

Picture an exam result sheet: 40 students (rows) by 5 subjects (columns), shape `(40, 5)`. Adding 2 grace marks to
everyone is broadcasting a scalar. Adding a different grace mark per subject - a row of 5 numbers - is broadcasting
`(5,)` over `(40, 5)`: the teacher writes the five numbers once and mentally applies them to every row. "Average per
subject" is a reduction over axis 0 (collapse the students); "total per student" is a reduction over axis 1 (collapse
the subjects). If the teacher instead hands you 40 grace marks, one per student, you must write them as a
*column* `(40, 1)`; written as a row `(40,)` they line up with the subjects and the sheet cannot be filled in.

## Code example

This is how it looks in NumPy (third-party, so not runnable in the sandbox):

```python norun
import numpy as np

x = np.array([[1.0, 2.0, 3.0],
              [4.0, 5.0, 6.0]])          # shape (2, 3)
bias = np.array([10.0, 20.0, 30.0])     # shape (3,)
print((x + bias).shape)                  # (2, 3) - bias broadcast over rows
print(x.sum(axis=0), x.mean(axis=1))     # [5. 7. 9.]  [2. 5.]
w = np.random.randn(3, 4).astype(np.float32)
print((x.astype(np.float32) @ w).shape)  # (2, 4)
```

And here is the same thinking modelled in plain Python, so you can run it and see the rules at work:

```python
def shape(a):
    """Shape of a nested list (assumes it is rectangular)."""
    dims = []
    while isinstance(a, list):
        dims.append(len(a))
        a = a[0] if a else None
    return tuple(dims)

def broadcast_shape(s1, s2):
    result = []
    for i in range(1, max(len(s1), len(s2)) + 1):
        a = s1[-i] if i <= len(s1) else 1
        b = s2[-i] if i <= len(s2) else 1
        if a != b and a != 1 and b != 1:
            raise ValueError(f"cannot broadcast {s1} with {s2}")
        result.append(b if a == 1 else a)
    return tuple(reversed(result))

def add_row_vector(m, v):                 # (n, k) + (k,)
    return [[x + y for x, y in zip(row, v)] for row in m]

def matmul(a, b):                         # (n, k) @ (k, m)
    cols = list(zip(*b))
    return [[sum(x * y for x, y in zip(row, col)) for col in cols] for row in a]

x = [[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]]
bias = [10.0, 20.0, 30.0]
print(shape(x), shape(bias), "->", broadcast_shape(shape(x), shape(bias)))
print(add_row_vector(x, bias))
print(broadcast_shape((32, 1, 5), (4, 1)))
w = [[1, 0], [0, 1], [1, 1]]              # (3, 2)
print(shape(matmul(x, w)), matmul(x, w))
try:
    broadcast_shape((2, 3), (2,))
except ValueError as e:
    print("error:", e)
```

## Step-by-step walkthrough

1. `shape` walks down the first element of each level and records the lengths: `[[1,2,3],[4,5,6]]` gives `(2, 3)`.
   Real arrays store the shape as metadata next to one flat block of memory, so asking for it costs nothing.
2. `broadcast_shape` compares sizes from the **last** axis backwards. Missing axes count as 1. If the sizes differ
   and neither is 1, the shapes are incompatible - exactly the error NumPy and PyTorch raise.
3. `(32, 1, 5)` with `(4, 1)`: right-aligned, 5 vs 1 gives 5, 1 vs 4 gives 4, 32 vs (missing) gives 32. Result
   `(32, 4, 5)`. Stretching both arrays this way is how attention combines every query with every key.
4. `add_row_vector` is what `x + bias` does: the same three bias values are reused for every row. This is how a
   dense layer adds its bias to a whole batch at once.
5. `matmul` takes dot products of each row of `a` with each column of `b`. The inner sizes (3 and 3) must match;
   the result shape is `(2, 2)`.
6. The final example shows the classic mistake: a per-row value of shape `(2,)` lines up with the 3 columns, not
   the 2 rows. In NumPy you would write it as shape `(2, 1)` with `v[:, None]` or `v.reshape(-1, 1)`.

The plain-Python loops are for understanding only. NumPy runs the same work in compiled code on contiguous memory,
typically 10-100 times faster, and a GPU parallelises it further. **Vectorization** means expressing the whole
computation as array operations so no Python loop touches individual numbers.

## Common mistakes

* **Silent broadcasting.** `(32,) - (32, 1)` does not fail - it produces a `(32, 32)` matrix. A loss computed from
  that is wrong but still a number. Print shapes, or `assert pred.shape == target.shape`, before computing a loss.
* **Confusing `(n,)` with `(n, 1)` and `(1, n)`.** They hold the same numbers but broadcast completely differently.
* **Reducing the wrong axis.** `mean(axis=0)` averages over the batch (one value per feature);
  `mean(axis=1)` averages over features (one value per sample). Say out loud what each axis *means*.
* **Mixing dtypes.** NumPy defaults to `float64`, PyTorch and most models to `float32`. Mixing them costs memory and
  in PyTorch can raise an error such as "expected scalar type Float but found Double".
* **Looping over elements.** A Python `for` over a million-element array is the slowest possible way. Reach for
  whole-array operations first.

## Mini assignment

Using only the plain-Python helpers above, (1) write `add_column_vector(m, v)` for `(n, k) + (n, 1)` and use it to
subtract each row's maximum from that row - the first step of a stable softmax; (2) predict, *before* running,
the broadcast shape of `(8, 1, 6, 1)` with `(7, 1, 5)`, then check with `broadcast_shape`; (3) write down the shape
after each step of `(batch=4, tokens=10, dim=16)` -> mean over tokens -> matmul with a `(16, 3)` weight matrix.

## Summary

* An array is numbers plus a shape; name every axis (batch, tokens, features, channels).
* Broadcasting aligns shapes from the right; sizes must be equal or 1; missing axes count as 1.
* Reductions remove the axis you reduce over; `keepdims=True` keeps it as size 1.
* Matrix multiplication: `(a, b) @ (b, c) -> (a, c)` - the core of every dense layer.
* Vectorize: let the library loop in compiled code, and check shapes before you trust a result.
