---
title: "Performance Testing: Load এর ধরন, Percentile এবং SLA"
objectives:
  - load, stress, spike ও soak টেস্ট আলাদা করে চেনা এবং প্রশ্ন অনুযায়ী সঠিকটি বেছে নেওয়া।
  - response time এর percentile (p50, p95, p99) পড়া এবং গড় কেন বিভ্রান্ত করে তা ব্যাখ্যা করা।
  - throughput ও error rate হিসাব করা, এবং আসল ব্যবহারকারী মডেল করতে think time ব্যবহার করা।
  - একটি requirement কে pass/fail threshold সহ পরিমাপযোগ্য SLA তে রূপ দেওয়া।
  - JMeter, k6 ও Gatling কী করে এবং সাধারণত কোথায় bottleneck লুকিয়ে থাকে তা বর্ণনা করা।
quiz:
  - question: "আপনি জানতে চান, অনেক ঘণ্টা স্বাভাবিক traffic চলার পর API টি মেমরি leak করে কিংবা তার ডেটাবেস connection ফুরিয়ে ফেলে কি না। এটি কোন টেস্ট?"
    options: ["Spike টেস্ট", "Stress টেস্ট", "Soak (endurance) টেস্ট", "Smoke টেস্ট"]
    explanation: soak টেস্ট লম্বা সময় ধরে স্বাভাবিক, বাস্তবসম্মত load ধরে রাখে, যাতে ধীরে ধীরে বাড়া সমস্যা ধরা পড়ে, যেমন memory leak বা connection pool ফুরিয়ে যাওয়া।
  - question: এটি কী প্রিন্ট করে?
    explanation: একটি ধীর request গড়কে টেনে 400 ms এ তোলে, অথচ median (p50) 300 ms। গড় বণ্টনের আকৃতি লুকিয়ে ফেলে; percentile তা দেখায়।
  - question: "SLA বলছে \"p95 response time 800 ms এর নিচে\"। এর মানে কী?"
    options:
      - "গড় response 800 ms এর নিচে"
      - "অন্তত 95% request 800 ms এর কম সময়ে শেষ হয়েছে; সর্বোচ্চ 5% এর বেশি সময় নিতে পারে"
      - "প্রতি সেকেন্ডে 95টি request সার্ভ হয়"
      - "সবচেয়ে ধীর request 800 ms নিয়েছে"
    explanation: 95th percentile হলো সেই মান যার নিচে 95% পরিমাপ পড়ে। এটি প্রায় প্রত্যেক ব্যবহারকারীর অভিজ্ঞতা বর্ণনা করে, আবার অল্প কিছু outlier মেনেও নেয়।
  - question: 60 সেকেন্ডের একটি রানে 1200টি request হয়েছে, তার 18টি ব্যর্থ। এটি কী প্রিন্ট করে?
    explanation: throughput হলো request ভাগ সময়কাল (প্রতি সেকেন্ডে 20টি request); error rate হলো ব্যর্থ ভাগ মোট (1.5%)।
  - question: load script গুলো একটি virtual user এর request গুলোর মাঝে think time (বিরতি) কেন যোগ করে?
    options:
      - "টেস্ট তাড়াতাড়ি শেষ করতে"
      - "আসল ব্যবহারকারী ক্লিকের মাঝে পড়েন ও টাইপ করেন; বিরতি না থাকলে 100টি virtual user, 100 জন আসল মানুষের চেয়ে অনেক বেশি load তৈরি করে"
      - "HTTP তে think time বাধ্যতামূলক"
      - "ধীর response লুকাতে"
    explanation: প্রতিটি virtual user এর আচরণ হওয়া উচিত একজন মানুষের মতো। think time ছাড়া রিপোর্টের user সংখ্যা থেকে সেটি কতটা আসল traffic বোঝায় তা প্রায় কিছুই জানা যায় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: 20টি মান থাকলে p95 এর nearest rank হলো 19, তাই মানটি 900 ms। একমাত্র সবচেয়ে ধীর request, 3000 ms, 95th percentile এর উপরে পড়ে।
  - question: আপনি virtual user দ্বিগুণ করলেন। throughput একই রইল আর response time প্রায় দ্বিগুণ হলো। এটি কী বলে?
    options:
      - "সিস্টেম দ্রুততর হয়েছে"
      - "সিস্টেম তার capacity তে পৌঁছে গেছে এবং বাড়তি request গুলো একটি সীমিত resource এর জন্য queue তে অপেক্ষা করছে"
      - "এই সিস্টেমে performance testing সম্ভব নয়"
      - "error rate অবশ্যই শূন্য"
    explanation: বেশি load দিয়েও যখন বেশি কাজ শেষ হয় না, তখন বাড়তি সময়টা যায় অপেক্ষায়। ভরে যাওয়া resource টি খুঁজুন, যেমন CPU বা connection pool।
exercise:
  prompt: >
    পুরো রানের throughput সাময়িক থেমে যাওয়া লুকিয়ে ফেলতে পারে। `per_second(timestamps)` সম্পূর্ণ করুন যাতে এটি প্রতিটি
    পূর্ণ সেকেন্ডে শুরু হওয়া request এর সংখ্যা ফেরত দেয়, সেকেন্ড 0 থেকে শেষ যে সেকেন্ডে request আছে সেটি পর্যন্ত - শূন্য
    request ওয়ালা সেকেন্ডগুলোও সহ। timestamp গুলো টেস্ট শুরুর পর থেকে মিলিসেকেন্ডে।
  hint: "একটি timestamp এর bucket হলো t // 1000। max(timestamps) // 1000 + 1 দৈর্ঘ্যের শূন্যের একটি লিস্ট বানিয়ে সঠিক bucket টি বাড়ান।"
---

## কেন এটা গুরুত্বপূর্ণ

একজন tester এর জন্য যে feature ঠিকঠাক চলে, দশ হাজার শিক্ষার্থী একই মিনিটে পরীক্ষার ফলাফলের পেজ খুললে সেটি ভেঙে পড়তে পারে।
ধীর পেজ গ্রাহক হারায়, time-out আধা-শেষ অর্ডার নষ্ট করে, আর বছরের সবচেয়ে ব্যস্ত দিনে outage হলো সবচেয়ে দামী ধরনের বিপর্যয়।
functional টেস্ট উত্তর দেয় "এটি কি কাজ করে?"; performance টেস্ট উত্তর দেয় "আসল traffic এ এটি কি এখনো যথেষ্ট দ্রুত কাজ করে -
আর কোথায় গিয়ে ভাঙে?"। যে QA engineer রা load টেস্ট ডিজাইন করতে, তার সংখ্যাগুলো সৎভাবে পড়তে এবং bottleneck দেখিয়ে দিতে
পারেন, তাঁরা দুর্লভ ও মূল্যবান।

## সহজ ব্যাখ্যা

Performance testing মানে একটি টুল দিয়ে বাস্তবসম্মত traffic পাঠানো এবং সিস্টেম কীভাবে সাড়া দেয় তা মাপা। প্রধান ধরনগুলোর
পার্থক্য কেবল load এর *আকৃতিতে*:

```text
 users
   ^            LOAD: প্রত্যাশিত peak, স্থির রাখা        STRESS: না ভাঙা পর্যন্ত বাড়াতে থাকা
   |          ______________                                        /
   |         /              \                                   /
   |  ______/                \______                      /
   +----------------------------------> সময়         +-------------------> সময়

   ^   SPIKE: হঠাৎ লাফ, তারপর ফিরে আসা              SOAK: কয়েক ঘণ্টা স্বাভাবিক load
   |        |\                                       ______________________________
   |        | \                                     /
   |  ______|  \______                           __/
   +----------------------------------> সময়    +--------------------------------> সময়
```

* **Load টেস্ট** - প্রত্যাশিত peak (ধরুন প্রতি সেকেন্ডে 300টি request) আমরা কি আমাদের লক্ষ্যের মধ্যে সামলাতে পারি?
* **Stress টেস্ট** - ভাঙার বিন্দু কোথায়, সিস্টেম কীভাবে ব্যর্থ হয়, আর পরে কি সেরে ওঠে?
* **Spike টেস্ট** - কয়েক সেকেন্ডে traffic 20 থেকে 2000 ব্যবহারকারীতে লাফালে কী হয় (সেল শুরু হলো, ফলাফল প্রকাশ হলো)?
* **Soak (endurance) টেস্ট** - ঘণ্টার পর ঘণ্টায় কিছু কি খারাপ হতে থাকে: মেমরি, ডিস্ক, connection pool?

যে সংখ্যাগুলো আপনি রিপোর্ট করেন:

* প্রতি request এর **response time (latency)**, সারসংক্ষেপ করা হয় **percentile** এ। p50 (median) হলো সাধারণ request, p95 মানে
  95% request অন্তত এতটা দ্রুত ছিল, p99 দেখায় ধীর লেজটি। গড় হিসাব করা সহজ, কিন্তু অল্প কয়েকটি খুব ধীর বা খুব দ্রুত request
  সহজেই একে বিকৃত করে।
* **Throughput** - প্রতি সেকেন্ডে সম্পন্ন request (বা business transaction)।
* **Error rate** - ব্যর্থ request ভাগ মোট request, শতাংশে। timeout ও 5xx গণনায় আসে; 4xx গণনায় আসবে কি না তা scenario র উপর
  নির্ভর করে।
* **Concurrency** - একই সময়ে সক্রিয় virtual user। প্রতিটি virtual user ধাপের মাঝে **think time** অপেক্ষা করে, পেজ পড়ছেন এমন
  একজন মানুষের মতো। একটি কাজের নিয়ম (Little's Law): users = throughput x (response time + think time)। তাই 1 s response ও
  4 s think time সহ 200 ব্যবহারকারী প্রতি সেকেন্ডে প্রায় 200 / 5 = 40টি request তৈরি করে।

**SLA** (বা তার অভ্যন্তরীণ রূপ SLO) "যথেষ্ট দ্রুত" কে সংখ্যায় রূপ দেয়: "300 req/s এ p95 800 ms এর নিচে, p99 2 s এর নিচে এবং
error rate 1% এর নিচে"। এমন লক্ষ্য না থাকলে load টেস্ট গ্রাফ দেয়, কিন্তু কোনো রায় দেয় না।

## বাস্তব জীবনের উপমা

একটি সুপারশপের checkout কাউন্টার কল্পনা করুন। load টেস্ট হলো সাধারণ একটি শুক্রবার সন্ধ্যা। stress টেস্টে লাইন দরজা পর্যন্ত না
পৌঁছানো অবধি ক্রেতা ঢোকাতেই থাকা হয়। spike টেস্ট হলো চল্লিশ জন পর্যটক ভর্তি বাস একবারে এসে পড়ার মুহূর্ত। soak টেস্ট হলো
24 ঘণ্টা খোলা রেখে দেখা ক্যাশিয়ার, রসিদ প্রিন্টার, না ক্যাশ ড্রয়ার - কে আগে হাল ছাড়ে। গড় অপেক্ষার সময় ভালো দেখাতে পারে,
অথচ নষ্ট scanner ওয়ালা একটি লাইনে 5% ক্রেতা বিশ মিনিট দাঁড়িয়ে থাকেন - ওই 5% ই আপনার p95।

## কোড উদাহরণ

নিচের প্রোগ্রামটি 10 সেকেন্ডে রেকর্ড করা 20টি request এর একটি ছোট রানের সারসংক্ষেপ করে। এটি **nearest-rank** পদ্ধতিতে
percentile বের করে: মানগুলো sort করুন, rank = ceil(p / 100 x n), সেই rank (1 থেকে গোনা) এর মানটি নিন।

```python
import math

# (status, latency_ms) recorded during a 10-second test
samples = [
    (200, 120), (200, 135), (200, 110), (200, 640), (200, 150),
    (200, 140), (500, 30), (200, 125), (200, 2300), (200, 160),
    (200, 145), (200, 130), (200, 118), (200, 175), (200, 990),
    (200, 128), (200, 133), (503, 25), (200, 142), (200, 155),
]
DURATION_S = 10


def percentile(values, p):
    ordered = sorted(values)
    rank = math.ceil(p * len(ordered) / 100)      # nearest-rank method
    return ordered[max(rank, 1) - 1]


ok = [ms for status, ms in samples if status < 400]
error_rate = (len(samples) - len(ok)) * 100 / len(samples)

print(f"requests: {len(samples)}, throughput: {len(samples) / DURATION_S:.1f} req/s")
print(f"error rate: {error_rate:.1f}%")
print(f"average: {sum(ok) / len(ok):.0f} ms")
for p in (50, 95, 99):
    print(f"p{p}: {percentile(ok, p)} ms")

sla = {"p95_ms": 1000, "error_rate_pct": 1.0}
passed = percentile(ok, 95) <= sla["p95_ms"] and error_rate <= sla["error_rate_pct"]
print("SLA:", "PASS" if passed else "FAIL")
```

একই ধরনের টেস্ট **k6** এর জন্য লেখা (JavaScript script, `k6 run -e BASE_URL=... load.js` দিয়ে চলে)। এতে k6 টুল লাগে, তাই এটি
এখানে চলে না:

```javascript norun
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "1m", target: 50 },  // ramp up to 50 virtual users
    { duration: "3m", target: 50 },  // hold
    { duration: "1m", target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_duration: ["p(95)<800", "p(99)<2000"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/students?page=0&size=20`);
  check(res, { "status is 200": (r) => r.status === 200 });
  sleep(1 + Math.random() * 2); // think time: 1-3 seconds
}
```

## ধাপে ধাপে বিশ্লেষণ

1. error গুলো (500 ও 503) আগে আলাদা করা হয়। এরা প্রায়ই খুব দ্রুত ফেরে এবং latency কে *ভালো* দেখাত, তাই percentile শুধু সফল
   response দিয়ে হিসাব হয়, আর error আলাদা সংখ্যা হিসেবে রিপোর্ট হয়।
2. throughput হলো 20 request / 10 s = 2.0 req/s; error rate 2 / 20 = 10.0%।
3. 18টি সফল request এর গড় 333 ms - শুনতে গ্রহণযোগ্য।
4. percentile আসল গল্পটি বলে: p50 140 ms (বেশিরভাগ ব্যবহারকারী ভালো আছেন), কিন্তু p95 ও p99 2300 ms। 18টি মানে
   rank ceil(0.95 x 18) = 18, অর্থাৎ সবচেয়ে ধীর request টি। ছোট sample এ উঁচু percentile লাফালাফি করে, তাই আসল রানে হাজার
   হাজার request সংগ্রহ করা হয়।
5. SLA যাচাই error rate ও p95 দুটোতেই ব্যর্থ। গ্রাফ দেখে অনুভূতি নয়, কোডে লেখা রায়ই একটি pipeline কে ধীর release আটকাতে দেয়।
6. k6 এ `stages` load এর আকৃতি দেয় (এখানে load টেস্ট), `thresholds` হলো SLA, আর কোনো threshold ব্যর্থ হলে k6 non-zero code
   দিয়ে বের হয় - তাই CI এর উপর gate করতে পারে। `check` রান না থামিয়ে একটি functional assertion টুকে রাখে, আর `sleep` হলো
   think time।

**টুলগুলোর পরিচয়।** **Apache JMeter** (Java) GUI তে test plan বানায় (thread group, sampler, timer, assertion) এবং CI তে
`jmeter -n -t plan.jmx -l results.jtl -e -o report/` দিয়ে headless চালায়। **k6** দ্রুত Go engine এর উপর JavaScript script চালায়
এবং threshold এর প্রথম শ্রেণির সমর্থন দেয়। **Gatling** এ simulation লেখা হয় Java, Kotlin বা Scala তে, আর এটি বিস্তারিত HTML
রিপোর্ট দেয়। **Locust** একই কাজ করে পাইথনে। সবাই একই metric মাপে; আপনার টিম যেটি রক্ষণাবেক্ষণ করতে পারবে সেটি বেছে নিন।

**Bottleneck খোঁজা।** load টুল কেবল *উপসর্গ* দেখায়। টেস্ট চলার সময় সিস্টেমটি পর্যবেক্ষণ করুন: প্রতিটি service এর CPU ও মেমরি,
garbage collection এর বিরতি, ডেটাবেসের slow query log ও lock, connection pool ও thread pool এর ব্যবহার, এবং বাইরের service এ
করা কল। throughput স্থির থেকে latency বাড়তে থাকলে সাধারণত বোঝায় request গুলো একটি সীমিত resource এর জন্য queue তে আছে।

## আরেকটি উদাহরণ

একটি টিম একই scenario পাঁচ ধাপে চালায়, প্রতিবার virtual user দ্বিগুণ করে, সিস্টেম কোথায় গিয়ে আর পারে না তা খুঁজতে। SLA হলো
p95 সর্বোচ্চ 800 ms এবং error সর্বোচ্চ 1%।

```python
# (virtual users, requests completed in 60 s, p95 in ms, failed requests)
steps = [
    (50, 1500, 220, 0),
    (100, 3000, 240, 2),
    (200, 5900, 390, 12),
    (400, 6100, 1900, 95),
    (800, 6000, 4800, 720),
]

previous = 0
knee = None
print("users  req/s   p95  errors  verdict")
for users, requests, p95, failed in steps:
    rps = requests / 60
    error_rate = failed * 100 / requests
    verdict = "ok" if p95 <= 800 and error_rate <= 1 else "SLA broken"
    if knee is None and previous and rps - previous < previous * 0.10:
        knee = users
    print(f"{users:5} {rps:6.1f} {p95:5} {error_rate:6.1f}%  {verdict}")
    previous = rps
print("throughput stopped growing at", knee, "users")
```

এখানে নতুন যা আছে:

* **Step load** একটি রান বিচার না করে কয়েকটি load level এর তুলনা করে।
* প্রথম তিনটি সারি `ok` (25.0, 50.0 ও 98.3 req/s)। 400 ও 800 user এ রায় `SLA broken`।
* throughput প্রায় 100 req/s এ উঠে সেখানেই আটকে থাকে, অথচ p95 390 ms থেকে লাফিয়ে 1900 ms হয়: request গুলো queue তে জমছে।
  শেষ লাইনটি `throughput stopped growing at 400 users`।
* capacity হিসেবে রিপোর্ট করতে হবে সেই শেষ level টি যা SLA পূরণ করেছে (200 user, প্রায় 98 req/s), টুল যত বড় সংখ্যা পাঠাতে
  পেরেছে তা নয়।

## সাধারণ ভুলগুলো

* **শুধু গড় রিপোর্ট করা।** সবসময় percentile, error rate এবং কোন load level এ মাপা হয়েছে তা দিন।
* **think time ও ramp-up না থাকা**, ফলে 100 virtual user 10,000 আসল মানুষের মতো আচরণ করে এবং টেস্ট ভুল জিনিস মাপে।
* **খুব ছোট environment টেস্ট করে** (একটি ছোট container, ফাঁকা ডেটাবেস) production এর সংখ্যা দেওয়ার প্রতিশ্রুতি। বাস্তবসম্মত
  ডেটার পরিমাণ ও production এর মতো setup ব্যবহার করুন, অথবা সীমাবদ্ধতাগুলো স্পষ্ট বলুন।
* **load generator নিজেই bottleneck।** JMeter চালানো মেশিন যদি 100% CPU তে থাকে, সংখ্যাগুলো সেই মেশিনের বর্ণনা, পরীক্ষাধীন
  সিস্টেমের নয়।
* **অনুমতি ছাড়া production বা shared environment এ load টেস্ট।** সময়, পরিধি ও থামানোর বাটন নিয়ে আগে একমত হোন।
* **latency ভালো বলে error উপেক্ষা করা।** দ্রুত failure ও failure ই।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **Nearest rank।** কোড উদাহরণের পদ্ধতিতে `10, 20, 30, ... 100` এই দশটি মানের p90 বের করুন। *প্রত্যাশিত:* `90`।
2. **Little's Law।** 500 ব্যবহারকারী, 0.5 s response time ও 4.5 s think time এ প্রতি সেকেন্ডে কতটি request হয়?
   *প্রত্যাশিত:* `100`।
3. **কড়া SLA।** উপরের আরেকটি উদাহরণে p95 এর সীমা 300 ms করুন। *প্রত্যাশিত:* 200 user এর সারিতে এখন `SLA broken`, আর শেষ
   লাইনটি বদলায় না।

রান করার আগেই লক্ষ্য লিখে রাখুন, যাতে সংখ্যাগুলো আপনাকে নরম কোনো লক্ষ্যে রাজি করাতে না পারে।

## ছোট অ্যাসাইনমেন্ট

একটি starter backend এর একটি endpoint বেছে নিন (যেমন `GET /api/students?page=0&size=20`)। এক অনুচ্ছেদের একটি test plan লিখুন:
কোন ধরনের টেস্ট, লক্ষ্য load, সময়কাল, think time এবং p95, p99 ও error rate এর threshold সহ একটি SLA। k6 বা JMeter script লিখে
নিজের মেশিনে 2 মিনিটের load টেস্ট চালান এবং p50, p95, p99, throughput ও error rate রিপোর্ট করুন। তারপর user দ্বিগুণ করে কী
বদলাল এবং আপনার মতে bottleneck কোথায় তা বর্ণনা করুন।

## সারসংক্ষেপ

* load, stress, spike ও soak টেস্ট traffic এর আকৃতি ও সময়কালে আলাদা, এবং ভিন্ন ভিন্ন প্রশ্নের উত্তর দেয়।
* percentile (p50, p95, p99), throughput ও error rate একসাথে রিপোর্ট করুন; শুধু গড় বিভ্রান্ত করে।
* think time ও ramp-up virtual user দের আসল মানুষের মতো আচরণ করায়।
* SLA "যথেষ্ট দ্রুত" কে এমন threshold এ রূপ দেয় যা একটি script - এবং CI pipeline - পাস বা ফেল করতে পারে।
* JMeter, k6, Gatling ও Locust একই জিনিস মাপে; সিস্টেম পর্যবেক্ষণ করেই bottleneck পাওয়া যায়।
