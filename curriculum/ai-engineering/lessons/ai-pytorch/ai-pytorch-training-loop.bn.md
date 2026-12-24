---
title: "nn.Module, DataLoader এবং PyTorch training loop"
objectives:
  - __init__-এ layer এবং forward()-এ হিসাব রেখে একটি মডেলকে nn.Module হিসেবে সংজ্ঞায়িত করা।
  - ডেটাকে Dataset-এ মুড়ে DataLoader দিয়ে shuffle করা mini-batch-এর উপর iterate করা।
  - পাঁচ ধাপের training loop (zero_grad, forward, loss, backward, step) স্মৃতি থেকে লেখা এবং প্রতিটি ধাপ ব্যাখ্যা করা।
  - model.train()/model.eval() ও torch.no_grad() সঠিকভাবে ব্যবহার করা, state_dict save ও load করা এবং GPU-তে train করা।
quiz:
  - question: একটি training step-এর ভেতরে সঠিক ক্রম কোনটি?
    options:
      - "loss.backward(), optimizer.zero_grad(), forward, optimizer.step()"
      - "optimizer.zero_grad(), forward, loss হিসাব, loss.backward(), optimizer.step()"
      - "forward, optimizer.step(), loss.backward(), optimizer.zero_grad()"
      - "optimizer.step(), forward, loss.backward()"
    explanation: "পুরনো gradient পরিষ্কার করুন, মডেল চালান, loss মাপুন, নতুন gradient হিসাব করুন, তারপর update করুন। zero_grad step()-এর ঠিক পরেও আসতে পারে - আসল কথা হলো প্রতি step-এ backward()-এর আগে একবার gradient পরিষ্কার করা।"
  - question: "একটি Dataset-এ 10টি example আছে এবং DataLoader-এর batch_size=4। batch সাইজগুলোর এই সাধারণ পাইথন মডেল কী প্রিন্ট করে (আগে drop_last=False, তারপর True)?"
    explanation: "দশটি example চারের batch-এ ভাগ করলে শেষে দুটির একটি batch থাকে। drop_last=True সেই অসম্পূর্ণ batch ফেলে দেয়।"
  - question: "`model.eval()` সম্পর্কে কোন বক্তব্যটি সত্য?"
    options:
      - "এটি gradient tracking বন্ধ করে, তাই torch.no_grad() লাগে না"
      - "এটি Dropout ও BatchNorm-এর মতো layer-কে evaluation আচরণে নেয়; autograd থামায় না"
      - "এটি নিজে থেকেই test set-এ মডেল evaluate করে"
      - "এটি weight freeze করে, তাই optimizer.step() কিছু করে না"
    explanation: "eval() layer-এর আচরণ বদলায়; no_grad() (বা inference_mode()) graph রেকর্ডিং থামায়। validation ও inference-এ দুটোই ব্যবহার করুন, আর training-এর আগে আবার model.train() কল করুন।"
  - question: পরে ব্যবহারের জন্য train করা মডেল save করার সুপারিশকৃত উপায় কোনটি?
    options:
      - "torch.save(model.state_dict(), 'model.pt') এবং পরে model.load_state_dict(torch.load('model.pt', weights_only=True))"
      - "পাইথন source ফাইলটি কপি করা"
      - "print(model) করে text-টি save করা"
      - "শুধু optimizer-কে pickle করা"
    explanation: "state_dict হলো parameter tensor-এর একটি dictionary। পুরো pickle করা মডেল অবজেক্টের বদলে এটি save করলে কোড refactor করলেও চলে; weights_only=True, যা PyTorch 2.6 থেকে ডিফল্ট, যেকোনো অবজেক্ট unpickle করতে অস্বীকার করে।"
  - question: "আপনার training loop GPU-তে চলে, কিন্তু প্রথম batch-এই device error দিয়ে crash করে। কী বাদ পড়েছে?"
    options:
      - "loop-এর ভেতরে x, y = x.to(device), y.to(device)"
      - "torch.manual_seed(0)"
      - "model.eval()"
      - "বড় batch size"
    explanation: "model.to(device) parameter-গুলো একবার সরায়, কিন্তু DataLoader-এর দেওয়া প্রতিটি batch CPU-তে শুরু হয় এবং সেগুলোকেও সরাতে হয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "সাতটি আইটেম তিনের batch-এ ভাগ করলে পাওয়া যায় [0, 1, 2], [3, 4, 5] এবং অসম্পূর্ণ batch [6]।"
  - question: একটি লাইন ভুলে না গেলে প্রতিবার evaluation-এ আপনার মডেল একই validation loss দেয়। ভুলে গেলে প্রতি কলে ফল বদলায়। কোন লাইন?
    options:
      - "optimizer.zero_grad()"
      - "model.eval()"
      - "torch.no_grad()"
      - "loss.backward()"
    explanation: "model.eval() না থাকলে dropout চালু থাকে এবং এলোমেলোভাবে activation সরিয়ে দেয়, তাই বারবার evaluation-এ আলাদা সংখ্যা আসে। no_grad() শুধু gradient রেকর্ডিং-এ প্রভাব ফেলে।"
exercise:
  prompt: >
    নিচের loop-টি হাতে বানানো ছোট একটি optimizer দিয়ে `w`-কে y = 3x fit করতে train করে, কিন্তু পাঁচটি ধাপ এলোমেলো এবং
    `zero_grad` নেই, তাই gradient জমতে থাকে। loop-এর ভেতরে ধাপগুলো সঠিক ক্রমে সাজান (zero_grad, loss/backward, step),
    যাতে প্রোগ্রামটি 50 step পর শেখা weight 2 দশমিক ঘরে round করে প্রিন্ট করে।
  hint: "প্রতিটি iteration-এ প্রথমে zero_grad(), তারপর backward(), তারপর step() কল হওয়া উচিত।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি PyTorch প্রজেক্টে - image classifier, fine-tune করা BERT, ছোট language model - একই কঙ্কাল থাকে: একটি
`Dataset`, একটি `DataLoader`, একটি `nn.Module`, একটি loss, একটি optimizer আর একটি loop। PyTorch Lightning, Hugging Face-এর
`Trainer` বা Accelerate-এর মতো high-level টুল এই কঙ্কালকে মুড়ে রাখে, কিন্তু কিছু গোলমাল হলে (loss কমে না, GPU-র মেমরি ফুরিয়ে
যায়, validation accuracy লাফালাফি করে) আপনাকে এই স্তরেই debug করতে হয়। loop-টি মুখস্থ জানা, আর প্রতিটি লাইন কেন আছে তা
জানা - কেউ কেবল notebook নকল না করে সত্যিই মডেল train করতে পারে কি না, তার সবচেয়ে স্পষ্ট প্রমাণগুলোর একটি।

## সহজ ব্যাখ্যা

চারটি building block:

* **`nn.Module`** - আপনার মডেল। `__init__`-এ layer তৈরি করেন আর `forward`-এ হিসাব বর্ণনা করেন। attribute হিসেবে রাখা প্রতিটি
  layer PyTorch খুঁজে পায়, তাই `model.parameters()` train করার সব weight ফেরত দেয়। আপনি `model.forward(x)` নয়, `model(x)`
  কল করেন, যাতে PyTorch-এর hook চলে।
* **`Dataset`** - দুটি প্রশ্নের উত্তর দেয়: কয়টি example (`__len__`) এবং "`i` নম্বর example দাও" (`__getitem__`)।
* **`DataLoader`** - একটি Dataset-কে mini-batch-এর iterator বানায়: index বাছে (`shuffle=True` হলে প্রতি epoch-এ shuffle),
  example আনে এবং সেগুলো stack করে batch tensor বানায়। `num_workers` সমান্তরাল process-এ batch লোড করে; `drop_last=True`
  শেষের অসম্পূর্ণ batch ফেলে দেয়।
* **Optimizer** - parameter-গুলোর reference রাখে এবং সেগুলো কীভাবে update করতে হয় জানে (`SGD`, `Adam`, `AdamW`)।

**training loop**, একবারে একটি mini-batch:

```text
for each epoch:
    model.train()
    for x, y in train_loader:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()      1. আগের batch-এর gradient ভুলে যাও
        pred = model(x)            2. forward pass (graph রেকর্ড করে)
        loss = loss_fn(pred, y)    3. একটি সংখ্যা: কতটা ভুল
        loss.backward()            4. প্রতিটি parameter-এর .grad পূরণ করো
        optimizer.step()           5. weight সরাও
    model.eval()
    with torch.no_grad():          validation: dropout নেই, graph নেই, update নেই
        ...
```

## বাস্তব জীবনের উপমা

একটি ড্রাইভিং স্কুল। **Dataset** হলো অনুশীলনের রুটের তালিকা; **DataLoader** হলো scheduler, যিনি প্রতি ক্লাসে শিক্ষার্থীকে
কয়েকটি রুট দেন, প্রতি সপ্তাহে ভিন্ন ক্রমে, যাতে সে ক্রমটা মুখস্থ না করে। **মডেল** হলো শিক্ষানবিশ চালক, **loss** হলো
প্রশিক্ষকের স্কোর শিট, `backward()` হলো পরের আলোচনা ("আয়নায় দেরিতে তাকিয়েছেন বলেই দেরিতে brake করেছেন"), আর `step()` হলো
শিক্ষার্থীর অভ্যাস বদলানো। প্রতি ক্লাসের আগে স্কোর শিট মুছে ফেলা হলো `zero_grad()`। ড্রাইভিং টেস্ট হলো `no_grad()`-এর ভেতরে
`eval()` mode: প্রশিক্ষকের কোনো সংশোধন নেই, শেখা নেই, শুধু পারফরম্যান্স।

## কোড উদাহরণ

পূর্ণ PyTorch সংস্করণ (`torch` লাগে, তাই এই sandbox-এ রান করা যায় না):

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

লাইব্রেরি ছাড়া প্রতিটি নড়াচড়া দেখার জন্য, সাধারণ পাইথনে একই loop। প্রতিটি ক্লাস তার PyTorch প্রতিরূপের আয়না, আর
`backward` ঠিক autograd-এর মতোই `.grad`-এ *যোগ* করে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `PriceDataset` শুধু নিজের দৈর্ঘ্য আর `i` নম্বর example ফেরত দিতে জানে। PyTorch-এ `__getitem__` সাধারণত একজোড়া tensor ফেরত
   দেয়; DataLoader-এর ডিফল্ট `collate_fn` সেগুলো stack করে `(batch, ...)` shape-এর batch tensor বানায়।
2. `loader` ক্রমানুসারে দুটির batch yield করে। `shuffle=True` সহ আসল DataLoader প্রতি epoch-এ index-এর নতুন permutation নেয় -
   একটি চ্যালেঞ্জে আপনি সেটি বাস্তবায়ন করবেন।
3. `Linear` হলো `nn.Linear`-এর আয়না: parameter আর একটি `forward`। এর `state_dict` নাম থেকে মানের একটি সাধারণ dictionary, আর
   `model.state_dict()` ঠিক তাই ফেরত দেয় (`net.0.weight`-এর মতো নাম, tensor-এর সাথে map করা)।
4. `mse_backward` একাই `loss_fn(...)` ও `loss.backward()`-এর ভূমিকা পালন করে। `+=` লক্ষ্য করুন: autograd-এর মতোই এটি
   `.grad`-এ যোগ করে। gradient batch-এর উপর গড় করা হয়, যা `MSELoss`-এর ডিফল্ট `reduction="mean"`-এর সাথে মেলে।
5. পাঁচটি ধাপ প্রচলিত ক্রমে আসে। `opt.zero_grad()` সরিয়ে আবার রান করুন: তখন প্রতিটি step আগের সব gradient-এর যোগফল ব্যবহার
   করে, এবং loss দ্রুত বিগড়ে যায়।
6. validation কিছু update না করেই চলে - `model.eval()` ও `torch.no_grad()`-এর সাধারণ পাইথন বিকল্প। validation loss প্রায়
   1.04 থেকে 0.40-এ নেমে সমান হয়ে যায়: মডেল শিখেছে price = 29.2 x area + 2.5।
7. এখানে state JSON হিসেবে save হয়; PyTorch-এ `torch.save(model.state_dict(), path)` tensor-গুলো লেখে, আর `load_state_dict`
   সেগুলো একই architecture-এর নতুন বানানো মডেলে ফিরিয়ে আনে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে এমন কোনো layer ছিল না যা evaluation-এ ভিন্ন আচরণ করে। এটিতে আছে: `Dropout` layer-সহ একটি ছোট্ট module
ব্যবস্থা, যা দেখায় `model.train()` ও `model.eval()` ঠিক কী বদলায়।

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

এখানে নতুন যা আছে:

* `train(mode)` **প্রতিটি child layer** পর্যন্ত নামে, তাই মডেলে একবার কল করাই যথেষ্ট। `eval()` আসলে `train(False)`।
* training mode-এ একই ইনপুট ভিন্ন আউটপুট দেয়: `train: [0.0, 8.0, 0.0, 16.0]` এবং তারপর `train: [4.0, 0.0, 0.0, 16.0]`।
  রেখে দেওয়া মানগুলো 2 দিয়ে scale হয়।
* evaluation mode-এ দুটি লাইনই `eval:  [2.0, 4.0, 6.0, 8.0]`: নির্ধারিত, কোনো scaling ছাড়া।
* শেষ লাইনটি প্রিন্ট করে `dropout in training mode? False`।
* এখানে কোথাও gradient রেকর্ড হয় না, যা দেখায় mode বদলানো আর `no_grad()` দুটি আলাদা জিনিস।

## সাধারণ ভুলগুলো

* **`optimizer.zero_grad()` ভুলে যাওয়া** - gradient step থেকে step-এ জমে এবং training অস্থির হয় বা diverge করে। (ইচ্ছে করে
  কয়েকটি batch জুড়ে accumulate করা একটি কৌশল, তবে তখন প্রতি *k* step পর zero করেন।)
* **training mode-এ বা gradient চালু রেখে validate করা।** `model.eval()` ভুলে গেলে dropout সক্রিয় থাকে; `no_grad()` ভুলে গেলে
  মেমরি নষ্ট হয় এবং বড় validation set-এ out-of-memory error হতে পারে। পরের epoch-এর আগে আবার `model.train()` কল করুন।
* **সরাসরি `model.forward(x)` কল করা** `model(x)`-এর বদলে - চলে, কিন্তু কিছু টুল যে hook-এর উপর নির্ভর করে সেগুলো বাদ পড়ে।
* **`nn.CrossEntropyLoss`-এর আগে softmax প্রয়োগ।** এটি কাঁচা logits ও integer class label (`int64`) চায়।
* **batch-কে device-এ না সরানো।** `model.to(device)` parameter একবার সরায়; প্রতিটি batch loop-এর ভেতরে সরাতে হয়।
* **`torch.save(model)` দিয়ে পুরো মডেল save করা।** এটি আপনার ক্লাসকে import path ধরে pickle করে এবং refactor-এর পর ভেঙে যায়।
  `state_dict` save করুন, আর training আবার শুরু করতে চাইলে optimizer-এর `state_dict`-ও।
* **seed না দেওয়া।** `torch.manual_seed(...)` (এবং DataLoader-এর জন্য seed করা `generator`) ছাড়া দুটি run আলাদাভাবে shuffle ও
  initialise হয়, ফলে তুলনা অর্থহীন হয়ে যায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **batch সাইজ।** একটি ডেটাসেটে 23টি example, `batch_size=5` এবং `drop_last=False`। batch সাইজগুলো লিখুন।
   *প্রত্যাশিত:* `5, 5, 5, 5, 3`।
2. **update গুনুন।** একই ডেটাসেটে `drop_last=True` দিলে 3 epoch-এ `optimizer.step()` কতবার চলে? *প্রত্যাশিত:* `12`।
3. **ইচ্ছে করে ভুলে যান।** `w = 0`, `lr = 0.1` এবং প্রতিটি batch `-1` gradient দেয়। `zero_grad()` ছাড়া তিন step পর `w` কত?
   *প্রত্যাশিত:* প্রায় `0.6`, যেখানে `zero_grad()` থাকলে হতো `0.3`।

অনুশীলন 3-এর জন্য প্রতি step-এর পর `w.grad` ও `w` লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

সাধারণ পাইথন সংস্করণটি বদলান: (1) shuffle যোগ করুন - index-এর একটি list বানান, প্রতি epoch-এর শুরুতে `random.Random(42)`
দিয়ে shuffle করুন এবং সেই index ধরে batch বানান; (2) validation loss-এর উপর patience 20-সহ early stopping যোগ করুন, যা সেরা
`state_dict`-এর একটি কপি রাখে; (3) `opt.zero_grad()` মুছে আবার রান করুন, এবং প্রিন্ট হওয়া loss-এর কী হয় তা বর্ণনা করুন।
আপনার কম্পিউটারে PyTorch install থাকলে `norun` ব্লকটি রান করে তার validation loss সাধারণ সংস্করণের সাথে তুলনা করুন।

## সারসংক্ষেপ

* `nn.Module`: `__init__`-এ layer, `forward`-এ হিসাব; কল করুন `model(x)`।
* `Dataset` একক example দেয়; `DataLoader` batch বানায়, (প্রতি epoch-এ) shuffle করে এবং লোডিং সমান্তরাল করে।
* loop-টি: `zero_grad` -> forward -> loss -> `backward` -> `step`, প্রতিটি batch মডেলের device-এ সরানো অবস্থায়।
* `model.train()` / `model.eval()` layer-এর আচরণ বদলায়; `torch.no_grad()` graph রেকর্ডিং থামায় - validation-এ দুটোই দিন।
* `state_dict` save ও load করুন (`weights_only=True` সহ), আর পুনরুৎপাদনযোগ্য run-এর জন্য সবকিছু seed করুন।
