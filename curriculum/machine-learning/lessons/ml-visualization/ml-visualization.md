---
id: ml-visualization
title: "Data Visualisation: Choosing the Right Chart"
module: ml-visualization
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [ml-pandas]
objectives:
  - Match a question to a chart type - histogram, bar, scatter, line, box plot.
  - Explain why summary numbers alone can hide important patterns.
  - Bin numeric data into a histogram by hand.
  - Apply basic rules for honest, readable charts.
challenges: [ml-visualization-ch-category-bars, ml-visualization-ch-chart-choice]
quiz:
  - type: choice
    question: You want to see how house prices are distributed (skewed? two peaks?). Which chart fits best?
    options: ["Pie chart", "Histogram", "Line chart", "Scatter plot of price vs id"]
    answer: 1
    explanation: A histogram groups a single numeric column into bins and shows how many values fall in each.
  - type: choice
    question: Which chart best shows the relationship between study hours and final score?
    options: ["Scatter plot", "Bar chart of averages per student id", "Pie chart", "Histogram of study hours"]
    answer: 0
    explanation: A scatter plot places each student as a point with x = hours and y = score, revealing trend, spread and outliers.
  - type: output
    question: What does this print?
    code: |
      values = [3, 7, 12, 14, 19, 21]
      bins = {}
      for v in values:
          start = v // 10 * 10
          bins[start] = bins.get(start, 0) + 1
      print(bins)
    answer: "{0: 2, 10: 3, 20: 1}"
    explanation: v // 10 * 10 rounds each value down to the start of its 10-wide bin. 3 and 7 fall in 0-9, 12, 14, 19 in 10-19, and 21 in 20-29.
  - type: choice
    question: A bar chart's y-axis starts at 95 instead of 0, so a 96 vs 98 difference looks huge. What is the problem?
    options:
      - "Nothing, it is just zoomed in"
      - "It exaggerates a small difference - bar charts should start at zero"
      - "Bar charts should never have a y-axis"
      - "The colours are wrong"
    answer: 1
    explanation: Bar length encodes the value, so a truncated axis misleads. Line charts may zoom; bar charts should start at 0.
  - type: output
    question: This draws a text bar chart. What does it print?
    code: |
      sales = {"Jan": 30, "Feb": 50}
      for month, value in sales.items():
          print(month, "#" * (value // 10))
    answer: |
      Jan ###
      Feb #####
    explanation: Each bar gets one "#" per 10 units, so 30 gives three and 50 gives five. The bar length encodes the value.
  - type: choice
    question: You want to show how daily website visits changed during the last 90 days. Which chart fits best?
    options: ["Pie chart", "Line chart", "Histogram of the dates", "Scatter plot of visits against user id"]
    answer: 1
    explanation: The x-axis is time in order, and a line chart shows the trend, the weekly pattern and sudden jumps.
exercise:
  prompt: >
    Draw a **text histogram** of the exam scores with bins of width 10. For each bin from the lowest to the highest
    that contains data, print `start-end | ###` with one `#` per score, for example `60-69 | ####`. The starter only
    prints the raw counts.
  language: python
  starter: |
    scores = [45, 52, 58, 61, 63, 67, 68, 71, 74, 75, 79, 82, 88, 91]
    counts = {}
    for s in scores:
        start = s // 10 * 10
        counts[start] = counts.get(start, 0) + 1
    print(counts)
  expectedOutput: |
    40-49 | #
    50-59 | ##
    60-69 | ####
    70-79 | ####
    80-89 | ##
    90-99 | #
  hint: Loop over sorted(counts) and print the bin start, start + 9 and '#' * counts[start].
  solution: |
    scores = [45, 52, 58, 61, 63, 67, 68, 71, 74, 75, 79, 82, 88, 91]
    counts = {}
    for s in scores:
        start = s // 10 * 10
        counts[start] = counts.get(start, 0) + 1
    for start in sorted(counts):
        print(f"{start}-{start + 9} | {'#' * counts[start]}")
---

## Why it matters

Numbers summarise; pictures reveal. Two datasets can have the same mean, the same standard deviation and the same
correlation and still look completely different when plotted - one a neat line, another a curve, another a
cloud with a single extreme point pulling everything. A chart shows skew, gaps, clusters, outliers and data errors
in a second. In ML work you plot before modelling (to understand the data), during modelling (learning curves,
residuals) and after (to explain results to people who will never read a confusion matrix).

## The simple explanation

Start from the **question**, then pick the chart:

| Question | Chart | Notes |
|---|---|---|
| How is one numeric column distributed? | **Histogram** | bins on x, count on y; try several bin widths |
| How do groups compare on a number? | **Bar chart** | one bar per category; y-axis starts at 0 |
| Are two numeric columns related? | **Scatter plot** | one dot per row; add colour for a third variable |
| How does a value change over time? | **Line chart** | x is time, ordered |
| How do distributions compare across groups? | **Box plot** | median, IQR box, whiskers, outliers |
| Which columns move together? | **Correlation heatmap** | colour = correlation |

Rules of honest, readable charts:

1. **Label everything** - title, axis names, units ("price (thousand taka)").
2. **Bar charts start at zero**, because bar length is the message.
3. **One message per chart.** If it needs a paragraph to explain, split it.
4. **Avoid pie charts** with more than three or four slices; people compare lengths far better than angles.
5. **Use colour for meaning**, not decoration, and make sure it still reads for colour-blind viewers.

In Python, **matplotlib** is the foundation library; **pandas** has quick `.plot()` helpers built on it; **seaborn**
adds statistical charts with less code. The next lesson covers matplotlib in detail.

## Real-world analogy

Describing a city with only its average building height tells a visitor almost nothing - it could be all
three-storey houses, or mostly huts plus a few skyscrapers. A photo of the skyline (the chart) answers that
instantly. Summary statistics are the average height; visualisation is the photo.

## Visual explanation

```text
 histogram (one column)        scatter (two columns)        box plot (groups)
 count                         score                         price
  4 |    ## ##                  90|           .  .             |   -+-     -+-
  3 |    ## ##                  70|      . .  .                |  [===]   [===]
  2 | ## ## ## ##               50|   . .                      |  [ | ]   [ | ]
  1 |## ## ## ## ##             30| .                          |   -+-     -+-
    +---------------- score       +------------- hours         +--Dhaka--Sylhet--
     40 50 60 70 80 90               2  4  6  8
```

## Code example

A plain-Python "chart" you can run here - a horizontal bar chart of average price per city, scaled to fit 40
characters:

```python
avg_price = {"Dhaka": 6150, "Chattogram": 4480, "Sylhet": 3820, "Khulna": 3340, "Rajshahi": 3120}

width = 40
biggest = max(avg_price.values())
print("Average asking price (thousand taka)")
for city, value in sorted(avg_price.items(), key=lambda kv: kv[1], reverse=True):
    bar = "#" * round(value / biggest * width)
    print(f"{city:<11} {bar} {value}")
```

The real thing with matplotlib (run locally after `pip install "matplotlib>=3.9" "pandas>=2.2"`):

```python norun
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("datasets/ml/student_performance.csv")

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].hist(df["final_score"], bins=10, edgecolor="black")
axes[0].set(title="Final score distribution", xlabel="final score", ylabel="students")

axes[1].scatter(df["study_hours"], df["final_score"], alpha=0.6)
axes[1].set(title="Study hours vs final score", xlabel="study hours per day", ylabel="final score")

fig.tight_layout()
fig.savefig("student_overview.png", dpi=120)
```

## Step-by-step walkthrough

1. The runnable example stores one number per category - the input of a bar chart.
2. Each bar's length is `value / biggest * width`, so the largest city gets the full 40 characters and all bars
   start from the same left edge (the text version of "start at zero").
3. Sorting the bars by value makes the ranking readable at a glance; alphabetical order rarely helps.
4. In the matplotlib version, `plt.subplots(1, 2)` creates a figure with two side-by-side **axes** (plots).
5. `hist(..., bins=10)` bins the scores and draws one bar per bin; `edgecolor` separates the bars.
6. `scatter` draws one dot per student; `alpha=0.6` makes overlapping dots visible as darker areas.
7. `set(title=..., xlabel=..., ylabel=...)` labels each plot - never skip this.
8. `savefig` writes a PNG you can put in a report or README.

## Another worked example

A bar chart of averages would say that these two classes are about equal. A **box plot** shows more: the minimum,
Q1, median, Q3 and maximum of each group. We compute those five numbers and draw the boxes with text characters.

```python
import statistics

classes = {
    "A": [55, 58, 60, 62, 64, 66, 70],
    "B": [30, 45, 55, 62, 75, 85, 90],
}

def five_numbers(data):
    q1, median, q3 = statistics.quantiles(data, n=4, method="inclusive")
    return min(data), q1, median, q3, max(data)

def draw(numbers, start=30, step=2):
    low, q1, median, q3, high = [round((v - start) / step) for v in numbers]
    line = [" "] * (high + 1)
    for i in range(low, high + 1):
        line[i] = "-"                      # whiskers
    for i in range(q1, q3 + 1):
        line[i] = "="                      # the box: middle half
    line[median] = "|"
    return "".join(line)

for name, scores in classes.items():
    numbers = five_numbers(scores)
    print(name, "mean", round(statistics.mean(scores), 1), "five", numbers)
    print(name, draw(numbers))
```

What is new here:

* The two means are close (`62.1` and `63.1`), so a chart of averages would hide the difference.
* The five numbers are `(55, 59.0, 62.0, 65.0, 70)` for class A and `(30, 50.0, 62.0, 80.0, 90)` for class B. Both
  medians are 62.
* In the drawing, class A is a short box in the middle and class B is a long line. The `=` part holds the middle half
  of the students and `|` marks the median.
* Both rows use the same `start` and `step`. Groups can only be compared when they share one axis.

## Common mistakes

* **Choosing the chart before the question.** Decide what you want to learn, then pick the chart.
* **Too few or too many histogram bins** - too few hide shape, too many show noise. Try a few values.
* **Truncated bar axes** that exaggerate differences.
* **Overplotting** in scatter plots with thousands of points; use transparency, smaller markers or sampling.
* **Plotting an ID column** as if it meant something. Row ids are labels, not measurements.
* **3-D effects and rainbow colours** that make values harder to read.

## Try it yourself

Three short drills. Think about the first, then write the other two in the Playground.

1. **Pick the chart.** Name a chart for each question: (a) Is rent related to distance from the city centre?
   (b) Which of 6 branches sold most? (c) How are delivery times spread? *Expected:* (a) scatter plot, (b) bar chart,
   (c) histogram.
2. **Bin it.** Count `[4, 11, 15, 22, 28, 29]` in bins of width 10 and print the dictionary.
   *Expected:* `{0: 1, 10: 2, 20: 3}`.
3. **Scaled bars.** For `{"x": 50, "y": 200}` print bars with a maximum width of 20 characters.
   *Expected:* 5 `#` for `x` and 20 `#` for `y`.

For every chart you make, try to say its message in one sentence. If you cannot, change the chart.

## Mini assignment

Without any library, write a function `text_histogram(values, width)` that prints a histogram for any list of
numbers and bin width. Use it on `price_k` from `datasets/ml/house_prices.csv` with widths 500, 1000 and 3000 and
describe how the picture changes. If you have matplotlib installed, draw the same histograms and a scatter plot of
`area_sqft` against `price_k`, coloured by city.

## Summary

* Pick the chart from the question: histogram (distribution), bar (compare groups), scatter (relationship),
  line (time), box plot (distributions by group).
* Charts reveal what summary statistics hide - always plot before modelling.
* Label axes with units, start bars at zero, keep one message per chart.
* matplotlib is the foundation; pandas and seaborn build on it.
