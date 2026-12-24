---
id: ai-tensorflow-tensors
title: "TensorFlow Basics: Tensors, Eager Execution and GradientTape"
module: ai-tensorflow
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ai-neural-networks]
objectives:
  - Explain what a tensor is in terms of rank, shape and dtype, and how it differs from a tf.Variable.
  - Describe eager execution in TensorFlow 2.x and what tf.function adds on top of it.
  - Use tf.GradientTape to compute gradients and apply one manual gradient-descent step.
  - Avoid the classic beginner errors - dtype mismatches, None gradients and shape surprises.
challenges: []
projects: []
quiz:
  - type: choice
    question: What does "eager execution" mean in TensorFlow 2.x?
    options:
      - "Operations run immediately and return concrete values, like normal Python code"
      - "TensorFlow compiles the whole program before any line runs"
      - "Training always uses the GPU if one exists"
      - "Gradients are computed automatically for every tensor"
    answer: 0
    explanation: Eager mode is the default since TF 2.0. You can print a result straight away; graphs are opt-in through tf.function.
  - type: output
    question: This helper mimics how a tensor's shape is read from nested lists. What does it print?
    code: |
      def shape(t):
          dims = []
          while isinstance(t, list):
              dims.append(len(t))
              t = t[0]
          return tuple(dims)

      print(shape([[1, 2, 3], [4, 5, 6]]), shape(7))
    answer: "(2, 3) ()"
    explanation: Two rows of three numbers is a rank-2 tensor with shape (2, 3). A plain number is a scalar - rank 0, shape ().
  - type: choice
    question: "What happens when you run tf.constant(1) + tf.constant(1.5)?"
    options:
      - "It returns 2.5"
      - "It returns 2 because the int wins"
      - "It raises an error because int32 and float32 tensors cannot be added without a cast"
      - "It returns a Python float"
    answer: 2
    explanation: TensorFlow does not silently promote dtypes. Cast first with tf.cast(x, tf.float32) or create both as floats.
  - type: choice
    question: "tape.gradient(loss, w) returns None. Which cause is the most likely?"
    options:
      - "The learning rate is too small"
      - "The loss was computed outside the `with tf.GradientTape()` block, or w is a plain tensor that was never watched"
      - "The GPU is out of memory"
      - "Gradients are always None on the first step"
    answer: 1
    explanation: The tape only records operations that happen inside its block, and it watches tf.Variable objects automatically but plain tensors only after tape.watch(t).
  - type: output
    question: "The loss is (w * x - y) ** 2. Its gradient with respect to w is 2 * (w * x - y) * x. What does this print?"
    code: |
      w, x, y = 1.0, 2.0, 5.0
      print(2 * (w * x - y) * x)
    answer: "-12.0"
    explanation: "w * x - y is -3.0, so the gradient is 2 * -3.0 * 2.0 = -12.0. A negative gradient means increasing w lowers the loss."
  - type: output
    question: What does this print?
    code: |
      rows = [[1, 2], [3, 4], [5, 6]]
      print([sum(c) for c in zip(*rows)], [sum(r) for r in rows])
    answer: "[9, 12] [3, 7, 11]"
    explanation: "The first list is what reduce_sum(axis=0) returns (one sum per column), the second is axis=1 (one sum per row)."
  - type: choice
    question: Why are model weights stored in tf.Variable and not in tf.constant?
    options:
      - "A constant cannot hold float32 values"
      - "Training must change the values in place, and the tape watches trainable variables automatically"
      - "A variable runs only on the GPU"
      - "Constants cannot have more than two dimensions"
    answer: 1
    explanation: "Tensors are immutable. A Variable holds state that optimizers update with assign operations, and GradientTape records it without an explicit watch()."
exercise:
  prompt: >
    This is the calculation `tf.GradientTape` does for you, written by hand. Complete `gradients(w, b, xs, ys)` so it
    returns `(dw, db)` for the mean squared error of the model `pred = w * x + b`. For each example the error is
    `pred - y`; `dw` is the mean of `2 * error * x` and `db` is the mean of `2 * error`. The program prints both
    gradients, then the new `w` and `b` after one step with learning rate 0.1, all rounded to 3 decimals.
  language: python
  starter: |
    def gradients(w, b, xs, ys):
        # TODO: mean of 2 * (w*x + b - y) * x, and mean of 2 * (w*x + b - y)
        return 0.0, 0.0

    xs = [1.0, 2.0, 3.0]
    ys = [2.0, 4.0, 6.0]
    w, b = 0.0, 0.0
    dw, db = gradients(w, b, xs, ys)
    print(round(dw, 3))
    print(round(db, 3))
    w -= 0.1 * dw
    b -= 0.1 * db
    print(round(w, 3))
    print(round(b, 3))
  expectedOutput: |
    -18.667
    -8.0
    1.867
    0.8
  hint: "Loop over zip(xs, ys), compute error = w * x + b - y, add up 2 * error * x and 2 * error, then divide each sum by len(xs)."
  solution: |
    def gradients(w, b, xs, ys):
        n = len(xs)
        dw = 0.0
        db = 0.0
        for x, y in zip(xs, ys):
            error = w * x + b - y
            dw += 2 * error * x
            db += 2 * error
        return dw / n, db / n

    xs = [1.0, 2.0, 3.0]
    ys = [2.0, 4.0, 6.0]
    w, b = 0.0, 0.0
    dw, db = gradients(w, b, xs, ys)
    print(round(dw, 3))
    print(round(db, 3))
    w -= 0.1 * dw
    b -= 0.1 * db
    print(round(w, 3))
    print(round(b, 3))
---

## Why it matters

In the neural network lesson you trained a neuron with a few lines of plain Python. That works for three weights;
it does not work for three million. Real models need three things plain Python cannot give you: fast maths on
large blocks of numbers, the ability to run that maths on a GPU or TPU, and **automatic differentiation** so you
never derive a gradient by hand again. **TensorFlow** is Google's open-source library that provides all three.

Even if your team prefers PyTorch, TensorFlow is everywhere in production: Android and embedded apps (through
TensorFlow Lite, now called LiteRT), TF Serving deployments, TensorFlow.js in the browser, and years of existing
company code. An AI engineer who can read a TensorFlow training script and fix a shape or dtype error is useful
on day one.

## The simple explanation

A **tensor** is a box of numbers arranged in a grid with any number of dimensions. Three words describe it:

* **Rank** - how many dimensions (axes) it has. A single number is rank 0, a list is rank 1, a table is rank 2.
* **Shape** - the size of each dimension. A batch of 32 greyscale images of 28 by 28 pixels has shape
  `(32, 28, 28)`.
* **dtype** - the type of every element: `float32` (the default for model weights), `int32`, `bool`, `string`...
  All elements in one tensor share one dtype.

```text
 rank 0  scalar   7                       shape ()
 rank 1  vector   [1, 2, 3]               shape (3,)
 rank 2  matrix   [[1, 2, 3],
                   [4, 5, 6]]             shape (2, 3)
 rank 3  batch of matrices                shape (batch, rows, cols)
```

A normal tensor (`tf.constant`) is **immutable** - operations create new tensors. Model weights must change during
training, so they live in a **`tf.Variable`**, which you update in place with `assign`, `assign_add` or
`assign_sub`.

**Eager execution** is the default in TensorFlow 2.x: each operation runs the moment Python reaches it, so you
can `print` a tensor and call `.numpy()` to get a NumPy array back. For speed, you can decorate a function with
**`@tf.function`**. TensorFlow then traces it once into a *graph* - a recorded plan of operations - that it can
optimise and run without the Python interpreter in the loop. Keras does this for you inside `fit()`.

**`tf.GradientTape`** is the automatic-differentiation tool. Inside a `with tf.GradientTape() as tape:` block,
TensorFlow records every operation, like a tape recorder. Afterwards, `tape.gradient(loss, variables)` plays the
recording backwards with the chain rule - exactly the backpropagation idea you met earlier - and returns one
gradient per variable.

## Real-world analogy

Think of a bakery kitchen. The ingredients sit in labelled trays: the tray's dimensions are the **shape**, and
"flour only" on the label is the **dtype** - you cannot pour sugar into the flour tray without relabelling it
(a cast). The recipe card on the wall is the **Variable**: the head baker keeps adjusting the quantities after each
tasting. The **GradientTape** is a trainee who writes down every step while a cake is made, so that when the cake
tastes too sweet they can trace back through the notes and say exactly how much each quantity contributed. Eager
mode is cooking one step at a time; `tf.function` is writing a full production plan so the night shift can bake a
thousand cakes without asking questions.

## Code example

Before using TensorFlow, here is what a gradient tape does, in plain runnable Python. Each `Value` remembers which
values produced it and the local slope of that operation; `backward()` walks the recording in reverse.

```python
class Value:
    """A scalar that remembers how it was computed - a tiny gradient tape."""
    def __init__(self, data, parents=(), local_grads=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents
        self.local_grads = local_grads

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), (1.0, 1.0))

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), (other.data, self.data))

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if id(v) not in seen:
                seen.add(id(v))
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for parent, local in zip(v.parents, v.local_grads):
                parent.grad += local * v.grad

w, b = Value(2.0), Value(0.5)
x, y = 3.0, 10.0
error = w * x + b + (-y)        # prediction minus target
loss = error * error
loss.backward()
print("loss:", loss.data)
print("dloss/dw:", w.grad, "dloss/db:", b.grad)
lr = 0.01
print("new w:", round(w.data - lr * w.grad, 3), "new b:", round(b.data - lr * b.grad, 3))
```

The same computation in TensorFlow (needs `pip install tensorflow`, so it does not run in the browser sandbox):

```python norun
import tensorflow as tf

w = tf.Variable(2.0)
b = tf.Variable(0.5)
x = tf.constant(3.0)
y = tf.constant(10.0)

with tf.GradientTape() as tape:          # start recording
    loss = (w * x + b - y) ** 2

dw, db = tape.gradient(loss, [w, b])     # play the recording backwards
print(loss.numpy(), dw.numpy(), db.numpy())   # 12.25 -21.0 -7.0

w.assign_sub(0.01 * dw)                  # in-place update of the Variable
b.assign_sub(0.01 * db)

t = tf.constant([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
print(t.shape, t.dtype)                  # (2, 3) <dtype: 'float32'>
print(tf.reduce_sum(t, axis=0).numpy())  # [5. 7. 9.]  - sum down each column

@tf.function                             # traced once into a graph, then reused
def predict(inputs):
    return w * inputs + b
```

## Step-by-step walkthrough

1. `Value.__add__` and `__mul__` compute the result **and** store the parents plus the local derivative: for
   `a + b` both slopes are 1, for `a * b` the slope towards `a` is `b` and towards `b` is `a`.
2. Building `error` and `loss` creates a small graph of `Value` objects. Nothing is differentiated yet - this is
   the "recording" phase, like the inside of a `GradientTape` block.
3. `backward()` sorts the graph so each node is processed after everything that depends on it, sets the loss
   gradient to 1, and pushes gradients back to parents with the chain rule (`local * v.grad`).
4. The prediction is `2 * 3 + 0.5 = 6.5`, the error is `-3.5`, and the loss is `12.25`. The gradient for `w` is
   `2 * -3.5 * 3 = -21` and for `b` it is `-7`, exactly what TensorFlow prints.
5. One gradient-descent step with learning rate 0.01 moves `w` to `2.21` and `b` to `0.57`, closer to a line that
   predicts 10.
6. In the TensorFlow version, `tf.Variable` objects are watched automatically, `tape.gradient` returns tensors,
   and `assign_sub` updates the weights in place. `reduce_sum(t, axis=0)` collapses axis 0 (the rows), leaving
   one sum per column - reading `axis` correctly is half of all tensor debugging.
7. `@tf.function` turns `predict` into a graph on its first call. Later calls with the same input shape and dtype
   reuse that graph; a new shape triggers a new trace.

## Another worked example

The gradient tape showed how gradients are found. Most early TensorFlow errors happen before that, in **dtypes,
shapes and axes**. This small model of a tensor in plain Python behaves like TensorFlow in those three places.

```python
class Tensor:
    def __init__(self, rows, dtype):
        cast = int if dtype == "int32" else float
        self.rows = [[cast(v) for v in row] for row in rows]
        self.dtype = dtype
        self.shape = (len(rows), len(rows[0]))

    def __add__(self, other):
        if self.dtype != other.dtype:                      # no silent promotion
            raise TypeError(f"cannot add {self.dtype} and {other.dtype}")
        pairs = zip(self.rows, other.rows)
        return Tensor([[a + b for a, b in zip(r, s)] for r, s in pairs], self.dtype)

    def cast(self, dtype):
        return Tensor(self.rows, dtype)                    # a new tensor, like tf.cast

def reduce_mean(t, axis):
    lines = zip(*t.rows) if axis == 0 else t.rows
    return [sum(line) / len(line) for line in lines]

pixels = Tensor([[0, 128, 255], [64, 64, 64]], "int32")
offset = Tensor([[0.5, 0.5, 0.5], [0.5, 0.5, 0.5]], "float32")

try:
    pixels + offset
except TypeError as e:
    print("error:", e)

total = pixels.cast("float32") + offset
print(total.shape, total.dtype, pixels.dtype)
print("axis 0:", reduce_mean(total, axis=0))
print("axis 1:", reduce_mean(total, axis=1))
```

What is new here:

* Adding `int32` to `float32` **fails** instead of converting silently. The first line printed is
  `error: cannot add int32 and float32`.
* The fix is an explicit cast, the job of `tf.cast`. It returns a **new** tensor, so `pixels` stays `int32`:
  `(2, 3) float32 int32`.
* `axis 0: [32.5, 96.5, 160.0]` collapses the 2 rows and keeps 3 values, one per column.
* `axis 1: [128.16666666666666, 64.5]` collapses the 3 columns and keeps 2 values, one per row.
* Image pixels often arrive as integers, so casting and scaling them is usually the first line of a vision pipeline.

## Common mistakes

* **Mixing dtypes.** `tf.constant(1) + tf.constant(1.5)` fails with an `InvalidArgumentError` because `int32` and
  `float32` are not promoted automatically. Write `1.0`, or use `tf.cast(x, tf.float32)`.
* **Getting `None` from `tape.gradient`.** The loss was computed outside the `with` block, the variable was not
  used in the loss, or you differentiated with respect to a plain tensor without `tape.watch(t)`. Converting to
  NumPy in the middle (`.numpy()`) also breaks the recording.
* **Calling `tape.gradient` twice.** A normal tape is released after one call. Use
  `tf.GradientTape(persistent=True)` if you really need several gradients from one recording.
* **Wrong axis.** `reduce_mean(x, axis=1)` and `axis=0` give different shapes. Print `.shape` after every new
  operation until reading shapes becomes automatic.
* **Python side effects inside `tf.function`.** A `print()` runs only while tracing; use `tf.print()` for values
  that should print on every call. Passing different Python numbers each call also causes slow retracing.
* **Expecting a GPU on native Windows.** Since TensorFlow 2.11 the GPU build for Windows requires WSL2; native
  Windows installs run on the CPU only.

## Try it yourself

Three short drills.

1. **Rank and shape.** Give the rank and shape of `[[[1, 2], [3, 4]], [[5, 6], [7, 8]], [[9, 0], [1, 2]]]`.
   *Expected:* rank `3`, shape `(3, 2, 2)`.
2. **Extend the tape.** With the `Value` class, compute `z = a * a + a` for `a = Value(3.0)` and call
   `z.backward()`. *Expected:* `a.grad` is `7.0`.
3. **A second step.** Continue the line example: compute the loss again with `w = 2.21` and `b = 0.57`, using
   `x = 3` and `y = 10`. *Expected:* about `7.84`, lower than `12.25`.

In drill 2, check the result against the derivative `2 * a + 1`.

## Mini assignment

Extend the `Value` class with a `__sub__` method and a `relu()` method (output `max(0, x)`; its local slope is 1
when the input was positive, otherwise 0). Rebuild the example as `e = (w * x + b - y).relu()`, `loss = e * e` for a case
where the error is negative and check that both gradients become 0 - this is the "dead ReLU" problem in miniature.
If you have TensorFlow installed locally, write the same calculation with `tf.GradientTape` and confirm that the
numbers match your hand-made tape.

## Summary

* A tensor is an n-dimensional grid of numbers described by rank, shape and dtype; `tf.Variable` holds values that
  training will change.
* TensorFlow 2.x runs eagerly by default; `@tf.function` traces Python into a faster graph.
* `tf.GradientTape` records operations and replays them backwards to compute gradients - automated
  backpropagation.
* Most early bugs are dtype mismatches, `None` gradients from code outside the tape, and misread axes.
* Next you will stop writing training loops by hand and let **Keras** build, train and save the model for you.
