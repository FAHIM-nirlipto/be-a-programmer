---
title: "Series ও Parallel সার্কিট"
objectives:
  - "series আর parallel সংযোগ আলাদা করে চেনা এবং যন্ত্রাংশগুলো কোন রাশিটা ভাগাভাগি করে তা বলতে পারা।"
  - "মিশ্র resistor network-কে একটি equivalent resistance-এ নামানো, তারপর উল্টো পথে প্রতিটি voltage ও current বের করা।"
  - "voltage divider ডিজাইন করা এবং load লাগালে কী হবে তা আগেই বলা।"
  - "5 V সিগন্যালকে এমন মাত্রায় নামানো যা 3.3 V pin সইতে পারে।"
quiz:
  - question: "parallel-এ যুক্ত সব যন্ত্রাংশের কোন জিনিসটা সমান?"
    options: ["current", "power", "resistance", "voltage"]
    explanation: "parallel যন্ত্রাংশগুলোর দুই মাথা একই দুই বিন্দুতে, তাই voltage একই। current তাদের মধ্যে ভাগ হয়ে যায়।"
  - question: "100 Ω আর 300 Ω-এর দুটি resistor parallel-এ যুক্ত। equivalent resistance কত?"
    options: ["75 Ω", "200 Ω", "400 Ω", "0.0133 Ω"]
    explanation: "100 x 300 / (100 + 300) = 75 ohm। ফল সব সময় সবচেয়ে ছোট resistor-এর চেয়েও ছোট হয়। 0.0133 হলো 1/R, শেষ ধাপটা বাদ পড়ে গেছে।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "নিচের resistor মোট resistance-এ তার অংশ অনুযায়ী voltage পায়: 10 V-এর 2000 / 5000 হলো 4 V।"
  - question: "দুটি 10 kΩ resistor-এর divider 9 V ব্যাটারি থেকে 4.5 V দেয়। output-এ 10 kΩ load লাগানো হলো। কী হবে?"
    options:
      - "output 4.5 V-ই থাকবে, কারণ divider-এর অনুপাত বদলায়নি"
      - "output নেমে 3 V হবে"
      - "output বেড়ে 6 V হবে"
      - "output নেমে 0 V হবে"
    explanation: "load বসে নিচের resistor-এর parallel-এ, তাই নিচে থাকে 5 kΩ। 9 V x 5 / 15 = 3 V। অর্থাৎ অনুপাত আসলে বদলেছে।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "1/6 + 1/3 + 1/2 = 1, আর এক-কে তা দিয়ে ভাগ করলে 1 ohm।"
  - question: "একই মানের তিনটি resistor series-এ আছে। একটির জায়গায় তার বসানো হলো। current-এর কী হবে?"
    options:
      - "1.5 গুণ হবে"
      - "একই থাকবে"
      - "কমে তিন ভাগের দুই ভাগ হবে"
      - "শূন্য হবে"
    explanation: "মোট resistance 3R থেকে 2R হয়, তাই current বাড়ে 3/2 গুণ।"
  - question: "সাধারণ voltage divider থেকে LED বা motor চালানো উচিত নয় কেন?"
    options:
      - "divider কাজ করে শুধু alternating current-এ"
      - "divider polarity উল্টে দেবে"
      - "load-এর current output voltage বদলে দেয়, আর divider নিজেও সারাক্ষণ power নষ্ট করে"
      - "divider শুধু voltage বাড়াতে পারে"
    explanation: "divider ভালো এমন সিগন্যালের জন্য, যা প্রায় কোনো current নেয় না। load-এর জন্য নিন সেই load-এর হিসাবে করা resistor, অথবা voltage regulator।"
exercise:
  prompt: >
    220 Ω আর 330 Ω-এর দুটি resistor parallel-এ 6 V-এ লাগানো। প্রোগ্রামটির `132.0 ohm` ও `45.5 mA` প্রিন্ট করার কথা, কিন্তু
    এটি সংযোগটাকে series ধরে নিয়েছে। ঠিক করুন।
  hint: "parallel-এ যোগ হয় 1/R, R নয়। দুটি resistor-এর বেলায় ছোট সূত্র: গুণফল ভাগ যোগফল।"
---

## কেন এটা গুরুত্বপূর্ণ

শুধু একটা resistor দিয়ে কাজের কোনো সার্কিট হয় না। তবে যত resistor-ই থাকুক, বেশির ভাগ ছোট সার্কিট দুটি নকশায় গড়া: একটার পর একটা,
আর পাশাপাশি। এই দুটোকে ছোট করে আনতে পারলে বাকিটা একা ওহমের সূত্রেই হিসাব করা যায়। একটা বিন্যাস এত বেশি দেখা যায় যে তার আলাদা
নামই আছে: **voltage divider**। আলোর সেন্সরকে এটা এমন voltage-এ বদলায় যা microcontroller পড়তে পারে, amplifier-এ শব্দের মাত্রা
ঠিক করে, আর 5 V সিগন্যাল থেকে 3.3 V pin-কে বাঁচায়। এতে একটা ফাঁদও আছে, নাম loading, যা অনেক ছাত্রের পুরো একটা সন্ধ্যা খেয়ে
ফেলেছে।

## সহজ ব্যাখ্যা

**Series** মানে পথ একটাই: প্রথম যন্ত্রাংশ দিয়ে যা যায়, দ্বিতীয়টা দিয়েও তা-ই যায়। *current* একই, voltage যোগ হয়।

```text
R = R1 + R2 + R3 ...
```

**Parallel** মানে যন্ত্রাংশগুলোর দুই মাথাই একসঙ্গে জোড়া। *voltage* একই, current যোগ হয়। প্রতিটি বাড়তি পথ current-এর জন্য চলা সহজ
করে, তাই মোট resistance **কমে**।

```text
1/R = 1/R1 + 1/R2 + 1/R3 ...       two resistors:  R = R1 x R2 / (R1 + R2)
```

এক সেকেন্ডের দুটি যাচাই: series-এর ফল সবচেয়ে বড় resistor-এর চেয়ে বড়, আর parallel-এর ফল সবচেয়ে ছোটটার চেয়ে ছোট। সমান দুটি
resistor parallel-এ দিলে অর্ধেক হয়।

**Voltage divider** হলো series-এ দুটি resistor, output নেওয়া হয় তাদের মাঝখান থেকে। দুটো দিয়ে একই current যায়, তাই প্রত্যেকে
নিজের অংশ অনুযায়ী voltage নেয়:

```text
Vout = Vin x R2 / (R1 + R2)        R2 is the one between the output and ground
```

**Current divider** এর উল্টো পিঠ, দুটি parallel resistor-এর জন্য। ছোট resistor বড় ভাগটা পায়:

```text
I1 = I x R2 / (R1 + R2)            note: the OTHER resistor is on top
```

## বাস্তব জীবনের উপমা

Series হলো পরপর দুটি কাউন্টারের এক লম্বা লাইন: প্রত্যেককে দুটোই পেরোতে হয়, তাই অপেক্ষার সময় যোগ হয়। Parallel হলো অনেকগুলো ক্যাশ
কাউন্টারের সুপারশপ। আরেকটা কাউন্টার খুললে মিনিটে বেশি লোক পার হয়, নতুন কাউন্টারটা ধীর হলেও। এই কারণেই parallel-এ resistor
জুড়লে মোট resistance শুধু কমতেই পারে।

Voltage divider হলো সিঁড়ির মাঝপথের একটা চাতাল। কেউ না দাঁড়ালে উচ্চতা ঠিক থাকে। চাতাল দুর্বল হলে আর তাতে ভারী কিছু চাপলে সেটা
দেবে যায়। এটাই loading।

## ছবিতে ব্যাখ্যা

একটা মিশ্র সার্কিট। R2 আর R3 parallel-এ, আর R1 সেই জোড়ার সঙ্গে series-এ:

```text
   +9 V ----[ R1 1k ]----+---- M
                         |
                   +-----+-----+
                   |           |
                 [R2]        [R3]
                 2.2k        3.3k
                   |           |
                   +-----+-----+
                         |
                        GND
```

divider, load ছাড়া আর load-সহ:

```text
   +9 V                           +9 V
     |                              |
    [ ] R1 10k                     [ ] R1 10k
     |                              |
     +---- Vout = 4.5 V             +-------+---- Vout = 3.0 V
     |                              |       |
    [ ] R2 10k                R2   [ ]     [ ] load 10k
     |                        10k   |       |
    GND                            GND     GND
```

## কোড উদাহরণ

মিশ্র সার্কিটটা আগে হাতে। ভেতরের দিকে গিয়ে একটা resistance-এ নামুন, তারপর উল্টো পথে বাইরে আসুন:

```text
1. pair R2 || R3    2.2 x 3.3 / (2.2 + 3.3) = 7.26 / 5.5 = 1.32 kilo-ohm
2. total            1.00 + 1.32 = 2.32 kilo-ohm
3. total current    9 V / 2.32 kilo-ohm = 3.879 mA
4. voltage on R1    3.879 mA x 1 kilo-ohm = 3.879 V
5. voltage at M     9 V - 3.879 V = 5.121 V
6. current in R2    5.121 V / 2.2 kilo-ohm = 2.328 mA
7. current in R3    5.121 V / 3.3 kilo-ohm = 1.552 mA
check               2.328 + 1.552 = 3.880 mA, equal to step 3 apart from rounding
```

```python
def series(*parts):
    return sum(parts)

def parallel(*parts):
    return 1 / sum(1 / r for r in parts)

supply = 9
r1, r2, r3 = 1000, 2200, 3300

pair = parallel(r2, r3)
total = series(r1, pair)
current = supply / total
v_m = current * pair

print(f"pair {pair:.0f} ohm, total {total:.0f} ohm")
print(f"total current {current * 1000:.3f} mA")
print(f"voltage at M  {v_m:.3f} V")
print(f"R2 {v_m / r2 * 1000:.3f} mA, R3 {v_m / r3 * 1000:.3f} mA")

def divider(vin, top, bottom, load=None):
    if load is not None:
        bottom = parallel(bottom, load)
    return vin * bottom / (top + bottom)

for load in (None, 1_000_000, 100_000, 10_000, 1_000):
    print("load", load, "->", round(divider(9, 10_000, 10_000, load), 2), "V")
```

## ধাপে ধাপে বিশ্লেষণ

1. `series` আর `parallel` যত খুশি resistor নিতে পারে। `*parts` সবগুলোকে একটা tuple-এ জড়ো করে।
2. একটা call-এর ভেতরে আরেকটা, ঠিক সার্কিটের মতোই: আগে জোড়াটা, তারপর তার সঙ্গে series-এ R1। আউটপুট
   `pair 1320 ohm, total 2320 ohm`।
3. `current * pair` হলো পুরো জোড়াটার জন্য ওহমের সূত্র। ফল `voltage at M  5.121 V`, উপরের ধাপ 5-এর মতোই।
4. শেষ লাইনে আসে `R2 2.328 mA, R3 1.552 mA`। ছোট resistor-এ current বেশি।
5. `divider` সূত্র বসানোর *আগে* load-কে নিচের resistor-এর parallel-এ ধরে।
6. লুপ প্রিন্ট করে load ছাড়া 4.5 V, তারপর 4.48 V, 4.29 V, 3.0 V ও 0.75 V। R2-র 100 গুণ load-এ প্রায় কিছু যায় আসে না, সমান load
   voltage-টাই নষ্ট করে দেয়। **কাজের নিয়ম: load-এর resistance নিচের resistor-এর অন্তত দশ গুণ হওয়া উচিত।**

meter নিজেও একটা load। সাধারণ digital multimeter-এর resistance প্রায় 10 MΩ। 5 V-এ দুটি 1 MΩ resistor-এর divider-এ এটা 2.5 V-এর
বদলে 2.38 V দেখায়। সার্কিট নষ্ট হয়নি; মাপতে গিয়ে আপনিই সেটা বদলে দিয়েছেন।

## আরেকটি উদাহরণ

একটা সেন্সর module 5 V-এর pulse পাঠায়, কিন্তু আপনার board-এর input সয় শুধু 3.3 V। divider এখানে কাজে দেয়, কারণ input pin প্রায়
কোনো current নেয় না। তবে আসল যন্ত্রাংশ গায়ে লেখা মানের সঙ্গে পুরো মেলে না। তাই সবচেয়ে খারাপ অবস্থাটা দেখি: 5 % resistor আর
4.75 V থেকে 5.25 V-এর মধ্যে USB supply। board যেন সর্বোচ্চ 3.3 V আর অন্তত 2.5 V পায়।

```python
pairs = [(1800, 3300), (2200, 3300), (10_000, 10_000)]

for top, bottom in pairs:
    nominal = 5.0 * bottom / (top + bottom)

    small_top, big_bottom = top * 0.95, bottom * 1.05
    highest = 5.25 * big_bottom / (small_top + big_bottom)

    big_top, small_bottom = top * 1.05, bottom * 0.95
    lowest = 4.75 * small_bottom / (big_top + small_bottom)

    if highest > 3.3:
        verdict = "can damage the pin"
    elif lowest < 2.5:
        verdict = "signal may be too low"
    else:
        verdict = "good"
    print(f"{top}/{bottom}: {nominal:.2f} V, {lowest:.2f} to {highest:.2f} V, {verdict}")
```

এখানে নতুন যা আছে:

* 1.8 kΩ আর 3.3 kΩ দেয় 3.24 V, দেখতে একদম ঠিক। খারাপ অবস্থায় সেটা 3.52 V: `can damage the pin`।
* 2.2 kΩ আর 3.3 kΩ দেয় `3.00 V, 2.73 to 3.27 V, good`।
* 10 kΩ আর 10 kΩ নিরাপদ, তবে high level নেমে 2.26 V হতে পারে: `signal may be too low`। 2.5 V সীমাটা আমাদের নিজেদের ঠিক করা;
  আসলটা board-এর datasheet-এ minimum input high voltage নামে থাকে।
* সর্বোচ্চ output-এর জন্য ধরতে হয় *সবচেয়ে ছোট* উপরের আর *সবচেয়ে বড়* নিচের resistor। এভাবে খারাপ সমন্বয়টা খুঁজে বের করাকে
  ইঞ্জিনিয়াররা বলেন worst-case design।
* এটা চলে ধীর, একমুখী সিগন্যালে। দ্রুত bus-এর জন্য level shifter লাগে।

## সাধারণ ভুলগুলো

* **1/R-এ এসে থেমে যাওয়া।** 1/220 + 1/330 যোগ করে পেলেন 0.00758। এখনো এক-কে তা দিয়ে ভাগ করা বাকি: 132 Ω।
* **এক লাইনে আঁকা দেখেই "series" বলা।** মাঝখান থেকে কোনো শাখা বেরোলে current আর এক থাকে না, series-এর সূত্রও খাটে না।
* **divider-এ R1 আর R2 উল্টে ফেলা।** ভগ্নাংশের উপরে বসে output আর ground-এর মাঝের resistor-টা।
* **load ভুলে যাওয়া।** divider-এর হিসাব load ছাড়া। 10 kΩ-এর divider-এ 10 kΩ লাগালে voltage-এর তিন ভাগের এক ভাগ উধাও।
* **divider থেকে motor বা LED strip চালানো।** voltage পড়ে যায়, resistor গরম হয়।
* **তিন resistor-এ গুণফল ভাগ যোগফল।** R1 × R2 × R3 / (R1 + R2 + R3) অর্থহীন। আগে দুটো মেলান, তারপর তৃতীয়টা।

## নিজে চেষ্টা করুন

1. **চারটি resistor।** 100 Ω, 100 Ω, 220 Ω আর 220 Ω: প্রথম দুটি series-এ, শেষ দুটি series-এ, আর দুই দল parallel-এ।
   *প্রত্যাশিত:* `137.5 ohm`।
2. **Divider।** Vin = 12 V, R1 = 8.2 kΩ, R2 = 3.9 kΩ। load ছাড়া output কত? *প্রত্যাশিত:* `3.87 V`।
3. **সেন্সর।** একটা আলোর সেন্সরের resistance আলোতে 2 kΩ, অন্ধকারে 50 kΩ। 5 V-এর একটা divider-এ এটা নিচে, উপরে 10 kΩ। দুই অবস্থায়
   output কত? *প্রত্যাশিত:* আলোতে `0.83 V`, অন্ধকারে `4.17 V`।

হিসাবের আগে বলুন, ফলটা জানা কোনো মানের চেয়ে বড় হবে না ছোট। বেশির ভাগ হাতের ভুল এতেই ধরা পড়ে।

## ছোট অ্যাসাইনমেন্ট

আপনার কাছে পাঁচটি 1 kΩ resistor। 200 Ω, 500 Ω, 1.5 kΩ, 2.5 kΩ আর 1667 Ω (round করা) দেয় এমন সার্কিটগুলো আঁকুন, আর প্রতিটি মান
হাতে প্রমাণ করুন। তারপর উপরের `series` আর `parallel` দিয়ে পাঁচটি ডিজাইন যাচাই করে এমন একটা পাইথন ফাংশন লিখুন। একটা বেছে নিয়ে 3 V-এ
লাগান, আর প্রতিটি resistor-এর voltage ও current হিসাব করুন। প্রতিটি শাখা-বিন্দুতে দেখুন, যতটা current ঢুকছে ততটাই বেরোচ্ছে কি
না। বানালে দুটি voltage মেপে পার্থক্যটা 5 % tolerance দিয়ে ব্যাখ্যা করুন।

## সারসংক্ষেপ

* Series: current একই, resistance যোগ হয়। Parallel: voltage একই, 1/R যোগ হয়, মোট মান কমে।
* মিশ্র সার্কিট: ভেতর থেকে ছোট করে আনুন, তারপর উল্টো পথে প্রতিটি voltage ও current বের করুন।
* Divider: Vout = Vin × R2 / (R1 + R2), খাটে যতক্ষণ load অন্তত R2-র দশ গুণ।
* multimeter-ও একটা load।
* voltage-এর সীমা যখন কোনো chip-কে বাঁচায়, তখন সবচেয়ে খারাপ অবস্থা ধরে হিসাব করুন।
* সব সার্কিট এভাবে ছোট করা যায় না। এরপর আসছে Kirchhoff-এর সূত্র, যা সবার বেলাতেই খাটে।
