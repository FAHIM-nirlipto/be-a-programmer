---
title: "Diode ও Power Supply"
objectives:
  - "একটি diode current নেবে কি না তা আগেই বলা, আর forward voltage ধরে current হিসাব করা।"
  - "Bridge rectifier-এ current-এর পথ অনুসরণ করা, এবং peak voltage, ripple ও smoothing-এর পরের সর্বনিম্ন voltage হিসাব করা।"
  - "ব্যাটারির voltage আর load বদলালেও কাজ করবে, এমনভাবে Zener reference-এর series resistor বাছাই করা।"
  - "Linear regulator কত গরম হবে তা হিসাব করা, আর কখন switching converter ভালো তা ঠিক করা।"
quiz:
  - question: "একটি silicon diode, 1 kilo-ohm resistor আর 5 V USB supply মিলে একটি loop। Diode-এর anode আছে +5 V-এর দিকে। মোটামুটি কত current বইবে?"
    options:
      - "5.0 mA, কারণ 5 V / 1 kilo-ohm = 5 mA"
      - "0 mA, কারণ diode আটকে দেয়"
      - "4.3 mA, কারণ diode-এর দুই প্রান্তে প্রায় 0.7 V থেকে যায়"
      - "0.7 mA, কারণ current ঠিক করে diode"
    explanation: "Diode-টি forward biased, তাই নিজে প্রায় 0.7 V রেখে দেয়। বাকি 4.3 V পায় resistor, আর 4.3 V / 1000 ohm = 4.3 mA।"
  - question: "একটি transformer 12 V RMS দেয়। Bridge rectifier-এর পরের peak voltage হিসেবে এটি কী প্রিন্ট করে?"
    explanation: "Sine-এর peak হলো RMS গুণ 2-এর বর্গমূল। Bridge-এ current সবসময় দুটি diode পেরোয়, তাই 1.4 V কমে যায়।"
  - question: "মেইন লাইনের frequency 50 Hz। Bridge rectifier সেকেন্ডে কতবার smoothing capacitor-কে আবার চার্জ করে?"
    options:
      - "100 বার, কারণ দুটি অর্ধতরঙ্গই কাজে লাগে"
      - "50 বার, কারণ মেইনে 50টি cycle"
      - "200 বার, কারণ diode চারটি"
      - "25 বার, কারণ দুটি diode একটি cycle ভাগ করে নেয়"
    explanation: "প্রতি cycle-এ দুটি অর্ধতরঙ্গ থাকে, আর bridge দুটিকেই ধনাত্মক ঢেউ বানায়। তাই সেকেন্ডে 100 বার চার্জ হয়।"
  - question: "Rectify ও smooth করা একটি supply-এর load 0.1 A থেকে বেড়ে 0.2 A হলো। Ripple-এর কী হবে?"
    options:
      - "একই থাকবে, কারণ capacitor বদলায়নি"
      - "অর্ধেক হয়ে যাবে"
      - "চার গুণ হবে"
      - "প্রায় দ্বিগুণ হবে"
    explanation: "Ripple প্রায় I / (f x C)। Current দ্বিগুণ হলে দুই চূড়ার মাঝখানে capacitor দ্বিগুণ গতিতে খালি হয়।"
  - question: "Load-সহ একটি Zener সার্কিটের জন্য এটি কী প্রিন্ট করে?"
    explanation: "Resistor দিয়ে যায় 3.9 V / 220 ohm = 17.7 mA। Load নেয় 10 mA, বাকি 7.7 mA যায় Zener দিয়ে।"
  - question: "একটি 7805 linear regulator ব্যাটারি থেকে 9 V পাচ্ছে, আর দিচ্ছে 5 V, 0.3 A। Regulator কত power তাপে বদলে ফেলছে?"
    options: ["1.5 W", "1.2 W", "2.7 W", "0 W, কারণ এটি শুধু voltage কমায়"]
    explanation: "Regulator দিয়ে 0.3 A যায় আর তার দুই পাশে থাকে 9 - 5 = 4 V, তাই তাপ 4 x 0.3 = 1.2 W। 1.5 W হলো load যা পায়।"
  - question: "5.1 V ধরে রাখতে হলে Zener diode কোন দিকে লাগাতে হয়?"
    options:
      - "Forward দিকে, anode ধনাত্মক পাশে"
      - "Load-এর সঙ্গে series-এ, যেকোনো দিকে"
      - "উল্টো করে, cathode ধনাত্মক পাশে"
      - "Resistor ছাড়া সরাসরি ব্যাটারির দুই মাথায়"
    explanation: "Zener-এর কাজটা ঘটে reverse দিকে। Cathode যায় প্লাসে, আর current সীমিত রাখতে একটি series resistor লাগবেই।"
exercise:
  prompt: >
    প্রোগ্রামটি 50 Hz-এ bridge rectifier-এর পরের ripple voltage হিসাব করে। Load নেয় 0.5 A, capacitor 4700 microfarad।
    ফলাফল হওয়ার কথা `1.06 V`, কিন্তু প্রোগ্রামটি তার দ্বিগুণ প্রিন্ট করে। ভুল লাইনটি খুঁজে ঠিক করুন।
  hint: "Bridge প্রতি cycle-এর দুটি অর্ধতরঙ্গই কাজে লাগায়। তাহলে সেকেন্ডে কয়টি ঢেউ হয়?"
---

## কেন এটা গুরুত্বপূর্ণ

দেয়ালের সকেটে আসে 220 V AC। আর microcontroller চায় স্থির 3.3 V বা 5 V DC। ফোনের প্রতিটি চার্জার, রাউটার আর টেলিভিশনকে এই
সমস্যার সমাধান করতে হয়, এবং সেই সমাধানের কেন্দ্রে আছে diode। এই ছোট জিনিসটাই আবার ব্যাটারির খেলনা বাঁচায়, যখন কেউ ব্যাটারি উল্টো
লাগিয়ে ফেলে। যে ডিভাইস হঠাৎ হঠাৎ restart নেয়, তার সমস্যা অনেক সময় সফটওয়্যারে নয়, power-এ। তাই যাঁরা hardware নিয়ে কোড লেখেন,
তাঁদের একটি supply হিসাব করতে জানা দরকার।

**আগে নিরাপত্তা।** মেইন লাইনের অংশটুকু আমরা শুধু তত্ত্বে বুঝব। কখনো adapter খুলবেন না, আর দেয়ালের সকেটের সঙ্গে যুক্ত কিছু বানাবেন না,
মাপবেনও না। প্লাগ খোলার পরেও ভেতরের capacitor-এ বিপজ্জনক চার্জ থেকে যেতে পারে। এখানে আপনি নিজে যা বানাবেন, সব চলবে ব্যাটারি বা
USB-তে।

## সহজ ব্যাখ্যা

**Diode** current-কে শুধু এক দিকে যেতে দেয়। এর দুই মাথার নাম **anode** (A) আর **cathode** (K); গায়ে ছাপা দাগটা cathode-এর দিক দেখায়।

* **Forward biased** (anode বেশি ধনাত্মক): current যায়, তবে diode-এর দুই প্রান্তে একটা **forward voltage** থেকে যায়। সাধারণ মান: silicon-এ
  0.7 V, Schottky diode-এ 0.2 থেকে 0.5 V, লাল LED-তে প্রায় 2 V, নীল বা সাদা LED-তে প্রায় 3 V।
* **Reverse biased**: current আটকে যায়, সামান্য leakage ছাড়া। Reverse voltage সর্বোচ্চ সীমা পেরোলে diode-এর বাঁধ ভেঙে যায়
  (breakdown), আর সাধারণ diode তাতে নষ্ট হতে পারে।

Diode নিজে current সীমিত করে না। এ জন্যই LED-র সঙ্গে সবসময় resistor লাগে: R = (supply - forward voltage) / I।

ক্লাসিক power supply-তে চারটি ধাপ, আর প্রতিটি ধাপ আগেরটির একটা দুর্বলতা সারায়:

1. **Transformer** AC voltage কমায়, যেমন 9 V RMS-এ। সেই সঙ্গে output-কে মেইন লাইন থেকে আলাদা রাখে।
2. **Rectifier** সব অর্ধতরঙ্গকে ধনাত্মক করে। একটি diode কাজে লাগায় একটি বাদে একটি অর্ধতরঙ্গ। চার diode-এর **bridge** দুটিই কাজে লাগায়,
   তাই 50 Hz মেইনে সেকেন্ডে 100টি ঢেউ পাওয়া যায়।
3. **Smoothing capacitor** দুই ঢেউয়ের মাঝের খাদ ভরাট করে। যেটুকু ওঠানামা থেকে যায়, তার নাম **ripple**।
4. **Regulator** সেই ripple ছেঁটে output স্থির রাখে।

Ripple-এর সূত্রটা আসে capacitor-এর নিয়ম Q = C x V থেকে। দুই ঢেউয়ের মাঝখানে load টেনে নেয় I / f পরিমাণ চার্জ, কাজেই:

```text
ripple voltage  =  I / (f x C)       f = 100 recharges per second for a bridge on 50 Hz
```

হিসাবটা বাস্তবের চেয়ে একটু বেশি দেখায়, কারণ পুরো সময় শেষ হওয়ার আগেই capacitor আবার চার্জ হতে শুরু করে।

**Zener diode** এমনভাবে বানানো যে নির্দিষ্ট একটি voltage-এ reverse দিকে breakdown হয়, অথচ নষ্ট হয় না। একটি series resistor জুড়ে দিলেই ছোট
current-এর জন্য সহজ একটা voltage reference। বেশি current লাগলে আছে **linear regulator**, যেমন 7805। এটি বাড়তি voltage-টুকু তাপ হিসেবে
পুড়িয়ে ফেলে। **Switching converter** (buck) খুব দ্রুত চালু-বন্ধ হয় আর একটি coil ব্যবহার করে, তাই অপচয় অনেক কম। আজকালকার চার্জার আগে
মেইন লাইনকেই rectify করে, তারপর উঁচু frequency-তে switch করে; এতে ছোট্ট একটি transformer দিয়েই কাজ চলে। Rectify, smooth আর regulate
করার ধারণাগুলো কিন্তু একই।

## বাস্তব জীবনের উপমা

Diode হলো এমন এক দরজা যা শুধু এক দিকে খোলে, তাও একটু ঠেলা দিলে। Capacitor হলো ঢাকার বাড়ির ছাদের পানির ট্যাংক। পাম্প পানি তোলে
থেমে থেমে, কিন্তু পরিবার পানি খরচ করে সারাক্ষণ, তাই দুবার পাম্প চালানোর মাঝে পানির স্তর একটু নামে। ওই নামাটাই ripple। ট্যাংক বড় হলে
স্তর কম নামে, পরিবার বড় হলে তাড়াতাড়ি নামে। আর regulator হলো এমন একটা ভালভ যা কলে সবসময় একই চাপ দেয়, যতক্ষণ পানির স্তর বের হওয়ার
পাইপের নিচে না নামে।

## ছবিতে ব্যাখ্যা

এটাই bridge। `>|` দিয়ে current যায় বাঁ থেকে ডানে, `|<` দিয়ে ডান থেকে বাঁয়ে। দাগওয়ালা মাথাটা cathode। যেখানে দুটি লাইন একে অন্যকে পেরিয়েছে
কিন্তু `+` নেই, সেখানে সংযোগ নেই।

```text
                 D1
 X ---+---------->|---------+-------------- + out
      |                     |
      |          D2         |
 Y ---|---+------>|---------+
      |   |
      |   |      D3
      +---|------|<---------+
          |      D4         |
          +------|<---------+-------------- 0 V out

 X positive:  X -> D1 -> + out -> load -> 0 V out -> D4 -> Y
 Y positive:  Y -> D2 -> + out -> load -> 0 V out -> D3 -> X
```

দুই ক্ষেত্রেই load-এর ভেতর দিয়ে current একই দিকে যায়, আর প্রতিবারই পেরোয় **দুটি** diode।

ব্যাটারিচালিত প্রজেক্টের জন্য একটি Zener reference:

```text
 +9 V ----[ 220 ohm ]----+------------+----- 5.1 V
                         |            |
                      K (ring)        |
                       Zener      [ 510 ohm ]  load
                         A            |
                         |            |
  0 V -------------------+------------+----- 0 V
```

## কোড উদাহরণ

আগে হাতে হিসাব করি: transformer দেয় 9 V RMS, load নেয় 0.2 A, C = 2200 microfarad।

```text
peak of the sine     9 V x 1.414            = 12.73 V
after the bridge     12.73 V - 2 x 0.7 V    = 11.33 V
ripple               0.2 A / (100 x 0.0022) =  0.91 V
lowest point         11.33 V - 0.91 V       = 10.42 V
average              11.33 V - 0.91 V / 2   = 10.87 V
regulator heat       (10.87 V - 5 V) x 0.2  =  1.17 W
```

7805-এর input তার output-এর চেয়ে প্রায় 2 V বেশি থাকতে হয়, সবচেয়ে খারাপ ক্ষেত্রে 2.5 V। একে বলে **dropout voltage**। তাই সর্বনিম্ন বিন্দুটি 7.5 V-এর
ওপরে থাকতেই হবে। কয়েকটি capacitor পাইথনে তুলনা করে দেখি:

```python
import math

def adapter(v_rms, load_a, cap_uf, v_out=5.0, dropout=2.5, mains_hz=50):
    peak = v_rms * math.sqrt(2) - 2 * 0.7
    ripple = load_a / (2 * mains_hz * cap_uf / 1_000_000)
    lowest = peak - ripple
    heat = (peak - ripple / 2 - v_out) * load_a
    return peak, ripple, lowest, heat, lowest >= v_out + dropout

print("  uF   peak  ripple  lowest  heat")
for cap in (470, 1000, 2200, 4700):
    peak, ripple, lowest, heat, ok = adapter(9, 0.2, cap)
    print(f"{cap:4} {peak:6.2f} {ripple:7.2f} {lowest:7.2f} {heat:5.2f}", "ok" if ok else "TOO LOW")
```

আউটপুট:

```text
  uF   peak  ripple  lowest  heat
 470  11.33    4.26    7.07  0.84 TOO LOW
1000  11.33    2.00    9.33  1.07 ok
2200  11.33    0.91   10.42  1.17 ok
4700  11.33    0.43   10.90  1.22 ok
```

## ধাপে ধাপে বিশ্লেষণ

1. `v_rms * math.sqrt(2)` RMS থেকে peak বের করে। Capacitor চার্জ হয় peak পর্যন্ত, RMS পর্যন্ত নয়।
2. `- 2 * 0.7` দিয়ে সেই দুটি diode বাদ যায়, যেগুলো প্রতি অর্ধতরঙ্গে current বহন করে।
3. `2 * mains_hz` মানে সেকেন্ডে 100 বার চার্জ। আর 1,000,000 দিয়ে ভাগ করলে microfarad হয় farad।
4. আসল সংখ্যা `lowest`। এটি output আর dropout-এর যোগফলের নিচে নামলে 5 V output সেকেন্ডে 100 বার একটু করে দেবে যায়; অডিও
   ডিভাইসে সেটাই গুনগুন শব্দ হয়ে শোনা যায়।
5. 470 microfarad-এ সর্বনিম্ন বিন্দু 7.07 V, দরকার ছিল 7.5 V। Multimeter কিন্তু গড় দেখাবে, প্রায় 9.2 V, আর তাতে সব ঠিকঠাক মনে হবে।
   দেবে যাওয়াটা ধরা পড়বে শুধু oscilloscope-এ।
6. Capacitor যত বড় করবেন, লাভ তত কমতে থাকবে। তাপ বরং একটু বাড়ে, কারণ গড় voltage বেড়ে যায়।
7. তাপকে হালকা করে দেখবেন না। Heat sink ছাড়া TO-220 regulator-এর thermal resistance সাধারণত প্রতি ওয়াটে 50 থেকে 65 ডিগ্রি (datasheet দেখুন)।
   1.17 W-এ সেটি বাতাসের চেয়ে প্রায় 60 থেকে 75 ডিগ্রি বেশি গরম হয়। কাজ চলে, কিন্তু আঙুল পুড়বে।

Electrolytic capacitor-এর প্লাস-মাইনাস আছে, সর্বোচ্চ voltage-ও আছে। উল্টো লাগালে গরম হয়ে ফেটে গরম তরল ছিটকে আসতে পারে। Peak 11 থেকে 13 V হলে
25 V-এর capacitor নেওয়া হয়, কারণ load কম থাকলে transformer-এর voltage বেড়ে যায়।

## আরেকটি উদাহরণ

ওপরের ছবির Zener সার্কিটটি চলছে 9 V-এর একটি ব্যাটারিতে, যেটা ধীরে ধীরে ফুরিয়ে আসছে। নতুন ব্যাটারির জন্য হাতে হিসাব: resistor দিয়ে যায়
(9 - 5.1) / 220 = 17.7 mA, load নেয় 5.1 / 510 = 10 mA, বাকি 7.7 mA যায় Zener দিয়ে। কিন্তু কিছুদিন পরে কী হবে?

```python
def zener(v_in, r_series=220, r_load=510, v_z=5.1):
    unloaded_zener = v_in * r_load / (r_series + r_load)   # plain voltage divider
    if unloaded_zener < v_z:
        return unloaded_zener, 0.0                         # the Zener does not conduct
    total = (v_in - v_z) / r_series
    return v_z, (total - v_z / r_load) * 1000

for v_in in (9.0, 8.0, 7.5, 6.5):
    v_out, zener_ma = zener(v_in)
    print(f"battery {v_in} V: out {v_out:.2f} V, Zener {zener_ma:.1f} mA")

worst = (9.0 - 5.1) / 220 * 5.1 * 1000
print(f"Zener power without load: {worst:.0f} mW")
```

এখানে নতুন যা আছে:

* Zener না থাকলে resistor দুটি নিছক একটি voltage divider। Divider যদি 5.1 V-এর বেশি দিতে চায়, কেবল তখনই Zener current নেয়।
* ব্যাটারি 7.5 V-এ নামা পর্যন্ত output থাকে `5.10 V`, তবে সেখানে Zener-এর ভাগে থাকে মাত্র `0.9 mA`। 6.5 V-এ output নেমে যায় `4.54 V`-এ, Zener-এ
  `0.0 mA`। অর্থাৎ regulation শেষ।
* **Zener**-এর জন্য সবচেয়ে কঠিন অবস্থা হলো কোনো load না থাকা, কারণ তখন পুরো 17.7 mA তাকেই নিতে হয়: `90 mW`। প্রচলিত 500 mW-এর Zener এটা সহজেই
  সামলায়।
* বাস্তবের Zener এই মডেলের মতো নিখুঁত নয়। তার voltage-এ tolerance আছে, current-এর সঙ্গেও voltage বদলায়, আর ছোট Zener-এর মান অনেক সময়
  5 mA-তে দেওয়া থাকে। Datasheet দেখে নিন।

## সাধারণ ভুলগুলো

* **Peak-এর বদলে RMS দিয়ে হিসাব।** Capacitor পায় 12.7 V, 9 V নয়। 10 V-এর capacitor নষ্ট হয়ে যেতে পারে।
* **Bridge-এ একটিমাত্র diode বাদ দেওয়া।** Current পেরোয় দুটি diode: একটি যাওয়ার পথে, একটি ফেরার পথে।
* **Multimeter-এর গড় মান দেখে নিশ্চিন্ত হওয়া।** Regulator হার মানে ripple-এর সবচেয়ে নিচু বিন্দুতে।
* **Resistor ছাড়া LED বা Zener লাগানো।** দুটির voltage-ই প্রায় স্থির, তাই current আটকানোর কেউ থাকে না।
* **Linear regulator-এর তাপ ভুলে যাওয়া।** 12 V থেকে 5 V করলে অর্ধেকের বেশি শক্তি নষ্ট হয়। সেখানে buck module ভালো।
* **Electrolytic capacitor উল্টো লাগানো।** ব্যাটারি জোড়ার আগে গায়ের মাইনাস দাগটা দেখে নিন।
* **Lithium cell short করা।** এগুলো প্রচণ্ড current দিতে পারে, আগুনও ধরতে পারে। Protection সার্কিট ও fuse-সহ holder আর ঠিকঠাক charger module
  ব্যবহার করুন।

## নিজে চেষ্টা করুন

আগে হাতে হিসাব করুন, তারপর ওপরের প্রোগ্রাম বদলে মিলিয়ে নিন।

1. **Voltage-এ টান।** Transformer 6 V RMS, একটি bridge, 1000 microfarad আর 0.1 A load। Peak, ripple আর সর্বনিম্ন বিন্দু বের করুন। 7805 কি চলবে?
   *প্রত্যাশিত:* `7.09 V`, `1.00 V`, `6.09 V`। চলবে না, 7.5 V পর্যন্ত লাগতে পারে।
2. **তাপ।** একটি 7805 12 V ব্যাটারি প্যাক থেকে 5 V, 0.3 A দিচ্ছে। তার তাপ আর সার্কিটের efficiency বের করুন।
   *প্রত্যাশিত:* `2.10 W` এবং `41.7 %`।
3. **Zener-এর resistor।** 5 V USB থেকে 3.3 V বানান। Load নেয় 5 mA, আর Zener-এর অন্তত 5 mA পাওয়া উচিত। হিসাবের ঠিক নিচের E12 মান বেছে আসল
   current বের করুন। *প্রত্যাশিত:* হিসাবে 170 ohm, বাছাই 150 ohm, মোট `11.3 mA`।

কোনো current হিসাব করার আগে নিজের আঁকা ছবিতে প্রতিটি node-এর voltage লিখে ফেলুন। বেশির ভাগ ভুল ওখানেই মিলিয়ে যায়।

## ছোট অ্যাসাইনমেন্ট

5 V USB supply বা ফ্রি circuit simulator দিয়ে বানান: একটি 1N4148 বা 1N4007 diode, সঙ্গে series-এ 1 kilo-ohm resistor।

1. Diode আর resistor-এর voltage আগে অনুমান করুন, তারপর দুটোই মাপুন। যোগফল supply-এর voltage-এর সমান হতে হবে।
2. Diode উল্টে দিন, আবার অনুমান করুন, আবার মাপুন।
3. Diode-এর সঙ্গে series-এ, forward দিকে একটি লাল LED যোগ করুন। নতুন current কত হবে অনুমান করুন।
4. একটি ফোন চার্জারের গায়ের লেখা পড়ুন, **না খুলে**। Input range, output voltage আর output current লিখুন, আর চারটি ধাপের কোনগুলো ভেতরে লুকিয়ে
   থাকতেই হবে তা ব্যাখ্যা করুন।

জমা দিন একটি টেবিল: অনুমান, মাপ, আর 0.1 V-এর বেশি প্রতিটি পার্থক্যের ব্যাখ্যা।

## সারসংক্ষেপ

* Diode anode থেকে cathode-এর দিকে current নেয় আর নিজে প্রায় 0.7 V (silicon) রাখে। Current সীমিত করে না।
* Bridge দুটি অর্ধতরঙ্গই কাজে লাগায়: peak = RMS x 1.414 - 1.4 V, আর 50 Hz-এ সেকেন্ডে 100টি ঢেউ।
* Ripple প্রায় I / (f x C)। সর্বনিম্ন বিন্দু output আর dropout voltage-এর যোগফলের ওপরে থাকতে হবে।
* Zener কাজ করে উল্টো দিকে, series resistor-সহ। যাচাই করুন ব্যাটারির সর্বনিম্ন voltage-এ এবং load ছাড়া।
* Linear regulator-এর তাপ (input - output) x current। পার্থক্য বড় হলে switching converter নিন।
* এরপর শিখবেন **transistor** দিয়ে ছোট সিগন্যালে বড় current নিয়ন্ত্রণ করা।
