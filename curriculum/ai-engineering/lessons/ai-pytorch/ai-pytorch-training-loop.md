---
id: ai-pytorch-training-loop
title: "nn.Module, DataLoader and the PyTorch Training Loop"
module: ai-pytorch
order: 2
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ai-pytorch-tensors-autograd]
objectives:
  - Define a model as an nn.Module with layers in __init__ and the computation in forward().
  - Wrap data in a Dataset and iterate over shuffled mini-batches with a DataLoader.
  - Write the five-step training loop (zero_grad, forward, loss, backward, step) from memory and explain each step.
  - Use model.train()/model.eval() and torch.no_grad() correctly, save and load a state_dict, and train on a GPU.
challenges: [ai-pytorch-ch-forgot-zero-grad, ai-pytorch-ch-dataloader-batches]
projects: []
quiz:
  - type: choice
    question: What is the correct order inside one training step?
    options:
      - "loss.backward(), optimizer.zero_grad(), forward, optimizer.step()"
      - "optimizer.zero_grad(), forward, compute loss, loss.backward(), optimizer.step()"
      - "forward, optimizer.step(), loss.backward(), optimizer.zero_grad()"
      - "optimizer.step(), forward, loss.backward()"
    answer: 1
    explanation: "Clear old gradients, run the model, measure the loss, compute fresh gradients, then update. zero_grad may also come right after step() - what matters is that gradients are cleared once per step before backward()."
  - type: output
    question: "A Dataset has 10 examples and the DataLoader uses batch_size=4. This plain-Python model of the batch sizes prints what (drop_last=False, then True)?"
    code: |
      n, bs = 10, 4
      sizes = [min(bs, n - s) for s in range(0, n, bs)]
      print(sizes, [s for s in sizes if s == bs])
    answer: "[4, 4, 2] [4, 4]"
    explanation: "Ten examples in batches of four leave a final batch of two. drop_last=True discards that incomplete batch."
  - type: choice
    question: "Which statement about `model.eval()` is true?"
    options:
      - "It disables gradient tracking, so torch.no_grad() is unnecessary"
      - "It switches layers such as Dropout and BatchNorm to evaluation behaviour; it does not stop autograd"
      - "It evaluates the model on the test set automatically"
      - "It freezes the weights so optimizer.step() does nothing"
    answer: 1
    explanation: "eval() changes layer behaviour; no_grad() (or inference_mode()) stops graph recording. For validation and inference you use both, and call model.train() again before training."
  - type: choice
    question: What is the recommended way to save a trained model for later use?
    options:
      - "torch.save(model.state_dict(), 'model.pt') and later model.load_state_dict(torch.load('model.pt', weights_only=True))"
      - "Copy the Python source file"
      - "print(model) and save the text"
      - "pickle the optimizer only"
    answer: 0
    explanation: "A state_dict is a dictionary of parameter tensors. Saving it (not the whole pickled model object) is portable across code refactors; weights_only=True, the default since PyTorch 2.6, refuses to unpickle arbitrary objects."
  - type: choice
    question: "Your training loop runs on a GPU but crashes with a device error on the first batch. What is missing?"
    options:
      - "x, y = x.to(device), y.to(device) inside the loop"
      - "torch.manual_seed(0)"
      - "model.eval()"
      - "A larger batch size"
    answer: 0
    explanation: "model.to(device) moves the parameters once, but every batch the DataLoader yields starts on the CPU and must be moved too."
  - type: output
    question: What does this print?
    code: |
      data = list(range(7))
      batches = [data[i:i + 3] for i in range(0, len(data), 3)]
      print(len(batches), batches[-1])
    answer: "3 [6]"
    explanation: "Seven items in batches of three give [0, 1, 2], [3, 4, 5] and the partial batch [6]."
  - type: choice
    question: Your model reaches the same validation loss every time you call evaluation, except when you forget one line. The result then changes on every call. Which line is it?
    options:
      - "optimizer.zero_grad()"
      - "model.eval()"
      - "torch.no_grad()"
      - "loss.backward()"
    answer: 1
    explanation: "Without model.eval(), dropout stays active and randomly removes activations, so repeated evaluation gives different numbers. no_grad() only affects gradient recording."
exercise:
  prompt: >
    The loop below trains `w` to fit y = 3x with a tiny hand-made optimizer, but the five steps are scrambled and
    `zero_grad` is missing, so gradients pile up. Put the steps in the correct order inside the loop (zero_grad,
    loss/backward, step) so the program prints the learned weight after 50 steps, rounded to 2 decimals.
  language: python
  starter: |
    class Param:
        def __init__(self, value):
            self.value, self.grad = value, 0.0

    w = Param(0.0)
    data = [(1.0, 3.0), (2.0, 6.0)]
    lr = 0.05

    def backward():                      # adds dloss/dw into w.grad, like loss.backward()
        n = len(data)
        w.grad += sum(2 * (w.value * x - y) * x for x, y in data) / n

    def step():
        w.value -= lr * w.grad

    def zero_grad():
        w.grad = 0.0

    for _ in range(50):
        step()
        backward()

    print(round(w.value, 2))
  expectedOutput: "3.0"
  hint: "Each iteration should call zero_grad(), then backward(), then step()."
  solution: |
    class Param:
        def __init__(self, value):
            self.value, self.grad = value, 0.0

    w = Param(0.0)
    data = [(1.0, 3.0), (2.0, 6.0)]
    lr = 0.05

    def backward():                      # adds dloss/dw into w.grad, like loss.backward()
        n = len(data)
        w.grad += sum(2 * (w.value * x - y) * x for x, y in data) / n

    def step():
        w.value -= lr * w.grad

    def zero_grad():
        w.grad = 0.0

    for _ in range(50):
        zero_grad()
        backward()
        step()

    print(round(w.value, 2))
---

## Why it matters

Almost every PyTorch project - an image classifier, a fine-tuned BERT, a small language model - contains the same
skeleton: a `Dataset`, a `DataLoader`, an `nn.Module`, a loss, an optimizer and a loop. High-level tools such as
PyTorch Lightning, Hugging Face's `Trainer` or Accelerate wrap this skeleton, but when something goes wrong (the loss
does not fall, the GPU runs out of memory, validation accuracy jumps around) you debug it at this level. Knowing the
loop by heart, and knowing why each line is there, is one of the clearest signals that someone can actually train
models rather than only copy notebooks.

## The simple explanation

Four building blocks:

* **`nn.Module`** - your model. You create the layers in `__init__` and describe the computation in `forward`.
  PyTorch finds every layer you assign as an attribute, so `model.parameters()` returns all the weights to train.
  You call `model(x)`, not `model.forward(x)`, so PyTorch's hooks run.
* **`Dataset`** - answers two questions: how many examples (`__len__`) and "give me example `i`" (`__getitem__`).
* **`DataLoader`** - turns a Dataset into an iterator of mini-batches: it picks indices (shuffled each epoch if
  `shuffle=True`), fetches the examples and stacks them into batch tensors. `num_workers` loads batches in parallel
  processes; `drop_last=True` discards a final incomplete batch.
* **Optimizer** - holds references to the parameters and knows how to update them (`SGD`, `Adam`, `AdamW`).

The **training loop**, one mini-batch at a time:

```text
for each epoch:
    model.train()
    for x, y in train_loader:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()      1. forget the previous batch's gradients
        pred = model(x)            2. forward pass (records the graph)
        loss = loss_fn(pred, y)    3. one number: how wrong
        loss.backward()            4. fill .grad for every parameter
        optimizer.step()           5. move the weights
    model.eval()
    with torch.no_grad():          validation: no dropout, no graph, no updates
        ...
```

## Real-world analogy

A driving school. The **Dataset** is the list of practice routes; the **DataLoader** is the scheduler who hands the
learner a few routes per lesson, in a different order every week so they do not memorise the sequence. The
**model** is the learner driver, the **loss** is the instructor's score sheet, `backward()` is the debrief ("you
braked too late because you looked at the mirror too late"), and `step()` is the learner adjusting habits. Wiping the
score sheet before each lesson is `zero_grad()`. The driving test is `eval()` mode under `no_grad()`: no instructor
corrections, no learning, just performance.

## Code example

The full PyTorch version (needs `torch`, so it is not runnable in this sandbox):

```python norun
import torch
from torch import nn
from torch.utils.data import Dataset, DataLoader

class PriceDataset(Dataset):
    def __init__(self, rows):
        self.x = torch.tensor([[a] for a, _ in rows], dtype=torch.float32)   # shape (n, 1)
        self.y = torch.tensor([[p] for _, p in rows], dtype=torch.float32)
    def __len__(self):
        return len(self.x)
    def __getitem__(self, i):
        return self.x[i], self.y[i]

class PriceModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(1, 16), nn.ReLU(), nn.Dropout(0.1), nn.Linear(16, 1))
    def forward(self, x):
        return self.net(x)

device = "cuda" if torch.cuda.is_available() else "cpu"
torch.manual_seed(0)
train_rows = [(1.0, 32.0), (1.5, 46.0), (2.0, 61.0), (2.5, 75.0), (3.0, 91.0), (3.5, 104.0)]
train_loader = DataLoader(PriceDataset(train_rows), batch_size=2, shuffle=True)
val_loader = DataLoader(PriceDataset([(1.2, 37.0), (2.8, 85.0)]), batch_size=2)

model = PriceModel().to(device)
loss_fn = nn.MSELoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-2)

for epoch in range(200):
    model.train()
    for x, y in train_loader:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()
        loss = loss_fn(model(x), y)
        loss.backward()
        optimizer.step()
    model.eval()
    with torch.no_grad():
        val = sum(loss_fn(model(x.to(device)), y.to(device)).item() for x, y in val_loader)
    if epoch % 50 == 0:
        print(f"epoch {epoch}: train {loss.item():.3f} val {val:.3f}")

torch.save(model.state_dict(), "price_model.pt")
restored = PriceModel()
restored.load_state_dict(torch.load("price_model.pt", map_location="cpu", weights_only=True))
restored.eval()
```

To see every moving part without the library, here is the same loop in plain Python. Each class mirrors its PyTorch
counterpart, and `backward` *adds* into `.grad` exactly like autograd:

```python
import json

class PriceDataset:                       # like torch.utils.data.Dataset
    def __init__(self, rows):
        self.rows = rows                  # (area in 1000 sq ft, price in lakh taka)
    def __len__(self):
        return len(self.rows)
    def __getitem__(self, i):
        return self.rows[i]

def loader(dataset, batch_size):          # like DataLoader(shuffle=False)
    for start in range(0, len(dataset), batch_size):
        yield [dataset[i] for i in range(start, min(start + batch_size, len(dataset)))]

class Param:
    def __init__(self, value):
        self.value, self.grad = value, 0.0

class Linear:                             # like nn.Linear(1, 1)
    def __init__(self):
        self.w, self.b = Param(0.0), Param(0.0)
    def parameters(self):
        return [self.w, self.b]
    def forward(self, x):
        return self.w.value * x + self.b.value
    def state_dict(self):
        return {"w": self.w.value, "b": self.b.value}

def mse_backward(model, batch):           # loss.backward(): ADDS into .grad
    n = len(batch)
    errors = [(model.forward(x) - y, x) for x, y in batch]
    model.w.grad += sum(2 * e * x for e, x in errors) / n
    model.b.grad += sum(2 * e for e, _ in errors) / n
    return sum(e * e for e, _ in errors) / n

class SGD:                                # like torch.optim.SGD
    def __init__(self, params, lr):
        self.params, self.lr = params, lr
    def zero_grad(self):
        for p in self.params:
            p.grad = 0.0
    def step(self):
        for p in self.params:
            p.value -= self.lr * p.grad

train = PriceDataset([(1.0, 32.0), (1.5, 46.0), (2.0, 61.0), (2.5, 75.0), (3.0, 91.0), (3.5, 104.0)])
valid = PriceDataset([(1.2, 37.0), (2.8, 85.0)])
model = Linear()
opt = SGD(model.parameters(), lr=0.05)

for epoch in range(1, 201):
    for batch in loader(train, batch_size=2):
        opt.zero_grad()                   # 1. clear old gradients
        loss = mse_backward(model, batch) # 2-4. forward, loss, backward
        opt.step()                        # 5. update the weights
    if epoch % 50 == 0:
        val = sum((model.forward(x) - y) ** 2 for x, y in valid) / len(valid)   # "no_grad" evaluation
        print(f"epoch {epoch}: last train loss {loss:.3f}, val loss {val:.3f}")

checkpoint = json.dumps({k: round(v, 3) for k, v in model.state_dict().items()})
print("saved state_dict:", checkpoint)
print("predicted price for 2,000 sq ft:", round(model.forward(2.0), 1), "lakh")
```

## Step-by-step walkthrough

1. `PriceDataset` only knows its length and how to return example `i`. In PyTorch, `__getitem__` usually returns a
   pair of tensors; the DataLoader's default `collate_fn` stacks them into batch tensors of shape `(batch, ...)`.
2. `loader` yields batches of two in order. The real DataLoader with `shuffle=True` draws a new permutation of the
   indices every epoch - you will implement that in a challenge.
3. `Linear` mirrors `nn.Linear`: parameters plus a `forward`. Its `state_dict` is a plain dictionary of names to
   values, which is exactly what `model.state_dict()` returns (names such as `net.0.weight` mapped to tensors).
4. `mse_backward` plays `loss_fn(...)` plus `loss.backward()`. Note the `+=`: it adds into `.grad` just as autograd
   does. The gradients are averaged over the batch, matching `MSELoss`'s default `reduction="mean"`.
5. The five steps appear in the canonical order. Remove `opt.zero_grad()` and run again: each step then uses the sum
   of all previous gradients, and the losses go wrong quickly.
6. Validation runs without updating anything - the plain-Python stand-in for `model.eval()` plus `torch.no_grad()`.
   Validation loss falls from about 1.04 to 0.40 and levels off: the model has learned price = 29.2 x area + 2.5.
7. The state is saved as JSON here; in PyTorch, `torch.save(model.state_dict(), path)` writes the tensors, and
   `load_state_dict` restores them into a freshly constructed model with the same architecture.

## Another worked example

The first example had no layer that behaves differently during evaluation. This one does: a tiny module system with a
`Dropout` layer, showing exactly what `model.train()` and `model.eval()` switch.

```python
import random

class Module:                              # like nn.Module
    training = True
    def __init__(self, *layers):
        self.layers = list(layers)
    def train(self, mode=True):
        self.training = mode
        for layer in self.layers:
            layer.train(mode)              # the switch reaches every child
    def eval(self):
        self.train(False)
    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x

class Double(Module):
    def __call__(self, x):
        return [2 * v for v in x]

class Dropout(Module):
    def __init__(self, p, seed):
        super().__init__()
        self.p, self.rng = p, random.Random(seed)
    def __call__(self, x):
        if not self.training:
            return x
        return [0.0 if self.rng.random() < self.p else v / (1 - self.p) for v in x]

model = Module(Double(), Dropout(p=0.5, seed=3))
x = [1.0, 2.0, 3.0, 4.0]

print("train:", model(x))
print("train:", model(x))
model.eval()
print("eval: ", model(x))
print("eval: ", model(x))
print("dropout in training mode?", model.layers[1].training)
```

What is new here:

* `train(mode)` walks down to **every child layer**, so one call on the model is enough. `eval()` is simply
  `train(False)`.
* In training mode the same input gives different outputs: `train: [0.0, 8.0, 0.0, 16.0]` and then
  `train: [4.0, 0.0, 0.0, 16.0]`. Kept values are scaled by 2.
* In evaluation mode both lines are `eval:  [2.0, 4.0, 6.0, 8.0]`: deterministic, with no scaling.
* The last line prints `dropout in training mode? False`.
* Nothing here records gradients, which shows that the mode switch and `no_grad()` are two separate things.

## Common mistakes

* **Forgetting `optimizer.zero_grad()`** - gradients accumulate across steps and training becomes erratic or
  diverges. (Deliberate accumulation over several batches is a technique, but then you zero after every *k* steps.)
* **Validating in training mode or with gradients on.** Forgetting `model.eval()` keeps dropout active; forgetting
  `no_grad()` wastes memory and can cause out-of-memory errors on large validation sets. Call `model.train()` again
  before the next epoch.
* **Calling `model.forward(x)` directly** instead of `model(x)` - it works, but skips hooks that some tools rely on.
* **Applying softmax before `nn.CrossEntropyLoss`.** It expects raw logits and integer class labels (`int64`).
* **Not moving batches to the device.** `model.to(device)` moves parameters once; every batch must be moved inside
  the loop.
* **Saving the whole model with `torch.save(model)`.** That pickles your class by import path and breaks after a
  refactor. Save the `state_dict`, and the optimizer's `state_dict` too if you want to resume training.
* **No seed.** Without `torch.manual_seed(...)` (and a seeded `generator` for the DataLoader) two runs shuffle
  differently and initialise differently, which makes comparisons meaningless.

## Try it yourself

Three short drills.

1. **Batch sizes.** A dataset has 23 examples, `batch_size=5` and `drop_last=False`. List the batch sizes.
   *Expected:* `5, 5, 5, 5, 3`.
2. **Count the updates.** With the same dataset and `drop_last=True`, how many times does `optimizer.step()` run in 3
   epochs? *Expected:* `12`.
3. **Forget on purpose.** `w = 0`, `lr = 0.1` and every batch gives a gradient of `-1`. Without `zero_grad()`, what is
   `w` after three steps? *Expected:* about `0.6`, instead of `0.3` with `zero_grad()`.

For drill 3, write down `w.grad` and `w` after each step.

## Mini assignment

Modify the plain-Python version: (1) add shuffling - build a list of indices, shuffle it with `random.Random(42)` at
the start of every epoch and batch by those indices; (2) add early stopping on the validation loss with patience 20
that keeps a copy of the best `state_dict`; (3) delete `opt.zero_grad()`, rerun, and describe what happens to the
printed losses. If you have PyTorch installed locally, run the `norun` block and compare its validation loss with the
plain version.

## Summary

* `nn.Module`: layers in `__init__`, computation in `forward`; call `model(x)`.
* `Dataset` gives single examples; `DataLoader` batches, shuffles (per epoch) and parallelises loading.
* The loop: `zero_grad` -> forward -> loss -> `backward` -> `step`, with every batch moved to the model's device.
* `model.train()` / `model.eval()` change layer behaviour; `torch.no_grad()` stops graph recording - use both for
  validation.
* Save and load `state_dict`s (with `weights_only=True`), and seed everything for reproducible runs.
