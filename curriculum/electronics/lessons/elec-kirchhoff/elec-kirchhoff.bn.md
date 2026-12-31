---
title: "Kirchhoff-এর সূত্র ও সার্কিট বিশ্লেষণ"
objectives:
  - "ঠিক চিহ্ন (sign) রেখে node-এ current-এর সূত্র আর লুপে voltage-এর সূত্র প্রয়োগ করা।"
  - "একটি সমীকরণ দিয়ে অজানা node voltage বের করা এবং ঋণাত্মক current-এর মানে বোঝা।"
  - "দুই source-এর সার্কিটকে superposition দিয়ে ভাগ করে হিসাব করা।"
  - "একটি সার্কিটের জায়গায় তার Thevenin equivalent বসানো এবং যেকোনো load-এ voltage কত হবে বলা।"
quiz:
  - question: "একটি node-এ 5 mA আর 3 mA ঢুকছে। একটি শাখা দিয়ে 6 mA বেরোচ্ছে। চতুর্থ শাখায় কী হচ্ছে?"
    options: ["2 mA ঢুকছে", "2 mA বেরোচ্ছে", "8 mA বেরোচ্ছে", "14 mA বেরোচ্ছে"]
    explanation: "মোট 8 mA ঢুকছে, তাই 8 mA-ই বেরোতে হবে। 6 mA বেরোচ্ছেই, বাকি থাকে 2 mA।"
  - question: "9 V ব্যাটারি আর তিনটি resistor-এর একটি লুপে দুটিতে মাপলেন 3.5 V ও 2.0 V। তৃতীয়টিতে কত?"
    options: ["5.5 V", "9 V", "14.5 V", "3.5 V"]
    explanation: "লুপ ঘুরে সব voltage যোগ করলে শূন্য হয়, তাই তিনটি resistor মিলে 9 V ভাগ করে নেয়। 9 - 3.5 - 2.0 = 3.5 V।"
  - question: "দুটি supply resistor দিয়ে একটি node-এ যুক্ত, আর তৃতীয় একটি resistor ground-এ গেছে। এটি কী প্রিন্ট করে?"
    explanation: "node voltage হলো V/R-এর যোগফল ভাগ 1/R-এর যোগফল: (10 + 0 + 5) / 3 = 5 V।"
  - question: "ধরে নিয়েছিলেন current A থেকে B-তে যায়, আর হিসাবে এল -2 mA। এর মানে কী?"
    options:
      - "হিসাব ভুল, আবার করতে হবে"
      - "B থেকে A-তে 2 mA যাচ্ছে"
      - "কোনো current বইছে না"
      - "resistor-টির resistance ঋণাত্মক"
    explanation: "চিহ্নটা শুধু বলে, আপনার আঁকা তীর আসল দিকের উল্টো। মান ঠিকই আছে, নতুন করে শুরু করতে হবে না।"
  - question: "superposition-এ একবারে একটি source ধরা হয়। বাকি ideal voltage source-গুলোর কী করবেন?"
    options:
      - "সেগুলোর জায়গায় একটা তার (0 V) বসাব"
      - "খুলে ফেলে জায়গাটা ফাঁকা রাখব"
      - "সেখানে খুব বড় একটা resistor বসাব"
      - "রেখে দেব, শুধু voltage অর্ধেক করব"
    explanation: "0 V করা voltage source-এর দুই মাথায় একই voltage থাকে, ঠিক তারের মতো। ফাঁকা রাখার নিয়মটা current source-এর জন্য।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "load-সহ Thevenin source আসলে একটা voltage divider: 6 x 200/400 = 3 V আর 6 x 1000/1200 = 5 V।"
  - question: "উপরে 10 kΩ আর নিচে 10 kΩ-এর একটি divider-এর Thevenin resistance কত?"
    options: ["20 kΩ", "10 kΩ", "0 Ω", "5 kΩ"]
    explanation: "supply-র জায়গায় তার বসালে দুটি resistor-ই output থেকে ground-এ যায়। অর্থাৎ তারা parallel-এ, 5 kΩ।"
exercise:
  prompt: >
    একটি node-এ 1 kΩ দিয়ে 9 V আর 2 kΩ দিয়ে 6 V যুক্ত। একটি 1 kΩ resistor গেছে ground-এ। প্রোগ্রামটির node voltage আর node-এ
    ঢোকা সব current-এর যোগফল প্রিন্ট করার কথা: `4.80 V` ও `0.00 mA`। তৃতীয় current-টির চিহ্ন ভুল। ঠিক করুন।
  hint: "প্রতিটি current ধরুন \"node-এর ভেতরে ঢুকছে\"। তৃতীয় resistor দিয়ে সেটা আসে 0 V থেকে, তাই (0 - v) / 1।"
---

## কেন এটা গুরুত্বপূর্ণ

একটা সার্কিটে দ্বিতীয় একটা supply বসান, কিংবা দুটি divider-এর মাঝখানে আড়াআড়ি একটা resistor দিন, দেখবেন "series" আর "parallel"
দিয়ে আর চলছে না। ছোট করার মতো কিছু থাকেই না। তবু দুটি সহজ নিয়ম কাজ করে যায়: টর্চ থেকে কম্পিউটারের board, সব সার্কিটেই এগুলো
খাটে, আর circuit simulator গড়াও এগুলোর উপর। ত্রুটি খুঁজতেও এর চেয়ে ভালো হাতিয়ার নেই। মাপা তিনটি current যোগে না মিললে হয় কোনো
মাপ ভুল, নয়তো এমন একটা পথ আছে যার কথা আপনি জানেন না। আর Thevenin দিয়ে জটিল একটা বাক্সকেও মাত্র দুটি সংখ্যায় বর্ণনা করা যায়।

## সহজ ব্যাখ্যা

**Kirchhoff-এর current সূত্র (KCL)।** একটা node-এ যা ঢোকে, তা-ই বেরোয়। **Node** হলো যন্ত্রাংশগুলোর মিলনবিন্দু, সঙ্গে সেই বিন্দুর
সব তার। charge সেখানে জমে থাকে না।

```text
sum of all currents into a node = 0        (a current that flows out counts as negative)
```

**Kirchhoff-এর voltage সূত্র (KVL)।** যেকোনো বন্ধ লুপ ধরে একবার ঘুরে আসুন আর voltage যোগ করতে থাকুন, উঠলে যোগ, নামলে বিয়োগ। শুরুর
জায়গায় ফিরলে যোগফল শূন্য।

```text
sum of all voltages around a loop = 0
```

**Node analysis** KCL-কে একটা রেসিপি বানিয়ে দেয়:

1. একটা node-কে ground ধরুন, 0 V।
2. বাকি প্রতিটি অজানা node-এর voltage-এর একটা নাম দিন।
3. node-এ ঢোকা প্রতিটি current লিখুন এভাবে: (অন্য মাথার voltage − node voltage) / R।
4. যোগফল শূন্য ধরে সমাধান করুন।

আসল দিক আগে থেকে জানার দরকার নেই। ফল ঋণাত্মক হলে সেই current উল্টো দিকে যাচ্ছে।

**Superposition।** resistor আর একাধিক source-এর সার্কিটে প্রতিটি source একা কী করে তা আলাদা হিসাব করে ফলগুলো যোগ করুন। "বন্ধ করা"
voltage source মানে একটা তার। নিয়মটা voltage আর current-এর জন্য খাটে, কিন্তু power-এর জন্য *খাটে না*।

**Thevenin-এর উপপাদ্য।** source আর resistor দিয়ে গড়া, দুই মাথাওয়ালা যেকোনো সার্কিট বাইরে থেকে দেখলে একটা voltage source আর তার
সঙ্গে series-এ একটা resistor-এর মতোই আচরণ করে:

```text
Vth = voltage at the open terminals (no load)
Rth = resistance seen from the terminals, voltage sources replaced by wires
      or by measurement:  Rth = (Vth - Vload) / Iload
```

## বাস্তব জীবনের উপমা

KCL হলো এমন এক রাস্তার মোড় যেখানে গাড়ি দাঁড়ানো মানা: মিনিটে যত গাড়ি ঢোকে, ততই বেরোয়। KVL হলো পাহাড়ে হাঁটা। যে পথেই যান, নিজের
দরজায় ফিরলে চড়াই আর উতরাই কাটাকাটি হয়ে যায়। Superposition হলো একই ট্যাংকে দুজনের পানি আনা: একেকজনের বালতি আলাদা গুনে যোগ
করুন। আর Thevenin হলো সেই দোকানদার, যিনি আপনার কারখানা কীভাবে চলে তা নিয়ে মাথা ঘামান না। তিনি জানেন order না দিলে আপনার দাম
কত, আর বেশি order দিলে অবস্থা কতটা খারাপ হয়।

## ছবিতে ব্যাখ্যা

দুটি supply, ভাগের একটা resistor। এখানে এমন কোনো resistor-জোড়া নেই যেটা পুরোপুরি series বা parallel:

```text
              R1 1k        A        R2 2k
        +----[=====]-------+-------[=====]----+
        |      ---> I1     |      I2 <---     |
      + |                 [ ]                 | +
     V1 9 V            R3 [ ] 1k            V2 6 V
      - |                  | I3 (down)        | -
        |                  |                  |
        +------------------+------------------+
                          GND
```

তিনটি লুপ: বাঁয়ের (V1, R1, R3), ডানের (V2, R2, R3) আর বাইরের (V1, R1, R2, V2)। প্রতিটিতে যোগফল শূন্য হতেই হবে।

Thevenin equivalent অনেক ছোট একটা ছবি, অথচ দুই মাথায় আচরণ একই:

```text
   +9 V ---[ 10k ]---+--- out            4.5 V ---[ 5k ]--- out
                     |            ==>
                  [ 10k ]
                     |
                    GND
```

## কোড উদাহরণ

হাতে, kilo-ohm আর milliampere-এ। সব current ধরা হয়েছে R3 resistor-এর দিকে:

```text
KCL at A         (9 - VA)/1 + (6 - VA)/2 - VA/1 = 0
expand           9 - VA + 3 - 0.5 VA - VA = 0
collect          12 = 2.5 VA
result           VA = 4.8 V
currents         I1 = (9 - 4.8)/1 = 4.2 mA    I2 = (6 - 4.8)/2 = 0.6 mA    I3 = 4.8/1 = 4.8 mA
KCL check        4.2 + 0.6 = 4.8 mA
KVL left loop    9 - 4.2 x 1 - 4.8 = 0
KVL right loop   6 - 0.6 x 2 - 4.8 = 0
```

superposition-এ একই voltage আসে দুই ভাগে:

```text
only V1 (V2 a wire)    R2 || R3 = 0.6667 k     9 x 0.6667 / 1.6667 = 3.6 V
only V2 (V1 a wire)    R1 || R3 = 0.5 k        6 x 0.5 / 2.5       = 1.2 V
together               3.6 + 1.2 = 4.8 V
```

```python
def node_voltage(branches):
    """branches: list of (volts at the far end, kilo-ohm)"""
    top = sum(volts / kohm for volts, kohm in branches)
    bottom = sum(1 / kohm for volts, kohm in branches)
    return top / bottom

circuit = [(9, 1), (6, 2), (0, 1)]
va = node_voltage(circuit)
print(f"VA = {va:.2f} V")
for volts, kohm in circuit:
    print(f"  from {volts} V: {(volts - va) / kohm:+.2f} mA")

only_v1 = node_voltage([(9, 1), (0, 2), (0, 1)])
only_v2 = node_voltage([(0, 1), (6, 2), (0, 1)])
print(f"superposition: {only_v1:.2f} + {only_v2:.2f} = {only_v1 + only_v2:.2f} V")

only_v2_low = node_voltage([(9, 1), (3, 2), (0, 1)])
print(f"V2 = 3 V: VA = {only_v2_low:.2f} V, I2 = {(3 - only_v2_low) / 2:+.2f} mA")
```

## ধাপে ধাপে বিশ্লেষণ

1. node-এর সমীকরণ থেকে voltage বের করলে সব সময় একই চেহারা আসে: V/R-এর যোগফল ভাগ 1/R-এর যোগফল। `node_voltage` ফাংশন ঠিক
   এটাই করে। ground হলো 0 V-এর একটা শাখা।
2. প্রথম আউটপুট `VA = 4.80 V`।
3. `(volts - va) / kohm` হলো node-এ *ঢোকা* current। প্রোগ্রাম প্রিন্ট করে +4.20, +0.60 আর −4.80 mA। বিয়োগ চিহ্ন বলে, R3-এর
   current node থেকে বেরোচ্ছে। তিনটির যোগফল শূন্য।
4. superposition-এ বন্ধ করা source তার শাখায় 0 V হয়ে যায়। শাখার resistor থেকেই যায়। আউটপুট:
   `superposition: 3.60 + 1.20 = 4.80 V`।
5. শেষ লাইনে V2 নামিয়ে 3 V করা হয়েছে। এখন VA 4.20 V, V2-র চেয়ে বেশি, আর `I2 = -0.60 mA`: current দ্বিতীয় supply-র *ভেতরে*
   ঢুকছে। সেখানে ব্যাটারি থাকলে আপনি সেটা charge করছেন, আর সাধারণ AA cell charge করা একদম মানা। এই সার্কিট simulator-এ চালিয়ে
   দেখুন।

## আরেকটি উদাহরণ

**Bridge** হলো পাশাপাশি দুটি divider। তাদের মাঝের দুই বিন্দুর পার্থক্যে খুব ছোট বদলও ধরা পড়ে। ওজন মাপার যন্ত্র আর চাপের সেন্সর
এভাবেই কাজ করে। একটা meter বা amplifier-এর input দুই বিন্দুকে জুড়ে দিলে অজানা node হয় দুটি, সমীকরণও দুটি।

```python
# 5 V bridge, values in kilo-ohm
r1, r2 = 1.0, 1.0      # left:  top, bottom, node A between them
r3, r4 = 1.0, 1.2      # right: top, sensor, node B between them
rm = 10.0              # meter between A and B
supply = 5.0

# KCL at A:  a11*VA + a12*VB = b1        KCL at B:  a21*VA + a22*VB = b2
a11 = 1 / r1 + 1 / r2 + 1 / rm
a12 = a21 = -1 / rm
a22 = 1 / r3 + 1 / r4 + 1 / rm
b1 = supply / r1
b2 = supply / r3

det = a11 * a22 - a12 * a21
va = (b1 * a22 - a12 * b2) / det
vb = (a11 * b2 - b1 * a21) / det

print(f"VA = {va:.3f} V, VB = {vb:.3f} V")
print(f"meter: {vb - va:.3f} V, {(vb - va) / rm * 1000:.1f} uA from B to A")

open_a = supply * r2 / (r1 + r2)
open_b = supply * r4 / (r3 + r4)
print(f"without meter: {open_b - open_a:.3f} V")
```

এখানে নতুন যা আছে:

* প্রতিটি node একটা করে সমীকরণ দেয়। কোনাকুনি বসে ওই node-এর সব 1/R-এর যোগফল, পাশে বসে দুই node-এর সংযোগের 1/R, বিয়োগ চিহ্ন
  দিয়ে। simulator হাজার হাজার node-এর জন্য ঠিক এই টেবিলটাই বানায়।
* সমীকরণ দুটি সমাধান হয়েছে Cramer-এর নিয়মে। আউটপুট `VA = 2.510 V, VB = 2.716 V` আর
  `meter: 0.206 V, 20.6 uA from B to A`।
* meter ছাড়া পার্থক্যটা `0.227 V`। 10 kΩ-এর meter bridge-এর উপর load হয়ে বসে। তাই bridge-এর জন্য এমন amplifier লাগে যার input
  resistance বেশি।
* চারটি resistor সমান হলে দুই node-এর voltage-ও সমান, meter দেখায় শূন্য, supply যা-ই করুক।

## সাধারণ ভুলগুলো

* **দিক মিশিয়ে ফেলা।** একবারই ঠিক করুন: সব current node-এ ঢুকছে। তারপর প্রতিটি পদ একই ভাবে লিখুন।
* **মাঝপথে তীর ঘোরানো।** current ঋণাত্মক এলে শেষ পর্যন্ত ঋণাত্মকই রাখুন।
* **বন্ধ করা voltage source ফাঁকা রাখা।** সেটা তার হয়ে যায়, আর তার series resistor সার্কিটেই থাকে।
* **power-এ superposition।** 1 kΩ-এ 3.6 V আর 1.2 V আলাদা করে দেয় 12.96 mW আর 1.44 mW, অথচ আসল মান 4.8 V-এর বর্গ ভাগ 1 kΩ, মানে
  23.04 mW। আগে voltage যোগ করুন।
* **একই node-কে দুটি ভাবা।** শুধু তার দিয়ে যুক্ত সব বিন্দু একই node। ছবিতে প্রতিটি node আলাদা রঙে রাঙিয়ে নিন।
* **আসল source short করে Rth বের করা।** কাগজে short-circuit current ধরা যায়। কিন্তু ব্যাটারি বা USB port short করা চলবে না;
  উপযুক্ত একটা load দিয়ে মাপুন।

## নিজে চেষ্টা করুন

1. **Node।** 2 kΩ দিয়ে 12 V, আর 3 kΩ ও 6 kΩ দিয়ে 0 V এসে A-তে মিলেছে। node voltage কত? *প্রত্যাশিত:* `6 V`।
2. **দিক।** 1 kΩ দিয়ে 5 V আর 1 kΩ দিয়ে 3 V এসে A-তে মিলেছে, আর কিছু নেই। A-র voltage আর current কত?
   *প্রত্যাশিত:* `4 V`, 5 V source থেকে 3 V source-এর দিকে `1 mA`।
3. **Thevenin।** 12 V-এর একটা divider-এ উপরে 3 kΩ, নিচে 1 kΩ। Vth আর Rth বের করুন, তারপর 750 Ω load-এ voltage।
   *প্রত্যাশিত:* `3 V`, `750 ohm`, `1.5 V`।

সব সময় শেষ করুন একটা node-এ KCL আর একটা লুপে KVL মিলিয়ে। এক মিনিট লাগে, উত্তরপত্রও লাগে না।

## ছোট অ্যাসাইনমেন্ট

দুই supply-র সার্কিটটা নিন, R3 করুন 3 kΩ আর V2 করুন 5 V। কাগজে তিনবার সমাধান করুন: একটা node সমীকরণ দিয়ে, superposition দিয়ে, আর
R3-এর দিক থেকে দেখা Thevenin দিয়ে (R3 খুলুন, Vth ও Rth বের করুন, আবার লাগান)। তিনবারই A-তে একই voltage আসতে হবে। কোন পথটা সবচেয়ে
ছোট ছিল লিখুন। তারপর পাইথন ফাংশনটা বাড়ান, যাতে প্রতিটি source আর প্রতিটি resistor-এর power-ও প্রিন্ট করে, আর দেখান যে সব source-এর
যোগফল সব resistor-এর যোগফলের সমান। simulator-এ সার্কিটটা বানিয়ে তিনটি মান মিলিয়ে দেখুন।

## সারসংক্ষেপ

* KCL: node-এ ঢোকা সব current-এর যোগফল শূন্য। KVL: লুপ ঘুরে সব voltage-এর যোগফল শূন্য।
* Node analysis: একটা ground, প্রতি অজানা node-এ একটা সমীকরণ; ঋণাত্মক current মানে আপনার তীরের উল্টো দিক।
* Superposition আলাদা আলাদা source-এর voltage ও current যোগ করে, power কখনো নয়।
* Thevenin: open-circuit voltage আর একটা series resistance মিলে দুই মাথাওয়ালা যেকোনো linear সার্কিটের বর্ণনা দেয়।
* প্রতিটি ফল একটা node আর একটা লুপ দিয়ে যাচাই করুন।
* এতক্ষণ সময়ের সঙ্গে কিছু বদলায়নি। এরপর আসছে capacitor আর inductor, যারা শক্তি জমায় আর সার্কিটকে মনে রাখতে শেখায়।
