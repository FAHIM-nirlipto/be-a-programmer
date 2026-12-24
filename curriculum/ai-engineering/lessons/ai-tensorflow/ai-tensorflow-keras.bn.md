---
title: "TensorFlow-এর উপর Keras 3: বানান, train করুন, save করুন"
objectives:
  - Keras Sequential API ও Functional API দিয়ে একই মডেল বানানো, এবং কখন কোনটি মানায় তা জানা।
  - compile, fit ও evaluate দিয়ে train করা, এবং শেষ layer-এর সাথে মানানসই loss বেছে নেওয়া (logits বনাম probability)।
  - EarlyStopping ও ModelCheckpoint callback দিয়ে training নিয়ন্ত্রণ করা এবং tf.data দিয়ে ডেটা খাওয়ানো।
  - .keras format-এ মডেল save ও reload করা এবং TF Serving ও LiteRT-এর পথ রূপরেখা আকারে বলা।
  - TensorFlow/Keras-কে PyTorch-এর সাথে সৎভাবে তুলনা করা।
quiz:
  - question: keras.Sequential-এর বদলে কোন মডেলের Functional API লাগবে?
    options:
      - "পরপর সাজানো তিনটি Dense layer"
      - "একটি মডেল যা দুটি ইনপুট হিসেবে একটি ছবি AND একটি text বর্ণনা নেয় এবং একটি label অনুমান করে"
      - "Dropout layer-সহ একটি মডেল"
      - "দশটির বেশি layer-ওয়ালা যেকোনো মডেল"
    explanation: Sequential হলো এক ইনপুট ও এক আউটপুটের একটি সোজা layer-রেখা। একাধিক ইনপুট বা আউটপুট, শেয়ার করা layer ও skip connection-এর জন্য Functional API (বা subclassing) লাগে।
  - question: "প্রতিটি Dense layer-এ থাকে inputs * units সংখ্যক weight এবং প্রতি unit-এ একটি bias। এটি কী প্রিন্ট করে?"
    explanation: "4*8 + 8 = 40 এবং 8*3 + 3 = 27, তাই 67টি trainable parameter - model.summary() ঠিক এই সংখ্যাই দেখাত।"
  - question: "আপনার শেষ layer হলো activation ছাড়া layers.Dense(10)। integer label-এর জন্য কোন loss setting সঠিক?"
    options:
      - "ডিফল্ট from_logits=False সহ SparseCategoricalCrossentropy()"
      - "SparseCategoricalCrossentropy(from_logits=True)"
      - "MeanSquaredError()"
      - "BinaryCrossentropy()"
    explanation: softmax না থাকলে আউটপুট হলো কাঁচা logits, তাই loss-কে নিজেই softmax প্রয়োগ করতে হবে। from_logits=False দিলে এটি logits-কে probability ভাবত এবং খারাপ train হতো।
  - question: "একটি ডেটাসেটে 1000টি example এবং batch size 32। এটি কী প্রিন্ট করে (প্রতি epoch-এ batch সংখ্যা, drop_remainder ছাড়া ও সহ)?"
    explanation: 31টি পূর্ণ batch 992টি example ব্যবহার করে, বাকি 8টি মিলে 32তম অসম্পূর্ণ batch হয়। batch(32, drop_remainder=True) সেটি ফেলে দেয়, থাকে 31টি।
  - question: "Keras 3-এ native format-এ পুরো মডেল (architecture, weight ও optimizer state) কীভাবে save করেন?"
    options:
      - "model.save(\"my_model\") দিয়ে একটি ফোল্ডারে"
      - "model.save(\"my_model.keras\")"
      - "pickle.dump(model, f)"
      - "model.save_weights(\"my_model.txt\")"
    explanation: Keras 3 একটি মাত্র .keras zip ফাইল ব্যবহার করে। খালি ফোল্ডারে save করা (পুরনো SavedModel পথ) এখন আর model.save-এর কাজ নয়; serving-এর জন্য TF SavedModel লাগলে model.export() ব্যবহার করুন।
  - question: EarlyStopping-এ restore_best_weights=True কী করে?
    options:
      - "প্রথম epoch থেকে training আবার শুরু করে"
      - "training শেষে শেষ epoch-এর weight না রেখে, monitor করা মান যে epoch-এ সেরা ছিল তার weight ফিরিয়ে বসায়"
      - "সেরা মডেলটি disk-এ save করে"
      - "loss-এর উন্নতি থেমে গেলে learning rate কমায়"
    explanation: এটি না দিলে শেষ epoch-এর weight থেকে যায়, যা সাধারণত একটু খারাপ, কারণ patience মডেলকে তার সেরা অবস্থান পেরিয়ে যেতে দিয়েছে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "সবচেয়ে কম validation loss epoch 3-এ, যদিও 4টি epoch চলেছে এবং শেষ মান 0.45। restore_best_weights epoch 3 ফিরিয়ে আনত।"
  - question: আপনার ডেটা ফাইলে আগে সব বিড়ালের ছবি, তারপর সব কুকুরের ছবি। 20,000 example-এ আপনি shuffle(buffer_size=100) দিলেন। কী হবে?
    options:
      - "ডেটা নিখুঁতভাবে shuffle হয়"
      - "লম্বা সময় ধরে batch-গুলো প্রায় একই class-এর থাকে, কারণ shuffle শুধু ছোট একটি জানালার ভেতরের আইটেম মেশায়"
      - "buffer খুব ছোট বলে TensorFlow error দেয়"
      - "অর্ধেক example বাদ পড়ে যায়"
    explanation: "shuffle buffer একবারে মাত্র 100টি আইটেম রাখে, তাই sorted ফাইল প্রায় sorted-ই থাকে। ডেটাসেটের সাইজের কাছাকাছি buffer দিন অথবা আগে ফাইলের তালিকা shuffle করুন।"
exercise:
  prompt: >
    `ModelCheckpoint(..., monitor="val_loss", save_best_only=True)` অনুকরণ করুন। `should_save(current, best)` সম্পূর্ণ
    করুন যাতে checkpoint লেখা হয় শুধু তখনই, যখন নতুন validation loss এ পর্যন্ত দেখা সেরার চেয়ে কঠোরভাবে কম (সমান মান
    কোনো উন্নতি নয়)। প্রোগ্রামটি প্রতি epoch-এ একটি করে লাইন প্রিন্ট করে।
  hint: loss-এর ক্ষেত্রে কম মানেই ভালো। <= নয়, < দিয়ে তুলনা করুন।
---

## কেন এটা গুরুত্বপূর্ণ

হাতে `GradientTape` loop লিখলে training কীভাবে কাজ করে তা শেখা যায়, কিন্তু প্রতিটি প্রজেক্টে batching, metric, validation,
logging, checkpointing আর early stopping নতুন করে কেউ লিখতে চায় না। **Keras** হলো সেই high-level API যা আপনার হয়ে এসব করে।
এটি একটি মডেলকে চারটি কলে নিয়ে আসে - build, `compile`, `fit`, `evaluate` - আর যোগ করে **callback**, যা training-এর উপর নজর
রাখে ও প্রতিক্রিয়া জানায়। কর্মক্ষেত্রে যে TensorFlow কোড পাবেন তার বেশিরভাগ, আর বেশিরভাগ TensorFlow tutorial, Keras কোড।
প্রতিটি কল ভেতরে কী করে তা জানলেই accuracy 10%-এ আটকে গেলে debug করতে পারবেন।

## সহজ ব্যাখ্যা

**TensorFlow 2.16** থেকে `pip install tensorflow` দিলে আসে **Keras 3**, আর সুপারিশকৃত import হলো সরাসরি `import keras`।
Keras 3 *multi-backend*: একই মডেল কোড TensorFlow, JAX বা PyTorch-এ চলতে পারে, যা `KERAS_BACKEND` environment variable দিয়ে
বাছা হয় (install থাকলে TensorFlow ডিফল্ট)। Keras 2-এর আচরণের উপর নির্ভর করা পুরনো কোড `tf_keras` package install করে
`TF_USE_LEGACY_KERAS=1` সেট করতে পারে।

মডেল বর্ণনার দুটি দৈনন্দিন উপায়:

* **Sequential API** - একটির পর একটি প্রয়োগ হওয়া layer-এর একটি list। সোজা stack-এর জন্য নিখুঁত।
* **Functional API** - একটি `Input` বানান, ফাংশনের মতো tensor-এর উপর layer কল করেন, এবং ইনপুট-আউটপুটকে
  `keras.Model(inputs, outputs)`-এ মোড়েন। এটি একাধিক ইনপুট বা আউটপুট, শাখা, শেয়ার করা layer ও skip connection (ResNet ও
  transformer-এর মতো) সমর্থন করে।

তারপর training চক্র:

```text
 build model ──> compile(optimizer, loss, metrics) ──> fit(train data, validation data, epochs, callbacks)
                                                          │   প্রতিটি epoch-এ:
                                                          │     প্রতি batch: forward, loss, GradientTape, update
                                                          │     validation চালাও, প্রতিটি callback কল করো
                                                          ▼
                                    evaluate(test data) ──> save("model.keras") ──> load_model / export
```

* **compile** জুড়ে দেয় optimiser (weight কীভাবে update হবে, যেমন Adam), loss ("ভুল" মানে কী) এবং metric (কী রিপোর্ট হবে,
  যেমন accuracy)।
* **fit** epoch চালায় এবং একটি `History` অবজেক্ট ফেরত দেয়, যার `.history` dict-এ প্রতি epoch-এর loss থাকে।
* **evaluate** মডেল যে ডেটায় কখনো train হয়নি তার উপর loss ও metric মাপে।
* **Callback** হলো এমন অবজেক্ট যার মেথড (`on_epoch_end`, `on_train_end`...) Keras নির্দিষ্ট মুহূর্তে কল করে। `EarlyStopping`
  থামায় যখন monitor করা মান `patience` epoch ধরে উন্নত হয়নি। `ModelCheckpoint` মডেলকে disk-এ save করে, চাইলে শুধু উন্নতি
  হলেই।
* **`tf.data`** ইনপুট pipeline বানায়: `from_tensor_slices`, `shuffle`, `batch`, `map` ও `prefetch` সবকিছু এক বিশাল অ্যারেতে
  না তুলে দক্ষভাবে ডেটা stream করে।

## বাস্তব জীবনের উপমা

Keras হলো দুই জোড়া control-ওয়ালা ড্রাইভিং স্কুলের গাড়ি। `compile` হলো রুট, নিয়ম আর পরীক্ষক কী নম্বর দেবেন তা ঠিক করা।
`fit` হলো ক্লাস: চক্করের পর চক্কর (epoch), প্রতিটি ছোট ছোট drive (batch) দিয়ে গড়া। callback হলো পাশের সিটের প্রশিক্ষক:
`EarlyStopping` বলেন "তিন ক্লাসে আপনার উন্নতি হয়নি, থামি এবং আপনার সেরা drive-টাই রেকর্ডে রাখি", আর `ModelCheckpoint` প্রতিবার
আপনি নতুন ব্যক্তিগত রেকর্ড করলে আপনার license ফর্মের একটি ছবি তুলে রাখে। `evaluate` হলো কখনো না চালানো রাস্তায় চূড়ান্ত
পরীক্ষা।

## কোড উদাহরণ

callback দিয়ে `fit` যা করে, রান করার মতো সাধারণ পাইথনে তার মডেল। এখানকার "model" শুধু আগে থেকে রেকর্ড করা loss আবার শোনায়;
আসল বিষয় হলো control flow।

```python
class Callback:
    def on_epoch_end(self, epoch, logs, model):
        pass

class History(Callback):
    def __init__(self):
        self.history = {}
    def on_epoch_end(self, epoch, logs, model):
        for key, value in logs.items():
            self.history.setdefault(key, []).append(value)

class StopAtTarget(Callback):
    """A custom callback: stop as soon as val_loss is good enough."""
    def __init__(self, target):
        self.target = target
    def on_epoch_end(self, epoch, logs, model):
        if logs["val_loss"] <= self.target:
            print(f"  StopAtTarget: val_loss reached {self.target}, stopping")
            model.stop_training = True

class FakeModel:
    def __init__(self, losses, val_losses):
        self.losses, self.val_losses = losses, val_losses
        self.stop_training = False
    def train_one_epoch(self, epoch):
        return {"loss": self.losses[epoch], "val_loss": self.val_losses[epoch]}

def fit(model, epochs, callbacks):
    history = History()
    for epoch in range(epochs):
        logs = model.train_one_epoch(epoch)
        print(f"Epoch {epoch + 1}/{epochs} - loss: {logs['loss']:.2f} - val_loss: {logs['val_loss']:.2f}")
        for cb in [history] + callbacks:
            cb.on_epoch_end(epoch, logs, model)
        if model.stop_training:
            break
    return history

model = FakeModel([0.90, 0.55, 0.41, 0.33, 0.29], [0.95, 0.62, 0.48, 0.40, 0.41])
h = fit(model, epochs=5, callbacks=[StopAtTarget(0.45)])
print("epochs run:", len(h.history["loss"]))
```

আসল Keras 3 সংস্করণ (TensorFlow install লাগে, MNIST download করে, তাই এখানে `norun`):

```python norun
import keras
import tensorflow as tf
from keras import layers

(x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()
x_train = x_train.reshape(-1, 784).astype("float32") / 255.0
x_test = x_test.reshape(-1, 784).astype("float32") / 255.0

# Sequential: a straight stack
model = keras.Sequential([
    keras.Input(shape=(784,)),
    layers.Dense(128, activation="relu"),
    layers.Dropout(0.2),
    layers.Dense(10),                       # 10 logits, no softmax
])

# Functional: the same network as a graph of calls
inputs = keras.Input(shape=(784,))
h = layers.Dense(128, activation="relu")(inputs)
h = layers.Dropout(0.2)(h)
outputs = layers.Dense(10)(h)
functional_model = keras.Model(inputs, outputs)

model.summary()                             # Total params: 101,770

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=1e-3),
    loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
    metrics=["accuracy"],
)

train_ds = (tf.data.Dataset.from_tensor_slices((x_train[:50000], y_train[:50000]))
            .shuffle(10_000)
            .batch(64)
            .prefetch(tf.data.AUTOTUNE))
val_ds = tf.data.Dataset.from_tensor_slices((x_train[50000:], y_train[50000:])).batch(256)

callbacks = [
    keras.callbacks.EarlyStopping(monitor="val_loss", patience=3, restore_best_weights=True),
    keras.callbacks.ModelCheckpoint("best.keras", monitor="val_loss", save_best_only=True),
]
history = model.fit(train_ds, validation_data=val_ds, epochs=30, callbacks=callbacks)

test_loss, test_acc = model.evaluate(x_test, y_test, verbose=0)
print(f"test accuracy: {test_acc:.3f}")

model.save("digits.keras")                  # architecture + weights + optimizer state
restored = keras.models.load_model("digits.keras")
model.export("digits_savedmodel")           # TF SavedModel for TF Serving or LiteRT conversion
```

## ধাপে ধাপে বিশ্লেষণ

1. সাধারণ পাইথন মডেলে `fit` epoch-এর উপর loop চালায়, মডেলের কাছে সেই epoch-এর log চায় এবং **প্রতিটি** callback-কে দেয়।
   `History` সবসময় প্রথমে যোগ হয় - এ কারণেই Keras-এর `fit` সেটি ফেরত দেয়।
2. `StopAtTarget` একটি custom Keras callback-এর কাজই করে: `model.stop_training = True` সেট করে, আর loop epoch-এর পর সেই
   flag যাচাই করে। `0.40 <= 0.45` বলে epoch 4-এর পর training থামে।
3. Keras স্ক্রিপ্টে pixel-কে 0-1-এ scale করা হয় এবং প্রতিটি 28x28 ছবিকে 784টি সংখ্যায় flatten করা হয়।
4. Sequential ও Functional মডেল হুবহু একই: প্রথম Dense layer-এ 784 x 128 + 128 = 100,480 parameter, Dropout-এ 0, আউটপুট
   layer-এ 128 x 10 + 10 = 1,290, মোট 101,770।
5. আউটপুট layer-এ কোনো activation নেই, তাই loss-এ `from_logits=True`। এই জুটি softmax layer যোগ করার চেয়ে সংখ্যাগতভাবে
   বেশি স্থিতিশীল।
6. `train_ds` 10,000-example-এর buffer দিয়ে shuffle করে, 64 করে batch বানায় (50,000 example-এ প্রতি epoch-এ 782 step, শেষ
   batch অসম্পূর্ণ) এবং বর্তমান batch train হওয়ার সময় পরেরটি prefetch করে।
7. `EarlyStopping` `val_loss` দেখে; 3 epoch উন্নতি না হলে থামে এবং `restore_best_weights=True`-এর কারণে মডেল সেরা weight নিয়ে
   শেষ হয়। Keras 3-এ আগে না থেমে সব epoch শেষ হলেও এই restore ঘটে। `save_best_only=True` সহ `ModelCheckpoint` শুধু উন্নতি
   হলেই `best.keras` লেখে, তাই crash হলেও সেরা মডেলটি হারায় না।
8. `model.save("digits.keras")` একটি zip ফাইল লেখে। `model.export(...)` লেখে TensorFlow **SavedModel**, যে format TF Serving
   এবং ফোন ও microcontroller-এর জন্য **LiteRT** (2024 সালে TensorFlow Lite-এর নতুন নাম) converter ব্যবহার করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণ `fit`-এর callback দিকটি দেখিয়েছে। এটি দেখায় **ডেটার দিকটি**: `map`, `shuffle` ও `batch`-এর মতো `tf.data`
pipeline কী করে, সাধারণ generator দিয়ে বানানো। ধাপগুলোর ক্রম কেন গুরুত্বপূর্ণ তাও এটি দেখায়।

```python
import random

def mapped(items, fn):
    for item in items:
        yield fn(item)

def shuffled(items, buffer_size, seed):
    rng, buffer = random.Random(seed), []
    for item in items:
        buffer.append(item)
        if len(buffer) > buffer_size:
            yield buffer.pop(rng.randrange(len(buffer)))
    rng.shuffle(buffer)
    yield from buffer

def batched(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

pixels = [0, 51, 102, 153, 204, 255, 51]
scaled = list(mapped(pixels, lambda p: round(p / 255, 1)))
print("scaled:", scaled)

right = batched(shuffled(range(8), buffer_size=4, seed=0), 3)
print("shuffle then batch:", list(right))

wrong = shuffled(batched(range(8), 3), buffer_size=4, seed=0)
print("batch then shuffle:", list(wrong))
```

এখানে নতুন যা আছে:

* প্রতিটি ধাপ অলস এবং আইটেম একটি একটি করে পাঠায়, তাই পুরো ডেটাসেট কখনো মেমরিতে রাখতে হয় না।
* scaling-এর মতো প্রতি-example কাজ হয় `map`-এ: `scaled: [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 0.2]`।
* আগে example shuffle করে পরে batch করলে সেগুলো batch-গুলোর মধ্যে মিশে যায়:
  `shuffle then batch: [[3, 4, 0], [5, 1, 6], [2, 7]]`। শেষ batch অসম্পূর্ণ।
* আগে batch করলে শুধু পুরো batch-গুলোর ক্রম বদলায়: `batch then shuffle: [[0, 1, 2], [6, 7], [3, 4, 5]]`। পাশাপাশি আইটেম
  সবসময় একসাথেই থাকে।
* buffer ডেটার চেয়ে ছোট, তাই shuffle কেবল আনুমানিক। `tf.data`-ও একইভাবে কাজ করে, এ কারণেই sorted ডেটায় বড় `buffer_size`
  দেওয়ার পরামর্শ।

## TensorFlow, নাকি PyTorch?

দুটোই পরিণত, দ্রুত ও বিনামূল্যের। 2026 সালে research, বেশিরভাগ নতুন open মডেল এবং Hugging Face ecosystem-এ PyTorch প্রধান
(সাম্প্রতিক `transformers` রিলিজগুলো PyTorch-কেন্দ্রিক)। বিদ্যমান production সিস্টেম, mobile ও edge deployment (LiteRT),
browser মডেল (TensorFlow.js) এবং TPU training-এ TensorFlow শক্ত অবস্থান ধরে রেখেছে। Keras 3 বাছাইয়ের চাপ কমায়: একটি Keras
মডেল PyTorch বা JAX backend-এও চলতে পারে। ধারণাগুলো একবার শিখুন - tensor, autodiff, layer, loss, optimiser, callback -
তাহলে framework বদলানো কেবল syntax-এর ব্যাপার।

## সাধারণ ভুলগুলো

* **loss আর শেষ layer না মেলা।** softmax আউটপুটের সাথে `from_logits=True`, অথবা কাঁচা logits-এর সাথে ডিফল্ট
  `from_logits=False` - তবুও "train" হয়, কিন্তু ফল খারাপ। একবার ঠিক করুন এবং দুটো সামঞ্জস্যপূর্ণ রাখুন।
* **ভুল label format।** integer label (`3`)-এর জন্য `SparseCategoricalCrossentropy`; one-hot label (`[0,0,0,1,...]`)-এর
  জন্য `CategoricalCrossentropy`।
* **training loss monitor করা।** `val_loss`-এর বদলে `loss` দেখে early stopping করলে overfitting কখনো ধরা পড়ে না।
* **batch করার পর shuffle।** `.batch(64).shuffle(...)` পুরো batch shuffle করে, example নয়। আগে shuffle, পরে batch।
* **পুরনো save-এর অভ্যাস।** Keras 3-এ `ModelCheckpoint`-এর path শেষ হতে হবে `.keras` দিয়ে (অথবা `save_weights_only=True`
  সহ `.weights.h5`), আর extension ছাড়া `model.save` error দেয়। SavedModel-এর জন্য `model.export` ব্যবহার করুন।
* **Dropout যে training আর inference-এ ভিন্ন আচরণ করে তা ভুলে যাওয়া।** `fit` এটি চালু করে; `predict` ও `evaluate` বন্ধ রাখে।
  inference-এর সময় `model(x, training=True)` কল করলে noisy prediction আসে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **parameter গুনুন।** 10টি ইনপুটে `Dense(32)`, তারপর `Dense(1)` - মোট কয়টি parameter? *প্রত্যাশিত:* `385`।
2. **প্রতি epoch-এ step।** 10,000টি example এবং আপনি `batch(128)` কল করলেন। `drop_remainder=True` সহ ও ছাড়া এক epoch-এ
   কয়টি step? *প্রত্যাশিত:* সহ `78`, ছাড়া `79`।
3. **হাতে early stopping।** `val_loss` হলো `0.70, 0.55, 0.56, 0.54, 0.57, 0.58, 0.59` এবং `patience=2`। কোন epoch-এর পর
   training থামে, আর `restore_best_weights=True` কোন epoch-এর weight ফিরিয়ে আনে? *প্রত্যাশিত:* epoch 6-এর পর থামে,
   epoch 4 ফিরিয়ে আনে।

অনুশীলন 1 আগে হাতে যাচাই করুন; `model.summary()` একই সংখ্যা দেখাবে।

## ছোট অ্যাসাইনমেন্ট

Functional API দিয়ে MNIST মডেলটি আবার লিখুন যাতে এর **দুটি আউটপুট** থাকে: digit (10 logits) এবং digit-টি জোড় কি না
(1 logit)। দুটি loss-এর একটি dictionary-সহ `compile` কলটি লিখুন, তারপর হাতে হিসাব করুন বাড়তি output head কয়টি parameter
যোগ করে। TensorFlow install থাকলে `EarlyStopping(patience=2, restore_best_weights=True)` দিয়ে কয়েক epoch train করুন এবং
restore করা মডেলের validation loss-এর সাথে `history.history`-র শেষ epoch-এর মান তুলনা করুন।

## সারসংক্ষেপ

* TensorFlow 2.16+-এ Keras 3 ডিফল্ট high-level API, এবং এটি JAX ও PyTorch-এও চলে।
* Sequential সোজা stack-এর জন্য; Functional API একাধিক ইনপুট/আউটপুট, শাখা ও skip সামলায়।
* `compile` optimiser, loss ও metric বাছে; `fit` train করে ও callback কল করে; `evaluate` অদেখা ডেটায় পরীক্ষা করে।
* `EarlyStopping` ও `ModelCheckpoint` validation loss-কে সিদ্ধান্তে রূপ দেয়; `tf.data` দক্ষভাবে batch খাওয়ায়।
* `model.save("name.keras")` দিয়ে save করুন; TF Serving ও LiteRT-এর জন্য `model.export()`।
* এরপর আপনি আধুনিক language model-এর পেছনের architecture-এর ভেতরে তাকাবেন: **transformer**।
