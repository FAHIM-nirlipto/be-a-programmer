---
title: "PyTorch tensor, device এবং autograd"
objectives:
  - tensor তৈরি করা এবং তার shape, dtype ও device নিয়ে যুক্তি দেওয়া।
  - tensor ও মডেল CPU ও GPU-র মধ্যে সরানো এবং device-mismatch error এড়ানো।
  - autograd কীভাবে computation graph রেকর্ড করে এবং backward() দিয়ে .grad পূরণ করে তা ব্যাখ্যা করা।
  - gradient যে জমতে থাকে তা বোঝা এবং কখন detach(), item() ও torch.no_grad() ব্যবহার করতে হবে জানা।
quiz:
  - question: "ডিফল্টভাবে `torch.tensor([1.0, 2.0])`-এর dtype কী?"
    options:
      - "torch.float64"
      - "torch.float32"
      - "torch.int64"
      - "torch.float16"
    explanation: "পাইথন float ডিফল্টভাবে float32 tensor হয় (NumPy-র মতো নয়, যা float64 ব্যবহার করে)। পাইথন int হয় int64।"
  - question: "`.grad`-এর এই সাধারণ পাইথন মডেলটি zero না করে দুবার `loss.backward()` কল করার অনুকরণ করে। এটি কী প্রিন্ট করে?"
    explanation: "প্রতিটি backward() তার gradient .grad-এ যোগ করে। zero না করলে দ্বিতীয় কল মানটি দ্বিগুণ করে।"
  - question: "আপনি পেলেন `RuntimeError: Expected all tensors to be on the same device, but found at least two devices, cuda:0 and cpu`। সাধারণ সমাধান কী?"
    options:
      - "PyTorch আবার install করা"
      - "batch-কে মডেলের device-এ সরানো, যেমন `x = x.to(device)`"
      - "loss.backward() দুবার কল করা"
      - "মডেলকে float64-এ রূপান্তর করা"
    explanation: মডেলের parameter GPU-তে, কিন্তু ইনপুট batch এখনো CPU-তে। একটি অপারেশনের প্রতিটি tensor একই device-এ থাকতে হবে।
  - question: evaluation কোডকে `with torch.no_grad():`-এ মুড়লে কী লাভ হয়?
    options:
      - "সব gradient শূন্য হয়ে যায়"
      - "autograd graph রেকর্ড করা বন্ধ করে, ফলে gradient দরকার না হলে মেমরি ও সময় বাঁচে"
      - "dropout বন্ধ হয়ে যায়"
      - "মডেলের weight স্থায়ীভাবে freeze হয়"
    explanation: "no_grad শুধু graph রেকর্ডিং বন্ধ করে। dropout ও batch norm-কে evaluation আচরণে নেওয়া model.eval()-এর কাজ - সাধারণত দুটোই ব্যবহার করেন।"
  - question: "z = w*x + b যেখানে w = 3, x = 2, b = 1 এবং loss = z। chain rule দিয়ে dloss/dw ও dloss/dx কত?"
    explanation: "গুণফলের ক্ষেত্রে এক উৎপাদকের gradient হলো অন্য উৎপাদকটি: d(w*x)/dw = x = 2 এবং d(w*x)/dx = w = 3।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রতি step-এর শুরুতে gradient পরিষ্কার হয়, তাই প্রতিটি step কেবল নিজের gradient দেখে। ওই লাইনটি না থাকলে এটি বাড়ত 2.0, 4.0, 6.0।"
  - question: training loop-এ `losses.append(loss)`-এর চেয়ে `losses.append(loss.item())` ভালো কেন?
    options:
      - "item() loss-এর মানকে বেশি নির্ভুল করে"
      - "item() একটি সাধারণ সংখ্যা দেয়, তাই প্রতি step-এর computation graph list-এ আটকে না থেকে মুক্ত হতে পারে"
      - "list-এ tensor রাখা যায় না"
      - "item() gradient পরিষ্কার করে"
    explanation: "জমা করে রাখা loss tensor যে graph থেকে এসেছে সেটিকে তখনও ধরে রাখে। এমন হাজার হাজার রাখলে প্রতি step-এ মেমরি বাড়ে।"
exercise:
  prompt: >
    `z = w * x`, `loss = (z - t) ** 2` graph-এর জন্য `backward` সম্পূর্ণ করুন। এটিকে `w` ও `x`-এর সাপেক্ষে loss-এর
    gradient ফেরত দিতে হবে (chain rule: dloss/dz = 2 * (z - t), তারপর গুণফলের local slope দিয়ে গুণ)। প্রোগ্রামটি
    w = 1.5, x = 2, t = 4-এর জন্য সেগুলো প্রিন্ট করে, তারপর শুধু `w`-তে 0.1 মাপের একটি gradient step-এ loss কতটা বদলায়
    তা দেখায়।
  hint: "z = w * x-এর w-এর সাপেক্ষে local slope হলো x, আর x-এর সাপেক্ষে w।"
---

## কেন এটা গুরুত্বপূর্ণ

বেশিরভাগ research কোড, open-weight LLM ও Hugging Face মডেল লেখা হয় PyTorch-এ। আপনি যদি মডেল মূলত API বা Ollama দিয়েই কল
করেন, তবুও কোনো মডেল fine-tune করার সময়, ধীর inference server debug করার সময় বা কোনো paper-এর উদাহরণ মানিয়ে নেওয়ার সময়
আপনাকে PyTorch পড়তে হবে। এর দুটি ভিত্তি হলো **tensor** (GPU-তে থাকতে পারে এমন n-মাত্রিক অ্যারে) এবং **autograd** (যে
ইঞ্জিন আপনার হয়ে সব gradient হিসাব করে)। ধারণাগুলো আপনি আগেই জানেন - অ্যারে ও shape array-thinking লেসন থেকে, backprop
neural network লেসনগুলো থেকে। এই লেসন সেগুলোকে PyTorch-এর হুবহু আচরণের সাথে জুড়ে দেয়, যে ডিফল্টগুলো মানুষকে হোঁচট
খাওয়ায় সেগুলোসহ।

## সহজ ব্যাখ্যা

**tensor** হলো PyTorch-এর অ্যারে। এর তিনটি বৈশিষ্ট্য আপনার সবসময় বলতে পারা উচিত:

* **shape** - যেমন `torch.Size([32, 10])`।
* **dtype** - float-এর ডিফল্ট `torch.float32` (NumPy-র ডিফল্ট float64); integer ও class label-এর জন্য `int64`; GPU-তে মেমরি
  বাঁচানো mixed precision-এর জন্য `float16`/`bfloat16`।
* **device** - `cpu`, `cuda` (NVIDIA GPU) বা `mps` (Apple silicon)। জড়িত সব tensor একই device-এ থাকলে তবেই অপারেশন চলে;
  `.to(device)` ডেটা সরায়।

**Autograd** একজন সতর্ক হিসাবরক্ষকের মতো কাজ করে। কোনো tensor-এ `requires_grad=True` থাকলে (মডেলের parameter-এ এটি
আপনাআপনি থাকে), তার উপর প্রতিটি অপারেশন একটি **computation graph**-এ লেখা হয়: "w আর x গুণ করে, তারপর b যোগ করে z তৈরি
হয়েছে"। আপনি `loss.backward()` কল করলে PyTorch সেই graph পেছন দিকে হাঁটে, প্রতি ধাপে chain rule প্রয়োগ করে এবং ফলাফল
প্রতিটি leaf-এর `.grad`-এ রাখে।

বাস্তবে তিনটি নিয়ম গুরুত্বপূর্ণ:

1. **Gradient জমতে থাকে।** `backward()` `.grad`-এ *যোগ* করে। এটি ইচ্ছাকৃত (কয়েকটি ছোট batch জুড়ে gradient accumulation
   করা যায়), তবে এর মানে প্রতি step-এর আগে `optimizer.zero_grad()` দিয়ে gradient পরিষ্কার করতেই হবে।
2. মেমরি বাঁচাতে **`backward()`-এর পর graph মুক্ত করে দেওয়া হয়।** একই graph-এ আবার `backward()` কল করলে error আসে, যদি না
   `retain_graph=True` দিয়ে থাকেন - যা খুব কমই লাগে।
3. **রেকর্ডিং মেমরি খায়।** evaluation, logging বা inference-এ `torch.no_grad()` (বা আরও কড়া `torch.inference_mode()`)
   ব্যবহার করুন, graph থেকে tensor আলাদা করতে `.detach()`, আর এক-এলিমেন্টের tensor-কে সাধারণ পাইথন সংখ্যা বানাতে `.item()`।

## বাস্তব জীবনের উপমা

একটি দোকান প্রতিটি চূড়ান্ত বিল কীভাবে তৈরি হলো তার খাতা রাখে: দাম গুণ পরিমাণ, যোগ VAT, বিয়োগ discount। মালিক যদি জিজ্ঞেস
করেন "চালের দাম 1 টাকা বেশি হলে বিল কত বদলাত?", হিসাবরক্ষক সবকিছু নতুন করে হিসাব না করে খাতা ধরে পেছনে যান - সেটিই
`backward()`। খাতার লাইনগুলো হলো graph। হিসাবরক্ষক যদি গতকালের উত্তর না মুছে তার *নিচে* নতুন উত্তর লিখতে থাকেন, মোট হিসাব
অর্থহীন হয়ে যায় - সেটিই `zero_grad()` ভুলে যাওয়া। আর ক্রেতাকে শুধু দাম দেখানোর সময় খাতা রাখার দরকারই নেই -
`torch.no_grad()`।

## কোড উদাহরণ

আসল PyTorch সংস্করণ (`pip install torch` লাগে, তাই এই sandbox-এ রান করা যায় না):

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

Autograd নিজে কোনো জাদু নয়। এখানে একই graph, chain rule হাতে লিখে, একটি সংখ্যাগত অনুমানের সাথে মিলিয়ে দেখা হলো - এই
কৌশলের নাম **gradient check**:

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

## ধাপে ধাপে বিশ্লেষণ

1. forward pass হিসাব করে `z = 1.1`, `y = 1.1` এবং `loss = 0.81`। PyTorch এই তিনটি অপারেশনের প্রতিটিকে graph-এর একটি node
   হিসেবে রেকর্ড করত।
2. `backward` শুরু হয় loss থেকে। `dloss/dy = 2 * (y - t) = -1.8`: `y` বাড়লে loss কমে।
3. `z > 0` হওয়ায় ReLU-র local slope 1, তাই `dloss/dz`-ও -1.8।
4. `z = w*x + b`-এর `w`-এর সাপেক্ষে slope হলো `x`, `x`-এর সাপেক্ষে `w`, আর `b`-এর সাপেক্ষে 1। এতে পাওয়া যায় -3.6, -0.9 ও
   -1.8 - PyTorch ব্লক যে `w.grad` ও `b.grad` প্রিন্ট করে ঠিক সেগুলো।
5. gradient check প্রতিটি ইনপুটকে দুই দিকে `h = 1e-6` করে নাড়ায় এবং loss-এর ঢাল মাপে। সংখ্যাগুলো মিলে যায়; হাতে লেখা
   backward function এভাবেই পরীক্ষা করা হয় (custom অপারেশনের জন্য PyTorch-এ `torch.autograd.gradcheck` আছে)।
6. পরিষ্কার না করে তিনবার backward কল করলে `w.grad` হয় -3.6, -7.2, -10.8। training loop-এ এর মানে প্রতি step আগের সব
   gradient-এর যোগফল ব্যবহার করে - এমন একটি বাগ যা আপনি PyTorch চ্যালেঞ্জে শিকার করবেন।
7. `w = -1` হলে `z` ঋণাত্মক, ReLU দেয় 0 এবং তার slope 0, তাই পেছনে কিছুই যায় না। প্রতিটি ইনপুটে এমন হলে neuron-টি "dead" হয়ে
   আর কখনো সেরে ওঠে না - যত্নশীল initialisation ও learning rate-এর একটি কারণ।

## আরেকটি উদাহরণ

প্রথম উদাহরণ দেখাল gradient জমতে থাকে, যা একটি ফাঁদের মতো লেগেছিল। ইচ্ছে করে ব্যবহার করলে এটি খুব কাজের হাতিয়ার:
**gradient accumulation** দিয়ে মেমরিতে না আঁটা "বড় batch"-এ train করা যায়, ছোট ছোট micro-batch process করে একবার update
দিয়ে।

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

এখানে নতুন যা আছে:

* প্রতিটি micro-batch একই accumulator-এ তার অংশ **যোগ** করে, আর মাঝখানে `w` বদলায় না।
* micro-batch-এর নয়, **পুরো** batch-এর সাইজ দিয়ে ভাগ করাতেই দুটি ফলাফল সমান হয়। প্রিন্ট হওয়া লাইনগুলো হলো
  `grad = -5.25`, তারপর `grad = -27.5`, এবং `full batch: -27.5 accumulated: -27.5`।
* update হয় একবার, শেষ micro-batch-এর পরে, তারপর gradient পরিষ্কার করা হয়: `new w: 1.875`।
* PyTorch-এ এটি হলো loop-এর ভেতরে `(loss / accumulation_steps).backward()`, আর প্রতি কয়েক iteration পর পর
  `optimizer.step()` ও `optimizer.zero_grad()`।

## সাধারণ ভুলগুলো

* **device মেশানো।** মডেল `cuda`-তে, batch `cpu`-তে -> "Expected all tensors to be on the same device"। দুটোকেই
  `.to(device)` দিয়ে সরান।
* **dtype মেশানো।** NumPy `float64` অ্যারে থেকে বানানো tensor `float32` মডেলের সাথে মিললে dtype error আসে। `.float()`
  ব্যবহার করুন বা `dtype=torch.float32` দিয়ে tensor বানান। `CrossEntropyLoss`-এর class label `int64` হতে হবে (`.long()`)।
* **সংখ্যার বদলে tensor log করা।** `losses.append(loss)` প্রতিটি graph জীবিত রাখে এবং প্রতি step-এ মেমরি বাড়ে।
  `losses.append(loss.item())` লিখুন।
* **graph-এর ভেতরে weight update করা।** `no_grad()`-এর বাইরে `w = w - lr * w.grad` একটি নতুন non-leaf tensor বানায় এবং পরের
  step ভেঙে দেয়। `torch.no_grad()`-এর ভেতরে in place update করুন, অথবা সোজা একটি optimizer ব্যবহার করুন।
* **খুব আগে NumPy-তে রূপান্তর।** GPU-তে থাকা বা `requires_grad=True` tensor-এ `tensor.numpy()` fail করে;
  `tensor.detach().cpu().numpy()` ব্যবহার করুন।
* **ধরে নেওয়া যে `.grad` নিজে থেকেই reset হয়।** হয় না। প্রতি step-এ zero করুন (optimizer `zero_grad()` দিয়ে এটি করে, যা
  PyTorch 2.x-এ ডিফল্টভাবে gradient-কে `None` করে)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **হাতে chain rule।** `z = 3 * x`, `loss = z ** 2`, `x = 2`। `dloss/dx` কত? *প্রত্যাশিত:* `36`।
2. **Accumulation।** `.grad` হলো `0`, আর আপনি zero না করে তিনবার `backward()` কল করলেন, প্রতিবার `1.5`। `.grad`-এ কী আছে?
   *প্রত্যাশিত:* `4.5`।
3. **একটি gradient যাচাই করুন।** কোড উদাহরণের দুই-দিকের সূত্র দিয়ে `h = 1e-6` নিয়ে `w = 2`-তে `f(w) = w ** 3`-এর ঢাল
   অনুমান করুন এবং 3 দশমিক ঘরে round করুন। *প্রত্যাশিত:* `12.0`।

হাতে লেখা gradient আর সংখ্যাগতটি না মিললে, একটি একটি node ধরে local slope যাচাই করুন।

## ছোট অ্যাসাইনমেন্ট

হাতে লেখা graph-টি বাড়িয়ে `loss = (relu(w1 * relu(w0 * x + b0) + b1) - t) ** 2` করুন - প্রতি layer-এ একটি neuron-ওয়ালা
দুই-layer নেটওয়ার্ক। চারটি parameter-এর জন্যই `backward` লিখুন, তারপর সংখ্যাগত পরীক্ষা দিয়ে প্রতিটি gradient যাচাই করুন।
শেষে `w0` ও `b0`-র এমন শুরুর মান খুঁজুন যা প্রথম neuron-কে dead করে, এবং নিশ্চিত করুন যে `w0` ও `b0`-র gradient ঠিক শূন্য হয়।

## সারসংক্ষেপ

* tensor = অ্যারে + shape + dtype (ডিফল্ট float32) + device; অপারেশনের জন্য device ও dtype মিলতে হবে।
* Autograd `requires_grad=True` tensor-এর অপারেশন রেকর্ড করে এবং `backward()` দিয়ে `.grad` পূরণ করে।
* Gradient জমতে থাকে - প্রতি step-এ পরিষ্কার করুন; `backward()`-এর পর graph মুক্ত হয়।
* gradient দরকার না হলে `torch.no_grad()` / `inference_mode()`, logging-এ `.item()`, আর NumPy-র আগে `.detach().cpu()`
  ব্যবহার করুন।
* হাতে লেখা gradient যাচাইয়ের প্রচলিত উপায় সংখ্যাগত gradient check।
