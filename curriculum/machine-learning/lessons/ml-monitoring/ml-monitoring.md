---
id: ml-monitoring
title: "Model Monitoring: Noticing When a Good Model Goes Bad"
module: ml-monitoring
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [ml-deployment]
objectives:
  - Tell data drift, concept drift and prediction drift apart, and recognise training-serving skew.
  - Compute the Population Stability Index and the Kolmogorov-Smirnov statistic by hand.
  - Monitor service health with tail latency and error rate, not averages.
  - Handle delayed ground truth and turn monitoring signals into sensible alerts and retraining triggers.
challenges: [ml-monitoring-ch-psi, ml-monitoring-ch-frozen-bins, ml-monitoring-ch-ks-alert]
projects: [ml-prediction-api]
quiz:
  - type: choice
    question: "A loan model's inputs look exactly like the training data, but after an interest-rate change many customers with the same profile now default. What happened?"
    options:
      - "Data drift: the input distribution changed"
      - "Concept drift: the relationship between inputs and the target changed"
      - "Training-serving skew: the API computes features differently"
      - "Nothing; the model is fine because the inputs did not change"
    answer: 1
    explanation: The inputs P(X) are unchanged, but P(default | X) moved. That is concept drift, and input-drift checks alone cannot see it - you need labels or a proxy.
  - type: output
    question: What does this print?
    code: |
      import math
      ref, cur = [0.5, 0.5], [0.25, 0.75]
      psi = sum((c - r) * math.log(c / r) for r, c in zip(ref, cur))
      print(round(psi, 3))
    answer: "0.275"
    explanation: (0.25 - 0.5) x ln(0.5) + (0.75 - 0.5) x ln(1.5) = 0.173 + 0.101 = 0.275, above the common 0.25 "major shift" rule of thumb.
  - type: output
    question: What does this print? (p95 with the nearest-rank rule)
    code: |
      import math
      latencies = sorted([90, 100, 95, 110, 105, 98, 102, 97, 101, 2000])
      mean = sum(latencies) / len(latencies)
      p95 = latencies[math.ceil(0.95 * len(latencies)) - 1]
      print(round(mean), p95)
    answer: "290 2000"
    explanation: One slow request in ten lifts the mean to 290 ms, but the p95 shows that the slowest users wait 2 seconds. Alert on percentiles, not averages.
  - type: choice
    question: "You compare 2 million live rows with 2 million training rows using a KS test and get p < 0.001 for almost every feature, even though the histograms look identical. Why?"
    options:
      - "The KS test is broken for large data"
      - "With huge samples, even tiny, harmless differences become statistically significant; look at the size of the difference (D or PSI) and set a practical threshold"
      - "All features really drifted badly"
      - "You must use the mean instead"
    answer: 1
    explanation: Statistical significance is not practical importance. Use effect sizes such as the D statistic or PSI with thresholds chosen for your business.
  - type: choice
    question: Labels for a fraud model arrive 60 days after each transaction (chargebacks). What is the best monitoring plan?
    options:
      - "Wait 60 days and do nothing until then"
      - "Watch input and prediction drift as early warnings now, log prediction IDs, and join labels later to compute real precision and recall"
      - "Retrain every hour just in case"
      - "Use the model's own predictions as labels"
    answer: 1
    explanation: Drift signals are available immediately; true performance needs labels. Keep both, connected by a prediction ID, so delayed labels can be joined to what the model said.
  - type: output
    question: What does this print?
    code: |
      psi_by_week = [0.04, 0.27, 0.12, 0.26, 0.31]
      alerts = [i + 1 for i in range(1, len(psi_by_week))
                if psi_by_week[i] > 0.25 and psi_by_week[i - 1] > 0.25]
      print(alerts)
    answer: "[5]"
    explanation: Only week 5 and the week before it are both above 0.25. The single spike in week 2 is ignored.
  - type: choice
    question: The share of positive predictions suddenly doubles the morning after an upstream team released a new version of their service. What do you check first?
    options:
      - "Retrain the model immediately"
      - "The features the model received - units, missing values and renamed fields - compared with the day before"
      - "Raise the alert threshold"
      - "Nothing until labels arrive"
    answer: 1
    explanation: A sudden jump that coincides with a release points to a broken input. Retraining on corrupted data would teach the model the bug.
exercise:
  prompt: >
    Fix the service-health check. For each 5-minute window, print `<window> p95=<ms>ms errors=<rate>% -> OK` or
    `-> ALERT (<reasons>)`. Use the **nearest-rank p95** (sort, take element `ceil(0.95 * n) - 1`), the error rate =
    share of requests with status >= 500 (formatted with `:.0%`), and the reasons `p95 latency` (p95 > 800 ms) and
    `error rate` (rate > 2%) in that order, joined by `, `. The starter alerts on the **mean** latency and ignores
    errors, so it reports everything as OK.
  language: python
  starter: |
    import math

    WINDOWS = {
        "09:00": [(110, 200), (95, 200), (130, 200), (104, 200), (99, 200), (121, 200), (140, 200), (102, 200),
                  (118, 200), (97, 200), (133, 200), (108, 200), (125, 200), (101, 200), (115, 200), (92, 200),
                  (138, 200), (106, 200), (119, 200), (127, 200)],
        "09:05": [(112, 200), (98, 200), (1500, 200), (105, 200), (120, 200), (101, 200), (131, 200), (96, 200),
                  (117, 200), (1700, 200), (109, 200), (124, 200), (103, 200), (99, 200), (114, 200), (126, 200),
                  (93, 200), (135, 200), (107, 200), (111, 200)],
        "09:10": [(104, 200), (99, 503), (118, 200), (126, 200), (101, 500), (97, 200), (133, 200), (110, 200),
                  (122, 200), (95, 200), (108, 200), (115, 200), (129, 200), (100, 200), (137, 200), (91, 200),
                  (120, 200), (113, 200), (106, 200), (124, 200)],
    }
    P95_LIMIT_MS = 800
    ERROR_LIMIT = 0.02

    for window, reqs in WINDOWS.items():
        latencies = [ms for ms, _ in reqs]
        mean = sum(latencies) / len(latencies)
        status = "ALERT (mean latency)" if mean > P95_LIMIT_MS else "OK"
        print(f"{window} mean={mean:.0f}ms -> {status}")
  expectedOutput: |
    09:00 p95=138ms errors=0% -> OK
    09:05 p95=1500ms errors=0% -> ALERT (p95 latency)
    09:10 p95=133ms errors=10% -> ALERT (error rate)
  hint: "Write p95(latencies): sorted list, rank = math.ceil(0.95 * len(ordered)), return ordered[rank - 1]. Count errors with sum(1 for _, s in reqs if s >= 500), build a reasons list, and format the rate with f'{rate:.0%}'."
  solution: |
    import math

    WINDOWS = {
        "09:00": [(110, 200), (95, 200), (130, 200), (104, 200), (99, 200), (121, 200), (140, 200), (102, 200),
                  (118, 200), (97, 200), (133, 200), (108, 200), (125, 200), (101, 200), (115, 200), (92, 200),
                  (138, 200), (106, 200), (119, 200), (127, 200)],
        "09:05": [(112, 200), (98, 200), (1500, 200), (105, 200), (120, 200), (101, 200), (131, 200), (96, 200),
                  (117, 200), (1700, 200), (109, 200), (124, 200), (103, 200), (99, 200), (114, 200), (126, 200),
                  (93, 200), (135, 200), (107, 200), (111, 200)],
        "09:10": [(104, 200), (99, 503), (118, 200), (126, 200), (101, 500), (97, 200), (133, 200), (110, 200),
                  (122, 200), (95, 200), (108, 200), (115, 200), (129, 200), (100, 200), (137, 200), (91, 200),
                  (120, 200), (113, 200), (106, 200), (124, 200)],
    }
    P95_LIMIT_MS = 800
    ERROR_LIMIT = 0.02


    def p95(latencies):
        ordered = sorted(latencies)
        rank = math.ceil(0.95 * len(ordered))
        return ordered[rank - 1]


    for window, reqs in WINDOWS.items():
        latencies = [ms for ms, _ in reqs]
        errors = sum(1 for _, status in reqs if status >= 500)
        rate = errors / len(reqs)
        tail = p95(latencies)
        reasons = []
        if tail > P95_LIMIT_MS:
            reasons.append("p95 latency")
        if rate > ERROR_LIMIT:
            reasons.append("error rate")
        status = "ALERT (" + ", ".join(reasons) + ")" if reasons else "OK"
        print(f"{window} p95={tail}ms errors={rate:.0%} -> {status}")
---

## Why it matters

A deployed model does not crash when it becomes wrong. It keeps answering with the same confidence while the world
moves away from the data it learned from: prices rise, a competitor launches, a sensor is replaced, a form field is
renamed upstream. Without monitoring, the first sign is usually an angry business owner months later. Monitoring
turns silent decay into an alert you can act on, and it is a standard interview topic for ML engineering roles.

## The simple explanation

Watch four layers, from fastest to slowest signal:

1. **Service health** - latency percentiles (p50, p95, p99), error rate, throughput. Averages hide the slow tail;
   alert on p95/p99.
2. **Data drift** - the distribution of inputs P(X) changes: more young customers, higher incomes. Compare each
   feature in a recent window with a **reference** window (usually the training data).
3. **Prediction drift** - the distribution of the model's outputs changes: the approval rate jumps from 30% to 55%.
   Cheap to compute and often the first visible symptom.
4. **Concept drift** - the relationship P(y | X) changes: the same customer profile now behaves differently. Only
   **ground truth** (real labels) reveals it, and labels often arrive late: loan defaults after months, chargebacks
   after weeks. Until then, drift signals are your early warning.

Two standard drift measures:

* **PSI (Population Stability Index)**: bin the feature using edges fixed from the reference data, compute the
  share of rows per bin in both windows, and sum `(cur - ref) x ln(cur / ref)`. Rules of thumb: below 0.1 stable,
  0.1-0.25 moderate shift, above 0.25 major shift. Replace empty-bin shares with a tiny epsilon to avoid `ln(0)`.
* **KS (Kolmogorov-Smirnov) statistic D**: the largest vertical gap between the two cumulative distribution curves,
  from 0 (identical) to 1 (no overlap). `scipy.stats.ks_2samp` also returns a p-value, but with large samples almost
  everything is "significant", so judge D against a practical threshold.

**Training-serving skew** is a different beast: the model sees different features online than it saw in training
because the serving code computes them differently (a different unit, a missing default, a time zone, a feature that
used future information in training). It shows up as drift from the first day. The cure is shared feature code and
logging the exact features the model received.

## Real-world analogy

A ship's captain does not wait to hit the rocks. The engine gauges (latency, errors) say whether the ship is running.
The sea and weather readings (data drift) say whether conditions differ from the charts. The compass heading
(prediction drift) shows the ship turning. Only arriving at the port (labels) proves whether the route was right, and
that is days away - so the captain acts on the early readings, with thresholds that avoid panicking at every wave.

## Visual explanation

```text
 reference (training)        live window             signal              needs labels?
 -------------------         -----------             ------              -------------
 inputs X        ----------> inputs X         --> data drift (PSI, KS)        no
 predictions     ----------> predictions      --> prediction drift            no
 (X, y) pairs    ----------> (X, y) later     --> concept drift / accuracy    yes (often delayed)
 service         ----------> latency, errors  --> health (p95, error rate)    no

 KS statistic D = largest gap between the two cumulative curves (ages from the code example)
 age <=            20    25    30    35    40    45
 reference share  0.0   0.2   0.3   0.5   0.6   0.8
 live share       0.1   0.5   0.7   0.9   0.9   1.0
 gap              0.1   0.3   0.4   0.4   0.3   0.2    --> D = 0.4
```

## Code example

With real libraries (run locally; `pip install "scipy>=1.13" "numpy>=2"`):

```python norun
import numpy as np
from scipy.stats import ks_2samp

edges = np.quantile(train["income"], [0.2, 0.4, 0.6, 0.8])           # fixed from the reference
ref_share = np.bincount(np.digitize(train["income"], edges), minlength=5) / len(train)
cur_share = np.bincount(np.digitize(live["income"], edges), minlength=5) / len(live)
ref_share, cur_share = np.clip(ref_share, 1e-4, None), np.clip(cur_share, 1e-4, None)
psi = np.sum((cur_share - ref_share) * np.log(cur_share / ref_share))
result = ks_2samp(train["age"], live["age"])
print(round(psi, 3), round(result.statistic, 3))
```

Tools such as Evidently or NannyML package these checks into reports, and Prometheus plus Grafana usually handle the
latency and error dashboards. Underneath, the maths is small enough to write yourself:

```python
import math
from bisect import bisect_right

def psi(expected_counts, actual_counts, eps=1e-4):
    e_total, a_total = sum(expected_counts), sum(actual_counts)
    score = 0.0
    for e, a in zip(expected_counts, actual_counts):
        pe = max(e / e_total, eps)
        pa = max(a / a_total, eps)
        score += (pa - pe) * math.log(pa / pe)
    return score

def ks_statistic(ref, cur):
    ref, cur = sorted(ref), sorted(cur)
    d = 0.0
    for x in sorted(set(ref + cur)):
        cdf_ref = bisect_right(ref, x) / len(ref)
        cdf_cur = bisect_right(cur, x) / len(cur)
        d = max(d, abs(cdf_ref - cdf_cur))
    return d

def verdict(score):
    if score < 0.1:
        return "stable"
    return "moderate shift" if score < 0.25 else "major shift"

# income bins (thousand taka): <20, 20-40, 40-60, 60-80, >=80
training = [120, 260, 340, 200, 80]
last_week = [115, 250, 345, 205, 85]
this_week = [60, 180, 330, 270, 160]
for name, live in [("last week", last_week), ("this week", this_week)]:
    s = psi(training, live)
    print(f"{name}: PSI={s:.3f} -> {verdict(s)}")

ages_train = [22, 25, 29, 31, 34, 38, 41, 45, 52, 60]
ages_live = [19, 21, 22, 24, 25, 27, 29, 33, 35, 44]
print("KS D =", round(ks_statistic(ages_train, ages_live), 2))
```

## Step-by-step walkthrough

1. `psi` turns counts into shares, so windows of different sizes can be compared. The epsilon keeps an empty bin
   from producing `ln(0)` or a division by zero.
2. Each bin contributes `(cur - ref) x ln(cur / ref)`, which is never negative: both factors always have the same
   sign. Large moves in any direction add up.
3. Last week's income shares barely moved (PSI 0.001). This week the top bins grew a lot, giving PSI 0.148, a
   moderate shift worth investigating but not yet an emergency.
4. `ks_statistic` walks over every observed value and compares the share of each sample at or below it. The biggest
   gap here is 0.4: live users are clearly younger.
5. The bin edges in the NumPy version come from the **training** data and are reused for the live data. Computing
   edges separately per window makes every window look uniform and hides all drift - a classic monitoring bug.

Turning signals into action:

* **Alert thresholds**: pick them per feature and model, require a minimum sample size, and prefer "two windows in a
  row" over a single spike to avoid alert fatigue. Weight features by importance: drift in an unused column matters
  less than drift in the top feature.
* **Retraining triggers**: on a schedule (simple, predictable), on measured performance drop once labels arrive
  (best signal), or on sustained drift (early but noisier). Before retraining, check that the cause is not a broken
  upstream pipeline - retraining on corrupted data teaches the model the bug.
* **Log everything needed later**: prediction ID, timestamp, model version, the exact features and the output, so
  delayed labels can be joined and incidents replayed.

## Another worked example

Drift checks are early warnings. When the labels finally arrive you can measure the **real** quality - if you
logged a prediction ID. This fraud monitor joins late chargeback labels to the logged predictions and reports
precision and recall week by week.

```python
predictions = [                      # logged when the model answered: (id, week, flagged)
    ("p01", 1, 1), ("p02", 1, 0), ("p03", 1, 1), ("p04", 1, 0), ("p05", 1, 0),
    ("p06", 2, 1), ("p07", 2, 0), ("p08", 2, 0), ("p09", 2, 1), ("p10", 2, 0),
    ("p11", 3, 0), ("p12", 3, 0), ("p13", 3, 1), ("p14", 3, 0), ("p15", 3, 0),
]
labels = {                           # arrive weeks later: id -> really fraud?
    "p01": 1, "p02": 0, "p03": 1, "p04": 0, "p05": 0,
    "p06": 1, "p07": 1, "p08": 0, "p09": 0, "p10": 0,
    "p11": 1, "p12": 1,
}

for week in (1, 2, 3):
    rows = [(pid, flag) for pid, w, flag in predictions if w == week]
    known = [(flag, labels[pid]) for pid, flag in rows if pid in labels]
    tp = sum(1 for f, y in known if f and y)
    fp = sum(1 for f, y in known if f and not y)
    fn = sum(1 for f, y in known if not f and y)
    precision = f"{tp / (tp + fp):.2f}" if tp + fp else "n/a"
    recall = f"{tp / (tp + fn):.2f}" if tp + fn else "n/a"
    print(f"week {week}: labelled {len(known)}/{len(rows)} "
          f"precision {precision} recall {recall}")
```

What is new here:

* The join key is the prediction ID; without it a late label cannot be matched to what the model said.
* Week 1 is perfect (`precision 1.00 recall 1.00`), week 2 falls to `0.50` and `0.50`.
* Week 3 prints `labelled 2/5 precision n/a recall 0.00`. Always show how many labels have arrived: a number from 2
  rows out of 5 is provisional.
* Early labels are often not a random sample (reported fraud comes first), so compare weeks only at the same age.

## Common mistakes

* **Monitoring only accuracy** - with delayed labels you find out months too late.
* **Alerting on mean latency** - one slow request in twenty disappears in the average.
* **Recomputing bin edges on the live data** - every window looks perfectly stable.
* **Trusting p-values on huge samples** - everything is significant; use D or PSI with practical thresholds.
* **Treating every drift as a reason to retrain** - seasonal change can be expected, and a pipeline bug needs a fix,
  not a new model.
* **No reference snapshot** - you cannot measure drift if nobody saved the training distribution with the model.

## Try it yourself

Three short drills. Use the `psi` and `ks_statistic` functions from this lesson.

1. **Identical windows.** Call `psi([50, 50], [500, 500])`. *Expected:* `0.0`, because PSI compares shares, not
   counts.
2. **No overlap.** Call `ks_statistic([1, 2, 3], [10, 11, 12])`. *Expected:* `1.0`.
3. **A new alert rule.** Write `should_alert(scores)` that returns True only when two weeks in a row have PSI above
   0.25, and try `[0.05, 0.31, 0.08, 0.27, 0.29]` and `[0.3, 0.1, 0.3]`. *Expected:* `True` for the first, `False`
   for the second.

An alert that nobody acts on is noise; for each one, write down who does what when it fires.

## Mini assignment

Take any dataset with a date column and split it into a "training" month and four later "live" weeks. For the three
most important features compute PSI per week with edges from the training month, and the prediction drift of your
model's positive rate. Write a short monitoring spec: which signals, which thresholds, how many consecutive windows
before an alert, who receives it, and what the first investigation step is.

## Summary

* Monitor service health, data drift, prediction drift and, when labels arrive, real performance.
* PSI compares binned shares with reference edges; KS D is the largest gap between cumulative curves.
* Training-serving skew means features are computed differently online; fix it with shared code and feature logging.
* Alert on percentiles and sustained, important drift; use delayed labels to confirm and trigger retraining.
