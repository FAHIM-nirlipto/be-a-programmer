---
title: "Gradient Boosting: ছোট ছোট Tree যারা একে অপরের ভুল শোধরায়"
objectives:
  - boosting কীভাবে bagging (random forest) থেকে আলাদা এবং কেন এটি মূলত bias কমায় তা ব্যাখ্যা করা।
  - residual-এর উপর decision stump fit করে সাধারণ পাইথনে একটি gradient-boosted মডেল বানানো।
  - learning rate (shrinkage) কী করে এবং একটি boosted মডেল কীভাবে prediction দেয় তা ব্যাখ্যা করা।
  - scikit-learn-এ GradientBoostingRegressor ট্রেইন করা এবং এর প্রধান hyperparameter গুলো পড়া।
quiz:
  - question: bagging (random forest) ও boosting-এর মূল পার্থক্য কী?
    options:
      - "bagging tree ব্যবহার করে, boosting ব্যবহার করে linear model"
      - "bagging স্বাধীন tree গুলো সমান্তরালে ট্রেইন করে গড় নেয়; boosting একটির পর একটি tree ট্রেইন করে, প্রতিটি আগের tree-গুলোর রেখে যাওয়া ভুল শোধরায়"
      - "boosting bootstrap sample ব্যবহার করে, bagging করে না"
      - "কোনো পার্থক্য নেই, একই algorithm-এর দুটি নাম"
    explanation: forest-এর tree-রা একে অপরকে কখনো দেখে না। boosting-এ m নম্বর tree-টি fit হয় 1..m-1 নম্বর tree এখনও যা ভুল করছে তার উপর, তাই ক্রম গুরুত্বপূর্ণ এবং training চলে পরপর।
  - question: squared error দিয়ে একটি boosting round। এটি কী প্রিন্ট করে?
    explanation: residual হলো যা এখনও ভুল রয়ে গেছে। এখানে "tree"-টি সেগুলো নিখুঁতভাবে fit করে, আর learning rate 0.5 প্রতিটি prediction-কে সত্যের দিকে মাত্র অর্ধেক পথ সরায়।
  - question: gradient boosting-এর tree সাধারণত অগভীর (max_depth 2-5, এমনকি depth-1 stump) হয় কেন?
    options:
      - "scikit-learn গভীর tree সমর্থন করে না"
      - "প্রতিটি tree-কে বাকি error-এর সামান্য অংশই ধরতে হয়; অনেক weak learner যোগ হয়ে জটিল ফাংশন গড়ে, আর অগভীর tree প্রতি ধাপে কম overfit করে"
      - "অগভীর tree মডেলকে training range-এর বাইরে extrapolate করায়"
      - "অগভীর tree থাকলে learning rate লাগে না"
    explanation: boosting অনেক ছোট সংশোধন যোগ করে জটিলতা গড়ে। প্রতি round-এ গভীর tree নিলে সে খুব দ্রুত noise মুখস্থ করে ফেলত।
  - question: আপনি বাকি সব একই রেখে learning_rate 0.1 থেকে 0.01-এ নামালেন। সাধারণত কী ঘটে?
    options:
      - "একই রকম training fit পেতে মডেলের প্রায় 10 গুণ বেশি tree লাগে, এবং প্রায়ই সামান্য ভালো generalise করে"
      - "মডেল 10 গুণ দ্রুত ট্রেইন হয়"
      - "কিছুই হয় না, learning_rate শুধু neural network-এ গুরুত্বপূর্ণ"
      - "n_estimators যা-ই হোক, মডেল আর overfit করতে পারে না"
    explanation: প্রতিটি tree-র অবদান learning rate দিয়ে গুণ হয়, তাই ছোট পদক্ষেপে বেশি tree লাগে। ছোট পদক্ষেপ এক ধরনের regularisation, তবে যথেষ্ট বেশি tree থাকলে মডেল তবুও overfit করতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: x=4-এর জন্য প্রথম stump তার বাম মান (-4) নেয় আর দ্বিতীয়টি ডান মান (2)। প্রতিটি অর্ধেক হয়, তাই prediction হয় 20 - 2 + 1 = 19।
  - question: loss হিসেবে absolute error নিলে প্রতিটি নতুন tree কী predict করার চেষ্টা করে?
    options:
      - "residual-এর বর্গ"
      - "residual-এর চিহ্ন, যা absolute error-এর negative gradient"
      - "আবার আসল target"
      - "রো-র সংখ্যা"
    explanation: "|y - F| এর gradient নির্ভর করে শুধু prediction টি y-এর কোন পাশে তার উপর, তাই pseudo-residual হয় +1 বা -1। ফলে একটি বিশাল outlier রাজত্ব করতে পারে না।"
exercise:
  prompt: >
    starter কোড 4টি boosting round চালায়, কিন্তু update লাইনটি ভুল: এটি বর্তমান prediction-এ stump-এর সংশোধন **যোগ** না
    করে prediction-গুলোকে scale করা stump আউটপুট দিয়ে **প্রতিস্থাপন** করে। ওই একটি লাইন ঠিক করুন যাতে প্রতি round-এ
    training MSE কমে, এবং চূড়ান্ত prediction প্রিন্ট করুন।
  hint: "প্রতিটি নতুন prediction হলো পুরোনো prediction যোগ একটি ছোট পদক্ষেপ: zip(pred, x) নিয়ে p + learning_rate * (lv if xi <= t else rv) হিসাব করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

tabular ডেটার প্রতিযোগিতার বিজয়ী সমাধানগুলো, কিংবা credit-risk, pricing, ranking ও fraud system-এর পেছনের মডেলগুলো দেখলে
বারবার একই পরিবার পাবেন: **gradient-boosted tree** (scikit-learn-এর `HistGradientBoosting*`, XGBoost, LightGBM,
CatBoost)। structured ডেটায় - রো আর কলাম, ছবি বা টেক্সট নয় - GPU ছাড়া যত মডেল ট্রেইন করা যায় তার মধ্যে এগুলোই সাধারণত
সবচেয়ে শক্তিশালী। আবার এগুলোর ভুল ব্যবহারও সহজ: tree খুব বেশি বা learning rate খুব বড় হলে এরা noise মুখস্থ করে ফেলে। এই
লেসনে ধারণাটি শূন্য থেকে গড়া হয়, যাতে hyperparameter গুলো আর জাদুর সংখ্যা না থাকে।

## সহজ ব্যাখ্যা

random forest অনেক গভীর tree **স্বাধীনভাবে** বানিয়ে গড় নেয়। boosting করে উল্টোটা: সে অনেক **ছোট** tree বানায় **একটির পর
একটি**, আর প্রতিটি নতুন tree ট্রেইন হয় বর্তমান মডেল এখনও যেসব ভুল করছে তার উপর।

squared error সহ regression-এর রেসিপিটি হলো:

1. সব রো-র জন্য একটি ধ্রুবক prediction দিয়ে শুরু করুন - `y` এর mean।
2. **residual** হিসাব করুন: `residual = y - current prediction`। এরা বলে "আমরা কতটা দূরে, এবং কোন দিকে"।
3. একটি ছোট regression tree (প্রায়ই depth 1-3) fit করুন যা feature থেকে residual predict করে।
4. সেই tree-র আউটপুট একটি **learning rate** `ν` (nu, সাধারণত 0.05-0.1) দিয়ে scale করে মডেলে যোগ করুন:
   `prediction = prediction + ν * tree(x)`।
5. ধাপ 2-4 `n_estimators` round পর্যন্ত পুনরাবৃত্তি করুন।

চূড়ান্ত মডেল একটি যোগফল: `F(x) = mean + ν*tree1(x) + ν*tree2(x) + ... + ν*treeM(x)`।

"gradient" কেন? squared error-এর ক্ষেত্রে residual হলো prediction-এর সাপেক্ষে loss-এর হুবহু negative gradient। অন্য loss-এ
(absolute error, classification-এর log-loss) algorithm প্রতিটি tree fit করে negative gradient-এ, যাকে বলে
**pseudo-residual**। classification-এ tree-গুলো যোগ হয় log-odds space-এ, আর একটি sigmoid (বা softmax) যোগফলকে probability
বানায়। ধারণা একই, loss আলাদা।

bagging মূলত **variance** কমায় (অনেক noisy গভীর tree-র গড়)। boosting মূলত **bias** কমায় (অনেক দুর্বল, সরল tree যোগ হয়ে
একটি শক্তিশালী, নমনীয় মডেল)। এ কারণেই boosting অগভীর tree ব্যবহার করে, এবং বেশিক্ষণ চালালে overfit করতে পারে।

## বাস্তব জীবনের উপমা

ভাবুন কানে শুনে গিটারের তার tune করছেন। প্রথম আন্দাজটা "মোটামুটি ঠিক"। শুনে দেখলেন সুর একটু নিচে, তাই peg সামান্য ঘোরালেন।
আবার শুনলেন - এবার একটু চড়া - তাই আরও অল্প করে উল্টো ঘোরালেন। প্রতিটি সমন্বয় *এখন* যে ভুল শুনছেন তার জবাব, আর আপনি কখনো
পুরো দূরত্ব একবারে ঘোরান না, কারণ তাহলে পেরিয়ে যাবেন। residual হলো যা আপনি শোনেন, ছোট tree হলো কোন দিকে ঘোরাবেন সেই
সিদ্ধান্ত, আর learning rate হলো কত আলতোভাবে peg ঘোরাবেন।

## ছবিতে ব্যাখ্যা

```text
 round 0   সবার জন্য predict mean(y) = 22.0               MSE 69.0
             |
             v   residuals = y - prediction
 round 1   stump: x <= 8 ? -4.17 : +12.50   (x 0.5)       MSE 29.9
             |
             v   নতুন residual (আগের চেয়ে ছোট)
 round 2   stump: x <= 5 ? -6.58 : +3.95    (x 0.5)       MSE 10.4
             |
            ...
 final     F(x) = 22.0 + 0.5*stump1(x) + 0.5*stump2(x) + ... + 0.5*stump5(x)
```

## কোড উদাহরণ

decision stump (depth-1 tree) দিয়ে বানানো regression-এর gradient boosting। ফ্ল্যাটের আকার 10 m2 এককে, ভাড়া হাজার টাকায়:

```python
# flat size (10 m2 units) -> monthly rent (thousand taka)
x = [3, 4, 5, 6, 7, 8, 9, 10]
y = [12.0, 13.0, 15.0, 21.0, 22.0, 24.0, 33.0, 36.0]


def fit_stump(x, r):
    """Best single split of x for predicting r (least squared error)."""
    best = None
    for t in sorted(set(x))[:-1]:
        left = [ri for xi, ri in zip(x, r) if xi <= t]
        right = [ri for xi, ri in zip(x, r) if xi > t]
        lv, rv = sum(left) / len(left), sum(right) / len(right)
        sse = sum((v - lv) ** 2 for v in left) + sum((v - rv) ** 2 for v in right)
        if best is None or sse < best[0]:
            best = (sse, t, lv, rv)
    return best[1:]


def mse(y, pred):
    return sum((a - b) ** 2 for a, b in zip(y, pred)) / len(y)


learning_rate = 0.5
base = sum(y) / len(y)                      # round 0: predict the mean
pred = [base] * len(y)
stumps = []
print(f"start: predict {base:.2f} for everyone, train MSE {mse(y, pred):.3f}")

for m in range(1, 6):
    residuals = [yi - pi for yi, pi in zip(y, pred)]      # what is still wrong
    t, lv, rv = fit_stump(x, residuals)                    # a tiny tree learns the mistakes
    stumps.append((t, lv, rv))
    pred = [p + learning_rate * (lv if xi <= t else rv) for p, xi in zip(pred, x)]
    print(f"round {m}: split x <= {t}, left {lv:+.2f}, right {rv:+.2f}, train MSE {mse(y, pred):.3f}")


def predict(xi):
    return base + sum(learning_rate * (lv if xi <= t else rv) for t, lv, rv in stumps)


print("prediction for size 6.5:", round(predict(6.5), 2))
```

scikit-learn-এ একই মডেল (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/house_prices.csv").dropna()
features = ["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km"]
X_train, X_test, y_train, y_test = train_test_split(df[features], df["price_k"],
                                                    test_size=0.2, random_state=42)

gbr = GradientBoostingRegressor(
    loss="squared_error",   # default; "absolute_error" or "huber" resist outliers
    n_estimators=300,       # number of trees (boosting rounds)
    learning_rate=0.05,     # shrinkage applied to every tree
    max_depth=3,            # shallow trees: the default
    subsample=0.8,          # < 1.0 = "stochastic gradient boosting", each tree sees 80% of rows
    random_state=42,
).fit(X_train, y_train)

print("test MAE:", round(mean_absolute_error(y_test, gbr.predict(X_test)), 1))
print(dict(zip(features, gbr.feature_importances_.round(3))))
```

## ধাপে ধাপে বিশ্লেষণ

1. `base` হলো গড় ভাড়া, 22.0। সবার জন্য mean predict করলে MSE হয় 69।
2. round 1-এ বড় ফ্ল্যাটগুলোর residual বড় ও ধনাত্মক, তাই সেরা stump ভাগ করে `x <= 8`-এ: ছোট ফ্ল্যাটগুলোর দরকার প্রায় -4.17,
   সবচেয়ে বড় দুটির প্রায় +12.50। এই সংশোধনের মাত্র অর্ধেক প্রয়োগ হয় (`learning_rate = 0.5`), আর MSE নেমে আসে প্রায় 29.9-এ।
3. round 2 একটি stump fit করে **নতুন** residual-এ। split সরে যায় `x <= 5`-এ, কারণ বাকি error-এর বেশিরভাগ এখন সেখানেই। প্রতিটি
   round যা বাকি আছে তাকেই আক্রমণ করে।
4. পাঁচ round পর training MSE প্রায় 1.1। `predict` কেবল যোগফলটি আবার চালায়: base থেকে শুরু করে রাখা প্রতিটি stump-এর জন্য
   `learning_rate * stump(x)` যোগ করে - `GradientBoostingRegressor.predict` ঠিক এটাই করে, stump-এর বদলে আসল tree দিয়ে।
5. scikit-learn-এ `GradientBoostingRegressor`-ও mean থেকে শুরু করে (squared error-এর জন্য), `max_depth` গভীরতার
   `n_estimators`টি tree fit করে, আর প্রতিটিকে `learning_rate` দিয়ে গুণ করে। `subsample < 1.0` হলে প্রতিটি tree রো-র একটি
   random অংশে ট্রেইন হয়, যা randomness যোগ করে এবং প্রায়ই generalisation-এ সাহায্য করে।
6. খেয়াল করুন লুপটি কী কখনো করেনি: সে কখনো test set দেখেনি। boosting-এ training MSE সবসময় কমতেই থাকে; মডেল আদৌ
   *generalise* করে কি না তা পরের লেসনের বিষয়।

## আরেকটি উদাহরণ

একই লুপ classification-ও করতে পারে। এখানে মডেল পড়ার ঘণ্টা থেকে pass না fail তা predict করে। সে একটি কাঁচা score
(**log-odds**) জমায়, sigmoid দিয়ে সেটিকে probability বানায়, আর প্রতিটি stump fit করে `label - probability`-তে।

```python
import math

hours = [1, 2, 3, 4, 5, 6, 7, 8]
passed = [0, 0, 0, 1, 0, 1, 1, 1]


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def fit_stump(x, r):
    best = None
    for t in sorted(set(x))[:-1]:
        sides = [[ri for xi, ri in zip(x, r) if xi <= t], [ri for xi, ri in zip(x, r) if xi > t]]
        means = [sum(s) / len(s) for s in sides]
        sse = sum((v - m) ** 2 for s, m in zip(sides, means) for v in s)
        if best is None or sse < best[0]:
            best = (sse, t, means[0], means[1])
    return best[1:]


score = [0.0] * len(hours)                    # log-odds 0 means probability 0.5
for m in range(1, 31):
    residuals = [y - sigmoid(s) for y, s in zip(passed, score)]
    t, left, right = fit_stump(hours, residuals)
    score = [s + 0.5 * (left if h <= t else right) for h, s in zip(hours, score)]
    if m in (1, 5, 30):
        loss = -sum(math.log(sigmoid(s) if y else 1 - sigmoid(s)) for y, s in zip(passed, score)) / len(hours)
        labels = [int(sigmoid(s) >= 0.5) for s in score]
        print(f"round {m}: split x <= {t}, log loss {loss:.3f}, labels {labels}")
```

এখানে নতুন যা আছে:

* **pseudo-residual** হলো `label - probability`: মডেল বেশি নিচে থাকলে ধনাত্মক, বেশি উপরে থাকলে ঋণাত্মক।
* tree-গুলো যোগ হয় log-odds space-এ; sigmoid লাগানো হয় শুধু probability পড়ার জন্য।
* round 1, 5 ও 30-এর পর প্রিন্ট হওয়া log loss `0.623` থেকে `0.445`, তারপর `0.238`-এ নামে।
* round 1-এর পর label হলো `[0, 0, 0, 1, 1, 1, 1, 1]`। round 5 থেকে হয় `[0, 0, 0, 0, 0, 1, 1, 1]`: 4 ঘণ্টা পড়ে পাস করা
  ছাত্রটি তখনও fail-ই থাকে, তবু probability বদলাতে থাকে বলে log loss উন্নত হতে থাকে।
* এই সংস্করণ প্রতিটি leaf-এ residual-এর সাধারণ mean ব্যবহার করে। আসল library গুলো second-order ধাপ দিয়ে আরও ভালো leaf মান
  বেছে নেয়, তবে ধারণা একই।

## সাধারণ ভুলগুলো

* **`n_estimators`-কে random forest-এর মতো ভাবা।** forest-এ বেশি tree প্রায় কখনো ক্ষতি করে না। boosting-এ প্রতিটি বাড়তি
  tree বাকি error-কে আরও কাছ থেকে fit করে - একসময় সেই error আসলে noise, আর মডেল overfit করে।
* `n_estimators` না কমিয়ে "দ্রুত ট্রেইন" করতে **`learning_rate` বাড়ানো**; বড় পদক্ষেপ লক্ষ্য পেরিয়ে যায় এবং তাড়াতাড়ি
  overfit করে। দুটো একসাথে বদলান।
* forest-এর অভ্যাসে **গভীর tree** (`max_depth=10`) ব্যবহার করা। 3 দিয়ে শুরু করুন।
* **extrapolation আশা করা।** tree-র যোগফলও একটি step function; training ডেটার range-এর বাইরে এটি সমতল মান predict করে।
* **শুধু দুর্বল baseline-এর সাথে তুলনা করা।** সবসময় একটি সাধারণ linear model ও একটি random forest-ও ট্রেইন করুন; boosting
  প্রায়ই ভালো, তবে সবসময় নয়, আর এর tuning-এ খরচ বেশি।
* নিজে implement করার সময় **প্রতি round-এ residual আবার হিসাব করতে ভুলে যাওয়া** - নইলে প্রতিটি tree আবার একই জিনিস শেখে
  (debugging challenge-টি চেষ্টা করুন)।

## নিজে চেষ্টা করুন

1. `y = [3, 5, 10]`-এর জন্য mean থেকে শুরু করে residual প্রিন্ট করুন। *Expected:* `[-3.0, -1.0, 4.0]`।
2. ধরুন একটি stump ওই residual-গুলোকে `[-2.0, -2.0, 4.0]` predict করল। learning rate `0.5` দিয়ে update করুন।
   *Expected:* prediction `[5.0, 5.0, 8.0]`।
3. সেই update-এর আগে ও পরে MSE হিসাব করুন। *Expected:* আগে `8.667`, পরে `2.667` (3 দশমিক ঘর)।

প্রতি round-এর পর error প্রিন্ট করুন; training error বাড়া মানে কোথাও বাগ আছে।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি এমনভাবে বদলান যাতে `learning_rate` 1.0, 0.5 ও 0.1-এর জন্য 30 round-এর training MSE রেকর্ড করে। প্রতিটি learning
rate-এর জন্য round 1, 5, 10 ও 30-এর পরের MSE দিয়ে একটি ছোট টেবিল প্রিন্ট করুন। কোনটি আগে MSE 2-এর নিচে পৌঁছায়? কোন রেখাটি
সবচেয়ে মসৃণ? তারপর দুটি বাক্যে ব্যাখ্যা করুন, শুধু training MSE দেখে কেন বলা যায় না কোন learning rate সেরা।

## সারসংক্ষেপ

* boosting ছোট tree **পরপর** ট্রেইন করে; প্রতিটি tree বর্তমান মডেলের residual (negative gradient) fit করে।
* prediction হলো শুরুর মান যোগ সব tree-র যোগফল, প্রতিটি learning rate দিয়ে scale করা।
* bagging variance কমায়; boosting bias কমায়, তাই বেশিক্ষণ চালালে overfit করতে পারে।
* প্রধান knob: `n_estimators`, `learning_rate` (একসাথে tune করুন), `max_depth`, `subsample`।
