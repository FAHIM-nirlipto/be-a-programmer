---
title: "Capacitor ও Inductor"
objectives:
  - "capacitor কীভাবে charge জমায় আর inductor কীভাবে magnetic field-এ শক্তি জমায় তা ব্যাখ্যা করা।"
  - "RC ও RL সার্কিটের time constant এবং যেকোনো মুহূর্তের voltage বা current হিসাব করা।"
  - "RC সার্কিট নির্দিষ্ট একটি voltage-এ পৌঁছাতে কত সময় নেয় বের করা।"
  - "current-এর pulse-এর সময় supply voltage স্থির রাখে এমন capacitor বাছা।"
quiz:
  - question: "10 kΩ resistor দিয়ে 47 µF capacitor charge হচ্ছে। time constant কত?"
    options: ["0.47 s", "4.7 s", "0.213 s", "47 s"]
    explanation: "tau = R x C = 10,000 x 0.000047 = 0.47 s। kilo-ohm গুণ microfarad দেয় millisecond: 10 x 47 = 470 ms।"
  - question: "switch বন্ধ (closed) করার ঠিক সেই মুহূর্তে capacitor-এর voltage-এর কী হয়?"
    options:
      - "এক লাফে supply voltage-এ চলে যায়"
      - "এক লাফে supply voltage-এর অর্ধেকে যায়"
      - "আগে যা ছিল তা-ই থাকে, তারপর বদলাতে শুরু করে"
      - "শূন্যে নেমে যায়"
    explanation: "voltage বদলাতে charge লাগে, আর charge বইতে সময় লাগে। current লাফাতে পারে, capacitor-এর voltage পারে না।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "প্রতি ধাপে 8 V পর্যন্ত বাকি পথের অর্ধেকটা পার হয়। charge হওয়ার রেখাও এমন: শুরুতে দ্রুত, তারপর ধীর।"
  - question: "দুটি 100 µF capacitor parallel-এ যুক্ত। মোট কত?"
    options: ["50 µF", "100 µF", "141 µF", "200 µF"]
    explanation: "parallel-এ plate-গুলো মিলে বড় একটা capacitor হয়ে যায়। resistor-এর ঠিক উল্টো। series-এ হতো 50 µF।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "E = C x V x V / 2 = 220 x 100 / 2 = 11,000 microjoule, অর্থাৎ 11 mJ।"
  - question: "relay-র coil-এর current হঠাৎ বন্ধ করা হলো। coil কী করে?"
    options:
      - "কিছুই না, কারণ তার নিজের কোনো voltage নেই"
      - "বড় একটা voltage বানিয়ে current চালু রাখার চেষ্টা করে"
      - "পরের বার চালু হওয়া পর্যন্ত শক্তিটা রেখে দেয়"
      - "current-এর দিক উল্টে দেয়"
    explanation: "inductor-এর current এক মুহূর্তে থামতে পারে না। যত তাড়াতাড়ি তাকে বদলাতে বাধ্য করা হয়, voltage তত বেশি হয়। একটা diode এই current-কে নিরাপদ পথ দেয়।"
  - question: "একটি electrolytic capacitor-এর গায়ে লেখা 100 µF, 16 V, আর এক পাশে একটা দাগ। কী মানতে হবে?"
    options:
      - "শুধু 100 µF, বাকিটা কারখানার জন্য তথ্য"
      - "ব্যবহারের আগে 16 V-এ charge করতে হবে"
      - "কখনো 16 V-এর উপরে নয়, আর minus দাগের পাশের পা যাবে কম voltage-এর দিকে"
      - "দাগটা plus বোঝায়"
    explanation: "voltage-টা একটা সীমা, আর এই ধরনের capacitor-এর polarity আছে। উল্টো লাগালে বা সীমা পেরোলে গরম হয়ে ফেটে যেতে পারে।"
exercise:
  prompt: >
    10 kΩ দিয়ে 5 V থেকে একটি 100 µF capacitor charge হচ্ছে, তাই time constant 1 সেকেন্ড। প্রোগ্রামটির 1, 2 ও 3 সেকেন্ড পরে
    capacitor-এর voltage প্রিন্ট করার কথা: `3.16`, `4.32` ও `4.75`। কিন্তু এটি প্রিন্ট করছে discharge হওয়ার রেখা। ঠিক করুন।
  hint: "exponential অংশটা হলো যেটুকু এখনো বাকি। capacitor-এ আছে supply voltage বিয়োগ সেই অংশ।"
---

## কেন এটা গুরুত্বপূর্ণ

এতক্ষণের সার্কিটগুলোর কোনো স্মৃতি ছিল না। supply বদলালে সেই মুহূর্তেই সব voltage বদলে যেত। capacitor আর inductor আলাদা: এরা শক্তি
জমায়, আর এখন কী করবে তা নির্ভর করে আগে কী ঘটেছে তার উপর। এভাবেই আমরা পাই delay, timer, filter আর স্থির supply voltage। board-এর
প্রায় প্রতিটি chip-এর পাশে ছোট একটা capacitor বসে থাকে। সেটা না থাকলে chip-এর নিজের current লাফ দিলেই chip restart হতে পারে, আর
software-এর দিক থেকে সেটা দেখায় এলোমেলো একটা crash-এর মতো। কারণটা যিনি জানেন, তিনি দশ মিনিটেই ধরে ফেলেন।

## সহজ ব্যাখ্যা

**Capacitor** হলো দুটি পরিবাহী plate, মাঝে অন্তরক। charge জমে plate-এ, সঙ্গে সঙ্গে voltage-ও বাড়ে। capacitance C বলে প্রতি volt-এ
কত charge ধরে। একক farad (F)। আসল যন্ত্রাংশ অনেক ছোট: µF (দশ লাখ ভাগের এক ভাগ), nF (একশ কোটি ভাগের এক ভাগ), pF।

```text
Q = C x V              charge          E = C x V x V / 2         stored energy
I = C x (change of V per second)       no change, no current
```

শেষ লাইন থেকে দুটি নিয়ম বেরোয়। capacitor-এর voltage **লাফাতে পারে না**। আর একবার charge হয়ে গেলে direct current আর বয় না: স্থির
DC-র কাছে এটা একটা ফাঁকের মতো।

resistor দিয়ে charge করলে শুরুতে current বড়। capacitor যত ভরে, resistor-এর ভাগে voltage তত কমে, গতিও তত কমে। গতিটা ঠিক করে
**time constant** τ (tau):

```text
tau = R x C            ohm x farad = second        kilo-ohm x microfarad = millisecond

charging     v(t) = V x (1 - e^(-t/tau))
discharging  v(t) = V x e^(-t/tau)
time to reach v      t = -tau x ln(1 - v/V)
```

এক τ পরে 63 %, 3 τ পরে 95 %, 5 τ পরে 99 %-এর বেশি। কাজের বেলায় এটাকেই পুরো ভরা ধরা হয়।

**Inductor** হলো তারের একটা coil। এটা শক্তি জমায় নিজের magnetic field-এ, আর এটা capacitor-এর আয়নার ছবি: এর *current* লাফাতে পারে
না। inductance L-এর একক henry (H)।

```text
V = L x (change of I per second)       E = L x I x I / 2
tau = L / R                            i(t) = V/R x (1 - e^(-t/tau))
```

স্থির DC-র কাছে inductor স্রেফ একটা তার। এর current হঠাৎ কেটে দিলে বড় একটা voltage তৈরি হয়, transistor নষ্ট করার মতো। relay আর
motor-এর ভেতরে coil থাকে, তাই তাদের একটা রক্ষাকারী diode লাগে। সেটা আসবে পরের এক লেসনে।

capacitor জোড়ার নিয়ম resistor-এর উল্টো: **parallel-এ যোগ হয়**, series-এ চলে 1/C-র নিয়ম।

**নিরাপত্তা।** supply চলে যাওয়ার পরেও capacitor charge ধরে রাখে। 5 V আর কয়েকশ µF-এ সেটা ক্ষতি করে না। কিন্তু ক্যামেরার flash আর
মেইন লাইনের adapter-এ বিপজ্জনক voltage জমে থাকে, তাই ওগুলো খুলবেন না। electrolytic capacitor-এর polarity ঠিক রাখতে হয়, আর
voltage rating হতে হয় দরকারের চেয়ে বেশি, যেমন 5 V-এ 10 V বা 16 V-এর একটা।

## বাস্তব জীবনের উপমা

Capacitor হলো ছাদের পানির ট্যাংক, ভরছে সরু পাইপে। শুরুতে পানি জোরে ঢোকে, আর ট্যাংকের পানি যত সরবরাহের উচ্চতার কাছে যায়, গতি তত
কমে। সরবরাহ একটু থামলেও ট্যাংক পানি দিয়ে যায়। Inductor হলো বোঝাই একটা রিকশা। চলতে শুরু করে ধীরে, আর একবার গড়ালে সঙ্গে সঙ্গে থামে
না। হঠাৎ আটকে দিলে জোর ঝাঁকুনি লাগে। সেই ঝাঁকুনিটাই voltage-এর spike।

## ছবিতে ব্যাখ্যা

```text
             switch      R 10k
   +5 V -----o  o------[======]----+---- v(t)
                                   |
                                 ----- +
                                 -----    C 100 uF
                                   |
                                  GND

   v
  5 V |- - - - - - - - - - - - - - - - - - - - -
      |                      *  95 %     *  99 %
      |            *  86 %
  3 V |     *  63 %
      |
      |  *
  0 V *------+------+--------+-----------+-----> t
      0    1 tau  2 tau    3 tau       5 tau
```

electrolytic capacitor-এর চিহ্ন একেক বইয়ে একেক রকম আঁকা হয়। আসল কথা plus চিহ্নটা: সেটা থাকে বেশি voltage-এর দিকে।

## কোড উদাহরণ

হাতে: 5 V, 10 kΩ, 100 µF।

```text
time constant    10 kilo-ohm x 100 uF = 1000 ms = 1 s
first current    5 V / 10 kilo-ohm = 0.5 mA          (empty capacitor, all voltage on R)
after 1 s        5 V x (1 - 0.3679) = 3.16 V
current then     (5 - 3.16) V / 10 kilo-ohm = 0.184 mA
time to 3.0 V    -1 s x ln(1 - 3/5) = -ln(0.4) = 0.916 s
energy when full 100 uF x 5 V x 5 V / 2 = 1250 uJ = 1.25 mJ
```

```python
import math

supply = 5.0
r = 10_000
c = 100e-6
tau = r * c

print(f"tau = {tau:.2f} s")
for n in range(6):
    t = n * tau
    v = supply * (1 - math.exp(-t / tau))
    i = (supply - v) / r
    print(f"{n} tau: {v:.2f} V {v / supply * 100:5.1f} % {i * 1000:.3f} mA")

t3 = -tau * math.log(1 - 3.0 / supply)
print(f"3.0 V after {t3:.3f} s")
print(f"energy when full: {0.5 * c * supply ** 2 * 1000:.2f} mJ")
```

## ধাপে ধাপে বিশ্লেষণ

1. `100e-6` মানে দশ লাখ ভাগের 100 ভাগ, অর্থাৎ farad-এ 100 µF। ohm আর farad নিলে ফল আসে সেকেন্ডে: `tau = 1.00 s`।
2. লুপ প্রতি time constant-এ একটা লাইন প্রিন্ট করে। 0 τ-তে capacitor-এ 0 V, আর current সবচেয়ে বেশি, 0.500 mA।
3. `1 tau: 3.16 V  63.2 % 0.184 mA`। voltage আর current একই জিনিসের দুই পিঠ: current সব সময় বাকি voltage ভাগ R।
4. পরের লাইনগুলোতে 86.5 %, 95.0 %, 98.2 % আর 99.3 %। প্রতি τ-তে বাকি অংশটা কমে 37 % হয়ে যায়।
5. `math.log` হলো natural logarithm, ln। এটা সূত্রটাকে উল্টে দেয়: `3.0 V after 0.916 s`। chip চালু হওয়ার আগে ছোট একটা অপেক্ষা
   এভাবেই ডিজাইন করা হয়।
6. শক্তি 1.25 mJ। প্রথম লেসনে টর্চ ব্যাটারি থেকে যে 486 J নিয়েছিল, তার সঙ্গে মিলিয়ে দেখুন: capacitor দ্রুত, কিন্তু ছোট।

## আরেকটি উদাহরণ

একটা radio module পাঠানোর সময় 1 ms ধরে 500 mA নেয়। supply 5 V, তবে তার আর ব্যাটারি মিলে ভেতরে 2 Ω। capacitor না থাকলে voltage
পড়ে 0.5 A × 2 Ω = 1 V, আর controller restart হয়ে যায়। module-এর পাশে একটা capacitor কতটা সাহায্য করে? এবার কোনো সূত্র নয়:
প্রোগ্রাম খুব ছোট ছোট ধাপে এগোয়, আর প্রতি ধাপে KCL প্রয়োগ করে।

```python
def lowest_voltage(c, supply=5.0, r=2.0):
    dt = 1e-6                    # step: one microsecond
    v = supply
    lowest = v
    for step in range(10_000):   # 10 ms in total
        load = 0.5 if step < 1000 else 0.0
        into_cap = (supply - v) / r - load
        v += into_cap / c * dt
        lowest = min(lowest, v)
    return lowest

for microfarad in (100, 1000, 4700):
    v = lowest_voltage(microfarad * 1e-6)
    print(f"{microfarad} uF: lowest {v:.2f} V, dip {5 - v:.2f} V")
```

এখানে নতুন যা আছে:

* `into_cap` হলো KCL: supply থেকে যা আসে, তা থেকে load যা নেয় সেটা বাদ দিলে বাকিটা যায় capacitor-এ। ঋণাত্মক হলে capacitor-ই
  দিচ্ছে।
* `v += into_cap / c * dt` হলো I = C × প্রতি সেকেন্ডের পরিবর্তন, পরিবর্তনের জন্য সাজিয়ে লেখা। `dt` ছোট হলে এই সহজ পদ্ধতিই যথেষ্ট
  নির্ভুল।
* আউটপুট `100 uF: lowest 4.01 V, dip 0.99 V`, তারপর 1000 µF-এ voltage নামে 0.39 V আর 4700 µF-এ 0.10 V।
* হাতে চটজলদি আন্দাজ: I × t / C = 0.5 A × 1 ms / 4700 µF = 0.106 V। এতে supply-র সাহায্যটা ধরা হয় না, তাই মান একটু বেশি আসে,
  আর ভুলটা নিরাপদ দিকেই থাকে।
* একই কৌশলে rectifier-এর output মসৃণ করা হয়, power supply-র লেসনে দেখবেন।

## সাধারণ ভুলগুলো

* **উপসর্গ হারিয়ে ফেলা।** 100 µF মানে 0.0001 F। C-তে 1000 গুণ ভুল মানে সময়েও 1000 গুণ ভুল।
* **resistor-এর মতো করে capacitor যোগ করা।** parallel-এ যোগ হয়; series-এ মোট মান কমে।
* **"এক τ পরেই ভরে গেছে।"** ভরেছে 63 %। পুরো ভরার জন্য 5 τ ধরুন।
* **charge আর discharge গুলিয়ে ফেলা।** t = 0 বসিয়ে সূত্রটা যাচাই করুন: charge হওয়ার সূত্রে 0 V আসতে হবে।
* **electrolytic capacitor উল্টো লাগানো।** গরম হয়ে ফেটে যেতে পারে। ব্যাটারি লাগানোর আগে দাগটা (minus) দেখুন।
* **supply-র চেয়ে বড় threshold।** 5 V-এর RC সার্কিট কোনো দিন 6 V-এ পৌঁছায় না, আর logarithm-ও কাজ করে না।
* **diode ছাড়া coil বন্ধ করা।** spike transistor-কে মেরে ফেলে, কখনো কখনো একশ বার চলার পরে গিয়ে।

## নিজে চেষ্টা করুন

1. **Time constant।** R = 4.7 kΩ, C = 10 µF। τ কত, আর কাজের হিসাবে পুরো ভরতে কত সময়? *প্রত্যাশিত:* `47 ms`, `235 ms`।
2. **Discharge।** 470 µF capacitor-এ আছে 5 V, আর তা 2.2 kΩ দিয়ে discharge হচ্ছে। 1 সেকেন্ড পরে voltage? *প্রত্যাশিত:* `1.90 V`।
3. **Coil।** relay-র একটা coil 100 mH ও 50 Ω, 5 V-এ লাগানো। শেষ current, τ, আর এক τ পরের current কত?
   *প্রত্যাশিত:* `100 mA`, `2 ms`, `63.2 mA`।

উত্তর নিয়ে সন্দেহ থাকলে t = 0 আর খুব বড় একটা সময় বসিয়ে সূত্রটা দেখুন। দুই প্রান্তেই ফলটা যুক্তিসঙ্গত হতে হবে।

## ছোট অ্যাসাইনমেন্ট

রাতের বাতির একটা delay ডিজাইন করুন: push button ছাড়লে 4.5 V-এ charge হওয়া 1000 µF capacitor একটা resistor দিয়ে discharge হয়, আর
1.5 V-এর নিচে নামলে বাতি নিভে যায়। delay হবে প্রায় 30 সেকেন্ড। resistor হিসাব করুন, সবচেয়ে কাছের E12 মান নিন, আর আসল delay বের
করুন। তারপর ধরুন capacitor-এর tolerance ±20 %, আর সবচেয়ে কম ও সবচেয়ে বেশি delay বলুন। পাঁচটি E12 resistor-এর জন্য টেবিল প্রিন্ট করে
এমন একটা প্রোগ্রাম লিখুন। ব্যাটারি দিয়ে বা simulator-এ সার্কিটটা বানান, আর ফোনে সময় মাপুন। মনে রাখবেন, আপনার voltmeter-ও একটা
load।

## সারসংক্ষেপ

* Capacitor: Q = C × V, এর voltage লাফাতে পারে না, স্থির DC-র কাছে এটা একটা ফাঁক।
* Inductor: এর current লাফাতে পারে না, স্থির DC-র কাছে এটা তার, আর হঠাৎ বন্ধ করলে voltage-এর spike আসে।
* τ = R × C বা L / R। এক τ পরে 63 %, পাঁচ τ পরে 99 %-এর বেশি।
* parallel capacitor যোগ হয়, resistor-এর উল্টো।
* load-এর কাছের capacitor ছোট pulse সামলে নেয়: voltage নামে ≈ I × t / C।
* polarity আর voltage rating দেখুন, আর flash ও মেইন লাইনের adapter বন্ধই রাখুন।
* এরপর supply নিজেই সারাক্ষণ বদলাবে: alternating current আর filter।
