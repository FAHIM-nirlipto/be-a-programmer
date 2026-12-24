---
title: "Descriptive Statistics: কেন্দ্র, বিস্তার ও Correlation"
objectives:
  - mean, median ও mode হিসাব করা এবং skewed ডেটায় সঠিকটি বেছে নেওয়া।
  - variance ও standard deviation হিসাব করা এবং population ও sample সংস্করণের পার্থক্য বোঝা।
  - percentile ও IQR দিয়ে বিস্তার বর্ণনা করা এবং outlier চিহ্নিত করা।
  - correlation coefficient দিয়ে দুটি কলামের linear সম্পর্ক মাপা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: একটি বিশাল মান mean-কে টেনে 105.6-এ তুলে দেয়, আর median (সাজানো লিস্টের মাঝখানেরটি) থাকে 32-এ।
  - question: কেন্দ্রের কোন পরিমাপটি outlier-এর বিরুদ্ধে সবচেয়ে robust?
    options: ["Mean", "Median", "Maximum", "Standard deviation"]
    explanation: median কেবল মাঝের অবস্থানের উপর নির্ভর করে, তাই একটি চরম মান একে প্রায় বদলায়ই না।
  - question: দুটি কলামের correlation -0.9। এর মানে কী?
    options:
      - "তাদের মধ্যে কোনো সম্পর্ক নেই"
      - "একটি বাড়লে অন্যটি কমার দিকে যায়, জোরালোভাবে এবং প্রায় সরলরেখায়"
      - "একটি অন্যটির কমার কারণ"
      - "90% মান ঋণাত্মক"
    explanation: correlation linear সম্পর্কের শক্তি ও দিক মাপে। কারণ-ফলাফল সম্পর্কে এটি কিছুই বলে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: mean হলো 5; বর্গ করা বিচ্যুতির যোগফল 32; 32 / 8 = 4 হলো population variance এবং এর বর্গমূল 2.0।
  - question: এটি কী প্রিন্ট করে?
    explanation: সাজানো লিস্টের মাঝের মান 3, সবচেয়ে বেশিবার আসা মান 3, আর mean হলো 25 / 5 = 5।
  - question: দুটি দোকানেরই দৈনিক গড় বিক্রি 200। A দোকানের standard deviation 5 এবং B দোকানের 80। এটি আপনাকে কী জানায়?
    options:
      - "B দোকান মোটে বেশি বিক্রি করে"
      - "B দোকানের চেয়ে A দোকানের দৈনিক বিক্রি অনেক বেশি অনুমানযোগ্য"
      - "B দোকান হিসাবে ভুল করেছে"
      - "কিছুই না, কারণ mean সমান"
    explanation: standard deviation মাপে মানগুলো সাধারণত mean থেকে কতটা দূরে পড়ে। এটি ছোট হলে একটি সাধারণ দিন 200-এর কাছাকাছি।
exercise:
  prompt: >
    mean, median ও **population** standard deviation নিজে হাতে লিখুন (`statistics` module ছাড়া)। দেওয়া delivery time-গুলোর
    জন্য `mean X`, `median Y` ও `std Z` প্রিন্ট করুন, প্রতিটি `round()` দিয়ে 2 দশমিক ঘরে রাউন্ড করে। starter কোডের median ডেটা
    সাজায় না এবং standard deviation বর্গমূল নিতে ভুলে যায়।
  hint: আগে একটি কপি সাজান। সংখ্যা জোড় হলে median হলো মাঝের দুই মানের গড়। std = variance ** 0.5।
---

## কেন এটা গুরুত্বপূর্ণ

কিছু ট্রেনিং করার আগে আপনাকে ডেটা *বর্ণনা* করতে হবে: একটি সাধারণ মান কেমন, মানগুলো কতটা ওঠানামা করে, অদ্ভুত চরম মান আছে কি না
এবং কোন কলামগুলো একসাথে চলে। এই descriptive statistics ML-এর কাজে বাস্তব সিদ্ধান্ত চালায় - ফাঁকা জায়গা কোন মান দিয়ে ভরবেন,
feature scale করবেন কি না, কোনো কলাম কখনো বদলায় না বলে অকেজো কি না, আর মডেলের error target-এর স্বাভাবিক বিস্তারের তুলনায় ছোট
না বড়। একজন ম্যানেজারকে দুই বাক্যে ডেটাসেট বুঝিয়ে দেওয়ার উপায়ও এটাই।

## সহজ ব্যাখ্যা

**কেন্দ্রের পরিমাপ** - "সাধারণ মান কোনটি?"

* **Mean** (গড়): সব যোগ করে সংখ্যা দিয়ে ভাগ। চরম মানের প্রতি সংবেদনশীল।
* **Median**: মানগুলো সাজিয়ে মাঝেরটি নিন (সংখ্যা জোড় হলে মাঝের দুটির গড়)। Robust: ঘরে একজন বিলিয়নিয়ার ঢুকলেও প্রায় বদলায় না।
* **Mode**: সবচেয়ে বেশিবার আসা মান। categorical ডেটায় সবচেয়ে কাজের ("সবচেয়ে বেশি পাওয়া শহর")।

**বিস্তারের পরিমাপ** - "মানগুলো একে অন্যের থেকে কতটা আলাদা?"

* **Range**: max বিয়োগ min। সহজ, কিন্তু মাত্র দুটি মান দিয়ে নির্ধারিত।
* **Variance**: mean থেকে বর্গ করা দূরত্বের গড়।
* **Standard deviation** (std): variance-এর বর্গমূল, তাই আবার মূল এককে ফিরে আসে। "ডেলিভারিতে গড়ে 14.6 মিনিট লাগে, প্রায় 3.8 মিনিট
  কমবেশি।"
* **Population বনাম sample।** আপনার কাছে *সব* মান থাকলে `n` দিয়ে ভাগ করুন (population, `statistics.pstdev`)। ডেটা যদি একটি
  sample হয় এবং বড় population-এর বিস্তার অনুমান করতে চান, তাহলে `n - 1` দিয়ে ভাগ করুন (sample, `statistics.stdev`)।
  pandas-এর `.std()` ডিফল্টে `n - 1` ব্যবহার করে; NumPy-র `np.std` ব্যবহার করে `n`।
* **Percentile**: 25তম percentile (Q1) হলো সেই মান যার নিচে 25% ডেটা পড়ে। **IQR** (interquartile range) হলো Q3 - Q1, মাঝের
  অর্ধেকের বিস্তার। একটি প্রচলিত outlier নিয়ম `Q1 - 1.5*IQR`-এর নিচের বা `Q3 + 1.5*IQR`-এর উপরের মানকে চিহ্নিত করে।

**সম্পর্ক** - **correlation coefficient** (Pearson's r) -1 থেকে +1 পর্যন্ত যায়। +1 মানে দুটি কলাম নিখুঁত সরলরেখায় একসাথে বাড়ে, -1
মানে একটি বাড়লে অন্যটি কমে, 0 মানে কোনো *linear* সম্পর্ক নেই।

## বাস্তব জীবনের উপমা

দুটি বাস রুটেই গড়ে 30 মিনিট লাগে। রুট A সবসময় 28-32 মিনিট নেয়; রুট B 10 থেকে 60 যেকোনো কিছু। mean এক, standard deviation
আকাশ-পাতাল - আর আপনার 9:00-টায় পরীক্ষা থাকলে শুধু গড় নয়, বিস্তার নিয়েও আপনার বিস্তর মাথাব্যথা হবে। Statistics এই পার্থক্যটি বলার
জন্য শব্দ ও সংখ্যা দেয়।

## ছবিতে ব্যাখ্যা

```text
 sorted values:  9  11  12  15  15  15  18  22
                       |       |       |
                      Q1     median    Q3
 Q1 = 11.75   median = 15   Q3 = 15.75   IQR = 4.0

 <-- 1.5*IQR --[ Q1 ===== box ===== Q3 ]-- 1.5*IQR -->
 5.75                                             21.75   ->  22 is a mild outlier
```

## কোড উদাহরণ

```python
import statistics

times = [12, 15, 11, 18, 15, 22, 9, 15]       # delivery minutes
print("mean  ", round(statistics.mean(times), 3))
print("median", statistics.median(times))
print("mode  ", statistics.mode(times))
print("pstdev", round(statistics.pstdev(times), 3), "(divide by n)")
print("stdev ", round(statistics.stdev(times), 3), "(divide by n - 1)")

q1, q2, q3 = statistics.quantiles(times, n=4, method="inclusive")
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("Q1, Q3, IQR:", q1, q3, iqr)
print("outliers:", [t for t in times if t < low or t > high])

# Correlation by hand: do longer distances mean longer deliveries?
distance = [2.0, 3.1, 1.8, 4.5, 3.0, 6.2, 1.2, 3.3]
mx, my = statistics.mean(distance), statistics.mean(times)
cov = sum((x - mx) * (y - my) for x, y in zip(distance, times))
sx = sum((x - mx) ** 2 for x in distance) ** 0.5
sy = sum((y - my) ** 2 for y in times) ** 0.5
print("correlation by hand:", round(cov / (sx * sy), 3))
print("statistics.correlation:", round(statistics.correlation(distance, times), 3))
```

## ধাপে ধাপে বিশ্লেষণ

1. `statistics.mean`, `median` ও `mode` কেন্দ্রের তিনটি পরিমাপ দেয়। mean (14.625) ও median (15) কাছাকাছি, যা ইঙ্গিত করে ডেটা খুব
   একটা skewed নয়।
2. `pstdev` ভাগ করে `n` দিয়ে, `stdev` `n - 1` দিয়ে, তাই sample সংস্করণটি একটু বড়। হাজার হাজার সারিতে পার্থক্যটি নগণ্য হয়ে যায়;
   আটটি সারিতে চোখে পড়ে।
3. `statistics.quantiles(..., n=4)` তিনটি কাটার বিন্দু দেয়: Q1, median, Q3। `method` আর্গুমেন্টটি গুরুত্বপূর্ণ - ভিন্ন ভিন্ন টুল
   একটু ভিন্নভাবে interpolate করে, তাই Excel, NumPy ও পাইথনের মধ্যে সামান্য পার্থক্য স্বাভাবিক।
4. box থেকে 1.5 IQR-এর বাইরের মান চিহ্নিত হয়। এখানে 22 মিনিট একটি মৃদু outlier: দেখে নেওয়ার মতো, তবে আপনাআপনি ভুল নয়।
5. correlation হলো covariance-কে বিস্তার দুটির গুণফল দিয়ে ভাগ, যা একে -1..+1-এর মধ্যে চেপে আনে। আমাদের হাতে বানানো মানটি
   `statistics.correlation`-এর (পাইথন 3.10 থেকে পাওয়া যায়) সাথে মেলে। প্রায় +0.99 মানটি বলছে দূরত্ব আর delivery time প্রায় সরলরেখায়
   একসাথে চলে।

## আরেকটি উদাহরণ

প্রথম উদাহরণ এক সেট delivery time বর্ণনা করেছিল। এবার দুজন rider **তুলনা** করব যাদের গড় হুবহু এক, তারপর জানতে চাইব একটি নির্দিষ্ট
ডেলিভারি ওই rider-এর জন্য অস্বাভাবিক ছিল কি না। এর হাতিয়ার **z-score**: একটি মান mean থেকে কতটি standard deviation দূরে।

```python
import statistics

riders = {
    "Karim": [28, 30, 31, 29, 32, 30, 30],
    "Jamal": [15, 45, 20, 50, 18, 42, 20],
}

for name, times in riders.items():
    mean = statistics.mean(times)
    spread = statistics.pstdev(times)
    print(f"{name}: mean={mean:.1f} median={statistics.median(times)} "
          f"range={max(times) - min(times)} std={spread:.2f}")

def z_score(value, data):
    return (value - statistics.mean(data)) / statistics.pstdev(data)

for name in riders:
    z = z_score(40, riders[name])
    label = "unusual" if abs(z) > 2 else "normal"
    print(f"40 minutes for {name}: z={z:.2f} ({label})")

late = {name: sum(t > 35 for t in times) for name, times in riders.items()}
print("deliveries over 35 minutes:", late)
```

এখানে নতুন যা আছে:

* দুজন rider-এরই `mean=30.0`, কিন্তু Karim-এর standard deviation `1.20` আর Jamal-এর `13.83`। শুধু mean পুরো গল্পটা লুকিয়ে
  ফেলে।
* একই 40 মিনিট Karim-এর জন্য দেয় `z=8.37`, যা `unusual`, আর Jamal-এর জন্য `z=0.72`, যা `normal`। "অস্বাভাবিক" নির্ভর করে
  স্বাভাবিক বিস্তার কতটা তার উপর।
* Jamal-এর median (`20`) তার mean-এর অনেক নিচে - ইঙ্গিত যে কয়েকটি ধীর ট্রিপ গড়কে টেনে উপরে তুলছে।
* `sum(t > 35 for t in times)` `True` মানগুলো গোনে। শেষ লাইনটি প্রিন্ট করে
  `deliveries over 35 minutes: {'Karim': 0, 'Jamal': 3}`।

## সাধারণ ভুলগুলো

* আয় বা বাড়ির দামের মতো **skewed ডেটায় কেবল mean জানানো।** median-ও জানান।
* টুল থেকে টুলে **population ও sample std গুলিয়ে ফেলা**, তারপর সংখ্যা কেন আলাদা তা নিয়ে অবাক হওয়া (pandas `n - 1`,
  NumPy `n`)।
* **correlation-কে causation ধরে নেওয়া।** আইসক্রিম বিক্রি ও পানিতে ডোবার ঘটনা correlate করে কারণ দুটোই গরমে বাড়ে।
* **বাঁকা সম্পর্কে correlation-এ ভরসা।** নিখুঁত U-আকৃতির correlation 0 হতে পারে। সবসময় plot করুন।
* **প্রতিটি outlier মুছে ফেলা।** কিছু টাইপিং ভুল, কিছু আপনার সবচেয়ে গুরুত্বপূর্ণ কাস্টমার। আগে তদন্ত করুন।
* **না সাজানো লিস্টের** মাঝের ইনডেক্স ধরে **median নেওয়া** - আগে সাজান।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **তিনটি কেন্দ্র।** `[4, 8, 6, 5, 3, 8, 8]`-এর mean, median ও mode প্রিন্ট করুন।
   *প্রত্যাশিত:* `6 6 8`।
2. **দুই রকম ভাজক।** `[10, 20, 30]`-এর `statistics.pstdev` ও `statistics.stdev` 2 দশমিক ঘরে রাউন্ড করে প্রিন্ট করুন।
   *প্রত্যাশিত:* `8.16 10.0`।
3. **Outlier নিয়ম।** `[20, 22, 23, 25, 26, 28, 90]`-এর জন্য `method="inclusive"` দিয়ে Q1 ও Q3 বের করুন এবং 1.5 IQR সীমার
   বাইরের মানগুলো প্রিন্ট করুন। *প্রত্যাশিত:* `[90]`।

যত সংখ্যা প্রিন্ট করবেন, প্রতিটির মানে এক বাক্যে এমনভাবে বলুন যেন statistics-এর নামও শোনেননি এমন কেউ বোঝেন।

## ছোট অ্যাসাইনমেন্ট

`datasets/ml/student_performance.csv` থেকে `final_score` ও `study_hours` লোড করুন। `final_score`-এর mean, median, population
std, Q1, Q3 ও IQR প্রিন্ট করুন, 1.5 IQR নিয়মে outlier থাকলে তালিকা করুন, এবং study hours ও final score-এর correlation হিসাব
করুন। causation দাবি না করে correlation-টির ব্যাখ্যা এক বাক্যে লিখুন।

## সারসংক্ষেপ

* mean, median ও mode কেন্দ্র বর্ণনা করে; median outlier সামলাতে পারে।
* variance ও standard deviation বিস্তার বর্ণনা করে; জেনে রাখুন `n` না `n - 1` দিয়ে ভাগ করছেন।
* quartile ও IQR মাঝের অর্ধেক বর্ণনা করে এবং একটি সহজ outlier নিয়ম দেয়।
* correlation (-1..+1) linear সম্পর্ক মাপে, কারণ নয়।
