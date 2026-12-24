---
title: "Linear Regression: সংখ্যা Predict করা"
objectives:
  - linear regression হলো ডেটার মধ্য দিয়ে সবচেয়ে মানানসই সরলরেখা (বা plane) বসানো, তা ব্যাখ্যা করা।
  - least-squares সূত্র দিয়ে হাতে কোড লিখে slope ও intercept বের করা।
  - MAE, RMSE ও R² দিয়ে একটি regression মডেল মূল্যায়ন করা।
  - coefficient ও residual পড়া, এবং মডেলের প্রধান assumption-গুলো জানা।
quiz:
  - question: '"least squares" কোন জিনিসটি minimise করে?'
    options:
      - "ভুল prediction এর সংখ্যা"
      - "prediction ও আসল মানের পার্থক্যের বর্গের যোগফল"
      - "শুধু সবচেয়ে বড় error-টি"
      - "feature এর সংখ্যা"
    explanation: রেখাটি এমনভাবে বেছে নেওয়া হয় যাতে residual-এর বর্গের যোগফল (বা গড়) যতটা সম্ভব ছোট হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: absolute error গুলো 2, 2 এবং 3। এদের গড় (MAE) হলো 7 / 3।
  - question: test set-এ একটি মডেলের R² = 0। এর মানে কী?
    options:
      - "নিখুঁত prediction"
      - "সবসময় y এর mean predict করার চেয়ে এটি মোটেও ভালো করছে না"
      - "এটি 0% accurate"
      - "ডেটায় কোনো রো নেই"
    explanation: R² আপনার squared error-কে শুধু-mean baseline এর error-এর সাথে তুলনা করে। 1 মানে নিখুঁত, 0 মানে baseline-এর সমান, ঋণাত্মক মানে baseline-এর চেয়েও খারাপ।
  - question: "price = 400 + 350 * area_100sqft। এখানে 350 কীভাবে পড়বেন?"
    options:
      - "প্রতিটি বাড়ির দাম 350"
      - "অন্য সব একই থাকলে, প্রতি অতিরিক্ত 100 sqft predict করা দামে প্রায় 350 (হাজার টাকা) যোগ করে"
      - "training-এ 350টি বাড়ি ব্যবহার করা হয়েছে"
      - "মডেলটি 350% accurate"
    explanation: coefficient হলো অন্য feature স্থির রেখে ওই feature এক একক বাড়লে prediction কতটা বদলায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: MAE হলো (3 + 4) / 2। RMSE হলো (9 + 16) / 2 = 12.5 এর বর্গমূল, তাই বড় ভুলটি একটু বেশি ওজন পায়।
  - question: সরলরেখা থেকে পাওয়া residual ছোট ও বড় x-এ ধনাত্মক, আর মাঝখানে ঋণাত্মক। এই প্যাটার্ন আপনাকে কী বলছে?
    options:
      - "মডেলটি নিখুঁত"
      - "সম্পর্কটি বাঁকা, তাই x-এর সরলরেখা আকৃতিটি ভুল"
      - "target কলামে টেক্সট আছে"
      - "আরও কম রো দরকার"
    explanation: ভালো residual কোনো আকৃতি ছাড়াই 0 এর আশেপাশে ছড়িয়ে থাকে। U আকৃতি মানে এমন গঠন রয়ে গেছে যা x² এর মতো একটি নতুন feature ধরতে পারে।
exercise:
  prompt: >
    **least-squares সূত্র** দিয়ে একটি simple linear regression `price = intercept + slope * area` fit করুন এবং
    `slope S`, `intercept B` (দুটোই 2 দশমিক ঘরে round করা) ও `predict(9) P` (2 দশমিক ঘরে round করা) প্রিন্ট করুন। area
    শত বর্গফুটে এবং price হাজার টাকায়। starter কোড শুধু প্রথম ও শেষ পয়েন্টের মধ্য দিয়ে একটি রেখা টানে।
  hint: slope = sum((x - mean_x) * (y - mean_y)) / sum((x - mean_x) ** 2); intercept = mean_y - slope * mean_x।
---

## কেন এটা গুরুত্বপূর্ণ

"এই ফ্ল্যাটটা কত টাকায় বিক্রি হবে?", "আগামী সপ্তাহে কয়টা ইউনিট বিক্রি হবে?", "এই ছাত্র কত নম্বর পাবে?" - একটি
**সংখ্যা** predict করাকে বলে **regression**, আর linear regression তার ভিত্তি। এটি দ্রুত, ব্যাখ্যাযোগ্য (প্রতিটি feature
পায় একটি করে সংখ্যা যা আপনি মুখে পড়ে শোনাতে পারেন), এবং feature ভালোভাবে engineer করা থাকলে আশ্চর্যরকম শক্তিশালী।
প্রতিটি জটিল মডেলের জন্য এটিই তুলনার মানদণ্ডও: যদি একটি gradient-boosted ensemble linear regression-কে হারাতে না পারে,
তাহলে সমস্যা বা ডেটায় কিছু একটা গোলমাল আছে।

## সহজ ব্যাখ্যা

linear regression ধরে নেয় target মোটামুটি **feature-গুলোর একটি weighted sum যোগ একটি ধ্রুবক**:

`price ≈ b + w1 * area + w2 * bedrooms + w3 * age ...`

একটি feature থাকলে এটি একটি সরলরেখা: `y = b + w * x`, যেখানে `w` হলো **slope** আর `b` হলো **intercept** (x যখন 0,
তখনকার prediction)।

কোন রেখাটি "সেরা"? যেটির **residual-এর বর্গের যোগফল** সবচেয়ে ছোট। একটি রো-র **residual** হলো `actual - predicted`।
বর্গ করলে সব residual ধনাত্মক হয় এবং বড় ভুলগুলো ভারী শাস্তি পায়। একে বলে **ordinary least squares** (OLS), আর একটি
feature-এর জন্য এর সরাসরি সূত্র আছে:

* `slope = Σ (x - x̄)(y - ȳ) / Σ (x - x̄)²`
* `intercept = ȳ - slope * x̄`

অনেক feature থাকলে scikit-learn একই সমস্যা linear algebra দিয়ে সমাধান করে; বিশাল ডেটাসেটের জন্য এর বদলে gradient descent
(`SGDRegressor`) ব্যবহার করতে পারেন, যেমনটা maths লেসনে দেখেছেন।

regression মডেল মাপার উপায়:

* **MAE** (mean absolute error) - ভুলের গড় আকার, target-এর এককে। বোঝানো সহজ।
* **RMSE** (root mean squared error) - MAE-র মতোই, তবে বড় error-কে বেশি শাস্তি দেয়।
* **R²** - target-এর variance-এর কতটা অংশ মডেল ব্যাখ্যা করে: 1 নিখুঁত, 0 মানে "mean predict করার চেয়ে ভালো নয়",
  ঋণাত্মক মানে তার চেয়েও খারাপ।

যে assumption গুলো জেনে রাখা ভালো: সম্পর্কটি মোটামুটি linear, error-এ কোনো জোরালো প্যাটার্ন নেই, আর feature-গুলো
একে অপরের প্রায়-কপি নয় (multicollinearity coefficient-কে অস্থিতিশীল করে)। সম্পর্ক যখন বেঁকে যায়, তখন `area²` এর মতো
feature যোগ করুন অথবা tree-based মডেল ব্যবহার করুন।

## বাস্তব জীবনের উপমা

ট্যাক্সি ভাড়া linear model-এর পাঠ্যবইয়ের উদাহরণ: একটি নির্দিষ্ট শুরুর ভাড়া (intercept) যোগ প্রতি কিলোমিটারের দাম
(slope)। আপনার হাতে যদি শুধু দূরত্ব ও মোট ভাড়া লেখা একগাদা পুরোনো রসিদ থাকে, তাহলে least squares দিয়েই আপনি শুরুর ভাড়া
আর প্রতি km এর হার বের করতেন - এমন একটি রেখা খুঁজে, যা একসাথে সব রসিদের যতটা সম্ভব কাছ দিয়ে যায়।

## ছবিতে ব্যাখ্যা

```text
 price
 4700 |                                   *  <- actual
      |                              . '
 4000 |                       * . '        residual = actual - predicted
      |                  . '   |
 3300 |            * '         |  (রেখা পর্যন্ত খাড়া দূরত্ব)
 2900 |       *. '
      |    . '
 2200 | *'          fitted line:  price = 410.96 + 358.22 * area
      +----+----+----+----+----+----+----+-- area (100 sqft)
           5    7    8        10        12
```

## কোড উদাহরণ

হাতে লিখে least squares এবং তিনটি metric:

```python
area = [5, 7, 8, 10, 12, 6, 9]               # hundreds of square feet
price = [2200, 2900, 3300, 4000, 4700, 2700, 3500]

n = len(area)
mx, my = sum(area) / n, sum(price) / n
slope = sum((x - mx) * (y - my) for x, y in zip(area, price)) / sum((x - mx) ** 2 for x in area)
intercept = my - slope * mx
print(f"price = {intercept:.1f} + {slope:.1f} * area")

pred = [intercept + slope * x for x in area]
residuals = [y - p for y, p in zip(price, pred)]
mae = sum(abs(r) for r in residuals) / n
rmse = (sum(r * r for r in residuals) / n) ** 0.5
ss_res = sum(r * r for r in residuals)
ss_tot = sum((y - my) ** 2 for y in price)
print(f"MAE={mae:.1f}  RMSE={rmse:.1f}  R2={1 - ss_res / ss_tot:.4f}")

for x, y, p in zip(area, price, pred):
    print(f"area={x:>2}  actual={y}  predicted={p:7.1f}  residual={y - p:6.1f}")
```

পুরো house ডেটাসেটে scikit-learn দিয়ে (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/house_prices.csv").dropna()
X = pd.get_dummies(df[["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km", "city"]],
                   columns=["city"], drop_first=True)
y = df["price_k"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
print("MAE ", round(mean_absolute_error(y_test, pred), 1))
print("RMSE", round(root_mean_squared_error(y_test, pred), 1))   # added in scikit-learn 1.4
print("R2  ", round(r2_score(y_test, pred), 3))
print(pd.Series(model.coef_, index=X.columns).round(1))
```

## ধাপে ধাপে বিশ্লেষণ

1. `mx` ও `my` গড় দুটি হলো ডেটার কেন্দ্র; least-squares রেখা সবসময় এই বিন্দু দিয়ে যায়।
2. slope এর সূত্রটি হলো x ও y এর covariance ভাগ x এর variance: x এর নিজস্ব ছড়ানোর প্রতি এককে y তার সাথে কতটা নড়ে।
3. intercept রেখাটিকে সরিয়ে এমন জায়গায় আনে যাতে সেটি `(mx, my)` দিয়ে যায়।
4. residual হলো actual বিয়োগ predicted। এদের বর্গের যোগফলকেই least squares যতটা সম্ভব ছোট করেছে।
5. MAE ও RMSE হাজার টাকায়, তাই বলতে পারেন "গড়ে আমাদের ভুল প্রায় X"। RMSE কখনো MAE-র চেয়ে ছোট হয় না; দুটোর মধ্যে বড়
   ফারাক মানে কয়েকটি বড় ভুল আছে।
6. R² residual-এর বর্গের যোগফলকে mean-এর চারপাশের মোট ছড়ানোর সাথে তুলনা করে।
7. scikit-learn সংস্করণে `get_dummies(..., drop_first=True)` city-কে one-hot encode করে এবং নিখুঁতভাবে redundant কলাম
   এড়াতে একটি category বাদ দেয়। `root_mean_squared_error` আছে scikit-learn 1.4 থেকে; পুরোনো কোডে
   `mean_squared_error(..., squared=False)` ব্যবহার হতো, যা পরে সরিয়ে দেওয়া হয়।
8. প্রতিটি coefficient পড়া হয় "অন্য সব স্থির রেখে এই feature-এর প্রতি এককে predict করা দামের পরিবর্তন" হিসেবে।

## আরেকটি উদাহরণ

বর্গাকার জমির ক্ষেত্রফল বাড়ে বাহুর বর্গের হারে, দামও তাই। এই উদাহরণে দুবার সরলরেখা fit করা হয়, আগে বাহুর দৈর্ঘ্যের
উপর, তারপর একটি নতুন feature `side²`-এর উপর, এবং residual পড়ে দুটোকেই বিচার করা হয়।

```python
def fit(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return my - slope * mx, slope


def report(name, xs, ys):
    b, w = fit(xs, ys)
    residuals = [y - (b + w * x) for x, y in zip(xs, ys)]
    rmse = (sum(r * r for r in residuals) / len(residuals)) ** 0.5
    signs = "".join("+" if r > 0 else "-" for r in residuals)
    print(f"{name}: b={b:.1f} w={w:.1f} RMSE={rmse:.1f} signs={signs}")
    return b, w


side = [2, 3, 4, 5, 6, 7]                    # plot side, in units of 10 feet
price = [130, 190, 270, 350, 470, 590]       # thousand taka

report("side   ", side, price)
b, w = report("side^2 ", [s * s for s in side], price)
print("predicted price for side 8:", round(b + w * 8 ** 2, 1))
```

এখানে নতুন যা আছে:

* মডেলটি এখনও linear regression-ই। এটি weight-এর দিক থেকে "linear", তাই একটি squared **feature** দিলে সে বক্ররেখাও
  অনুসরণ করতে পারে।
* প্রথম লাইন প্রিন্ট করে `b=-80.7 w=92.0 RMSE=20.9 signs=+----+`: দুই প্রান্তে ধনাত্মক আর মাঝখানে ঋণাত্মক, বক্রতার
  চিরচেনা লক্ষণ।
* `side²` দিয়ে প্রিন্ট করে `b=97.7 w=10.2 RMSE=6.3 signs=-++-+-`: error তিন গুণেরও বেশি ছোট, আর চিহ্নগুলো মেশানো।
* শেষ লাইন `predicted price for side 8: 748.6` training range এর বাইরে যায়, তাই side 2 থেকে 7 এর prediction-এর চেয়ে
  একে কম বিশ্বাস করুন।

## সাধারণ ভুলগুলো

* **training error দিয়ে বিচার করা।** MAE/RMSE/R² রিপোর্ট করুন test set-এর উপর।
* training range থেকে অনেক বাইরে **extrapolate করা** - 500-2,000 sqft-এ fit করা রেখা 20,000 sqft সম্পর্কে তেমন কিছু বলে না।
* **coefficient-কে কারণ ভাবা।** এগুলো অন্য feature থাকা অবস্থায় এই ডেটার ভেতরের সম্পর্ক বর্ণনা করে।
* **residual প্যাটার্ন উপেক্ষা করা।** residual বনাম prediction-এ বাঁকা প্যাটার্ন মানে সম্পর্কটি linear নয়; feature যোগ
  করুন বা মডেল বদলান।
* **outlier-এর রাজত্ব।** squared error-এর কারণে কয়েকটি চরম রো রেখাটিকে টেনে নিতে পারে; সেগুলো পরীক্ষা করুন, অথবা
  `HuberRegressor` এর মতো robust মডেল চেষ্টা করুন।
* **অতি correlated feature** (area sqft-এ এবং m²-এ) - অস্থিতিশীল, অর্থহীন coefficient।

## নিজে চেষ্টা করুন

এই লেসনের সূত্রগুলো সাধারণ পাইথনে ব্যবহার করুন।

1. `x = [1, 2, 3]`, `y = [3, 5, 7]`-এ একটি রেখা fit করুন। *Expected:* slope `2.0`, intercept `1.0`।
2. residual `[1, -1, 4]`-এর জন্য MAE ও RMSE বের করুন। *Expected:* `2.0` এবং `2.449` (3 দশমিক ঘর)।
3. `y_true = [2, 4, 6]` ও `y_pred = [6, 4, 2]`-এর জন্য R² বের করুন। *Expected:* `-3.0`, mean predict করার চেয়েও অনেক
   খারাপ।

প্রতিটি fit-এর পর R² দেখার আগে residual দেখুন।

## ছোট অ্যাসাইনমেন্ট

শুধু standard library ব্যবহার করে `datasets/ml/house_prices.csv` এর প্রথম 180টি রো-তে `price_k ~ area_sqft` fit করুন এবং
শেষ 60টি রো-তে MAE, RMSE ও R² রিপোর্ট করুন। সবসময় training-এর mean দাম predict করে এমন একটি baseline-এর সাথে তুলনা করুন।
তারপর scikit-learn থাকলে অন্য feature এবং city-র one-hot কলামগুলো যোগ করে দেখুন test MAE কতটা ভালো হয়।

## সারসংক্ষেপ

* regression সংখ্যা predict করে; linear regression target-কে একটি weighted sum যোগ intercept হিসেবে মডেল করে।
* least squares সেই রেখা বেছে নেয় যার residual-এর বর্গের যোগফল সবচেয়ে ছোট; একটি feature-এর জন্য সহজ সূত্র আছে।
* test ডেটায় MAE/RMSE (target-এর এককে) এবং R² (mean baseline-এর বিপরীতে) রিপোর্ট করুন।
* coefficient মানে "অন্য feature স্থির রেখে প্রতি এককে"; residual যাচাই করুন এবং extrapolation এড়িয়ে চলুন।
