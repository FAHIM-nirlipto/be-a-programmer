---
id: ai-deep-learning-generalization
title: "Training Deep Networks That Generalise: Gradients, Regularization, CNNs and RNNs"
module: ai-deep-learning
order: 2
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ai-deep-learning-training]
objectives:
  - Explain vanishing and exploding gradients and the standard fixes (ReLU, good initialisation, normalisation, residuals, clipping).
  - Use dropout, weight decay and early stopping to reduce overfitting, and know which behave differently in training and evaluation.
  - Describe what batch normalisation does and why it uses running statistics at inference time.
  - Explain the core idea of convolutional and recurrent networks and where transformers replaced them.
challenges: [ai-deep-learning-ch-exploding-loss, ai-deep-learning-ch-stable-cross-entropy]
projects: []
quiz:
  - type: choice
    question: Training loss keeps falling but validation loss started rising five epochs ago. What is happening?
    options:
      - "Underfitting - the model is too small"
      - "Overfitting - the model is memorising the training set; regularize or stop earlier"
      - "The learning rate is too low"
      - "The validation set is too large"
    answer: 1
    explanation: A widening gap between training and validation loss is the signature of overfitting. Early stopping, dropout, weight decay or more data help.
  - type: output
    question: Backprop multiplies one local slope per layer. What does this print?
    code: |
      slope = 0.25          # best-case sigmoid derivative
      grad = 1.0
      for layer in range(5):
          grad *= slope
      print(grad)
    answer: "0.0009765625"
    explanation: "0.25 ** 5 = 1/1024. After only five sigmoid layers the gradient reaching the first layer is about a thousand times smaller - the vanishing gradient problem."
  - type: choice
    question: Why must you call model.eval() (or the framework equivalent) before measuring validation accuracy?
    options:
      - "It speeds up the GPU"
      - "It switches dropout off and makes batch norm use its running statistics, so predictions are deterministic"
      - "It deletes the gradients"
      - "It saves the model to disk"
    answer: 1
    explanation: Dropout and batch norm behave differently in training and evaluation. Forgetting eval mode gives noisy, batch-dependent predictions.
  - type: output
    question: Inverted dropout with p = 0.5 keeps an activation of 3.0. What value does it pass on during training?
    code: |
      p = 0.5
      x = 3.0
      kept = True
      print(x / (1 - p) if kept else 0.0)
    answer: "6.0"
    explanation: Kept activations are scaled by 1/(1-p) during training so their expected value matches evaluation mode, where dropout does nothing.
  - type: choice
    question: What makes a convolutional layer suitable for images?
    options:
      - "It connects every pixel to every neuron"
      - "A small kernel with shared weights slides over the image, so the same pattern detector works at every position"
      - "It processes pixels one at a time in order, keeping a hidden state"
      - "It needs no training"
    answer: 1
    explanation: Weight sharing and locality give far fewer parameters than a dense layer and make detection position-independent. A hidden state passed step to step describes an RNN instead.
  - type: output
    question: What does this print?
    code: |
      import math
      g = [6.0, 8.0]
      norm = math.hypot(*g)
      print([v * min(1.0, 5.0 / norm) for v in g])
    answer: "[3.0, 4.0]"
    explanation: "The norm is 10, above the limit of 5, so every component is multiplied by 0.5. The direction does not change."
  - type: choice
    question: Training loss and validation loss are both high and both almost flat. What should you try first?
    options:
      - "Add more dropout"
      - "Increase weight decay"
      - "Help the model fit the training data: check the learning rate, use a bigger model or train longer"
      - "Stop training earlier"
    answer: 2
    explanation: "This is underfitting. Regularization restricts the model further, so it comes only after the model can fit the training data."
exercise:
  prompt: >
    Implement early stopping. `should_stop(val_losses, patience)` must return the 1-based epoch at which training
    stops (the first epoch where there has been no improvement over the best loss for `patience` epochs in a row),
    or `None` if training never stops. The program prints the result for two runs.
  language: python
  starter: |
    def should_stop(val_losses, patience):
        # TODO: track the best loss and how many epochs you have waited since it improved
        return None

    print(should_stop([0.9, 0.7, 0.6, 0.65, 0.64, 0.66], patience=3))
    print(should_stop([0.9, 0.8, 0.85, 0.7, 0.6], patience=2))
  expectedOutput: |
    6
    None
  hint: "Reset a waited counter to 0 whenever loss < best; otherwise add 1 and stop once it reaches patience."
  solution: |
    def should_stop(val_losses, patience):
        best = float("inf")
        waited = 0
        for epoch, loss in enumerate(val_losses, start=1):
            if loss < best:
                best = loss
                waited = 0
            else:
                waited += 1
                if waited >= patience:
                    return epoch
        return None

    print(should_stop([0.9, 0.7, 0.6, 0.65, 0.64, 0.66], patience=3))
    print(should_stop([0.9, 0.8, 0.85, 0.7, 0.6], patience=2))
---

## Why it matters

Getting a deep network to *learn* is half the battle; getting it to work on data it has never seen is the other
half. Two failures dominate real projects. Either the gradients do not reach the early layers (vanishing) or blow up
(exploding), so training stalls or turns into `nan`. Or the network learns the training set perfectly and fails in
production because it memorised instead of generalising. Modern architectures - ResNets, LSTMs, transformers -
contain components that exist only to fight these two problems.

## The simple explanation

**Vanishing and exploding gradients.** Backpropagation multiplies one local slope per layer. If those slopes are
below 1 (a sigmoid's slope is at most 0.25), the product shrinks towards zero and the first layers stop learning.
If they are above 1 (large weights), the product explodes. Fixes:

* **ReLU-style activations** (slope exactly 1 for positive inputs).
* **Careful initialisation** (He/Kaiming for ReLU, Xavier/Glorot for tanh), which keeps signal size stable per layer.
* **Normalisation layers** that keep activations in a sensible range.
* **Residual connections** (`out = x + layer(x)`), which give gradients a shortcut around each layer.
* **Gradient clipping** - capping the gradient norm - against explosions, standard when training RNNs and LLMs.

**Overfitting and regularization.** Always hold out a **validation set**. If training loss falls while validation loss
rises, the model is memorising. Tools:

* **Dropout**: during training, randomly zero a fraction `p` of activations, so no neuron can rely on one specific
  partner. In evaluation, dropout does nothing. Frameworks use *inverted* dropout: kept values are multiplied by
  `1/(1-p)` during training so the average signal size is the same in both modes.
* **Weight decay**: shrink every weight slightly each step, preferring simpler solutions. In Adam, use **AdamW**,
  which decouples the decay from the adaptive step.
* **Early stopping**: watch validation loss; stop when it has not improved for `patience` epochs and restore the best
  checkpoint.
* **More (or augmented) data** - often the most effective regularizer of all.

**Batch normalisation** normalises each feature to mean 0, variance 1 across the current mini-batch, then applies a
learned scale and shift. It makes training faster and less sensitive to the learning rate. Because a single
prediction has no "batch", the layer keeps **running averages** of mean and variance during training and uses them in
evaluation. Transformers use **LayerNorm** instead, which normalises across the features of each example and so does
not depend on the batch at all.

**CNNs and RNNs.** A **convolutional** layer slides a small kernel (say 3x3) across an image, reusing the same weights
everywhere: an edge detector that works in any corner. Stacking them builds edges -> textures -> parts -> objects.
A **recurrent** network reads a sequence one step at a time and carries a **hidden state** forward as memory. Plain
RNNs suffer badly from vanishing gradients over long sequences; LSTMs and GRUs add gates to fix that. Transformers
replaced RNNs for language because attention looks at all positions at once, in parallel - but CNNs remain common in
vision and audio.

## Real-world analogy

A cricket team preparing for a tournament. If the coach only lets players practise against the same three bowlers,
they "memorise" those bowlers and collapse against new ones - **overfitting**. Making random players sit out
practice matches forces everyone to be able to cover any role - **dropout**. Practice matches against unseen teams
are the **validation set**, and the coach stops the camp when results against them stop improving -
**early stopping**. A long chain of messages passed player to player, getting fainter each time, is a **vanishing
gradient**; a captain who speaks to every player directly is a **residual connection**.

## Code example

```python
import math
import random

# 1. Vanishing gradients: backprop multiplies one local slope per layer
def sigmoid_slope(z):
    s = 1 / (1 + math.exp(-z))
    return s * (1 - s)

for depth in (2, 10, 30):
    sig = math.prod(sigmoid_slope(0.0) for _ in range(depth))   # best case for sigmoid
    print(f"depth {depth:>2}: sigmoid chain {sig:.2e}   relu chain {1.0 ** depth}")

# 2. Inverted dropout: zero some activations in training, rescale the rest
def dropout(xs, p, training, rng):
    if not training:
        return xs
    return [0.0 if rng.random() < p else x / (1 - p) for x in xs]

rng = random.Random(0)
acts = [1.0, 2.0, 3.0, 4.0]
print("train:", dropout(acts, 0.5, True, rng))
print("eval: ", dropout(acts, 0.5, False, rng))

# 3. Batch norm: normalise each feature over the batch, then scale and shift
def batch_norm(column, gamma=1.0, beta=0.0, eps=1e-5):
    mean = sum(column) / len(column)
    var = sum((x - mean) ** 2 for x in column) / len(column)
    return [gamma * (x - mean) / math.sqrt(var + eps) + beta for x in column]

print("batch norm:", [round(v, 3) for v in batch_norm([10.0, 20.0, 30.0, 40.0])])

# 4. Early stopping on validation loss with patience
val_losses = [0.90, 0.71, 0.60, 0.58, 0.59, 0.61, 0.57, 0.62, 0.66, 0.70]
best, best_epoch, patience, waited = float("inf"), 0, 2, 0
for epoch, loss in enumerate(val_losses, start=1):
    if loss < best:
        best, best_epoch, waited = loss, epoch, 0      # save a checkpoint here
    else:
        waited += 1
        if waited >= patience:
            print(f"early stop at epoch {epoch}; restore epoch {best_epoch} (val loss {best})")
            break

# 5. Weight decay: shrink every weight a little each step
w, lr, wd = 5.0, 0.1, 0.01
for _ in range(3):
    w -= lr * wd * w            # the data gradient is left out to isolate the effect
print("after decay:", round(w, 4))

# 6. CNN intuition: one small kernel slides over the input (shared weights)
signal = [0, 0, 0, 5, 5, 5, 0, 0]
kernel = [-1, 1]                                   # responds to a jump up
conv = [sum(k * signal[i + j] for j, k in enumerate(kernel)) for i in range(len(signal) - 1)]
print("conv:", conv)

# 7. RNN intuition: a hidden state carries memory from step to step
h = 0.0
for x in [1.0, 0.0, 0.0, 0.0]:
    h = math.tanh(0.5 * h + 1.0 * x)              # same two weights at every step
    print(f"h={h:.3f}", end=" ")
print()
```

## Step-by-step walkthrough

1. Even in the sigmoid's best case (slope 0.25), 10 layers shrink the gradient to about one millionth and 30 layers
   to about 1e-18. The ReLU chain stays at 1.0 for active units. This is why ReLU made deep networks practical.
2. Dropout in training zeroed two of the four activations and doubled the survivors (`p = 0.5`). In evaluation it
   returns the input unchanged. With a seeded generator the "random" choice is reproducible - always seed your
   experiments.
3. Batch norm turned `[10, 20, 30, 40]` into values centred on 0 with unit variance. The learned `gamma` and `beta`
   (here 1 and 0) let the network undo the normalisation if that helps.
4. Early stopping with `patience = 2` stopped at epoch 6 and restored epoch 4. Notice that epoch 7 would have been
   slightly better: patience is a trade-off between wasted compute and missed improvements.
5. Weight decay shrinks the weight by 0.1 % per step here (`lr * wd = 0.001`). Over thousands of steps that pull
   keeps weights small unless the data keeps pushing them up.
6. The convolution outputs `5` where the signal jumps up and `-5` where it drops - an edge detector built from two
   shared weights. A 2D image kernel works the same way in two directions.
7. The RNN state jumps to 0.762 after the single input and then fades by roughly half each step - a small picture of
   why plain RNNs forget long-range information.

## Another worked example

The first example showed *why* gradients explode or vanish. Here is the standard cure for explosions, **gradient
clipping by global norm**, written out. If the gradient vector is longer than a limit, the whole vector is scaled down,
so its direction stays the same.

```python
import math

def global_norm(grads):
    return math.sqrt(sum(g * g for g in grads))

def clip(grads, max_norm):
    norm = global_norm(grads)
    if norm <= max_norm:
        return list(grads)
    scale = max_norm / norm
    return [g * scale for g in grads]

steps = {
    "normal": [0.3, -0.4],
    "spike": [30.0, -40.0],
    "broken": [float("nan"), 1.0],
}

for name, grads in steps.items():
    norm = global_norm(grads)
    if not math.isfinite(norm):
        print(f"{name}: skip this update, norm is {norm}")
        continue
    clipped = clip(grads, max_norm=1.0)
    print(f"{name}: norm {norm:.1f} -> {global_norm(clipped):.1f}, grads {[round(g, 2) for g in clipped]}")
```

What is new here:

* A small gradient passes through **unchanged**: `normal: norm 0.5 -> 0.5, grads [0.3, -0.4]`.
* The spike is 100 times larger, yet comes out as `spike: norm 50.0 -> 1.0, grads [0.6, -0.8]`: the same direction,
  a safe length.
* Clipping each value separately to `[-1, 1]` would give `[1, -1]` and **change the direction**.
* Clipping cannot repair `nan`. The `math.isfinite` check prints `broken: skip this update, norm is nan`; in real
  training, a `nan` that keeps coming back means you must find its source.

## Common mistakes

* **Evaluating in training mode.** Dropout stays on and batch norm uses the current batch, so accuracy fluctuates and
  single-example predictions can be garbage. Switch to evaluation mode (`model.eval()` in PyTorch).
* **Tiny batches with batch norm.** With a batch of 2, the batch statistics are extremely noisy. Use larger batches,
  or GroupNorm/LayerNorm.
* **Tuning on the test set.** Pick hyperparameters with the validation set only; touch the test set once, at the end.
* **Stopping on training loss.** Early stopping must watch *validation* loss; training loss nearly always keeps
  falling.
* **Adding regularization to a model that underfits.** If training loss itself is high, dropout and weight decay make
  things worse. First make the model fit, then regularize.
* **Ignoring `nan`.** An exploding gradient often appears as `loss: nan` a few steps after a spike. Check the learning
  rate, clip gradients, and look for unstable operations such as an unshifted `exp` or `log(0)`.

## Try it yourself

Three short drills.

1. **Shrinking product.** Multiply 1.0 by a slope of `0.5` for 10 layers. *Expected:* `0.0009765625`.
2. **Dropout scale.** With `p = 0.2`, what value does a kept activation of `4.0` pass on in training, and in
   evaluation? *Expected:* `5.0` in training and `4.0` in evaluation.
3. **Early stopping by hand.** Validation losses are `[0.8, 0.6, 0.61, 0.62, 0.5]` and `patience = 2`. At which epoch
   does training stop, and which epoch is restored? *Expected:* stop at epoch 4, restore epoch 2; the better loss at
   epoch 5 is never seen.

For each drill, say in one sentence which problem the technique is fighting.

## Mini assignment

Using the code example: (1) change the dropout rate to `0.25` and run the training-mode line 1,000 times with the same
`rng`, averaging the outputs - confirm the average is close to the input, and explain why that is the purpose of the
`1/(1-p)` scaling; (2) rerun early stopping with `patience = 3` and record which epoch is restored; (3) design a 3-wide
kernel that detects a *peak* (low-high-low) and test it on `[0, 0, 4, 0, 0, 4, 4, 4]`.

## Summary

* Gradients are products of per-layer slopes; they vanish or explode with depth unless you use ReLU-like activations,
  good initialisation, normalisation, residual connections and clipping.
* Overfitting shows as a train/validation gap. Dropout, weight decay (AdamW), early stopping and more data fight it.
* Dropout and batch norm behave differently in training and evaluation - switch modes correctly.
* CNNs share small kernels across positions; RNNs carry a hidden state through time; transformers replaced RNNs for
  language by attending to all positions in parallel.
