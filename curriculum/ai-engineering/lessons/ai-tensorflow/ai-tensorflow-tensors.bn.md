---
title: "TensorFlow-এর মূল কথা: tensor, eager execution এবং GradientTape"
objectives:
  - rank, shape ও dtype দিয়ে tensor কী তা ব্যাখ্যা করা, এবং tf.Variable থেকে এটি কীভাবে আলাদা তা বলা।
  - TensorFlow 2.x-এর eager execution এবং তার উপর tf.function কী যোগ করে তা বর্ণনা করা।
  - tf.GradientTape দিয়ে gradient হিসাব করা এবং হাতে একটি gradient descent step প্রয়োগ করা।
  - নতুনদের চিরচেনা ভুল - dtype mismatch, None gradient ও shape-এর চমক - এড়ানো।
quiz:
  - question: TensorFlow 2.x-এ "eager execution" মানে কী?
    options:
      - "সাধারণ পাইথন কোডের মতো অপারেশন সাথে সাথে চলে এবং বাস্তব মান ফেরত দেয়"
      - "কোনো লাইন চলার আগে TensorFlow পুরো প্রোগ্রাম compile করে"
      - "GPU থাকলে training সবসময় সেটি ব্যবহার করে"
      - "প্রতিটি tensor-এর gradient আপনাআপনি হিসাব হয়"
    explanation: TF 2.0 থেকে eager mode ডিফল্ট। ফলাফল সাথে সাথেই প্রিন্ট করতে পারেন; graph নিতে হয় tf.function দিয়ে, ইচ্ছা করে।
  - question: এই helper-টি nested list থেকে tensor-এর shape পড়ার অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: তিন সংখ্যার দুটি রো হলো (2, 3) shape-এর rank-2 tensor। একটি সাধারণ সংখ্যা হলো scalar - rank 0, shape ()।
  - question: "tf.constant(1) + tf.constant(1.5) চালালে কী হয়?"
    options:
      - "এটি 2.5 ফেরত দেয়"
      - "int জিতে যায় বলে এটি 2 ফেরত দেয়"
      - "error দেয়, কারণ cast ছাড়া int32 ও float32 tensor যোগ করা যায় না"
      - "একটি পাইথন float ফেরত দেয়"
    explanation: TensorFlow চুপচাপ dtype promote করে না। আগে tf.cast(x, tf.float32) দিয়ে cast করুন, অথবা দুটোই float হিসেবে বানান।
  - question: "tape.gradient(loss, w) None ফেরত দিল। সবচেয়ে সম্ভাব্য কারণ কোনটি?"
    options:
      - "learning rate খুব ছোট"
      - "loss হিসাব হয়েছে `with tf.GradientTape()` ব্লকের বাইরে, অথবা w একটি সাধারণ tensor যা কখনো watch করা হয়নি"
      - "GPU-র মেমরি শেষ"
      - "প্রথম step-এ gradient সবসময় None থাকে"
    explanation: tape শুধু তার ব্লকের ভেতরের অপারেশন রেকর্ড করে; tf.Variable অবজেক্ট আপনাআপনি watch করে, কিন্তু সাধারণ tensor শুধু tape.watch(t)-এর পরে।
  - question: "loss হলো (w * x - y) ** 2। w-এর সাপেক্ষে এর gradient 2 * (w * x - y) * x। এটি কী প্রিন্ট করে?"
    explanation: "w * x - y হলো -3.0, তাই gradient 2 * -3.0 * 2.0 = -12.0। ঋণাত্মক gradient মানে w বাড়ালে loss কমে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রথম list-টি reduce_sum(axis=0) যা দেয় (প্রতি কলামে একটি যোগফল), দ্বিতীয়টি axis=1 (প্রতি রো-তে একটি যোগফল)।"
  - question: মডেলের weight tf.constant-এ না রেখে tf.Variable-এ রাখা হয় কেন?
    options:
      - "constant float32 মান রাখতে পারে না"
      - "training-কে মানগুলো in place বদলাতে হয়, আর tape trainable variable আপনাআপনি watch করে"
      - "variable শুধু GPU-তে চলে"
      - "constant-এর দুইয়ের বেশি dimension হতে পারে না"
    explanation: "tensor অপরিবর্তনীয়। Variable এমন state রাখে যা optimizer assign অপারেশন দিয়ে update করে, আর GradientTape আলাদা watch() ছাড়াই সেটি রেকর্ড করে।"
exercise:
  prompt: >
    `tf.GradientTape` আপনার হয়ে যে হিসাবটি করে, এটি তাই, হাতে লেখা। `gradients(w, b, xs, ys)` সম্পূর্ণ করুন যাতে এটি
    `pred = w * x + b` মডেলের mean squared error-এর জন্য `(dw, db)` ফেরত দেয়। প্রতিটি example-এর error হলো `pred - y`;
    `dw` হলো `2 * error * x`-এর গড় এবং `db` হলো `2 * error`-এর গড়। প্রোগ্রামটি দুটি gradient প্রিন্ট করে, তারপর learning
    rate 0.1-এর একটি step-এর পর নতুন `w` ও `b`, সবই 3 দশমিক ঘরে round করে।
  hint: "zip(xs, ys)-এর উপর loop চালিয়ে error = w * x + b - y হিসাব করুন, 2 * error * x ও 2 * error যোগ করতে থাকুন, তারপর প্রতিটি যোগফলকে len(xs) দিয়ে ভাগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

neural network লেসনে আপনি কয়েক লাইন সাধারণ পাইথনে একটি neuron train করেছেন। তিনটি weight-এর জন্য সেটি চলে; ত্রিশ লক্ষের
জন্য চলে না। আসল মডেলের এমন তিনটি জিনিস লাগে যা সাধারণ পাইথন দিতে পারে না: সংখ্যার বড় ব্লকের উপর দ্রুত গণিত, সেই গণিত
GPU বা TPU-তে চালানোর ক্ষমতা, এবং **automatic differentiation**, যাতে আর কখনো হাতে gradient derive করতে না হয়।
**TensorFlow** হলো Google-এর open-source লাইব্রেরি যা তিনটিই দেয়।

আপনার টিম PyTorch পছন্দ করলেও, production-এ TensorFlow সবখানে: Android ও embedded app (TensorFlow Lite দিয়ে, যার নতুন নাম
LiteRT), TF Serving deployment, browser-এ TensorFlow.js, আর কোম্পানিগুলোর বছরের পর বছরের পুরনো কোড। যে AI ইঞ্জিনিয়ার একটি
TensorFlow training script পড়ে shape বা dtype error ঠিক করতে পারেন, তিনি প্রথম দিন থেকেই কাজে লাগেন।

## সহজ ব্যাখ্যা

**tensor** হলো যেকোনো সংখ্যক dimension-এর গ্রিডে সাজানো সংখ্যার একটি বাক্স। তিনটি শব্দ একে বর্ণনা করে:

* **Rank** - কয়টি dimension (axis) আছে। একটি সংখ্যা rank 0, একটি list rank 1, একটি টেবিল rank 2।
* **Shape** - প্রতিটি dimension-এর সাইজ। 28 বাই 28 pixel-এর 32টি greyscale ছবির batch-এর shape `(32, 28, 28)`।
* **dtype** - প্রতিটি এলিমেন্টের টাইপ: `float32` (মডেল weight-এর ডিফল্ট), `int32`, `bool`, `string`... একটি tensor-এর সব
  এলিমেন্টের dtype একই।

```text
 rank 0  scalar   7                       shape ()
 rank 1  vector   [1, 2, 3]               shape (3,)
 rank 2  matrix   [[1, 2, 3],
                   [4, 5, 6]]             shape (2, 3)
 rank 3  batch of matrices                shape (batch, rows, cols)
```

সাধারণ tensor (`tf.constant`) **immutable (অপরিবর্তনীয়)** - অপারেশন নতুন tensor তৈরি করে। training-এর সময় মডেলের weight
বদলাতেই হয়, তাই সেগুলো থাকে **`tf.Variable`**-এ, যা `assign`, `assign_add` বা `assign_sub` দিয়ে in place update করা হয়।

TensorFlow 2.x-এ **Eager execution** ডিফল্ট: পাইথন যে মুহূর্তে কোনো অপারেশনে পৌঁছায় সেটি তখনই চলে, তাই আপনি tensor `print`
করতে পারেন এবং `.numpy()` কল করে NumPy অ্যারে ফেরত পান। গতির জন্য একটি ফাংশনে **`@tf.function`** decorator দিতে পারেন।
TensorFlow তখন সেটিকে একবার trace করে একটি *graph* বানায় - অপারেশনের রেকর্ড করা একটি পরিকল্পনা - যা সে অপটিমাইজ করে পাইথন
interpreter ছাড়াই চালাতে পারে। Keras `fit()`-এর ভেতরে এটি আপনার হয়ে করে দেয়।

**`tf.GradientTape`** হলো automatic differentiation-এর টুল। `with tf.GradientTape() as tape:` ব্লকের ভেতরে TensorFlow প্রতিটি
অপারেশন রেকর্ড করে, টেপ রেকর্ডারের মতো। পরে `tape.gradient(loss, variables)` সেই রেকর্ডিং chain rule দিয়ে পেছন দিকে চালায় -
আগে দেখা backpropagation ধারণাটিই - এবং প্রতিটি variable-এর একটি করে gradient ফেরত দেয়।

## বাস্তব জীবনের উপমা

একটি বেকারির রান্নাঘর ভাবুন। উপকরণ থাকে label লাগানো ট্রে-তে: ট্রে-র মাপ হলো **shape**, আর label-এর "শুধু ময়দা" হলো
**dtype** - নতুন label না লাগিয়ে (cast) ময়দার ট্রে-তে চিনি ঢালা যায় না। দেয়ালের রেসিপি কার্ড হলো **Variable**: প্রধান
বেকার প্রতিবার চেখে পরিমাণগুলো সমন্বয় করেন। **GradientTape** হলো এক শিক্ষানবিশ, যে কেক বানানোর প্রতিটি ধাপ লিখে রাখে, যাতে
কেক বেশি মিষ্টি লাগলে নোট ধরে পেছনে গিয়ে বলতে পারে প্রতিটি পরিমাণের অবদান ঠিক কতটা। Eager mode হলো এক ধাপ করে রান্না;
`tf.function` হলো পূর্ণ production পরিকল্পনা লেখা, যাতে রাতের শিফট প্রশ্ন না করেই হাজারটা কেক বানাতে পারে।

## কোড উদাহরণ

TensorFlow ব্যবহারের আগে, gradient tape কী করে তা রান করার মতো সাধারণ পাইথনে দেখুন। প্রতিটি `Value` মনে রাখে কোন মানগুলো
থেকে সে তৈরি এবং সেই অপারেশনের local slope; `backward()` রেকর্ডিংটি উল্টো দিকে হাঁটে।

```python
class Value:
    """A scalar that remembers how it was computed - a tiny gradient tape."""
    def __init__(self, data, parents=(), local_grads=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents
        self.local_grads = local_grads

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), (1.0, 1.0))

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), (other.data, self.data))

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if id(v) not in seen:
                seen.add(id(v))
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for parent, local in zip(v.parents, v.local_grads):
                parent.grad += local * v.grad

w, b = Value(2.0), Value(0.5)
x, y = 3.0, 10.0
error = w * x + b + (-y)        # prediction minus target
loss = error * error
loss.backward()
print("loss:", loss.data)
print("dloss/dw:", w.grad, "dloss/db:", b.grad)
lr = 0.01
print("new w:", round(w.data - lr * w.grad, 3), "new b:", round(b.data - lr * b.grad, 3))
```

TensorFlow-এ একই হিসাব (`pip install tensorflow` লাগে, তাই browser sandbox-এ চলে না):

```python norun
import tensorflow as tf

w = tf.Variable(2.0)
b = tf.Variable(0.5)
x = tf.constant(3.0)
y = tf.constant(10.0)

with tf.GradientTape() as tape:          # start recording
    loss = (w * x + b - y) ** 2

dw, db = tape.gradient(loss, [w, b])     # play the recording backwards
print(loss.numpy(), dw.numpy(), db.numpy())   # 12.25 -21.0 -7.0

w.assign_sub(0.01 * dw)                  # in-place update of the Variable
b.assign_sub(0.01 * db)

t = tf.constant([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
print(t.shape, t.dtype)                  # (2, 3) <dtype: 'float32'>
print(tf.reduce_sum(t, axis=0).numpy())  # [5. 7. 9.]  - sum down each column

@tf.function                             # traced once into a graph, then reused
def predict(inputs):
    return w * inputs + b
```

## ধাপে ধাপে বিশ্লেষণ

1. `Value.__add__` ও `__mul__` ফলাফল হিসাব করে **এবং** parent-গুলো ও local derivative জমা রাখে: `a + b`-এর দুটি slope-ই 1,
   আর `a * b`-তে `a`-র দিকে slope হলো `b` এবং `b`-র দিকে `a`।
2. `error` ও `loss` বানালে `Value` অবজেক্টের একটি ছোট graph তৈরি হয়। এখনো কিছু differentiate হয়নি - এটি "রেকর্ডিং" পর্ব,
   `GradientTape` ব্লকের ভেতরের মতো।
3. `backward()` graph-টি এমনভাবে সাজায় যাতে প্রতিটি node তার উপর নির্ভরশীল সবকিছুর পরে process হয়, loss-এর gradient 1
   বসায়, এবং chain rule (`local * v.grad`) দিয়ে gradient parent-দের দিকে ঠেলে দেয়।
4. prediction হলো `2 * 3 + 0.5 = 6.5`, error `-3.5`, এবং loss `12.25`। `w`-এর gradient `2 * -3.5 * 3 = -21` আর `b`-র `-7`,
   ঠিক যা TensorFlow প্রিন্ট করে।
5. learning rate 0.01-এর একটি gradient descent step `w`-কে `2.21` এবং `b`-কে `0.57`-এ নেয়, 10 অনুমান করা রেখার আরও কাছে।
6. TensorFlow সংস্করণে `tf.Variable` অবজেক্ট আপনাআপনি watch হয়, `tape.gradient` tensor ফেরত দেয়, আর `assign_sub` weight-কে
   in place update করে। `reduce_sum(t, axis=0)` axis 0 (রো-গুলো) গুটিয়ে প্রতি কলামে একটি যোগফল রাখে - `axis` ঠিকভাবে পড়তে
   পারাই tensor debugging-এর অর্ধেক।
7. `@tf.function` প্রথম কলে `predict`-কে graph-এ রূপান্তর করে। একই ইনপুট shape ও dtype-এর পরের কলগুলো সেই graph পুনর্ব্যবহার
   করে; নতুন shape হলে আবার trace হয়।

## আরেকটি উদাহরণ

gradient tape দেখাল gradient কীভাবে পাওয়া যায়। কিন্তু TensorFlow-এর শুরুর দিকের বেশিরভাগ error ঘটে তার আগে, **dtype,
shape ও axis**-এ। সাধারণ পাইথনে tensor-এর এই ছোট মডেলটি ওই তিন জায়গায় TensorFlow-এর মতোই আচরণ করে।

```python
class Tensor:
    def __init__(self, rows, dtype):
        cast = int if dtype == "int32" else float
        self.rows = [[cast(v) for v in row] for row in rows]
        self.dtype = dtype
        self.shape = (len(rows), len(rows[0]))

    def __add__(self, other):
        if self.dtype != other.dtype:                      # no silent promotion
            raise TypeError(f"cannot add {self.dtype} and {other.dtype}")
        pairs = zip(self.rows, other.rows)
        return Tensor([[a + b for a, b in zip(r, s)] for r, s in pairs], self.dtype)

    def cast(self, dtype):
        return Tensor(self.rows, dtype)                    # a new tensor, like tf.cast

def reduce_mean(t, axis):
    lines = zip(*t.rows) if axis == 0 else t.rows
    return [sum(line) / len(line) for line in lines]

pixels = Tensor([[0, 128, 255], [64, 64, 64]], "int32")
offset = Tensor([[0.5, 0.5, 0.5], [0.5, 0.5, 0.5]], "float32")

try:
    pixels + offset
except TypeError as e:
    print("error:", e)

total = pixels.cast("float32") + offset
print(total.shape, total.dtype, pixels.dtype)
print("axis 0:", reduce_mean(total, axis=0))
print("axis 1:", reduce_mean(total, axis=1))
```

এখানে নতুন যা আছে:

* `int32`-এর সাথে `float32` যোগ করলে চুপচাপ রূপান্তর না হয়ে **fail** করে। প্রথমে প্রিন্ট হয়
  `error: cannot add int32 and float32`।
* সমাধান হলো স্পষ্ট cast, `tf.cast`-এর কাজ। এটি **নতুন** tensor ফেরত দেয়, তাই `pixels` `int32`-ই থাকে:
  `(2, 3) float32 int32`।
* `axis 0: [32.5, 96.5, 160.0]` 2টি রো গুটিয়ে 3টি মান রাখে, প্রতি কলামে একটি।
* `axis 1: [128.16666666666666, 64.5]` 3টি কলাম গুটিয়ে 2টি মান রাখে, প্রতি রো-তে একটি।
* ছবির pixel প্রায়ই integer হিসেবে আসে, তাই সেগুলো cast ও scale করা সাধারণত vision pipeline-এর প্রথম লাইন।

## সাধারণ ভুলগুলো

* **dtype মেশানো।** `tf.constant(1) + tf.constant(1.5)` `InvalidArgumentError` দিয়ে fail করে, কারণ `int32` ও `float32`
  আপনাআপনি promote হয় না। `1.0` লিখুন, অথবা `tf.cast(x, tf.float32)` ব্যবহার করুন।
* **`tape.gradient` থেকে `None` পাওয়া।** loss হিসাব হয়েছে `with` ব্লকের বাইরে, variable-টি loss-এ ব্যবহার হয়নি, অথবা
  `tape.watch(t)` ছাড়া সাধারণ tensor-এর সাপেক্ষে differentiate করেছেন। মাঝপথে NumPy-তে রূপান্তর (`.numpy()`)-ও রেকর্ডিং
  ভেঙে দেয়।
* **`tape.gradient` দুবার কল করা।** সাধারণ tape এক কলের পরই মুক্ত হয়ে যায়। একই রেকর্ডিং থেকে সত্যিই কয়েকটি gradient লাগলে
  `tf.GradientTape(persistent=True)` ব্যবহার করুন।
* **ভুল axis।** `reduce_mean(x, axis=1)` আর `axis=0` আলাদা shape দেয়। shape পড়া অভ্যাস না হওয়া পর্যন্ত প্রতিটি নতুন
  অপারেশনের পর `.shape` প্রিন্ট করুন।
* **`tf.function`-এর ভেতরে পাইথন side effect।** `print()` শুধু trace করার সময় চলে; প্রতি কলে প্রিন্ট হওয়া দরকার এমন মানের
  জন্য `tf.print()` ব্যবহার করুন। প্রতি কলে ভিন্ন পাইথন সংখ্যা পাঠালেও ধীর retracing হয়।
* **native Windows-এ GPU আশা করা।** TensorFlow 2.11 থেকে Windows-এ GPU build-এর জন্য WSL2 লাগে; native Windows install শুধু
  CPU-তে চলে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **Rank ও shape।** `[[[1, 2], [3, 4]], [[5, 6], [7, 8]], [[9, 0], [1, 2]]]`-এর rank ও shape বলুন।
   *প্রত্যাশিত:* rank `3`, shape `(3, 2, 2)`।
2. **tape বাড়ান।** `Value` ক্লাস দিয়ে `a = Value(3.0)`-এর জন্য `z = a * a + a` হিসাব করুন এবং `z.backward()` কল করুন।
   *প্রত্যাশিত:* `a.grad` হবে `7.0`।
3. **দ্বিতীয় step।** রেখার উদাহরণটি চালিয়ে যান: `x = 3` ও `y = 10` নিয়ে `w = 2.21` ও `b = 0.57`-এ আবার loss হিসাব করুন।
   *প্রত্যাশিত:* প্রায় `7.84`, যা `12.25`-এর চেয়ে কম।

অনুশীলন 2-এ ফলাফলটি `2 * a + 1` derivative-এর সাথে মিলিয়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

`Value` ক্লাসে একটি `__sub__` মেথড এবং একটি `relu()` মেথড যোগ করুন (আউটপুট `max(0, x)`; ইনপুট ধনাত্মক হলে local slope 1,
নাহলে 0)। error ঋণাত্মক এমন একটি ক্ষেত্রের জন্য উদাহরণটি `e = (w * x + b - y).relu()`, `loss = e * e` আকারে আবার বানান এবং যাচাই করুন যে
দুটি gradient-ই 0 হয় - ছোট আকারে এটিই "dead ReLU" সমস্যা। আপনার কম্পিউটারে TensorFlow থাকলে একই হিসাব `tf.GradientTape`
দিয়ে লিখুন এবং নিশ্চিত করুন যে সংখ্যাগুলো আপনার হাতে বানানো tape-এর সাথে মেলে।

## সারসংক্ষেপ

* tensor হলো rank, shape ও dtype দিয়ে বর্ণিত সংখ্যার n-মাত্রিক গ্রিড; training যে মান বদলাবে তা রাখে `tf.Variable`।
* TensorFlow 2.x ডিফল্টভাবে eager চলে; `@tf.function` পাইথনকে trace করে দ্রুততর graph বানায়।
* `tf.GradientTape` অপারেশন রেকর্ড করে এবং gradient হিসাব করতে সেগুলো পেছন দিকে চালায় - স্বয়ংক্রিয় backpropagation।
* শুরুর বেশিরভাগ বাগ হলো dtype mismatch, tape-এর বাইরের কোড থেকে আসা `None` gradient, আর ভুল পড়া axis।
* এরপর আপনি হাতে training loop লেখা ছেড়ে **Keras**-কে দিয়ে মডেল বানাবেন, train করবেন ও save করবেন।
