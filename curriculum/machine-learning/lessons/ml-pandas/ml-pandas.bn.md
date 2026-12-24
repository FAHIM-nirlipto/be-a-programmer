---
title: "Pandas: DataFrame, Selection ও Group-By"
objectives:
  - একটি CSV DataFrame-এ লোড করা এবং head, info ও describe দিয়ে পরখ করা।
  - কলাম বাছাই করা এবং boolean শর্ত, loc ও iloc দিয়ে সারি ছাঁকা।
  - নতুন কলাম তৈরি করা এবং হারানো মান সামলানো।
  - groupby ও aggregation দিয়ে ডেটার সারাংশ বের করা - এবং ভেতরে কী ঘটে তা জানা।
quiz:
  - question: "df[df[\"price_k\"] > 5000] কী ফেরত দেয়?"
    options:
      - "একটি boolean Series"
      - "একটি DataFrame, যাতে কেবল সেই সারিগুলো আছে যাদের price_k 5000-এর বেশি"
      - "price_k কলাম, যাতে 5000-এর বেশি মানগুলো True করা"
      - "একটি error - আপনাকে লুপ চালাতেই হবে"
    explanation: ভেতরের এক্সপ্রেশনটি একটি boolean mask বানায়; সেটি দিয়ে DataFrame index করলে মিলে যাওয়া সারি ও সব কলাম থাকে।
  - question: df.loc ও df.iloc-এর পার্থক্য কী?
    options:
      - "loc বাছে label দিয়ে (index label, কলামের নাম); iloc বাছে পূর্ণসংখ্যার অবস্থান দিয়ে"
      - "loc সারির জন্য, iloc কলামের জন্য"
      - "iloc দ্রুততর, বাকি সব একই"
      - "কোনো পার্থক্য নেই"
    explanation: "loc label ব্যবহার করে, যেমন df.loc[5, \"city\"]; iloc অবস্থান ব্যবহার করে, যেমন df.iloc[0, 2]। loc-এর label slice-এ শেষ প্রান্তটিও থাকে।"
  - question: এই সাধারণ পাইথন কোডটি df.groupby("city")["price"].mean() যা করে তা-ই করে। এটি কী প্রিন্ট করে?
    explanation: key অনুযায়ী সারিগুলো গ্রুপে ভাগ করুন, প্রতি গ্রুপে mean প্রয়োগ করুন, সব মিলিয়ে একটি ফলাফল বানান - split-apply-combine।
  - question: কিছু NaN মানযুক্ত একটি কলামে df["age"].mean() চালালেন। ডিফল্টে কী ঘটে?
    options:
      - "error তোলে"
      - "NaN ফেরত দেয়"
      - "NaN মানগুলো বাদ দিয়ে বাকিগুলোর গড় করে"
      - "NaN-কে 0 ধরে"
    explanation: pandas-এর aggregation ডিফল্টে skipna=True ব্যবহার করে। কতটি মান বাদ পড়ল জানতে df["age"].isna().sum() দেখুন।
  - question: এই সাধারণ পাইথন কোডটি অর্ডারের সাথে কাস্টমার টেবিলের একটি left merge অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: left merge বাঁ টেবিলের প্রতিটি সারি রাখে। কাস্টমার 3 lookup-এ নেই, তাই তার city হারানো (pandas-এ NaN, এখানে None)।
  - question: spent 1000-এর বেশি এমন সারিতে "vip" কলাম নিরাপদে True করে কোন লাইনটি?
    options:
      - 'df[df["spent"] > 1000]["vip"] = True'
      - 'df.loc[df["spent"] > 1000, "vip"] = True'
      - 'df.iloc["spent" > 1000, "vip"] = True'
      - 'df["spent" > 1000].vip = True'
    explanation: একটি loc কলেই সারি ও কলাম একসাথে বাছা হয়, তাই পরিবর্তনটি মূল টেবিলে হয়। প্রথম অপশনটি একটি অস্থায়ী কপিতে লেখে।
exercise:
  prompt: >
    সাধারণ পাইথন দিয়ে `df.groupby("region")["amount"].agg(["count", "mean"]).sort_values("mean", ascending=False)` আবার
    তৈরি করুন। প্রতি region-এ একটি লাইন প্রিন্ট করুন: `region count mean`, mean অনুযায়ী বড় থেকে ছোট সাজিয়ে। starter কোডটি region-এর
    নাম অনুযায়ী সাজানো মোট প্রিন্ট করে।
  hint: "প্রতি region-এর amount গুলো একটি লিস্টে জমান, তারপর (region, count, mean) tuple বানিয়ে key=lambda t: t[2], reverse=True দিয়ে সাজান।"
---

## কেন এটা গুরুত্বপূর্ণ

pandas হলো পাইথন প্রোগ্রামারদের স্প্রেডশিট। এটি CSV, Excel, JSON ও SQL-এর ফলাফল পড়ে একটি **DataFrame**-এ - নামযুক্ত কলামের
একটি টেবিল - এবং তা পরিষ্কার, ছাঁকা, জোড়া ও সারাংশ করার শত শত পরীক্ষিত অপারেশন দেয়। প্রায় প্রতিটি ML প্রজেক্ট শুরু হয়
`pd.read_csv(...)` দিয়ে এবং ফলাফল ঘেঁটে দেখার এক ঘণ্টা দিয়ে। scikit-learn সরাসরি DataFrame নেয়, তাই যে টেবিলটি আপনি পরখ করেন
সেটি দিয়েই ট্রেনিং করেন।

নিজের কম্পিউটারে ইনস্টল করুন (নিচের pandas কোডে "run locally" চিহ্ন আছে; রানযোগ্য উদাহরণগুলো একই লজিক সাধারণ পাইথনে দেখায়):

```bash
pip install "pandas>=2.2" "numpy>=2.0,<3"
```

সংস্করণ নোট: অনেক প্রজেক্ট এখনও pandas 2.x চালায়, আর pandas 3.0 (2026 সালে রিলিজ হয়েছে)-এ Copy-on-Write সবসময় চালু এবং আলাদা
একটি string dtype আছে। এই লেসনের কোড দুটিতেই একইভাবে কাজ করে।

## সহজ ব্যাখ্যা

* **Series** হলো একটি নামযুক্ত কলাম: মান আর একটি **index** (সারির label)।
* **DataFrame** হলো একই index ভাগ করা অনেকগুলো Series - একটি টেবিল।
* **পরখ করা:** `df.head()`, `df.shape`, `df.info()` (টাইপ, non-null সংখ্যা), `df.describe()` (প্রতিটি সংখ্যার কলামের count,
  mean, std, min, quartile, max)।
* **কলাম বাছাই:** `df["price_k"]` (একটি Series), `df[["area_sqft", "price_k"]]` (একটি DataFrame)।
* **সারি ছাঁকা:** `df[df["city"] == "Dhaka"]`; `&`, `|` ও বন্ধনী দিয়ে শর্ত জোড়া।
* **loc / iloc:** label দিয়ে `df.loc[row_labels, column_names]`, অবস্থান দিয়ে `df.iloc[row_positions, column_positions]`।
* **নতুন কলাম:** `df["price_per_sqft"] = df["price_k"] * 1000 / df["area_sqft"]` - vectorised, কোনো লুপ নেই।
* **হারানো মান:** `df.isna().sum()`, `df.dropna()`, `df["col"].fillna(value)`।
* **Group-by** চলে **split - apply - combine** ধাপে: key অনুযায়ী সারিগুলো গ্রুপে ভাগ, প্রতি গ্রুপে একটি aggregation
  (`mean`, `count`, `sum`...) প্রয়োগ, তারপর ফলাফলগুলো নতুন টেবিলে জোড়া।

## বাস্তব জীবনের উপমা

একজন শিক্ষকের হাতে পরীক্ষার খাতার একটি গাদা। প্রতি ক্লাসের গড় বের করতে তিনি গাদাটি ক্লাস অনুযায়ী ভাগে ভাগ করেন (**split**),
প্রতিটি ভাগে "যোগ করে ভাগ দাও" চালান (**apply**), এবং উত্তরগুলো ছোট একটি সারাংশ পাতায় জোড়েন (**combine**)। `groupby` সেই
শিক্ষক, যিনি দশ লাখ খাতার গাদা এক সেকেন্ডে সামলান।

## ছবিতে ব্যাখ্যা

```text
  split                       apply (mean)        combine
 +--------+--------+
 | North  | 120    |--+
 | North  | 200    |--+-> North: [120, 200, 160] -> 160.0    +--------+-------+
 | North  | 160    |--+                                     | region | mean  |
 | South  |  80    |--+-> South: [80, 100]       ->  90.0    +--------+-------+
 | South  | 100    |--+                                     | North  | 160.0 |
 | East   |  50    |----> East:  [50]            ->  50.0    | South  |  90.0 |
 +--------+--------+                                        | East   |  50.0 |
                                                            +--------+-------+
```

## কোড উদাহরণ

pandas দিয়ে house price ডেটাসেট পরখ করা (repository-র root থেকে নিজের মেশিনে চালান):

```python norun
import pandas as pd

df = pd.read_csv("datasets/ml/house_prices.csv")
print(df.shape)                    # (240, 8)
print(df.head())
df.info()                          # dtypes and non-null counts: age_years has 237 non-null
print(df.describe().round(1))

dhaka_big = df[(df["city"] == "Dhaka") & (df["bedrooms"] >= 3)]
print(len(dhaka_big), dhaka_big["price_k"].median())

df["price_per_sqft"] = (df["price_k"] * 1000 / df["area_sqft"]).round(0)
df["age_years"] = df["age_years"].fillna(df["age_years"].median())

summary = (df.groupby("city")["price_k"]
             .agg(["count", "mean", "median"])
             .sort_values("mean", ascending=False)
             .round(0))
print(summary)
print(df.loc[df["price_k"].idxmax(), ["id", "city", "area_sqft", "price_k"]])
```

কয়েকটি সারির উপর সাধারণ পাইথনে একই split-apply-combine, যাতে এখানেই চালাতে পারেন:

```python
rows = [
    {"city": "Dhaka", "beds": 3, "price_k": 6100},
    {"city": "Sylhet", "beds": 2, "price_k": 2400},
    {"city": "Dhaka", "beds": 2, "price_k": 4300},
    {"city": "Khulna", "beds": 3, "price_k": 2500},
    {"city": "Sylhet", "beds": 3, "price_k": 3100},
]
# df[(df.city == "Dhaka") | (df.beds >= 3)]
print([r["price_k"] for r in rows if r["city"] == "Dhaka" or r["beds"] >= 3])

# df.groupby("city")["price_k"].agg(["count", "mean"])
groups = {}
for r in rows:
    groups.setdefault(r["city"], []).append(r["price_k"])
for city in sorted(groups):
    vals = groups[city]
    print(f"{city:<7} count={len(vals)} mean={sum(vals) / len(vals):.1f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `read_csv` কলামের টাইপ অনুমান করে: সংখ্যা হয় `int64`/`float64`, টেক্সট হয় `object` (বা pandas 3-তে `str`)। খালি ঘর হয়
   `NaN`, যে কারণে `age_years` বাধ্য হয়ে `float64` হয়।
2. `info()` হারানো মানের কথা আপনাকে চমকে দেওয়ার আগেই জানায়; `describe()` আগের লেসনগুলোর statistics প্রতিটি সংখ্যার কলামের
   জন্য একবারেই দেয়।
3. filter-টি দুটি mask `&` দিয়ে জোড়ে। প্রতিটি শর্তে নিজের বন্ধনী লাগে, কারণ `&`, `==`-এর চেয়ে শক্ত করে বাঁধে।
4. নতুন কলামটি 240টি সারির জন্য একটি vectorised এক্সপ্রেশনেই হিসাব হয়।
5. `fillna(df["age_years"].median())` impute করে - modelling প্রজেক্টে ওই median কেবল training split থেকে হিসাব করতেন।
6. `groupby("city")["price_k"].agg([...])` হলো split-apply-combine; `sort_values` সারাংশটি সাজায়; `round(0)` শুধু দেখানোর জন্য।
7. `idxmax()` সবচেয়ে দামি বাড়ির index label দেয়, আর `loc` ওই সারির বাছাই করা কলামগুলো আনে।

## আরেকটি উদাহরণ

ডেটা প্রায়ই **দুটি টেবিলে** থাকে: এক ফাইলে অর্ডার, অন্যটিতে কাস্টমার। pandas এগুলো জোড়ে
`orders.merge(customers, on="customer_id", how="left")` দিয়ে। এখানে সেই একই left join আর তারপর group-by সাধারণ পাইথনে লেখা, যাতে
হারানো মান কোথা থেকে আসে তা দেখতে পান।

```python
customers = [
    {"customer_id": 1, "city": "Dhaka"},
    {"customer_id": 2, "city": "Sylhet"},
    {"customer_id": 3, "city": "Dhaka"},
]
orders = [(101, 1, 500), (102, 2, 1200), (103, 1, 700), (104, 9, 300), (105, 3, 900)]

# 1) left merge: keep every order, look up its city
city_of = {c["customer_id"]: c["city"] for c in customers}
merged = [{"order": o, "city": city_of.get(cid), "amount": amt} for o, cid, amt in orders]
unmatched = [m["order"] for m in merged if m["city"] is None]
print("orders without a customer:", unmatched)

# 2) groupby("city", dropna=False)["amount"].agg(["count", "sum"])
summary = {}
for m in merged:
    key = m["city"] or "(missing)"
    count, total = summary.get(key, (0, 0))
    summary[key] = (count + 1, total + m["amount"])

grand = sum(m["amount"] for m in merged)
for city, (count, total) in sorted(summary.items(), key=lambda kv: kv[1][1], reverse=True):
    print(f"{city:<9} orders={count} total={total} share={total / grand:.1%}")
```

এখানে নতুন যা আছে:

* **left join** মিল না পেলেও বাঁ টেবিলের সব সারি রাখে। অর্ডার 104 অজানা কাস্টমার 9-এর, তাই প্রোগ্রাম প্রিন্ট করে
  `orders without a customer: [104]`।
* হারানো city নিজস্ব একটি গ্রুপ পায়, `dropna=False` যেমন করত। pandas-এর ডিফল্টে ওই অর্ডারটি সারাংশ থেকে নীরবে উধাও হয়ে যেত।
* ফলাফল মোট অঙ্ক অনুযায়ী সাজানো: Dhaka-র 3টি অর্ডার, মোট 2100 (`58.3%`), Sylhet-এর 1টি, 1200 (`33.3%`) এবং `(missing)`-এর
  1টি, 300 (`8.3%`)।
* merge-এর পর সারির সংখ্যা প্রত্যাশামতো কি না সবসময় দেখুন। ডান টেবিলে কোনো customer id দুবার থাকলে অর্ডারও দ্বিগুণ হয়ে যাবে।

## সাধারণ ভুলগুলো

* filter-এ **`&` / `|`-এর বদলে `and` / `or`** - ওঠে "The truth value of a Series is ambiguous"।
* **বন্ধনী ভুলে যাওয়া:** `df["a"] > 1 & df["b"] < 5` ভুলভাবে parse হয়। লিখুন `(df["a"] > 1) & (df["b"] < 5)`।
* `df[df.x > 0]["y"] = 1`-এর মতো **chained assignment** একটি অস্থায়ী কপি বদলাতে পারে। ব্যবহার করুন `df.loc[df.x > 0, "y"] = 1`।
* গাণিতিক কাজে **`iterrows()` দিয়ে লুপ।** এটি ধীর; vectorised কলাম অপারেশন ব্যবহার করুন।
* **`groupby` যে ডিফল্টে NaN key বাদ দেয় তা ভুলে যাওয়া** - `dropna=False` না দিলে city হারানো সারিগুলো সারাংশ থেকে গায়েব হয়।
* **`.std()` NumPy-র সাথে মিলবে ধরে নেওয়া** - pandas `n - 1` দিয়ে ভাগ করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি সাধারণ পাইথনে Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Filter।** `[("Dhaka", 3), ("Sylhet", 1), ("Dhaka", 1)]` (city, bedrooms) থেকে অন্তত 2 বেডরুমের Dhaka সারিগুলো গুনুন।
   *প্রত্যাশিত:* `1`।
2. **নতুন কলাম।** area `[500, 1000]` এবং হাজারে দাম `[2500, 6000]`-এর জন্য প্রতি বর্গফুটের দাম টাকায় প্রিন্ট করুন।
   *প্রত্যাশিত:* `[5000.0, 6000.0]`।
3. **Group ও sum।** `[("a", 5), ("b", 7), ("a", 9)]`-এর প্রতি key-র যোগফল ডিকশনারি হিসেবে প্রিন্ট করুন।
   *প্রত্যাশিত:* `{'a': 14, 'b': 7}`।

pandas ইনস্টল থাকলে অনুশীলনগুলো DataFrame দিয়ে আবার করুন এবং দুই পদ্ধতি মেলে কি না দেখুন।

## ছোট অ্যাসাইনমেন্ট

pandas ইনস্টল করে `datasets/ml/student_performance.csv` লোড করুন। shape ও হারানো মানের সংখ্যা প্রিন্ট করুন, হারানো সংখ্যার মান
প্রতিটি কলামের median দিয়ে পূরণ করুন, তারপর `has_tutor` অনুযায়ী গ্রুপ করে গড় `final_score` ও পাসের হারের একটি টেবিল বানান। একটি
`study_band` কলাম যোগ করুন (`low` < 3 h, `mid` 3-6 h, `high` > 6 h, `pd.cut` দিয়ে) এবং সেটি দিয়েও গ্রুপ করুন। যা দেখলেন তা দুই
বাক্যে লিখুন।

## সারসংক্ষেপ

* DataFrame হলো একই index ভাগ করা নামযুক্ত কলামের (Series) টেবিল।
* `head`, `info`, `describe` দিয়ে পরখ করুন; `[]`, `loc`, `iloc` দিয়ে বাছুন; boolean mask দিয়ে ছাঁকুন।
* নতুন কলাম হলো vectorised এক্সপ্রেশন; `isna`, `dropna`, `fillna` দিয়ে ভেবেচিন্তে `NaN` সামলান।
* `groupby` হলো split-apply-combine - সেই একই লিস্টের ডিকশনারির ধারণা, যা হাতেও লিখতে পারেন।
