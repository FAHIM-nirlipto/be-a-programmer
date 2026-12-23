---
id: ml-matplotlib
title: "Matplotlib: Figures, Axes and Plots That Explain"
module: ml-matplotlib
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ml-visualization]
objectives:
  - Explain matplotlib's Figure / Axes model and prefer the object-oriented API.
  - Draw line, scatter, bar and histogram plots with labels, legends and titles.
  - Compute the bin edges and counts a histogram draws.
  - Save figures to files for reports and READMEs.
challenges: [ml-matplotlib-ch-read-subplots, ml-matplotlib-ch-leaking-figures]
quiz:
  - type: choice
    question: In matplotlib, what is an Axes object?
    options:
      - "The x and y lines only"
      - "One plotting area inside a figure, with its own data, labels and ticks"
      - "The whole window"
      - "A colour map"
    answer: 1
    explanation: A Figure is the canvas; each Axes is one plot on it. fig, ax = plt.subplots() gives you both.
  - type: choice
    question: Which call creates a figure with 2 rows and 3 columns of plots?
    options: ["plt.figure(2, 3)", "plt.subplots(2, 3)", "plt.axes(6)", "plt.plot(2, 3)"]
    answer: 1
    explanation: plt.subplots(nrows, ncols) returns the figure and a 2x3 array of Axes.
  - type: output
    question: A histogram with 4 equal bins covers the range 0 to 20. What edges does this code print?
    code: |
      lo, hi, bins = 0, 20, 4
      width = (hi - lo) / bins
      print([lo + i * width for i in range(bins + 1)])
    answer: "[0.0, 5.0, 10.0, 15.0, 20.0]"
    explanation: 4 bins need 5 edges. The width is 20 / 4 = 5.0, so the edges are 0, 5, 10, 15 and 20 (as floats).
  - type: choice
    question: Your script calls fig.savefig("plot.png") after plt.show() and the PNG is blank. Why?
    options:
      - "PNG is not supported"
      - "plt.show() can close the figure in non-interactive use; save before showing"
      - "savefig needs dpi"
      - "The file name must end with .jpg"
    answer: 1
    explanation: Call savefig first, then show. After the window is closed the figure may be released.
exercise:
  prompt: >
    `plt.hist(data, bins=4)` splits the range from min to max into 4 equal bins and counts the values in each; the
    **last bin includes its right edge**. Compute the same edges and counts by hand and print them as
    `edges [...]` and `counts [...]`. The starter drops the maximum value because it forgets that last-bin rule.
  language: python
  starter: |
    data = [2, 3, 3, 5, 6, 7, 8, 9, 10, 14]
    bins = 4
    lo, hi = min(data), max(data)
    width = (hi - lo) / bins
    edges = [lo + i * width for i in range(bins + 1)]
    counts = [0] * bins
    for v in data:
        i = int((v - lo) // width)
        if i < bins:
            counts[i] += 1
    print("edges", edges)
    print("counts", counts)
  expectedOutput: |
    edges [2.0, 5.0, 8.0, 11.0, 14.0]
    counts [3, 3, 3, 1]
  hint: When the computed index equals bins (only the maximum value does that), put the value in the last bin with min(i, bins - 1).
  solution: |
    data = [2, 3, 3, 5, 6, 7, 8, 9, 10, 14]
    bins = 4
    lo, hi = min(data), max(data)
    width = (hi - lo) / bins
    edges = [lo + i * width for i in range(bins + 1)]
    counts = [0] * bins
    for v in data:
        i = min(int((v - lo) // width), bins - 1)
        counts[i] += 1
    print("edges", edges)
    print("counts", counts)
---

## Why it matters

matplotlib is the plotting library the rest of the Python data world is built on. pandas' `.plot()`, seaborn and
many scikit-learn display helpers (`ConfusionMatrixDisplay`, `PartialDependenceDisplay`) all draw with matplotlib
underneath. Knowing its object model means you can always fix a label, add a reference line or combine plots,
instead of fighting a high-level helper. And a well-made figure in a README is often the first thing a reviewer
looks at in your portfolio project.

Install it locally - plotting needs a display or a file, so matplotlib code in this lesson is "run locally":

```bash
pip install "matplotlib>=3.9" "numpy>=2.0,<3"
```

## The simple explanation

matplotlib has two layers:

* The **Figure** - the whole canvas (the image file or window).
* One or more **Axes** - individual plots on the canvas, each with an x-axis, y-axis, title and data.

There are two ways to use it. The quick `plt.plot(...)` style (pyplot state machine) draws on "the current axes".
The **object-oriented style** is clearer and is what professionals use:

```python norun
fig, ax = plt.subplots()          # one figure, one axes
ax.plot(x, y)                     # draw on THIS axes
ax.set_xlabel("epoch")
```

The core plot types and the method for each:

| Method | Draws | Typical ML use |
|---|---|---|
| `ax.plot(x, y)` | lines | training loss per epoch, learning curves |
| `ax.scatter(x, y, c=...)` | dots | feature vs target, clusters coloured by label |
| `ax.bar(labels, heights)` | bars | feature importance, counts per class |
| `ax.hist(values, bins=...)` | histogram | distribution of a feature or of errors |
| `ax.boxplot([...])` | box plots | compare distributions between groups |
| `ax.imshow(matrix)` | coloured grid | confusion matrix, correlation heatmap |

Every Axes has `set_title`, `set_xlabel`, `set_ylabel`, `legend()` (uses each plot's `label=`), `grid()` and
`axhline/axvline` for reference lines. `fig.savefig("name.png", dpi=150, bbox_inches="tight")` writes the file.

A **histogram** first computes **bin edges** (bins + 1 numbers from min to max) and **counts**; values equal to an
edge go into the bin on the right, except the maximum, which belongs to the last bin.

## Real-world analogy

The Figure is a noticeboard; each Axes is one poster pinned on it. You can pin one big poster or a grid of small
ones, and you write titles and labels on each poster separately. The pyplot shortcut is like saying "write on
whichever poster I touched last" - fine for one poster, confusing with six.

## Visual explanation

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

## Code example

A full figure with two plots (run locally; it writes `training_report.png`):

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

What `hist` computes before it draws anything, in plain Python:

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

## Step-by-step walkthrough

1. `plt.subplots(1, 2, figsize=(10, 4))` creates one figure, 10 x 4 inches, with an array of two Axes.
2. Two `plot` calls on `axes[0]` draw both loss curves; `label=` feeds the legend, `linestyle="--"` tells them
   apart even in black-and-white print.
3. `axvline` marks the epoch with the lowest validation loss - the point where training should have stopped.
4. `axes[1].hist` returns the counts and edges it computed, which is handy for checking; 15 bins need 16 edges.
5. `set(...)` sets several properties at once; `suptitle` titles the whole figure.
6. `tight_layout()` prevents labels from overlapping; `savefig` writes a crisp PNG for your report.
7. The plain-Python `histogram` shows the arithmetic: equal-width bins between min and max, the maximum value
   clamped into the last bin.

## Common mistakes

* **Mixing pyplot and object-oriented calls** on multi-plot figures, so labels land on the wrong plot.
* **Calling `plt.show()` before `savefig`**, getting an empty file.
* **Forgetting `plt.close(fig)`** in loops that create hundreds of figures - memory grows until the script dies.
* **Unlabelled axes** and missing units.
* **Default bin counts** for every histogram. Choose bins that fit the data's range and size.
* **Plotting unsorted x values with `plot`** - the line zig-zags back and forth. Sort by x or use `scatter`.

## Mini assignment

Run the training-report example locally. Then create a 2 x 2 figure from `datasets/ml/customers.csv`: a histogram
of age, a histogram of annual income, a scatter of income vs spending score and a bar chart of customers per
region. Give every Axes a title and axis labels with units, and save it as `customers_overview.png`.

## Summary

* A Figure holds one or more Axes; use `fig, ax = plt.subplots(...)` and call methods on `ax`.
* `plot`, `scatter`, `bar`, `hist`, `boxplot` and `imshow` cover most ML charts.
* A histogram is bin edges plus counts; the maximum goes in the last bin.
* Label everything, save before showing, close figures you no longer need.
