---
title: "AC সিগন্যাল ও Filter"
objectives:
  - "frequency, period, peak, peak-to-peak ও RMS দিয়ে একটি alternating সিগন্যাল বর্ণনা করা।"
  - "capacitor বা inductor-এর reactance হিসাব করা এবং ঠিক নিয়মে resistor-এর সঙ্গে মেলানো।"
  - "নির্দিষ্ট cutoff frequency-র জন্য RC low-pass বা high-pass filter ডিজাইন করা।"
  - "filter-এর gain অনুপাত হিসেবে এবং decibel-এ পড়া।"
quiz:
  - question: "বাংলাদেশের মেইন লাইনের frequency 50 Hz। এক period কতক্ষণ?"
    options: ["50 ms", "0.2 s", "20 ms", "2 ms"]
    explanation: "T = 1 / f = 1 / 50 s = 0.02 s = 20 ms।"
  - question: "একটি sine wave-এর peak 10 V। তার RMS মান কত?"
    options: ["প্রায় 7.07 V", "5 V", "14.1 V", "0 V"]
    explanation: "sine-এর জন্য RMS = peak / 2-এর বর্গমূল = 7.07 V। 0 V হলো সাধারণ গড়, আর 14.1 V আসে ভাগের জায়গায় গুণ করলে।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "alternating সিগন্যালের গড় 0। +3 আর -3-এর মধ্যে ওঠানামা করা square wave-এর RMS তার peak-এর সমান, কারণ বর্গটা সারাক্ষণই 9।"
  - question: "frequency দশ গুণ হলে capacitor-এর reactance-এর কী হয়?"
    options:
      - "দশ গুণ বড় হয়"
      - "একই থাকে, কারণ C তো বদলায়নি"
      - "একশ ভাগের এক ভাগ হয়"
      - "দশ ভাগের এক ভাগ হয়"
    explanation: "Xc = 1 / (2 pi f C)। frequency আছে ভাগের নিচে, তাই দ্রুত পরিবর্তন capacitor আরও সহজে যেতে দেয়।"
  - question: "300 Ω resistor আর 400 Ω reactance-এর একটি capacitor series-এ। impedance-এর মান কত?"
    options: ["700 Ω", "500 Ω", "100 Ω", "171 Ω"]
    explanation: "resistance আর reactance পরস্পরের সমকোণে থাকে: 300 x 300 + 400 x 400-এর বর্গমূল 500 ohm।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "voltage-এ প্রতি দশ গুণ মানে 20 dB। gain 1 হলে 0 dB, আর 1-এর নিচে হলে মান ঋণাত্মক।"
  - question: "একটি তাপমাত্রার সেন্সর ধীরে বদলানো voltage দেয়, তার উপর আছে দ্রুত noise। কোন সার্কিট কাজে লাগবে, আর output কোথা থেকে নেবেন?"
    options:
      - "Low-pass, output capacitor-এর দুই মাথা থেকে"
      - "High-pass, output resistor-এর দুই মাথা থেকে"
      - "Low-pass, output resistor-এর দুই মাথা থেকে"
      - "High-pass, output capacitor-এর দুই মাথা থেকে"
    explanation: "ধীর সিগন্যালটা থাকবে, দ্রুত noise যাবে, তাই low-pass। দ্রুত পরিবর্তনের কাছে capacitor প্রায় ground-এ short-এর মতো, তাই তার দুই মাথার output ছোট হয়ে যায়।"
exercise:
  prompt: >
    একটি RC filter-এ R = 10 kΩ আর C = 100 nF। প্রোগ্রামটির hertz-এ cutoff frequency আর সেই frequency-র period millisecond-এ
    প্রিন্ট করার কথা: `159.2 Hz` ও `6.28 ms`। frequency-র সূত্রে কিছু একটা বাদ পড়েছে। ঠিক করুন।
  hint: "1 / (R x C) গোনে প্রতি সেকেন্ডে কত radian। পুরো এক চক্রে থাকে 2 x pi radian।"
---

## কেন এটা গুরুত্বপূর্ণ

গান, রেডিও, মেইন লাইন আর সেন্সরের তারের noise, সবার মধ্যে একটা মিল: voltage বারবার একই ধাঁচে বদলায়। কত দ্রুত আর কত জোরে বদলায় তা
বলতে পারলে দরকারি জিনিসটাকে ঝামেলা থেকে আলাদা করা যায়। একটা প্রোগ্রাম প্রতি সেকেন্ডে তাপমাত্রা পড়ে, আর মান দুই ডিগ্রি করে লাফায়।
সবার আগে তার ভালো software লাগবে, এমন নয়। অনেক সময় লাগে একটা resistor আর একটা capacitor। একই filter তিন লাইন কোডেও লেখা যায়,
আর সেটাও আপনি করবেন।

## সহজ ব্যাখ্যা

**Direct current (DC)** সব সময় এক দিকে বয়। **Alternating current (AC)** বারবার দিক বদলায়। সবচেয়ে জরুরি আকৃতি হলো sine wave।
চারটি সংখ্যা তার বর্ণনা দেয়:

```text
frequency f     cycles per second, unit hertz (Hz)
period T        duration of one cycle                 T = 1 / f
peak Vp         highest value, measured from zero
peak-to-peak    from the lowest to the highest value  Vpp = 2 x Vp
```

sine wave-এর গড় শূন্য, অথচ সে resistor গরম করতে পারে। তাই কাজের মান হলো **RMS** (root mean square): যে DC voltage resistor-কে
ঠিক ততটাই গরম করত।

```text
RMS = square root of the average of the squares
sine wave only:   Vrms = Vp / 1.414        Vp = Vrms x 1.414
```

AC supply-র voltage বলা হয় RMS-এ। তাই 220 V RMS-এর মেইন লাইনের peak ওঠে 311 V পর্যন্ত, প্রতি দিকে সেকেন্ডে পঞ্চাশ বার। সংখ্যাটা শুধু
এটুকু বোঝানোর জন্য যে মেইন লাইন এত বিপজ্জনক কেন। এই ট্র্যাকে কোনো কিছুই তার সঙ্গে যুক্ত হয় না।

**Reactance।** voltage যত দ্রুত বদলায়, capacitor তত বেশি current বয়। এটা এমন এক resistance-এর মতো, যা frequency-র উপর নির্ভর করে।
inductor-এর বেলায় উল্টো:

```text
Xc = 1 / (2 x pi x f x C)      falls with the frequency
XL = 2 x pi x f x L            rises with the frequency       both in ohm
```

reactance শক্তিকে তাপ বানায় না, আর তার current ও voltage পরস্পর থেকে সিকি চক্র সরে থাকে। তাই resistance-এর সঙ্গে সরাসরি যোগ করা
যায় না। resistance আর reactance থাকে সমকোণে, আর পিথাগোরাসের নিয়মে আসে **impedance** Z:

```text
|Z| = square root of (R x R + X x X)
```

**Filter।** voltage divider-এর একটা resistor-এর জায়গায় capacitor বসান, দেখবেন ভাগটা এখন frequency-র উপর নির্ভর করে। **Low-pass**
ধীর সিগন্যাল যেতে দেয়, **high-pass** দ্রুত সিগন্যাল। সীমানাটা হলো **cutoff frequency**, যেখানে R আর Xc সমান:

```text
fc = 1 / (2 x pi x R x C)      at fc the output has 70.7 % of the input, that is -3 dB
gain in decibel = 20 x log10(Vout / Vin)
```

## বাস্তব জীবনের উপমা

ভারী দোলনায় বসা একটা বাচ্চাকে ঠেলুন। ধীরে ঠেললে দোলনা আপনার হাতের সঙ্গে চলে। হাত খুব দ্রুত সামনে-পেছনে নাড়লে দোলনা প্রায় নড়েই না:
এটাই low-pass। High-pass হলো আপনার নাকের মতো। নতুন গন্ধ সঙ্গে সঙ্গে টের পান, কিন্তু একই ঘরে কয়েক মিনিট থাকলে আর পান না। শুধু
পরিবর্তনটুকু পার হয়, স্থির অংশটা নয়।

## ছবিতে ব্যাখ্যা

```text
   LOW-PASS                               HIGH-PASS

   in ---[ R ]---+--- out                 in ---| |---+--- out
                 |                               C    |
               ----- C                               [ ]
               -----                                 [ ] R
                 |                                    |
                GND                                  GND

   gain                                   gain
    1 |*****                               1 |            *****
      |      *                               |         *
  0.7 |- - - - *                         0.7 |- - - - *
      |          *                           |     *
    0 +--------+----***--> f               0 +***-----+---------> f
               fc                                     fc
```

দুই সার্কিটের যন্ত্রাংশ একই। শুধু output নেওয়ার জায়গাটা আলাদা।

## কোড উদাহরণ

হাতে: R = 1.6 kΩ (E24) আর C = 100 nF-এর একটা low-pass। 1000 Hz সিগন্যালের কতটা বাকি থাকে?

```text
cutoff        fc = 1 / (6.283 x 1600 x 0.0000001) = 994.7 Hz
reactance     Xc = 1 / (6.283 x 1000 x 0.0000001) = 1591.5 ohm
impedance     |Z| = root(1600 x 1600 + 1591.5 x 1591.5) = 2256.8 ohm
gain          Xc / |Z| = 1591.5 / 2256.8 = 0.705
```

```python
import math

R = 1600
C = 100e-9

def low_pass_gain(f):
    xc = 1 / (2 * math.pi * f * C)
    return xc / math.sqrt(R ** 2 + xc ** 2)

def high_pass_gain(f):
    xc = 1 / (2 * math.pi * f * C)
    return R / math.sqrt(R ** 2 + xc ** 2)

def decibel(gain):
    return round(20 * math.log10(gain), 1) + 0.0    # + 0.0 turns -0.0 into 0.0

print(f"cutoff: {1 / (2 * math.pi * R * C):.1f} Hz")
for f in (10, 100, 1000, 10_000, 100_000):
    low = low_pass_gain(f)
    high = high_pass_gain(f)
    print(f"{f:>6} Hz  low {low:.3f} {decibel(low):6.1f} dB"
          f"   high {high:.3f} {decibel(high):6.1f} dB")
```

## ধাপে ধাপে বিশ্লেষণ

1. `low_pass_gain` হলো তৃতীয় লেসনের সেই voltage divider, নিচে Xc আর মোট হিসেবে Z। সাধারণ যোগের জায়গা নিয়েছে বর্গমূল।
2. high-pass-এ output নেওয়া হয় resistor-এর দুই মাথা থেকে, তাই ভগ্নাংশের উপরে `R`।
3. প্রথম লাইন `cutoff: 994.7 Hz`।
4. 100 Hz-এ low-pass-এর gain 0.995। cutoff-এর অনেক নিচের সিগন্যাল প্রায় অক্ষত পার হয়।
5. 1000 Hz cutoff-এর একদম কাছে, সেখানে দুই filter-ই দেয় প্রায় 0.7: −3.0 dB।
6. 10 kHz-এ low-pass দেয় 0.099, মানে −20.1 dB, আর 100 kHz-এ −40.0 dB। **cutoff-এর উপরে frequency প্রতি দশ গুণ বাড়লে voltage
   আরও দশ ভাগের এক ভাগ হয়।** ঢালটা মৃদু। সাধারণ RC filter কোনো দেয়াল নয়।
7. দুই gain যোগ করলে 1 হয় না। cutoff-এ দুটোই 0.7, কারণ voltage দুটি পরস্পর থেকে সরে থাকে।

## আরেকটি উদাহরণ

"1.414 দিয়ে ভাগ" কথাটা সত্যি শুধু sine wave-এর জন্য। অন্য আকৃতি হলে ফিরতে হয় সংজ্ঞায়: বর্গ, গড়, বর্গমূল। sample-এর একটা লিস্ট
পেলে প্রোগ্রাম এটা করে দিতে পারে, digital oscilloscope-ও তা-ই করে।

```python
import math

def rms(samples):
    return math.sqrt(sum(s * s for s in samples) / len(samples))

N = 1000
peak = 5.0
sine = [peak * math.sin(2 * math.pi * k / N) for k in range(N)]
square = [peak if k < N / 2 else -peak for k in range(N)]
triangle = [peak * (1 - 4 * abs(k / N - 0.5)) for k in range(N)]
pwm = [peak if k < N * 0.25 else 0.0 for k in range(N)]

for name, wave in [("sine", sine), ("square", square),
                   ("triangle", triangle), ("pwm 25 %", pwm)]:
    average = round(sum(wave) / N, 6) + 0.0
    print(f"{name:9} average {average:5.2f} V   rms {rms(wave):.2f} V")

print(f"heat of the pwm in 100 ohm: {rms(pwm) ** 2 / 100 * 1000:.1f} mW")
```

এখানে নতুন যা আছে:

* চারটি সিগন্যালের peak একই, 5 V, অথচ RMS মান 3.54 V, 5.00 V, 2.89 V আর 2.50 V।
* প্রথম তিনটি alternating আকৃতির গড় 0। PWM সিগন্যাল হলো এমন একটা pin, যা সময়ের চার ভাগের এক ভাগ চালু থাকে; তার গড় 1.25 V।
* PWM সিগন্যালের তাপ `62.5 mW`। মিলিয়ে দেখুন: 100 Ω-এ 5 V মানে 250 mW, আর চার ভাগের এক ভাগ সময় মানে চার ভাগের এক ভাগ তাপ। গড়
  voltage ধরলে আসত মাত্র 15.6 mW, যা ভুল।
* সস্তা multimeter এমনভাবে AC মাপে যে শুধু sine wave-এই মান ঠিক আসে। গায়ে "True RMS" লেখা থাকলে অন্য আকৃতিও ঠিকমতো মাপে।

## সাধারণ ভুলগুলো

* **2 × π ভুলে যাওয়া।** 1 / (R × C) hertz-এ cutoff নয়; সেটা 6.28 গুণ বড়।
* **R আর X যোগ করা।** 300 Ω আর 400 Ω এখানে দেয় 500 Ω, 700 Ω নয়।
* **peak আর RMS গুলিয়ে ফেলা।** capacitor-কে সইতে হয় *peak* voltage। 12 V RMS-এর sine ওঠে 17 V পর্যন্ত।
* **cutoff-এ দেয়াল আশা করা।** fc-তেও 70 % পার হয়ে যায়। noise সরাতে cutoff রাখুন noise-এর অনেক নিচে, তবে আপনার সিগন্যালের বেশ
  উপরে।
* **filter-এ load চাপানো।** পরের সার্কিট বসে capacitor-এর parallel-এ। তার resistance R-এর অন্তত দশ গুণ হওয়া উচিত।
* **বেশি filter করা।** cutoff খুব নিচে হলে সেন্সর ধীর হয়ে যায়: alarm বাজে দেরিতে।
* **311 V সত্যি কি না দেখতে মেইন লাইন মাপা।** একদম না। signal generator, sound card-এর output বা simulator একই আকৃতি নিরাপদে
  দেখায়।

## নিজে চেষ্টা করুন

1. **Period।** একটা সুরের frequency 440 Hz। এক period কতক্ষণ? *প্রত্যাশিত:* `2.27 ms`।
2. **Reactance।** 50 Hz-এ 1 µF-এর Xc কত, আর 1 kHz-এ 10 mH-এর XL কত? *প্রত্যাশিত:* `3183 ohm` ও `62.8 ohm`।
3. **Filter ডিজাইন।** C = 10 µF-এর একটা low-pass-এর cutoff চাই প্রায় 1 Hz। ideal R, E12 মান আর আসল cutoff কত?
   *প্রত্যাশিত:* `15.9 kilo-ohm`, `15 kilo-ohm`, `1.06 Hz`।

ফল অদ্ভুত লাগলে সবার আগে C-এর উপসর্গটা দেখুন। nanofarad আর microfarad-এর তফাত 1000 গুণ।

## ছোট অ্যাসাইনমেন্ট

একটা আলোর সেন্সরের voltage কয়েক সেকেন্ডে বদলায়, আর বাতিগুলো তাতে 100 Hz-এর কাঁপুনি যোগ করে। এমন একটা RC low-pass ডিজাইন করুন যা
1 Hz সিগন্যালের অন্তত 95 % যেতে দেয়, আর 100 Hz-এর কাঁপুনির 10 %-এর কম রাখে। আগে হাতে দেখান, cutoff frequency কোন সীমার মধ্যে
থাকলে দুটি শর্তই মেলে। তারপর R 1 kΩ থেকে 100 kΩ-এর মধ্যে রেখে E12 মান বাছুন, আর এই লেসনের পাইথন ফাংশন দিয়ে দুটি gain-ই যাচাই
করুন। simulator-এ 1 Hz আর 100 Hz-এর দুটি source series-এ দিয়ে ডিজাইনটা পরীক্ষা করুন। শেষে লিখুন, হঠাৎ একটা পরিবর্তনের 95 %
পর্যন্ত পৌঁছাতে filter-এর কত সময় লাগে। আগের লেসনের τ কাজে লাগান।

## সারসংক্ষেপ

* T = 1 / f। RMS হলো একই তাপ দেয় এমন DC মান; peak / 1.414 খাটে শুধু sine-এ।
* frequency বাড়লে Xc কমে, XL বাড়ে। R-এর সঙ্গে এরা মেলে পিথাগোরাসের নিয়মে।
* fc = 1 / (2 π R C)। fc-তে gain 0.707 বা −3 dB, আর তার পরে প্রতি দশ গুণে 20 dB করে কমে।
* Low-pass: output capacitor-এর দুই মাথায়। High-pass: output resistor-এর দুই মাথায়।
* cutoff বাছুন সিগন্যাল আর noise-এর মাঝখানে, আর load ও দেরির দিকে খেয়াল রাখুন।
* এরপর আসছে diode, যা current-কে শুধু এক দিকে যেতে দেয় আর AC-কে DC বানায়।
