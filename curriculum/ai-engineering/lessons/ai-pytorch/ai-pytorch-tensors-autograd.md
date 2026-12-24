---
id: ai-pytorch-tensors-autograd
title: "PyTorch Tensors, Devices and Autograd"
module: ai-pytorch
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ai-python-arrays, ai-deep-learning-training]
objectives:
  - Create tensors and reason about their shape, dtype and device.
  - Move tensors and models between CPU and GPU and avoid device-mismatch errors.
  - Explain how autograd records a computation graph and fills .grad with backward().
  - Recognise that gradients accumulate and when to use detach(), item() and torch.no_grad().
challenges: [ai-pytorch-ch-manual-autograd]
projects: []
quiz:
  - type: choice
    question: "What is the dtype of `torch.tensor([1.0, 2.0])` by default?"
    options:
      - "torch.float64"
      - "torch.float32"
      - "torch.int64"
      - "torch.float16"
    answer: 1
    explanation: "Python floats become float32 tensors by default (unlike NumPy, which uses float64). Python ints become int64."
  - type: output
    question: "This plain-Python model of `.grad` mimics calling `loss.backward()` twice without zeroing. What does it print?"
    code: |
      grad = 0.0
      for _ in range(2):
          local = 3.0          # dloss/dw for this backward pass
          grad += local        # PyTorch ADDS into .grad
      print(grad)
    answer: "6.0"
    explanation: "Each backward() adds its gradient into .grad. Unless you zero it, the second call doubles the value."
  - type: choice
    question: "You get `RuntimeError: Expected all tensors to be on the same device, but found at least two devices, cuda:0 and cpu`. What is the usual fix?"
    options:
      - "Reinstall PyTorch"
      - "Move the batch to the same device as the model, e.g. `x = x.to(device)`"
      - "Call loss.backward() twice"
      - "Convert the model to float64"
    answer: 1
    explanation: The model's parameters live on the GPU but the input batch is still on the CPU. Every tensor in one operation must share a device.
  - type: choice
    question: What does wrapping evaluation code in `with torch.no_grad():` achieve?
    options:
      - "It sets every gradient to zero"
      - "It stops autograd from recording the graph, saving memory and time when you do not need gradients"
      - "It switches dropout off"
      - "It freezes the model's weights permanently"
    answer: 1
    explanation: "no_grad only disables graph recording. Switching dropout and batch norm to evaluation behaviour is model.eval()'s job - you normally use both."
  - type: output
    question: "z = w*x + b with w = 3, x = 2, b = 1 and loss = z. Using the chain rule, what are dloss/dw and dloss/dx?"
    code: |
      w, x, b = 3.0, 2.0, 1.0
      dloss_dz = 1.0
      print(dloss_dz * x, dloss_dz * w)
    answer: "2.0 3.0"
    explanation: "For a product, the gradient for one factor is the other factor: d(w*x)/dw = x = 2 and d(w*x)/dx = w = 3."
  - type: output
    question: What does this print?
    code: |
      grad = 0.0
      history = []
      for step in range(3):
          grad = 0.0          # zero_grad()
          grad += 2.0         # backward()
          history.append(grad)
      print(history)
    answer: "[2.0, 2.0, 2.0]"
    explanation: "Because the gradient is cleared at the start of every step, each step sees only its own gradient. Without that line it would grow 2.0, 4.0, 6.0."
  - type: choice
    question: Why is `losses.append(loss.item())` preferred over `losses.append(loss)` in a training loop?
    options:
      - "item() makes the loss value more accurate"
      - "item() gives a plain number, so the computation graph of each step can be freed instead of staying alive in the list"
      - "A list cannot hold tensors"
      - "item() clears the gradients"
    answer: 1
    explanation: "A stored loss tensor still references the graph that produced it. Keeping thousands of them makes memory grow every step."
exercise:
  prompt: >
    Complete `backward` for the graph `z = w * x`, `loss = (z - t) ** 2`. It must return the gradients of the loss
    with respect to `w` and `x` (chain rule: dloss/dz = 2 * (z - t), then multiply by the local slope of the product).
    The program prints them for w = 1.5, x = 2, t = 4, then the change in loss predicted by a gradient step of
    size 0.1 on `w` alone.
  language: python
  starter: |
    def backward(w, x, t):
        z = w * x
        dloss_dz = 2 * (z - t)
        # TODO: return (dloss_dw, dloss_dx)
        return 0.0, 0.0

    dw, dx = backward(1.5, 2.0, 4.0)
    print(dw, dx)
    new_w = 1.5 - 0.1 * dw
    print(round((1.5 * 2.0 - 4.0) ** 2, 4), "->", round((new_w * 2.0 - 4.0) ** 2, 4))
  expectedOutput: |
    -4.0 -3.0
    1.0 -> 0.04
  hint: "The local slope of z = w * x with respect to w is x, and with respect to x it is w."
  solution: |
    def backward(w, x, t):
        z = w * x
        dloss_dz = 2 * (z - t)
        return dloss_dz * x, dloss_dz * w

    dw, dx = backward(1.5, 2.0, 4.0)
    print(dw, dx)
    new_w = 1.5 - 0.1 * dw
    print(round((1.5 * 2.0 - 4.0) ** 2, 4), "->", round((new_w * 2.0 - 4.0) ** 2, 4))
---

## Why it matters

PyTorch is the framework most research code, open-weight LLMs and Hugging Face models are written in. Even if you
mostly call models through an API or Ollama, you will read PyTorch when you fine-tune a model, debug a slow
inference server or adapt an example from a paper. Its two foundations are the **tensor** (an n-dimensional array
that can live on a GPU) and **autograd** (the engine that computes every gradient for you). You already know the
ideas - arrays and shapes from the array-thinking lesson, backprop from the neural-network lessons. This lesson
attaches them to PyTorch's exact behaviour, including the defaults that trip people up.

## The simple explanation

A **tensor** is PyTorch's array. It has three properties you should always be able to state:

* **shape** - e.g. `torch.Size([32, 10])`.
* **dtype** - `torch.float32` is the default for floats (NumPy defaults to float64); `int64` for integers and class
  labels; `float16`/`bfloat16` for memory-saving mixed precision on GPUs.
* **device** - `cpu`, `cuda` (NVIDIA GPU) or `mps` (Apple silicon). Operations only work when every tensor involved is
  on the same device; `.to(device)` moves data.

**Autograd** works like a careful accountant. When a tensor has `requires_grad=True` (model parameters do
automatically), every operation on it is written down in a **computation graph**: "z was made by multiplying w and x,
then adding b". When you call `loss.backward()`, PyTorch walks that graph backwards, applies the chain rule at each
step, and stores the result in each leaf's `.grad`.

Three rules matter in practice:

1. **Gradients accumulate.** `backward()` *adds* to `.grad`. That is deliberate (it allows gradient accumulation over
   several small batches), but it means you must clear gradients before each step with `optimizer.zero_grad()`.
2. **The graph is freed after `backward()`** to save memory. Calling `backward()` again on the same graph raises an
   error unless you passed `retain_graph=True` - which you rarely need.
3. **Recording costs memory.** For evaluation, logging or inference, use `torch.no_grad()` (or the stricter
   `torch.inference_mode()`), `.detach()` to cut a tensor out of the graph, and `.item()` to turn a one-element
   tensor into a plain Python number.

## Real-world analogy

A shop keeps a ledger of how each final bill was built: price times quantity, plus VAT, minus discount. If the owner
asks "how much would the bill change if rice cost 1 taka more?", the accountant traces back through the ledger
instead of recomputing everything - that is `backward()`. The ledger lines are the graph. If the accountant writes
new answers *under* yesterday's answers without erasing them, the totals become nonsense - that is forgetting
`zero_grad()`. And when you are only showing a customer a price, you do not need to keep a ledger at all -
`torch.no_grad()`.

## Code example

The real PyTorch version (requires `pip install torch`, so it is not runnable in this sandbox):

```python norun
import torch

device = "cuda" if torch.cuda.is_available() else "cpu"

x = torch.tensor([[1.0, 2.0], [3.0, 4.0]], device=device)    # float32, shape (2, 2)
print(x.shape, x.dtype, x.device)

w = torch.tensor(0.5, requires_grad=True)
b = torch.tensor(0.1, requires_grad=True)
inp, target = torch.tensor(2.0), torch.tensor(2.0)

y = torch.relu(w * inp + b)
loss = (y - target) ** 2
loss.backward()                       # fills w.grad and b.grad
print(loss.item(), w.grad, b.grad)    # about 0.81, tensor(-3.6000), tensor(-1.8000)

with torch.no_grad():                 # update without recording the update itself
    w -= 0.1 * w.grad
w.grad.zero_()                        # clear before the next backward()
```

Autograd itself is not magic. Here is the same graph with the chain rule written out by hand, checked against a
numerical estimate - a technique called a **gradient check**:

```python
# A tiny graph: z = w*x + b, y = relu(z), loss = (y - t)^2
def forward(w, b, x, t):
    z = w * x + b
    y = max(0.0, z)
    loss = (y - t) ** 2
    return z, y, loss

def backward(w, b, x, t):
    """Chain rule by hand, from the loss back to each input."""
    z, y, loss = forward(w, b, x, t)
    dloss_dy = 2 * (y - t)
    dy_dz = 1.0 if z > 0 else 0.0          # ReLU's local slope
    dloss_dz = dloss_dy * dy_dz
    return {"w": dloss_dz * x, "b": dloss_dz * 1.0, "x": dloss_dz * w}

w, b, x, t = 0.5, 0.1, 2.0, 2.0
z, y, loss = forward(w, b, x, t)
grads = backward(w, b, x, t)
print(f"forward: z={z:.2f} y={y:.2f} loss={loss:.4f}")
print("autograd-style grads:", {k: round(v, 4) for k, v in grads.items()})

# Gradient check: nudge each input a tiny bit and watch the loss move
h = 1e-6
numeric = {
    "w": (forward(w + h, b, x, t)[2] - forward(w - h, b, x, t)[2]) / (2 * h),
    "b": (forward(w, b + h, x, t)[2] - forward(w, b - h, x, t)[2]) / (2 * h),
    "x": (forward(w, b, x + h, t)[2] - forward(w, b, x - h, t)[2]) / (2 * h),
}
print("numerical grads:     ", {k: round(v, 4) for k, v in numeric.items()})

# Gradients ACCUMULATE: .grad is added to, not replaced, on every backward()
w_grad = 0.0
for call in range(1, 4):
    w_grad += backward(w, b, x, t)["w"]
    print(f"after backward() #{call}: w.grad = {w_grad:.2f}")

# Dead ReLU: if z <= 0 no gradient flows back at all
print("all grads zero when z < 0:", all(v == 0 for v in backward(-1.0, 0.0, 2.0, 2.0).values()))
```

## Step-by-step walkthrough

1. The forward pass computes `z = 1.1`, `y = 1.1` and `loss = 0.81`. PyTorch would record each of those three
   operations as a node in the graph.
2. `backward` starts at the loss. `dloss/dy = 2 * (y - t) = -1.8`: the loss falls if `y` grows.
3. ReLU's local slope is 1 because `z > 0`, so `dloss/dz` is also -1.8.
4. For `z = w*x + b`, the slope with respect to `w` is `x`, with respect to `x` it is `w`, and with respect to `b`
   it is 1. That gives -3.6, -0.9 and -1.8 - exactly the `w.grad` and `b.grad` the PyTorch block prints.
5. The gradient check nudges each input by `h = 1e-6` in both directions and measures the slope of the loss.
   The numbers agree, which is how you test a hand-written backward function (PyTorch ships
   `torch.autograd.gradcheck` for custom operations).
6. Calling backward three times without clearing makes `w.grad` -3.6, -7.2, -10.8. In a training loop, that means
   each step uses the sum of all previous gradients - a bug you will hunt in the PyTorch challenges.
7. With `w = -1`, `z` is negative, ReLU outputs 0 and its slope is 0, so nothing flows back. If that happens for every
   input, the neuron is "dead" and never recovers - one reason for careful initialisation and learning rates.

## Another worked example

The first example showed that gradients accumulate, which looked like a trap. Used on purpose, it is a very useful
tool: **gradient accumulation** lets you train with a "large batch" that does not fit in memory, by processing small
micro-batches and updating once.

```python
data = [(1.0, 3.0), (2.0, 5.0), (3.0, 7.0), (4.0, 9.0)]
w = 0.5

def grad_w(w, rows):
    # gradient of the SUM of squared errors for y_hat = w * x
    return sum(2 * (w * x - y) * x for x, y in rows)

# one big batch: all four examples at once
full = grad_w(w, data) / len(data)

# four examples processed as two micro-batches of two
acc = 0.0                                        # plays the role of w.grad
for start in range(0, len(data), 2):
    micro = data[start:start + 2]
    acc += grad_w(w, micro) / len(data)          # like (loss / 4).backward()
    print(f"after micro-batch at {start}: grad = {acc}")

print("full batch:", full, "accumulated:", acc)

w -= 0.05 * acc                                  # optimizer.step()
acc = 0.0                                        # optimizer.zero_grad()
print("new w:", w)
```

What is new here:

* Each micro-batch **adds** its share to the same accumulator, and `w` does not change in between.
* Dividing by the size of the **whole** batch, not of the micro-batch, is what makes the two results equal. The printed
  lines are `grad = -5.25`, then `grad = -27.5`, and `full batch: -27.5 accumulated: -27.5`.
* The update happens once, after the last micro-batch, and then the gradient is cleared: `new w: 1.875`.
* In PyTorch this is `(loss / accumulation_steps).backward()` inside the loop, with `optimizer.step()` and
  `optimizer.zero_grad()` every few iterations.

## Common mistakes

* **Mixing devices.** Model on `cuda`, batch on `cpu` -> "Expected all tensors to be on the same device". Move both
  with `.to(device)`.
* **Mixing dtypes.** A tensor made from a NumPy `float64` array meeting a `float32` model raises a dtype error. Use
  `.float()` or create tensors with `dtype=torch.float32`. Class labels for `CrossEntropyLoss` must be `int64`
  (`.long()`).
* **Logging the tensor instead of the number.** `losses.append(loss)` keeps every graph alive and memory grows each
  step. Use `losses.append(loss.item())`.
* **Updating weights inside the graph.** `w = w - lr * w.grad` outside `no_grad()` creates a new non-leaf tensor and
  breaks the next step. Update in place under `torch.no_grad()`, or simply use an optimizer.
* **Converting to NumPy too early.** `tensor.numpy()` fails for tensors on the GPU or with `requires_grad=True`; use
  `tensor.detach().cpu().numpy()`.
* **Assuming `.grad` resets itself.** It does not. Zero it every step (optimizers do this with `zero_grad()`, which
  in PyTorch 2.x sets gradients to `None` by default).

## Try it yourself

Three short drills.

1. **Chain rule by hand.** `z = 3 * x`, `loss = z ** 2`, with `x = 2`. What is `dloss/dx`? *Expected:* `36`.
2. **Accumulation.** `.grad` is `0` and you call `backward()` three times, each producing `1.5`, without zeroing. What
   does `.grad` hold? *Expected:* `4.5`.
3. **Check a gradient.** Estimate the slope of `f(w) = w ** 3` at `w = 2` with `h = 1e-6`, using the two-sided formula
   from the code example, and round it to 3 decimals. *Expected:* `12.0`.

When a hand-written gradient and the numerical one disagree, check the local slopes one node at a time.

## Mini assignment

Extend the hand-written graph to `loss = (relu(w1 * relu(w0 * x + b0) + b1) - t) ** 2` - a two-layer network with
one neuron per layer. Write `backward` for all four parameters, then verify every gradient with the numerical check.
Finally, find starting values for `w0` and `b0` that make the first neuron dead, and confirm that the gradients for
`w0` and `b0` become exactly zero.

## Summary

* A tensor = array + shape + dtype (float32 by default) + device; operations need matching devices and dtypes.
* Autograd records operations on tensors with `requires_grad=True` and fills `.grad` with `backward()`.
* Gradients accumulate - clear them every step; the graph is freed after `backward()`.
* Use `torch.no_grad()` / `inference_mode()` when you do not need gradients, `.item()` for logging and
  `.detach().cpu()` before NumPy.
* A numerical gradient check is the standard way to verify hand-written gradients.
