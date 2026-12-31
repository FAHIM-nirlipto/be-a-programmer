---
title: "Operational Amplifier"
objectives:
  - "Op-amp-কে comparator হিসেবে ব্যবহার করা, আর negative feedback কেন তাকে নিখুঁত amplifier বানায় তা ব্যাখ্যা করা।"
  - "দুটি সোনালি নিয়ম দিয়ে inverting, non-inverting ও buffer সার্কিট হিসাব করা।"
  - "Supply-এর সীমা, input offset, bandwidth ও slew rate ধরে একটি নকশা যাচাই করা।"
  - "Comparator-এ hysteresis যোগ করা, যাতে noise-এর কারণে সেটি বারবার চালু-বন্ধ না হয়।"
quiz:
  - question: "একটি op-amp চলছে 0 V আর 5 V-এ, কোনো feedback নেই। + input 2.50 V-এ, - input 2.45 V-এ। Output কী করবে?"
    options:
      - "0.05 V দেবে, মানে দুই input-এর পার্থক্য"
      - "4.95 V দেবে, মানে দুই input-এর যোগফল"
      - "0 V-এ যাবে, কারণ - input জোড়া আছে"
      - "যতটা পারে ওপরে উঠবে, কারণ + input বেশি"
    explanation: "Feedback না থাকলে gain প্রায় 100,000। 0.05 V-এর জন্যও 5000 V লাগত, তাই output নিজের ওপরের সীমায় গিয়ে থামে। এটাই comparator।"
  - question: "একটি non-inverting amplifier-এ Rf = 33 kilo-ohm, Rg = 10 kilo-ohm। Input 0.5 V হলে এটি কী প্রিন্ট করে?"
    explanation: "Non-inverting gain হলো 1 + Rf / Rg = 4.3, আর 0.5 V x 4.3 = 2.15 V।"
  - question: "কোন কথাটি কেবল তখনই সত্য, যখন negative feedback কাজ করছে আর output তার সীমায় আটকে নেই?"
    options:
      - "Input প্রায় কোনো current নেয় না"
      - "দুই input-এর voltage প্রায় সমান"
      - "Output supply-র ওপরে যেতে পারে না"
      - "Feedback ছাড়া gain খুব বড়"
    explanation: "দুই input-এর পার্থক্য প্রায় শূন্য না হওয়া পর্যন্ত output সরতে থাকে। Negative feedback না থাকলে, কিংবা output সীমায় ঠেকে গেলে, দুই input আলাদা হতে পারে।"
  - question: "100 kilo-ohm resistor-এর একটি voltage divider আর ADC input-এর মাঝখানে আমরা buffer (gain 1) বসাই কেন?"
    options:
      - "Buffer divider থেকে প্রায় কোনো current নেয় না, কিন্তু ADC-কে current দিতে পারে"
      - "Buffer voltage দ্বিগুণ করে, তাতে ADC-র range বাড়ে"
      - "Buffer সিগন্যালের সব noise সরিয়ে দেয়"
      - "Buffer ADC-কে বাঁচায়, কারণ সে সবসময় 0 V দেয়"
    explanation: "Voltage একই থাকে, কিন্তু divider-এর ওপর আর load পড়ে না। Series ও parallel সার্কিটের লেসনে দেখা loading সমস্যার সমাধান এটাই।"
  - question: "5 V-এ চলা LM358-এর output প্রায় 3.5 V পর্যন্ত ওঠে। এটি কী প্রিন্ট করে?"
    explanation: "0.8 V x 5.7 হতো 4.56 V, কিন্তু output 3.5 V-এই থেমে যায়। সিগন্যাল কেটে গেছে (clipping)।"
  - question: "একটি op-amp-এর gain bandwidth product 1 MHz। আপনার লাগবে gain 100। মোটামুটি কত frequency পর্যন্ত কাজ করবে?"
    options:
      - "1 MHz, কারণ datasheet তা-ই বলছে"
      - "100 MHz, কারণ gain bandwidth-কে গুণ করে"
      - "10 kHz, কারণ 1 MHz / 100 = 10 kHz"
      - "100 kHz, কারণ gain-এর বর্গমূল ধরতে হয়"
    explanation: "Gain গুণ bandwidth স্থির থাকে। 10 kHz-এর সীমায় amplitude আগেই প্রায় 71 শতাংশে নেমে আসে, তাই হাতে কিছুটা জায়গা রাখুন।"
  - question: "সন্ধ্যায় একটি night light দপদপ করে, কারণ sensor-এর voltage threshold-এর আশেপাশে একটু কাঁপে। কীসে কাজ হবে?"
    options:
      - "Supply voltage বাড়ালে"
      - "দুটি আলাদা threshold রাখলে, একটি চালুর জন্য, একটি বন্ধের জন্য"
      - "Gain 100-এর negative feedback দিলে"
      - "LED-র resistor বড় করলে"
    explanation: "এর নাম hysteresis। একবার বদলে যাওয়ার পর output আবার বদলাতে হলে সিগন্যালকে noise-এর চেয়ে বেশি পথ ফিরে আসতে হয়।"
exercise:
  prompt: >
    একটি non-inverting amplifier-এ Rf = 22 kilo-ohm, Rg = 10 kilo-ohm। Input 0.4 V হলে output হওয়ার কথা `1.28 V`। প্রোগ্রামটি কম
    দেখায়, কারণ সেখানে অন্য ধরনের amplifier-এর সূত্র বসানো। ঠিক করুন।
  hint: "Non-inverting gain কখনো 1-এর কম হতে পারে না। সূত্রে কী বাদ পড়েছে?"
---

## কেন এটা গুরুত্বপূর্ণ

Sensor অনেক সময় খুব নিচু গলায় কথা বলে। Temperature sensor প্রতি ডিগ্রিতে বদলায় 10 millivolt, আর ওজন মাপার load cell তার পুরো range-এ মাত্র কয়েক
millivolt। Microcontroller মাপে 0 থেকে 3.3 V, তাই তার range-এর বেশিটাই নষ্ট হয়। **Operational amplifier**, সংক্ষেপে op-amp, এমন সিগন্যালকে বড়
করে, দুটির তুলনা করে, কিংবা sensor-এর ওপর load না ফেলে সামনে পাঠিয়ে দেয়। দাম কম, আর ঠিক কী করবে তা আপনি ঠিক করে দেন দুটি resistor দিয়ে।

## সহজ ব্যাখ্যা

Op-amp-এর দুটি input, **+** (non-inverting) আর **-** (inverting), একটি output, আর দুটি supply pin। তার নিয়মটা ছোট:

```text
output = A x (V+  -  V-)        A = open-loop gain, typically about 100,000
```

Output কখনো supply-র সীমার বাইরে যেতে পারে না। একে ব্যবহার করার পুরোপুরি আলাদা দুটি উপায় আছে।

**Feedback ছাড়া: comparator।** সামান্যতম পার্থক্যেই output এক সীমায় চলে যায়। + বেশি হলে output ওপরে, - বেশি হলে নিচে। "অন্ধকার হয়েছে
কি?" ধরনের হ্যাঁ-না প্রশ্নের উত্তর এভাবে মেলে।

**Negative feedback-সহ: amplifier।** Output-এর একটা অংশ ফিরে যায় **-** input-এ। Output বেশি উঠে গেলে - input-ও ওঠে, আর সেটাই output-কে আবার নামিয়ে
আনে। শেষে output থিতু হয় সেখানে, যেখানে দুই input প্রায় সমান। এখান থেকেই আসে **দুটি সোনালি নিয়ম**:

1. Input (প্রায়) কোনো current নেয় না।
2. Negative feedback থাকলে দুই input সমান করতে যা দরকার, output তা-ই করে, যতক্ষণ সে নিজের সীমার ভেতরে থাকে।

| সার্কিট | সূত্র | সাধারণ ব্যবহার |
|---|---|---|
| Buffer (output সরাসরি - এ) | Vout = Vin | বেশি resistance-এর sensor |
| Non-inverting | Vout = Vin x (1 + Rf / Rg) | sensor-এর ধনাত্মক voltage বড় করা |
| Inverting | Vout = -Vin x Rf / Rin | অডিও, সিগন্যাল যোগ করা |

Inverting সার্কিটে input ধনাত্মক হলে output ঋণাত্মক হয়। একটিমাত্র ব্যাটারিতে ঋণাত্মক voltage নেই, তাই + input-কে জোড়া হয় মাঝামাঝি একটা reference-এ,
যেমন 2.5 V, আর সবকিছু ওই বিন্দুকে ঘিরে ওঠানামা করে।

## বাস্তব জীবনের উপমা

ভাবুন একজন চালক রাস্তার সাদা দাগ দেখে গাড়ি চালাচ্ছেন। গাড়ি একটু ডানে সরলেই তিনি স্টিয়ারিং একটু বাঁয়ে ঘোরান। কত ডিগ্রি ঘোরাতে হবে তা আগে থেকে
জানার দরকার নেই, কারণ তিনি সারাক্ষণ *পার্থক্যটা* শুধরে নিচ্ছেন। এটাই negative feedback। ইঞ্জিন কত শক্তিশালী তাতে খুব একটা যায় আসে না, যেমন A-র
ঠিক মান কত তাতেও যায় আসে না। আর দাগের দিকে না তাকিয়ে একই জোরে স্টিয়ারিং ঘোরালে গাড়ি সোজা রাস্তার কোনো এক পাশের খাদে। সেটা হলো comparator।

## ছবিতে ব্যাখ্যা

```text
 NON-INVERTING                                INVERTING (around a reference)

 in ------------|+\                           in --[ Rin ]--+-----[ Rf ]-----+
                |  >-----+---- out                          |                |
          +-----|-/      |                                  +----|-\         |
          |              |                                       |  >--------+--- out
          +---[ Rf ]-----+                    2.5 V -------------|+/
          |
        [ Rg ]
          |
  0 V ----+
```

Non-inverting gain কেন 1 + Rf / Rg? নিয়ম 2 বলে, - input-এর voltage-ও Vin। তাই Rg দিয়ে যায় Vin / Rg। নিয়ম 1 অনুযায়ী এই current input থেকে আসতে পারে
না, কাজেই আসে output থেকে, Rf হয়ে। সুতরাং Vout = Vin + (Vin / Rg) x Rf = Vin x (1 + Rf / Rg)।

## কোড উদাহরণ

হাতে হিসাব: LM35 temperature sensor প্রতি ডিগ্রি সেলসিয়াসে 10 mV দেয়, তাই 50 ডিগ্রিতে 0.50 V। আমরা 5 V-এ একটি LM358 op-amp ব্যবহার করছি। তার output
supply-র প্রায় 1.5 V নিচ পর্যন্ত ওঠে, মানে 3.5 V। ADC নিতে পারে সর্বোচ্চ 3.3 V।

```text
largest useful gain      3.3 V / 0.50 V      = 6.6
standard values          Rf = 47k, Rg = 10k
real gain                1 + 47 / 10         = 5.7
output at 50 degrees     0.50 V x 5.7        = 2.85 V    (below 3.3 V, below 3.5 V)
output at 25 degrees     0.25 V x 5.7        = 1.425 V
```

মডেলটিতে আসল নিয়মটাই বসানো, A = 100,000 ধরে, যাতে দেখতে পান সোনালি নিয়মগুলো বাস্তবের কত কাছাকাছি:

```python
def amplifier(v_in, rf, rg, v_max, a=100_000):
    part = rg / (rg + rf)                  # this part of the output returns to the - input
    v_out = a * v_in / (1 + a * part)      # solution of v_out = a * (v_in - part * v_out)
    return min(max(v_out, 0.0), v_max)     # the output cannot leave its limits

print("temp    in    out")
for temp in (0, 25, 50, 60, 70):
    v_in = temp * 0.010
    v_out = amplifier(v_in, 47_000, 10_000, v_max=3.5)
    note = "  above 3.3 V, dangerous for the ADC" if v_out > 3.3 else ""
    print(f"{temp:3} {v_in:6.2f} {v_out:6.2f}{note}")

for a in (1_000, 100_000, 1_000_000):
    print("A =", a, "-> gain", round(amplifier(0.5, 47_000, 10_000, 3.5, a) / 0.5, 3))
```

আউটপুট:

```text
temp    in    out
  0   0.00   0.00
 25   0.25   1.42
 50   0.50   2.85
 60   0.60   3.42  above 3.3 V, dangerous for the ADC
 70   0.70   3.50  above 3.3 V, dangerous for the ADC
A = 1000 -> gain 5.668
A = 100000 -> gain 5.7
A = 1000000 -> gain 5.7
```

## ধাপে ধাপে বিশ্লেষণ

1. `part` আসলে একটি voltage divider: output-এর 10k / 57k অংশ ফিরে যায় - input-এ।
2. সমীকরণের দুই পাশেই output আছে, কারণ op-amp-এর input তার নিজের output-এর ওপর নির্ভর করে। `v_out`-এর জন্য সমাধান করলে কোডের সূত্রটা পাওয়া যায়।
3. `a` খুব বড় হলে হরের 1-এর কোনো গুরুত্ব থাকে না, `a` কাটাকাটি হয়ে যায়। থাকে 1 / `part` = 5.7। সোনালি নিয়ম এটাই।
4. শেষ তিন লাইনে feedback-এর জোর দেখা যায়। A বদলায় 1000 গুণ, অথচ gain বদলায় 1 শতাংশেরও কম।
5. `min` আর `max` হলো supply-র সীমা। প্রায় 61 ডিগ্রি থেকে output 3.5 V-এ আটকে যায়, তাপমাত্রা আর পড়া যায় না। এর নাম **clipping**।
6. 58 ডিগ্রির ওপরে output 3.3 V ছাড়িয়ে যায়। Sensor অতটা গরম হওয়ার সম্ভাবনা থাকলে gain কমান, নয়তো pin-কে সুরক্ষা দিন।

প্রতিটি নকশায় বাস্তবের চারটি সীমা মাথায় রাখতে হয়। LM358-এর মানগুলো সাধারণ মান, তাই আপনার chip-এর datasheet-এ মিলিয়ে নিন।

* **Output swing।** LM358 প্রায় 0 V পর্যন্ত নামে, কিন্তু ওঠে শুধু supply - 1.5 V পর্যন্ত। MCP6002-এর মতো rail-to-rail op-amp দুই প্রান্তেরই খুব কাছে যায়।
* **Input offset।** দুই input-এ কয়েক millivolt পর্যন্ত ফারাক থাকে (সাধারণ LM358: 25 ডিগ্রিতে সর্বোচ্চ 7 mV)। প্রতি ডিগ্রিতে 10 mV হলে ভুল হতে পারে 0.7 ডিগ্রি
  পর্যন্ত।
* **Gain bandwidth product।** প্রায় 0.7 MHz। Gain 5.7 হলে থাকে প্রায় 123 kHz, তাপমাত্রা মাপতে যা লাগে তার চেয়ে ঢের বেশি।
* **Slew rate।** প্রতি microsecond-এ প্রায় 0.3 V। Output এর চেয়ে দ্রুত বদলাতে পারে না, তাই বড় ও দ্রুত সিগন্যাল বিকৃত হয়।

## আরেকটি উদাহরণ

অন্ধকার হলে একটি night light জ্বলবে। Light-dependent resistor (LDR) আর 10 kilo-ohm মিলে একটি divider, অন্ধকারে যার voltage কমে। 2.5 V threshold-এর সাদামাটা
comparator সন্ধ্যায় দপদপ করত। তাই output থেকে **+** input-এ 100 kilo-ohm দিয়ে **positive feedback** দিচ্ছি। Op-amp-টি rail-to-rail, তাই output হয় 0 V নয় 5 V।

```text
 +5 V ---+------------+
         |            |
       [LDR]        [10k]
         |            |
         +------------|---------|-\
         |            |         |  >-----+---- out --[1k]-- LED -- 0 V
         |            +---------|+/      |
         |            |                  |
         |            +-----[100k]-------+
         |            |
       [10k]        [10k]
         |            |
  0 V ---+------------+
```

```python
def threshold(v_out, vcc=5.0, r1=10_000, r2=10_000, rf=100_000):
    return (vcc / r1 + v_out / rf) / (1 / r1 + 1 / r2 + 1 / rf)

print(f"threshold {threshold(0):.2f} V while off, {threshold(5):.2f} V while on")

readings = [3.20, 2.70, 2.52, 2.48, 2.51, 2.45, 2.35, 2.44, 2.52, 2.49, 2.58, 2.70]

simple = [v < 2.5 for v in readings]
state, stable = False, []
for v in readings:
    state = v < threshold(5 if state else 0)
    stable.append(state)

for name, states in (("simple", simple), ("hysteresis", stable)):
    changes = sum(a != b for a, b in zip(states, states[1:]))
    print(f"{name:10}", "".join("#" if s else "." for s in states), changes, "changes")
```

এখানে নতুন যা আছে:

* প্রথম লাইন `threshold 2.38 V while off, 2.62 V while on`। Output নিজের threshold নিজেই সরিয়ে দেয়। এটা Kirchhoff লেসনের node analysis: + input-এ তিনটি
  resistor এসে মিলেছে।
* সাদামাটা comparator বদলায় 6 বার, hysteresis-সহটি মাত্র 2 বার: একবার জ্বলে, একবার নেভে।
* 2.38 V আর 2.62 V-এর মাঝে সার্কিট আগের অবস্থাই ধরে রাখে, মানে তার এক bit স্মৃতি আছে। তাকে নাড়াতে হলে noise 0.24 V-এর বেশি হতে হবে।
* **-** এ feedback দিলে output শান্ত হয়, **+** এ দিলে ঝট করে এক সীমায় চলে যায়। Op-amp-এ সবচেয়ে বেশি যে ভুল হয়, তা হলো এই দুই input গুলিয়ে ফেলা।
* দ্রুত বা নিখুঁত switching-এর জন্য আলাদা comparator chip আছে। সেগুলোর অনেকেই output শুধু নিচে টানতে পারে, তাই pull-up resistor লাগে।

## সাধারণ ভুলগুলো

* **+ আর - উল্টে ফেলা।** Amplifier তখন এক সীমায় আটকে থাকে। আগে দেখুন: feedback কি - input-এ যাচ্ছে?
* **1 + Rf / Rg-এর 1 ভুলে যাওয়া।** দুই resistor সমান হলে gain হয় 2, 1 নয়।
* **Output-এ পুরো supply voltage আশা করা।** Datasheet-এ "output swing" পড়ুন, আর আসল সীমা দিয়ে হিসাব করুন।
* **একটিমাত্র ব্যাটারি থেকে ঋণাত্মক voltage চাওয়া।** Inverting amplifier-এর জন্য মাঝামাঝি একটা reference লাগে।
* **5 V-এর op-amp দিয়ে 3.3 V pin চালানো।** Sensor-এর একটা অস্বাভাবিক মানই pin নষ্ট করে দিতে পারে। Op-amp-টি 3.3 V-এ চললে তাকেও 3.3 V দিন।
* **Supply pin-এর কাছে 100 nF capacitor না দেওয়া।** সার্কিট নিজে নিজে কাঁপতে (oscillate) শুরু করতে পারে।
* **খুব ছোট resistor নেওয়া।** Rf = 47 ohm হলে op-amp-কে অনেক বেশি current দিতে হতো। 1 kilo-ohm থেকে 100 kilo-ohm দিয়ে শুরু করা ভালো।

## নিজে চেষ্টা করুন

আগে হাতে হিসাব করুন, তারপর কোড বদলে মিলিয়ে নিন।

1. **Gain।** Rf = 18 kilo-ohm, Rg = 2 kilo-ohm, input 0.30 V, 5 V-এ rail-to-rail op-amp। Gain আর output বের করুন। *প্রত্যাশিত:* `10.0` এবং `3.00 V`।
2. **Reference ঘিরে।** Inverting amplifier, Rin = 10 kilo-ohm, Rf = 22 kilo-ohm, reference 2.5 V, input 2.9 V। সূত্র: Vout = 2.5 - 2.2 x (Vin - 2.5)।
   *প্রত্যাশিত:* `1.62 V`।
3. **Slew rate।** Peak voltage Vp-র একটি sine-এর জন্য slew rate লাগে 2 x pi x f x Vp। LM358 (প্রতি microsecond-এ 0.3 V) 1 V peak-এ কত frequency দিতে পারে?
   *প্রত্যাশিত:* প্রায় `47.7 kHz`।

Output উদ্ভট মনে হলে আগে সীমা দেখুন, তারপর চিহ্ন, তারপর সূত্রের সেই 1।

## ছোট অ্যাসাইনমেন্ট

কাগজে একটি amplifier-এর নকশা করুন, তারপর simulator-এ বা 5 V USB supply দিয়ে breadboard-এ পরীক্ষা করুন:

1. Sensor দেয় 0 থেকে 0.4 V, ADC মাপে 0 থেকে 3.3 V। এমন E12 resistor বাছুন যাতে gain ADC-র range-এর অন্তত 75 শতাংশ কাজে লাগায়, কিন্তু ছাড়িয়ে না যায়।
2. 0, 0.1, 0.2, 0.3 ও 0.4 V-এর জন্য output হিসাব করুন।
3. MCP6002 দিয়ে সার্কিটটি বানান। Sensor-এর বদলে নিন একটি 10 kilo-ohm potentiometer, যার আগে series-এ 100 kilo-ohm resistor।
4. পাঁচটি বিন্দু মাপুন। পার্থক্যগুলো resistor-এর tolerance আর input offset দিয়ে ব্যাখ্যা করুন।

জমা দিন schematic, টেবিল, আর এক বাক্যে লিখুন sensor 1 V দিলে কী হবে।

## সারসংক্ষেপ

* Op-amp দুই input-এর পার্থক্যকে বিপুল পরিমাণে বাড়ায়। Feedback ছাড়া সে একটি comparator।
* Negative feedback দুই input সমান করে, আর gain ঠিক করে দুটি resistor: 1 + Rf / Rg, অথবা -Rf / Rin।
* Buffer উৎসের ওপর load না ফেলে voltage-এর হুবহু নকল দেয়।
* সূত্রে ভরসা করার আগে output swing, offset, bandwidth আর slew rate যাচাই করুন।
* Positive feedback দেয় hysteresis: দুটি threshold, কোনো দপদপানি নেই।
* এখন থেকে আমরা শুধু দুটি voltage ব্যবহার করব, high আর low। এরপর **logic gate**।
