---
id: ml-evaluation
title: "Model Evaluation: Metrics That Tell the Truth"
module: ml-evaluation
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ml-random-forest]
objectives:
  - Compute accuracy, precision, recall and F1 from a confusion matrix by hand.
  - Explain why accuracy misleads on imbalanced data and which metric fits which business cost.
  - Read ROC AUC and precision-recall curves at a conceptual level.
  - Choose regression metrics (MAE, RMSE, R²) and always compare against a baseline.
challenges: [ml-evaluation-ch-imbalanced-accuracy, ml-evaluation-ch-metric-choice]
projects: [ml-spam-detection, ml-classification-pipeline]
quiz:
  - type: output
    question: What does this print?
    code: |
      tp, fp, fn = 8, 2, 8
      precision = tp / (tp + fp)
      recall = tp / (tp + fn)
      print(precision, recall)
    answer: "0.8 0.5"
    explanation: Of 10 predicted positives 8 were right (precision 0.8); of 16 real positives only 8 were found (recall 0.5).
  - type: choice
    question: A cancer-screening model should miss as few real cases as possible. Which metric matters most?
    options: ["Precision", "Recall", "Accuracy", "R²"]
    answer: 1
    explanation: Recall = TP / (TP + FN). Missing a real case (FN) is the costly error, so you maximise recall, then check precision stays acceptable.
  - type: choice
    question: Why is F1 the harmonic mean of precision and recall rather than the ordinary average?
    options:
      - "It is easier to compute"
      - "The harmonic mean stays low if either value is low, so a model cannot hide a terrible recall behind a great precision"
      - "It is always higher than both"
      - "No reason; they are the same"
    answer: 1
    explanation: Precision 1.0 and recall 0.02 average to 0.51 but have F1 about 0.04 - which honestly reflects a nearly useless model.
  - type: choice
    question: A fraud model has ROC AUC = 0.5. What does that mean?
    options:
      - "It is perfect"
      - "It ranks fraud and normal transactions no better than random guessing"
      - "It catches 50% of fraud"
      - "It has 50% accuracy"
    answer: 1
    explanation: AUC is the probability that a random positive gets a higher score than a random negative. 0.5 is a coin flip; 1.0 is perfect ranking.
  - type: output
    question: What does this print?
    code: |
      actual = [100, 200, 300]
      pred = [110, 190, 330]
      errors = [a - p for a, p in zip(actual, pred)]
      mae = sum(abs(e) for e in errors) / len(errors)
      rmse = (sum(e * e for e in errors) / len(errors)) ** 0.5
      print(round(mae, 2), round(rmse, 2))
    answer: "16.67 19.15"
    explanation: The absolute errors are 10, 10 and 30 (mean 16.67). RMSE squares them first, so the miss of 30 weighs more and the result is higher.
  - type: choice
    question: You raise the decision threshold of a spam filter from 0.5 to 0.9. What usually happens?
    options:
      - "Precision and recall both rise"
      - "Precision tends to rise and recall falls or stays the same, because fewer messages are flagged"
      - "Recall rises and precision falls"
      - "Only ROC AUC changes"
    answer: 1
    explanation: A stricter threshold flags fewer cases, so it can never find more real positives. The ones it still flags are usually more certain. ROC AUC does not depend on the threshold at all.
exercise:
  prompt: >
    Given true and predicted labels (1 = positive), compute the confusion matrix and the metrics by hand. Print
    `TP=.. FP=.. FN=.. TN=..`, then `accuracy`, `precision`, `recall` and `f1`, each rounded to 3 decimals. If a
    denominator is zero, use 0.0. The starter mixes up precision and recall and never computes F1.
  language: python
  starter: |
    actual = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0]
    predicted = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0]

    tp = sum(1 for a, p in zip(actual, predicted) if a == 1 and p == 1)
    fp = sum(1 for a, p in zip(actual, predicted) if a == 0 and p == 1)
    fn = sum(1 for a, p in zip(actual, predicted) if a == 1 and p == 0)
    tn = sum(1 for a, p in zip(actual, predicted) if a == 0 and p == 0)
    print(f"TP={tp} FP={fp} FN={fn} TN={tn}")
    print("accuracy", round((tp + tn) / len(actual), 3))
    print("precision", round(tp / (tp + fn), 3))
    print("recall", round(tp / (tp + fp), 3))
  expectedOutput: |
    TP=3 FP=2 FN=1 TN=4
    accuracy 0.7
    precision 0.6
    recall 0.75
    f1 0.667
  hint: Precision looks at predicted positives (TP + FP); recall looks at real positives (TP + FN). F1 = 2 * P * R / (P + R).
  solution: |
    actual = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0]
    predicted = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0]

    def safe_div(a, b):
        return a / b if b else 0.0

    tp = sum(1 for a, p in zip(actual, predicted) if a == 1 and p == 1)
    fp = sum(1 for a, p in zip(actual, predicted) if a == 0 and p == 1)
    fn = sum(1 for a, p in zip(actual, predicted) if a == 1 and p == 0)
    tn = sum(1 for a, p in zip(actual, predicted) if a == 0 and p == 0)
    precision = safe_div(tp, tp + fp)
    recall = safe_div(tp, tp + fn)
    f1 = safe_div(2 * precision * recall, precision + recall)
    print(f"TP={tp} FP={fp} FN={fn} TN={tn}")
    print("accuracy", round((tp + tn) / len(actual), 3))
    print("precision", round(precision, 3))
    print("recall", round(recall, 3))
    print("f1", round(f1, 3))
---

## Why it matters

A model is only as good as the number you judge it by. Pick the wrong metric and you can ship a fraud detector
that catches no fraud, a spam filter that hides your boss's emails, or a price model whose "great" score comes from
a handful of cheap flats. Interviewers love evaluation questions because they reveal whether you think about the
*cost of mistakes* or only about a single headline number. This lesson gives you the metrics and, more
importantly, the reasoning for choosing between them.

## The simple explanation

For classification, everything starts with the **confusion matrix**: TP, FP, FN, TN. From it:

| Metric | Formula | Question it answers |
|---|---|---|
| Accuracy | (TP + TN) / all | How often is the model right overall? |
| Precision | TP / (TP + FP) | When it says "positive", how often is it right? |
| Recall (sensitivity) | TP / (TP + FN) | Of all real positives, how many did it find? |
| F1 | 2PR / (P + R) | One number balancing precision and recall |
| Specificity | TN / (TN + FP) | Of all real negatives, how many did it leave alone? |

**Accuracy lies on imbalanced data.** If 1% of transactions are fraud, "never fraud" scores 99% accuracy and
catches nothing. Look at the confusion matrix, recall and precision for the rare class.

**Pick the metric from the cost of errors:**

* False negatives are expensive (missed cancer, missed fraud, missed safety defect) -> prioritise **recall**.
* False positives are expensive (blocking a real customer's card, sending real mail to spam, wrongly accusing
  someone) -> prioritise **precision**.
* Both matter and classes are imbalanced -> **F1** (or a cost-weighted metric).

**Threshold-free metrics** judge how well the model *ranks* cases by its scores:

* **ROC AUC** - 0.5 random, 1.0 perfect. Can look optimistic when positives are very rare.
* **PR AUC / average precision** - focuses on the positive class; better for heavy imbalance.

For **regression**: **MAE** (average miss in target units), **RMSE** (punishes big misses), **R²** (vs predicting
the mean), and sometimes **MAPE** (percentage error; breaks when true values are near zero).

Two habits that matter more than any formula: **evaluate on data the model never saw**, and **compare with a
baseline** (most frequent class, mean value, or the current business rule).

## Real-world analogy

A fishing net: **recall** is the share of fish in the lake that ended up in your net; **precision** is the share of
things in your net that are actually fish rather than boots and plastic bags. A huge net with tiny holes has
great recall and poor precision; a small spear has great precision and poor recall. What you want depends on
whether you are feeding a village or picking one prize fish.

## Visual explanation

```text
                       predicted
                  positive    negative
 actual positive |  TP = 3  |  FN = 1  |   recall    = 3 / (3 + 1) = 0.75
 actual negative |  FP = 2  |  TN = 4  |
                    precision = 3 / (3 + 2) = 0.60
 accuracy = (3 + 4) / 10 = 0.70        F1 = 2 * 0.6 * 0.75 / 1.35 = 0.667

 1,000 transactions, 10 fraud, model says "never fraud":
 |  TP = 0  |  FN = 10  |   accuracy 99.0%   recall 0%   <- useless model, great accuracy
 |  FP = 0  |  TN = 990 |
```

## Code example

Metrics at several thresholds, plus ROC AUC computed by its ranking definition:

```python
y_true = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
scores = [0.95, 0.80, 0.55, 0.30, 0.70, 0.45, 0.40, 0.35, 0.25, 0.20,
          0.18, 0.15, 0.12, 0.10, 0.08, 0.07, 0.05, 0.04, 0.03, 0.01]

def metrics(threshold):
    pred = [1 if s >= threshold else 0 for s in scores]
    tp = sum(p and t for p, t in zip(pred, y_true))
    fp = sum(p and not t for p, t in zip(pred, y_true))
    fn = sum((not p) and t for p, t in zip(pred, y_true))
    tn = len(y_true) - tp - fp - fn
    prec = tp / (tp + fp) if tp + fp else 0.0
    rec = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0
    return tp, fp, fn, tn, (tp + tn) / len(y_true), prec, rec, f1

print("baseline 'always 0' accuracy:", y_true.count(0) / len(y_true))
for t in (0.9, 0.5, 0.3):
    tp, fp, fn, tn, acc, p, r, f1 = metrics(t)
    print(f"t={t}: TP={tp} FP={fp} FN={fn} TN={tn} acc={acc:.2f} precision={p:.2f} recall={r:.2f} f1={f1:.2f}")

pos = [s for s, t in zip(scores, y_true) if t == 1]
neg = [s for s, t in zip(scores, y_true) if t == 0]
wins = sum(1.0 if p > n else 0.5 if p == n else 0.0 for p in pos for n in neg)
print("ROC AUC:", round(wins / (len(pos) * len(neg)), 3))
```

With scikit-learn (run locally, `pip install "scikit-learn>=1.5"`):

```python norun
from sklearn.metrics import (accuracy_score, classification_report, confusion_matrix,
                             f1_score, precision_score, recall_score, roc_auc_score,
                             average_precision_score)

pred = [1 if s >= 0.5 else 0 for s in scores]
print(confusion_matrix(y_true, pred))                  # rows = actual, columns = predicted
print(precision_score(y_true, pred), recall_score(y_true, pred), f1_score(y_true, pred))
print(classification_report(y_true, pred, digits=3))
print(roc_auc_score(y_true, scores), average_precision_score(y_true, scores))   # use scores, not labels
```

## Step-by-step walkthrough

1. 4 positives and 16 negatives: imbalanced. The "always 0" baseline already gets 0.80 accuracy.
2. At threshold 0.9 only one case is flagged - perfect precision, poor recall.
3. At 0.5 the model finds 3 of 4 positives with one false alarm - a much better balance, visible in F1.
4. At 0.3 recall reaches 1.0, but more false alarms appear and precision drops. Accuracy barely moves across
   thresholds, which shows how little it says here.
5. ROC AUC is the share of (positive, negative) pairs in which the positive got the higher score - here most
   pairs are ranked correctly, so AUC is high even though no single threshold is perfect.
6. In scikit-learn, `confusion_matrix` puts **actual classes in rows and predictions in columns**, ordered by
   label (0 first). `roc_auc_score` and `average_precision_score` need the **scores or probabilities**, not the
   0/1 predictions.

## Another worked example

The first example judged a classifier. A flat-rent model predicts a **number**, so this time the scores are MAE,
RMSE and R², each compared with the simplest possible baseline: "always predict the mean". Two models make their
errors in very different ways, and the metrics disagree about which one is better.

```python
import math

rent = [18, 22, 25, 30, 35, 40, 45, 65]            # actual rent, thousand taka
model_a = [20, 24, 23, 32, 33, 42, 43, 63]         # misses every flat by 2
model_b = [18, 22, 25, 30, 35, 40, 45, 53]         # perfect except one big miss
mean_rent = sum(rent) / len(rent)
baseline = [mean_rent] * len(rent)


def report(name, pred):
    errors = [a - p for a, p in zip(rent, pred)]
    mae = sum(abs(e) for e in errors) / len(errors)
    rmse = math.sqrt(sum(e * e for e in errors) / len(errors))
    r2 = 1 - sum(e * e for e in errors) / sum((a - mean_rent) ** 2 for a in rent)
    print(f"{name:<8} MAE {mae:5.2f}  RMSE {rmse:5.2f}  R2 {r2:5.2f}")


for name, pred in [("baseline", baseline), ("model A", model_a), ("model B", model_b)]:
    report(name, pred)
```

What is new here:

* The baseline gets `MAE 11.25`, `RMSE 14.18` and `R2 0.00`: R² is exactly "how much better than predicting the
  mean", so the mean itself scores 0.
* By MAE model B wins (`1.50` against `2.00`), but by RMSE model A wins (`2.00` against `4.24`). Squaring makes B's
  single miss of 12 count far more than A's eight small ones.
* R² follows the squared errors, so it also prefers A (`0.98` against `0.91`).
* Choose by cost: if one badly priced flat loses you a customer, watch RMSE; if every taka of error costs the same,
  watch MAE.

## Common mistakes

* **Reporting accuracy alone** on imbalanced data.
* **Evaluating on training data**, or tuning the threshold on the test set and then reporting the test score.
* **Mixing up precision and recall** - say them as questions: "of the predicted positives..." vs "of the real
  positives...".
* **Passing hard labels to `roc_auc_score`**, which throws away the ranking information.
* **Forgetting which class is "positive"** - `pos_label` and label order change the numbers.
* **No baseline**, so a 0.80 accuracy sounds good when the majority class alone is 0.80.

## Try it yourself

Three short drills. Work each one out on paper first, then check it in the Playground.

1. **Four numbers, four metrics.** A confusion matrix has TP = 30, FP = 10, FN = 20, TN = 40. Compute accuracy,
   precision, recall and F1. *Expected:* `0.7`, `0.75`, `0.6` and about `0.667`.
2. **The lazy model.** A data set has 5,000 rows of which 50 are positive. A model predicts "negative" for every
   row. Compute its accuracy and recall. *Expected:* accuracy `0.99`, recall `0.0`.
3. **Cheapest threshold.** Extend the first code example: a missed positive (FN) costs 500 taka and a false alarm
   (FP) costs 100 taka. Print the total cost for thresholds 0.9, 0.5 and 0.3. *Expected:* `1500`, `600` and `400`,
   so 0.3 is the cheapest.

When a metric surprises you, go back to the four counts - every classification score is just arithmetic on them.

## Mini assignment

Using `datasets/ml/sms_spam.csv` and the clue-word spam score from the classification lesson, compute TP, FP, FN, TN,
precision, recall, F1 and accuracy for thresholds 1, 2 and 3, plus the accuracy of "always ham". Write a short
recommendation: which threshold would you choose for a phone company that must never hide a real message, and
which for one whose users complain mostly about spam?

## Summary

* Every classification metric comes from TP, FP, FN, TN.
* Precision = trust in positive predictions; recall = coverage of real positives; F1 balances both.
* Accuracy misleads on imbalanced data; always check the confusion matrix and a baseline.
* Choose the metric from the business cost of each kind of error; use ROC/PR AUC to compare rankings.
