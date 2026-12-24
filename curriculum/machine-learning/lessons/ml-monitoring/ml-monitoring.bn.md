---
title: "Model Monitoring: ভালো মডেল খারাপ হতে শুরু করলে ধরে ফেলা"
objectives:
  - data drift, concept drift ও prediction drift আলাদা করা এবং training-serving skew চেনা।
  - হাতে Population Stability Index ও Kolmogorov-Smirnov statistic হিসাব করা।
  - গড় নয়, tail latency ও error rate দিয়ে service-এর স্বাস্থ্য monitor করা।
  - দেরিতে আসা ground truth সামলানো এবং monitoring সংকেতকে যুক্তিসঙ্গত alert ও retraining trigger-এ পরিণত করা।
quiz:
  - question: "একটি ঋণ-মডেলের ইনপুট হুবহু training ডেটার মতো দেখায়, কিন্তু সুদের হার বদলানোর পর একই প্রোফাইলের অনেক গ্রাহক এখন default করছেন। কী ঘটেছে?"
    options:
      - "Data drift: ইনপুটের distribution বদলেছে"
      - "Concept drift: ইনপুট ও target-এর সম্পর্ক বদলেছে"
      - "Training-serving skew: API feature ভিন্নভাবে হিসাব করে"
      - "কিছুই না; ইনপুট বদলায়নি, তাই মডেল ঠিক আছে"
    explanation: ইনপুট P(X) অপরিবর্তিত, কিন্তু P(default | X) সরে গেছে। এটাই concept drift, আর শুধু ইনপুট-drift যাচাই এটি দেখতে পায় না - label বা কোনো proxy দরকার।
  - question: এটি কী প্রিন্ট করে?
    explanation: (0.25 - 0.5) x ln(0.5) + (0.75 - 0.5) x ln(1.5) = 0.173 + 0.101 = 0.275, যা প্রচলিত 0.25 "বড় সরণ" নিয়মের উপরে।
  - question: এটি কী প্রিন্ট করে? (nearest-rank নিয়মে p95)
    explanation: দশটির একটি ধীর রিকোয়েস্ট গড়কে তুলে 290 ms করে, কিন্তু p95 দেখায় সবচেয়ে ধীর ব্যবহারকারীরা 2 সেকেন্ড অপেক্ষা করে। গড় নয়, percentile-এ alert দিন।
  - question: "আপনি KS test দিয়ে 20 লাখ live row-কে 20 লাখ training row-এর সাথে তুলনা করলেন এবং প্রায় প্রতিটি feature-এ p < 0.001 পেলেন, যদিও histogram গুলো হুবহু এক দেখায়। কেন?"
    options:
      - "বড় ডেটায় KS test ভেঙে যায়"
      - "বিশাল sample-এ তুচ্ছ, ক্ষতিহীন পার্থক্যও পরিসংখ্যানগতভাবে significant হয়; পার্থক্যের মাপ (D বা PSI) দেখুন এবং বাস্তবসম্মত threshold ঠিক করুন"
      - "সব feature সত্যিই মারাত্মকভাবে drift করেছে"
      - "বরং গড় ব্যবহার করতে হবে"
    explanation: পরিসংখ্যানগত significance মানেই বাস্তব গুরুত্ব নয়। D statistic বা PSI-এর মতো effect size ব্যবহার করুন, আপনার ব্যবসার জন্য বাছা threshold সহ।
  - question: একটি fraud মডেলের label আসে প্রতিটি লেনদেনের 60 দিন পরে (chargeback)। সেরা monitoring পরিকল্পনা কোনটি?
    options:
      - "60 দিন অপেক্ষা করুন, ততদিন কিছু নয়"
      - "আগাম সতর্কতা হিসেবে এখনই ইনপুট ও prediction drift দেখুন, prediction ID log করুন, আর পরে label জুড়ে আসল precision ও recall হিসাব করুন"
      - "সাবধানতার জন্য প্রতি ঘণ্টায় retrain করুন"
      - "মডেলের নিজের অনুমানকেই label ধরুন"
    explanation: drift সংকেত সাথে সাথে মেলে; আসল পারফরম্যান্সের জন্য label লাগে। দুটোই রাখুন, একটি prediction ID দিয়ে জুড়ে, যাতে দেরিতে আসা label মডেলের উত্তরের সাথে মেলানো যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু week 5 ও তার আগের সপ্তাহ দুটোই 0.25-এর উপরে। week 2-এর একক লাফটি উপেক্ষা করা হয়।
  - question: একটি upstream টিম তাদের service-এর নতুন সংস্করণ ছাড়ার পরদিন সকালে positive অনুমানের হার হঠাৎ দ্বিগুণ হলো। আগে কী দেখবেন?
    options:
      - "সাথে সাথে মডেল retrain করুন"
      - "মডেল যে feature পেল - একক, ফাঁকা মান ও নাম বদলানো field - আগের দিনের সাথে তুলনা"
      - "alert threshold বাড়ান"
      - "label না আসা পর্যন্ত কিছু নয়"
    explanation: release-এর সাথে মিলে যাওয়া হঠাৎ লাফ ভাঙা ইনপুটের ইঙ্গিত দেয়। নষ্ট ডেটায় retrain করলে মডেল bug-টাই শিখবে।
exercise:
  prompt: >
    service-health যাচাইটি ঠিক করুন। প্রতিটি 5 মিনিটের window-এর জন্য `<window> p95=<ms>ms errors=<rate>% -> OK` অথবা
    `-> ALERT (<reasons>)` প্রিন্ট করুন। **nearest-rank p95** ব্যবহার করুন (sort করে `ceil(0.95 * n) - 1` নম্বর element নিন),
    error rate = status >= 500 ওয়ালা রিকোয়েস্টের অংশ (`:.0%` দিয়ে format করা), আর কারণ `p95 latency` (p95 > 800 ms) ও
    `error rate` (rate > 2%) এই ক্রমে, `, ` দিয়ে জুড়ে। starter কোড alert দেয় **গড়** latency-তে এবং error উপেক্ষা করে, তাই
    সবকিছুকে OK বলে।
  hint: "p95(latencies) লিখুন: sorted লিস্ট, rank = math.ceil(0.95 * len(ordered)), ফেরত ordered[rank - 1]। error গুনুন sum(1 for _, s in reqs if s >= 500) দিয়ে, reasons লিস্ট বানান, আর rate format করুন f'{rate:.0%}' দিয়ে।"
---

## কেন এটা গুরুত্বপূর্ণ

deploy করা মডেল ভুল হয়ে গেলেও crash করে না। পৃথিবী যে ডেটা থেকে সে শিখেছিল তা থেকে সরে গেলেও সে একই আত্মবিশ্বাসে উত্তর দিতে
থাকে: দাম বাড়ে, প্রতিযোগী নতুন কিছু ছাড়ে, একটি sensor বদলানো হয়, upstream-এ একটি form field-এর নাম পাল্টায়। monitoring না
থাকলে প্রথম লক্ষণ সাধারণত মাস কয়েক পরে ব্যবসার কর্তার রাগী ফোন। monitoring নীরব ক্ষয়কে এমন alert-এ বদলায় যার উপর পদক্ষেপ
নেওয়া যায়, আর ML engineering পদের ইন্টারভিউতে এটি নিয়মিত বিষয়।

## সহজ ব্যাখ্যা

দ্রুততম থেকে ধীরতম সংকেত, এই চারটি স্তরে নজর রাখুন:

1. **Service health** - latency percentile (p50, p95, p99), error rate, throughput। গড় ধীর লেজটিকে লুকিয়ে ফেলে; p95/p99-এ alert
   দিন।
2. **Data drift** - ইনপুটের distribution P(X) বদলায়: তরুণ গ্রাহক বেশি, আয় বেশি। সাম্প্রতিক একটি window-এর প্রতিটি feature-কে
   একটি **reference** window-এর (সাধারণত training ডেটা) সাথে তুলনা করুন।
3. **Prediction drift** - মডেলের আউটপুটের distribution বদলায়: অনুমোদনের হার 30% থেকে লাফিয়ে 55%। হিসাব করা সস্তা এবং প্রায়ই
   প্রথম দৃশ্যমান লক্ষণ।
4. **Concept drift** - P(y | X) সম্পর্কটি বদলায়: একই প্রোফাইলের গ্রাহক এখন ভিন্ন আচরণ করে। শুধু **ground truth** (আসল label) এটি
   প্রকাশ করে, আর label প্রায়ই দেরিতে আসে: ঋণ default মাস কয়েক পরে, chargeback সপ্তাহ কয়েক পরে। ততদিন drift সংকেতই আপনার আগাম
   সতর্কতা।

drift মাপার দুটি প্রচলিত উপায়:

* **PSI (Population Stability Index)**: reference ডেটা থেকে স্থির করা প্রান্ত দিয়ে feature-টিকে bin-এ ভাগ করুন, দুই window-তেই
  প্রতি bin-এ row-এর অংশ বের করুন, তারপর `(cur - ref) x ln(cur / ref)` যোগ করুন। মোটা দাগের নিয়ম: 0.1-এর নিচে স্থিতিশীল,
  0.1-0.25 মাঝারি সরণ, 0.25-এর উপরে বড় সরণ। `ln(0)` এড়াতে ফাঁকা bin-এর অংশে খুব ছোট একটি epsilon বসান।
* **KS (Kolmogorov-Smirnov) statistic D**: দুটি cumulative distribution curve-এর মধ্যে সবচেয়ে বড় খাড়া ফাঁক, 0 (হুবহু এক) থেকে
  1 (কোনো মিল নেই)। `scipy.stats.ks_2samp` p-value-ও দেয়, কিন্তু বড় sample-এ প্রায় সবকিছুই "significant", তাই D-কে বাস্তবসম্মত
  threshold-এর সাথে বিচার করুন।

**Training-serving skew** আলাদা জিনিস: serving কোড feature গুলো ভিন্নভাবে হিসাব করায় (ভিন্ন একক, বাদ পড়া default, time zone,
training-এ ভবিষ্যতের তথ্য ব্যবহার করা কোনো feature) মডেল online-এ training-এর চেয়ে ভিন্ন feature দেখে। এটি প্রথম দিন থেকেই drift
হিসেবে দেখা দেয়। সমাধান হলো ভাগ করা feature কোড এবং মডেল ঠিক যে feature পেল তা log করা।

## বাস্তব জীবনের উপমা

জাহাজের ক্যাপ্টেন পাথরে ধাক্কা লাগার অপেক্ষা করেন না। ইঞ্জিনের gauge (latency, error) বলে জাহাজ চলছে কি না। সমুদ্র ও আবহাওয়ার
রিডিং (data drift) বলে পরিস্থিতি মানচিত্রের থেকে আলাদা কি না। কম্পাসের দিক (prediction drift) দেখায় জাহাজ ঘুরছে। পথ সঠিক ছিল কি
না তা প্রমাণ হয় কেবল বন্দরে পৌঁছালে (label), আর তা বেশ কিছুদিন দূরে - তাই ক্যাপ্টেন আগাম রিডিং দেখেই ব্যবস্থা নেন, এমন
threshold রেখে যাতে প্রতিটি ঢেউয়ে আতঙ্ক না হয়।

## ছবিতে ব্যাখ্যা

```text
 reference (training)        live window             signal              needs labels?
 -------------------         -----------             ------              -------------
 inputs X        ----------> inputs X         --> data drift (PSI, KS)        no
 predictions     ----------> predictions      --> prediction drift            no
 (X, y) pairs    ----------> (X, y) later     --> concept drift / accuracy    yes (often delayed)
 service         ----------> latency, errors  --> health (p95, error rate)    no

 KS statistic D = largest gap between the two cumulative curves (ages from the code example)
 age <=            20    25    30    35    40    45
 reference share  0.0   0.2   0.3   0.5   0.6   0.8
 live share       0.1   0.5   0.7   0.9   0.9   1.0
 gap              0.1   0.3   0.4   0.4   0.3   0.2    --> D = 0.4
```

## কোড উদাহরণ

আসল library দিয়ে (নিজের কম্পিউটারে চালান; `pip install "scipy>=1.13" "numpy>=2"`):

```python norun
import numpy as np
from scipy.stats import ks_2samp

edges = np.quantile(train["income"], [0.2, 0.4, 0.6, 0.8])           # fixed from the reference
ref_share = np.bincount(np.digitize(train["income"], edges), minlength=5) / len(train)
cur_share = np.bincount(np.digitize(live["income"], edges), minlength=5) / len(live)
ref_share, cur_share = np.clip(ref_share, 1e-4, None), np.clip(cur_share, 1e-4, None)
psi = np.sum((cur_share - ref_share) * np.log(cur_share / ref_share))
result = ks_2samp(train["age"], live["age"])
print(round(psi, 3), round(result.statistic, 3))
```

Evidently বা NannyML-এর মতো টুল এই যাচাইগুলোকে রিপোর্টে গুছিয়ে দেয়, আর latency ও error dashboard সাধারণত সামলায় Prometheus ও
Grafana। ভেতরের গণিত এত ছোট যে নিজেই লিখতে পারেন:

```python
import math
from bisect import bisect_right

def psi(expected_counts, actual_counts, eps=1e-4):
    e_total, a_total = sum(expected_counts), sum(actual_counts)
    score = 0.0
    for e, a in zip(expected_counts, actual_counts):
        pe = max(e / e_total, eps)
        pa = max(a / a_total, eps)
        score += (pa - pe) * math.log(pa / pe)
    return score

def ks_statistic(ref, cur):
    ref, cur = sorted(ref), sorted(cur)
    d = 0.0
    for x in sorted(set(ref + cur)):
        cdf_ref = bisect_right(ref, x) / len(ref)
        cdf_cur = bisect_right(cur, x) / len(cur)
        d = max(d, abs(cdf_ref - cdf_cur))
    return d

def verdict(score):
    if score < 0.1:
        return "stable"
    return "moderate shift" if score < 0.25 else "major shift"

# income bins (thousand taka): <20, 20-40, 40-60, 60-80, >=80
training = [120, 260, 340, 200, 80]
last_week = [115, 250, 345, 205, 85]
this_week = [60, 180, 330, 270, 160]
for name, live in [("last week", last_week), ("this week", this_week)]:
    s = psi(training, live)
    print(f"{name}: PSI={s:.3f} -> {verdict(s)}")

ages_train = [22, 25, 29, 31, 34, 38, 41, 45, 52, 60]
ages_live = [19, 21, 22, 24, 25, 27, 29, 33, 35, 44]
print("KS D =", round(ks_statistic(ages_train, ages_live), 2))
```

## ধাপে ধাপে বিশ্লেষণ

1. `psi` গণনাকে অংশে বদলায়, তাই ভিন্ন আকারের window তুলনা করা যায়। epsilon ফাঁকা bin থেকে `ln(0)` বা শূন্য দিয়ে ভাগ হওয়া
   ঠেকায়।
2. প্রতিটি bin যোগ করে `(cur - ref) x ln(cur / ref)`, যা কখনো ঋণাত্মক হয় না: দুটি গুণনীয়কের চিহ্ন সবসময় একই। যেকোনো দিকের বড়
   সরণ যোগ হতে থাকে।
3. গত সপ্তাহের আয়ের অংশ প্রায় নড়েনি (PSI 0.001)। এ সপ্তাহে উপরের bin গুলো অনেক বেড়েছে, PSI 0.148 - তদন্ত করার মতো মাঝারি
   সরণ, তবে এখনো জরুরি অবস্থা নয়।
4. `ks_statistic` প্রতিটি দেখা মান ধরে ধরে দুই sample-এর কত অংশ তার সমান বা নিচে তা তুলনা করে। এখানে সবচেয়ে বড় ফাঁক 0.4: live
   ব্যবহারকারীরা স্পষ্টতই তরুণ।
5. NumPy সংস্করণের bin প্রান্ত আসে **training** ডেটা থেকে এবং live ডেটায় সেগুলোই পুনরায় ব্যবহার হয়। প্রতি window-তে আলাদা প্রান্ত
   হিসাব করলে প্রতিটি window সমান দেখায় এবং সব drift লুকিয়ে যায় - monitoring-এর একটি ক্লাসিক bug।

সংকেতকে পদক্ষেপে পরিণত করা:

* **Alert threshold**: feature ও মডেল অনুযায়ী বাছুন, ন্যূনতম sample size রাখুন, আর alert fatigue এড়াতে একটি একক লাফের বদলে
  "পরপর দুই window" পছন্দ করুন। feature-কে গুরুত্ব অনুযায়ী ওজন দিন: অব্যবহৃত column-এর drift সবচেয়ে গুরুত্বপূর্ণ feature-এর drift-এর
  চেয়ে কম মাথাব্যথার।
* **Retraining trigger**: নির্ধারিত সূচিতে (সহজ, অনুমেয়), label এলে মাপা পারফরম্যান্স পতনে (সেরা সংকেত), অথবা টানা drift-এ (আগাম
  কিন্তু বেশি noisy)। retrain-এর আগে যাচাই করুন কারণটি কোনো ভাঙা upstream pipeline নয় তো - নষ্ট ডেটায় retrain করলে মডেল bug-টাই
  শেখে।
* **পরে যা যা লাগবে সব log করুন**: prediction ID, timestamp, মডেল version, হুবহু feature ও আউটপুট, যাতে দেরিতে আসা label জোড়া যায়
  এবং incident আবার চালিয়ে দেখা যায়।

## আরেকটি উদাহরণ

drift যাচাই হলো আগাম সতর্কতা। শেষমেশ label এলে আপনি **আসল** মান মাপতে পারেন - যদি prediction ID log করে থাকেন। এই fraud monitor
দেরিতে আসা chargeback label গুলোকে log করা অনুমানের সাথে জোড়ে এবং সপ্তাহ ধরে precision ও recall রিপোর্ট করে।

```python
predictions = [                      # logged when the model answered: (id, week, flagged)
    ("p01", 1, 1), ("p02", 1, 0), ("p03", 1, 1), ("p04", 1, 0), ("p05", 1, 0),
    ("p06", 2, 1), ("p07", 2, 0), ("p08", 2, 0), ("p09", 2, 1), ("p10", 2, 0),
    ("p11", 3, 0), ("p12", 3, 0), ("p13", 3, 1), ("p14", 3, 0), ("p15", 3, 0),
]
labels = {                           # arrive weeks later: id -> really fraud?
    "p01": 1, "p02": 0, "p03": 1, "p04": 0, "p05": 0,
    "p06": 1, "p07": 1, "p08": 0, "p09": 0, "p10": 0,
    "p11": 1, "p12": 1,
}

for week in (1, 2, 3):
    rows = [(pid, flag) for pid, w, flag in predictions if w == week]
    known = [(flag, labels[pid]) for pid, flag in rows if pid in labels]
    tp = sum(1 for f, y in known if f and y)
    fp = sum(1 for f, y in known if f and not y)
    fn = sum(1 for f, y in known if not f and y)
    precision = f"{tp / (tp + fp):.2f}" if tp + fp else "n/a"
    recall = f"{tp / (tp + fn):.2f}" if tp + fn else "n/a"
    print(f"week {week}: labelled {len(known)}/{len(rows)} "
          f"precision {precision} recall {recall}")
```

এখানে নতুন যা আছে:

* জোড়ার চাবি হলো prediction ID; এটি ছাড়া দেরিতে আসা label মডেলের উত্তরের সাথে মেলানো যায় না।
* week 1 নিখুঁত (`precision 1.00 recall 1.00`), week 2 নেমে যায় `0.50` ও `0.50`-এ।
* week 3 প্রিন্ট করে `labelled 2/5 precision n/a recall 0.00`। সবসময় দেখান কতগুলো label এসেছে: 5টির মধ্যে 2টি row থেকে পাওয়া
  সংখ্যা অস্থায়ী।
* আগে আসা label গুলো প্রায়ই এলোমেলো নমুনা নয় (রিপোর্ট করা fraud আগে আসে), তাই সপ্তাহগুলো তুলনা করুন শুধু সমান বয়সে।

## সাধারণ ভুলগুলো

* **শুধু accuracy monitor করা** - label দেরিতে এলে মাস কয়েক পরে জানবেন।
* **গড় latency-তে alert** - বিশটির একটি ধীর রিকোয়েস্ট গড়ে হারিয়ে যায়।
* **live ডেটায় bin প্রান্ত নতুন করে হিসাব করা** - প্রতিটি window নিখুঁত স্থিতিশীল দেখায়।
* **বিশাল sample-এ p-value বিশ্বাস করা** - সবই significant; D বা PSI বাস্তবসম্মত threshold সহ ব্যবহার করুন।
* **প্রতিটি drift-কে retrain-এর কারণ ধরা** - মৌসুমি বদল প্রত্যাশিত হতে পারে, আর pipeline bug-এর দরকার সমাধান, নতুন মডেল নয়।
* **কোনো reference snapshot না রাখা** - মডেলের সাথে training distribution কেউ save না করলে drift মাপা যায় না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এই লেসনের `psi` ও `ks_statistic` ফাংশন ব্যবহার করুন।

1. **হুবহু এক window।** `psi([50, 50], [500, 500])` কল করুন। *প্রত্যাশিত:* `0.0`, কারণ PSI গণনা নয়, অংশ তুলনা করে।
2. **কোনো মিল নেই।** `ks_statistic([1, 2, 3], [10, 11, 12])` কল করুন। *প্রত্যাশিত:* `1.0`।
3. **নতুন একটি alert নিয়ম।** `should_alert(scores)` লিখুন যা শুধু পরপর দুই সপ্তাহে PSI 0.25-এর উপরে থাকলে True দেয়, আর
   `[0.05, 0.31, 0.08, 0.27, 0.29]` ও `[0.3, 0.1, 0.3]` দিয়ে পরখ করুন। *প্রত্যাশিত:* প্রথমটির জন্য `True`, দ্বিতীয়টির জন্য
   `False`।

যে alert-এ কেউ কিছু করে না সেটি noise; প্রতিটির জন্য লিখে রাখুন সেটি বাজলে কে কী করবে।

## ছোট অ্যাসাইনমেন্ট

তারিখ column সহ যেকোনো ডেটাসেট নিয়ে একে একটি "training" মাস ও পরের চারটি "live" সপ্তাহে ভাগ করুন। সবচেয়ে গুরুত্বপূর্ণ তিনটি
feature-এর জন্য training মাসের প্রান্ত দিয়ে প্রতি সপ্তাহের PSI, আর আপনার মডেলের positive হারের prediction drift হিসাব করুন।
একটি ছোট monitoring spec লিখুন: কোন সংকেত, কোন threshold, alert-এর আগে পরপর কয়টি window, কে পাবে, আর প্রথম তদন্তের ধাপ কী।

## সারসংক্ষেপ

* service health, data drift, prediction drift এবং label এলে আসল পারফরম্যান্স monitor করুন।
* PSI reference প্রান্ত দিয়ে bin করা অংশ তুলনা করে; KS D হলো cumulative curve-দুটির সবচেয়ে বড় ফাঁক।
* Training-serving skew মানে online-এ feature ভিন্নভাবে হিসাব হচ্ছে; ভাগ করা কোড ও feature logging দিয়ে সারান।
* percentile এবং টানা, গুরুত্বপূর্ণ drift-এ alert দিন; নিশ্চিত হতে ও retraining শুরু করতে দেরিতে আসা label ব্যবহার করুন।
