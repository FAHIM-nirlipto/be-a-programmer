---
title: "Generalise করতে পারে এমন deep network train করা: gradient, regularization, CNN ও RNN"
objectives:
  - vanishing ও exploding gradient এবং তাদের প্রচলিত সমাধান (ReLU, ভালো initialisation, normalisation, residual, clipping) ব্যাখ্যা করা।
  - dropout, weight decay ও early stopping দিয়ে overfitting কমানো, এবং কোনগুলো training ও evaluation-এ ভিন্ন আচরণ করে তা জানা।
  - batch normalisation কী করে এবং inference-এর সময় কেন running statistics ব্যবহার করে তা বর্ণনা করা।
  - convolutional ও recurrent network-এর মূল ধারণা এবং transformer কোথায় তাদের জায়গা নিয়েছে তা ব্যাখ্যা করা।
quiz:
  - question: training loss কমেই চলেছে, কিন্তু validation loss পাঁচ epoch আগে বাড়তে শুরু করেছে। কী হচ্ছে?
    options:
      - "Underfitting - মডেল খুব ছোট"
      - "Overfitting - মডেল training set মুখস্থ করছে; regularize করুন অথবা আগে থামুন"
      - "learning rate খুব কম"
      - "validation set খুব বড়"
    explanation: training ও validation loss-এর ব্যবধান বাড়তে থাকা overfitting-এর চিহ্ন। early stopping, dropout, weight decay বা বেশি ডেটা সাহায্য করে।
  - question: backprop প্রতি layer-এ একটি করে local slope গুণ করে। এটি কী প্রিন্ট করে?
    explanation: "0.25 ** 5 = 1/1024। মাত্র পাঁচটি sigmoid layer-এর পরেই প্রথম layer-এ পৌঁছানো gradient প্রায় হাজার গুণ ছোট - এটিই vanishing gradient সমস্যা।"
  - question: validation accuracy মাপার আগে model.eval() (বা framework-এর সমতুল্য) কল করতেই হবে কেন?
    options:
      - "এতে GPU দ্রুত চলে"
      - "এটি dropout বন্ধ করে এবং batch norm-কে running statistics ব্যবহার করায়, তাই prediction নির্ধারিত থাকে"
      - "এটি gradient মুছে ফেলে"
      - "এটি মডেলকে disk-এ save করে"
    explanation: Dropout ও batch norm training ও evaluation-এ ভিন্নভাবে আচরণ করে। eval mode ভুলে গেলে prediction হয় noisy এবং batch-নির্ভর।
  - question: p = 0.5 সহ inverted dropout 3.0 মানের একটি activation রেখে দিল। training-এর সময় এটি কোন মান পাঠায়?
    explanation: রেখে দেওয়া activation-গুলোকে training-এ 1/(1-p) দিয়ে গুণ করা হয়, যাতে তাদের প্রত্যাশিত মান evaluation mode-এর সাথে মেলে, যেখানে dropout কিছুই করে না।
  - question: কী কারণে convolutional layer ছবির জন্য উপযুক্ত?
    options:
      - "এটি প্রতিটি pixel-কে প্রতিটি neuron-এর সাথে যুক্ত করে"
      - "শেয়ার করা weight-সহ একটি ছোট kernel ছবির উপর সরতে থাকে, তাই একই pattern detector প্রতিটি অবস্থানে কাজ করে"
      - "এটি একটি একটি করে pixel ক্রমানুসারে process করে এবং একটি hidden state রাখে"
      - "এর কোনো training লাগে না"
    explanation: weight sharing ও locality-র কারণে dense layer-এর চেয়ে অনেক কম parameter লাগে এবং detection অবস্থান-নিরপেক্ষ হয়। ধাপে ধাপে hidden state পাঠানো বরং RNN-এর বর্ণনা।
  - question: এটি কী প্রিন্ট করে?
    explanation: "norm হলো 10, যা সীমা 5-এর বেশি, তাই প্রতিটি component 0.5 দিয়ে গুণ হয়। দিক বদলায় না।"
  - question: training loss ও validation loss দুটোই বেশি এবং প্রায় সমতল। প্রথমে কী চেষ্টা করা উচিত?
    options:
      - "আরও dropout যোগ করা"
      - "weight decay বাড়ানো"
      - "মডেলকে training data fit করতে সাহায্য করা: learning rate যাচাই করা, বড় মডেল নেওয়া বা বেশি সময় train করা"
      - "আরও আগে training থামানো"
    explanation: "এটি underfitting। regularization মডেলকে আরও বেঁধে ফেলে, তাই মডেল training data fit করতে পারার পরেই সেটি আসে।"
exercise:
  prompt: >
    early stopping বাস্তবায়ন করুন। `should_stop(val_losses, patience)`-কে ফেরত দিতে হবে সেই 1-ভিত্তিক epoch যেখানে
    training থামে (প্রথম সেই epoch যেখানে টানা `patience`টি epoch ধরে সেরা loss-এর কোনো উন্নতি হয়নি), অথবা training কখনো
    না থামলে `None`। প্রোগ্রামটি দুটি run-এর ফলাফল প্রিন্ট করে।
  hint: "loss < best হলেই waited কাউন্টার 0-তে reset করুন; নাহলে 1 যোগ করুন এবং patience-এ পৌঁছালে থামুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি deep network-কে *শেখানো* যুদ্ধের অর্ধেক; আগে না দেখা ডেটায় তাকে কাজ করানো বাকি অর্ধেক। আসল প্রজেক্টে দুটি ব্যর্থতাই
প্রধান। হয় gradient প্রথম দিকের layer-এ পৌঁছায় না (vanishing) বা বিস্ফোরিত হয় (exploding), ফলে training থমকে যায় বা `nan`
হয়ে যায়। নয়তো নেটওয়ার্ক training set নিখুঁতভাবে শেখে আর production-এ fail করে, কারণ সে generalise না করে মুখস্থ করেছে।
আধুনিক architecture - ResNet, LSTM, transformer - এমন সব উপাদান ধারণ করে যেগুলোর অস্তিত্বই এই দুই সমস্যার সাথে লড়ার জন্য।

## সহজ ব্যাখ্যা

**Vanishing ও exploding gradient।** Backpropagation প্রতি layer-এ একটি করে local slope গুণ করে। slope-গুলো 1-এর কম হলে
(sigmoid-এর slope সর্বোচ্চ 0.25) গুণফল শূন্যের দিকে ছোট হয় এবং প্রথম layer-গুলো শেখা বন্ধ করে। 1-এর বেশি হলে (বড় weight)
গুণফল বিস্ফোরিত হয়। সমাধান:

* **ReLU ধাঁচের activation** (ধনাত্মক ইনপুটে slope ঠিক 1)।
* **যত্নশীল initialisation** (ReLU-র জন্য He/Kaiming, tanh-এর জন্য Xavier/Glorot), যা প্রতি layer-এ signal-এর আকার স্থির
  রাখে।
* **Normalisation layer**, যা activation-কে যুক্তিসঙ্গত সীমায় রাখে।
* **Residual connection** (`out = x + layer(x)`), যা প্রতিটি layer-কে পাশ কাটিয়ে gradient-কে একটি shortcut দেয়।
* **Gradient clipping** - gradient norm-এ সীমা বেঁধে দেওয়া - বিস্ফোরণের বিরুদ্ধে; RNN ও LLM training-এ এটি মানসম্মত রীতি।

**Overfitting ও regularization।** সবসময় একটি **validation set** আলাদা করে রাখুন। training loss কমছে অথচ validation loss
বাড়ছে মানে মডেল মুখস্থ করছে। হাতিয়ারগুলো:

* **Dropout**: training-এর সময় `p` ভাগ activation এলোমেলোভাবে শূন্য করা হয়, যাতে কোনো neuron নির্দিষ্ট কোনো সঙ্গীর উপর
  নির্ভর করতে না পারে। evaluation-এ dropout কিছুই করে না। framework-গুলো *inverted* dropout ব্যবহার করে: training-এ রেখে
  দেওয়া মানগুলো `1/(1-p)` দিয়ে গুণ করা হয়, যাতে দুই mode-এ signal-এর গড় আকার একই থাকে।
* **Weight decay**: প্রতি ধাপে প্রতিটি weight সামান্য ছোট করা, যা সরল সমাধানকে প্রাধান্য দেয়। Adam-এর ক্ষেত্রে **AdamW**
  ব্যবহার করুন, যা decay-কে adaptive step থেকে আলাদা রাখে।
* **Early stopping**: validation loss-এর উপর নজর রাখুন; `patience` epoch ধরে উন্নতি না হলে থামুন এবং সেরা checkpoint ফিরিয়ে
  আনুন।
* **আরও (বা augmented) ডেটা** - প্রায়ই সবচেয়ে কার্যকর regularizer।

**Batch normalisation** বর্তমান mini-batch জুড়ে প্রতিটি feature-কে mean 0, variance 1-এ normalise করে, তারপর একটি শেখা
scale ও shift প্রয়োগ করে। এতে training দ্রুত হয় এবং learning rate-এর প্রতি সংবেদনশীলতা কমে। যেহেতু একটি মাত্র prediction-এর
কোনো "batch" নেই, layer-টি training-এর সময় mean ও variance-এর **running average** রাখে এবং evaluation-এ সেটিই ব্যবহার করে।
Transformer এর বদলে **LayerNorm** ব্যবহার করে, যা প্রতিটি উদাহরণের feature-গুলোর উপর normalise করে এবং তাই batch-এর উপর
একেবারেই নির্ভর করে না।

**CNN ও RNN।** একটি **convolutional** layer ছোট একটি kernel (ধরুন 3x3) ছবির উপর সরায় এবং সবখানে একই weight পুনর্ব্যবহার
করে: এমন একটি edge detector যা যেকোনো কোণে কাজ করে। এগুলো স্তরে স্তরে সাজালে তৈরি হয় edge -> texture -> অংশ -> বস্তু। একটি
**recurrent** network একটি sequence এক ধাপ করে পড়ে এবং স্মৃতি হিসেবে একটি **hidden state** সামনে বয়ে নিয়ে যায়। সাধারণ
RNN লম্বা sequence-এ vanishing gradient-এ খুব ভোগে; LSTM ও GRU তা সামলাতে gate যোগ করে। ভাষার কাজে transformer RNN-এর
জায়গা নিয়েছে, কারণ attention একসাথে সমান্তরালভাবে সব অবস্থান দেখে - তবে vision ও audio-তে CNN এখনো প্রচলিত।

## বাস্তব জীবনের উপমা

টুর্নামেন্টের প্রস্তুতি নেওয়া একটি ক্রিকেট দল। কোচ যদি খেলোয়াড়দের কেবল একই তিনজন বোলারের বিরুদ্ধে অনুশীলন করান, তারা
সেই বোলারদের "মুখস্থ" করে ফেলে এবং নতুন বোলারের সামনে ভেঙে পড়ে - **overfitting**। অনুশীলন ম্যাচে এলোমেলোভাবে কিছু
খেলোয়াড়কে বসিয়ে রাখলে সবাইকে যেকোনো ভূমিকা সামলাতে শিখতে হয় - **dropout**। অদেখা দলের বিরুদ্ধে অনুশীলন ম্যাচ হলো
**validation set**, আর সেগুলোতে ফলাফলের উন্নতি থেমে গেলে কোচ ক্যাম্প বন্ধ করেন - **early stopping**। খেলোয়াড় থেকে
খেলোয়াড়ে যাওয়া বার্তার লম্বা শিকল, যা প্রতিবার আরও ক্ষীণ হয়, তা হলো **vanishing gradient**; যে অধিনায়ক প্রত্যেকের সাথে
সরাসরি কথা বলেন, তিনি একটি **residual connection**।

## কোড উদাহরণ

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

## ধাপে ধাপে বিশ্লেষণ

1. sigmoid-এর সেরা অবস্থাতেও (slope 0.25) 10টি layer gradient-কে প্রায় দশ লক্ষ ভাগের এক ভাগে এবং 30টি layer প্রায়
   1e-18-এ নামিয়ে আনে। সক্রিয় unit-এর জন্য ReLU-র শিকল 1.0-তেই থাকে। এ কারণেই ReLU deep network-কে ব্যবহারযোগ্য করেছে।
2. training-এ dropout চারটি activation-এর দুটিকে শূন্য করেছে এবং টিকে থাকা দুটিকে দ্বিগুণ করেছে (`p = 0.5`)। evaluation-এ
   এটি ইনপুট অপরিবর্তিত ফেরত দেয়। seed করা generator দিয়ে "এলোমেলো" বাছাইটি পুনরুৎপাদনযোগ্য হয় - আপনার experiment সবসময়
   seed করুন।
3. batch norm `[10, 20, 30, 40]`-কে 0-কেন্দ্রিক, unit variance-এর মানে রূপান্তর করেছে। শেখা `gamma` ও `beta` (এখানে 1 ও 0)
   দরকার হলে নেটওয়ার্ককে normalisation উল্টে দিতে দেয়।
4. `patience = 2`-সহ early stopping epoch 6-এ থেমে epoch 4 ফিরিয়ে এনেছে। লক্ষ্য করুন, epoch 7 সামান্য ভালো হতো: patience
   হলো নষ্ট compute আর হাতছাড়া উন্নতির মধ্যে একটি আপস।
5. এখানে weight decay প্রতি ধাপে weight-কে 0.1 % ছোট করে (`lr * wd = 0.001`)। হাজার হাজার ধাপে সেই টান weight-কে ছোট রাখে,
   যদি না ডেটা বারবার তাকে উপরে ঠেলে।
6. signal যেখানে লাফিয়ে ওঠে সেখানে convolution দেয় `5`, যেখানে পড়ে যায় সেখানে `-5` - মাত্র দুটি শেয়ার করা weight দিয়ে
   তৈরি একটি edge detector। 2D ছবির kernel একইভাবে দুই দিকে কাজ করে।
7. একটি মাত্র ইনপুটের পর RNN state লাফিয়ে 0.762 হয়, তারপর প্রতি ধাপে প্রায় অর্ধেক করে মিলিয়ে যায় - সাধারণ RNN কেন দূরের
   তথ্য ভুলে যায় তার ছোট্ট একটি ছবি।

## আরেকটি উদাহরণ

প্রথম উদাহরণ দেখাল gradient *কেন* বিস্ফোরিত হয় বা মিলিয়ে যায়। এবার বিস্ফোরণের প্রচলিত প্রতিকার, **global norm ধরে gradient
clipping**, লিখে দেখা যাক। gradient ভেক্টর একটি সীমার চেয়ে লম্বা হলে পুরো ভেক্টরকে ছোট করা হয়, তাই তার দিক একই থাকে।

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

এখানে নতুন যা আছে:

* ছোট gradient **অপরিবর্তিত** থেকে যায়: `normal: norm 0.5 -> 0.5, grads [0.3, -0.4]`।
* spike-টি 100 গুণ বড়, তবু বের হয় `spike: norm 50.0 -> 1.0, grads [0.6, -0.8]` হিসেবে: একই দিক, নিরাপদ দৈর্ঘ্য।
* প্রতিটি মান আলাদা করে `[-1, 1]`-এ clip করলে পাওয়া যেত `[1, -1]`, যা **দিক বদলে দেয়**।
* clipping `nan` সারাতে পারে না। `math.isfinite` পরীক্ষাটি প্রিন্ট করে `broken: skip this update, norm is nan`; আসল
  training-এ `nan` বারবার ফিরে এলে তার উৎস খুঁজে বের করতেই হবে।

## সাধারণ ভুলগুলো

* **training mode-এ evaluate করা।** dropout চালু থেকে যায় এবং batch norm বর্তমান batch ব্যবহার করে, ফলে accuracy ওঠানামা করে
  এবং একক উদাহরণের prediction অর্থহীন হতে পারে। evaluation mode-এ যান (PyTorch-এ `model.eval()`)।
* **batch norm-এর সাথে খুব ছোট batch।** 2-এর batch-এ batch statistics অত্যন্ত noisy। বড় batch নিন, অথবা GroupNorm/LayerNorm।
* **test set দিয়ে tuning।** hyperparameter বাছুন শুধু validation set দিয়ে; test set ছোঁবেন একবার, একেবারে শেষে।
* **training loss দেখে থামা।** early stopping-কে *validation* loss দেখতে হবে; training loss প্রায় সবসময়ই কমতে থাকে।
* **underfit করা মডেলে regularization যোগ করা।** training loss নিজেই বেশি হলে dropout ও weight decay অবস্থা আরও খারাপ করে।
  আগে মডেলকে fit করান, তারপর regularize করুন।
* **`nan` উপেক্ষা করা।** exploding gradient প্রায়ই একটি spike-এর কয়েক ধাপ পরে `loss: nan` হিসেবে দেখা দেয়। learning rate
  যাচাই করুন, gradient clip করুন, এবং shift ছাড়া `exp` বা `log(0)`-এর মতো অস্থিতিশীল অপারেশন খুঁজুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **ছোট হতে থাকা গুণফল।** 1.0-কে 10টি layer-এর জন্য `0.5` slope দিয়ে গুণ করুন। *প্রত্যাশিত:* `0.0009765625`।
2. **dropout scale।** `p = 0.2` হলে রেখে দেওয়া `4.0` মানের activation training-এ এবং evaluation-এ কোন মান পাঠায়?
   *প্রত্যাশিত:* training-এ `5.0`, evaluation-এ `4.0`।
3. **হাতে early stopping।** validation loss `[0.8, 0.6, 0.61, 0.62, 0.5]` এবং `patience = 2`। কোন epoch-এ training থামে
   এবং কোন epoch ফিরিয়ে আনা হয়? *প্রত্যাশিত:* epoch 4-এ থামে, epoch 2 ফিরিয়ে আনে; epoch 5-এর ভালো loss-টি কখনো দেখা হয় না।

প্রতিটি অনুশীলনের জন্য এক বাক্যে বলুন কৌশলটি কোন সমস্যার সাথে লড়ছে।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণ ব্যবহার করে: (1) dropout rate `0.25` করুন এবং একই `rng` দিয়ে training-mode লাইনটি 1,000 বার চালিয়ে আউটপুটগুলোর
গড় নিন - নিশ্চিত করুন যে গড়টি ইনপুটের কাছাকাছি, এবং ব্যাখ্যা করুন কেন `1/(1-p)` scaling-এর উদ্দেশ্যই এটি; (2)
`patience = 3` দিয়ে early stopping আবার চালান এবং কোন epoch ফিরিয়ে আনা হলো লিখে রাখুন; (3) 3-চওড়া এমন একটি kernel
design করুন যা *peak* (low-high-low) ধরে, এবং `[0, 0, 4, 0, 0, 4, 4, 4]`-এর উপর পরীক্ষা করুন।

## সারসংক্ষেপ

* gradient হলো প্রতি-layer slope-এর গুণফল; ReLU ধাঁচের activation, ভালো initialisation, normalisation, residual connection
  ও clipping না থাকলে গভীরতার সাথে এগুলো মিলিয়ে যায় বা বিস্ফোরিত হয়।
* train/validation ব্যবধান হিসেবে overfitting ধরা পড়ে। Dropout, weight decay (AdamW), early stopping ও বেশি ডেটা এর সাথে
  লড়ে।
* Dropout ও batch norm training ও evaluation-এ ভিন্নভাবে আচরণ করে - mode ঠিকভাবে বদলান।
* CNN ছোট kernel সব অবস্থানে শেয়ার করে; RNN সময়ের ভেতর দিয়ে hidden state বয়ে নেয়; ভাষার কাজে transformer সব অবস্থানে
  সমান্তরালে attend করে RNN-এর জায়গা নিয়েছে।
