---
title: "মডেল মূল্যায়ন: যে metric সত্যি কথা বলে"
objectives:
  - confusion matrix থেকে হাতে হিসাব করে accuracy, precision, recall ও F1 বের করা।
  - imbalanced ডেটায় accuracy কেন বিভ্রান্ত করে এবং ব্যবসার কোন খরচের জন্য কোন metric মানানসই তা ব্যাখ্যা করা।
  - ধারণাগত স্তরে ROC AUC ও precision-recall curve পড়তে পারা।
  - regression metric (MAE, RMSE, R²) বেছে নেওয়া এবং সবসময় একটি baseline-এর সাথে তুলনা করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: 10টি positive অনুমানের 8টি সঠিক (precision 0.8); আর 16টি আসল positive-এর মধ্যে মাত্র 8টি ধরা পড়েছে (recall 0.5)।
  - question: একটি ক্যান্সার স্ক্রিনিং মডেলের যত কম সম্ভব আসল রোগী বাদ দেওয়া উচিত। কোন metric সবচেয়ে গুরুত্বপূর্ণ?
    options: ["Precision", "Recall", "Accuracy", "R²"]
    explanation: Recall = TP / (TP + FN)। আসল রোগী বাদ পড়া (FN) হলো দামি ভুল, তাই আপনি recall সর্বোচ্চ করবেন, তারপর দেখবেন precision গ্রহণযোগ্য আছে কি না।
  - question: F1 সাধারণ গড় না হয়ে precision ও recall-এর harmonic mean কেন?
    options:
      - "হিসাব করা সহজ"
      - "যেকোনো একটি মান কম হলে harmonic mean কমই থাকে, তাই দারুণ precision-এর আড়ালে মডেল জঘন্য recall লুকাতে পারে না"
      - "এটি সবসময় দুটোর চেয়েই বড় হয়"
      - "কোনো কারণ নেই; দুটো একই জিনিস"
    explanation: Precision 1.0 আর recall 0.02 হলে সাধারণ গড় 0.51, কিন্তু F1 প্রায় 0.04 - যা প্রায় অকেজো একটি মডেলকে সৎভাবে তুলে ধরে।
  - question: একটি fraud মডেলের ROC AUC = 0.5। এর মানে কী?
    options:
      - "মডেলটি নিখুঁত"
      - "এটি fraud আর স্বাভাবিক লেনদেনকে আন্দাজের চেয়ে ভালোভাবে সাজাতে পারে না"
      - "এটি 50% fraud ধরে"
      - "এর accuracy 50%"
    explanation: AUC হলো একটি এলোমেলো positive যে একটি এলোমেলো negative-এর চেয়ে বেশি score পাবে তার সম্ভাবনা। 0.5 মানে কয়েন টস; 1.0 মানে নিখুঁত ranking।
  - question: এটি কী প্রিন্ট করে?
    explanation: পরম ভুলগুলো 10, 10 ও 30 (গড় 16.67)। RMSE আগে এগুলোকে বর্গ করে, তাই 30-এর ভুলটি বেশি ওজন পায় এবং ফলাফল বড় হয়।
  - question: আপনি একটি spam filter-এর decision threshold 0.5 থেকে বাড়িয়ে 0.9 করলেন। সাধারণত কী ঘটে?
    options:
      - "Precision ও recall দুটোই বাড়ে"
      - "Precision সাধারণত বাড়ে আর recall কমে বা একই থাকে, কারণ কম মেসেজ flag হয়"
      - "Recall বাড়ে আর precision কমে"
      - "শুধু ROC AUC বদলায়"
    explanation: কড়া threshold কম কেস flag করে, তাই এটি কখনো বেশি আসল positive খুঁজে পেতে পারে না। তবে যেগুলো এখনো flag হয় সেগুলো সাধারণত বেশি নিশ্চিত। ROC AUC threshold-এর উপর মোটেই নির্ভর করে না।
exercise:
  prompt: >
    আসল ও অনুমান করা label (1 = positive) দেওয়া আছে, হাতে হিসাব করে confusion matrix ও metric-গুলো বের করুন। প্রিন্ট করুন
    `TP=.. FP=.. FN=.. TN=..`, তারপর `accuracy`, `precision`, `recall` ও `f1`, প্রতিটি 3 দশমিক ঘরে round করে। কোনো হর
    শূন্য হলে 0.0 ব্যবহার করুন। starter কোডে precision আর recall গুলিয়ে গেছে এবং F1 হিসাবই করা হয়নি।
  hint: Precision তাকায় অনুমান করা positive-দের দিকে (TP + FP); recall তাকায় আসল positive-দের দিকে (TP + FN)। F1 = 2 * P * R / (P + R)।
---

## কেন এটা গুরুত্বপূর্ণ

যে সংখ্যা দিয়ে আপনি একটি মডেলকে বিচার করেন, মডেলটি ঠিক ততটুকুই ভালো। ভুল metric বেছে নিলে আপনি এমন fraud detector
বাজারে ছেড়ে দিতে পারেন যা কোনো fraud ধরে না, এমন spam filter যা আপনার বসের ইমেইল লুকিয়ে ফেলে, অথবা এমন দাম-অনুমানের
মডেল যার "দারুণ" score আসলে এসেছে গুটিকয়েক সস্তা ফ্ল্যাট থেকে। ইন্টারভিউয়াররা মূল্যায়নের প্রশ্ন খুব পছন্দ করেন, কারণ
এতে বোঝা যায় আপনি *ভুলের খরচ* নিয়ে ভাবেন, নাকি শুধু শিরোনামের একটি সংখ্যা নিয়ে। এই লেসনে আপনি metric-গুলো শিখবেন,
আর তার চেয়েও জরুরি - কোনটি কেন বেছে নেবেন সেই যুক্তি।

## সহজ ব্যাখ্যা

classification-এ সবকিছু শুরু হয় **confusion matrix** দিয়ে: TP, FP, FN, TN। এখান থেকে:

| Metric | সূত্র | যে প্রশ্নের উত্তর দেয় |
|---|---|---|
| Accuracy | (TP + TN) / all | সব মিলিয়ে মডেল কত বার সঠিক? |
| Precision | TP / (TP + FP) | যখন সে "positive" বলে, তখন কত বার সঠিক? |
| Recall (sensitivity) | TP / (TP + FN) | সব আসল positive-এর মধ্যে কতগুলো সে খুঁজে পেল? |
| F1 | 2PR / (P + R) | precision ও recall-এর ভারসাম্য রাখা একটি সংখ্যা |
| Specificity | TN / (TN + FP) | সব আসল negative-এর মধ্যে কতগুলোকে সে রেহাই দিল? |

**imbalanced ডেটায় accuracy মিথ্যা বলে।** যদি 1% লেনদেন fraud হয়, তাহলে "কখনোই fraud নয়" বললেও 99% accuracy পাওয়া যায়,
অথচ কিছুই ধরা পড়ে না। বিরল ক্লাসটির confusion matrix, recall ও precision দেখুন।

**ভুলের খরচ দেখে metric বাছুন:**

* False negative দামি (ক্যান্সার ধরা না পড়া, fraud ফসকে যাওয়া, নিরাপত্তার ত্রুটি চোখ এড়ানো) -> **recall**-কে অগ্রাধিকার দিন।
* False positive দামি (আসল গ্রাহকের কার্ড ব্লক করা, আসল মেইল spam-এ পাঠানো, কাউকে ভুলভাবে অভিযুক্ত করা) ->
  **precision**-কে অগ্রাধিকার দিন।
* দুটোই গুরুত্বপূর্ণ আর ক্লাসগুলো imbalanced -> **F1** (অথবা খরচ অনুযায়ী ওজন দেওয়া metric)।

**threshold-মুক্ত metric** বিচার করে মডেল তার score দিয়ে কেসগুলোকে কত ভালোভাবে *সাজাতে* পারে:

* **ROC AUC** - 0.5 মানে এলোমেলো, 1.0 মানে নিখুঁত। positive খুব বিরল হলে এটি বেশি আশাবাদী দেখাতে পারে।
* **PR AUC / average precision** - positive ক্লাসের দিকে মনোযোগ দেয়; তীব্র imbalance-এ বেশি উপযোগী।

**regression**-এর জন্য: **MAE** (target-এর এককে গড় ভুল), **RMSE** (বড় ভুলকে বেশি শাস্তি দেয়), **R²** (গড় অনুমান করার
তুলনায়), আর কখনো কখনো **MAPE** (শতাংশে ভুল; আসল মান শূন্যের কাছাকাছি হলে ভেঙে পড়ে)।

দুটি অভ্যাস যেকোনো সূত্রের চেয়ে বেশি জরুরি: **মডেল যে ডেটা কখনো দেখেনি সেখানে মূল্যায়ন করুন**, এবং **একটি baseline-এর
সাথে তুলনা করুন** (সবচেয়ে বেশি থাকা ক্লাস, গড় মান, কিংবা ব্যবসার বর্তমান নিয়ম)।

## বাস্তব জীবনের উপমা

মাছ ধরার জাল: **recall** হলো পুকুরের মোট মাছের কত অংশ আপনার জালে উঠল; **precision** হলো জালে যা উঠল তার কত অংশ সত্যিই
মাছ, পুরনো জুতা আর প্লাস্টিকের ব্যাগ নয়। ছোট ফাঁসের বিশাল জালের recall দারুণ কিন্তু precision খারাপ; ছোট একটি কোচের
precision দারুণ কিন্তু recall খারাপ। আপনি কী চান তা নির্ভর করে আপনি পুরো গ্রামকে খাওয়াচ্ছেন নাকি একটি সেরা মাছ বেছে
তুলছেন তার উপর।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

কয়েকটি threshold-এ metric, সাথে ranking-এর সংজ্ঞা অনুযায়ী হিসাব করা ROC AUC:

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

scikit-learn দিয়ে (নিজের কম্পিউটারে চালান, `pip install "scikit-learn>=1.5"`):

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

## ধাপে ধাপে বিশ্লেষণ

1. 4টি positive আর 16টি negative: imbalanced। "সবসময় 0" baseline এমনিতেই 0.80 accuracy পায়।
2. threshold 0.9-এ মাত্র একটি কেস flag হয় - precision নিখুঁত, recall খারাপ।
3. 0.5-এ মডেল 4টির 3টি positive খুঁজে পায় আর একটি false alarm দেয় - অনেক ভালো ভারসাম্য, যা F1-এ ধরা পড়ে।
4. 0.3-এ recall 1.0-এ পৌঁছায়, কিন্তু false alarm বাড়ে আর precision কমে। বিভিন্ন threshold-এ accuracy প্রায় নড়েই না, যা
   দেখায় এখানে এটি কত কম কথা বলে।
5. ROC AUC হলো সেইসব (positive, negative) জোড়ার অংশ যেখানে positive বেশি score পেয়েছে - এখানে বেশিরভাগ জোড়া ঠিকভাবে
   সাজানো, তাই কোনো একক threshold নিখুঁত না হলেও AUC বেশি।
6. scikit-learn-এ `confusion_matrix` **আসল ক্লাস রাখে row-তে আর অনুমান রাখে column-এ**, label-এর ক্রমে (0 আগে)।
   `roc_auc_score` ও `average_precision_score`-এর দরকার **score বা probability**, 0/1 অনুমান নয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি classifier বিচার করা হয়েছিল। ফ্ল্যাটের ভাড়া অনুমানের মডেল অনুমান করে একটি **সংখ্যা**, তাই এবার
score হলো MAE, RMSE ও R², আর প্রতিটির তুলনা হবে সবচেয়ে সহজ baseline-এর সাথে: "সবসময় গড়টাই বলো"। দুটি মডেল একেবারে
আলাদাভাবে ভুল করে, আর কোনটি ভালো তা নিয়ে metric-গুলো একমত হয় না।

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

এখানে নতুন যা আছে:

* baseline পায় `MAE 11.25`, `RMSE 14.18` আর `R2 0.00`: R² ঠিক "গড় অনুমান করার চেয়ে কতটা ভালো" সেটাই মাপে, তাই গড় নিজে
  পায় 0।
* MAE অনুযায়ী মডেল B জেতে (`1.50` বনাম `2.00`), কিন্তু RMSE অনুযায়ী জেতে মডেল A (`2.00` বনাম `4.24`)। বর্গ করার কারণে
  B-এর 12-এর একটি মাত্র ভুল A-এর আটটি ছোট ভুলের চেয়ে অনেক বেশি গণ্য হয়।
* R² চলে বর্গ করা ভুল অনুসারে, তাই সেও A-কে পছন্দ করে (`0.98` বনাম `0.91`)।
* খরচ দেখে বাছুন: একটি ফ্ল্যাটের ভুল দামে যদি গ্রাহক হারান, RMSE-তে নজর রাখুন; প্রতি টাকার ভুলের খরচ সমান হলে MAE দেখুন।

## সাধারণ ভুলগুলো

* imbalanced ডেটায় **শুধু accuracy রিপোর্ট করা**।
* **training ডেটায় মূল্যায়ন করা**, অথবা test set-এ threshold ঠিক করে তারপর সেই test score-ই রিপোর্ট করা।
* **precision আর recall গুলিয়ে ফেলা** - প্রশ্ন হিসেবে বলুন: "অনুমান করা positive-গুলোর মধ্যে..." বনাম "আসল positive-গুলোর
  মধ্যে..."।
* **`roc_auc_score`-এ সরাসরি 0/1 label দেওয়া**, এতে ranking-এর তথ্য হারিয়ে যায়।
* **কোন ক্লাসটি "positive" তা ভুলে যাওয়া** - `pos_label` আর label-এর ক্রম সংখ্যাগুলো বদলে দেয়।
* **কোনো baseline না রাখা**, ফলে 0.80 accuracy ভালো শোনায় যখন শুধু সংখ্যাগরিষ্ঠ ক্লাস বললেই 0.80 পাওয়া যায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি আগে খাতায় হিসাব করুন, তারপর Playground-এ যাচাই করুন।

1. **চারটি সংখ্যা, চারটি metric।** একটি confusion matrix-এ TP = 30, FP = 10, FN = 20, TN = 40। accuracy, precision,
   recall ও F1 বের করুন। *প্রত্যাশিত:* `0.7`, `0.75`, `0.6` এবং প্রায় `0.667`।
2. **অলস মডেল।** একটি ডেটা সেটে 5,000টি row আছে, যার 50টি positive। একটি মডেল প্রতিটি row-তে "negative" বলে। এর accuracy
   ও recall বের করুন। *প্রত্যাশিত:* accuracy `0.99`, recall `0.0`।
3. **সবচেয়ে সস্তা threshold।** প্রথম কোড উদাহরণটি বাড়ান: একটি ফসকে যাওয়া positive (FN)-এর খরচ 500 টাকা আর একটি false
   alarm (FP)-এর খরচ 100 টাকা। threshold 0.9, 0.5 ও 0.3-এর মোট খরচ প্রিন্ট করুন। *প্রত্যাশিত:* `1500`, `600` ও `400`,
   অর্থাৎ 0.3 সবচেয়ে সস্তা।

কোনো metric দেখে অবাক হলে চারটি গণনায় ফিরে যান - প্রতিটি classification score আসলে ওগুলোর উপর সাধারণ পাটিগণিত।

## ছোট অ্যাসাইনমেন্ট

`datasets/ml/sms_spam.csv` এবং classification লেসনের clue-word spam score ব্যবহার করে threshold 1, 2 ও 3-এর জন্য TP, FP,
FN, TN, precision, recall, F1 ও accuracy বের করুন, সাথে "সবসময় ham"-এর accuracy। একটি ছোট সুপারিশ লিখুন: যে ফোন কোম্পানি
কোনোভাবেই আসল মেসেজ লুকাতে চায় না সে কোন threshold নেবে, আর যার গ্রাহকরা মূলত spam নিয়ে অভিযোগ করেন সে কোনটি নেবে?

## সারসংক্ষেপ

* প্রতিটি classification metric আসে TP, FP, FN, TN থেকে।
* Precision = positive অনুমানের উপর আস্থা; recall = আসল positive-দের কতটা ধরা গেল; F1 দুটোর ভারসাম্য রাখে।
* imbalanced ডেটায় accuracy বিভ্রান্ত করে; সবসময় confusion matrix আর একটি baseline দেখুন।
* প্রতিটি ধরনের ভুলের ব্যবসায়িক খরচ দেখে metric বাছুন; ranking তুলনা করতে ROC/PR AUC ব্যবহার করুন।
