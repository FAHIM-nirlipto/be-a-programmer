---
id: ai-deep-learning-training
title: "Deep Learning: Activations, Losses and Optimizers"
module: ai-deep-learning
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ai-neural-networks, ai-python-arrays]
objectives:
  - Explain why depth lets a network learn layered representations instead of hand-made features.
  - Choose an activation function and a loss (MSE or cross-entropy) that fit the task.
  - Compute softmax and cross-entropy in a numerically stable way.
  - Compare SGD, momentum and Adam, and explain batch size, steps and epochs.
challenges: [ai-deep-learning-ch-stable-cross-entropy, ai-deep-learning-ch-adam-step]
projects: []
quiz:
  - type: choice
    question: A model must pick exactly one of 5 categories for each image. Which output layer and loss fit best?
    options:
      - "5 outputs with ReLU, mean squared error"
      - "5 raw scores (logits), softmax, cross-entropy"
      - "1 output with sigmoid, mean squared error"
      - "5 outputs with no loss function"
    answer: 1
    explanation: "Single-label classification: logits -> softmax gives a probability distribution, and cross-entropy punishes low probability on the correct class."
  - type: output
    question: What does this print?
    code: |
      import math
      logits = [3.0, 3.0]
      m = max(logits)
      exps = [math.exp(z - m) for z in logits]
      probs = [e / sum(exps) for e in exps]
      print(probs, round(-math.log(probs[0]), 3))
    answer: "[0.5, 0.5] 0.693"
    explanation: "Equal logits give equal probabilities. The cross-entropy for the correct class is -ln(0.5) = ln 2, about 0.693 - the loss of a model that is guessing between two classes."
  - type: choice
    question: Why do we subtract max(logits) before calling exp in softmax?
    options:
      - "It makes the probabilities sum to 1"
      - "It changes which class wins"
      - "It gives exactly the same probabilities but keeps exp from overflowing for large logits"
      - "It is needed only for negative logits"
    answer: 2
    explanation: "softmax(z - c) = softmax(z) for any constant c. Using c = max(z) means the largest exponent is exp(0) = 1, so nothing overflows."
  - type: choice
    question: "You have 10,000 training examples and a batch size of 100. How many optimizer steps happen in 3 epochs?"
    options:
      - "3"
      - "100"
      - "300"
      - "30,000"
    answer: 2
    explanation: "One epoch = 10,000 / 100 = 100 batches = 100 steps. Three epochs = 300 steps."
  - type: choice
    question: In Adam, what is the purpose of dividing by sqrt(v_hat)?
    options:
      - "It gives every parameter its own step size, shrinking steps for parameters whose gradients are large or noisy"
      - "It makes the learning rate grow every step"
      - "It removes the need for gradients"
      - "It adds L2 regularization"
    answer: 0
    explanation: v tracks the average squared gradient per parameter. Dividing by its square root normalises the update, so each parameter moves roughly lr per step regardless of its gradient scale.
  - type: output
    question: What does this print?
    code: |
      w = 10.0
      for _ in range(3):
          w -= 0.5 * (2 * w)
      print(w)
    answer: "0.0"
    explanation: "With lr = 0.5 the first update is 10 - 0.5 * 20 = 0, the minimum of w^2. The gradient is then 0, so w stays at 0.0."
  - type: choice
    question: A new 4-class model prints a first loss of about 9. A model that guesses uniformly would score about 1.39. What does this suggest?
    options:
      - "Training has already succeeded"
      - "The model starts out confidently wrong, so check the initialisation, the labels and the input scale"
      - "The batch size is too small to compute a loss"
      - "Cross-entropy cannot be larger than 1, so the number is rounded"
    answer: 1
    explanation: "Cross-entropy is -log(probability of the correct class). A value far above ln(4) means the model puts very little probability on the right answers, which usually points to a bug or badly scaled values."
exercise:
  prompt: >
    Complete `momentum_step` so it applies SGD with momentum: first `v = beta * v + g`, then `w = w - lr * v`.
    It returns the new `(w, v)`. The program runs three steps on the gradients 1.0, 1.0, 1.0 with lr 0.1 and
    beta 0.9 and prints the weight after each step.
  language: python
  starter: |
    def momentum_step(w, v, g, lr=0.1, beta=0.9):
        # TODO: update the velocity, then the weight
        return w - lr * g, v

    w, v = 0.0, 0.0
    for g in [1.0, 1.0, 1.0]:
        w, v = momentum_step(w, v, g)
        print(round(w, 3))
  expectedOutput: |
    -0.1
    -0.29
    -0.561
  hint: "Velocity grows 1.0 -> 1.9 -> 2.71 when the gradient keeps pointing the same way; subtract lr * v each time."
  solution: |
    def momentum_step(w, v, g, lr=0.1, beta=0.9):
        v = beta * v + g
        w = w - lr * v
        return w, v

    w, v = 0.0, 0.0
    for g in [1.0, 1.0, 1.0]:
        w, v = momentum_step(w, v, g)
        print(round(w, 3))
---

## Why it matters

In the neural-network fundamentals lesson you trained a single neuron and saw backpropagation as "the chain rule
applied backwards". Real models stack dozens or hundreds of layers, and making them train is mostly engineering:
choosing the right activation, the right loss, the right optimizer and a learning rate that neither crawls nor
explodes. When a training run prints `loss: nan` at 3 a.m., these are the knobs you check. When you read a model
card that says "trained with AdamW, lr 3e-4, batch 256, cross-entropy loss", this lesson is what makes that
sentence meaningful.

## The simple explanation

**Depth and representation learning.** Older machine learning needed humans to design features ("count the
exclamation marks", "detect edges"). A deep network learns the features itself, one layer building on the last.
In an image model the first layer reacts to edges, the next to corners and textures, later ones to eyes and wheels,
and the last to "cat" or "car". Each layer re-describes the input in a form that makes the next layer's job easier.

**Activations** add the bends. Without a non-linear activation, ten stacked layers collapse into one big linear
function. **ReLU** (`max(0, z)`) is the default for hidden layers: cheap, and its slope is exactly 1 for positive
inputs. **Sigmoid** squashes to 0..1 and suits a single yes/no output. **Tanh** squashes to -1..1. **GELU**, a smooth
cousin of ReLU, is the standard in transformers.

**Losses** turn "how wrong" into one number:

* **Mean squared error (MSE)** for predicting numbers (prices, temperatures): the average of `(pred - target)^2`.
* **Cross-entropy** for classification. The network outputs raw scores called **logits**; **softmax** turns them into
  probabilities that sum to 1; the loss is `-log(probability of the correct class)`. Confident and right costs almost
  0; confident and wrong costs a lot.

**Optimizers** decide how to use the gradients that backprop computes:

* **SGD**: `w -= lr * g`. Simple; the step is proportional to the gradient.
* **Momentum**: keeps a running velocity `v = beta * v + g`, so consistent directions speed up and zig-zags cancel,
  like a ball rolling downhill.
* **Adam**: keeps a running mean of gradients (`m`) and of squared gradients (`v`) for every parameter, corrects
  their start-up bias, and steps by `lr * m_hat / (sqrt(v_hat) + eps)`. Each parameter effectively gets its own
  learning rate. Adam (and **AdamW**, which applies weight decay correctly) is the usual default for transformers.

**Batches, steps and epochs.** Gradients are computed on a **mini-batch** of examples (say 32), not one example and
not the whole dataset. One update is a **step**; one full pass over the data is an **epoch**. Bigger batches give
smoother gradients and better GPU use but need more memory and often a larger learning rate.

## Real-world analogy

Learning to cook biryani from a mentor. Each tasting is a mini-batch: a few spoonfuls, not the whole pot. The
mentor's comment ("too salty") is the loss. SGD is adjusting the salt by an amount proportional to how salty it was.
Momentum is a cook who remembers the last few tastings and keeps adjusting in the same direction instead of
over-reacting to one spoonful. Adam is a cook who keeps separate notes per spice - salt always varies wildly, so make
small salt changes; cardamom is consistent, so trust it - and adjusts each spice at its own pace.

## Code example

```python
import math

def relu(z):
    return max(0.0, z)

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def softmax(logits):
    m = max(logits)                       # subtract the max: same result, no overflow
    exps = [math.exp(z - m) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy(logits, target):
    m = max(logits)
    log_sum = m + math.log(sum(math.exp(z - m) for z in logits))
    return log_sum - logits[target]       # = -log(softmax(logits)[target])

def mse(pred, target):
    return sum((p - t) ** 2 for p, t in zip(pred, target)) / len(pred)

print("relu:", [relu(z) for z in (-2.0, 0.0, 3.0)])
print("sigmoid slope at 0 and 6:", round(sigmoid(0) * (1 - sigmoid(0)), 4),
      round(sigmoid(6) * (1 - sigmoid(6)), 4))
logits = [2.0, 1.0, 0.1]
print("softmax:", [round(p, 3) for p in softmax(logits)])
print("CE (right class):", round(cross_entropy(logits, 0), 3))
print("CE (wrong class):", round(cross_entropy(logits, 2), 3))
print("softmax of huge logits:", [round(p, 3) for p in softmax([1000.0, 1001.0, 1002.0])])
print("MSE:", mse([2.5, 0.0], [3.0, -0.5]))

# Three optimizers minimising loss(w) = (w - 3)^2, whose gradient is 2 * (w - 3)
def grad(w):
    return 2 * (w - 3)

def sgd(steps, lr=0.1):
    w = 0.0
    for _ in range(steps):
        w -= lr * grad(w)
    return w

def momentum(steps, lr=0.1, beta=0.9):
    w, v = 0.0, 0.0
    for _ in range(steps):
        v = beta * v + grad(w)
        w -= lr * v
    return w

def adam(steps, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):
    w, m, v = 0.0, 0.0, 0.0
    for t in range(1, steps + 1):
        g = grad(w)
        m = b1 * m + (1 - b1) * g
        v = b2 * v + (1 - b2) * g * g
        m_hat = m / (1 - b1 ** t)          # bias correction: m and v start at 0
        v_hat = v / (1 - b2 ** t)
        w -= lr * m_hat / (math.sqrt(v_hat) + eps)
    return w

for steps in (5, 20, 100):
    print(f"{steps:>3} steps  sgd={sgd(steps):.3f}  momentum={momentum(steps):.3f}  adam={adam(steps):.3f}")
```

## Step-by-step walkthrough

1. `relu` passes positives through and zeroes negatives. The sigmoid line prints its slope: 0.25 at `z = 0` but only
   0.0025 at `z = 6`. A saturated sigmoid barely passes any gradient back - remember this for the next lesson.
2. `softmax([2.0, 1.0, 0.1])` gives about `[0.659, 0.242, 0.099]`. The largest logit wins, but the others keep some
   probability.
3. Cross-entropy is about 0.417 when the true class is 0 (the model's favourite) and 2.317 when it is class 2
   (the model gave it only 10 %). The loss directly measures surprise.
4. `cross_entropy` never computes the probabilities. It uses the **log-sum-exp trick**:
   `log(sum(exp(z))) = m + log(sum(exp(z - m)))`. Subtracting the max keeps every `exp` at or below 1, so logits of
   1000 work fine; a naive `math.exp(1000)` raises `OverflowError` in Python and gives `inf` in NumPy/PyTorch.
   This is also why PyTorch's `nn.CrossEntropyLoss` takes raw logits, not probabilities.
5. The optimizer race uses a toy loss with its minimum at `w = 3`. SGD with lr 0.1 converges smoothly. Momentum
   **overshoots** to 4.7 and swings back - on this simple bowl the built-up velocity is a disadvantage. Adam moves
   about `lr` per step at first, whatever the gradient size, so it needs about 30 steps just to travel 3 units.
6. The lesson of the race: no optimizer is best everywhere. Momentum and Adam shine on the long, narrow, noisy
   valleys of real deep networks, where plain SGD zig-zags. The learning rate matters at least as much as the
   choice of optimizer.

## Another worked example

The first example minimised a toy function of one number. Now a real **mini-batch training loop**: fit a line
`y = w*x + b` to eight points with the MSE loss, and count steps and epochs.

```python
import random

data = [(x, 2 * x + 1) for x in [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]]

def batches(rows, size):
    for i in range(0, len(rows), size):
        yield rows[i:i + size]

def mse(w, b, rows):
    return sum((w * x + b - y) ** 2 for x, y in rows) / len(rows)

rng = random.Random(1)
w, b, lr, step = 0.0, 0.0, 0.1, 0

for epoch in range(1, 61):
    rows = data[:]
    rng.shuffle(rows)                          # a new order every epoch
    for batch in batches(rows, 4):
        dw = sum(2 * (w * x + b - y) * x for x, y in batch) / len(batch)
        db = sum(2 * (w * x + b - y) for x, y in batch) / len(batch)
        w -= lr * dw
        b -= lr * db
        step += 1
    if epoch in (1, 10, 60):
        print(f"epoch {epoch:>2}  steps {step:>3}  loss {mse(w, b, data):.4f}")

print(f"w={w:.2f} b={b:.2f}")
```

What is new here:

* Each update uses a **mini-batch** of 4, so one epoch over 8 points is 2 steps. The printed step counts are 2, 20 and
  120.
* The gradient is the **average** over the batch, so the learning rate keeps the same meaning if the batch size changes.
* The data is **shuffled** every epoch, so the batches are not always the same pairs. The seeded generator keeps the run
  repeatable.
* The loss falls towards zero and the last line is `w=2.00 b=1.00`, the line that produced the data.
* Real data is noisy, so the loss there levels off above zero instead.

## Common mistakes

* **Applying softmax twice.** `nn.CrossEntropyLoss` (and `tf.keras` with `from_logits=True`) applies log-softmax
  itself. Feeding it probabilities squashes the gradients and training stalls.
* **MSE for classification.** It works badly with softmax/sigmoid outputs because the gradient vanishes when the
  model is confidently wrong. Use cross-entropy for classes, MSE (or MAE) for numbers.
* **No activation between layers.** Two linear layers in a row equal one linear layer; the extra depth is wasted.
* **Learning rate copied blindly.** Adam's common default is `1e-3`; SGD often needs `1e-2` to `1e-1`. A rate that is
  10 times too large is the most common cause of a loss that explodes to `nan`.
* **Confusing epochs and steps.** Schedules and logs often count steps. With batch size 32 and 3,200 examples,
  "1,000 steps" is 10 epochs.
* **Forgetting Adam's bias correction** when implementing it by hand: without it the first steps are far too small,
  because `m` and `v` start at zero.

## Try it yourself

Three short drills. Predict first, then run.

1. **Count the steps.** There are 5,000 examples and the batch size is 64, keeping the last partial batch. How many
   steps are in one epoch? *Expected:* `79`.
2. **One SGD step.** For `loss = (w - 3)^2`, start at `w = 0` with `lr = 0.25`. What is `w` after one step, and after
   two? *Expected:* `1.5`, then `2.25`.
3. **Cross-entropy of a guess.** A model gives all 10 classes the same logit. What does `cross_entropy` from the code
   example return? *Expected:* about `2.303`, which is `ln 10`.

Drill 3 is a useful check in real projects: a new 10-class model should start with a loss near that value.

## Mini assignment

In the code example: (1) change SGD's learning rate to `1.1` and explain the output; (2) find the largest learning
rate for which SGD still converges on this loss (hint: try values around 1.0); (3) add a fourth optimizer,
**RMSProp** (Adam without the `m` average and without bias correction), and compare it at 20 steps. Write one
sentence per result.

## Summary

* Depth lets networks learn their own features, layer by layer; non-linear activations make the depth count.
* ReLU (or GELU) for hidden layers; sigmoid for one yes/no output; softmax for one-of-many.
* MSE for numbers, cross-entropy for classes; compute cross-entropy from logits with the log-sum-exp trick.
* SGD steps along the gradient, momentum adds velocity, Adam adapts a step size per parameter.
* A step uses one mini-batch; an epoch is a full pass over the data; tune the learning rate first.
