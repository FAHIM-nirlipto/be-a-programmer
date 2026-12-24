---
title: "Overfitting, Underfitting এবং Data Leakage"
objectives:
  - training ও test score তুলনা করে overfitting ও underfitting চিনতে পারা।
  - মডেলের জটিলতার সাথে bias-variance trade-off ব্যাখ্যা করা।
  - প্রধান প্রতিকারগুলো প্রয়োগ করা - আরও ডেটা, সহজ মডেল, regularisation, early stopping।
  - data leakage শনাক্ত করা, যে বাগ একটি মডেলকে অবিশ্বাস্য রকম ভালো দেখায়।
quiz:
  - question: Training accuracy 99%, test accuracy 68%। সবচেয়ে সম্ভাব্য রোগ নির্ণয় কী?
    options: ["Underfitting", "Overfitting", "নিখুঁত মডেল", "ভুল metric"]
    explanation: training ও test ফলাফলের বড় ফারাক মানে মডেল সাধারণ প্যাটার্ন না শিখে training ডেটা মুখস্থ করেছে।
  - question: Training R² = 0.21 এবং test R² = 0.19। আপনার কী চেষ্টা করা উচিত?
    options:
      - "আরও জোরে regularise করা"
      - "তথ্যবহুল feature যোগ করা বা বেশি নমনীয় মডেল ব্যবহার করা - এটি underfitting করছে"
      - "কিছু training ডেটা ফেলে দেওয়া"
      - "কিছুই না, ফারাক ছোট তাই মডেল ভালো"
    explanation: দুটি score-ই কম এবং কাছাকাছি, অর্থাৎ মডেল খুব সরল (high bias)। সমাধান হলো বেশি ক্ষমতা বা ভালো feature।
  - question: একটি "মডেল" training row মুখস্থ করে, তাকে মূল্যায়ন করা হচ্ছে। এটি কী প্রিন্ট করে?
    explanation: lookup table দেখা row-তে নিখুঁত আর নতুন row-তে অকেজো - overfitting-এর চরম উদাহরণ।
  - question: নিচের কোনটি data leakage?
    options:
      - "5-fold cross-validation ব্যবহার করা"
      - "train_test_split-এর আগে পুরো ডেটাসেটে StandardScaler fit করা"
      - "random_state ব্যবহার করা"
      - "একটি ID column বাদ দেওয়া"
    explanation: তখন scaler-এর mean ও std-তে test row-ও থাকে, তাই test set-এর তথ্য training-কে প্রভাবিত করে।
  - question: L2 regularisation (Ridge) একটি linear model-এ কী করে?
    options:
      - "আরও feature যোগ করে"
      - "বড় coefficient-কে শাস্তি দেয়, সেগুলোকে শূন্যের দিকে টানে এবং variance কমায়"
      - "intercept সরিয়ে দেয়"
      - "training ডেটা বড় করে"
    explanation: এই penalty-র কারণে মডেল ছোট ও মসৃণ weight পছন্দ করে, যা feature বেশি বা row কম থাকলে ভালো generalise করে।
  - question: প্রতি round-এর validation loss টুকে রাখা হয়েছে। এটি কী প্রিন্ট করে?
    explanation: সবচেয়ে কম validation loss round 5-এ। round 4-এর সামান্য বাড়াটা শেষ ছিল না, তাই early stopping হাল ছাড়ার আগে কয়েক round অপেক্ষা করে (patience)।
  - question: একটি মডেল অনুমান করে গ্রাহক সেবা বাতিল করবে কি না। একটি feature হলো "cancellation_reason_code" এবং accuracy 100%। কী ঘটছে?
    options:
      - "মডেলটি অসাধারণ"
      - "Target leakage - কোডটি তৈরি হয় গ্রাহক বাতিল করার পরেই, তাই আসল অনুমানের সময় এটি ফাঁকা থাকবে"
      - "Underfitting"
      - "test set খুব বড়"
    explanation: প্রতিটি feature নিয়ে প্রশ্ন করুন অনুমানের মুহূর্তে এর মান জানা থাকে কি না। target-এর পরিণাম জানা থাকে না।
exercise:
  prompt: >
    মুখস্থকারী **1-nearest-neighbour** মডেলের সাথে **least-squares line**-এর তুলনা করুন। দুটি মডেলের জন্যই
    `name train MAE test X` প্রিন্ট করুন, অর্থাৎ `1-NN train A test B` এবং `line train C test D` (MAE 3 ঘরে round)।
    starter কোড প্রতিটি মডেলকে শুধু training ডেটাতেই মাপে, তাই 1-NN-কে নিখুঁত দেখায়।
  hint: test_x ও test_y দিয়ে mae আরেকবার কল করুন এবং দুটি সংখ্যাই একই লাইনে প্রিন্ট করুন।
---

## কেন এটা গুরুত্বপূর্ণ

machine learning-এর লক্ষ্য অতীতকে নিখুঁতভাবে বর্ণনা করা নয় - **নতুন** ডেটা ভালোভাবে অনুমান করা। যে মডেল training row
মুখস্থ করে, তাকে notebook-এ দুর্দান্ত দেখায় আর production-এর প্রথম দিনেই সে ব্যর্থ হয়। উল্টো ব্যর্থতা হলো এত সরল মডেল যে
প্যাটার্নটাই ধরতে পারে না, ফলে আপনার সংগ্রহ করা ডেটা নষ্ট হয়। এ দুটোর কোনটি ঘটছে তা চেনা এবং ঠিক করা প্রতিদিনের একটি
মূল দক্ষতা। আর data leakage - উত্তরের তথ্য চুপিসারে training-এ ঢুকে পড়া - সবচেয়ে বিব্রতকর ব্যর্থতাটি ঘটায়: এমন মডেল যাকে
*অতিরিক্ত* ভালো দেখায় অথচ সে কোনো কাজের নয়।

## সহজ ব্যাখ্যা

* **Underfitting (high bias):** মডেল খুব সরল। training error বেশি *এবং* test error-ও বেশি। উদাহরণ: স্পষ্টভাবে বাঁকা ডেটার
  মধ্য দিয়ে একটি সরলরেখা।
* **Overfitting (high variance):** ডেটার পরিমাণের তুলনায় মডেল খুব নমনীয়। training error খুব কম, test error অনেক বেশি। সে
  noise শিখেছে। উদাহরণ: 1-nearest-neighbour মডেল বা সীমাহীন decision tree।
* **ভালো fit:** training ও test error দুটোই যুক্তিসঙ্গতভাবে কম এবং কাছাকাছি।

মডেলের জটিলতা (tree-র depth, polynomial degree, feature-এর সংখ্যা) বাড়ার সাথে training error কমতেই থাকে, কিন্তু test error
প্রথমে কমে তারপর আবার বাড়ে। মাঝের সেরা জায়গাটিই **bias-variance trade-off**।

**overfitting**-এর প্রতিকার: আরও training ডেটা; সহজ মডেল (`max_depth`, কম feature); **regularisation** (linear model-এ
Ridge/L2 ও Lasso/L1, logistic regression-এ `C` প্যারামিটার - ছোট `C` = জোরালো regularisation); ধাপে ধাপে training-এ
**early stopping**; **ensemble** (random forest গড় নিয়ে variance কমায়)।

**underfitting**-এর প্রতিকার: ভালো বা বেশি feature, বেশি নমনীয় মডেল, কম regularisation, বেশি সময় train করা।

**Data leakage** হলো training-এ এমন তথ্য ব্যবহার করা যা অনুমানের সময় হাতে থাকবে না:

* **Train-test contamination** - test row (বা তার ডুপ্লিকেট) training ডেটার ভেতরে।
* **Preprocessing leakage** - split-এর আগে সব ডেটায় scaler, imputer বা feature selection fit করা।
* **Target leakage** - এমন feature যা নিজেই target-এর পরিণাম (অভিযোগ অনুমানে `refund_issued`, `passed` অনুমানে
  `final_score`)।
* **Time leakage** - ভবিষ্যৎ দিয়ে train করে অতীত অনুমান করা।

সতর্ক সংকেত: সন্দেহজনক রকম উঁচু score (কঠিন সমস্যায় 99%) অথবা একটি মাত্র feature-এর বিশাল importance। "সত্যি হওয়ার পক্ষে
বেশি ভালো" ফলাফলকে একটি bug report হিসেবে ধরুন।

## বাস্তব জীবনের উপমা

দুজন ছাত্র পরীক্ষার প্রস্তুতি নিচ্ছে। একজন গত বছরের প্রশ্নের উত্তর শব্দে শব্দে মুখস্থ করে - সেই প্রশ্নপত্রে নিখুঁত, নতুন
প্রশ্নে দিশেহারা (overfitting)। আরেকজন শুধু অধ্যায়ের শিরোনাম পড়ে - সব পরীক্ষাতেই মাঝারিরও নিচে (underfitting)। যে ছাত্র
নানা ধরনের সমস্যা অনুশীলন করে, সে ধারণাগুলো বোঝে এবং নতুন প্রশ্নেও ভালো করে। আর leakage হলো সেই ছাত্র যে এ বছরের প্রশ্নপত্র
আগেই দেখে ফেলেছে: পুরো নম্বর, যা থেকে তার জ্ঞান সম্পর্কে কিছুই জানা যায় না।

## ছবিতে ব্যাখ্যা

```text
 error
   |\                                    test error
   | \                               ..''
   |  \  underfit          overfit ..'
   |   '.             .......''
   |     '.......''''        \
   |        '''''-----...__   \  <- gap = variance
   |                       '''---.....  training error
   +----------------------+---------------------------- model complexity
     simple (high bias)   sweet spot      complex (high variance)
```

## কোড উদাহরণ

noise-যুক্ত ডেটায় ক্রমশ উঁচু degree-র polynomial মডেল, সাধারণ least squares দিয়ে fit করা (normal equation সমাধান হয়েছে
Gaussian elimination-এ), সাথে training ও test error:

```python
import random

rng = random.Random(1)
def truth(x):
    return 2 + 1.5 * x - 0.2 * x * x
train = [(x / 2, truth(x / 2) + rng.gauss(0, 0.6)) for x in range(0, 20, 2)]   # 10 points
test = [(x / 2, truth(x / 2) + rng.gauss(0, 0.6)) for x in range(1, 20, 2)]    # 10 different points

def solve(A, b):
    n = len(A)
    M = [row[:] + [v] for row, v in zip(A, b)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                M[r] = [a - f * m for a, m in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

def features(x, degree):
    s = x / 10                                   # scale x into 0..1 so x**8 stays small
    return [s ** d for d in range(degree + 1)]

def fit_poly(data, degree, ridge=0.0):
    X = [features(x, degree) for x, _ in data]
    y = [t for _, t in data]
    k = degree + 1
    XtX = [[sum(r[i] * r[j] for r in X) + (ridge if i == j and i > 0 else 0) for j in range(k)]
           for i in range(k)]
    Xty = [sum(r[i] * t for r, t in zip(X, y)) for i in range(k)]
    return solve(XtX, Xty)

def mse(w, data):
    deg = len(w) - 1
    return sum((sum(c * f for c, f in zip(w, features(x, deg))) - t) ** 2 for x, t in data) / len(data)

for degree in (0, 1, 2, 5, 8):
    w = fit_poly(train, degree)
    print(f"degree {degree}: train MSE {mse(w, train):7.3f}   test MSE {mse(w, test):9.3f}")

w = fit_poly(train, 8, ridge=0.01)
print(f"degree 8 + ridge: train MSE {mse(w, train):7.3f}   test MSE {mse(w, test):9.3f}")
```

scikit-learn দিয়ে (নিজের কম্পিউটারে চালান, `pip install "scikit-learn>=1.5" "numpy>=2.0,<3"`):

```python norun
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(1)
X = rng.uniform(0, 10, size=(120, 1))
y = 2 + 1.5 * X[:, 0] - 0.2 * X[:, 0] ** 2 + rng.normal(0, 0.6, size=120)

depths = [1, 2, 3, 5, 8, 12, None]
train_scores, val_scores = validation_curve(DecisionTreeRegressor(random_state=0), X, y,
                                            param_name="max_depth", param_range=depths, cv=5)
for d, tr, va in zip(depths, train_scores.mean(axis=1), val_scores.mean(axis=1)):
    print(f"max_depth={d}: train R2 {tr:.3f}  validation R2 {va:.3f}")

poly_ridge = make_pipeline(PolynomialFeatures(8), StandardScaler(), Ridge(alpha=1.0)).fit(X, y)
```

## ধাপে ধাপে বিশ্লেষণ

1. আসল সম্পর্কটি একটি হালকা বাঁক (degree 2) সাথে এলোমেলো noise। training ও test point একই প্রক্রিয়া থেকে আসে, কিন্তু সেগুলো
   আলাদা point।
2. `fit_poly` তৈরি করে polynomial feature `1, s, s², ...` (`s = x / 10` দিয়ে, একটি সহজ scaling যাতে উঁচু power-গুলো তুলনীয়
   থাকে) এবং least-squares normal equation সমাধান করে। ঐচ্ছিক `ridge` পদটি diagonal-এ penalty যোগ করে - এটাই L2
   regularisation। scaling না থাকলে penalty বিশাল `x⁸` column-কে প্রায় ছুঁতই না।
3. Degree 0 (ধ্রুবক) ও degree 1 (সরলরেখা) underfit করে: দুই error-ই বেশি।
4. Degree 2 আসল সম্পর্কের সাথে মেলে: test error সবচেয়ে কম।
5. Degree 5 ও 8 training error-কে শূন্যের দিকে নামায় অথচ test error বাড়ে - degree 8-এ রেখাটি noise-এর ভেতর দিয়ে
   আঁকাবাঁকা হয়ে যায় এবং test MSE degree 2-এর চেয়ে কয়েক গুণ খারাপ।
6. degree 8-এ সামান্য ridge penalty দিলে আঁকাবাঁকা ভাব শান্ত হয়: feature না বদলেই training error একটু বাড়ে, আর test error
   নেমে আসে degree-2 মডেলের স্তরে।
7. scikit-learn-এর `validation_curve` যেকোনো hyperparameter-এর জন্য cross-validation সহ একই পরীক্ষাটি স্বয়ংক্রিয়ভাবে করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে জটিলতা নিয়ন্ত্রণ হয়েছিল polynomial degree দিয়ে। ধাপে ধাপে training-এ সেই ঘোরানোর চাবি হলো **round-এর
সংখ্যা**। ছোট্ট এই boosting মডেল প্রতি round-এ একটি করে ছোট সংশোধন যোগ করে, আর **early stopping** একটি validation set দেখে
ঠিক করে কখন থামতে হবে।

```python
import random

rng = random.Random(7)


def make(n):
    xs = [rng.uniform(0, 10) for _ in range(n)]
    return [(x, (3 if x > 4 else 0) + 0.5 * x + rng.gauss(0, 1.5)) for x in xs]

train, valid = make(30), make(30)

def best_stump(xs, residuals):
    options = []
    for cut in sorted(xs)[1:]:
        left = [r for x, r in zip(xs, residuals) if x < cut]
        right = [r for x, r in zip(xs, residuals) if x >= cut]
        a, b = sum(left) / len(left), sum(right) / len(right)
        sse = sum((r - a) ** 2 for r in left) + sum((r - b) ** 2 for r in right)
        options.append((sse, cut, a, b))
    return min(options)[1:]

def mse(pred, data):
    return sum((p - y) ** 2 for p, (_, y) in zip(pred, data)) / len(data)

xs = [x for x, _ in train]
fit_pred, val_pred = [0.0] * len(train), [0.0] * len(valid)
best_mse, best_round, waited = float("inf"), 0, 0
for i in range(1, 201):
    cut, a, b = best_stump(xs, [y - p for (_, y), p in zip(train, fit_pred)])
    fit_pred = [p + 0.3 * (a if x < cut else b) for p, (x, _) in zip(fit_pred, train)]
    val_pred = [p + 0.3 * (a if x < cut else b) for p, (x, _) in zip(val_pred, valid)]
    score = mse(val_pred, valid)
    if score < best_mse:
        best_mse, best_round, waited = score, i, 0
    else:
        waited += 1
    if waited == 15:                     # patience: 15 rounds without improvement
        break
print(f"stopped at round {i}, best round {best_round}")
print(f"validation MSE at best round {best_mse:.2f}, at stop {score:.2f}")
print(f"training MSE at stop {mse(fit_pred, train):.2f}")
```

এখানে নতুন যা আছে:

* প্রতিটি round, যা এখনো ব্যাখ্যা হয়নি তার উপর একটি **stump** (একটি মাত্র split) fit করে, এবং তার 30% যোগ করে।
* `stopped at round 44, best round 29` দেখায় যে training আরও 15 round চলেছে, ভালো কিছু না পেয়ে হাল ছেড়েছে। আপনি মডেলটি রাখবেন
  round 29-এ যেমন ছিল তেমন।
* validation MSE সেরা round-এ ছিল `2.42` আর থামার সময় `2.49`, অথচ training MSE ততক্ষণে নেমে গেছে `0.80`-এ: বাড়তি round-গুলো
  noise শিখছিল।
* round-এর সংখ্যা বেছেছে validation set, তাই চূড়ান্ত মান রিপোর্ট করুন তৃতীয় একটি না-ছোঁয়া test set-এ।

## সাধারণ ভুলগুলো

* **training score দেখে মডেল বিচার করা।**
* **test set-এ tune করে overfitting "ঠিক" করা** - এবার test set-ও overfit হলো। training ডেটায় CV দিয়ে tune করুন।
* **কম score-এর ছোট ফারাক উপেক্ষা করা** - সেটা underfitting, সাফল্য নয়।
* **leakage যাচাই না করে 99% accuracy উদযাপন করা** - split-গুলোর মধ্যে ডুপ্লিকেট, সব row-তে fit করা preprocessing, target
  লুকিয়ে রাখা feature।
* **scale না করা feature regularise করা** - তখন penalty feature-গুলোতে অসমানভাবে পড়ে। Ridge/Lasso-র আগে scale করুন।
* **জটিল মডেল সবসময় জেতে ধরে নেওয়া**; ডেটা কম হলে সহজ মডেলই প্রায়ই ভালো generalise করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড লেখার আগে রোগটা কী তা ভাবুন।

1. **সমস্যার নাম বলুন।** প্রতিটি (training, test) accuracy জোড়ার জন্য সিদ্ধান্ত নিন: (0.99, 0.71), (0.62, 0.60),
   (0.86, 0.84)। *প্রত্যাশিত:* overfitting, underfitting, ভালো fit।
2. **হাতে early stopping।** প্রতি round-এর validation error `[9, 7, 5, 4.5, 4.6, 4.4, 4.8, 4.9, 5.1]` এবং patience 3।
   training কোন round-এ থামে, আর কোন round রাখবেন? *প্রত্যাশিত:* থামে round `9`-এ, রাখবেন round `6`।
3. **আরও ridge।** প্রথম কোড উদাহরণে `ridge=10` দিয়ে degree 8 fit করুন এবং `ridge=0.01`-এর সাথে তুলনা করুন। *প্রত্যাশিত:*
   training ও test দুই MSE-ই অনেক খারাপ হয় - অতিরিক্ত regularisation underfit করে।

একবারে একটি করে বদল আনুন: ডেটা যোগ, মডেল সরল করা আর regularise করা একসাথে করলে কোনটি কাজ করল তা কখনোই জানবেন না।

## ছোট অ্যাসাইনমেন্ট

`datasets/ml/student_performance.csv`-এ উপরের polynomial কোড দিয়ে `study_hours` থেকে `final_score` অনুমান করুন
(degree 1, 2, 4, 8); প্রথম 150টি row training-এ আর শেষ 50টি testing-এ। প্রতিটি degree-র train ও test MSE প্রিন্ট করুন, তারপর
ইচ্ছা করে একটি leaky feature (`passed`) যোগ করে দেখান test error কীভাবে ধসে পড়ে - এবং ব্যাখ্যা করুন সেই মডেল বাস্তবে কেন
ব্যর্থ হবে।

## সারসংক্ষেপ

* Underfitting: দুই error-ই বেশি। Overfitting: training error কম, test error অনেক বেশি।
* জটিলতা bias কমিয়ে variance বাড়ায়; validation ডেটা দিয়ে সেরা জায়গাটি খুঁজুন।
* overfitting সারান আরও ডেটা, সহজ মডেল, regularisation, early stopping বা ensemble দিয়ে।
* Data leakage মডেলকে অতিরিক্ত ভালো দেখায়; score দেখে অবাক হলেই split, preprocessing ও feature যাচাই করুন।
