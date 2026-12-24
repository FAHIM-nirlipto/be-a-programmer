---
title: "Scikit-learn: Estimator API (fit, predict, transform)"
objectives:
  - estimator-এর চুক্তি - fit, predict, transform, fit_transform - এবং এটি কোন shape-এর X / y আশা করে তা বর্ণনা করা।
  - ডেটাকে reproducible-ভাবে train ও test set-এ ভাগ করা।
  - প্রথম scikit-learn মডেল ট্রেইন করা, predict করা এবং score বের করা।
  - fit ও predict আসলে কী করে তা দেখতে সাধারণ পাইথনে ছোট একটি estimator বানানো।
quiz:
  - question: scikit-learn-এ X-এর shape কেমন হওয়ার কথা?
    options:
      - "(n_features, n_samples)"
      - "(n_samples, n_features) - প্রতি উদাহরণে একটি রো, প্রতি feature-এ একটি কলাম"
      - "সংখ্যার একটি সমতল লিস্ট"
      - "যেকোনো shape; scikit-learn নিজেই reshape করে নেয়"
    explanation: X হলো 2-D, প্রতি sample-এ একটি রো। feature একটি হলেও 2-D shape লাগে, যেমন X.reshape(-1, 1) বা df[["area"]]।
  - question: আগেই fit করা একটি StandardScaler দিয়ে TEST set-এ কোন কলটি ব্যবহার করবেন?
    options: ["scaler.fit(X_test)", "scaler.fit_transform(X_test)", "scaler.transform(X_test)", "scaler.predict(X_test)"]
    explanation: transform training data থেকে শেখা mean ও std-ই আবার ব্যবহার করে। test set-এ আবার fit করলে ভিন্ন statistics ব্যবহার হতো এবং তথ্য leak হতো।
  - question: train_test_split-এ random_state=42 কী করে?
    options:
      - "testing-এর জন্য 42টি রো ব্যবহার করে"
      - "shuffle স্থির করে দেয়, ফলে প্রতি রানে একই split পাওয়া যায়"
      - "split-কে আরও বেশি random করে"
      - "42টি মডেল ট্রেইন করে"
    explanation: seed split-কে reproducible করে, তাই বিভিন্ন রান এবং সহকর্মীদের ফলাফল তুলনা করা যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: fit একটি সংখ্যা শেখে (y এর mean = 30.0) এবং _ দিয়ে শেষ হওয়া একটি attribute-এ রাখে। predict প্রতিটি রো-র জন্য সেটিই ফেরত দেয় - এটি একটি baseline মডেল।
  - question: এটি কী প্রিন্ট করে?
    explanation: fit training মানগুলো থেকে max_ = 8 শিখেছে। transform সেটিই আবার ব্যবহার করে, তাই 16 হয় 2.0; নতুন ডেটায় আবার fit হয় না।
  - question: একটি নতুন classifier 92% accuracy পেল, আর DummyClassifier(strategy="most_frequent")-ও 92% পেল। এর মানে কী?
    options:
      - "classifier-টি চমৎকার"
      - "সবসময় সবচেয়ে বেশি থাকা class-টি বলার চেয়ে বেশি কোনো দক্ষতা classifier-টি দেখাতে পারেনি"
      - "dummy মডেলটি overfit করেছে"
      - "test set অবশ্যই training set-এর চেয়ে বড় হতে হবে"
    explanation: baseline দেখায় feature থেকে কিছু না শিখেই কত score পাওয়া যায়। মডেল যে কাজের কিছু শিখেছে তা প্রমাণ করতে তাকে baseline-কে হারাতে হবে।
exercise:
  prompt: >
    `NearestCentroid` estimator-টি সম্পূর্ণ করুন: `fit` প্রতিটি class-এর mean point জমা রাখে (আগেই করা আছে), আর
    `predict`-কে প্রতি রো-র জন্য **সবচেয়ে কাছের centroid**-এর label ফেরত দিতে হবে (squared Euclidean distance)।
    starter কোড সবকিছুর জন্য class 0 predict করে। seed দেওয়া split-টি হুবহু যেমন আছে তেমন রাখুন।
  hint: "একটি রো x-এর জন্য প্রতিটি label-এ sum((p - q) ** 2 for p, q in zip(x, centroid)) হিসাব করুন এবং সবচেয়ে ছোট মানের label ফেরত দিন - min(self.centroids_, key=...) ঠিক এই কাজটি করে।"
---

## কেন এটা গুরুত্বপূর্ণ

পাইথনে classical machine learning-এর standard library হলো scikit-learn। এর সবচেয়ে বড় উপহার কোনো একটি algorithm নয়,
বরং একটি **consistent interface**: linear regression, random forest, k-means, scaler আর encoder - সবার একই অল্প কয়েকটি
মেথড। একবার `fit`, `predict` আর `transform` শিখে গেলে আপনি এক লাইন বদলেই এক মডেলের জায়গায় আরেকটি বসাতে পারবেন, ধাপগুলো
pipeline-এ সাজাতে পারবেন, এবং যেকোনো কিছুর উপর cross-validation ও tuning tool চালাতে পারবেন। নিয়োগদাতারা আশা করেন
আপনি এই API-তে সাবলীল।

নিজের কম্পিউটারে install করুন (scikit-learn এর কোডগুলো "run locally" হিসেবে চিহ্নিত; exercise-এ সাধারণ পাইথনে একটি
estimator বানানো হয়):

```bash
pip install "scikit-learn>=1.5" "pandas>=2.2" "numpy>=2.0,<3"
```

## সহজ ব্যাখ্যা

scikit-learn-এর সবকিছুই একটি **estimator** - কিছু setting আর একটি `fit` মেথডওয়ালা অবজেক্ট।

* **Hyperparameter** ঠিক করা হয় অবজেক্ট তৈরির সময়: `KNeighborsClassifier(n_neighbors=5)`। এগুলো আপনি বেছে দেন।
* **`fit(X, y)`** ডেটা থেকে শেখে। শেখা মানগুলো থাকে underscore দিয়ে শেষ হওয়া attribute-এ: `coef_`, `mean_`,
  `classes_`। `fit` estimator-টিকেই ফেরত দেয়, তাই chain করা যায়: `Model().fit(X, y)`।
* **Predictor** (মডেল) যোগ করে `predict(X)`; classifier-এ প্রায়ই `predict_proba(X)`-ও থাকে, আর classifier ও
  regressor-এর থাকে `score(X, y)` (classifier-এর জন্য accuracy, regressor-এর জন্য R²)।
* **Transformer** (scaler, encoder, imputer) যোগ করে `transform(X)`; `fit_transform(X)` হলো **একই ডেটার উপর** আগে fit
  তারপর transform করার শর্টকাট - এটি শুধু training data-তে ব্যবহার করুন।

ডেটার shape: `X` হলো 2-D, `(n_samples, n_features)` - একটি DataFrame বা অ্যারে। `y` হলো 1-D, `(n_samples,)`।

মৌলিক workflow:

1. Split: `X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)`।
2. train-এ fit করুন।
3. test-এ predict করুন।
4. সমস্যার সাথে মানানসই metric দিয়ে মাপুন।

একটি **baseline** (যেমন `DummyClassifier` বা "সবসময় mean predict করো") বলে দেয় আসল মডেলটি আদৌ কিছু শিখছে কি না।

## বাস্তব জীবনের উপমা

scikit-learn-এর estimator-গুলোকে রান্নাঘরের এমন যন্ত্র ভাবুন যাদের সবার একই তিনটি বোতাম। blender হোক বা toaster, আপনি
এতে জিনিস *ঢোকান* (`fit`), তারপর *ব্যবহার* করেন (`predict` / `transform`)। বোতাম একবার শিখলে দোকানের যেকোনো যন্ত্র
চালাতে পারবেন - আর সবগুলো একইভাবে জোড়া লাগে বলে এদের পরপর সাজিয়ে একটি production line (pipeline)-ও বানাতে পারবেন।

## ছবিতে ব্যাখ্যা

```text
            X (n_samples x n_features), y (n_samples)
                         |
              train_test_split(random_state=42)
                 /                         \
        X_train, y_train               X_test, y_test
               |                             |
   scaler.fit_transform(X_train)     scaler.transform(X_test)   <- একই শেখা mean/std
               |                             |
     model.fit(Xs_train, y_train)    model.predict(Xs_test) --> y_pred
                                             |
                                 metric(y_test, y_pred)
```

## কোড উদাহরণ

student ডেটাসেটের উপর আসল scikit-learn workflow (repository-র root থেকে নিজের কম্পিউটারে রান করুন):

```python norun
import pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
X = df[["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]]
y = df["final_score"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

scaler = StandardScaler()
Xs_train = scaler.fit_transform(X_train)     # learn mean/std on TRAIN
Xs_test = scaler.transform(X_test)           # reuse them on TEST

baseline = DummyRegressor(strategy="mean").fit(Xs_train, y_train)
model = LinearRegression().fit(Xs_train, y_train)

print("baseline MAE:", round(mean_absolute_error(y_test, baseline.predict(Xs_test)), 2))
print("linear   MAE:", round(mean_absolute_error(y_test, model.predict(Xs_test)), 2))
print("R^2 on test:", round(model.score(Xs_test, y_test), 3))
print(dict(zip(X.columns, model.coef_.round(2))))
```

## ধাপে ধাপে বিশ্লেষণ

1. `dropna()` উদাহরণটিকে ছোট রাখে; আসল প্রজেক্টে আপনি বরং pipeline-এর ভেতরে impute করতেন।
2. `X` হলো পাঁচটি feature কলামের DataFrame, `y` একটি Series - scikit-learn ঠিক যে `(n_samples, n_features)` ও
   `(n_samples,)` shape চায়।
3. `train_test_split` স্থির `random_state` দিয়ে shuffle করে, তারপর 20% রো আলাদা করে রাখে যা মডেল training-এ কখনো
   দেখে না।
4. scaler শুধু training রো-তে fit করা হয়; test রো transform করা হয় training-এর statistics দিয়ে।
5. `DummyRegressor(strategy="mean")` সবার জন্য training mean predict করে - এটিই সেই score যা হারাতে হবে।
6. `LinearRegression().fit` শেখে `coef_` ও `intercept_`। input standardise করা বলে coefficient-এর আকার তুলনা করা যায়:
   absolute value যত বড়, প্রতি standard deviation-এ প্রভাব তত বেশি।
7. রান করার উপযোগী exercise-এ আপনি নিজেই একটি `NearestCentroid` estimator লিখবেন। এর `fit` জমা রাখে `centroids_`
   (scikit-learn-এর মতো শেষের underscore-টি খেয়াল করুন), আর `predict` সবচেয়ে কাছের centroid বেছে নেয়। প্রতিটি আসল
   estimator-এর গড়ন ঠিক এটাই - শুধু ভেতরের অঙ্কটা বদলায়।

## আরেকটি উদাহরণ

লেসনের exercise-এ একটি predictor বানানো হয়। এখানে আপনি অন্য ধরনের estimator, একটি **transformer** বানাবেন:
scikit-learn-এর `SimpleImputer`-এর ছোট সংস্করণ, যা missing value কলামের mean দিয়ে পূরণ করে।

```python
class MeanImputer:
    def fit(self, X):
        columns = list(zip(*X))
        self.means_ = []
        for col in columns:
            known = [v for v in col if v is not None]
            self.means_.append(sum(known) / len(known))
        return self

    def transform(self, X):
        return [[self.means_[i] if v is None else v for i, v in enumerate(row)] for row in X]

    def fit_transform(self, X):
        return self.fit(X).transform(X)


X_train = [[2, 80], [4, None], [None, 90], [6, 70]]
X_test = [[None, None], [10, 100]]

imputer = MeanImputer()
filled_train = imputer.fit_transform(X_train)     # learn from train
filled_test = imputer.transform(X_test)           # only reuse

print("learned means_:", imputer.means_)
print("train:", filled_train)
print("test: ", filled_test)
print("fit returns self:", imputer.fit(X_train) is imputer)
```

এখানে নতুন যা আছে:

* transformer-এ `predict`-এর বদলে থাকে `transform`, আর `fit`-এর কোনো `y` লাগে না।
* `zip(*X)` রো-কে কলামে ঘুরিয়ে দেয়, তাই প্রতি feature-এ একটি করে mean শেখা হয়: `learned means_: [4.0, 80.0]`।
* `fit_transform` একই ডেটার উপর `fit` তারপর `transform` ছাড়া আর কিছুই নয়; এটি প্রিন্ট করে
  `train: [[2, 80], [4, 80.0], [4.0, 90], [6, 70]]`।
* দুটি ফাঁকা মানওয়ালা test রো পায় **training**-এর mean: `test:  [[4.0, 80.0], [10, 100]]`।
* `fit` যেহেতু `self` ফেরত দেয়, শেষ লাইন প্রিন্ট করে `fit returns self: True`।

## সাধারণ ভুলগুলো

* **1-D X পাঠানো**: `model.fit(df["area"], y)` "Expected 2D array" error তোলে। `df[["area"]]` ব্যবহার করুন।
* **test set-এ `fit_transform`** - এটি transformer-কে test data-র উপর আবার fit করে (leakage এবং অসামঞ্জস্যপূর্ণ scaling)।
* **training data-র উপর evaluate করে** সেই সংখ্যাকে performance হিসেবে রিপোর্ট করা।
* **কোনো baseline না রাখা**, ফলে এই সমস্যায় R² 0.4 ভালো না খারাপ তা কেউ জানে না।
* **`random_state` ভুলে যাওয়া** এবং প্রতি রানে ভিন্ন সংখ্যা পাওয়া।
* **unscaled feature-এর `coef_`-কে importance ভাবা** - coefficient এককের উপর নির্ভর করে।

## নিজে চেষ্টা করুন

একই `fit` চুক্তি মেনে প্রতিটি ক্লাস সাধারণ পাইথনে লিখুন।

1. `MostFrequent`: `fit(X, y)` সবচেয়ে বেশি থাকা label-টি `label_`-এ রাখে; `predict(X)` প্রতি রো-র জন্য সেটি ফেরত দেয়।
   `y = ["a", "b", "b"]` দিয়ে fit করে দুটি রো predict করুন। *Expected:* `['b', 'b']`।
2. `MinMax`: `fit(values)` রাখে `min_` ও `max_`; `transform` সেগুলো দিয়ে scale করে। `[10, 20, 30]`-এ fit করে
   `[25, 40]` transform করুন। *Expected:* `[0.75, 1.5]`।
3. `MostFrequent`-এ `score(X, y)` যোগ করুন যা accuracy ফেরত দেয়। 4টি রো-তে `y = ["b", "a", "b", "b"]` দিয়ে score বের
   করুন। *Expected:* `0.75`।

প্রতিটি শেখা মান underscore দিয়ে শেষ হওয়া attribute-এ রাখুন।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি নিজের কম্পিউটারে রান করুন। তারপর `LinearRegression`-এর জায়গায় বসান `KNeighborsRegressor(n_neighbors=5)`
এবং `DecisionTreeRegressor(random_state=0)` - শুধু মডেলের লাইনটি বদলায়। baseline ও তিনটি মডেলের MAE একটি ছোট টেবিলে
লিখুন, এবং k-NN মডেলটি একবার scaler *ছাড়া* চালান। ব্যাখ্যা করুন scaling ছাড়া k-NN কেন খারাপ করে অথচ tree-র কিছু যায়
আসে না।

## সারসংক্ষেপ

* scikit-learn-এর প্রতিটি অবজেক্ট একটি estimator: hyperparameter যায় constructor-এ, শেখা হয় `fit`-এ।
* মডেল `predict` করে; transformer `transform` করে; শেখা attribute শেষ হয় `_` দিয়ে।
* `X` হলো `(n_samples, n_features)`, `y` হলো `(n_samples,)`।
* seed দিয়ে split করুন, train-এ fit করুন, test-এ `transform`/`predict` করুন, এবং সবসময় baseline-এর সাথে তুলনা করুন।
