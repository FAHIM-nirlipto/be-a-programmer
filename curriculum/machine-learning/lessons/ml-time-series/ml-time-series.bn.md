---
title: "Time Series Forecasting: Baseline, Season আর সৎ Backtest"
objectives:
  - একটি time series-কে trend, seasonality ও noise হিসেবে বর্ণনা করা এবং row-এর ক্রম কেন গুরুত্বপূর্ণ তা ব্যাখ্যা করা।
  - Naive ও seasonal naive baseline বানানো এবং growth ধরে নেওয়া সহজ একটি forecast দিয়ে সেগুলোকে হারানো।
  - ভবিষ্যৎ কখনো দেখে না এমন rolling-origin backtest দিয়ে forecast মাপা।
  - আগামীকালের তথ্য আজকের মধ্যে না ঢুকিয়ে একটি series-কে সাধারণ regression মডেলের জন্য lag feature-এ বদলানো।
quiz:
  - question: Forecasting সমস্যায় random train/test split ভুল কেন?
    options:
      - "Random split ধীর"
      - "Random split seasonality মুছে দেয়"
      - "Time series-এ ভাগ করার মতো যথেষ্ট row থাকে না"
      - "মডেল এমন দিন থেকে শিখে ফেলতে পারে যা test-এর দিনগুলোর পরে আসে, বাস্তব ব্যবহারে যা কখনোই সম্ভব নয়"
    explanation: যেদিন forecast করবেন, সেদিন ভবিষ্যতের কোনো অস্তিত্বই নেই। যে test মডেলকে পরের দিন থেকে শিখতে দেয়, সেটি এমন কিছু মাপে যা বাস্তবে আর পাওয়া যাবে না।
  - question: পরের মানটির জন্য একটি seasonal naive forecast। এটি কী প্রিন্ট করে?
    explanation: পরের অবস্থানে এক season আগের মানটিই আবার বসে, আর সেটি হলো শেষ থেকে তৃতীয় মান।
  - question: মাসিক অর্ডারে একটি নতুন মডেলের MAE 40। Seasonal naive forecast-এর MAE 31। কী সিদ্ধান্তে আসা উচিত?
    options:
      - "মডেলটি গত বছরের মান আবার বলে দেওয়ার চেয়েও খারাপ, তাই এখনই deploy করার যোগ্য নয়"
      - "মডেলটি ভালো, কারণ 40 ছোট সংখ্যা"
      - "মডেলের মধ্যে MAE তুলনা করা যায় না"
      - "Seasonal naive forecast নিশ্চয়ই overfit করছে"
    explanation: Baseline-এর পাশে না রাখলে error-এর কোনো অর্থ নেই। যে মডেল এক লাইন কোডের কাছে হারে, সে খরচ বাড়ায়, মূল্য নয়।
  - question: প্রতিটি দিনের আগের দুটি মানের moving average। এটি কী প্রিন্ট করে?
    explanation: Slice s[t - 2:t] t-এর আগেই থামে, তাই দিন 2 ব্যবহার করে 10 ও 20, আর দিন 3 ব্যবহার করে 20 ও 30। চলতি দিনটি কখনো ঢোকে না।
  - question: আজ সন্ধ্যায় বসে আগামীকালের রোগীর সংখ্যা forecast করছেন। কোন feature-টি নিরাপদ?
    options:
      - "আগামীকালের গড় অপেক্ষার সময়"
      - "গতকাল, আজ ও আগামীকালের গড়"
      - "গত সপ্তাহের একই বারে রোগীর সংখ্যা"
      - "পুরো মাসের মোট, যেসব দিন এখনও আসেনি সেগুলোসহ"
    explanation: প্রতিটি feature নিয়ে জিজ্ঞেস করুন, forecast করার মুহূর্তে এর মান জানা আছে কি না। শুধু গত সপ্তাহের সংখ্যাটিই জানা।
  - question: প্রতি বছর ঈদের আগে একটি দোকানের বিক্রি লাফিয়ে বাড়ে, কিন্তু 12 মাসের season ধরা মডেলটি সেই লাফ ধরতে পারে না। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "Season হিসেবে বারো মাস খুব ছোট"
      - "ঈদ চান্দ্র ক্যালেন্ডার মেনে চলে এবং প্রতি বছর প্রায় 11 দিন এগিয়ে আসে, তাই একই মাসে থাকে না"
      - "ছুটির দিন forecast করা যায় না"
      - "দোকানটির ডেটা অতিরিক্ত বেশি"
    explanation: নির্দিষ্ট season ক্যালেন্ডারের একই অবস্থান বারবার ফিরিয়ে আনে। সরে যাওয়া উৎসবের জন্য আলাদা feature লাগে, যেমন "ঈদের কত দিন বাকি"।
  - question: আপনার backtest 1 দিন সামনের forecast যাচাই করে, কিন্তু ক্রেতা বিভাগকে মাল অর্ডার করতে হয় 14 দিন আগে। সমস্যাটা কোথায়?
    options:
      - "কোথাও না, সব horizon-এ error একই"
      - "Backtest-এ random split ব্যবহার করা উচিত ছিল"
      - "14 দিন সামনের forecast সাধারণত কম নির্ভুল, তাই backtest যা প্রতিশ্রুতি দিচ্ছে ক্রেতা বিভাগ তা পাবে না"
      - "চৌদ্দ দিন এক season-এর চেয়ে লম্বা, তাই কোনো forecast সম্ভব নয়"
    explanation: Horizon বাড়লে সাধারণত error-ও বাড়ে। সিদ্ধান্তের জন্য যত দূর তাকাতে হয়, backtest-ও ঠিক তত দূরেরই করুন।
exercise:
  prompt: >
    এই backtest জানাচ্ছে MAE একদম 0.0, যা একটি naive forecast-এর পক্ষে অসম্ভব। Forecast-কে যে ইতিহাস দেওয়া হচ্ছে, তাতে যে দিনটি
    predict করার কথা সেটিও আছে। Slice-টি এমনভাবে ঠিক করুন যাতে শুধু অতীত দেখা যায়। সৎ ফলাফল হলো `MAE 11.4`।
  hint: Slice তার দ্বিতীয় সংখ্যার আগেই থামে। কোন slice ঠিক অবস্থান t-এর আগে শেষ হয়?
---

## কেন এটা গুরুত্বপূর্ণ

আগামী সপ্তাহের জন্য দোকানে কত চাল আনতে হবে? শনিবারে কতজন নার্স লাগবে? সন্ধ্যা আটটায় শহরে কত বিদ্যুৎ খরচ হবে? প্রশ্নগুলো এমন
**একটি সংখ্যার ভবিষ্যৎ নিয়ে, যার একটি ইতিহাস আছে**। এমন ইতিহাসকে বলে **time series**। আপনার চেনা tool-গুলো এখানেও কাজ করে, শুধু
একটি জিনিস বদলায়: row-গুলোর একটি ক্রম আছে, আর shuffle করলে সমস্যাটাই নষ্ট হয়ে যায়। Forecasting-এর বেশিরভাগ বিপর্যয় দুর্বল মডেলের
কারণে ঘটে না। ঘটে এমন একটি test-এর কারণে, যেটি ভবিষ্যতে উঁকি দিয়ে এমন নির্ভুলতার প্রতিশ্রুতি দিয়েছিল যা পরে আর কেউ কখনো দেখেনি।

## সহজ ব্যাখ্যা

একটি series-এর দিকে তাকালে সাধারণত তিনটি অংশ চেনা যায়:

* **Trend** - মাস বা বছর ধরে ধীরে ধীরে উপরে বা নিচে যাওয়া।
* **Seasonality** - এমন pattern যা নির্দিষ্ট সংখ্যক ধাপ পরপর ফিরে আসে, যেমন 7 দিন বা 12 মাস।
* **Noise** - যা বাকি থাকে এবং আগে থেকে বলা যায় না।

সবসময় শুরু করুন **baseline** দিয়ে, অর্থাৎ এত সহজ forecast যার জন্য কোনো training-ই লাগে না:

| Baseline | Forecast | কখন ভালো |
|---|---|---|
| Naive | শেষ মানটি | series যখন কোনো pattern ছাড়াই এদিক-ওদিক যায় |
| Seasonal naive | এক season আগের মান | স্পষ্ট সাপ্তাহিক বা বার্ষিক pattern থাকলে |
| Moving average | শেষ কয়েকটি মানের গড় | noise বেশি, season নেই |

আপনার মডেলকে সেরা baseline-টিকে হারাতে হবে, নইলে মডেলটির দরকারই নেই।

তুলনা করতে ব্যবহার করুন **rolling-origin backtest**। অতীতের কোনো একটি দিনে দাঁড়ান, তার পরের সবকিছু ঢেকে দিন, forecast করুন, error
লিখে রাখুন, এক ধাপ এগোন, আবার করুন। Absolute error-গুলোর গড় হলো আপনার চেনা **MAE**, series-এর নিজের এককে। কত ধাপ সামনে
তাকাচ্ছেন, তার নাম **horizon**।

সাধারণ regression মডেল ব্যবহার করতে চাইলে series-টিকে টেবিলে বদলান। প্রতিটি row একটি মুহূর্ত, `y` হলো তার মান, আর feature হলো
**lag** (1 ধাপ আগের মান, 12 ধাপ আগের মান) এবং অতীতের গড়। একটি নিয়ম কখনো ভাঙা যাবে না: forecast করার সময় প্রতিটি feature আগে
থেকেই জানা থাকতে হবে।

## বাস্তব জীবনের উপমা

একজন চা-দোকানি প্রতি সন্ধ্যায় ঠিক করেন, আগামীকালের জন্য কত দুধ কিনবেন। প্রথম দিন তিনি আজকের সমান কেনেন: naive। কিছুদিনেই বুঝে যান
শুক্রবার ভিড় কম, তাই শুক্রবারের জন্য গত শুক্রবারের দিকে তাকান: seasonal naive। পাশে নতুন একটি অফিস চালু হলে গত শুক্রবারের হিসাবের
সাথে একটু বাড়িয়ে ধরেন: season আর trend একসাথে। আর নিজেকে ন্যায্যভাবে বিচার করতে পারবেন শুধু তখনই, যদি সংখ্যাটা **আগের সন্ধ্যায়**
লিখে রাখেন। দোকান বন্ধের পর খাতা ভরলে তাঁকে সবসময় জিনিয়াসই মনে হবে।

## ছবিতে ব্যাখ্যা

```text
 rolling-origin backtest (প্রতিটি লাইন একটি test)

 সময় ------------------------------------------------------>
 [ মডেল যে ইতিহাস দেখতে পারে          ] [t]  .   .   .      error 1
 [ মডেল যে ইতিহাস দেখতে পারে              ] [t]  .   .      error 2
 [ মডেল যে ইতিহাস দেখতে পারে                  ] [t]  .      error 3
                                             ^
                                             forecast লেখা না হওয়া পর্যন্ত ঢাকা

 random split (ভুল)
 train  test  train  train  test  train  train      <- test-এর পরের দিন থেকেও শিখছে
```

## কোড উদাহরণ

ছোট একটি অনলাইন দোকানের জন্য তিনটি forecast, 2024 সালের 12 মাসের উপর তুলনা করা। সংখ্যাগুলো বানানো।

```python
# monthly orders of a small online shop, January 2022 - December 2024
orders = [200, 188, 236, 255, 247, 204, 226, 211, 243, 262, 318, 384,
          231, 226, 262, 309, 279, 252, 254, 257, 273, 331, 352, 446,
          281, 251, 322, 341, 334, 278, 311, 283, 338, 356, 431, 508]
SEASON = 12

def naive(history):
    return history[-1]                                     # same as last month

def seasonal_naive(history):
    return history[-SEASON]                                # same month last year

def seasonal_growth(history):
    this_year = sum(history[-SEASON:])                     # last 12 months
    year_before = sum(history[-2 * SEASON:-SEASON])        # the 12 before them
    return history[-SEASON] * this_year / year_before      # last year's month x yearly growth

def backtest(series, model, start):
    errors = []
    for t in range(start, len(series)):
        forecast = model(series[:t])                       # only the past is visible
        errors.append(abs(series[t] - forecast))
    return sum(errors) / len(errors)

for model in (naive, seasonal_naive, seasonal_growth):
    print(f"{model.__name__:<16} MAE {backtest(orders, model, start=24):6.1f}")

print("January 2025 forecast:", round(seasonal_growth(orders)))
```

একই ধারণা, এবার lag feature আর scikit-learn দিয়ে (নিজের কম্পিউটারে চালান, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import TimeSeriesSplit

orders = [200, 188, 236, 255, 247, 204, 226, 211, 243, 262, 318, 384,
          231, 226, 262, 309, 279, 252, 254, 257, 273, 331, 352, 446,
          281, 251, 322, 341, 334, 278, 311, 283, 338, 356, 431, 508]
s = pd.Series(orders, index=pd.date_range("2022-01-01", periods=36, freq="MS"), name="orders")

df = pd.DataFrame({
    "orders": s,
    "lag_1": s.shift(1),                         # last month
    "lag_12": s.shift(12),                       # same month last year
    "mean_3": s.shift(1).rolling(3).mean(),      # shift FIRST, then average the past
}).dropna()
X, y = df[["lag_1", "lag_12", "mean_3"]], df["orders"]

for train, test in TimeSeriesSplit(n_splits=4, test_size=3).split(X):
    model = LinearRegression().fit(X.iloc[train], y.iloc[train])
    mae = mean_absolute_error(y.iloc[test], model.predict(X.iloc[test]))
    print(f"train {len(train):2} months, test {X.index[test[0]]:%b %Y} - {X.index[test[-1]]:%b %Y}: MAE {mae:.1f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. লিস্টটি জানুয়ারি 2022 থেকে ডিসেম্বর 2024 পর্যন্ত। দুটি pattern চোখে পড়ে: প্রতি ডিসেম্বর উঁচু, আর প্রতি বছর আগের বছরের চেয়ে উঁচু।
2. `naive` প্রিন্ট করে MAE `52.8`। এটি সবসময় এক মাস দেরিতে পৌঁছায়: জানুয়ারিতে এসে ডিসেম্বরের ভিড় আশা করে।
3. `seasonal_naive` প্রিন্ট করে `46.8`। এটি ডিসেম্বরের কথা জানে, কিন্তু growth-এর কথা জানে না, তাই প্রতি মাসেই কম বলে।
4. `seasonal_growth` শেষ 12 মাসকে তার আগের 12 মাসের সাথে তুলনা করে সেই অনুপাতে গুণ করে। এর MAE `17.7`, দুটি baseline-এর চেয়েই
   অনেক কম। কোনো machine learning লাগেনি।
5. `series[:t]` এই লেসনের সবচেয়ে গুরুত্বপূর্ণ কোড। Slice-টি `t`-এর **আগেই** থামে, তাই যে মানটি জানতে চাওয়া হচ্ছে মডেল সেটি দেখতে
   পায় না।
6. `start=24` হাতে পুরো দুই বছরের ইতিহাস রাখে, কারণ `seasonal_growth`-এর 24টি মান লাগে।
7. জানুয়ারি 2025-এর forecast `326`: গত জানুয়ারির 281টি অর্ডার গুণ প্রায় 1.16 বার্ষিক growth।
8. Pandas সংস্করণে `shift(1)` মানগুলোকে এক row নিচে নামায়, ফলে প্রতিটি মাস শুধু আগের মাসগুলোই দেখে। প্রথম বছরের কোনো `lag_12` নেই,
   তাই `dropna` সেটি বাদ দেয়।
9. `TimeSeriesSplit` সবসময় training-এর মাসগুলোর পরের মাসে যাচাই করে। আমরা চালিয়ে চারটি MAE পেয়েছি 14.4 থেকে 17.9-এর মধ্যে: আমাদের এক
   লাইনের সূত্রের প্রায় সমান, তার চেয়ে ভালো নয়। এটিও কিন্তু কাজের তথ্য।

## আরেকটি উদাহরণ

ভবিষ্যতে উঁকি দিলে কতটা সুবিধা হয়, আর সৎ forecast কত দ্রুত খারাপ হতে থাকে? এই উদাহরণ পেঁয়াজের দৈনিক দামের উপর দুটোই মাপে।

```python
# onion price in taka per kg, one value per day
prices = [62, 63, 65, 64, 66, 69, 71, 70, 72, 75, 78, 77, 79, 82, 81,
          84, 88, 90, 89, 87, 85, 86, 83, 80, 81, 78, 76, 74, 75, 72]

def mae(pairs):
    return sum(abs(actual - forecast) for actual, forecast in pairs) / len(pairs)

test_days = range(15, 29)

# a "model" that peeks: the average of yesterday and TOMORROW
peeking = [(prices[t], (prices[t - 1] + prices[t + 1]) / 2) for t in test_days]
print(f"peeking at tomorrow  MAE {mae(peeking):.2f}")

# the honest baseline, asked to look 1, 3 and 7 days ahead
for horizon in (1, 3, 7):
    honest = [(prices[t], prices[t - horizon]) for t in test_days]
    print(f"honest, {horizon} day(s) ahead  MAE {mae(honest):.2f}")
```

এখানে নতুন যা আছে:

* উঁকি দেওয়া সংস্করণটির MAE `1.07`, সৎ `2.14`-এর অর্ধেক। দেখতে দারুণ মডেল, কিন্তু আগামীকালের দাম আজ কারও কাছেই নেই। Random split একটি
  আসল মডেলকে চুপচাপ ঠিক এই সুযোগটাই করে দেয়।
* সৎ error **horizon**-এর সাথে বাড়ে: এক দিনে `2.14`, তিন দিনে `4.79`, সাত দিনে `9.07`। যে রিপোর্টে শুধু "MAE 2.14" লেখা, সেটি এক
  সপ্তাহ আগে মাল কেনা ব্যবসায়ীকে ভুল ধারণা দেয়।
* সব সংস্করণ একই 14 দিনে যাচাই করা হয়েছে। আলাদা আলাদা দিনে মডেল তুলনা করলে তা ন্যায্য হতো না।
* এমন দামের কোনো নির্দিষ্ট season নেই, তাই যে baseline-কে হারাতে হবে সেটি হলো naive forecast।

## সাধারণ ভুলগুলো

* **ভাগ করার আগে shuffle করা।** সবসময় অতীত থেকে শিখুন, ভবিষ্যতে যাচাই করুন।
* **আজকের দিনসহ rolling average নেওয়া।** Pandas-এ লিখুন `s.shift(1).rolling(3)`, `s.rolling(3)` নয়।
* **এমন feature ব্যবহার করা যা হাতে থাকবে না।** আগামীকালের আসল তাপমাত্রা আজ অজানা; জানা আছে শুধু আবহাওয়ার *পূর্বাভাস*।
* **Baseline বা horizon ছাড়া একটি সংখ্যা জানানো।** "MAE 17.7, এক মাস সামনের forecast, seasonal naive 46.8" - এটি একটি সম্পূর্ণ
  বাক্য।
* **সরে যাওয়া উৎসবের জন্য নির্দিষ্ট season আশা করা।** ঈদ প্রতি বছর প্রায় 11 দিন এগিয়ে আসে। এর জন্য আলাদা feature দিন।
* **শূন্য বিক্রিকে শূন্য চাহিদা ভাবা।** তাক খালি থাকলে সংখ্যাটি আপনার মজুতের কথা বলে, গ্রাহকের কথা নয়।
* **Tree trend এগিয়ে নিয়ে যাবে আশা করা।** Tree মডেল যে মানগুলো দেখে শিখেছে তার চেয়ে বেশি predict করতে পারে না। বরং পরিবর্তনটুকু বা
  গত বছরের সাথে অনুপাত predict করুন।
* **একটি ভাগ্যবান মাসে যাচাই করা।** অনেকগুলো শুরুর বিন্দু থেকে backtest চালান, তার মধ্যে একটি উৎসবের সময়ও রাখুন।

## নিজে চেষ্টা করুন

1. **চতুর্থ মডেল।** `mean_3(history)` লিখুন, যা শেষ তিন মাসের গড় ফেরত দেয়, আর `start=24` দিয়ে backtest করুন।
   *প্রত্যাশিত:* MAE `59.2`, naive forecast-এর চেয়েও খারাপ, কারণ এটি আরও বেশি পিছিয়ে থাকে।
2. **ছোট test।** প্রথম তিনটি মডেল `start=30` দিয়ে চালান।
   *প্রত্যাশিত:* `47.7`, `52.3` ও `20.4`। দুটি baseline জায়গা বদলে ফেলে, অর্থাৎ ছোট একটি test-এর সময় ভুল ধারণা দিতে পারে।
3. **দুই সপ্তাহ সামনে।** পেঁয়াজের উদাহরণে horizon 14 যোগ করুন।
   *প্রত্যাশিত:* MAE `12.71`।

কোনো forecast অবাক করার মতো ভালো দেখালে, খুশি হওয়ার আগে প্রতিটি slice আর প্রতিটি `shift` পরীক্ষা করুন।

## ছোট অ্যাসাইনমেন্ট

চার সপ্তাহ ধরে প্রতিদিন একটি সংখ্যা লিখে রাখুন, অথবা বিশ্বাসযোগ্য একটি series বানিয়ে নিন: কত পা হাঁটলেন, বাসের জন্য কতক্ষণ দাঁড়ালেন,
কয়টি message পেলেন। শেষ দুই সপ্তাহের উপর naive, সাপ্তাহিক seasonal naive আর 7 দিনের moving average backtest করুন। Horizon 1 ও horizon
7-এর জন্য প্রতিটির MAE একটি টেবিলে প্রিন্ট করুন। তারপর এমন একজন বন্ধুর জন্য তিনটি বাক্য লিখুন, যাকে এই forecast দেখে কিছু একটা ঠিক করতে
হবে: আপনি কোন পদ্ধতি নেবেন, সেটি সাধারণত কতটা ভুল করে, আর কোন ঘটনাটির কথা এর পক্ষে জানা সম্ভব নয়।

## সারসংক্ষেপ

* একটি series মানে trend, seasonality আর noise; তথ্যটা থাকে তার ক্রমের মধ্যে।
* Naive ও seasonal naive forecast হলো সেই মাপকাঠি, যা প্রতিটি মডেলকে পেরোতে হবে।
* Rolling-origin backtest ভবিষ্যৎ ঢেকে রাখে এবং সিদ্ধান্তের জন্য যে horizon লাগে সেটিই ব্যবহার করে।
* Lag feature দিয়ে সাধারণ মডেলও ব্যবহার করা যায়, যদি প্রতিটি মান forecast করার সময় জানা থাকে।
* এরপর: নির্দিষ্ট একজন মানুষের কী ভালো লাগবে তা অনুমান করা - **recommender system**।
