---
title: "Data Visualisation: সঠিক চার্ট বাছাই"
objectives:
  - প্রশ্নের সাথে চার্টের ধরন মেলানো - histogram, bar, scatter, line, box plot।
  - কেবল সারাংশ সংখ্যা কেন গুরুত্বপূর্ণ pattern লুকিয়ে ফেলতে পারে তা ব্যাখ্যা করা।
  - সংখ্যার ডেটা হাতে-কলমে histogram-এর bin-এ ভাগ করা।
  - সৎ ও পাঠযোগ্য চার্টের মৌলিক নিয়মগুলো প্রয়োগ করা।
quiz:
  - question: আপনি দেখতে চান বাড়ির দাম কীভাবে ছড়িয়ে আছে (skewed? দুটি চূড়া?)। কোন চার্ট সবচেয়ে মানানসই?
    options: ["Pie chart", "Histogram", "Line chart", "price বনাম id-র scatter plot"]
    explanation: histogram একটি সংখ্যার কলামকে bin-এ ভাগ করে দেখায় প্রতিটিতে কয়টি মান পড়েছে।
  - question: study hours ও final score-এর সম্পর্ক কোন চার্টে সবচেয়ে ভালো দেখা যায়?
    options: ["Scatter plot", "প্রতি student id-র গড়ের bar chart", "Pie chart", "study hours-এর histogram"]
    explanation: scatter plot প্রতিটি শিক্ষার্থীকে x = hours ও y = score বিন্দু হিসেবে বসায়, তাতে trend, বিস্তার ও outlier ধরা পড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: v // 10 * 10 প্রতিটি মানকে তার 10 চওড়া bin-এর শুরুতে নামিয়ে আনে। 3 ও 7 পড়ে 0-9-এ, 12, 14, 19 পড়ে 10-19-এ, আর 21 পড়ে 20-29-এ।
  - question: একটি bar chart-এর y-axis 0-এর বদলে 95 থেকে শুরু, তাই 96 বনাম 98-এর পার্থক্য বিশাল দেখায়। সমস্যাটি কী?
    options:
      - "কিছু না, শুধু zoom করা হয়েছে"
      - "এটি ছোট পার্থক্যকে অতিরঞ্জিত করে - bar chart শূন্য থেকে শুরু হওয়া উচিত"
      - "bar chart-এ কখনো y-axis থাকা উচিত নয়"
      - "রংগুলো ভুল"
    explanation: bar-এর দৈর্ঘ্যই মান প্রকাশ করে, তাই কাটা axis বিভ্রান্ত করে। line chart zoom করা যায়; bar chart 0 থেকে শুরু হওয়া উচিত।
  - question: এটি একটি text bar chart আঁকে। এটি কী প্রিন্ট করে?
    explanation: প্রতি 10 এককে একটি করে "#" পায় প্রতিটি bar, তাই 30-এ তিনটি আর 50-এ পাঁচটি। bar-এর দৈর্ঘ্যই মান বোঝায়।
  - question: গত 90 দিনে দৈনিক ওয়েবসাইট ভিজিট কীভাবে বদলেছে দেখাতে চান। কোন চার্ট সবচেয়ে মানানসই?
    options: ["Pie chart", "Line chart", "তারিখের histogram", "user id বনাম ভিজিটের scatter plot"]
    explanation: x-axis হলো ক্রমানুসারে সময়, আর line chart trend, সাপ্তাহিক pattern ও হঠাৎ লাফ দেখায়।
exercise:
  prompt: >
    পরীক্ষার স্কোরগুলোর 10 চওড়া bin দিয়ে একটি **text histogram** আঁকুন। সবচেয়ে ছোট থেকে বড় যেসব bin-এ ডেটা আছে তার প্রতিটির জন্য
    `start-end | ###` আকারে প্রিন্ট করুন, প্রতি স্কোরে একটি `#`, যেমন `60-69 | ####`। starter কোডটি শুধু কাঁচা গণনা প্রিন্ট করে।
  hint: sorted(counts)-এর উপর লুপ চালিয়ে bin-এর শুরু, start + 9 এবং '#' * counts[start] প্রিন্ট করুন।
---

## কেন এটা গুরুত্বপূর্ণ

সংখ্যা সারাংশ করে; ছবি উন্মোচন করে। দুটি ডেটাসেটের mean, standard deviation ও correlation একই হতে পারে, অথচ plot করলে দেখতে
সম্পূর্ণ আলাদা - একটি পরিপাটি রেখা, আরেকটি বক্ররেখা, আরেকটি মেঘের মতো ছড়ানো বিন্দু যার একটি চরম বিন্দু সবকিছু টেনে নিচ্ছে। একটি
চার্ট এক সেকেন্ডে skew, ফাঁক, cluster, outlier ও ডেটার ভুল দেখিয়ে দেয়। ML-এর কাজে আপনি plot করেন modelling-এর আগে (ডেটা বুঝতে),
modelling-এর সময় (learning curve, residual) এবং পরে (যাঁরা কখনো confusion matrix পড়বেন না তাঁদের ফলাফল বোঝাতে)।

## সহজ ব্যাখ্যা

**প্রশ্ন** থেকে শুরু করুন, তারপর চার্ট বাছুন:

| প্রশ্ন | চার্ট | নোট |
|---|---|---|
| একটি সংখ্যার কলাম কীভাবে ছড়িয়ে আছে? | **Histogram** | x-এ bin, y-তে count; কয়েক রকম bin width পরখ করুন |
| একটি সংখ্যায় গ্রুপগুলোর তুলনা কেমন? | **Bar chart** | প্রতি category-তে একটি bar; y-axis 0 থেকে |
| দুটি সংখ্যার কলাম কি সম্পর্কিত? | **Scatter plot** | প্রতি সারিতে একটি বিন্দু; তৃতীয় ভেরিয়েবলের জন্য রং |
| সময়ের সাথে মান কীভাবে বদলায়? | **Line chart** | x হলো সময়, ক্রমানুসারে |
| গ্রুপভেদে বিন্যাসের তুলনা কেমন? | **Box plot** | median, IQR box, whisker, outlier |
| কোন কলামগুলো একসাথে চলে? | **Correlation heatmap** | রং = correlation |

সৎ ও পাঠযোগ্য চার্টের নিয়ম:

1. **সবকিছুতে label দিন** - শিরোনাম, axis-এর নাম, একক ("price (thousand taka)")।
2. **Bar chart শূন্য থেকে শুরু**, কারণ bar-এর দৈর্ঘ্যই বার্তা।
3. **প্রতি চার্টে একটি বার্তা।** বোঝাতে একটি অনুচ্ছেদ লাগলে ভাগ করুন।
4. তিন-চারটির বেশি slice-এ **pie chart এড়িয়ে চলুন**; মানুষ কোণের চেয়ে দৈর্ঘ্য অনেক ভালো তুলনা করে।
5. **রং ব্যবহার করুন অর্থের জন্য**, সাজসজ্জার জন্য নয়, এবং colour-blind পাঠকও যেন পড়তে পারেন তা নিশ্চিত করুন।

পাইথনে **matplotlib** হলো ভিত্তি লাইব্রেরি; **pandas**-এ এর উপর গড়া দ্রুত `.plot()` helper আছে; **seaborn** কম কোডে statistical
চার্ট যোগ করে। পরের লেসনে matplotlib বিস্তারিত।

## বাস্তব জীবনের উপমা

কেবল ভবনের গড় উচ্চতা দিয়ে একটি শহর বর্ণনা করলে দর্শনার্থী প্রায় কিছুই জানতে পারেন না - সব তিনতলা বাড়ি হতে পারে, আবার বেশিরভাগ
কুঁড়েঘর আর কয়েকটি আকাশচুম্বী অট্টালিকাও হতে পারে। skyline-এর একটি ছবি (চার্ট) মুহূর্তেই উত্তর দেয়। সারাংশ statistics হলো গড়
উচ্চতা; visualisation হলো ছবিটা।

## ছবিতে ব্যাখ্যা

```text
 histogram (one column)        scatter (two columns)        box plot (groups)
 count                         score                         price
  4 |    ## ##                  90|           .  .             |   -+-     -+-
  3 |    ## ##                  70|      . .  .                |  [===]   [===]
  2 | ## ## ## ##               50|   . .                      |  [ | ]   [ | ]
  1 |## ## ## ## ##             30| .                          |   -+-     -+-
    +---------------- score       +------------- hours         +--Dhaka--Sylhet--
     40 50 60 70 80 90               2  4  6  8
```

## কোড উদাহরণ

এখানেই চালানোর মতো সাধারণ পাইথনের একটি "চার্ট" - প্রতি শহরের গড় দামের আনুভূমিক bar chart, 40 অক্ষরে আঁটানো:

```python
avg_price = {"Dhaka": 6150, "Chattogram": 4480, "Sylhet": 3820, "Khulna": 3340, "Rajshahi": 3120}

width = 40
biggest = max(avg_price.values())
print("Average asking price (thousand taka)")
for city, value in sorted(avg_price.items(), key=lambda kv: kv[1], reverse=True):
    bar = "#" * round(value / biggest * width)
    print(f"{city:<11} {bar} {value}")
```

matplotlib দিয়ে আসল জিনিস (`pip install "matplotlib>=3.9" "pandas>=2.2"` করে নিজের মেশিনে চালান):

```python norun
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("datasets/ml/student_performance.csv")

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].hist(df["final_score"], bins=10, edgecolor="black")
axes[0].set(title="Final score distribution", xlabel="final score", ylabel="students")

axes[1].scatter(df["study_hours"], df["final_score"], alpha=0.6)
axes[1].set(title="Study hours vs final score", xlabel="study hours per day", ylabel="final score")

fig.tight_layout()
fig.savefig("student_overview.png", dpi=120)
```

## ধাপে ধাপে বিশ্লেষণ

1. রানযোগ্য উদাহরণটি প্রতি category-তে একটি সংখ্যা রাখে - bar chart-এর ইনপুট।
2. প্রতিটি bar-এর দৈর্ঘ্য `value / biggest * width`, তাই সবচেয়ে বড় শহরটি পুরো 40 অক্ষর পায় এবং সব bar একই বাঁ প্রান্ত থেকে শুরু হয়
   (text-এ "শূন্য থেকে শুরু"-র রূপ)।
3. মান অনুযায়ী সাজালে ranking এক নজরে পড়া যায়; বর্ণানুক্রম খুব কমই কাজে লাগে।
4. matplotlib সংস্করণে `plt.subplots(1, 2)` পাশাপাশি দুটি **axes** (plot)-সহ একটি figure বানায়।
5. `hist(..., bins=10)` স্কোরগুলো bin-এ ভাগ করে প্রতি bin-এ একটি bar আঁকে; `edgecolor` bar-গুলো আলাদা করে।
6. `scatter` প্রতি শিক্ষার্থীর জন্য একটি বিন্দু আঁকে; `alpha=0.6` একটির উপর আরেকটি পড়া বিন্দুকে গাঢ় জায়গা হিসেবে দেখায়।
7. `set(title=..., xlabel=..., ylabel=...)` প্রতিটি plot-এ label দেয় - এটা কখনো বাদ দেবেন না।
8. `savefig` একটি PNG লেখে, যা রিপোর্ট বা README-তে রাখতে পারেন।

## আরেকটি উদাহরণ

গড়ের bar chart বলত এই দুই ক্লাস প্রায় সমান। **box plot** আরও বেশি দেখায়: প্রতি গ্রুপের minimum, Q1, median, Q3 ও maximum। আমরা
সেই পাঁচটি সংখ্যা হিসাব করে text অক্ষর দিয়ে box আঁকব।

```python
import statistics

classes = {
    "A": [55, 58, 60, 62, 64, 66, 70],
    "B": [30, 45, 55, 62, 75, 85, 90],
}

def five_numbers(data):
    q1, median, q3 = statistics.quantiles(data, n=4, method="inclusive")
    return min(data), q1, median, q3, max(data)

def draw(numbers, start=30, step=2):
    low, q1, median, q3, high = [round((v - start) / step) for v in numbers]
    line = [" "] * (high + 1)
    for i in range(low, high + 1):
        line[i] = "-"                      # whiskers
    for i in range(q1, q3 + 1):
        line[i] = "="                      # the box: middle half
    line[median] = "|"
    return "".join(line)

for name, scores in classes.items():
    numbers = five_numbers(scores)
    print(name, "mean", round(statistics.mean(scores), 1), "five", numbers)
    print(name, draw(numbers))
```

এখানে নতুন যা আছে:

* দুটি mean কাছাকাছি (`62.1` ও `63.1`), তাই গড়ের চার্ট পার্থক্যটি লুকিয়ে ফেলত।
* পাঁচটি সংখ্যা হলো class A-র জন্য `(55, 59.0, 62.0, 65.0, 70)` এবং class B-র জন্য `(30, 50.0, 62.0, 80.0, 90)`। দুটিরই
  median 62।
* আঁকায় class A মাঝখানে একটি ছোট box আর class B একটি লম্বা রেখা। `=` অংশে মাঝের অর্ধেক শিক্ষার্থী, আর `|` median চিহ্নিত করে।
* দুটি সারিই একই `start` ও `step` ব্যবহার করে। একই axis-এ থাকলেই কেবল গ্রুপ তুলনা করা যায়।

## সাধারণ ভুলগুলো

* **প্রশ্নের আগে চার্ট বাছা।** কী জানতে চান আগে ঠিক করুন, তারপর চার্ট বাছুন।
* **histogram-এর bin খুব কম বা খুব বেশি** - খুব কম হলে আকৃতি লুকায়, খুব বেশি হলে noise দেখায়। কয়েকটি মান পরখ করুন।
* **কাটা bar axis**, যা পার্থক্য অতিরঞ্জিত করে।
* হাজার হাজার বিন্দুর scatter plot-এ **overplotting**; transparency, ছোট marker বা sampling ব্যবহার করুন।
* **ID কলাম plot করা**, যেন তার কোনো মানে আছে। সারির id হলো label, পরিমাপ নয়।
* **3-D effect ও রংধনু রং**, যা মান পড়া কঠিন করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথমটি মাথা খাটিয়ে, বাকি দুটি Playground-এ লিখুন।

1. **চার্ট বাছুন।** প্রতিটি প্রশ্নের জন্য একটি চার্টের নাম বলুন: (a) ভাড়ার সাথে কি শহরের কেন্দ্র থেকে দূরত্বের সম্পর্ক আছে? (b) 6টি
   শাখার কোনটি সবচেয়ে বেশি বিক্রি করেছে? (c) delivery time কীভাবে ছড়িয়ে আছে? *প্রত্যাশিত:* (a) scatter plot, (b) bar chart,
   (c) histogram।
2. **Bin করুন।** `[4, 11, 15, 22, 28, 29]`-কে 10 চওড়া bin-এ গুনে ডিকশনারিটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `{0: 1, 10: 2, 20: 3}`।
3. **মাপে আনা bar।** `{"x": 50, "y": 200}`-এর জন্য সর্বোচ্চ 20 অক্ষর চওড়া bar প্রিন্ট করুন।
   *প্রত্যাশিত:* `x`-এ 5টি `#`, `y`-তে 20টি `#`।

যত চার্ট বানাবেন, প্রতিটির বার্তা এক বাক্যে বলার চেষ্টা করুন। না পারলে চার্টটি বদলান।

## ছোট অ্যাসাইনমেন্ট

কোনো লাইব্রেরি ছাড়া `text_histogram(values, width)` নামে একটি ফাংশন লিখুন, যা যেকোনো সংখ্যার লিস্ট ও bin width-এর histogram প্রিন্ট
করে। `datasets/ml/house_prices.csv`-এর `price_k`-তে 500, 1000 ও 3000 width দিয়ে ব্যবহার করে ছবিটি কীভাবে বদলায় তা বর্ণনা করুন।
matplotlib ইনস্টল থাকলে একই histogram গুলো আঁকুন এবং শহর অনুযায়ী রং দিয়ে `area_sqft` বনাম `price_k`-এর একটি scatter plot বানান।

## সারসংক্ষেপ

* প্রশ্ন থেকে চার্ট বাছুন: histogram (বিন্যাস), bar (গ্রুপ তুলনা), scatter (সম্পর্ক), line (সময়), box plot (গ্রুপভেদে বিন্যাস)।
* সারাংশ statistics যা লুকায় চার্ট তা প্রকাশ করে - modelling-এর আগে সবসময় plot করুন।
* একক-সহ axis label দিন, bar শূন্য থেকে শুরু করুন, প্রতি চার্টে একটি বার্তা রাখুন।
* matplotlib হলো ভিত্তি; pandas ও seaborn এর উপর গড়া।
