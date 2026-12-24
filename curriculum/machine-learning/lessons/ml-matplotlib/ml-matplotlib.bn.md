---
title: "Matplotlib: Figure, Axes এবং বোঝার মতো Plot"
objectives:
  - matplotlib-এর Figure / Axes মডেল ব্যাখ্যা করা এবং object-oriented API-কে অগ্রাধিকার দেওয়া।
  - label, legend ও শিরোনাম-সহ line, scatter, bar ও histogram plot আঁকা।
  - histogram যে bin edge ও count আঁকে তা হিসাব করা।
  - রিপোর্ট ও README-র জন্য figure ফাইলে সেভ করা।
quiz:
  - question: matplotlib-এ Axes অবজেক্ট কী?
    options:
      - "শুধু x ও y রেখা দুটি"
      - "figure-এর ভেতরে একটি plot এলাকা, যার নিজস্ব ডেটা, label ও tick আছে"
      - "পুরো window-টি"
      - "একটি colour map"
    explanation: Figure হলো ক্যানভাস; প্রতিটি Axes তার উপর একটি plot। fig, ax = plt.subplots() দুটোই দেয়।
  - question: কোন কলটি 2 সারি ও 3 কলাম plot-সহ একটি figure বানায়?
    options: ["plt.figure(2, 3)", "plt.subplots(2, 3)", "plt.axes(6)", "plt.plot(2, 3)"]
    explanation: plt.subplots(nrows, ncols) figure এবং Axes-এর একটি 2x3 array ফেরত দেয়।
  - question: 4টি সমান bin-এর একটি histogram 0 থেকে 20 পর্যন্ত বিস্তৃত। এই কোডটি কোন edge গুলো প্রিন্ট করে?
    explanation: 4টি bin-এ 5টি edge লাগে। width হলো 20 / 4 = 5.0, তাই edge গুলো 0, 5, 10, 15 ও 20 (float হিসেবে)।
  - question: আপনার স্ক্রিপ্ট plt.show()-এর পরে fig.savefig("plot.png") কল করে এবং PNG-টি ফাঁকা আসে। কেন?
    options:
      - "PNG সমর্থিত নয়"
      - "non-interactive ব্যবহারে plt.show() figure বন্ধ করে দিতে পারে; দেখানোর আগে সেভ করুন"
      - "savefig-এ dpi লাগে"
      - "ফাইলের নাম .jpg দিয়ে শেষ হতে হবে"
    explanation: আগে savefig, পরে show কল করুন। window বন্ধ হওয়ার পর figure মুছে যেতে পারে।
  - question: এটি 3-বিন্দুর moving average হিসাব করে, যা noisy curve মসৃণ করার প্রচলিত উপায়। এটি কী প্রিন্ট করে?
    explanation: window গুলো (9, 6, 6), (6, 6, 3) ও (6, 3, 3), যাদের mean 7, 5 ও 4। পাঁচটি বিন্দু থেকে তিনটি পূর্ণ window হয়।
  - question: ax.plot(..., label=...) দিয়ে দুটি রেখা আঁকলেন কিন্তু কোনো legend দেখা গেল না। কী বাদ পড়েছে?
    options:
      - "ax.legend() কল করা"
      - "দ্বিতীয় একটি figure"
      - "আঁকার আগে plt.close() কল করা"
      - "label গুলো সংখ্যা হতে হবে"
    explanation: label= কেবল প্রতিটি রেখার নাম জমা রাখে। সেগুলো দেখানোর box আঁকে ax.legend()।
exercise:
  prompt: >
    `plt.hist(data, bins=4)` min থেকে max পর্যন্ত পরিসরকে 4টি সমান bin-এ ভাগ করে প্রতিটিতে মান গোনে; **শেষ bin তার ডান প্রান্তটিও
    ধরে**। একই edge ও count হাতে হিসাব করে `edges [...]` ও `counts [...]` আকারে প্রিন্ট করুন। starter কোডটি শেষ-bin-এর নিয়ম ভুলে
    যাওয়ায় সর্বোচ্চ মানটি বাদ দেয়।
  hint: হিসাব করা index যখন bins-এর সমান হয় (কেবল সর্বোচ্চ মানেই হয়), তখন min(i, bins - 1) দিয়ে মানটি শেষ bin-এ রাখুন।
---

## কেন এটা গুরুত্বপূর্ণ

matplotlib হলো সেই plotting লাইব্রেরি যার উপর পাইথনের ডেটা জগতের বাকিটা গড়া। pandas-এর `.plot()`, seaborn এবং scikit-learn-এর
অনেক display helper (`ConfusionMatrixDisplay`, `PartialDependenceDisplay`) ভেতরে ভেতরে matplotlib দিয়েই আঁকে। এর object model
জানলে কোনো high-level helper-এর সাথে কুস্তি না করেই আপনি সবসময় একটি label ঠিক করতে, একটি reference line যোগ করতে বা plot একত্র
করতে পারবেন। আর README-তে একটি সুন্দর figure প্রায়ই আপনার portfolio প্রজেক্টে reviewer-এর প্রথম চোখ পড়ার জায়গা।

নিজের কম্পিউটারে ইনস্টল করুন - plot করতে একটি display বা ফাইল লাগে, তাই এই লেসনের matplotlib কোড "run locally":

```bash
pip install "matplotlib>=3.9" "numpy>=2.0,<3"
```

## সহজ ব্যাখ্যা

matplotlib-এর দুটি স্তর:

* **Figure** - পুরো ক্যানভাস (ছবির ফাইল বা window)।
* এক বা একাধিক **Axes** - ক্যানভাসের উপর আলাদা আলাদা plot, প্রতিটির নিজস্ব x-axis, y-axis, শিরোনাম ও ডেটা।

ব্যবহারের উপায় দুটি। দ্রুত `plt.plot(...)` ধাঁচ (pyplot state machine) "বর্তমান axes"-এ আঁকে। **Object-oriented ধাঁচ** বেশি স্পষ্ট
এবং পেশাদাররা এটাই ব্যবহার করেন:

```python norun
fig, ax = plt.subplots()          # one figure, one axes
ax.plot(x, y)                     # draw on THIS axes
ax.set_xlabel("epoch")
```

মূল plot-এর ধরন এবং প্রতিটির মেথড:

| মেথড | যা আঁকে | ML-এ প্রচলিত ব্যবহার |
|---|---|---|
| `ax.plot(x, y)` | রেখা | প্রতি epoch-এ training loss, learning curve |
| `ax.scatter(x, y, c=...)` | বিন্দু | feature বনাম target, label অনুযায়ী রং করা cluster |
| `ax.bar(labels, heights)` | bar | feature importance, প্রতি class-এর count |
| `ax.hist(values, bins=...)` | histogram | একটি feature বা error-এর বিন্যাস |
| `ax.boxplot([...])` | box plot | গ্রুপভেদে বিন্যাস তুলনা |
| `ax.imshow(matrix)` | রঙিন গ্রিড | confusion matrix, correlation heatmap |

প্রতিটি Axes-এ আছে `set_title`, `set_xlabel`, `set_ylabel`, `legend()` (প্রতিটি plot-এর `label=` ব্যবহার করে), `grid()` এবং
reference line-এর জন্য `axhline/axvline`। `fig.savefig("name.png", dpi=150, bbox_inches="tight")` ফাইলটি লেখে।

**histogram** আগে **bin edge** (min থেকে max পর্যন্ত bins + 1টি সংখ্যা) ও **count** হিসাব করে; কোনো edge-এর সমান মান যায় ডান পাশের
bin-এ, কেবল সর্বোচ্চটি ছাড়া, যা শেষ bin-এর।

## বাস্তব জীবনের উপমা

Figure হলো একটি নোটিশ বোর্ড; প্রতিটি Axes তাতে পিন করা একটি পোস্টার। একটি বড় পোস্টার লাগাতে পারেন বা ছোট ছোট পোস্টারের একটি গ্রিড,
আর প্রতিটি পোস্টারে আলাদা শিরোনাম ও label লেখেন। pyplot-এর শর্টকাট হলো "শেষ যে পোস্টারটি ছুঁয়েছি তাতে লেখো" বলার মতো - একটি
পোস্টারে ঠিক আছে, ছয়টিতে গোলমাল।

## ছবিতে ব্যাখ্যা

```text
 Figure (fig) ---------------------------------------------+
 |  Axes  axes[0]                  Axes  axes[1]           |
 |  +--------------------------+   +---------------------+ |
 |  | title: Training loss     |   | title: Errors       | |
 |  | y  \                     |   |  #                  | |
 |  |     \___                 |   |  # #                | |
 |  |         \______ train    |   |  # # # #            | |
 |  |  ---------------- val    |   |  # # # # #          | |
 |  +------------ x: epoch ----+   +----- x: error ------+ |
 +---------------------------------------------------------+
```

## কোড উদাহরণ

দুটি plot-সহ একটি পূর্ণ figure (নিজের মেশিনে চালান; এটি `training_report.png` লেখে):

```python norun
import matplotlib.pyplot as plt
import numpy as np

epochs = np.arange(1, 21)
train_loss = 1.0 / epochs + 0.05
val_loss = 1.0 / epochs + 0.08 + 0.004 * epochs      # starts rising: overfitting

rng = np.random.default_rng(0)
errors = rng.normal(0, 25, size=200)                 # prediction errors in thousand taka

fig, axes = plt.subplots(1, 2, figsize=(10, 4))

axes[0].plot(epochs, train_loss, label="train")
axes[0].plot(epochs, val_loss, label="validation", linestyle="--")
best = epochs[np.argmin(val_loss)]
axes[0].axvline(best, color="grey", linewidth=1)
axes[0].set(title="Loss per epoch", xlabel="epoch", ylabel="loss")
axes[0].legend()

counts, edges, _ = axes[1].hist(errors, bins=15, edgecolor="black")
axes[1].axvline(0, color="red")
axes[1].set(title="Prediction errors", xlabel="error (thousand taka)", ylabel="count")

fig.suptitle("House price model - training report")
fig.tight_layout()
fig.savefig("training_report.png", dpi=150, bbox_inches="tight")
print(len(edges), "edges,", int(counts.sum()), "values")   # 16 edges, 200 values
```

আঁকার আগে `hist` যা হিসাব করে, সাধারণ পাইথনে:

```python
def histogram(values, bins):
    lo, hi = min(values), max(values)
    width = (hi - lo) / bins
    edges = [round(lo + i * width, 2) for i in range(bins + 1)]
    counts = [0] * bins
    for v in values:
        counts[min(int((v - lo) // width), bins - 1)] += 1
    return edges, counts

errors = [-42, -20, -15, -8, -3, 0, 2, 5, 9, 11, 18, 35]
edges, counts = histogram(errors, 4)
print("edges :", edges)
print("counts:", counts)
for left, c in zip(edges, counts):
    print(f"{left:>7} | {'#' * c}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `plt.subplots(1, 2, figsize=(10, 4))` 10 x 4 ইঞ্চির একটি figure বানায়, সাথে দুটি Axes-এর একটি array।
2. `axes[0]`-তে দুটি `plot` কল দুটি loss curve আঁকে; `label=` legend-কে তথ্য দেয়, `linestyle="--"` সাদা-কালো প্রিন্টেও এদের আলাদা
   করে রাখে।
3. `axvline` সবচেয়ে কম validation loss-এর epoch চিহ্নিত করে - যেখানে ট্রেনিং থামানো উচিত ছিল।
4. `axes[1].hist` হিসাব করা count ও edge ফেরত দেয়, যা যাচাইয়ে কাজে লাগে; 15টি bin-এ 16টি edge লাগে।
5. `set(...)` একবারে কয়েকটি property বসায়; `suptitle` পুরো figure-এর শিরোনাম দেয়।
6. `tight_layout()` label একটির উপর আরেকটি পড়া আটকায়; `savefig` রিপোর্টের জন্য ঝকঝকে PNG লেখে।
7. সাধারণ পাইথনের `histogram` হিসাবটি দেখায়: min ও max-এর মধ্যে সমান চওড়া bin, সর্বোচ্চ মানটি শেষ bin-এ আটকে রাখা।

## আরেকটি উদাহরণ

বাস্তব training curve noisy হয়, তাই রিপোর্টে সাধারণত কাঁচা মানের উপর একটি **moving average** দেখানো হয়। আমরা `ax.plot`-এ যে দুটি
লিস্ট দিতেন ঠিক সেগুলো তৈরি করব, সেরা epoch খুঁজব এবং মসৃণ রেখাটির একটি text preview প্রিন্ট করব।

```python
val_loss = [0.90, 0.62, 0.70, 0.48, 0.55, 0.41, 0.47, 0.43, 0.52, 0.50, 0.61]

def moving_average(values, window):
    return [sum(values[i:i + window]) / window
            for i in range(len(values) - window + 1)]

window = 3
smooth = moving_average(val_loss, window)
epochs = list(range(window, len(val_loss) + 1))    # x values for the smooth line

best_raw = val_loss.index(min(val_loss)) + 1
best_smooth = epochs[smooth.index(min(smooth))]
print("points:", len(val_loss), "raw,", len(smooth), "smoothed")
print("best raw epoch:", best_raw)
print("best smoothed epoch:", best_smooth)

for epoch, value in zip(epochs, smooth):
    mark = "  <- lowest" if epoch == best_smooth else ""
    print(f"{epoch:>2} {value:.3f} {'#' * round(value * 40)}{mark}")

# ax.plot(range(1, len(val_loss) + 1), val_loss, alpha=0.4, label="raw")
# ax.plot(epochs, smooth, label="3-epoch average")
```

এখানে নতুন যা আছে:

* 11টি মানের উপর 3-এর window থেকে 9টি গড় হয়, তাই প্রোগ্রাম প্রিন্ট করে `points: 11 raw, 9 smoothed`।
* মসৃণ রেখার x মান শুরু হয় epoch 3 থেকে। `plot`-এর x ও y লিস্ট সমান দৈর্ঘ্যের হতে হয়, নইলে `ValueError` ওঠে।
* কাঁচা minimum হলো `best raw epoch: 6`, কিন্তু মসৃণটির `best smoothed epoch: 8`। পেছনমুখী average ডেটার চেয়ে পিছিয়ে থাকে, তাই
  trend বুঝতে এটি পড়ুন আর মডেল বাছতে কাঁচা মান ব্যবহার করুন।
* text bar গুলো নামে, তারপর আবার ওঠে - **overfitting**-এর সেই আকৃতি, যা প্রথম উদাহরণের পূর্ণ figure দুটি রেখা দিয়ে দেখিয়েছিল।

## সাধারণ ভুলগুলো

* বহু-plot figure-এ **pyplot ও object-oriented কল মেশানো**, ফলে label ভুল plot-এ পড়ে।
* **`savefig`-এর আগে `plt.show()` কল করা**, ফলে ফাঁকা ফাইল পাওয়া।
* শত শত figure বানানো লুপে **`plt.close(fig)` ভুলে যাওয়া** - স্ক্রিপ্ট মরা পর্যন্ত মেমরি বাড়তে থাকে।
* **label-হীন axis** এবং একক না থাকা।
* প্রতিটি histogram-এ **ডিফল্ট bin সংখ্যা।** ডেটার পরিসর ও আকার অনুযায়ী bin বাছুন।
* **না সাজানো x মান `plot` করা** - রেখা এদিক-ওদিক আঁকাবাঁকা হয়। x অনুযায়ী সাজান বা `scatter` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি Playground-এ করুন; তৃতীয়টি যেখানে matplotlib ইনস্টল আছে সেখানে।

1. **Edge।** 0 থেকে 100 পর্যন্ত 5টি সমান bin-এর edge প্রিন্ট করুন। *প্রত্যাশিত:* `[0.0, 20.0, 40.0, 60.0, 80.0, 100.0]`।
2. **Count।** উপরের `histogram` ফাংশন দিয়ে `[1, 2, 2, 3, 9, 10]`-কে 3টি bin-এ গুনে count প্রিন্ট করুন।
   *প্রত্যাশিত:* `[4, 0, 2]`।
3. **আপনার প্রথম figure।** `x = [1, 2, 3, 4]` বনাম `y = [1, 4, 9, 16]` plot করুন শিরোনাম, দুটি axis label ও একটি legend-সহ, এবং
   `squares.png` নামে সেভ করুন। *প্রত্যাশিত:* একটি PNG ফাইল, যাতে একটি ঊর্ধ্বমুখী curve আর চারটি লেখাই দেখা যায়।

সেভ করা প্রতিটি ছবি খুলে একজন অপরিচিতের চোখে পড়ুন। একক না থাকা ভুলটিই মানুষ সবার আগে ধরে।

## ছোট অ্যাসাইনমেন্ট

training report উদাহরণটি নিজের মেশিনে চালান। তারপর `datasets/ml/customers.csv` থেকে একটি 2 x 2 figure বানান: age-এর histogram,
annual income-এর histogram, income বনাম spending score-এর scatter এবং প্রতি region-এর কাস্টমার সংখ্যার bar chart। প্রতিটি Axes-এ
শিরোনাম ও একক-সহ axis label দিন, এবং `customers_overview.png` নামে সেভ করুন।

## সারসংক্ষেপ

* Figure-এ থাকে এক বা একাধিক Axes; `fig, ax = plt.subplots(...)` ব্যবহার করে `ax`-এ মেথড কল করুন।
* `plot`, `scatter`, `bar`, `hist`, `boxplot` ও `imshow` বেশিরভাগ ML চার্ট সামলায়।
* histogram হলো bin edge আর count; সর্বোচ্চ মান শেষ bin-এ যায়।
* সবকিছুতে label দিন, দেখানোর আগে সেভ করুন, দরকার ফুরানো figure বন্ধ করুন।
