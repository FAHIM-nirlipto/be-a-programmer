---
id: ml-metrics-cheatsheet
title: ML Metrics Cheat Sheet
category: cheatsheet
tracks: [machine-learning, ai-engineering]
languages: [python]
summary: Classification and regression metrics on one page - formulas, when to use each, scikit-learn names and the traps that make scores lie.
---

# ML Metrics Cheat Sheet

## 1. The confusion matrix (binary classification)

```text
                     predicted positive   predicted negative
 actual positive          TP                    FN   (miss)
 actual negative          FP (false alarm)      TN
```

scikit-learn: `confusion_matrix(y_true, y_pred)` returns `[[TN, FP], [FN, TP]]` for labels `0, 1` -
**rows are actual, columns are predicted**, sorted by label.

## 2. Classification metrics

| Metric | Formula | Answers | scikit-learn |
|---|---|---|---|
| Accuracy | (TP + TN) / all | How often is it right overall? | `accuracy_score` |
| Precision | TP / (TP + FP) | When it says positive, is it right? | `precision_score` |
| Recall (sensitivity, TPR) | TP / (TP + FN) | How many real positives did it find? | `recall_score` |
| Specificity (TNR) | TN / (TN + FP) | How many negatives did it leave alone? | `recall_score(pos_label=0)` |
| F1 | 2·P·R / (P + R) | Balance of precision and recall | `f1_score` |
| F-beta | (1+β²)·P·R / (β²·P + R) | β > 1 favours recall, β < 1 precision | `fbeta_score` |
| Balanced accuracy | (TPR + TNR) / 2 | Accuracy that respects imbalance | `balanced_accuracy_score` |
| ROC AUC | area under TPR vs FPR | Ranking quality; 0.5 random, 1 perfect | `roc_auc_score(y, scores)` |
| PR AUC / average precision | area under precision vs recall | Ranking quality for the rare class | `average_precision_score(y, scores)` |
| Log loss | -mean(y·log p + (1-y)·log(1-p)) | Quality of the probabilities | `log_loss(y, proba)` |

Multi-class: pass `average="macro"` (every class equal), `"weighted"` (by support) or `"micro"` (pool all
decisions). `classification_report(y_true, y_pred, digits=3)` prints everything per class.

## 3. Which classification metric?

| Situation | Primary metric |
|---|---|
| Balanced classes, equal error costs | accuracy (plus the confusion matrix) |
| Missing a positive is costly (disease, fraud, defects) | **recall**, with a floor on precision |
| A false alarm is costly (spam folder, blocking payments, accusations) | **precision**, with a floor on recall |
| Imbalanced, both errors matter | **F1** or PR AUC |
| You need well-calibrated probabilities (pricing risk) | log loss, Brier score, calibration curve |
| Comparing models before choosing a threshold | ROC AUC (balanced) / PR AUC (imbalanced) |

## 4. Regression metrics

| Metric | Formula | Notes | scikit-learn |
|---|---|---|---|
| MAE | mean(\|y - ŷ\|) | Target units; robust; easy to explain | `mean_absolute_error` |
| MSE | mean((y - ŷ)²) | Squared units; punishes big misses | `mean_squared_error` |
| RMSE | √MSE | Target units; RMSE ≥ MAE, big gap = a few large misses | `root_mean_squared_error` (1.4+) |
| R² | 1 - SS_res / SS_tot | 1 perfect, 0 = predicting the mean, < 0 worse | `r2_score`, `model.score` |
| MAPE | mean(\|y - ŷ\| / \|y\|) | Percent; breaks near y = 0 | `mean_absolute_percentage_error` |
| Median AE | median(\|y - ŷ\|) | Ignores outliers | `median_absolute_error` |

## 5. Clustering metrics (no labels)

| Metric | Meaning | scikit-learn |
|---|---|---|
| Inertia | sum of squared distances to centroids; always drops as k grows - look for the elbow | `KMeans(...).inertia_` |
| Silhouette | -1..1; how much closer points are to their own cluster than to the next | `silhouette_score(X, labels)` |
| Davies-Bouldin | lower is better | `davies_bouldin_score` |

## 6. Scoring strings for cross-validation

```python norun
from sklearn.model_selection import cross_val_score
cross_val_score(pipe, X, y, cv=5, scoring="f1")        # also "recall", "precision", "roc_auc",
                                                        # "average_precision", "balanced_accuracy"
cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_absolute_error")   # regression: negated, higher is better
cross_val_score(pipe, X, y, cv=5, scoring="neg_root_mean_squared_error")
```

## 7. Ten traps that make metrics lie

1. **Accuracy on imbalanced data** - compare with `DummyClassifier(strategy="most_frequent")`.
2. **Evaluating on training data** - always use held-out data or cross-validation.
3. **Leakage** - scaler/imputer fitted before the split, target-derived features, duplicates across splits.
4. **Tuning on the test set** - tune with CV on training data; touch the test set once.
5. **AUC from hard labels** - pass scores or probabilities, not 0/1 predictions.
6. **Wrong positive class** - check `pos_label` and label order.
7. **No spread** - report CV mean **and** standard deviation.
8. **Unstratified splits** on rare classes - use `stratify=y` / `StratifiedKFold`.
9. **Shuffled time series** - use `TimeSeriesSplit`.
10. **A single number for stakeholders** - translate it: "about 300 thousand taka off on average",
    "catches 9 of 10 frauds, 1 in 5 alerts is a false alarm".

## 8. Hand-computed check (standard library)

```python
y_true = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0]
tp = sum(t == 1 and p == 1 for t, p in zip(y_true, y_pred))
fp = sum(t == 0 and p == 1 for t, p in zip(y_true, y_pred))
fn = sum(t == 1 and p == 0 for t, p in zip(y_true, y_pred))
precision, recall = tp / (tp + fp), tp / (tp + fn)
print(tp, fp, fn, round(precision, 3), round(recall, 3), round(2 * precision * recall / (precision + recall), 3))
# 3 2 1 0.6 0.75 0.667
```
