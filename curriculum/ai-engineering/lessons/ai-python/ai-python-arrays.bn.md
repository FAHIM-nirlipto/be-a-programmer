---
title: "অ্যারে দিয়ে ভাবা: shape, broadcasting এবং vectorization"
objectives:
  - একটি অ্যারের shape পড়া এবং প্রতিটি axis (batch, features, tokens, channels) কী বোঝায় তা বলা।
  - broadcasting-এর নিয়ম প্রয়োগ করে দুটি shape মিলবে কি না এবং ফলাফলের shape কী হবে তা আগেই বলা।
  - এলিমেন্ট ধরে ধরে চলা পাইথন লুপের চেয়ে vectorized NumPy কোড কেন অনেক দ্রুত তা ব্যাখ্যা করা।
  - একটি axis বরাবর reduce (sum, mean) করা এবং কোন shape অবশিষ্ট থাকবে তা অনুমান করা।
quiz:
  - question: 32টি বাক্যের একটি batch, প্রতিটি বাক্য 128টি token লম্বা, প্রতিটি token 768 সাইজের একটি embedding। সাধারণত shape কী হয়?
    options:
      - "(768, 128, 32)"
      - "(32, 128, 768)"
      - "(32, 768)"
      - "(128, 32)"
    explanation: "প্রচলিত রীতি হলো আগে batch, তারপর sequence, তারপর features: (batch, tokens, embedding_dim)।"
  - question: "কোন জোড়া shape একসাথে broadcast করা যায় না?"
    options:
      - "(4, 3) এবং (3,)"
      - "(4, 1) এবং (1, 5)"
      - "(4, 3) এবং (4,)"
      - "(2, 1, 3) এবং (5, 1)"
    explanation: "ডান দিক থেকে shape মেলান: 3 আর 4 আলাদা এবং কোনোটিই 1 নয়, তাই (4, 3) ও (4,) মেলে না। প্রতি রো-তে একটি করে মান যোগ করতে হলে (4, 1) লাগবে।"
  - question: "`matrix.sum(axis=0)` এবং `matrix.sum(axis=1)`-এর এই সাধারণ পাইথন মডেলটি কী প্রিন্ট করে?"
    explanation: "axis=0 রো-গুলোকে গুটিয়ে ফেলে (প্রতি কলামে একটি ফলাফল, shape (3,)); axis=1 কলামগুলোকে গুটিয়ে ফেলে (প্রতি রো-তে একটি ফলাফল, shape (2,))।"
  - question: দশ লক্ষ float-এর একটি NumPy অ্যারেতে `x * 2` করা একই কাজের পাইথন for লুপের চেয়ে অনেক দ্রুত কেন?
    options:
      - "NumPy ডিফল্টভাবে ছোট সংখ্যার টাইপ ব্যবহার করে"
      - "লুপটি মেমরির একটানা একটি ব্লকের উপর কম্পাইল করা কোডে চলে, ফলে প্রতি এলিমেন্টে পাইথন স্তরের কোনো অপারেশন লাগে না"
      - "NumPy অর্ধেক এলিমেন্ট বাদ দেয়"
      - "float-এর উপর পাইথন লুপ চালানো যায় না"
    explanation: vectorized অপারেশন লুপটিকে অপটিমাইজ করা C কোডে নিয়ে যায়, প্রায়ই SIMD নির্দেশনা ব্যবহার করে, প্রতি এলিমেন্টের জন্য আলাদা করে পাইথন bytecode ইন্টারপ্রেট করে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: "shape (2,)-এর ভেক্টরটি (3, 2) ম্যাট্রিক্সের প্রতিটি রো-তে প্রয়োগ হয়। শেষ রো হয় [50, 600], আর axis 0 বরাবর যোগ করলে পাওয়া যায় 10+30+50 = 90 এবং 200+400+600 = 1200।"
  - question: "`pred`-এর shape (32, 1) এবং `target`-এর shape (32,)। `pred - target`-এর shape কী?"
    options:
      - "(32,)"
      - "(32, 1)"
      - "(32, 32)"
      - "এটি shape error দেয়"
    explanation: "ডান দিক থেকে মেলালে শেষ সাইজ দুটি হলো 1 এবং 32, তাই 1 টেনে 32 হয়; target-এর অনুপস্থিত axis-কে 1 ধরা হয় এবং সেটিও টেনে বড় হয়। ফলাফল (32, 32), কোনো error ছাড়াই।"
  - question: একটি ম্যাট্রিক্সের shape (32, 10)। `x.sum(axis=1, keepdims=True)`-এর shape কী?
    options:
      - "(32,)"
      - "(32, 1)"
      - "(1, 10)"
      - "(10,)"
    explanation: "axis 1 reduce হয়, আর keepdims=True সেটিকে সাইজ 1 হিসেবে রেখে দেয়, তাই ফলাফল আবার (32, 10)-এর সাথে broadcast হতে পারে।"
exercise:
  prompt: >
    feature scaling, NumPy যেভাবে ভাবে সেভাবে লেখা। `column_means` সম্পূর্ণ করুন (প্রতিটি কলামের গড়, `x.mean(axis=0)`-এর
    মতো) এবং সেটি দিয়ে প্রতিটি রো থেকে গড় বিয়োগ করুন (shape (3,)-এর একটি ভেক্টরকে (4, 3) ম্যাট্রিক্সের উপর
    broadcast করা)। গড়গুলো এবং centred ম্যাট্রিক্স প্রিন্ট করুন।
  hint: "zip(*m) আপনাকে কলামগুলো দেয়; একটি কলামের গড় হলো sum(col) / len(col)।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনি যে মডেলই train বা call করুন, সেটি কাজ করে **অ্যারে** নিয়ে (PyTorch-এ এদের বলে *tensor*)। ছবি, token id,
embedding, attention score আর gradient - সবই বহুমাত্রিক সংখ্যার অ্যারে। অভিজ্ঞ ইঞ্জিনিয়াররা বলেন, deep learning কোডের
সবচেয়ে সাধারণ বাগ হলো **shape বাগ**: উল্টো করে বসানো একটি ম্যাট্রিক্স, হারিয়ে যাওয়া batch dimension, অথবা দুটি অ্যারে যা
চুপচাপ broadcast হয়ে এমন কিছু বানিয়ে ফেলল যা কেউ চায়নি। "shape দিয়ে ভাবতে" শিখলে ঘণ্টার পর ঘণ্টা বিভ্রান্তি এক লাইনের
সমাধানে নেমে আসে। এখানকার ধারণাগুলো NumPy, PyTorch, TensorFlow ও JAX-এ হুবহু একইভাবে খাটে।

## সহজ ব্যাখ্যা

অ্যারে হলো একই টাইপের সংখ্যার একটি গ্রিড, সাথে একটি **shape** যা বলে দেয় প্রতিটি **axis** কত বড়।

```text
scalar            5                      shape ()
vector            [1, 2, 3]              shape (3,)
matrix            [[1, 2, 3],
                   [4, 5, 6]]            shape (2, 3)   2 rows, 3 columns
batch of images   32 x 3 x 224 x 224     shape (32, 3, 224, 224)  batch, channels, height, width
```

তিনটি নিয়মই বেশিরভাগ কাজ সামলায়:

* **Element-wise অপারেশন** (`+`, `*`, `exp`)-এর জন্য মানানসই shape লাগে, আর shape অপরিবর্তিত থাকে।
* **Broadcasting** একটি ছোট অ্যারেকে *কপি না করেই* টেনে বড়টির সমান করতে দেয়। shape দুটিকে ডান দিক থেকে পাশাপাশি সাজান।
  প্রতি জোড়া সাইজ হয় **সমান** হবে, নয়তো একটি হবে **1**; অনুপস্থিত axis-কে 1 ধরা হয়। প্রতিটি অবস্থানে ফলাফল নেয় বড়
  সাইজটি।
* কোনো axis বরাবর **reduction** (`sum`, `mean`, `max`) সেই axis-টি সরিয়ে দেয়: `(32, 10).sum(axis=1)`-এর shape `(32,)`।
  `keepdims=True` দিলে axis-টি সাইজ 1 নিয়ে থেকে যায়, যা পরে আবার broadcast করতে সুবিধাজনক।

**Matrix multiplication**-এর নিজস্ব নিয়ম আছে: `(a, b) @ (b, c) -> (a, c)`। ভেতরের সাইজ দুটি মিলতে হবে। একটি dense layer
ঠিক এটাই: `(batch, in_features) @ (in_features, out_features)` দেয় `(batch, out_features)`।

## বাস্তব জীবনের উপমা

একটি পরীক্ষার রেজাল্ট শিট কল্পনা করুন: 40 জন ছাত্র (রো) এবং 5টি বিষয় (কলাম), shape `(40, 5)`। সবাইকে 2 নম্বর grace দেওয়া
মানে একটি scalar broadcast করা। বিষয়ভেদে আলাদা grace নম্বর দেওয়া - 5টি সংখ্যার একটি রো - মানে `(5,)`-কে `(40, 5)`-এর
উপর broadcast করা: শিক্ষক পাঁচটি সংখ্যা একবার লেখেন এবং মনে মনে প্রতিটি রো-তে বসিয়ে দেন। "বিষয়প্রতি গড়" হলো axis 0 বরাবর
reduction (ছাত্রদের গুটিয়ে ফেলা); "ছাত্রপ্রতি মোট" হলো axis 1 বরাবর reduction (বিষয়গুলো গুটিয়ে ফেলা)। শিক্ষক যদি উল্টো
আপনাকে 40টি grace নম্বর দেন, প্রতি ছাত্রে একটি করে, তাহলে সেগুলো লিখতে হবে *কলাম* হিসেবে `(40, 1)`; রো হিসেবে `(40,)`
লিখলে সেগুলো বিষয়গুলোর সাথে মিলতে যায় এবং শিট পূরণ করা যায় না।

## কোড উদাহরণ

NumPy-তে ব্যাপারটি এমন দেখায় (third-party লাইব্রেরি, তাই sandbox-এ রান করা যাবে না):

```python norun
import numpy as np

x = np.array([[1.0, 2.0, 3.0],
              [4.0, 5.0, 6.0]])          # shape (2, 3)
bias = np.array([10.0, 20.0, 30.0])     # shape (3,)
print((x + bias).shape)                  # (2, 3) - bias broadcast over rows
print(x.sum(axis=0), x.mean(axis=1))     # [5. 7. 9.]  [2. 5.]
w = np.random.randn(3, 4).astype(np.float32)
print((x.astype(np.float32) @ w).shape)  # (2, 4)
```

আর এখানে একই চিন্তা সাধারণ পাইথনে মডেল করা হলো, যাতে আপনি রান করে নিয়মগুলো কাজ করতে দেখতে পারেন:

```python
def shape(a):
    """Shape of a nested list (assumes it is rectangular)."""
    dims = []
    while isinstance(a, list):
        dims.append(len(a))
        a = a[0] if a else None
    return tuple(dims)

def broadcast_shape(s1, s2):
    result = []
    for i in range(1, max(len(s1), len(s2)) + 1):
        a = s1[-i] if i <= len(s1) else 1
        b = s2[-i] if i <= len(s2) else 1
        if a != b and a != 1 and b != 1:
            raise ValueError(f"cannot broadcast {s1} with {s2}")
        result.append(b if a == 1 else a)
    return tuple(reversed(result))

def add_row_vector(m, v):                 # (n, k) + (k,)
    return [[x + y for x, y in zip(row, v)] for row in m]

def matmul(a, b):                         # (n, k) @ (k, m)
    cols = list(zip(*b))
    return [[sum(x * y for x, y in zip(row, col)) for col in cols] for row in a]

x = [[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]]
bias = [10.0, 20.0, 30.0]
print(shape(x), shape(bias), "->", broadcast_shape(shape(x), shape(bias)))
print(add_row_vector(x, bias))
print(broadcast_shape((32, 1, 5), (4, 1)))
w = [[1, 0], [0, 1], [1, 1]]              # (3, 2)
print(shape(matmul(x, w)), matmul(x, w))
try:
    broadcast_shape((2, 3), (2,))
except ValueError as e:
    print("error:", e)
```

## ধাপে ধাপে বিশ্লেষণ

1. `shape` প্রতিটি স্তরের প্রথম এলিমেন্ট ধরে নিচে নামে আর দৈর্ঘ্যগুলো লিখে রাখে: `[[1,2,3],[4,5,6]]` দেয় `(2, 3)`। আসল
   অ্যারে shape-কে metadata হিসেবে মেমরির একটি সমতল ব্লকের পাশে রাখে, তাই shape জানতে কোনো খরচ নেই।
2. `broadcast_shape` **শেষ** axis থেকে পেছনের দিকে সাইজ তুলনা করে। অনুপস্থিত axis-কে 1 ধরা হয়। সাইজ আলাদা এবং কোনোটিই 1
   না হলে shape দুটি বেমানান - NumPy ও PyTorch ঠিক এই error-ই দেয়।
3. `(32, 1, 5)`-এর সাথে `(4, 1)`: ডান দিক থেকে মেলালে, 5 আর 1 দেয় 5, 1 আর 4 দেয় 4, 32 আর (অনুপস্থিত) দেয় 32। ফলাফল
   `(32, 4, 5)`। এভাবে দুটি অ্যারেকেই টেনে attention প্রতিটি query-কে প্রতিটি key-এর সাথে মেলায়।
4. `x + bias` যা করে, `add_row_vector`-ও তাই করে: একই তিনটি bias মান প্রতিটি রো-তে ব্যবহার হয়। এভাবেই একটি dense layer
   পুরো batch-এ একবারে bias যোগ করে।
5. `matmul` `a`-এর প্রতিটি রো-এর সাথে `b`-এর প্রতিটি কলামের dot product নেয়। ভেতরের সাইজ (3 এবং 3) মিলতে হবে; ফলাফলের
   shape `(2, 2)`।
6. শেষ উদাহরণটি একটি চিরচেনা ভুল দেখায়: shape `(2,)`-এর প্রতি-রো মান 2টি রো-এর সাথে নয়, 3টি কলামের সাথে মিলতে যায়।
   NumPy-তে আপনি `v[:, None]` বা `v.reshape(-1, 1)` দিয়ে সেটিকে `(2, 1)` shape-এ লিখতেন।

সাধারণ পাইথনের লুপগুলো শুধু বোঝার জন্য। NumPy একই কাজ একটানা মেমরির উপর কম্পাইল করা কোডে চালায়, সাধারণত 10-100 গুণ
দ্রুত, আর GPU একে আরও সমান্তরালভাবে চালায়। **Vectorization** মানে পুরো হিসাবটি অ্যারে অপারেশন হিসেবে প্রকাশ করা, যাতে কোনো
পাইথন লুপকে আলাদা আলাদা সংখ্যা ছুঁতে না হয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল দুটি shape মেলানো নিয়ে। এবার এমন একটি সমস্যা যা প্রতিটি text মডেলেই আছে: একই batch-এর বাক্যগুলোর
দৈর্ঘ্য আলাদা, তাই ছোটগুলোকে ফাঁকা রো দিয়ে **pad** করা হয়। token ভেক্টরগুলোর গড় (mean pooling) নেওয়ার সময় সেই padding
বাদ দিতে হবে, আর শূন্য-এক দিয়ে বানানো একটি mask সেই কাজটি করে।

```python
# two sentences, 3 token slots each, 2 features per token: shape (2, 3, 2)
batch = [[[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]],
         [[2.0, 8.0], [4.0, 0.0], [9.0, 9.0]]]     # last row is padding
mask = [[1, 1, 1],
        [1, 1, 0]]                                  # shape (2, 3): 1 = real token

def masked_mean(tokens, keep):
    count = sum(keep)                               # reduce the token axis
    if count == 0:
        return [0.0] * len(tokens[0])
    totals = [0.0] * len(tokens[0])
    for row, k in zip(tokens, keep):                # k stretches over the whole row
        totals = [t + v * k for t, v in zip(totals, row)]
    return [t / count for t in totals]

plain = [[sum(col) / len(col) for col in zip(*s)] for s in batch]
pooled = [masked_mean(s, m) for s, m in zip(batch, mask)]
print("plain :", plain)
print("masked:", pooled)
```

এখানে নতুন যা আছে:

* একটি **3-axis** shape, `(batch, tokens, features)`। token axis বরাবর reduce করলে থাকে `(2, 2)`: প্রতি বাক্যে একটি ভেক্টর।
* mask-এর shape `(2, 3)`। NumPy-তে এটিকে `(2, 3, 2)`-এর সাথে গুণ করতে সাইজ 1-এর একটি axis যোগ করতে হয়, `mask[:, :, None]`,
  যা দেয় `(2, 3, 1)` এবং features-এর উপর broadcast হয়।
* ভাগ করা হয় **আসল** token-এর সংখ্যা দিয়ে, স্লটের সংখ্যা দিয়ে নয়। দ্বিতীয় বাক্যের সাধারণ গড়ে padding রো `[9.0, 9.0]`
  ঢুকে পড়ে এবং ফল ভুল হয়, অথচ কিছুই fail করে না।
* `count == 0` পরীক্ষাটি খালি বাক্যকে শূন্য দিয়ে ভাগ হওয়া থেকে বাঁচায়।
* আউটপুট হলো `plain : [[3.0, 4.0], [5.0, 5.666666666666667]]` এবং তারপর `masked: [[3.0, 4.0], [3.0, 4.0]]`।

## সাধারণ ভুলগুলো

* **নীরব broadcasting।** `(32,) - (32, 1)` fail করে না - এটি একটি `(32, 32)` ম্যাট্রিক্স বানায়। সেখান থেকে হিসাব করা loss
  ভুল, কিন্তু তবুও একটি সংখ্যা। loss হিসাবের আগে shape প্রিন্ট করুন, অথবা `assert pred.shape == target.shape` লিখুন।
* **`(n,)`-কে `(n, 1)` এবং `(1, n)`-এর সাথে গুলিয়ে ফেলা।** এদের ভেতরে একই সংখ্যা, কিন্তু broadcast হয় সম্পূর্ণ আলাদাভাবে।
* **ভুল axis reduce করা।** `mean(axis=0)` batch-এর উপর গড় নেয় (প্রতি feature-এ একটি মান); `mean(axis=1)` features-এর
  উপর গড় নেয় (প্রতি sample-এ একটি মান)। প্রতিটি axis কী *বোঝায়* তা মুখে বলে নিন।
* **dtype মেশানো।** NumPy-র ডিফল্ট `float64`, আর PyTorch ও বেশিরভাগ মডেলের `float32`। মেশালে মেমরি নষ্ট হয়, আর PyTorch-এ
  "expected scalar type Float but found Double" ধরনের error আসতে পারে।
* **এলিমেন্ট ধরে লুপ চালানো।** দশ লক্ষ এলিমেন্টের অ্যারের উপর পাইথন `for` হলো সবচেয়ে ধীর উপায়। আগে পুরো-অ্যারে অপারেশন
  খুঁজুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটির উত্তর আগে কাগজে বের করুন, তারপর কোড চালিয়ে মিলিয়ে নিন।

1. **একটি shape পড়ুন।** একটি batch-এ 16টি grayscale ছবি আছে, প্রতিটি 28 বাই 28 pixel, একটি করে channel।
   `(batch, channels, height, width)` ক্রমে এর shape লিখুন এবং মোট সংখ্যা গুনুন। *প্রত্যাশিত:* `(16, 1, 28, 28)` এবং
   `12544`।
2. **broadcast অনুমান করুন।** উপরের ফাংশন দিয়ে `broadcast_shape((5, 1, 4), (3, 1))` কল করুন। *প্রত্যাশিত:* `(5, 3, 4)`।
3. **রো-গুলো center করুন।** `[[1, 2, 3], [10, 20, 30]]`-এর প্রতিটি রো থেকে সেই রো-এর গড় বিয়োগ করুন - কলাম অনুশীলনটির
   রো সংস্করণ। *প্রত্যাশিত:* `[[-1.0, 0.0, 1.0], [-10.0, 0.0, 10.0]]`।

ফলাফল না মিললে, প্রতিটি মাঝের মান যে লাইনে তৈরি হচ্ছে তার পাশে সেটির shape লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

শুধু উপরের সাধারণ পাইথন helper-গুলো ব্যবহার করে, (1) `(n, k) + (n, 1)`-এর জন্য `add_column_vector(m, v)` লিখুন এবং সেটি
দিয়ে প্রতিটি রো থেকে ওই রো-এর সর্বোচ্চ মান বিয়োগ করুন - stable softmax-এর প্রথম ধাপ; (2) `(8, 1, 6, 1)`-এর সাথে
`(7, 1, 5)`-এর broadcast shape *রান করার আগেই* অনুমান করুন, তারপর `broadcast_shape` দিয়ে যাচাই করুন; (3)
`(batch=4, tokens=10, dim=16)` -> token-এর উপর mean -> `(16, 3)` weight ম্যাট্রিক্সের সাথে matmul - প্রতিটি ধাপের পরের
shape লিখুন।

## সারসংক্ষেপ

* অ্যারে মানে সংখ্যা আর একটি shape; প্রতিটি axis-এর নাম দিন (batch, tokens, features, channels)।
* Broadcasting ডান দিক থেকে shape মেলায়; সাইজ সমান বা 1 হতে হবে; অনুপস্থিত axis-কে 1 ধরা হয়।
* Reduction যে axis বরাবর করা হয় সেটি সরিয়ে দেয়; `keepdims=True` সেটিকে সাইজ 1 হিসেবে রেখে দেয়।
* Matrix multiplication: `(a, b) @ (b, c) -> (a, c)` - প্রতিটি dense layer-এর মূল।
* Vectorize করুন: লাইব্রেরিকে কম্পাইল করা কোডে লুপ চালাতে দিন, আর ফলাফলে ভরসা করার আগে shape যাচাই করুন।
