---
title: "Exploratory Data Analysis: ডেটাসেটকে প্রশ্ন করা"
objectives:
  - একটি পুনরাবৃত্তিযোগ্য EDA চেকলিস্ট অনুসরণ করা - shape, টাইপ, missing value, distribution, সম্পর্ক, target।
  - হাতে কোড লিখে প্রতি কলামের সারাংশ টেবিল এবং target এর সাথে correlation বের করা।
  - মডেলিংয়ের আগেই ডেটার সমস্যা ও leakage এর ঝুঁকি ধরা।
  - পর্যবেক্ষণগুলোকে লিখিত ফলাফল ও মডেলিং সিদ্ধান্তে রূপ দেওয়া।
quiz:
  - question: নতুন একটি ডেটাসেট হাতে পেলে সবার আগে কী করা উচিত?
    options:
      - "accuracy দেখার জন্য একটি random forest ট্রেইন করা"
      - "এর shape, কলামের টাইপ, missing value এবং প্রতিটি রো কী বোঝায় তা যাচাই করা"
      - "সব outlier মুছে ফেলা"
      - "সব কলাম scale করা"
    explanation: যে ডেটা আপনি বোঝেন না, তার উপর কোনো মডেলকে বিচার করা যায় না। EDA শুরু হয় গঠন ও মান যাচাই দিয়ে।
  - question: "একটি churn ডেটাসেটে cancellation_date কলামটি শুধু churn করা গ্রাহকদের জন্য পূরণ করা। feature হিসেবে এটি বিপজ্জনক কেন?"
    options:
      - "এটি একটি তারিখ, আর মডেল তারিখ পড়তে পারে না"
      - "এটি উত্তর ফাঁস করে দেয় - target ঘটে গেছে বলেই এই মানটি আছে"
      - "এতে অনেক বেশি unique value আছে"
      - "এটি বিপজ্জনক নয়"
    explanation: যে feature শুধু ফলাফলের পরে জানা যায় সেটি target leakage। টেস্টে মডেলটি নিখুঁত দেখাবে আর production-এ ব্যর্থ হবে।
  - question: এটি কী প্রিন্ট করে?
    explanation: target এর class balance যাচাই করা EDA এর অবশ্যকরণীয় কাজ। 80/20 মানে যে মডেল সবসময় ham বলে সে আগে থেকেই 80% accuracy পায়।
  - question: একটি feature এর মান 99.9% রো-তে একই। EDA কী ইঙ্গিত দেয়?
    options:
      - "এটিই সবচেয়ে গুরুত্বপূর্ণ feature"
      - "এতে প্রায় কোনো তথ্য নেই, তাই এটি বাদ দেওয়ার প্রার্থী"
      - "এটি অবশ্যই scale করতে হবে"
      - "এটিকে target বানানো উচিত"
    explanation: প্রায় ধ্রুবক একটি কলাম রোগুলোকে আলাদা করতে সাহায্য করে না; বেশিরভাগ সময় এটি শুধু noise ও খরচ বাড়ায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: set প্রতিটি আলাদা রো-র একটি করে কপি রাখে। 5টি রো-র মধ্যে আলাদা রো 3টি, তাই 2টি রো অতিরিক্ত duplicate।
  - question: hours এবং score এর correlation প্রায় 0, কিন্তু scatter plot-এ পরিষ্কার U আকৃতি দেখা যাচ্ছে। সঠিক সিদ্ধান্ত কোনটি?
    options:
      - "feature-টি অকেজো, বাদ দেওয়া উচিত"
      - "সম্পর্ক আছে, কিন্তু সেটি সরলরেখা নয়, তাই correlation তা ধরতে পারছে না"
      - "scatter plot-টি নিশ্চয়ই ভুল"
      - "কলাম দুটি duplicate"
    explanation: Pearson correlation শুধু সরলরৈখিক সম্পর্ক মাপে। জোরালো একটি বক্ররেখার জন্যও মান 0 এর কাছাকাছি আসতে পারে, এ কারণেই EDA-তে ডেটা প্লটও করা হয়।
exercise:
  prompt: >
    দুটি কলামের জন্য প্রথম EDA রিপোর্টটি লিখুন। `hours` এবং `score` এর জন্য `name count=N min=A max=B mean=M`
    প্রিন্ট করুন (mean দুই দশমিক ঘরে round করা), তারপর `corr R` - hours ও score এর Pearson correlation তিন দশমিক
    ঘরে round করা, যা **হাতে** হিসাব করতে হবে (`statistics.correlation` ব্যবহার করা যাবে না)। starter কোড শুধু
    সারাংশগুলো প্রিন্ট করে।
  hint: r = sum((x - mx) * (y - my)) / (sqrt(sum((x - mx)**2)) * sqrt(sum((y - my)**2)))।
---

## কেন এটা গুরুত্বপূর্ণ

**Exploratory data analysis** (EDA) হলো ডেটাসেটকে prediction করতে বলার আগে তার সাথে আপনার আলাপচারিতা। এটি কিছু
প্রশ্নের উত্তর দেয়: এর ভেতরে কী আছে, ডেটা কি বিশ্বাসযোগ্য, কোনটির সাথে কোনটির সম্পর্ক, আর কোন জিনিস মডেলিং কঠিন
করে তুলবে? EDA বাদ দিলেই টিমগুলো এমন মডেল ship করে ফেলে যা duplicate রো দিয়ে ট্রেইন করা, কিংবা এমন কলাম দিয়ে যার
ভেতরে গোপনে উত্তরটাই আছে, কিংবা এমন target-এ যেখানে 97% রো একই class এর। ভালো একটি EDA থেকে সেই গল্পটাও বেরিয়ে
আসে যা আপনি stakeholder-দের বলবেন: "টিউটরিংয়ের চেয়ে উপস্থিতি বেশি গুরুত্বপূর্ণ" - এই কথাটি অনেক সময় মডেলের চেয়েও
বেশি মূল্যবান।

## সহজ ব্যাখ্যা

EDA মানে একটি চেকলিস্ট আর সাথে কৌতূহল। একটি ব্যবহারিক ক্রম:

1. **Shape ও অর্থ** - কতটি রো আর কতটি কলাম? একটি রো মানে কী (একজন ছাত্র? একটি দিন?) target কোনটি?
2. **টাইপ** - কোন কলামগুলো সংখ্যা, category, তারিখ, free text বা ID?
3. **মান (Quality)** - প্রতি কলামে missing value, duplicate, অসম্ভব মান, প্রায় ধ্রুবক কলাম।
4. **Univariate** - একবারে একটি কলাম: summary statistics এবং histogram বা bar chart।
5. **Target** - এর distribution। classification হলে class balance। regression হলে skew এবং outlier।
6. **Bivariate** - প্রতিটি feature বনাম target: correlation, scatter plot, প্রতি category-র গড়।
7. **Feature বনাম feature** - জোরালোভাবে correlated জোড়া (একই তথ্য দুবার)।
8. **Leakage যাচাই** - এমন কোনো কলাম আছে কি যা শুধু ফলাফলের *পরে* জানা যায়, অথবা target এরই ছদ্মবেশী কপি?
9. **ফলাফল লিখুন** - ছোট ছোট বাক্য, প্রতিটির পরে একটি সিদ্ধান্ত ("attendance median দিয়ে পূরণ করো",
   "`student_id` বাদ দাও", "accuracy নয়, F1 ব্যবহার করো")।

উদ্দেশ্য সবকিছু হিসাব করা নয় - উদ্দেশ্য হলো সেই জিনিসটি খুঁজে বের করা যা আপনার মডেলিং সিদ্ধান্ত বদলে দেবে।

## বাস্তব জীবনের উপমা

রোগী চেম্বারে ঢোকামাত্রই ডাক্তার ওষুধ লিখে দেন না। তিনি প্রশ্ন করেন, তাপমাত্রা মাপেন, রক্তচাপ দেখেন, আগের ইতিহাস
দেখেন, তারপরই রোগ নির্ণয় করেন। EDA হলো আপনার ডেটার check-up, আর মডেল হলো প্রেসক্রিপশন। check-up ছাড়া
প্রেসক্রিপশন মানে আন্দাজে ঢিল ছোড়া।

## ছবিতে ব্যাখ্যা

```text
  raw CSV
     |
     v
 [1 গঠন]        -> রো, কলাম, টাইপ, একটি রো মানে কী, target কোনটি
     |
 [2 মান]        -> missing / duplicate / অসম্ভব / ধ্রুবক কলাম
     |
 [3 এক কলাম]    -> describe(), histogram, value count, class balance
     |
 [4 সম্পর্ক]     -> feature বনাম target, feature বনাম feature, correlation
     |
 [5 ফলাফল]      -> "পর্যবেক্ষণ -> সিদ্ধান্ত" তালিকা  ==> feature engineering ও মডেলিং
```

## কোড উদাহরণ

ছাত্রদের ডেটার একটি অংশের উপর, সাধারণ পাইথনে ছোট কিন্তু পূর্ণাঙ্গ একটি EDA:

```python
import statistics

rows = [
    {"hours": 4.4, "attendance": 87, "sleep": 6.7, "tutor": 0, "score": 60},
    {"hours": 5.6, "attendance": 78, "sleep": 6.6, "tutor": 1, "score": 68},
    {"hours": 0.8, "attendance": 91, "sleep": 7.5, "tutor": 0, "score": 63},
    {"hours": 7.9, "attendance": None, "sleep": 7.1, "tutor": 0, "score": 81},
    {"hours": 2.1, "attendance": 64, "sleep": 5.2, "tutor": 0, "score": 38},
    {"hours": 6.3, "attendance": 95, "sleep": 7.8, "tutor": 1, "score": 85},
    {"hours": 3.0, "attendance": 70, "sleep": 8.9, "tutor": 0, "score": 49},
    {"hours": 5.0, "attendance": 88, "sleep": 7.0, "tutor": 1, "score": 74},
]

print(f"rows={len(rows)} columns={len(rows[0])}")
print(f"{'column':<11}{'missing':>8}{'min':>7}{'max':>7}{'mean':>8}{'corr_w_score':>14}")
scores = [r["score"] for r in rows]
for col in rows[0]:
    present = [(r[col], r["score"]) for r in rows if r[col] is not None]
    values = [v for v, _ in present]
    corr = statistics.correlation(values, [s for _, s in present]) if col != "score" else 1.0
    print(f"{col:<11}{len(rows) - len(values):>8}{min(values):>7}{max(values):>7}"
          f"{statistics.mean(values):>8.2f}{corr:>14.2f}")

passed = sum(1 for s in scores if s >= 50)
print(f"target balance: passed={passed} failed={len(rows) - passed}")
with_tutor = [r["score"] for r in rows if r["tutor"] == 1]
without = [r["score"] for r in rows if r["tutor"] == 0]
print("mean score with tutor:", round(statistics.mean(with_tutor), 1),
      "without:", round(statistics.mean(without), 1))
```

pandas দিয়ে পুরো ফাইলের উপর (নিজের কম্পিউটারে রান করুন, `pip install "pandas>=2.2" "matplotlib>=3.9"`):

```python norun
import pandas as pd

df = pd.read_csv("datasets/ml/student_performance.csv")
print(df.shape, df.dtypes, df.isna().sum(), df.duplicated().sum(), sep="\n")
print(df.describe().T.round(2))
print(df["passed"].value_counts(normalize=True))           # class balance
print(df.drop(columns="student_id").corr()["final_score"].sort_values())
print(df.groupby("has_tutor")["final_score"].agg(["count", "mean"]))
df.hist(figsize=(10, 8), bins=20)                           # one histogram per numeric column
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম print টি shape জানায় - কোনো statistic বিচার করার আগে সবসময় জেনে নিন আপনার হাতে কত ডেটা আছে।
2. টেবিলটি প্রতিটি কলামের উপর লুপ চালিয়ে missing value, range, গড় এবং target এর সাথে correlation দেখায়।
   missing attendance গণনায় ধরা হয় কিন্তু হিসাব থেকে বাদ দেওয়া হয়, ফলে অঙ্ক ক্র্যাশ করে না।
3. টেবিল পড়লে দেখা যায়: `hours` এবং `attendance` এর সাথে `score` এর ধনাত্মক correlation আছে; `sleep` এরটি দুর্বল।
   correlation শুধু সরলরৈখিক সম্পর্ক মাপে, তাই এরপর scatter plot দেখুন।
4. target balance থেকে জানা যায় কতজন পাস আর কতজন ফেল করেছে - এটিই পরে আপনার metric ঠিক করে দেবে।
5. গ্রুপ (`tutor`) অনুযায়ী গড়ের তুলনা হলো correlation এর categorical সংস্করণ। মাত্র আটটি রো-তে এটি একটি ইঙ্গিত,
   চূড়ান্ত সিদ্ধান্ত নয়: ছোট গ্রুপের গড় খুব noisy হয়।
6. pandas সংস্করণটি পুরো স্কেলে একই কাজ করে: `describe().T` প্রতি রো-তে একটি করে কলাম রাখে, `corr()` প্রতিটি জোড়ার
   মান দেয়, `value_counts(normalize=True)` অনুপাত দেয়।
7. একটি ফলাফল লেখা হয় *পর্যবেক্ষণ -> সিদ্ধান্ত* আকারে, যেমন "2টি রো-তে attendance নেই -> pipeline এর ভেতরে median
   impute", "`passed` এসেছে `final_score` থেকে -> কখনো একটি দিয়ে অন্যটি predict করবে না"।

## আরেকটি উদাহরণ

একটি ডেলিভারি কোম্পানি আগে থেকে জানতে চায় কোন অর্ডারগুলো দেরিতে পৌঁছাবে। প্রথম দেখায় export করা ডেটা পরিষ্কার মনে
হয়, কিন্তু মান ও leakage যাচাই (চেকলিস্টের ধাপ 3 এবং 8) মাত্র ছয়টি রো-তেই চার রকম সমস্যা খুঁজে পায়।

```python
rows = [
    {"id": 1, "items": 2, "km": 3.2, "country": "BD", "refund_taka": 0, "late": 0},
    {"id": 2, "items": 5, "km": 8.5, "country": "BD", "refund_taka": 120, "late": 1},
    {"id": 3, "items": 1, "km": -4.0, "country": "BD", "refund_taka": 0, "late": 0},
    {"id": 4, "items": 3, "km": 9.1, "country": "BD", "refund_taka": 80, "late": 1},
    {"id": 5, "items": 4, "km": 2.0, "country": "BD", "refund_taka": 0, "late": 0},
    {"id": 2, "items": 5, "km": 8.5, "country": "BD", "refund_taka": 120, "late": 1},
]

seen, unique = set(), []
for row in rows:
    key = tuple(row.values())
    if key not in seen:
        seen.add(key)
        unique.append(row)
print("duplicates:", len(rows) - len(unique))
print("impossible km:", [r["id"] for r in unique if r["km"] < 0])

for col in unique[0]:
    if len({r[col] for r in unique}) == 1:
        print("constant column:", col)

for col in ("items", "refund_taka"):
    # does "value > 0" match the target on every single row?
    match = sum((r[col] > 0) == (r["late"] == 1) for r in unique) / len(unique)
    verdict = "LEAK?" if match == 1.0 else "ok"
    print(f"{col}: agrees with late on {match:.0%} -> {verdict}")
```

এখানে নতুন যা আছে:

* একটি রো-কে tuple বানানো হয়েছে, যাতে set দিয়ে **হুবহু duplicate** ধরা যায়; আউটপুট `duplicates: 1`।
* **অসম্ভব মান** ধরা পড়ে domain knowledge থেকে, statistics থেকে নয়: দূরত্ব ঋণাত্মক হতে পারে না, তাই প্রিন্ট হয়
  `impossible km: [3]`।
* যে কলামে একটিমাত্র আলাদা মান, সেটি **ধ্রুবক** - প্রিন্ট হয় `constant column: country`।
* যে কলাম **100%** ক্ষেত্রে target এর সাথে মিলে যায় সেটি সন্দেহজনক: `refund_taka` এর জন্য প্রিন্ট হয় `LEAK?`, কারণ
  refund দেওয়া হয় ডেলিভারি দেরি হওয়ার *পরে*। `items` মেলে মাত্র 40% ক্ষেত্রে, তাই প্রিন্ট হয় `ok`।
* স্ক্রিপ্টটি শুধু প্রশ্ন তোলে। ডেটা কীভাবে সংগ্রহ করা হয়েছে তা জানেন এমন একজন মানুষই leak নিশ্চিত করেন।

## সাধারণ ভুলগুলো

* **test set ঘেঁটে দেখা।** test রো দেখে সিদ্ধান্ত নিলে তথ্য leak হয়। আগে split করুন, তারপর training অংশটি explore
  করুন (অন্তত প্রতিটি সিদ্ধান্ত সেটির উপরই নিন)।
* **ID-কে সংখ্যা ভাবা।** `student_id` এর একটি গড় বের হয়, কিন্তু সেটির কোনো অর্থ নেই।
* **ছোট গ্রুপ থেকে বড় সিদ্ধান্ত**: তিনজন করে ছাত্রের দুটি গ্রুপের মধ্যে 10 পয়েন্টের পার্থক্য আসলে noise।
* **শুধু correlation দেখা।** এতে বক্ররেখা, threshold আর interaction ধরা পড়ে না; ডেটা প্লট করুন।
* **target distribution উপেক্ষা করা**, তারপর 90/10 ডেটাসেটে 90% accuracy দেখে মুগ্ধ হওয়া।
* **কোনো লিখিত সিদ্ধান্ত না রাখা।** findings তালিকা ছাড়া EDA notebook যে কারও (ভবিষ্যতের আপনিসহ) কাজে লাগানো কঠিন।

## নিজে চেষ্টা করুন

এগুলো সাধারণ পাইথনে করুন, তারপর প্রতিটির জন্য একটি করে "পর্যবেক্ষণ -> সিদ্ধান্ত" লাইন লিখুন।

1. `ages = [22, 25, None, 31, None, 40]` এর জন্য কতটি মান missing এবং বাকিগুলোর median প্রিন্ট করুন।
   *Expected:* `2`টি missing, median `28.0`।
2. একটি target লিস্টে 45 বার `"no"` এবং 5 বার `"yes"` আছে। প্রতিটি class এর অংশ প্রিন্ট করুন এবং ঠিক করুন accuracy
   ভালো metric কি না। *Expected:* `0.9` এবং `0.1`; যে মডেল সবসময় `no` বলে সে-ই 90% পায়, তাই accuracy যথেষ্ট নয়।
3. `hours = [1, 2, 3, 4, 5]` এবং `score = [40, 45, 55, 60, 95]` এর জন্য `statistics.correlation` দিয়ে দুবার
   correlation বের করুন: সব রো নিয়ে এবং শেষ রো বাদ দিয়ে। *Expected:* `0.914` এবং `0.99` (3 দশমিক ঘর); একটিমাত্র
   অস্বাভাবিক রো পুরো চিত্র বদলে দেয়।

কোনো সংখ্যাকে বিশ্বাস করার আগে নিজেকে জিজ্ঞেস করুন, একটি রো মানে কী।

## ছোট অ্যাসাইনমেন্ট

নয় ধাপের চেকলিস্ট ধরে `datasets/ml/house_prices.csv` এর পূর্ণ EDA করুন। একটি ছোট Markdown রিপোর্ট জমা দিন যাতে
থাকবে: shape, missing value এর টেবিল, `price_k` এর সাথে সবচেয়ে বেশি correlated তিনটি feature, প্রতি শহরের গড় দাম,
সন্দেহজনক রো (যদি থাকে), এবং অন্তত পাঁচটি "পর্যবেক্ষণ -> সিদ্ধান্ত" লাইন যা আপনি regression লেসনগুলোতে কাজে
লাগাবেন।

## সারসংক্ষেপ

* EDA একটি গোছানো check-up: গঠন, মান, একক কলাম, target, সম্পর্ক, leakage।
* correlation আর গ্রুপের গড় কাজের feature-এর দিকে ইঙ্গিত করে; প্লট তা নিশ্চিত করে।
* সবসময় class balance (classification) বা target এর skew (regression) যাচাই করুন - এটিই আপনার metric ঠিক করে।
* শেষ করুন লিখিত পর্যবেক্ষণ দিয়ে, প্রতিটির সাথে একটি সিদ্ধান্ত যুক্ত করে।
