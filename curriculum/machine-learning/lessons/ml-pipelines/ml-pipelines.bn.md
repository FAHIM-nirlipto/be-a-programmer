---
title: "Model Pipeline: preprocessing ও মডেল একটি অবজেক্টে"
objectives:
  - preprocessing ও মডেল কেন একটি pipeline অবজেক্টে থাকা উচিত তা ব্যাখ্যা করা।
  - সাধারণ পাইথনে একটি ছোট fit/transform pipeline বানানো যা শুধু training ডেটা থেকে শেখে।
  - scikit-learn-এ numeric ও categorical column-এর জন্য ColumnTransformer ও Pipeline একসাথে ব্যবহার করা।
  - leakage ছাড়াই পুরো pipeline cross-validate, tune ও save করা।
quiz:
  - question: মডেলের সাথে StandardScaler-কে Pipeline-এর ভেতরে রাখার প্রধান সুবিধা কী?
    options:
      - "দ্রুত train হয়"
      - "প্রতিটি fit (প্রতিটি cross-validation fold সহ) scaling-এর পরিসংখ্যান শুধু training ডেটা থেকে শেখে, আর অনুমানের সময় একই ধাপগুলো আপনাআপনি প্রয়োগ হয়"
      - "test set-এর প্রয়োজন থাকে না"
      - "মডেল আরও জটিল হয়"
    explanation: pipeline নিশ্চিত করে একই ধাপ একই ক্রমে, সঠিক সময়ে fit হয় - leakage হয় না, অনুমানের সময় কোনো ধাপ ভুলেও যায় না।
  - question: Pipeline([("scale", StandardScaler()), ("model", LogisticRegression())])-এ pipe.predict(X_new) করলে কী ঘটে?
    options:
      - "scaler X_new-এর উপর আবার fit হয়, তারপর মডেল অনুমান করে"
      - "pipe.fit-এর সময় fit হওয়া scaler দিয়ে X_new transform হয়, তারপর মডেল অনুমান করে"
      - "শুধু মডেল চলে"
      - "error হয়, কারণ predict-এর y লাগে"
    explanation: predict প্রতিটি preprocessing ধাপে transform (কখনো fit নয়) কল করে, তারপর শেষ estimator-এ predict।
  - question: এটি কী প্রিন্ট করে?
    explanation: (25 - 10) = 15, 2 দিয়ে গুণ করলে 30, 3 দিয়ে ভাগ করলে 10.0। pipeline হলো ক্রমানুসারে প্রয়োগ করা কয়েকটি ধাপ মাত্র।
  - question: pipeline-এর উপর GridSearchCV-তে "model" নামের ধাপের regularisation C কীভাবে সেট করবেন?
    options: ['{"C": [0.1, 1, 10]}', '{"model__C": [0.1, 1, 10]}', '{"model.C": [0.1, 1, 10]}', '{"pipeline_C": [0.1, 1, 10]}']
    explanation: pipeline-এর প্যারামিটার লেখা হয় <step name>__<parameter> আকারে, দুটি underscore দিয়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: শেখা category গুলো ক্রমে Dhaka, Khulna, Sylhet। না-শেখা category কোনোটির সাথে মেলে না, তাই প্রতিটি column 0।
  - question: আপনার training set-এ "age"-এ কোনো ফাঁকা মান নেই, কিন্তু live সিস্টেম মাঝে মাঝে কিছুই পাঠায় না। pipeline-এর কী করা উচিত?
    options:
      - "কিছুই না, training-এ কোনো ফাঁক ছিল না"
      - "তবুও training ডেটায় fit করা একটি imputer রাখা, যাতে live-এর ফাঁক crash না করে training-এর একটি পরিসংখ্যান দিয়ে পূরণ হয়"
      - "প্রতিটি live রিকোয়েস্টে imputer fit করা"
      - "চুপচাপ live row ফেলে দেওয়া"
    explanation: pipeline বানানো হয় অনুমান-কালের ডেটার জন্য, শুধু যে ফাইলে train করলেন তার জন্য নয়। imputer-এর খরচ প্রায় শূন্য এবং সে শুধু training-এর পরিসংখ্যান ব্যবহার করে।
exercise:
  prompt: >
    ছোট pipeline-টি শেষ করুন। `MedianImputer` ও `MinMaxScaler` প্রত্যেকের আছে `fit(values)` ও `transform(values)`;
    `Pipeline.fit`-কে **প্রতিটি ধাপ training ডেটায় fit করতে হবে** (transform করা আউটপুট পরের ধাপে পাঠিয়ে), আর
    `Pipeline.transform` করবে শুধু **transform**। প্রোগ্রামটি শেখা median, scaler-এর min ও max এবং transform করা
    **test** মানগুলো প্রিন্ট করে। starter কোড ধাপগুলোকে test ডেটায় fit করে - leakage।
  hint: fit-এ ধাপগুলোর উপর লুপ চালিয়ে values = step.fit(values).transform(values) করুন। transform-এ লুপ চালিয়ে শুধু step.transform(values) কল করুন।
---

## কেন এটা গুরুত্বপূর্ণ

আসল মডেল কখনো শুধু একটি মডেল নয়। সেটি হলো "ফাঁকা মান পূরণ করো, শহরকে one-hot encode করো, সংখ্যাগুলো scale করো, তারপর অনুমান
করো"। এই ধাপগুলো notebook-এ আলগা লাইন হিসেবে থাকলে তিনটি জিনিস খারাপ হয়: সব ডেটায় ধাপগুলো fit করে test-এর তথ্য ফাঁস করেন,
মডেল production-এ গেলে কোনো ধাপ ভুলে যান (বা ভিন্নভাবে প্রয়োগ করেন), আর cross-validation প্রতিটি fold-এর জন্য preprocessing
নতুন করে করতে পারে না। **pipeline** সব ধাপ ও মডেলকে একটি অবজেক্টে মুড়ে দেয়, যার একটিই `fit` আর একটিই `predict`। পরীক্ষামূলক
কাজ থেকে deploy-যোগ্য ML-কে আলাদা করার সবচেয়ে গুরুত্বপূর্ণ অভ্যাস এটাই।

## সহজ ব্যাখ্যা

pipeline হলো ক্রমানুসারে সাজানো ধাপের একটি তালিকা:

* শেষটি বাদে সব ধাপ **transformer** (`fit` + `transform`): imputer, encoder, scaler, feature selector।
* শেষ ধাপটি সাধারণত একটি **মডেল** (`fit` + `predict`)।

`pipe.fit(X_train, y_train)` ক্রমানুসারে ধাপ পার হয়: প্রতিটি transformer **training ডেটায় fit হয়** এবং তার আউটপুট পরের ধাপে
যায়; শেষে পুরোপুরি transform করা training ডেটায় মডেল fit হয়।

`pipe.predict(X_new)` একই ধাপগুলো পার হয়, কিন্তু শুধু **`transform`** কল করে - প্রতিটি পরিসংখ্যান (median, mean, category-র
তালিকা) আসে training থেকে। নতুন করে fit নেই, leakage নেই, ভুলে যাওয়া ধাপ নেই।

pipeline নিজেই একটি estimator, তাই সবকিছু এতে কাজ করে: `cross_val_score(pipe, ...)` প্রতিটি fold-এর ভেতরে preprocessing নতুন
করে fit করে; `GridSearchCV` `stepname__parameter` লিখনে যেকোনো ধাপের প্যারামিটার tune করে; `joblib.dump(pipe, ...)`
preprocessing ও মডেল একসাথে save করে।

আসল টেবিলে নানা ধরনের column মিশে থাকে, তাই scikit-learn-এ আছে **`ColumnTransformer`**: এটি numeric column গুলোকে একটি
sub-pipeline (median দিয়ে impute -> scale) আর categorical column গুলোকে আরেকটি (সবচেয়ে বেশি থাকা মান দিয়ে impute ->
one-hot) দিয়ে পাঠায়, তারপর ফলাফল পাশাপাশি জুড়ে দেয়।

## বাস্তব জীবনের উপমা

গাড়ির কারখানার assembly line: ফ্রেম ঢোকে, তারপর welding, রং ও fitting স্টেশন নির্দিষ্ট ক্রমে নিজের কাজ করে। স্টেশনগুলো
একবারই সেট করা (calibrate) হয়, specification (training ডেটা) দেখে। লাইনে আসা প্রতিটি নতুন গাড়ি ঠিক সেই calibrate করা
স্টেশনগুলো দিয়ে যায় - প্রতি গাড়ির জন্য কেউ রং করার রোবট নতুন করে সেট করে না। আলগা preprocessing cell-এ ভরা notebook হলো এমন
ওয়ার্কশপ যেখানে প্রতিটি গাড়ি হাতে একটু ভিন্নভাবে বানানো হয়।

## ছবিতে ব্যাখ্যা

```text
 fit(X_train, y_train)
   X_train --> [ imputer.fit -> transform ] --> [ scaler.fit -> transform ] --> [ model.fit ]
                 learns median=25              learns min=10, max=40           learns weights

 predict(X_new)
   X_new   --> [ imputer.transform ] --> [ scaler.transform ] --> [ model.predict ] --> y_pred
                 uses median=25           uses min=10, max=40     (nothing refitted)

 ColumnTransformer
   numeric  cols --> [ SimpleImputer(median) -> StandardScaler ] --+
                                                                    +--> [ model ]
   category cols --> [ SimpleImputer(most_frequent) -> OneHot ] ---+
```

## কোড উদাহরণ

house-price ডেটার জন্য একটি পূর্ণ scikit-learn pipeline, cross-validate, tune ও save করা (নিজের কম্পিউটারে চালান,
`pip install "scikit-learn>=1.5" "pandas>=2.2" joblib`):

```python norun
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import GridSearchCV, KFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.read_csv("datasets/ml/house_prices.csv")
numeric = ["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_km"]
categorical = ["city"]
X, y = df[numeric + categorical], df["price_k"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

preprocess = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")),
                      ("scale", StandardScaler())]), numeric),
    ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                      ("onehot", OneHotEncoder(handle_unknown="ignore"))]), categorical),
])
pipe = Pipeline([("prep", preprocess), ("model", Ridge())])

cv = KFold(n_splits=5, shuffle=True, random_state=42)
scores = -cross_val_score(pipe, X_train, y_train, cv=cv, scoring="neg_mean_absolute_error")
print(f"Ridge CV MAE {scores.mean():.1f} +/- {scores.std():.1f}")

search = GridSearchCV(pipe, {"model__alpha": [0.1, 1, 10, 100]}, cv=cv,
                      scoring="neg_mean_absolute_error")
search.fit(X_train, y_train)
print("best:", search.best_params_)

best = search.best_estimator_
print("test MAE:", round(mean_absolute_error(y_test, best.predict(X_test)), 1))
joblib.dump(best, "house_price_pipeline.joblib")      # preprocessing + model in one file

# swapping the model is one line - the preprocessing stays identical
forest = Pipeline([("prep", preprocess), ("model", RandomForestRegressor(random_state=42))])
```

একই ধারণা সাধারণ পাইথনে, এখানেই চালানো যায় - pipeline হলো training ডেটায় ক্রমানুসারে fit করা কয়েকটি ধাপ মাত্র:

```python
class Standardise:
    def fit(self, rows):
        cols = list(zip(*rows))
        self.mean_ = [sum(c) / len(c) for c in cols]
        self.std_ = [(sum((v - m) ** 2 for v in c) / len(c)) ** 0.5 or 1.0 for c, m in zip(cols, self.mean_)]
        return self
    def transform(self, rows):
        return [[round((v - m) / s, 3) for v, m, s in zip(r, self.mean_, self.std_)] for r in rows]

class NearestMean:
    def fit(self, rows, labels):
        self.means_ = {}
        for lab in sorted(set(labels)):
            members = [r for r, l in zip(rows, labels) if l == lab]
            self.means_[lab] = [sum(c) / len(c) for c in zip(*members)]
        return self
    def predict(self, rows):
        d = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))
        return [min(self.means_, key=lambda lab: d(r, self.means_[lab])) for r in rows]

class Pipeline:
    def __init__(self, steps):
        self.steps = steps
    def fit(self, X, y):
        for _, step in self.steps[:-1]:
            X = step.fit(X).transform(X)
        self.steps[-1][1].fit(X, y)
        return self
    def predict(self, X):
        for _, step in self.steps[:-1]:
            X = step.transform(X)
        return self.steps[-1][1].predict(X)

X_train = [[2, 60], [3, 65], [7, 90], [8, 85], [1, 70], [6, 95]]    # hours, attendance
y_train = ["fail", "fail", "pass", "pass", "fail", "pass"]
pipe = Pipeline([("scale", Standardise()), ("model", NearestMean())]).fit(X_train, y_train)
print("learned means:", pipe.steps[0][1].mean_)
print(pipe.predict([[5, 80], [2, 92], [9, 55]]))
```

## ধাপে ধাপে বিশ্লেষণ

1. `numeric` ও `categorical` column গুলো একবারই তালিকা করে; `ColumnTransformer` প্রতিটি তালিকাকে নিজের ছোট pipeline দিয়ে
   পাঠায়।
2. বাইরের `Pipeline` preprocessing ও মডেলকে `prep` ও `model` নামে শিকলে বাঁধে।
3. `cross_val_score` পায় *পুরো* pipeline, তাই প্রতিটি fold শুধু সেই fold-এর training row থেকে নিজের imputer median, scaler-এর
   পরিসংখ্যান ও category-র তালিকা fit করে। scikit-learn error-কে ঋণাত্মক score হিসেবে দেয় (বড় মানে ভালো), তাই বিয়োগ চিহ্ন।
4. `GridSearchCV` `model__alpha` tune করে; দুটি underscore `model` ধাপের ভেতরে পৌঁছায়।
5. সেরা pipeline-টি test set-এ একবার মূল্যায়ন হয় এবং `joblib` দিয়ে save হয়। পরে সেই একটি ফাইল load করলেই preprocessing ও মডেল
   একসাথে পাওয়া যায় - পরের module-এর API ঠিক এর উপরই নির্ভর করে।
6. সাধারণ পাইথন সংস্করণে `Pipeline.fit` প্রতিটি transformer fit করে আউটপুট এগিয়ে দেয়; `predict` শুধু transform করে। পুরো
   কৌশল এটুকুই।

## আরেকটি উদাহরণ

প্রথম উদাহরণ দুটি numeric column scale করেছিল। আসল row-তে সংখ্যা, **ফাঁকা মান ও category** মিশে থাকে, আর live ডেটায় এমন
category আসে যা training কখনো দেখেনি। `ColumnTransformer`-এর এই খুদে সংস্করণ তিনটিই সামলায়।

```python
class RowPreparer:
    """Median-impute and scale 'area', one-hot encode 'city'."""

    def fit(self, rows):
        known = sorted(r["area"] for r in rows if r["area"] is not None)
        n = len(known)
        self.median_ = (known[(n - 1) // 2] + known[n // 2]) / 2
        filled = [r["area"] if r["area"] is not None else self.median_ for r in rows]
        self.low_, self.high_ = min(filled), max(filled)
        self.cities_ = sorted({r["city"] for r in rows})
        return self

    def transform(self, rows):
        out = []
        for r in rows:
            area = r["area"] if r["area"] is not None else self.median_
            scaled = round((area - self.low_) / (self.high_ - self.low_), 2)
            out.append([scaled] + [1 if r["city"] == c else 0 for c in self.cities_])
        return out


train = [{"area": 600, "city": "Dhaka"}, {"area": None, "city": "Sylhet"},
         {"area": 1000, "city": "Khulna"}, {"area": 1400, "city": "Dhaka"}]
live = [{"area": None, "city": "Khulna"}, {"area": 1800, "city": "Barishal"}]

prep = RowPreparer().fit(train)
print("median:", prep.median_, "range:", prep.low_, prep.high_)
print("columns:", ["area"] + prep.cities_)
for row in prep.transform(live):
    print(row)
```

এখানে নতুন যা আছে:

* প্রতিটি column-ধরনের নিজস্ব ব্যবস্থা, আর `transform`-এর যা যা লাগবে `fit` সব জমা রাখে: median, range ও শহরের তালিকা। আউটপুট
  `median: 1000.0 range: 600 1400` এবং `columns: ['area', 'Dhaka', 'Khulna', 'Sylhet']`।
* area ফাঁকা থাকা live row পায় **training**-এর median: `[0.5, 0, 1, 0]`।
* Barishal কখনো দেখা হয়নি, তাই সব শহর-column 0: `[1.5, 0, 0, 0]` - `handle_unknown="ignore"`-এর আচরণ।
* 1800 training range-এর বাইরে এবং scale হয়ে হয় 1.5। transformer নিজে থেকে ছেঁটে দেয় না; range যাচাই input validation-এর
  কাজ।

## সাধারণ ভুলগুলো

* **pipeline-এর বাইরে preprocessing** করে তারপর শুধু মডেল cross-validate করা - fold-গুলোর মধ্যে leakage।
* fit করা pipeline-কে transform করতে না দিয়ে **test ডেটায় `fit_transform` কল করা**।
* **শুধু মডেল save করা** এবং API কোডে preprocessing আবার লেখা - দুটো ধীরে ধীরে আলাদা হয়ে যায়।
* grid search-এ **ভুল প্যারামিটার নাম** (`model__alpha`-র বদলে `alpha`)।
* **`handle_unknown="ignore"` ছাড়া `OneHotEncoder`** নতুন category এলে production-এ crash করে (অথবা জোরে ব্যর্থ হোক বলে
  ইচ্ছা করেই default রাখুন - সিদ্ধান্তটি সচেতনভাবে নিন)।
* **ভিন্ন scikit-learn সংস্করণে pickle করা pipeline load করা** - `requirements.txt`-এ সংস্করণ pin করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। উপরের সাধারণ পাইথন pipeline-গুলোর একটি বদলে চালান।

1. **training-এর সংখ্যা দিয়ে scale।** একটি scaler শিখেছে mean 50 ও standard deviation 10। `[70, 45]` transform করুন।
   *প্রত্যাশিত:* `[2.0, -0.5]`।
2. **অজানাদের ঝুড়ি।** `RowPreparer`-এ একটি `other` column যোগ করুন যা শহরটি training-এ না থাকলে 1। *প্রত্যাশিত:* Barishal-এর
   row হয় `[1.5, 0, 0, 0, 1]`।
3. **তৃতীয় ধাপ।** প্রতিটি মানকে বর্গ করে এমন একটি transformer লিখে প্রথম উদাহরণে `Standardise`-এর **আগে** বসান। *প্রত্যাশিত:*
   `Pipeline` class-এ কোনো বদল ছাড়াই pipeline চলে, আর শেখা mean হয় বর্গ করা মানগুলোর mean, প্রায় `[27.167, 6179.167]`।

নতুন ধাপ যোগ করতে যদি `Pipeline`-ই বদলাতে হয়, তবে ধাপটি `fit`/`transform` চুক্তি মানছে না।

## ছোট অ্যাসাইনমেন্ট

house-price pipeline নিজের কম্পিউটারে আবার বানান এবং শুধু `model` ধাপটি বদলে 5-fold CV MAE দিয়ে `Ridge` ও
`RandomForestRegressor`-এর তুলনা করুন। তারপর ইচ্ছা করে split-এর আগে পুরো `X` scale করে শুধু মডেল cross-validate করুন। দুটি CV
score টুকে রাখুন এবং দুই বাক্যে ব্যাখ্যা করুন সংখ্যা কাছাকাছি দেখালেও leaky সংস্করণটি কেন বিশ্বাসযোগ্য নয়।

## সারসংক্ষেপ

* pipeline কয়েকটি transformer ও একটি চূড়ান্ত মডেলকে একটি estimator-এ বাঁধে, যার একটি `fit` ও একটি `predict`।
* `fit` প্রতিটি ধাপ training ডেটা থেকে শেখে; `predict` শুধু transform করে - leakage নেই, ভুলে যাওয়া ধাপ নেই।
* `ColumnTransformer` একই pipeline-এর ভেতরে numeric ও categorical column আলাদাভাবে সামলায়।
* cross-validate, tune (`step__param`) ও save করুন পুরো pipeline, কখনো শুধু মডেল নয়।
