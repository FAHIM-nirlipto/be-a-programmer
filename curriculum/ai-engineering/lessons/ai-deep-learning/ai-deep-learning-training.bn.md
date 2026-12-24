---
title: "Deep Learning: activation, loss এবং optimizer"
objectives:
  - গভীরতা কীভাবে নেটওয়ার্ককে হাতে বানানো feature-এর বদলে স্তরে স্তরে representation শিখতে দেয় তা ব্যাখ্যা করা।
  - কাজের সাথে মানানসই activation function ও loss (MSE বা cross-entropy) বেছে নেওয়া।
  - softmax ও cross-entropy সংখ্যাগতভাবে স্থিতিশীল উপায়ে হিসাব করা।
  - SGD, momentum ও Adam তুলনা করা, এবং batch size, step ও epoch ব্যাখ্যা করা।
quiz:
  - question: একটি মডেলকে প্রতিটি ছবির জন্য 5টি category-র ঠিক একটি বাছতে হবে। কোন output layer ও loss সবচেয়ে মানানসই?
    options:
      - "ReLU-সহ 5টি আউটপুট, mean squared error"
      - "5টি কাঁচা score (logits), softmax, cross-entropy"
      - "sigmoid-সহ 1টি আউটপুট, mean squared error"
      - "কোনো loss function ছাড়া 5টি আউটপুট"
    explanation: "single-label classification: logits -> softmax একটি probability distribution দেয়, আর cross-entropy সঠিক class-এ কম probability দিলে শাস্তি দেয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "সমান logit মানে সমান probability। সঠিক class-এর cross-entropy হলো -ln(0.5) = ln 2, প্রায় 0.693 - দুই class-এর মধ্যে আন্দাজ করা মডেলের loss।"
  - question: softmax-এ exp কল করার আগে আমরা max(logits) বিয়োগ করি কেন?
    options:
      - "এতে probability-গুলোর যোগফল 1 হয়"
      - "এতে কোন class জিতবে তা বদলে যায়"
      - "এতে হুবহু একই probability পাওয়া যায়, তবে বড় logit-এ exp overflow করে না"
      - "শুধু ঋণাত্মক logit-এর জন্য এটি দরকার"
    explanation: "যেকোনো ধ্রুবক c-এর জন্য softmax(z - c) = softmax(z)। c = max(z) নিলে সবচেয়ে বড় exponent হয় exp(0) = 1, তাই কিছুই overflow করে না।"
  - question: "আপনার 10,000টি training example এবং batch size 100। 3 epoch-এ কয়টি optimizer step হয়?"
    options:
      - "3"
      - "100"
      - "300"
      - "30,000"
    explanation: "এক epoch = 10,000 / 100 = 100 batch = 100 step। তিন epoch = 300 step।"
  - question: Adam-এ sqrt(v_hat) দিয়ে ভাগ করার উদ্দেশ্য কী?
    options:
      - "প্রতিটি parameter-কে নিজস্ব step size দেওয়া, যাতে বড় বা noisy gradient-এর parameter-এর step ছোট হয়"
      - "প্রতি ধাপে learning rate বাড়ানো"
      - "gradient-এর প্রয়োজন দূর করা"
      - "L2 regularization যোগ করা"
    explanation: v প্রতিটি parameter-এর বর্গ-gradient-এর গড় ধরে রাখে। তার বর্গমূল দিয়ে ভাগ করলে update normalise হয়, তাই gradient-এর মাপ যা-ই হোক প্রতিটি parameter প্রতি ধাপে মোটামুটি lr পরিমাণ সরে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "lr = 0.5 হলে প্রথম update হয় 10 - 0.5 * 20 = 0, যা w^2-এর minimum। তখন gradient 0, তাই w 0.0-তেই থাকে।"
  - question: একটি নতুন 4-class মডেলের প্রথম loss প্রিন্ট হলো প্রায় 9। সমানভাবে আন্দাজ করা মডেলের loss হতো প্রায় 1.39। এটি কী ইঙ্গিত করে?
    options:
      - "training ইতিমধ্যে সফল হয়েছে"
      - "মডেল শুরুতেই আত্মবিশ্বাসের সাথে ভুল করছে, তাই initialisation, label ও ইনপুটের scale যাচাই করুন"
      - "loss হিসাব করার জন্য batch size খুব ছোট"
      - "cross-entropy 1-এর বেশি হতে পারে না, তাই সংখ্যাটি round করা"
    explanation: "cross-entropy হলো -log(সঠিক class-এর probability)। ln(4)-এর অনেক উপরের মান মানে মডেল সঠিক উত্তরে খুব কম probability দিচ্ছে, যা সাধারণত বাগ বা বেমানান scale-এর মান নির্দেশ করে।"
exercise:
  prompt: >
    `momentum_step` সম্পূর্ণ করুন যাতে এটি momentum-সহ SGD প্রয়োগ করে: প্রথমে `v = beta * v + g`, তারপর
    `w = w - lr * v`। এটি নতুন `(w, v)` ফেরত দেয়। প্রোগ্রামটি lr 0.1 ও beta 0.9 দিয়ে 1.0, 1.0, 1.0 gradient-এর
    উপর তিনটি step চালায় এবং প্রতি step-এর পর weight প্রিন্ট করে।
  hint: "gradient একই দিকে থাকলে velocity বাড়ে 1.0 -> 1.9 -> 2.71; প্রতিবার lr * v বিয়োগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

neural network-এর মৌলিক লেসনে আপনি একটি মাত্র neuron train করেছেন এবং backpropagation-কে "পেছন দিকে প্রয়োগ করা chain rule"
হিসেবে দেখেছেন। আসল মডেল ডজন থেকে শত শত layer সাজায়, আর সেগুলোকে train করানো মূলত engineering: সঠিক activation, সঠিক
loss, সঠিক optimizer আর এমন একটি learning rate বেছে নেওয়া যা হামাগুড়িও দেয় না, বিস্ফোরিতও হয় না। রাত 3টায় training run যখন
`loss: nan` প্রিন্ট করে, তখন এই knob-গুলোই আপনি যাচাই করেন। কোনো model card-এ যখন পড়েন "trained with AdamW, lr 3e-4,
batch 256, cross-entropy loss", এই লেসনই সেই বাক্যটিকে অর্থপূর্ণ করে।

## সহজ ব্যাখ্যা

**গভীরতা ও representation learning।** পুরনো machine learning-এ মানুষকে feature design করতে হতো ("বিস্ময়বোধক চিহ্ন গোনো",
"edge খোঁজো")। deep network নিজেই feature শেখে, এক layer আগেরটির উপর গড়ে ওঠে। একটি image মডেলে প্রথম layer edge-এ সাড়া
দেয়, পরেরটি কোণা ও texture-এ, আরও পরেরগুলো চোখ ও চাকায়, আর শেষেরটি "cat" বা "car"-এ। প্রতিটি layer ইনপুটকে এমন রূপে
আবার বর্ণনা করে যাতে পরের layer-এর কাজ সহজ হয়।

**Activation** বাঁক যোগ করে। non-linear activation ছাড়া দশটি সাজানো layer গুটিয়ে একটি বড় linear function হয়ে যায়।
**ReLU** (`max(0, z)`) hidden layer-এর ডিফল্ট: সস্তা, আর ধনাত্মক ইনপুটে slope ঠিক 1। **Sigmoid** মানকে 0..1-এ আনে এবং একটি
মাত্র হ্যাঁ/না আউটপুটের জন্য মানায়। **Tanh** আনে -1..1-এ। **GELU**, ReLU-র মসৃণ এক আত্মীয়, transformer-এ প্রচলিত মান।

**Loss** "কতটা ভুল"-কে একটি সংখ্যায় রূপ দেয়:

* সংখ্যা অনুমানের (দাম, তাপমাত্রা) জন্য **Mean squared error (MSE)**: `(pred - target)^2`-এর গড়।
* classification-এর জন্য **Cross-entropy**। নেটওয়ার্ক **logits** নামের কাঁচা score দেয়; **softmax** সেগুলোকে যোগফল 1-ওয়ালা
  probability-তে রূপান্তর করে; loss হলো `-log(সঠিক class-এর probability)`। আত্মবিশ্বাসী ও সঠিক হলে খরচ প্রায় 0;
  আত্মবিশ্বাসী ও ভুল হলে খরচ অনেক।

**Optimizer** ঠিক করে backprop-এর হিসাব করা gradient কীভাবে ব্যবহার হবে:

* **SGD**: `w -= lr * g`। সরল; step হয় gradient-এর সমানুপাতিক।
* **Momentum**: একটি চলমান velocity `v = beta * v + g` রাখে, তাই ধারাবাহিক দিকগুলো গতি পায় আর আঁকাবাঁকা নড়াচড়া কাটাকাটি
  হয়ে যায়, ঢালু দিয়ে গড়ানো বলের মতো।
* **Adam**: প্রতিটি parameter-এর জন্য gradient (`m`) ও বর্গ-gradient-এর (`v`) চলমান গড় রাখে, শুরুর bias সংশোধন করে, এবং
  `lr * m_hat / (sqrt(v_hat) + eps)` পরিমাণ সরে। কার্যত প্রতিটি parameter নিজস্ব learning rate পায়। Adam (এবং **AdamW**,
  যা weight decay সঠিকভাবে প্রয়োগ করে) transformer-এর প্রচলিত ডিফল্ট।

**Batch, step ও epoch।** gradient হিসাব হয় example-এর একটি **mini-batch**-এর উপর (ধরুন 32), একটি example বা পুরো ডেটাসেটের
উপর নয়। একটি update হলো একটি **step**; ডেটার উপর একবার পুরো ঘোরা একটি **epoch**। বড় batch মসৃণ gradient ও GPU-র ভালো
ব্যবহার দেয়, তবে বেশি মেমরি এবং প্রায়ই বড় learning rate লাগে।

## বাস্তব জীবনের উপমা

একজন গুরুর কাছে বিরিয়ানি রান্না শেখা। প্রতিবার চেখে দেখা একটি mini-batch: কয়েক চামচ, পুরো হাঁড়ি নয়। গুরুর মন্তব্য ("লবণ
বেশি") হলো loss। SGD হলো যতটা নোনতা তার সমানুপাতে লবণ কমানো-বাড়ানো। Momentum এমন রাঁধুনি যিনি শেষ কয়েকবারের চাখা মনে রাখেন
এবং এক চামচে অতিরিক্ত প্রতিক্রিয়া না দেখিয়ে একই দিকে সমন্বয় চালিয়ে যান। Adam এমন রাঁধুনি যিনি প্রতিটি মসলার আলাদা নোট
রাখেন - লবণে সবসময় অনেক ওঠানামা, তাই অল্প অল্প বদলাও; এলাচ ধারাবাহিক, তাই তাতে ভরসা করো - এবং প্রতিটি মসলা তার নিজের
গতিতে সমন্বয় করেন।

## কোড উদাহরণ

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

## ধাপে ধাপে বিশ্লেষণ

1. `relu` ধনাত্মক মান যেমন আছে পাঠায় আর ঋণাত্মককে শূন্য করে। sigmoid লাইনটি তার slope প্রিন্ট করে: `z = 0`-তে 0.25, কিন্তু
   `z = 6`-এ মাত্র 0.0025। saturated sigmoid পেছনে প্রায় কোনো gradient-ই পাঠায় না - পরের লেসনের জন্য এটি মনে রাখুন।
2. `softmax([2.0, 1.0, 0.1])` দেয় প্রায় `[0.659, 0.242, 0.099]`। সবচেয়ে বড় logit জেতে, তবে অন্যরাও কিছু probability রাখে।
3. আসল class 0 হলে (মডেলের পছন্দ) cross-entropy প্রায় 0.417, আর class 2 হলে 2.317 (মডেল তাকে মাত্র 10 % দিয়েছিল)। loss
   সরাসরি বিস্ময়ের পরিমাণ মাপে।
4. `cross_entropy` কখনো probability হিসাবই করে না। এটি **log-sum-exp trick** ব্যবহার করে:
   `log(sum(exp(z))) = m + log(sum(exp(z - m)))`। max বিয়োগ করলে প্রতিটি `exp` 1 বা তার নিচে থাকে, তাই 1000-এর logit-ও
   ঠিকমতো চলে; সরল `math.exp(1000)` পাইথনে `OverflowError` দেয় আর NumPy/PyTorch-এ `inf`। এ কারণেই PyTorch-এর
   `nn.CrossEntropyLoss` probability নয়, কাঁচা logits নেয়।
5. optimizer-দের দৌড়ে একটি খেলনা loss ব্যবহার হয়েছে যার minimum `w = 3`-এ। lr 0.1-এর SGD মসৃণভাবে converge করে। Momentum
   4.7 পর্যন্ত **overshoot** করে আবার ফিরে আসে - এই সরল বাটির আকারে জমে ওঠা velocity একটি অসুবিধা। gradient যত বড়ই হোক,
   Adam শুরুতে প্রতি ধাপে প্রায় `lr` পরিমাণ সরে, তাই শুধু 3 একক পথ যেতেই তার প্রায় 30টি step লাগে।
6. দৌড়ের শিক্ষা: কোনো optimizer সব জায়গায় সেরা নয়। আসল deep network-এর লম্বা, সরু, noisy উপত্যকায়, যেখানে সাধারণ SGD
   আঁকাবাঁকা চলে, momentum ও Adam উজ্জ্বল। optimizer বাছাইয়ের মতোই learning rate গুরুত্বপূর্ণ, বরং বেশি।

## আরেকটি উদাহরণ

প্রথম উদাহরণ একটি সংখ্যার খেলনা ফাংশন minimise করেছিল। এবার একটি সত্যিকারের **mini-batch training loop**: MSE loss দিয়ে
আটটি বিন্দুতে একটি রেখা `y = w*x + b` fit করুন, আর step ও epoch গুনুন।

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

এখানে নতুন যা আছে:

* প্রতিটি update 4টির একটি **mini-batch** ব্যবহার করে, তাই 8টি বিন্দুর উপর এক epoch মানে 2টি step। প্রিন্ট হওয়া step সংখ্যা
  2, 20 এবং 120।
* gradient হলো batch-এর উপর **গড়**, তাই batch size বদলালেও learning rate-এর অর্থ একই থাকে।
* প্রতি epoch-এ ডেটা **shuffle** হয়, তাই batch-এ সবসময় একই জোড়া থাকে না। seed করা generator রানটিকে পুনরাবৃত্তিযোগ্য রাখে।
* loss শূন্যের দিকে নামে এবং শেষ লাইনটি `w=2.00 b=1.00`, যে রেখা থেকে ডেটা তৈরি হয়েছিল।
* আসল ডেটা noisy, তাই সেখানে loss শূন্যের উপরে কোথাও এসে সমান হয়ে যায়।

## সাধারণ ভুলগুলো

* **softmax দুবার প্রয়োগ করা।** `nn.CrossEntropyLoss` (এবং `from_logits=True` সহ `tf.keras`) নিজেই log-softmax প্রয়োগ
  করে। তাকে probability দিলে gradient চ্যাপ্টা হয়ে যায় এবং training থমকে যায়।
* **classification-এ MSE।** softmax/sigmoid আউটপুটের সাথে এটি খারাপ কাজ করে, কারণ মডেল আত্মবিশ্বাসের সাথে ভুল হলে gradient
  মিলিয়ে যায়। class-এর জন্য cross-entropy, সংখ্যার জন্য MSE (বা MAE) ব্যবহার করুন।
* **layer-এর মাঝে activation না দেওয়া।** পরপর দুটি linear layer একটি linear layer-এর সমান; বাড়তি গভীরতা নষ্ট হয়।
* **চোখ বুজে learning rate নকল করা।** Adam-এর প্রচলিত ডিফল্ট `1e-3`; SGD-র প্রায়ই `1e-2` থেকে `1e-1` লাগে। loss
  বিস্ফোরিত হয়ে `nan` হওয়ার সবচেয়ে সাধারণ কারণ হলো 10 গুণ বড় rate।
* **epoch ও step গুলিয়ে ফেলা।** schedule ও log প্রায়ই step গোনে। batch size 32 এবং 3,200 example হলে "1,000 step" মানে
  10 epoch।
* **Adam-এর bias correction ভুলে যাওয়া** (হাতে লিখলে): এটি ছাড়া প্রথম step-গুলো অনেক ছোট হয়, কারণ `m` ও `v` শূন্য থেকে
  শুরু হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে অনুমান করুন, তারপর রান করুন।

1. **step গুনুন।** 5,000টি example এবং batch size 64, শেষের অসম্পূর্ণ batch রাখা হবে। এক epoch-এ কয়টি step?
   *প্রত্যাশিত:* `79`।
2. **একটি SGD step।** `loss = (w - 3)^2`-এর জন্য `w = 0` থেকে `lr = 0.25` দিয়ে শুরু করুন। এক step পর এবং দুই step পর `w`
   কত? *প্রত্যাশিত:* `1.5`, তারপর `2.25`।
3. **আন্দাজের cross-entropy।** একটি মডেল 10টি class-কেই একই logit দেয়। কোড উদাহরণের `cross_entropy` কী ফেরত দেবে?
   *প্রত্যাশিত:* প্রায় `2.303`, অর্থাৎ `ln 10`।

অনুশীলন 3 আসল প্রজেক্টে একটি কাজের পরীক্ষা: একটি নতুন 10-class মডেলের শুরুর loss এই মানের কাছাকাছি হওয়া উচিত।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণে: (1) SGD-র learning rate `1.1` করুন এবং আউটপুট ব্যাখ্যা করুন; (2) এই loss-এ যে সবচেয়ে বড় learning rate-এ SGD
এখনো converge করে তা খুঁজুন (ইঙ্গিত: 1.0-এর আশপাশের মান চেষ্টা করুন); (3) চতুর্থ একটি optimizer যোগ করুন, **RMSProp**
(`m` গড় ও bias correction ছাড়া Adam), এবং 20 step-এ তুলনা করুন। প্রতিটি ফলাফলের জন্য একটি বাক্য লিখুন।

## সারসংক্ষেপ

* গভীরতা নেটওয়ার্ককে layer ধরে ধরে নিজের feature শিখতে দেয়; non-linear activation-ই গভীরতাকে কাজে লাগায়।
* hidden layer-এ ReLU (বা GELU); একটি হ্যাঁ/না আউটপুটে sigmoid; অনেকের মধ্যে একটি বাছতে softmax।
* সংখ্যার জন্য MSE, class-এর জন্য cross-entropy; logits থেকে log-sum-exp trick দিয়ে cross-entropy হিসাব করুন।
* SGD gradient ধরে step নেয়, momentum velocity যোগ করে, Adam প্রতি parameter-এ step size মানিয়ে নেয়।
* একটি step একটি mini-batch ব্যবহার করে; একটি epoch ডেটার উপর পুরো একবার ঘোরা; সবার আগে learning rate tune করুন।
