---
id: ml-statistics
title: "Descriptive Statistics: Centre, Spread and Correlation"
module: ml-statistics
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ml-probability]
objectives:
  - Compute mean, median and mode and choose the right one for skewed data.
  - Compute variance and standard deviation, and tell population from sample versions.
  - Use percentiles and the IQR to describe spread and spot outliers.
  - Measure the linear relationship between two columns with the correlation coefficient.
challenges: [ml-statistics-ch-mean-median-std]
quiz:
  - type: output
    question: What does this print?
    code: |
      import statistics
      salaries = [30, 32, 35, 31, 400]
      print(statistics.mean(salaries), statistics.median(salaries))
    answer: "105.6 32"
    explanation: One huge value drags the mean up to 105.6, while the median (middle of the sorted list) stays at 32.
  - type: choice
    question: Which measure of centre is most robust to outliers?
    options: ["Mean", "Median", "Maximum", "Standard deviation"]
    answer: 1
    explanation: The median only depends on the middle position, so one extreme value barely changes it.
  - type: choice
    question: Two columns have a correlation of -0.9. What does that mean?
    options:
      - "They are unrelated"
      - "When one goes up the other tends to go down, in a strong, nearly straight-line way"
      - "One causes the other to decrease"
      - "90% of the values are negative"
    answer: 1
    explanation: Correlation measures the strength and direction of a linear relationship. It says nothing about cause.
  - type: output
    question: What does this print?
    code: |
      import statistics
      data = [2, 4, 4, 4, 5, 5, 7, 9]
      print(statistics.pstdev(data))
    answer: "2.0"
    explanation: The mean is 5; squared deviations sum to 32; 32 / 8 = 4 is the population variance and its square root is 2.0.
exercise:
  prompt: >
    Implement mean, median and **population** standard deviation by hand (no `statistics` module). For the given
    delivery times, print `mean X`, `median Y` and `std Z`, each rounded to 2 decimals with `round()`. The starter's
    median does not sort the data and its standard deviation forgets the square root.
  language: python
  starter: |
    times = [12, 15, 11, 18, 15, 22, 9, 15]

    mean = sum(times) / len(times)
    median = times[len(times) // 2]
    variance = sum((t - mean) ** 2 for t in times) / len(times)
    std = variance

    print("mean", round(mean, 2))
    print("median", round(median, 2))
    print("std", round(std, 2))
  expectedOutput: |
    mean 14.62
    median 15.0
    std 3.84
  hint: Sort a copy first. With an even count the median is the average of the two middle values. std = variance ** 0.5.
  solution: |
    times = [12, 15, 11, 18, 15, 22, 9, 15]

    mean = sum(times) / len(times)
    s = sorted(times)
    n = len(s)
    if n % 2 == 1:
        median = float(s[n // 2])
    else:
        median = (s[n // 2 - 1] + s[n // 2]) / 2
    variance = sum((t - mean) ** 2 for t in times) / n
    std = variance ** 0.5

    print("mean", round(mean, 2))
    print("median", round(median, 2))
    print("std", round(std, 2))
---

## Why it matters

Before you train anything, you have to *describe* the data: what a typical value looks like, how much values vary,
whether there are strange extremes and which columns move together. These descriptive statistics drive real
decisions in ML work - which value to fill a gap with, whether to scale a feature, whether a column is useless
because it never changes, and whether a model's error is small or large compared with the natural spread of the
target. They are also how you explain a dataset to a manager in two sentences.

## The simple explanation

**Measures of centre** - "what is a typical value?"

* **Mean** (average): add everything and divide by the count. Sensitive to extreme values.
* **Median**: sort the values and take the middle one (or the average of the two middle ones when the count is
  even). Robust: one billionaire in the room hardly changes it.
* **Mode**: the most frequent value. Most useful for categories ("the most common city").

**Measures of spread** - "how different are the values from each other?"

* **Range**: max minus min. Simple, but decided by just two values.
* **Variance**: the average squared distance from the mean.
* **Standard deviation** (std): the square root of the variance, so it is back in the original units. "Delivery
  time is 14.6 minutes on average, give or take about 3.8 minutes."
* **Population vs sample.** If you have *every* value, divide by `n` (population, `statistics.pstdev`). If your
  data is a sample and you want to estimate the spread of the larger population, divide by `n - 1`
  (sample, `statistics.stdev`). pandas' `.std()` uses `n - 1` by default; NumPy's `np.std` uses `n`.
* **Percentiles**: the 25th percentile (Q1) is the value below which 25% of the data falls. The **IQR**
  (interquartile range) is Q3 - Q1, the spread of the middle half. A common outlier rule flags values below
  `Q1 - 1.5*IQR` or above `Q3 + 1.5*IQR`.

**Relationships** - the **correlation coefficient** (Pearson's r) goes from -1 to +1. +1 means the two columns
rise together on a perfect straight line, -1 means one falls as the other rises, 0 means no *linear* relationship.

## Real-world analogy

Two bus routes both take 30 minutes on average. Route A always takes 28-32 minutes; route B takes anywhere from 10
to 60. Same mean, very different standard deviation - and if you have an exam at 9:00 you care a lot about the
spread, not just the average. Statistics gives you words and numbers for that difference.

## Visual explanation

```text
 sorted values:  9  11  12  15  15  15  18  22
                       |       |       |
                      Q1     median    Q3
 Q1 = 11.75   median = 15   Q3 = 15.75   IQR = 4.0

 <-- 1.5*IQR --[ Q1 ===== box ===== Q3 ]-- 1.5*IQR -->
 5.75                                             21.75   ->  22 is a mild outlier
```

## Code example

```python
import statistics

times = [12, 15, 11, 18, 15, 22, 9, 15]       # delivery minutes
print("mean  ", round(statistics.mean(times), 3))
print("median", statistics.median(times))
print("mode  ", statistics.mode(times))
print("pstdev", round(statistics.pstdev(times), 3), "(divide by n)")
print("stdev ", round(statistics.stdev(times), 3), "(divide by n - 1)")

q1, q2, q3 = statistics.quantiles(times, n=4, method="inclusive")
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("Q1, Q3, IQR:", q1, q3, iqr)
print("outliers:", [t for t in times if t < low or t > high])

# Correlation by hand: do longer distances mean longer deliveries?
distance = [2.0, 3.1, 1.8, 4.5, 3.0, 6.2, 1.2, 3.3]
mx, my = statistics.mean(distance), statistics.mean(times)
cov = sum((x - mx) * (y - my) for x, y in zip(distance, times))
sx = sum((x - mx) ** 2 for x in distance) ** 0.5
sy = sum((y - my) ** 2 for y in times) ** 0.5
print("correlation by hand:", round(cov / (sx * sy), 3))
print("statistics.correlation:", round(statistics.correlation(distance, times), 3))
```

## Step-by-step walkthrough

1. `statistics.mean`, `median` and `mode` give the three measures of centre. Mean (14.625) and median (15) are
   close, which suggests the data is not heavily skewed.
2. `pstdev` divides by `n`, `stdev` by `n - 1`, so the sample version is a little larger. With thousands of rows
   the difference becomes negligible; with eight rows it is visible.
3. `statistics.quantiles(..., n=4)` returns the three cut points Q1, median, Q3. The `method` argument matters -
   different tools interpolate slightly differently, so tiny differences between Excel, NumPy and Python are
   normal.
4. Values beyond 1.5 IQR from the box are flagged. Here 22 minutes is a mild outlier: worth a look, not
   automatically an error.
5. Correlation is the covariance divided by the product of the spreads, which squeezes it into -1..+1. Our
   hand-made value matches `statistics.correlation` (available since Python 3.10). A value of about +0.99 says
   distance and delivery time move together almost on a straight line.

## Common mistakes

* **Reporting only the mean for skewed data** such as incomes or house prices. Report the median too.
* **Mixing population and sample std** between tools and wondering why numbers differ (pandas `n - 1`, NumPy `n`).
* **Treating correlation as causation.** Ice-cream sales and drowning correlate because both rise in summer.
* **Trusting correlation for curved relationships.** A perfect U-shape can have correlation 0. Always plot.
* **Deleting every outlier.** Some are typing errors, some are your most important customers. Investigate first.
* **Taking the median of an unsorted list** by grabbing the middle index - sort first.

## Mini assignment

Load `final_score` and `study_hours` from `datasets/ml/student_performance.csv`. Print mean, median, population
std, Q1, Q3 and IQR for `final_score`, list any outliers by the 1.5 IQR rule, and compute the correlation between
study hours and final score. Write one sentence interpreting the correlation without claiming causation.

## Summary

* Mean, median and mode describe the centre; the median resists outliers.
* Variance and standard deviation describe spread; know whether you divide by `n` or `n - 1`.
* Quartiles and the IQR describe the middle half and give a simple outlier rule.
* Correlation (-1..+1) measures linear association, not cause.
