---
title: ML Metrics চিট শিট
summary: এক পাতায় classification ও regression metric - সূত্র, কোনটি কখন ব্যবহার করবেন, scikit-learn-এর নাম এবং যেসব ফাঁদ score-কে মিথ্যাবাদী বানায়।
---

# ML Metrics চিট শিট

## 1. Confusion matrix (binary classification)

```text
                     predicted positive   predicted negative
 actual positive          TP                    FN   (miss)
 actual negative          FP (false alarm)      TN
```

scikit-learn: `confusion_matrix(y_true, y_pred)` label `0, 1`-এর জন্য `[[TN, FP], [FN, TP]]` ফেরত দেয় -
**row হলো actual, column হলো predicted**, label অনুযায়ী সাজানো।

## 2. Classification metric

| Metric | সূত্র | যে প্রশ্নের উত্তর দেয় | scikit-learn |
|---|---|---|---|
| Accuracy | (TP + TN) / all | সব মিলিয়ে কতবার সঠিক? | `accuracy_score` |
| Precision | TP / (TP + FP) | যখন positive বলে, তখন কি ঠিক বলে? | `precision_score` |
| Recall (sensitivity, TPR) | TP / (TP + FN) | আসল positive-গুলোর কতটি খুঁজে পেয়েছে? | `recall_score` |
| Specificity (TNR) | TN / (TN + FP) | কতগুলো negative-কে ঠিকভাবে ছেড়ে দিয়েছে? | `recall_score(pos_label=0)` |
| F1 | 2·P·R / (P + R) | precision ও recall-এর ভারসাম্য | `f1_score` |
| F-beta | (1+β²)·P·R / (β²·P + R) | β > 1 হলে recall, β < 1 হলে precision-কে প্রাধান্য | `fbeta_score` |
| Balanced accuracy | (TPR + TNR) / 2 | imbalance বিবেচনায় রাখা accuracy | `balanced_accuracy_score` |
| ROC AUC | TPR বনাম FPR-এর নিচের ক্ষেত্রফল | ranking-এর মান; 0.5 random, 1 নিখুঁত | `roc_auc_score(y, scores)` |
| PR AUC / average precision | precision বনাম recall-এর নিচের ক্ষেত্রফল | বিরল class-এর ranking-এর মান | `average_precision_score(y, scores)` |
| Log loss | -mean(y·log p + (1-y)·log(1-p)) | probability-গুলোর মান | `log_loss(y, proba)` |

Multi-class: `average="macro"` (সব class সমান), `"weighted"` (support অনুযায়ী) বা `"micro"` (সব সিদ্ধান্ত একত্র করে)
দিন। `classification_report(y_true, y_pred, digits=3)` প্রতিটি class-এর সবকিছু প্রিন্ট করে।

## 3. কোন classification metric?

| পরিস্থিতি | প্রধান metric |
|---|---|
| class ভারসাম্যপূর্ণ, ভুলের খরচ সমান | accuracy (সাথে confusion matrix) |
| কোনো positive হাতছাড়া হলে ক্ষতি বড় (রোগ, জালিয়াতি, ত্রুটি) | **recall**, precision-এর একটি সর্বনিম্ন সীমাসহ |
| ভুল alarm ব্যয়বহুল (spam ফোল্ডার, payment আটকানো, অভিযোগ) | **precision**, recall-এর একটি সর্বনিম্ন সীমাসহ |
| imbalanced, দুই ধরনের ভুলই গুরুত্বপূর্ণ | **F1** বা PR AUC |
| ভালোভাবে calibrated probability দরকার (ঝুঁকির দাম ঠিক করা) | log loss, Brier score, calibration curve |
| threshold বাছার আগে model তুলনা | ROC AUC (balanced) / PR AUC (imbalanced) |

## 4. Regression metric

| Metric | সূত্র | মন্তব্য | scikit-learn |
|---|---|---|---|
| MAE | mean(\|y - ŷ\|) | target-এর এককে; robust; বোঝানো সহজ | `mean_absolute_error` |
| MSE | mean((y - ŷ)²) | বর্গ একক; বড় ভুলকে বেশি শাস্তি দেয় | `mean_squared_error` |
| RMSE | √MSE | target-এর এককে; RMSE ≥ MAE, বড় ফারাক = অল্প কয়েকটি বড় ভুল | `root_mean_squared_error` (1.4+) |
| R² | 1 - SS_res / SS_tot | 1 নিখুঁত, 0 = শুধু mean predict করা, < 0 আরও খারাপ | `r2_score`, `model.score` |
| MAPE | mean(\|y - ŷ\| / \|y\|) | শতাংশ; y = 0-এর কাছাকাছি ভেঙে পড়ে | `mean_absolute_percentage_error` |
| Median AE | median(\|y - ŷ\|) | outlier উপেক্ষা করে | `median_absolute_error` |

## 5. Clustering metric (label ছাড়া)

| Metric | অর্থ | scikit-learn |
|---|---|---|
| Inertia | centroid থেকে দূরত্বের বর্গের যোগফল; k বাড়লে সবসময় কমে - elbow খুঁজুন | `KMeans(...).inertia_` |
| Silhouette | -1..1; পরের cluster-এর তুলনায় point-গুলো নিজের cluster-এর কতটা কাছে | `silhouette_score(X, labels)` |
| Davies-Bouldin | কম হলে ভালো | `davies_bouldin_score` |

## 6. Cross-validation-এর scoring string

```python norun
from sklearn.model_selection import cross_val_score
cross_val_score(pipe, X, y, cv=5, scoring="f1")        # also "recall", "precision", "roc_auc",
                                                        # "average_precision", "balanced_accuracy"
cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_absolute_error")   # regression: negated, higher is better
cross_val_score(pipe, X, y, cv=5, scoring="neg_root_mean_squared_error")
```

## 7. দশটি ফাঁদ যা metric-কে মিথ্যাবাদী বানায়

1. **imbalanced ডেটায় accuracy** - `DummyClassifier(strategy="most_frequent")`-এর সাথে তুলনা করুন।
2. **training ডেটায় মূল্যায়ন** - সবসময় আলাদা করে রাখা ডেটা বা cross-validation ব্যবহার করুন।
3. **Leakage** - split-এর আগে scaler/imputer fit করা, target থেকে বানানো feature, split-গুলোর মধ্যে duplicate।
4. **test set-এ tuning** - training ডেটায় CV দিয়ে tune করুন; test set একবারই ছোঁবেন।
5. **hard label থেকে AUC** - 0/1 prediction নয়, score বা probability দিন।
6. **ভুল positive class** - `pos_label` ও label-এর ক্রম যাচাই করুন।
7. **spread না দেখানো** - CV-র mean **এবং** standard deviation দুটোই জানান।
8. **বিরল class-এ unstratified split** - `stratify=y` / `StratifiedKFold` ব্যবহার করুন।
9. **shuffle করা time series** - `TimeSeriesSplit` ব্যবহার করুন।
10. **stakeholder-দের শুধু একটি সংখ্যা** - অনুবাদ করে বলুন: "গড়ে প্রায় 300 হাজার টাকা এদিক-সেদিক হয়",
    "10টি জালিয়াতির 9টি ধরে, প্রতি 5টি alert-এর 1টি ভুল alarm"।

## 8. হাতে হিসাব করে যাচাই (standard library)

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
