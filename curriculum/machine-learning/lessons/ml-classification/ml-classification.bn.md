---
title: "Classification: Logistic Regression, Probability এবং Threshold"
objectives:
  - classification ও regression এর পার্থক্য এবং binary ও multi-class সমস্যার পার্থক্য বোঝা।
  - logistic regression কীভাবে sigmoid দিয়ে একটি weighted sum-কে probability বানায় তা ব্যাখ্যা করা।
  - threshold দিয়ে probability-কে label-এ রূপ দেওয়া এবং এটি কোন trade-off নিয়ন্ত্রণ করে তা বোঝা।
  - confusion matrix গোনা এবং কেন শুধু accuracy বিভ্রান্ত করতে পারে তা দেখা।
quiz:
  - question: কোন কাজটি একটি classification সমস্যা?
    options:
      - "আগামীকালের তাপমাত্রা ডিগ্রিতে predict করা"
      - "একটি SMS spam নাকি ham তা predict করা"
      - "একটি ফ্ল্যাটের দাম predict করা"
      - "আগামী সপ্তাহের ভিজিটর সংখ্যা predict করা"
    explanation: classification একটি category (spam / ham) predict করে। বাকি তিনটি সংখ্যা predict করে - সেগুলো regression।
  - question: এটি কী প্রিন্ট করে?
    explanation: sigmoid 0-কে ঠিক 0.5-এ, বড় ধনাত্মক score-কে 1-এর দিকে এবং বড় ঋণাত্মক score-কে 0-এর দিকে নিয়ে যায়।
  - question: রোগ screening-এর একটি মডেলে আপনি decision threshold 0.5 থেকে 0.2-তে নামালেন। সাধারণত কী ঘটে?
    options:
      - "বেশি positive predict হয় - recall বাড়ে, precision সাধারণত কমে"
      - "কম positive predict হয়"
      - "কিছুই বদলায় না; threshold শুধু সাজসজ্জা"
      - "accuracy সবসময় ভালো হয়"
    explanation: threshold কমালে বেশি কেস চিহ্নিত হয়। আপনি বেশি আসল positive ধরেন (recall বাড়ে), বিনিময়ে false alarm বাড়ে (precision কমে)।
  - question: 95% transaction বৈধ। যে মডেল সবকিছুকেই "legitimate" বলে, তার accuracy কত?
    options: ["5%", "50%", "95%", "100%"]
    explanation: প্রতিটি বৈধ transaction-এ (95%) সে ঠিক, আর fraud ধরে শূন্যটি। এ কারণেই imbalanced সমস্যায় precision, recall ও F1 লাগে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি জোড়া হলো (actual, predicted)। গণনা দাঁড়ায় TP=2, FP=1, FN=1 এবং TN=1।
  - question: আসল label 1। log loss কোন predicted probability-কে সবচেয়ে বেশি শাস্তি দেয়?
    options:
      - "0.95"
      - "0.60"
      - "0.50"
      - "0.02"
    explanation: মডেল আত্মবিশ্বাসী অথচ ভুল হলে log loss খুব দ্রুত বাড়ে। 0.02 মানে class 1 এর একটি রো সম্পর্কে বলা "প্রায় নিশ্চিত class 0"।
exercise:
  prompt: >
    "ছাত্রটি কি পাস করবে?" প্রশ্নের একটি logistic regression মডেলে প্রতি পড়ার ঘণ্টায় weight `1.2` এবং bias `-4`।
    প্রতিটি ছাত্রের জন্য `hours=H p=P pred=L` প্রিন্ট করুন, যেখানে `P = sigmoid(1.2 * hours - 4)` 3 দশমিক ঘরে round করা,
    আর `L` হলো 1 যখন `P >= 0.5`, নইলে 0। শেষে আসল label-এর বিপরীতে `accuracy A` (3 দশমিক ঘরে round করা) প্রিন্ট করুন।
    starter কোড sigmoid ভুলে গিয়ে কাঁচা score-কেই probability হিসেবে প্রিন্ট করে।
  hint: sigmoid(z) = 1 / (1 + math.exp(-z))। 0.5-এর সাথে তুলনা করার আগে কাঁচা score-এ এটি প্রয়োগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

ML দিয়ে যেসব ব্যবসায়িক প্রশ্নের উত্তর দেওয়া হয় তার বেশিরভাগই হ্যাঁ/না বা "একটা বেছে নাও" ধরনের: এই মেসেজটি কি spam?
এই গ্রাহক কি চলে যাবে? এই transaction কি fraud? পাঁচটি product category-র কোনটিতে এই টিকিট পড়ে? এগুলো
**classification** সমস্যা। logistic regression - নাম যা-ই হোক - ক্লাসিক classification মডেল: দ্রুত, probability ভালোভাবে
calibrated, ব্যাখ্যাযোগ্য এবং শক্তিশালী একটি baseline। এখানে যে ধারণাগুলো শিখবেন (probability, threshold, confusion
matrix) তা decision tree থেকে deep neural network পর্যন্ত প্রতিটি classifier-এ খাটে।

## সহজ ব্যাখ্যা

* **Binary classification:** দুটি class, সাধারণত 0 (negative) ও 1 (positive) হিসেবে কোড করা - ham/spam, fail/pass।
* **Multi-class:** দুটির বেশি class (শহর, product category)। scikit-learn-এর বেশিরভাগ classifier এটি নিজে থেকেই সামলায়।

**Logistic regression** দুই ধাপে কাজ করে:

1. linear regression-এর মতো একটি weighted sum হিসাব করে: `z = b + w1*x1 + w2*x2 + ...`। এই score যেকোনো সংখ্যা হতে পারে।
2. **sigmoid** দিয়ে একে 0 থেকে 1 এর মধ্যে একটি probability-তে চেপে আনে: `p = 1 / (1 + e^(-z))`।
   `z = 0` দিলে 0.5; বড় ধনাত্মক z দিলে প্রায় 1; বড় ঋণাত্মক z দিলে প্রায় 0।

training এমন weight খোঁজে যাতে predict করা probability আসল label-এর যতটা সম্ভব কাছাকাছি হয় (সে **log loss** minimise করে,
যা আত্মবিশ্বাসী ভুল উত্তরকে ভারী শাস্তি দেয়)।

probability থেকে label পেতে আপনি একটি **threshold** বেছে নেন, ডিফল্ট 0.5: `p >= 0.5 -> 1`। threshold সরানো একটি ব্যবসায়িক
সিদ্ধান্ত। cancer screening-এ মোটামুটি সন্দেহজনক কেসও চিহ্নিত করা উচিত (নিচু threshold, বেশি ধরা পড়ে); আর স্বয়ংক্রিয়
অ্যাকাউন্ট ban শুধু খুব নিশ্চিত হলেই হওয়া উচিত (উঁচু threshold, কম false alarm)।

ফলাফল যাচাই শুরু হয় **confusion matrix** দিয়ে, যা চার রকম ফলাফল গোনে:

* **TP** (true positive): predict 1, আসলেও 1।
* **FP** (false positive): predict 1, আসলে 0 - একটি false alarm।
* **FN** (false negative): predict 0, আসলে 1 - একটি miss (ধরতে না পারা)।
* **TN** (true negative): predict 0, আসলেও 0।

**Accuracy** = (TP + TN) / মোট। একটি class বিরল হলে এটি বিভ্রান্ত করে; evaluation লেসনে precision, recall ও F1 বিস্তারিত
আছে।

## বাস্তব জীবনের উপমা

spam filter হলো বিমানবন্দরের security officer-এর মতো। প্রতিটি ব্যাগ একটি সন্দেহের score (z) পায়, যেটিকে officer
"বিপজ্জনক কিছু থাকার সম্ভাবনা কতটা" (probability) এই অনুভূতিতে রূপ দেন। কোন মাত্রার উপরে ব্যাগ খোলা হবে তা ঠিক করে
বিমানবন্দরের নীতি (threshold)। কড়া নীতিতে অনেক ব্যাগ খোলা হয় - দেরি বেশি (false positive), কিন্তু ফসকে যায় কম (false
negative)। নীতি বদলালে officer-এর বিচার বদলায় না, শুধু সেই বিচার দিয়ে কী করা হবে তা বদলায়।

## ছবিতে ব্যাখ্যা

```text
 probability p = sigmoid(z)
 1.0 |                          ___________
     |                      .--'
 0.5 |- - - - - - - - - - -/- - - - - - -  threshold 0.5
     |                 .--'
 0.0 |________________'
     +--------------------+-------------------  z = b + w * x
                          0

                     predicted
                    0        1
 actual  0   |  TN = 50 | FP = 5  |
         1   |  FN = 3  | TP = 12 |
```

## কোড উদাহরণ

gradient descent দিয়ে ট্রেইন করা ছোট একটি পূর্ণাঙ্গ classifier, তারপর confusion matrix দিয়ে মূল্যায়ন:

```python
import math

hours = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0]
passed = [0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1]

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

w, b, lr = 0.0, 0.0, 0.1
for epoch in range(2000):                  # gradient descent on log loss
    gw = gb = 0.0
    for x, y in zip(hours, passed):
        error = sigmoid(w * x + b) - y
        gw += error * x
        gb += error
    w -= lr * gw / len(hours)
    b -= lr * gb / len(hours)
print(f"w={w:.3f} b={b:.3f}  50% point at {-b / w:.2f} hours")

for threshold in (0.5, 0.3):
    tp = fp = fn = tn = 0
    for x, y in zip(hours, passed):
        pred = 1 if sigmoid(w * x + b) >= threshold else 0
        if pred == 1 and y == 1: tp += 1
        elif pred == 1 and y == 0: fp += 1
        elif pred == 0 and y == 1: fn += 1
        else: tn += 1
    acc = (tp + tn) / len(hours)
    print(f"threshold={threshold}: TP={tp} FP={fp} FN={fn} TN={tn} accuracy={acc:.2f}")
```

scikit-learn দিয়ে (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
X = df[["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]]
y = df["passed"]                                       # NOT final_score - that would leak the answer
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)

clf = LogisticRegression(max_iter=1000).fit(X_train, y_train)
proba = clf.predict_proba(X_test)[:, 1]               # probability of class 1
pred = (proba >= 0.5).astype(int)
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred, digits=3))
```

## ধাপে ধাপে বিশ্লেষণ

1. ডেটা হলো 12 জন ছাত্র: কত ঘণ্টা পড়েছে আর পাস করেছে কি না। বেশি ঘণ্টা -> বেশি পাস, তবে নিখুঁতভাবে নয়।
2. প্রতিটি epoch প্রতি ছাত্রের জন্য `sigmoid(w*x + b) - y` হিসাব করে - predict করা probability আর সত্যের ফারাক। সেই ফারাক
   গুণ `x` হলো `w` এর gradient; শুধু ফারাকটি হলো `b` এর gradient।
3. training শেষে `-b / w` হলো সেই ঘণ্টার সংখ্যা যেখানে probability 50% পার হয় - ব্যাখ্যাযোগ্য একটি decision boundary।
4. দুটি threshold-এর জন্য confusion matrix হিসাব করা হয়। threshold কমালে শুধু positive prediction বাড়তেই পারে: FN হতে পারে
   TP, আর TN হতে পারে FP। এখানে 0.3-এ আরও একটি আসল fail false alarm হয়ে যায় (FP 1 -> 2), অথচ ফসকে যাওয়া পাসটি
   ফসকেই থাকে। কোন threshold ভালো তা নির্ভর করে প্রতিটি ভুলের খরচের উপর, শুধু accuracy-র উপর নয়।
5. scikit-learn সংস্করণে `stratify=y` train ও test-এ pass/fail এর অনুপাত একই রাখে - এই student ফাইলের মতো imbalanced
   ডেটায় (প্রায় 90% পাস) এটি জরুরি।
6. `predict_proba(X)[:, 1]` class 1-এর probability দেয়; নিজের threshold প্রয়োগ করলে ব্যবসায়িক নিয়মটি স্পষ্ট হয়।
   `classification_report` প্রতি class-এর precision, recall ও F1 প্রিন্ট করে।

## আরেকটি উদাহরণ

একটি ব্যাংক fraud ধরতে transaction-এ score দেয়। একটি সৎ payment আটকে দিলে support-এর সময় বাবদ খরচ প্রায় 100 টাকা,
কিন্তু একটি fraud ফসকে গেলে খরচ প্রায় 2000 টাকা। মডেল probability আগেই দিচ্ছে; আপনার কাজ threshold বেছে নেওয়া।

```python
proba = [0.02, 0.05, 0.10, 0.15, 0.22, 0.30, 0.35, 0.45, 0.60, 0.70, 0.85, 0.95]
fraud = [0,    0,    0,    0,    1,    0,    0,    1,    0,    1,    1,    1]

COST_FP, COST_FN = 100, 2000


def evaluate(threshold):
    fp = sum(1 for p, y in zip(proba, fraud) if p >= threshold and y == 0)
    fn = sum(1 for p, y in zip(proba, fraud) if p < threshold and y == 1)
    correct = len(fraud) - fp - fn
    return fp, fn, correct / len(fraud), fp * COST_FP + fn * COST_FN


results = {}
for t in (0.8, 0.5, 0.4, 0.2, 0.05):
    fp, fn, acc, cost = evaluate(t)
    results[t] = cost
    print(f"t={t:<4} FP={fp} FN={fn} accuracy={acc:.2f} cost={cost}")

print("cheapest threshold:", min(results, key=results.get))
```

এখানে নতুন যা আছে:

* প্রতিটি ধরনের ভুলের এখন একটি **দাম** আছে, তাই threshold-গুলো তুলনা হয় খরচ দিয়ে, accuracy দিয়ে নয়।
* `t=0.8`-এ accuracy `0.75`, কিন্তু তিনটি ফসকে যাওয়া fraud খরচ বানায় `6000`।
* `t=0.2`-এ `FP=3 FN=0` আর খরচ মাত্র `300`; আউটপুট শেষ হয় `cheapest threshold: 0.2` দিয়ে।
* `t=0.4`-এর accuracy (`0.83`) `t=0.2`-এর (`0.75`) চেয়ে বেশি, তবু এর খরচ `2100`, সাত গুণ বেশি।
* আসল প্রজেক্টে threshold বাছতে হয় validation data-র উপর, কখনো চূড়ান্ত test set-এ নয়।

## সাধারণ ভুলগুলো

* threshold ছাড়া **category-র জন্য regression** ব্যবহার করা (0.63 "spam" predict করা), অথবা আসল সংখ্যার জন্য classification।
* **imbalanced ডেটায় accuracy-কে বিশ্বাস করা।** সবসময় confusion matrix দেখুন।
* **0.5 threshold নিয়ে কখনো প্রশ্ন না করা।** validation data ব্যবহার করে FP বনাম FN এর খরচ থেকে এটি বেছে নিন।
* **উত্তর leak করা** - যেমন `passed` predict করতে `final_score` ব্যবহার করা।
* একটি class বিরল হলে **`stratify=y` ভুলে যাওয়া**; test set-এ হয়তো প্রায় কোনো positive-ই আসবে না।
* **convergence warning উপেক্ষা করা**; feature scale করুন বা `max_iter` বাড়ান।

## নিজে চেষ্টা করুন

1. `sigmoid(2)` ও `sigmoid(-2)` হিসাব করে যোগ করুন। *Expected:* `0.881`, `0.119`, এবং যোগফল `1.0`।
2. `actual = [1, 1, 0, 0, 0, 1]` ও `predicted = [1, 0, 0, 1, 0, 1]`-এর জন্য TP, FP, FN, TN গুনুন।
   *Expected:* `2 1 1 2`।
3. probability `[0.9, 0.6, 0.4, 0.2]` এবং আসল label `[1, 0, 1, 0]`-এর জন্য threshold `0.5` ও `0.3`-এ accuracy বের করুন।
   *Expected:* `0.5` এবং `0.75`।

threshold বাছার আগে লিখে ফেলুন প্রতিটি ধরনের ভুলের খরচ কত।

## ছোট অ্যাসাইনমেন্ট

শুধু standard library ব্যবহার করে `datasets/ml/sms_spam.csv`-এর জন্য একটি সহজ spam score বানান: প্রতিটি মেসেজে এই clue
শব্দগুলোর কয়টি আছে তা গুনুন: `win`, `free`, `claim`, `urgent`, `offer`, `cash`, `prize`, `reply` (আগে lower-case করুন)।
গণনা অন্তত `t` হলে spam predict করুন। `t = 1, 2, 3`-এর জন্য confusion matrix ও accuracy প্রিন্ট করুন, এবং ঠিক করুন কোন
threshold-টি ship করবেন ও কেন।

## সারসংক্ষেপ

* classification category predict করে; binary সমস্যায় label 0 ও 1।
* logistic regression = weighted sum + sigmoid -> probability; training log loss minimise করে।
* threshold probability-কে label-এ রূপ দেয় এবং false positive ও false negative-এর মধ্যে লেনদেন করে।
* confusion matrix (TP, FP, FN, TN) প্রতিটি classification মূল্যায়নের শুরুর জায়গা।
