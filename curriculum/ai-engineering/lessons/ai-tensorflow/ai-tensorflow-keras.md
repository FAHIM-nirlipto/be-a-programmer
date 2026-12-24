---
id: ai-tensorflow-keras
title: "Keras 3 on TensorFlow: Build, Train, Save"
module: ai-tensorflow
order: 2
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ai-tensorflow-tensors]
objectives:
  - Build the same model with the Keras Sequential API and the Functional API, and know when each fits.
  - Train with compile, fit and evaluate, and pick a loss that matches the last layer (logits vs probabilities).
  - Control training with EarlyStopping and ModelCheckpoint callbacks and feed data with tf.data.
  - Save and reload a model in the .keras format and outline the routes to TF Serving and LiteRT.
  - Compare TensorFlow/Keras with PyTorch honestly.
challenges: [ai-tensorflow-ch-count-params, ai-tensorflow-ch-early-stopping-bug, ai-tensorflow-ch-predict-batches]
projects: []
quiz:
  - type: choice
    question: Which model needs the Functional API rather than keras.Sequential?
    options:
      - "Three Dense layers stacked one after another"
      - "A model that takes an image AND a text description as two inputs and predicts one label"
      - "A model with a Dropout layer"
      - "Any model with more than ten layers"
    answer: 1
    explanation: Sequential is a single straight line of layers with one input and one output. Multiple inputs or outputs, shared layers and skip connections need the Functional API (or subclassing).
  - type: output
    question: "Each Dense layer has inputs * units weights plus one bias per unit. What does this print?"
    code: |
      layers = [(4, 8), (8, 3)]   # (inputs, units)
      print(sum(i * o + o for i, o in layers))
    answer: "67"
    explanation: "4*8 + 8 = 40 and 8*3 + 3 = 27, so 67 trainable parameters - the same number model.summary() would report."
  - type: choice
    question: "Your last layer is layers.Dense(10) with no activation. Which loss setting is correct for integer labels?"
    options:
      - "SparseCategoricalCrossentropy() with the default from_logits=False"
      - "SparseCategoricalCrossentropy(from_logits=True)"
      - "MeanSquaredError()"
      - "BinaryCrossentropy()"
    answer: 1
    explanation: Without a softmax the outputs are raw logits, so the loss must apply softmax itself. With from_logits=False it would treat logits as probabilities and train badly.
  - type: output
    question: "A dataset has 1000 examples and batch size 32. What does this print (batches per epoch, without and with drop_remainder)?"
    code: |
      import math
      print(math.ceil(1000 / 32), 1000 // 32)
    answer: "32 31"
    explanation: 31 full batches use 992 examples and the remaining 8 form a 32nd, partial batch. batch(32, drop_remainder=True) throws that partial batch away, leaving 31.
  - type: choice
    question: "In Keras 3, how do you save the whole model (architecture, weights and optimizer state) in the native format?"
    options:
      - "model.save(\"my_model\") to a folder"
      - "model.save(\"my_model.keras\")"
      - "pickle.dump(model, f)"
      - "model.save_weights(\"my_model.txt\")"
    answer: 1
    explanation: Keras 3 uses a single .keras zip file. Saving to a bare folder (the old SavedModel route) is no longer what model.save does; use model.export() when you need a TF SavedModel for serving.
  - type: choice
    question: What does restore_best_weights=True do in EarlyStopping?
    options:
      - "Restarts training from the first epoch"
      - "At the end of training, puts back the weights from the epoch with the best monitored value instead of keeping the last epoch's weights"
      - "Saves the best model to disk"
      - "Lowers the learning rate when the loss stops improving"
    answer: 1
    explanation: Without it you keep the weights from the final epoch, which are usually a little worse because patience let the model run past its best point.
  - type: output
    question: What does this print?
    code: |
      history = {"val_loss": [0.9, 0.5, 0.4, 0.45]}
      losses = history["val_loss"]
      best = losses.index(min(losses)) + 1
      print(best, len(losses), losses[-1])
    answer: "3 4 0.45"
    explanation: "The lowest validation loss is in epoch 3, although 4 epochs ran and the last value is 0.45. restore_best_weights would bring back epoch 3."
  - type: choice
    question: Your data file lists all the cat images first and all the dog images after them. You use shuffle(buffer_size=100) on 20,000 examples. What happens?
    options:
      - "The data is perfectly shuffled"
      - "Batches stay mostly one class for long stretches, because the shuffle only mixes items inside a small window"
      - "TensorFlow raises an error because the buffer is too small"
      - "Half of the examples are dropped"
    answer: 1
    explanation: "The shuffle buffer holds only 100 items at a time, so a sorted file stays almost sorted. Use a buffer close to the dataset size or shuffle the file list first."
exercise:
  prompt: >
    Simulate `ModelCheckpoint(..., monitor="val_loss", save_best_only=True)`. Complete `should_save(current, best)`
    so a checkpoint is written only when the new validation loss is strictly lower than the best seen so far
    (an equal value is NOT an improvement). The program prints one line per epoch.
  language: python
  starter: |
    def should_save(current, best):
        # TODO: return True only for a real improvement
        return True

    val_losses = [0.80, 0.62, 0.65, 0.58, 0.58, 0.61]
    best = float("inf")
    for epoch, loss in enumerate(val_losses, start=1):
        if should_save(loss, best):
            best = loss
            print(f"epoch {epoch}: saved best.keras (val_loss={loss})")
        else:
            print(f"epoch {epoch}: skipped (best is still {best})")
  expectedOutput: |
    epoch 1: saved best.keras (val_loss=0.8)
    epoch 2: saved best.keras (val_loss=0.62)
    epoch 3: skipped (best is still 0.62)
    epoch 4: saved best.keras (val_loss=0.58)
    epoch 5: skipped (best is still 0.58)
    epoch 6: skipped (best is still 0.58)
  hint: For a loss, lower is better. Compare with < rather than <=.
  solution: |
    def should_save(current, best):
        return current < best

    val_losses = [0.80, 0.62, 0.65, 0.58, 0.58, 0.61]
    best = float("inf")
    for epoch, loss in enumerate(val_losses, start=1):
        if should_save(loss, best):
            best = loss
            print(f"epoch {epoch}: saved best.keras (val_loss={loss})")
        else:
            print(f"epoch {epoch}: skipped (best is still {best})")
---

## Why it matters

Writing a `GradientTape` loop by hand teaches you how training works, but nobody wants to rewrite batching,
metrics, validation, logging, checkpointing and early stopping for every project. **Keras** is the high-level API
that does this for you. It turns a model into four calls - build, `compile`, `fit`, `evaluate` - and adds
**callbacks** that watch training and react to it. Most TensorFlow code you will meet at work, and most
TensorFlow tutorials, are Keras code. Knowing what each call does underneath is what lets you debug it when the
accuracy is stuck at 10%.

## The simple explanation

Since **TensorFlow 2.16**, `pip install tensorflow` brings **Keras 3**, and the recommended import is simply
`import keras`. Keras 3 is *multi-backend*: the same model code can run on TensorFlow, JAX or PyTorch, chosen with
the `KERAS_BACKEND` environment variable (TensorFlow is the default when it is installed). Old code that depends on
Keras 2 behaviour can install the `tf_keras` package and set `TF_USE_LEGACY_KERAS=1`.

There are two everyday ways to describe a model:

* **Sequential API** - a list of layers applied one after another. Perfect for a plain stack.
* **Functional API** - you create an `Input`, call layers on tensors like functions, and wrap the inputs and
  outputs in `keras.Model(inputs, outputs)`. It supports several inputs or outputs, branches, shared layers and
  skip connections (as in ResNets and transformers).

Then the training cycle:

```text
 build model ──> compile(optimizer, loss, metrics) ──> fit(train data, validation data, epochs, callbacks)
                                                          │   for each epoch:
                                                          │     for each batch: forward, loss, GradientTape, update
                                                          │     run validation, call every callback
                                                          ▼
                                    evaluate(test data) ──> save("model.keras") ──> load_model / export
```

* **compile** wires up the optimiser (how to update weights, e.g. Adam), the loss (what "wrong" means) and the
  metrics (what to report, e.g. accuracy).
* **fit** runs the epochs and returns a `History` object whose `.history` dict holds the loss per epoch.
* **evaluate** measures loss and metrics on data the model has never trained on.
* **Callbacks** are objects whose methods (`on_epoch_end`, `on_train_end`...) Keras calls at fixed moments.
  `EarlyStopping` stops when the monitored value has not improved for `patience` epochs. `ModelCheckpoint` saves
  the model to disk, optionally only when it improves.
* **`tf.data`** builds input pipelines: `from_tensor_slices`, `shuffle`, `batch`, `map` and `prefetch` stream
  data to the model efficiently instead of loading everything into one giant array.

## Real-world analogy

Keras is a driving school car with dual controls. `compile` is choosing the route, the rules and what the
examiner will score. `fit` is the lessons: lap after lap (epochs), each made of short drives (batches). The
callbacks are the instructor in the passenger seat: `EarlyStopping` says "you have not improved in three lessons,
let us stop and keep your best drive on record", and `ModelCheckpoint` takes a photo of your licence form every
time you set a new personal best. `evaluate` is the final test on roads you have never driven.

## Code example

What `fit` does with callbacks, modelled in plain Python so you can run it. The "model" here only replays
pre-recorded losses; the control flow is the real point.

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

The real Keras 3 version (needs TensorFlow installed, downloads MNIST, so it is `norun` here):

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

## Step-by-step walkthrough

1. In the plain-Python model, `fit` loops over epochs, asks the model for the epoch's logs and hands them to
   **every** callback. `History` is always added first - that is why Keras's `fit` returns it.
2. `StopAtTarget` does what a custom Keras callback does: it sets `model.stop_training = True`, and the loop checks
   that flag after the epoch. Training stops after epoch 4 because `0.40 <= 0.45`.
3. In the Keras script, pixels are scaled to 0-1 and each 28x28 image is flattened to 784 numbers.
4. The Sequential and Functional models are identical: 784 x 128 + 128 = 100,480 parameters in the first Dense
   layer, 0 in Dropout, 128 x 10 + 10 = 1,290 in the output layer, 101,770 in total.
5. The output layer has no activation, so the loss uses `from_logits=True`. This combination is numerically more
   stable than adding a softmax layer.
6. `train_ds` shuffles with a 10,000-example buffer, groups examples into batches of 64 (782 steps per epoch for
   50,000 examples, the last batch partial) and prefetches the next batch while the current one trains.
7. `EarlyStopping` watches `val_loss`; after 3 epochs without improvement it stops and, because of
   `restore_best_weights=True`, the model ends with its best weights. In Keras 3 this restore also happens when all
   epochs finish without stopping early. `ModelCheckpoint` with `save_best_only=True` writes `best.keras` only on
   improvement, so a crash never costs you the best model.
8. `model.save("digits.keras")` writes one zip file. `model.export(...)` writes a TensorFlow **SavedModel**, the
   format used by TF Serving and by the converter to **LiteRT** (the 2024 new name of TensorFlow Lite) for phones
   and microcontrollers.

## Another worked example

The first example showed the callback side of `fit`. This one shows the **data side**: what a `tf.data` pipeline such as
`map`, `shuffle` and `batch` does, built from plain generators. It also shows why the order of the steps matters.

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

What is new here:

* Each stage is lazy and passes items on one at a time, so the whole dataset never has to be in memory.
* `map` is where per-example work such as scaling happens: `scaled: [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 0.2]`.
* Shuffling examples and then batching mixes them across batches:
  `shuffle then batch: [[3, 4, 0], [5, 1, 6], [2, 7]]`. The last batch is partial.
* Batching first only reorders whole batches: `batch then shuffle: [[0, 1, 2], [6, 7], [3, 4, 5]]`. The neighbours
  always stay together.
* The buffer is smaller than the data, so the shuffle is only approximate. `tf.data` works the same way, which is why a
  large `buffer_size` is advised for sorted data.

## TensorFlow or PyTorch?

Both are mature, fast and free. In 2026 PyTorch dominates research, most new open models and the Hugging Face
ecosystem (recent `transformers` releases focus on PyTorch). TensorFlow keeps a strong position in existing
production systems, mobile and edge deployment (LiteRT), browser models (TensorFlow.js) and TPU training. Keras 3
softens the choice: a Keras model can run on the PyTorch or JAX backend too. Learn the concepts once - tensors,
autodiff, layers, loss, optimiser, callbacks - and switching frameworks becomes a matter of syntax.

## Common mistakes

* **Mismatched loss and last layer.** Softmax output plus `from_logits=True`, or raw logits with the default
  `from_logits=False`, still "trains" but gives poor results. Decide once and keep them consistent.
* **Wrong label format.** Integer labels (`3`) need `SparseCategoricalCrossentropy`; one-hot labels
  (`[0,0,0,1,...]`) need `CategoricalCrossentropy`.
* **Monitoring training loss.** Early stopping on `loss` instead of `val_loss` never detects overfitting.
* **Shuffling after batching.** `.batch(64).shuffle(...)` shuffles whole batches, not examples. Shuffle first,
  then batch.
* **Using old save habits.** In Keras 3, `ModelCheckpoint` paths must end in `.keras` (or `.weights.h5` with
  `save_weights_only=True`), and `model.save` with no extension is an error. Use `model.export` for SavedModel.
* **Forgetting that Dropout behaves differently in training and inference.** `fit` enables it; `predict` and
  `evaluate` disable it. Calling `model(x, training=True)` at inference time gives noisy predictions.

## Try it yourself

Three short drills.

1. **Count parameters.** How many parameters do `Dense(32)` on 10 inputs followed by `Dense(1)` have? *Expected:*
   `385`.
2. **Steps per epoch.** There are 10,000 examples and you call `batch(128)`. How many steps does one epoch have with
   and without `drop_remainder=True`? *Expected:* `78` with it, `79` without.
3. **Early stopping by hand.** `val_loss` is `0.70, 0.55, 0.56, 0.54, 0.57, 0.58, 0.59` and `patience=2`. After which
   epoch does training stop, and which epoch's weights does `restore_best_weights=True` bring back? *Expected:* stops
   after epoch 6, restores epoch 4.

Check drill 1 by hand first; `model.summary()` will give the same number.

## Mini assignment

Rewrite the MNIST model with the Functional API so it has **two outputs**: the digit (10 logits) and whether
the digit is even (1 logit). Write down the `compile` call with a dictionary of two losses, then calculate by hand
how many parameters the extra output head adds. If TensorFlow is installed, train it for a few epochs with
`EarlyStopping(patience=2, restore_best_weights=True)` and compare the restored model's validation loss with the
last epoch's value in `history.history`.

## Summary

* Keras 3 is the default high-level API in TensorFlow 2.16+ and can also run on JAX and PyTorch.
* Sequential is for straight stacks; the Functional API handles multiple inputs/outputs, branches and skips.
* `compile` chooses optimiser, loss and metrics; `fit` trains and calls callbacks; `evaluate` tests on unseen data.
* `EarlyStopping` and `ModelCheckpoint` turn validation loss into decisions; `tf.data` feeds batches efficiently.
* Save with `model.save("name.keras")`; use `model.export()` for TF Serving and LiteRT.
* Next you will look inside the architecture behind modern language models: the **transformer**.
