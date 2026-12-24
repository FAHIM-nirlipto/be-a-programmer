---
title: "Feature Engineering: Encoding, Scaling এবং নতুন Feature"
objectives:
  - one-hot encoding দিয়ে categorical কলামকে সংখ্যায় রূপান্তর করা (এবং কখন label encoding ভুল তা জানা)।
  - min-max scaling ও standardisation দিয়ে সংখ্যাবাচক feature scale করা।
  - ratio, flag ও bin এর মতো derived feature তৈরি করা।
  - প্রতিটি transformation শুধু training data-র উপর fit করা এবং নতুন ডেটায় সেটিই আবার ব্যবহার করা।
quiz:
  - question: linear model-এর জন্য শহরকে Dhaka=0, Sylhet=1, Khulna=2 হিসেবে encode করা ঝুঁকিপূর্ণ কেন?
    options:
      - "সংখ্যা টেক্সটের চেয়ে বেশি মেমরি নেয়"
      - "এটি এমন ক্রম ও দূরত্ব বানিয়ে ফেলে (Khulna হলো Sylhet এর 'দ্বিগুণ') যার কোনো অস্তিত্ব নেই"
      - "linear model সংখ্যা 0 পড়তে পারে না"
      - "এতে কোনো ঝুঁকি নেই"
    explanation: linear model কোডটিকে একটি weight দিয়ে গুণ করে, তাই সে ধরে নেয় category-গুলো একটি সরলরেখায় সাজানো। one-hot encoding এই সমস্যা এড়ায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: min-max scaling সর্বনিম্ন মানকে 0 এবং সর্বোচ্চ মানকে 1 বানায়; 20 আছে পথের এক-তৃতীয়াংশে।
  - question: training data-র উপর min=100, max=500 দিয়ে একটি scaler fit করা হয়েছে। নতুন একটি বাড়ির area 650। min-max scaling কী দেবে?
    options: ["1.0, it is clipped automatically", "1.375", "An error", "0.0"]
    explanation: (650 - 100) / (500 - 100) = 1.375। সাধারণ min-max scaling মান clip করে না; training range এর বাইরের মান 0..1 এর বাইরেই পড়ে। (scikit-learn এর MinMaxScaler-এ ডিফল্টভাবে clip=False।)
  - question: কোন মডেলগুলোর সাধারণত feature scaling লাগে না?
    options:
      - "k-nearest neighbours এবং k-means"
      - "Decision tree এবং random forest"
      - "gradient descent দিয়ে ট্রেইন করা logistic regression"
      - "Support vector machine"
    explanation: tree একবারে একটি feature-এ threshold দিয়ে ভাগ করে, তাই feature-এর একক কী তাতে কিছু যায় আসে না। দূরত্ব ও gradient ভিত্তিক মডেল scale এর প্রতি সংবেদনশীল।
  - question: এটি কী প্রিন্ট করে?
    explanation: training-এ কখনো দেখা যায়নি এমন category কোনো কলামের সাথেই মেলে না, তাই রো-টি পুরোটাই শূন্য হয়। handle_unknown="ignore" ঠিক এটিই করে।
  - question: আপনি predict করতে চান একজন গ্রাহক এই সপ্তাহে কিনবেন কি না। কোন derived feature-টি ব্যবহার করা নিরাপদ?
    options:
      - "গ্রাহক এই সপ্তাহে মোট যত টাকা খরচ করেন"
      - "গ্রাহকের আগের কেনাকাটার পর কত দিন হয়েছে, সোমবার সকালে মাপা"
      - "এই সপ্তাহে গ্রাহকের জন্য কতটি রসিদ প্রিন্ট হয়েছে"
      - "এই সপ্তাহে গ্রাহকের কাছে কোনো ডেলিভারি গেছে কি না"
    explanation: prediction করার মুহূর্তে শুধু আগের কেনাকাটার পর কত দিন হয়েছে সেটিই জানা থাকে। বাকি তিনটি তৈরিই হয় সেই কেনাকাটার কারণে, যেটি আপনি predict করতে চাইছেন।
exercise:
  prompt: >
    মডেলে দেওয়ার উপযোগী রো তৈরি করুন: `city`-কে **sorted** ক্রমের category দিয়ে **one-hot encode** করুন এবং `area`-কে
    **min-max scale** করুন। প্রথমে কলামের নামের লিস্ট প্রিন্ট করুন, তারপর প্রতি রো-র জন্য একটি করে লিস্ট - আগে one-hot
    পূর্ণসংখ্যাগুলো, পরে 3 দশমিক ঘরে round করা scaled area। starter কোড label encoding আর কাঁচা area ব্যবহার করে।
  hint: প্রতি রো-র জন্য [1 if c == cat else 0 for cat in categories] বানান এবং তার সাথে round((a - lo) / (hi - lo), 3) যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

মডেল শুধু সংখ্যা বোঝে, আর বোঝে *আপনি যে রূপে দেন* সেই রূপেই। কীভাবে encode করা হলো তার উপর নির্ভর করে একই ডেটা থেকে
মাঝারি মানের মডেলও পাওয়া যায়, আবার চমৎকার মডেলও পাওয়া যায়। "city"-কে সঠিকভাবে সংখ্যায় রূপ দেওয়া, feature-গুলোকে
তুলনাযোগ্য scale-এ আনা, আর বুদ্ধি করে একটি derived কলাম যোগ করা (প্রতি বর্গফুটের দাম, শেষ কেনাকাটার পর কত দিন)
অনেক সময় আরও জটিল algorithm-এ যাওয়ার চেয়ে বেশি ফল দেয়। feature engineering হলো সেই জায়গা, যেখানে সমস্যা সম্পর্কে
আপনার বোঝাপড়া মডেলের ভেতরে ঢোকে।

## সহজ ব্যাখ্যা

**Categorical feature** (শহর, রং, plan এর ধরন) encode করা লাগে:

* **One-hot encoding** প্রতিটি category-র জন্য একটি করে 0/1 কলাম বানায়। `city=Sylhet` হয়ে যায়
  `Dhaka=0, Khulna=0, Sylhet=1`। কোনো ভুয়া ক্রম তৈরি হয় না। মূল্য হলো কলাম বেড়ে যাওয়া, তাই খুব high-cardinality
  কলামে (হাজার হাজার product ID) অন্য কৌশল লাগে (বিরল category-গুলো "other"-এ জড়ো করা, target encoding)।
* **Ordinal encoding** (`low=0, medium=1, high=2`) ঠিক আছে যখন ক্রমটি সত্যিই আছে, যেমন size বা শিক্ষাগত স্তর - এবং
  tree model-এর জন্য, যা সমান ব্যবধান ধরে নেয় না।

**Numeric feature**-এ প্রায়ই **scaling** লাগে, কারণ অনেক মডেল feature-গুলোকে সরাসরি তুলনা করে বা যোগ-গুণ করে। area যদি
3,000 পর্যন্ত যায় আর bedrooms মাত্র 5 পর্যন্ত, তাহলে দূরত্ব ভিত্তিক মডেলে (k-NN, k-means) area-ই রাজত্ব করে, আর
gradient descent ধীরে converge করে।

* **Min-max scaling:** `(x - min) / (max - min)` -> training data-তে মান থাকে 0..1 এর মধ্যে।
* **Standardisation (z-score):** `(x - mean) / std` -> mean 0, std 1। একটিমাত্র চরম মানে min-max এর চেয়ে কম প্রভাবিত
  হয়, এবং linear model, SVM ও neural network-এর জন্য এটিই ডিফল্ট পছন্দ।
* tree ও forest-এর scaling লাগে না।

**Derived feature** মডেলে জ্ঞান যোগ করে: ratio (`price / area`), বিয়োগফল (`2026 - year_built`), flag (`has_garden`),
গণনা, bin (`age_band`), তারিখের অংশ (মাস, সপ্তাহের দিন) এবং টেক্সট feature (মেসেজের দৈর্ঘ্য, ডিজিটের সংখ্যা, "free" এর
মতো শব্দ কয়বার আছে)।

সোনালি নিয়ম: **প্রতিটি transformation "fit" করা হয়** - এটি ডেটা থেকে কিছু সংখ্যা শেখে (min, max, mean, category-র
লিস্ট)। fit করুন **শুধু training set-এ**, তারপর সেই একই শেখা সংখ্যাগুলো test set এবং live request-এ প্রয়োগ করুন।

## বাস্তব জীবনের উপমা

খেলোয়াড়দের "মিলিমিটারে উচ্চতা" আর "জেতা মেডেল" দিয়ে কোনো সমন্বয় ছাড়া তুলনা করা মানে 1,800 mm উচ্চতাকে শুধু সংখ্যা বড়
বলে 3টি স্বর্ণপদকের চেয়ে বেশি ভোট দেওয়া। scaling প্রতিটি মাপকে একই স্কেলে আনে। one-hot encoding হলো হোটেলের
room-service ফর্মের মতো: "breakfast type = 2" না লিখে প্রতিটি অপশনের জন্য আলাদা একটি টিক বক্স।

## ছবিতে ব্যাখ্যা

```text
 city     area           one-hot city              min-max area (train min 800, max 1500)
 +--------+------+       +-------+--------+--------+  +-------------+
 | Dhaka  | 1200 |  -->  |   1   |   0    |   0    |  | 400/700=0.571|
 | Sylhet |  800 |       |   0   |   0    |   1    |  |   0/700=0.0  |
 | Dhaka  | 1500 |       |   1   |   0    |   0    |  | 700/700=1.0  |
 | Khulna | 1000 |       |   0   |   1    |   0    |  | 200/700=0.286|
 +--------+------+       +-Dhaka-+-Khulna-+-Sylhet-+  +-area_scaled-+
```

## কোড উদাহরণ

সাধারণ পাইথনে ছোট একটি "train-এ fit করো, যেকোনো ডেটা transform করো" ধরনের encoder:

```python
class OneHot:
    def fit(self, values):
        self.categories = sorted(set(values))
        return self

    def transform(self, values):
        # unknown categories become all zeros instead of crashing
        return [[1 if v == c else 0 for c in self.categories] for v in values]


class Standardiser:
    def fit(self, values):
        n = len(values)
        self.mean = sum(values) / n
        self.std = (sum((v - self.mean) ** 2 for v in values) / n) ** 0.5 or 1.0
        return self

    def transform(self, values):
        return [round((v - self.mean) / self.std, 3) for v in values]


train = [("Dhaka", 1200, 6100), ("Sylhet", 800, 2400), ("Dhaka", 1500, 7200), ("Khulna", 1000, 2500)]
test = [("Sylhet", 1100, 3300), ("Rajshahi", 900, 2100)]      # Rajshahi never seen in training

enc = OneHot().fit([r[0] for r in train])
scaler = Standardiser().fit([r[1] for r in train])
print("categories:", enc.categories)
print("area mean/std:", scaler.mean, round(scaler.std, 2))

for name, rows in (("train", train), ("test", test)):
    hot = enc.transform([r[0] for r in rows])
    z = scaler.transform([r[1] for r in rows])
    for r, h, s in zip(rows, hot, z):
        price_per_sqft = round(r[2] * 1000 / r[1])       # derived feature
        print(name, h, s, price_per_sqft)
```

scikit-learn দিয়ে একই কাজ (`pip install "scikit-learn>=1.5" "pandas>=2.2"` করার পর নিজের কম্পিউটারে রান করুন):

```python norun
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train = pd.DataFrame({"city": ["Dhaka", "Sylhet", "Dhaka", "Khulna"], "area": [1200, 800, 1500, 1000]})
test = pd.DataFrame({"city": ["Sylhet", "Rajshahi"], "area": [1100, 900]})

prep = ColumnTransformer([
    ("city", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["city"]),
    ("area", StandardScaler(), ["area"]),
])
prep.fit(train)                      # learns categories, mean and std from TRAIN only
print(prep.get_feature_names_out())  # ['city__city_Dhaka' 'city__city_Khulna' 'city__city_Sylhet' 'area__area']
print(prep.transform(test))
```

## ধাপে ধাপে বিশ্লেষণ

1. `OneHot.fit` training-এ দেখা category-গুলোর sorted লিস্ট মনে রাখে। `transform` মনে রাখা প্রতিটি category-র জন্য একটি
   করে 0/1 কলাম বানায়।
2. `Rajshahi` আগে কখনো দেখা যায়নি, তাই এর সব মান শূন্য - scikit-learn এর `handle_unknown="ignore"` এর মতোই আচরণ।
   scikit-learn এর ডিফল্ট হলো error তোলা, যা development-এর সময় বেশি নিরাপদ।
3. `Standardiser.fit` training-এর mean (1125) এবং population std শেখে। `or 1.0` ধ্রুবক কলামের ক্ষেত্রে শূন্য দিয়ে ভাগ
   হওয়া ঠেকায়।
4. test রো-গুলো transform করা হয় **training**-এর mean ও std দিয়ে - test data-র উপর কখনো আবার fit করবেন না।
5. `price_per_sqft` একটি derived feature। সাবধান: এটি price ব্যবহার করে, আর price model-এ price-ই হলো *target*।
   analysis-এর জন্য ঠিক আছে, কিন্তু price model-কে এটি খাওয়ালে leakage হবে। সবসময় জিজ্ঞেস করুন "prediction করার সময়
   কি এই মানটি আমার জানা থাকবে?"
6. `ColumnTransformer` প্রতিটি কলাম-গ্রুপে আলাদা transformer প্রয়োগ করে ফলাফলগুলো জোড়া দেয়; পরের একটি লেসনে আপনি
   এটিকে `Pipeline` এর ভেতরে বসাবেন।

## আরেকটি উদাহরণ

একটি subscription দোকান তার সদস্যদের জন্য মডেল-উপযোগী feature চায়: plan এর স্তর, শহর, signup এর তারিখ আর খরচ করা
টাকা। এবার কলামগুলোতে লাগবে ordinal encoding, বিরল category একত্র করা, তারিখের ব্যবধান এবং bin।

```python
from datetime import date

train = [("Basic", "Dhaka", "2026-01-05", 300), ("Gold", "Dhaka", "2026-03-20", 1500),
         ("Silver", "Sylhet", "2026-02-14", 900), ("Basic", "Dhaka", "2026-03-01", 200),
         ("Silver", "Sylhet", "2026-01-30", 700), ("Gold", "Bogura", "2026-02-02", 2100)]

PLAN_ORDER = {"Basic": 0, "Silver": 1, "Gold": 2}      # a real order, so ordinal codes are fine
TODAY = date(2026, 4, 1)

counts = {}
for _, city, _, _ in train:
    counts[city] = counts.get(city, 0) + 1
common = {city for city, n in counts.items() if n >= 2}   # learned from TRAIN only
print("common cities:", sorted(common))


def features(plan, city, joined, spent):
    days = (TODAY - date.fromisoformat(joined)).days
    band = "low" if spent < 500 else "mid" if spent < 1500 else "high"
    return [PLAN_ORDER[plan], city if city in common else "other", days, band]


print(["plan_code", "city_group", "days_since_join", "spend_band"])
for row in train[:2]:
    print(features(*row))
print(features("Silver", "Khulna", "2026-03-31", 1500))
```

এখানে নতুন যা আছে:

* plan-এর জন্য **ordinal encoding** সঠিক, কারণ `Basic < Silver < Gold` একটি সত্যিকারের ক্রম।
* **বিরল category** একত্র করা হয়েছে: শুধু `Dhaka` আর `Sylhet` অন্তত দুবার আছে, তাই প্রথম লাইন
  `common cities: ['Dhaka', 'Sylhet']`, আর `Khulna` এর মতো না-দেখা শহর হয়ে যায় `other`।
* টেক্সট হিসেবে **তারিখ** অকেজো, কিন্তু "যোগ দেওয়ার পর কত দিন" একটি সংখ্যা: রো-গুলো প্রিন্ট করে
  `[0, 'Dhaka', 86, 'low']` এবং `[2, 'Dhaka', 12, 'high']`।
* **bin** টাকাকে তিনটি ভাগে ফেলে; `1500` পড়ে `high`-এ, তাই শেষ লাইন `[1, 'other', 1, 'high']`।
* common শহরের লিস্টটি mean-এর মতোই একটি fit করা মান: এটি আসে শুধু training রো থেকে।

## সাধারণ ভুলগুলো

* linear বা দূরত্ব ভিত্তিক মডেলের জন্য **nominal category-তে label encoding** করা।
* split করার আগে **সব ডেটার উপর scaler বা encoder fit করা** - এটি leakage।
* prediction-এর সময়ের **অচেনা category ভুলে যাওয়া**; error তুলবেন নাকি উপেক্ষা করবেন তা ঠিক করে রাখুন।
* feature-এর সাথে **ভুল করে target-ও scale করা**, তারপর ভুল এককে error রিপোর্ট করা।
* **target থেকে feature বানানো** (যেমন price model-এর জন্য প্রতি বর্গফুটের দাম) - এটি ছদ্মবেশী leakage।
* হাজার হাজার মানের **ID কলামে one-hot encoding** - feature সংখ্যা বিস্ফোরিত হয় অথচ সাধারণীকরণযোগ্য কিছুই শেখা হয় না।

## নিজে চেষ্টা করুন

আগে হাতে হিসাব করুন, তারপর পাইথনে মিলিয়ে দেখুন।

1. `[50, 75, 100, 150]`-কে min-max scale করুন। *Expected:* `[0.0, 0.25, 0.5, 1.0]`।
2. ওই মানগুলো থেকে একটি scaler `min=50` ও `max=150` শিখেছে। সেটি দিয়ে নতুন মান `200` scale করুন।
   *Expected:* `1.5`, অর্থাৎ 0..1 এর বাইরের একটি মান।
3. `[2, 4, 4, 4, 5, 5, 7, 9]`-কে population std দিয়ে (`n` দিয়ে ভাগ) standardise করুন। *Expected:* mean `5.0`, std
   `2.0`, ফলাফল `[-1.5, -0.5, -0.5, -0.5, 0.0, 0.0, 1.0, 2.0]`।

প্রতিটি transformation-এর পর জিজ্ঞেস করুন, এটি কোন সংখ্যাগুলো শিখেছে এবং কোন রো থেকে।

## ছোট অ্যাসাইনমেন্ট

`datasets/ml/house_prices.csv` এর জন্য হাতে কোড লিখে feature তৈরি করুন: `city`-কে one-hot করুন, `area_sqft`,
`age_years` ও `distance_km` standardise করুন (প্রথম 180টি রো-তে fit করে শেষ 60টিতে প্রয়োগ করুন), এবং যোগ করুন
`rooms = bedrooms + bathrooms` ও `is_new = age_years < 5`। feature-এর নামগুলো এবং প্রথম তিনটি transform করা test রো
প্রিন্ট করুন। একটি কমেন্টে ব্যাখ্যা করুন, নতুন কোনো listing এলে আপনার কোন feature-গুলো হাতে থাকবে।

## সারসংক্ষেপ

* nominal category one-hot encode করুন; ordinal code ব্যবহার করুন শুধু সত্যিকারের ক্রম থাকলে।
* দূরত্ব ও gradient ভিত্তিক মডেলের জন্য সংখ্যাবাচক feature scale করুন (min-max বা standardisation); tree-র কিছু যায় আসে না।
* derived feature domain knowledge বহন করে - কিন্তু কখনো target থেকে বানাবেন না।
* transformation fit করুন শুধু training data-তে, তারপর অন্য সব জায়গায় অপরিবর্তিতভাবে প্রয়োগ করুন।
