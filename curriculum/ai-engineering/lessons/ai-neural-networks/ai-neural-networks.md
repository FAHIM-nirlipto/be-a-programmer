---
id: ai-neural-networks
title: "Neural Networks: Perceptrons and Backpropagation"
module: ai-neural-networks
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: []
objectives:
  - Describe a neuron as a weighted sum plus a bias passed through an activation function.
  - Train a perceptron by hand with the perceptron learning rule.
  - Explain gradient descent and backpropagation in plain words, without heavy maths.
  - Recognise why one neuron cannot learn XOR and why hidden layers fix that.
challenges: [ai-neural-networks-ch-perceptron-predict, ai-neural-networks-ch-predict-gradient-step]
projects: []
quiz:
  - type: choice
    question: What does a single artificial neuron compute before the activation function?
    options:
      - "The product of all inputs"
      - "A weighted sum of the inputs plus a bias"
      - "The average of the weights"
      - "The largest input"
    answer: 1
    explanation: "z = w1*x1 + w2*x2 + ... + b. The activation function is then applied to z."
  - type: output
    question: What does this print?
    code: |
      def step(z):
          return 1 if z >= 0 else 0
      w1, w2, b = 0.5, 0.5, -0.7
      print(step(w1 * 1 + w2 * 0 + b), step(w1 * 1 + w2 * 1 + b))
    answer: "0 1"
    explanation: "For (1,0) z = 0.5 - 0.7 = -0.2, so 0. For (1,1) z = 1.0 - 0.7 = 0.3, so 1. These weights implement AND."
  - type: choice
    question: In gradient descent, why do we move a weight in the direction of the NEGATIVE gradient?
    options:
      - "Because negative numbers train faster"
      - "Because the gradient points uphill on the loss, so the opposite direction lowers the loss"
      - "To keep weights small"
      - "It is a convention with no effect"
    answer: 1
    explanation: The gradient tells you which way the loss increases fastest. Stepping the other way reduces the error.
  - type: choice
    question: Why can a single perceptron NOT learn XOR?
    options:
      - "XOR needs more training epochs"
      - "XOR is not linearly separable - no single straight line splits its 1s from its 0s"
      - "The learning rate is always too high"
      - "XOR has three inputs"
    answer: 1
    explanation: A perceptron draws one straight line (a hyperplane). XOR needs at least two, which a hidden layer provides.
  - type: choice
    question: What does backpropagation compute?
    options:
      - "The final prediction of the network"
      - "How much each weight contributed to the error, layer by layer from the output back to the input"
      - "A random new set of weights"
      - "The number of layers needed"
    answer: 1
    explanation: Backprop applies the chain rule to get the gradient of the loss for every weight; an optimiser then updates them.
  - type: output
    question: What does this print?
    code: |
      def relu(z):
          return max(0, z)

      h = [relu(2 - 1), relu(-3), relu(0.5 + 0.5)]
      print(h)
    answer: "[1, 0, 1.0]"
    explanation: "ReLU keeps positive values and turns negative ones into 0. 2 - 1 is the int 1, max(0, -3) is 0, and 0.5 + 0.5 is the float 1.0."
  - type: choice
    question: You stack five layers but use no activation function between them. What can the network learn?
    options:
      - "Any curved boundary, because it has five layers"
      - "Only what a single linear layer can learn, because a chain of linear steps is still linear"
      - "XOR, but nothing harder"
      - "Nothing at all, not even AND"
    answer: 1
    explanation: "Composing weighted sums gives another weighted sum. The non-linear activation between layers is what lets depth add expressive power."
exercise:
  prompt: >
    Complete `neuron(x1, x2)` so it returns the sigmoid of the weighted sum `0.8*x1 - 0.4*x2 + 0.1`.
    The program prints the output for the inputs (1, 0) and (1, 1), rounded to 3 decimals.
  language: python
  starter: |
    import math

    def sigmoid(z):
        return 1 / (1 + math.exp(-z))

    def neuron(x1, x2):
        # TODO: weighted sum with w1=0.8, w2=-0.4, bias=0.1, then sigmoid
        return 0

    print(round(neuron(1, 0), 3))
    print(round(neuron(1, 1), 3))
  expectedOutput: |
    0.711
    0.622
  hint: "Compute z = 0.8 * x1 + (-0.4) * x2 + 0.1 and return sigmoid(z)."
  solution: |
    import math

    def sigmoid(z):
        return 1 / (1 + math.exp(-z))

    def neuron(x1, x2):
        z = 0.8 * x1 - 0.4 * x2 + 0.1
        return sigmoid(z)

    print(round(neuron(1, 0), 3))
    print(round(neuron(1, 1), 3))
---

## Why it matters

Every large language model, image classifier and speech recogniser you will use as an AI engineer is built from
one tiny idea repeated billions of times: the **artificial neuron**. You do not need to derive the maths to build
AI products, but you do need a working mental model. Without it, words like *weights*, *training*, *loss*,
*fine-tuning* and *gradient* stay magic, and you cannot reason about why a model fails, why it needs so much data,
or why "just retrain it" is expensive. In this lesson you build a neuron and train it in plain Python, so the
words in later lessons attach to something you have actually seen working.

## The simple explanation

A **neuron** takes some numbers in, multiplies each by a **weight**, adds them up, adds a **bias**, and passes the
result through an **activation function** that decides the output.

```text
 x1 --(w1)--\
             +--> z = w1*x1 + w2*x2 + b --> activation(z) --> output
 x2 --(w2)--/          ^
                       b (bias)
```

* The **weights** say how important each input is. A big positive weight means "this input pushes the answer up".
* The **bias** shifts the threshold - how easily the neuron fires.
* The **activation** squashes `z` into a useful range. A *step* function gives 0 or 1; the *sigmoid* gives a smooth
  value between 0 and 1; *ReLU* (`max(0, z)`) is the default in modern hidden layers.

**Training** means finding weights that make the outputs match known answers. The oldest rule is the
**perceptron learning rule**: if the prediction is wrong, nudge each weight in the direction that would have made
it right: `w = w + learning_rate * (target - prediction) * x`.

Modern networks use **gradient descent**. You define a **loss** - one number saying how wrong the network is - and
ask: "if I wiggle this weight a little, does the loss go up or down?" That slope is the **gradient**. You step
each weight a small amount *against* its gradient, and repeat thousands of times.

**Backpropagation** is just the efficient bookkeeping for those gradients in a network with many layers. It
starts at the output error and walks backwards, layer by layer, using the chain rule to say how much blame each
weight deserves.

## Real-world analogy

Imagine a new tea stall owner learning how sweet to make tea. Three inputs matter: the customer's age, the time of
day and whether it is raining. Each morning she guesses, customers complain "too sweet" or "not sweet enough",
and she adjusts how much each input influences her spoonfuls of sugar. Complaints are the *loss*; how much she
changes her habit is the *learning rate*; deciding which habit caused the complaint is *backpropagation*. After a
few weeks her internal "weights" are tuned and she rarely gets complaints - she has been *trained*.

## Code example

This trains a perceptron to behave like the logical AND gate, then trains a sigmoid neuron with gradient descent.

```python
def step(z):
    return 1 if z >= 0 else 0

data = [((0, 0), 0), ((0, 1), 0), ((1, 0), 0), ((1, 1), 1)]
w = [0.0, 0.0]
b = 0.0
lr = 0.1

for epoch in range(20):
    mistakes = 0
    for (x1, x2), target in data:
        pred = step(w[0] * x1 + w[1] * x2 + b)
        error = target - pred
        if error != 0:
            mistakes += 1
            w[0] += lr * error * x1
            w[1] += lr * error * x2
            b += lr * error
    print(f"epoch {epoch}: mistakes={mistakes}")
    if mistakes == 0:
        break

print("weights:", [round(v, 2) for v in w], "bias:", round(b, 2))

# --- gradient descent on one sigmoid neuron ---
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

weight, bias, x, y = 0.0, 0.0, 1.0, 1.0   # we want output 1 for input 1
for i in range(3):
    out = sigmoid(weight * x + bias)
    loss = (out - y) ** 2
    grad = 2 * (out - y) * out * (1 - out)  # chain rule: dloss/dout * dout/dz
    weight -= 1.0 * grad * x
    bias -= 1.0 * grad
    print(f"step {i}: output={out:.3f} loss={loss:.3f}")
```

## Step-by-step walkthrough

1. `step(z)` is the activation: it fires (returns 1) when the weighted sum is at least 0.
2. `data` is the training set: the four input pairs of AND and the correct answer for each.
3. All weights and the bias start at zero, so at first the neuron fires for everything (`step(0)` is 1).
4. For each example we compute the prediction and the `error` (`target - pred`, which is -1, 0 or +1).
5. When wrong, each weight moves by `lr * error * input`. Inputs that were 0 did not contribute, so their weight
   does not change - that is the intuition behind "blame".
6. An **epoch** is one pass over all the data. We stop as soon as an epoch has no mistakes. The perceptron
   convergence theorem guarantees this happens for any *linearly separable* problem such as AND.
7. In the second part, the loss is the squared difference between output and target.
8. `grad` is the derivative of the loss with respect to `z`, obtained by multiplying two simple derivatives
   (the chain rule). That multiplication, repeated through many layers, *is* backpropagation.
9. Each step subtracts the gradient. Run it and watch the output climb towards 1 and the loss shrink.

## Another worked example

The first example showed that one neuron can learn AND. Now the problem one neuron cannot solve: **XOR**. A tiny
network with two hidden neurons solves it. The weights here are chosen by hand, so you can see *what* each neuron does
without any training.

```python
def relu(z):
    return max(0.0, z)

def neuron(inputs, weights, bias, activation):
    return activation(sum(w * x for w, x in zip(weights, inputs)) + bias)

def step(z):
    return 1 if z > 0 else 0

def xor_net(x1, x2):
    # hidden layer: two neurons look at the same inputs
    h1 = neuron([x1, x2], [1.0, 1.0], 0.0, relu)     # how many inputs are on
    h2 = neuron([x1, x2], [1.0, 1.0], -1.0, relu)    # fires only when both are on
    # output neuron combines the two hidden values
    out = neuron([h1, h2], [1.0, -2.0], -0.5, step)
    return h1, h2, out

for x1 in (0, 1):
    for x2 in (0, 1):
        h1, h2, out = xor_net(x1, x2)
        print((x1, x2), "hidden:", (h1, h2), "output:", out)
```

What is new here:

* A **layer** is several neurons reading the same inputs; the next layer reads their outputs. This left-to-right
  calculation is the **forward pass**.
* `h1` counts the active inputs and `h2` detects "both". The output says "at least one, but not both".
* The printed lines are `(0, 0) hidden: (0.0, 0.0) output: 0`, `(0, 1) hidden: (1.0, 0.0) output: 1`,
  `(1, 0) hidden: (1.0, 0.0) output: 1` and `(1, 1) hidden: (2.0, 1.0) output: 0`.
* In a real network nobody picks these numbers: backpropagation and gradient descent find weights that play the same
  roles. A `step` output cannot be trained that way (its slope is zero almost everywhere), so training uses a sigmoid.

## Common mistakes

* **Thinking one neuron can learn anything.** A single neuron draws one straight line through the input space.
  XOR (output 1 when exactly one input is 1) cannot be separated by one line. Add a **hidden layer** of neurons and
  the network can combine several lines. This is why networks are *deep*.
* **Learning rate too high or too low.** Too high and the weights overshoot and bounce; too low and training takes
  forever. It is the first knob to check when loss refuses to fall.
* **Forgetting the bias.** Without a bias the decision line must pass through the origin, which makes simple
  problems such as AND impossible.
* **Confusing training with inference.** Training changes weights and is expensive. Inference (using the model)
  only runs the forward pass with fixed weights. When you call an LLM API you are doing inference.
* **Assuming "more layers" always helps.** Deeper networks need more data, careful initialisation and tricks such as
  normalisation; otherwise gradients vanish or explode as they flow backwards.

## Try it yourself

Three short drills. Do the arithmetic by hand before you run anything.

1. **One forward pass.** A neuron has weights `[2.0, -1.0]`, bias `0.5` and ReLU. The inputs are `[1.0, 3.0]`. What
   does it output? *Expected:* `0.0`, because `z = -0.5`.
2. **One perceptron update.** With `w = [0.2, 0.2]`, `b = -0.1`, `lr = 0.1`, the input `(1, 0)` has target `0` but the
   step neuron predicts `1`. Apply the learning rule. *Expected:* `w = [0.1, 0.2]`, `b = -0.2`.
3. **Change the gate.** Change only the second weight of the output neuron in `xor_net` (the `-2.0`) so that the
   network computes OR. *Expected:* with `0.0` in that place the outputs for the four inputs are `0, 1, 1, 1`.

If a number surprises you, print `z` before the activation and check it term by term.

## Mini assignment

Change `data` in the code example to the **OR** gate (`(0,0)->0`, all others `->1`) and run it: how many epochs
does it need? Then try **XOR** (`(0,0)->0, (0,1)->1, (1,0)->1, (1,1)->0`) with `range(50)`. Write two sentences
explaining what you observe and why. Finally, change the learning rate in the gradient descent part from `1.0` to
`5.0` and to `0.1` and note how quickly the loss falls in three steps.

## Summary

* A neuron computes `activation(w . x + b)`. Weights express importance, the bias shifts the threshold.
* Training adjusts weights to reduce a loss. The perceptron rule nudges weights after each mistake.
* Gradient descent steps each weight against its gradient; backpropagation computes all those gradients
  efficiently with the chain rule, from the output backwards.
* One neuron = one straight line. Hidden layers let networks learn curved, complex boundaries.
* Next you will see how networks turn words into vectors - **embeddings**.
