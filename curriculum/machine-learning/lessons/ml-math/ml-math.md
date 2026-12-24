---
id: ml-math
title: The Maths You Actually Need for ML
module: ml-math
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ml-python-ds]
objectives:
  - Read the notation used in ML texts - sums, functions, subscripts.
  - Explain a derivative as "slope" and estimate it numerically.
  - Describe a loss function and why we want to minimise it.
  - Perform gradient-descent steps by hand in Python.
challenges: [ml-math-ch-mse-gradient, ml-math-ch-predict-notation]
quiz:
  - type: choice
    question: What does the derivative of a function at a point tell you?
    options:
      - "The area under the curve"
      - "How fast and in which direction the output changes when you nudge the input"
      - "The largest value the function can reach"
      - "The average of all outputs"
    answer: 1
    explanation: A derivative is a slope. Positive means the output grows as the input grows; negative means it shrinks.
  - type: output
    question: What does this print?
    code: |
      def f(x):
          return x * x
      h = 0.001
      print(round((f(2 + h) - f(2)) / h, 2))
    answer: "4.0"
    explanation: The slope of x squared at x = 2 is 2 * 2 = 4. The tiny h gives 4.001, which rounds to 4.0.
  - type: choice
    question: In gradient descent, the gradient at the current weight is -5. What should happen to the weight?
    options:
      - "It should decrease"
      - "It should increase, because we step in the opposite direction of the gradient"
      - "It should stay the same"
      - "It should become -5"
    answer: 1
    explanation: The update is w = w - learning_rate * gradient. Subtracting a negative number increases w.
  - type: output
    question: What does this print?
    code: |
      errors = [2, -1, 3]
      print(sum(e * e for e in errors) / len(errors))
    answer: "4.666666666666667"
    explanation: Squared errors are 4, 1 and 9. Their mean (the MSE) is 14 / 3.
  - type: output
    question: This runs two gradient-descent steps on the loss (w - 5) ** 2. What does it print?
    code: |
      w = 0.0
      for _ in range(2):
          w -= 0.25 * 2 * (w - 5)
      print(w)
    answer: "3.75"
    explanation: The first gradient is -10, so w becomes 2.5. The next gradient is -5, so w becomes 3.75. Each step halves the distance to 5.
  - type: choice
    question: "During training the loss goes 4.0, 9.5, 31.0, 220.0. What is the most likely cause?"
    options:
      - "The learning rate is too small"
      - "The learning rate is too large, or the update adds the gradient instead of subtracting it"
      - "The model has already converged"
      - "The loss function is correct and more steps will fix it"
    answer: 1
    explanation: A loss that grows step after step means each update moves away from the minimum. Overshooting with a big step and using the wrong sign both do that.
exercise:
  prompt: >
    We want the weight `w` that minimises the loss `(w - 3) ** 2`. Its gradient is `2 * (w - 3)`. Starting at
    `w = 0` with a learning rate of `0.1`, run **5 gradient-descent steps** and print `step N w=VALUE` after each
    step with the value rounded to 4 decimals. The starter has a sign bug that makes `w` run away from 3.
  language: python
  starter: |
    w = 0.0
    lr = 0.1
    for step in range(1, 6):
        grad = 2 * (w - 3)
        w = w + lr * grad
        print(f"step {step} w={round(w, 4)}")
  expectedOutput: |
    step 1 w=0.6
    step 2 w=1.08
    step 3 w=1.464
    step 4 w=1.7712
    step 5 w=2.017
  hint: Gradient descent walks downhill - it moves against the gradient, so the update must subtract.
  solution: |
    w = 0.0
    lr = 0.1
    for step in range(1, 6):
        grad = 2 * (w - 3)
        w = w - lr * grad
        print(f"step {step} w={round(w, 4)}")
---

## Why it matters

People are often scared away from machine learning by pages of Greek letters. The good news: to *use* and
*understand* the common models you need a small, friendly slice of maths - functions, sums, averages, slopes and
the idea of "walking downhill". Training almost every model, from linear regression to a large neural network,
is the same story: define how wrong the model is, then change its numbers a little at a time to make it less
wrong. This lesson gives you that story in code you can run.

## The simple explanation

**A function** turns inputs into an output. A model is a function: `predict(area) = w * area + b`. The numbers
`w` and `b` are the **parameters** (or **weights**) the computer has to learn.

**Summation notation.** The symbol `Σ` (capital sigma) just means "add up". `Σ xᵢ for i = 1..n` is
`x[0] + x[1] + ... + x[n-1]` - in Python, `sum(x)`. A subscript like `xᵢ` means "the i-th item".

**A loss function** measures how wrong the model is with one number. The most common one for predicting numbers
is the **mean squared error**: take each error (prediction minus truth), square it so negatives do not cancel
positives and big misses hurt more, then average. Lower loss = better model.

**A derivative** is the slope of a function at a point - how much the output changes when you nudge the input a
tiny bit. You can estimate it without any calculus: `(f(x + h) - f(x)) / h` for a small `h`. With several
parameters, the list of slopes (one per parameter) is the **gradient**.

**Gradient descent** uses the slope to improve the parameters: if increasing `w` makes the loss go up (positive
slope), decrease `w`, and vice versa. The update rule is `w = w - learning_rate * gradient`. The **learning rate**
controls the step size: too small and training crawls, too big and it overshoots and may explode.

## Real-world analogy

You are standing on a foggy hillside and want to reach the lowest point of the valley. You cannot see the bottom,
but you can feel which way the ground slopes under your feet. So you take a step downhill, feel again, take
another step. Big steps get you there quickly but may jump over the valley; tiny steps are safe but slow. That is
gradient descent: the ground is the loss, your position is the weight, the slope under your feet is the gradient
and your stride length is the learning rate.

## Visual explanation

```text
 loss
  |  *                                   loss(w) = (w - 3)^2
  |   *                              *
  |     *                          *     slope < 0 here  -> move right
  |       *                      *       slope > 0 there -> move left
  |         *    w0 -> w1 -> w2 *
  |            *            *
  |                * ** *
  +--------------------+------------------ w
                       3  (minimum: slope = 0)
```

## Code example

```python
def loss(w):
    return (w - 3) ** 2

def numeric_slope(f, x, h=1e-6):
    return (f(x + h) - f(x)) / h

for w in [0, 2, 3, 5]:
    print(f"w={w}  loss={loss(w)}  slope~{numeric_slope(loss, w):.3f}  exact={2 * (w - 3)}")

# Gradient descent on a tiny regression: price = w * size (no intercept)
sizes = [1.0, 2.0, 3.0]
prices = [2.1, 3.9, 6.2]          # roughly price = 2 * size

def mse(w):
    return sum((w * s - p) ** 2 for s, p in zip(sizes, prices)) / len(sizes)

w, lr = 0.0, 0.05
for step in range(30):
    grad = sum(2 * (w * s - p) * s for s, p in zip(sizes, prices)) / len(sizes)
    w -= lr * grad
    if step % 10 == 9:
        print(f"step {step + 1}: w={w:.4f} mse={mse(w):.4f}")
```

## Step-by-step walkthrough

1. `loss(w)` is a parabola with its lowest point at `w = 3`.
2. `numeric_slope` estimates the derivative with a tiny nudge `h`. The printout shows it matches the exact formula
   `2 * (w - 3)`: negative left of 3, zero at 3, positive right of 3.
3. In the regression part the model is `w * size`. For each house the error is `w * s - p`.
4. The gradient of the MSE with respect to `w` is the average of `2 * error * s` (the chain rule: the derivative
   of `error²` is `2 * error` times the derivative of the error, which is `s`). You do not need to derive this
   yourself today - the numeric slope would give the same value.
5. Every step moves `w` a little against the gradient. After 30 steps `w` settles near 2.0 and the MSE stops
   shrinking - the model has learned "price is about twice the size".
6. scikit-learn and deep-learning libraries do exactly this (with smarter variants) for thousands of parameters.

## Another worked example

The first example ran a fixed 30 steps with one learning rate. In practice you do not know how many steps you need,
and you have to try several rates. Here we minimise `(w - 4) ** 2` with four rates, **stop early** when the slope
is almost zero, and **detect divergence** instead of letting the numbers explode.

```python
def descend(lr, start=0.0, max_steps=1000):
    w = start
    for step in range(1, max_steps + 1):
        grad = 2 * (w - 4)
        if abs(grad) < 0.001:                 # the ground is flat: stop
            return "converged", step - 1, round(w, 3)
        w -= lr * grad
        if abs(w) > 1_000_000:                # running away: stop
            return "diverged", step, None
    return "still moving", max_steps, round(w, 3)

for lr in [0.001, 0.1, 0.9, 1.1]:
    status, steps, w = descend(lr)
    print(f"lr={lr:<5} {status:<12} steps={steps} w={w}")
```

What is new here:

* A **stopping condition** on the gradient: a slope near zero means we are at the bottom, so more steps are wasted
  work. `lr = 0.1` converges in 41 steps.
* `lr = 0.9` also converges in 41 steps, but in a different way: every step jumps to the other side of the valley,
  and the jumps shrink.
* `lr = 1.1` jumps further away each time. The guard reports `diverged` after 69 steps instead of printing huge
  numbers.
* `lr = 0.001` is so small that after all 1000 steps it is `still moving`, at `w = 3.46`. The output is four lines,
  one for each rate, in that order: `still moving`, `converged`, `converged`, `diverged`.

## Common mistakes

* **Adding the gradient instead of subtracting it.** That is gradient *ascent* - the loss grows every step.
* **A learning rate that is too large.** Try `lr = 1.1` on `(w - 3) ** 2`: each step overshoots further and `w`
  explodes. If your loss turns into `inf` or `nan`, lower the learning rate first.
* **Forgetting to average.** Summing the gradient over 10,000 rows gives a huge number and a huge step. Divide by
  the number of rows, or scale the learning rate.
* **Using a huge `h` for numeric slopes** (like `h = 1`). The estimate becomes rough; use something like `1e-5`.
* **Confusing parameters and features.** Features (`size`) come from the data and never change during training;
  parameters (`w`) are what training changes.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Sigma in code.** For `x = [2, 4, 6, 8]` compute `Σ xᵢ` and `Σ xᵢ²` and print both on one line.
   *Expected:* `20 120`.
2. **Estimate a slope.** Using `(f(x + h) - f(x)) / h` with `h = 1e-6`, print the slope of `f(x) = x ** 3` at
   `x = 2`, rounded to 2 decimals. *Expected:* `12.0`.
3. **Count the steps.** Starting at `w = 0` with learning rate `0.25`, run gradient descent on `(w - 10) ** 2`
   until `w` is within 0.01 of 10, and print the number of steps. *Expected:* `10`.

If your descent moves away from the target, print `w` and the gradient at every step - the sign mistake is visible
on the first line.

## Mini assignment

Change the code example so the model has an intercept: `prediction = w * size + b`. The gradient for `b` is the
average of `2 * error`. Update both parameters each step and print `w`, `b` and the MSE every 100 steps for 1,000
steps. Then try learning rates 0.001, 0.05 and 0.3 and describe in one sentence each what happens.

## Summary

* A model is a function with parameters; training means choosing parameters that make the loss small.
* `Σ` means sum; the mean squared error is the average of squared errors.
* A derivative is a slope; the gradient is the list of slopes for all parameters.
* Gradient descent repeats `w = w - learning_rate * gradient` until the loss stops improving.
* The learning rate is a trade-off between speed and stability.
