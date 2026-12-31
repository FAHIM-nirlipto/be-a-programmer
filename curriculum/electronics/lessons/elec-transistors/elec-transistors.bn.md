---
title: "Transistor"
objectives:
  - "BJT আর MOSFET কীভাবে ছোট সিগন্যাল দিয়ে বড় current নিয়ন্ত্রণ করে তা ব্যাখ্যা করা।"
  - "Saturation-এর জন্য base resistor হিসাব করা, আর তা pin-এর সীমার সঙ্গে মিলিয়ে দেখা।"
  - "হাতে যে gate voltage আছে তাতেই পুরোপুরি on হয় এমন MOSFET বাছা, আর তার তাপ হিসাব করা।"
  - "Flyback diode দিয়ে switch-কে রক্ষা করা, এবং সহজ একটি amplifier-এর bias হিসাব করা।"
quiz:
  - question: "Microcontroller-এর একটি pin 20 mA দিতে পারে, আর ছোট একটি motor-এর লাগে 150 mA। Motor লাগানোর ঠিক উপায় কোনটি?"
    options:
      - "সরাসরি pin-এ, কারণ motor যা পায় শুধু তা-ই নেয়"
      - "Supply-তে, আর তার পথে একটি transistor যাকে pin নিয়ন্ত্রণ করে"
      - "Parallel-এ দুটি pin-এ, কারণ ছোট motor-এর জন্য 2 x 20 mA যথেষ্ট"
      - "10 ohm resistor হয়ে pin-এ, resistor-ই pin-কে বাঁচাবে"
    explanation: "150 mA দেয় supply, pin শুধু transistor-কে নিয়ন্ত্রণ করে। দুটি pin মিলেও মাত্র 40 mA হয়।"
  - question: "5 V pin-এ বসানো একটি transistor switch-এর জন্য এটি কী প্রিন্ট করে?"
    explanation: "Forced gain 10 ধরলে base পায় 8 mA। Resistor-এর দুই পাশে 4.3 V, তাই 4.3 V / 0.008 A = 537.5 ohm।"
  - question: "Datasheet বলছে current gain (hFE) অন্তত 100। তবু switch-এর হিসাবে আমরা gain 10 ধরি কেন?"
    options:
      - "কারণ transistor গরম হলে gain ঠিক 10-এ নেমে আসে"
      - "কারণ কম base current-এ ব্যাটারি বাঁচে"
      - "কারণ তা না হলে base resistor খুব ছোট হয়ে যেত"
      - "কারণ বাড়তি base current transistor-কে saturation-এ নিয়ে যায়, তখন voltage আর তাপ দুটোই কম থাকে"
    explanation: "hFE হলো active region-এর হিসাব। Switch-এ আমরা চাই VCE যত কম হয়, তাই active region-এ যা লাগে তার চেয়ে অনেক বেশি current base-এ দিই।"
  - question: "Low-side switch-এ relay coil-এর flyback diode কোথায় বসে?"
    options:
      - "Coil-এর দুই মাথায়, cathode ধনাত্মক supply-র দিকে"
      - "Coil-এর দুই মাথায়, anode ধনাত্মক supply-র দিকে"
      - "Coil-এর সঙ্গে series-এ, যাতে current এক দিকেই যায়"
      - "Pin আর base-এর মাঝখানে"
    explanation: "স্বাভাবিক অবস্থায় এই diode current আটকে রাখে। Transistor বন্ধ হলে coil-এর current voltage-এর ঝাঁকুনি না দিয়ে diode ঘুরে চলতে থাকে।"
  - question: "এই MOSFET কত ওয়াট তাপ তৈরি করে?"
    explanation: "পুরোপুরি on থাকা MOSFET ছোট একটি resistor-এর মতো, তাই P = I x I x R = 9 x 0.04 = 0.36 W।"
  - question: "একটি MOSFET-এর datasheet-এ লেখা \"VGS(th) = 2 to 4 V\" আর \"RDS(on) = 0.03 ohm at VGS = 10 V\"। 3.3 V pin কি এটি দিয়ে 2 A load চালু-বন্ধ করতে পারবে?"
    options:
      - "হ্যাঁ, কারণ 3.3 V সর্বনিম্ন threshold 2 V-এর চেয়ে বেশি"
      - "হ্যাঁ, কারণ gate কোনো current নেয় না"
      - "না, কারণ 3.3 V-এ resistance-এর নিশ্চয়তা নেই, MOSFET হয়তো আধখোলা থাকবে"
      - "না, কারণ saturation-এর জন্য MOSFET-এর base resistor লাগে"
    explanation: "Threshold-এ বয় খুব সামান্য current, অনেক সময় 0.25 mA। এমন MOSFET দরকার যার RDS(on) আপনার আসল gate voltage-এ বা তার নিচে উল্লেখ করা আছে।"
  - question: "একটি amplifier-এর collector resistor 4700 ohm, emitter resistor 1000 ohm। Input 0.1 V বাড়ল। Output কতটা বদলাল, এটি কী প্রিন্ট করে?"
    explanation: "এই stage-এর gain প্রায় -RC / RE। মাইনাস চিহ্নের মানে, input বাড়লে output কমে।"
exercise:
  prompt: >
    প্রোগ্রামটি 5 V pin-এ 100 mA load-এর জন্য base resistor হিসাব করে, কিন্তু ব্যবহার করে active region-এর gain। ফলে transistor
    saturation-এ যায় না, গরম হয়। Forced gain 10 ব্যবহার করুন, যাতে প্রোগ্রামটি `430 ohm` প্রিন্ট করে।
  hint: "ভুল মাত্র একটি সংখ্যায়। Switch-এ base পায় load current-এর দশ ভাগের এক ভাগ।"
---

## কেন এটা গুরুত্বপূর্ণ

Microcontroller-এর একটি pin প্রায় 20 mA দিতে পারে। LED-র জন্য তা যথেষ্ট, কিন্তু fan, relay, পাম্প বা LED strip-এর লাগে অনেক বেশি। এই
ফাঁকটা পূরণ করে **transistor**: ছোট একটা সিগন্যাল বড় current নিয়ন্ত্রণ করে। একই জিনিস অতি ক্ষুদ্র আকারে, শত শত কোটি সংখ্যায় বসে প্রতিটি
processor-এর logic gate তৈরি করে। Switch হিসেবে একটি transistor হিসাব করতে পারলে board নষ্ট না করেই আপনার কোডকে বাস্তব জগতের সঙ্গে
জুড়তে পারবেন।

## সহজ ব্যাখ্যা

দুটি পরিবারের সঙ্গে আপনার বারবার দেখা হবে।

**BJT (bipolar junction transistor), ধরন NPN।** এর আছে **base** (B), **collector** (C) আর **emitter** (E)। Base-এ অল্প current ঢুকলে collector
থেকে emitter-এ অনেক বেশি current যেতে পারে। Base আর emitter-এর মাঝে আছে একটি diode junction, তাই সেখানে প্রায় 0.7 V থাকে, আর base-এ
resistor লাগে।

* **Off**: base current নেই, collector current-ও নেই।
* **Active**: IC = hFE x IB। Transistor amplifier হিসেবে কাজ করে, collector আর emitter-এর মাঝে voltage বেশি থাকতে পারে।
* **Saturated**: base পায় দরকারের চেয়ে বেশি current। VCE নেমে আসে প্রায় 0.1 থেকে 0.3 V-এ। Switch-এর **on** অবস্থা এটাই।

একই মডেলের একেকটি transistor-এর hFE একেক রকম, যেমন 100 থেকে 300। তাই switch-এর বেলায় এর ওপর ভরসা করি না। আমরা ধরি প্রায় 10-এর
**forced gain**, মানে IB = IC / 10।

**MOSFET, ধরন N-channel, enhancement mode।** এর আছে **gate** (G), **drain** (D) আর **source** (S)। Gate আর source-এর মাঝের *voltage* drain থেকে
source-এর পথ খুলে দেয়। স্থির অবস্থায় gate প্রায় কোনো current নেয় না। পুরোপুরি on থাকা MOSFET ছোট একটি resistor-এর মতো আচরণ করে, নাম
**RDS(on)**, আর তার তাপ I x I x RDS(on)।

**Threshold voltage** VGS(th) একটা ফাঁদ। ওই voltage-এ MOSFET কেবল current নিতে *শুরু* করে। আসল প্রশ্ন হলো, কোন gate voltage-এ datasheet
RDS(on)-এর নিশ্চয়তা দিচ্ছে। 3.3 V pin-এর জন্য এমন MOSFET নিন যার RDS(on) 2.5 V-এ উল্লেখ করা আছে।

| প্রশ্ন | BJT (NPN) | MOSFET (N-channel) |
|---|---|---|
| কী দিয়ে নিয়ন্ত্রণ | base current | gate voltage |
| On অবস্থায় voltage drop | 0.1 থেকে 0.3 V | I x RDS(on) |
| কোথায় ভালো | কয়েক 100 mA পর্যন্ত load, সহজ amplifier | বড় current, দ্রুত PWM |
| সাধারণ ভুল | base resistor নেই বা খুব বড় | gate voltage কম, gate খোলা পড়ে আছে |

NPN আর N-channel সাধারণত load-এর **ground-এর দিকটা** চালু-বন্ধ করে (low-side switch)। ধনাত্মক দিক চালু-বন্ধ করতে লাগে PNP বা P-channel, যাদের
নিয়ন্ত্রণের কায়দা একটু আলাদা।

## বাস্তব জীবনের উপমা

সেচখালের বড় স্লুইসগেটের কথা ভাবুন। কৃষক এক হাতে ছোট একটা চাকা ঘোরান, আর হাজার হাজার লিটার পানি ছুটে যায়। শক্তিটা হাতের নয়, খালের
পানির; সার্কিটে সেই খাল হলো power supply। গেট আধখোলা থাকলে শোঁ শোঁ করে, কাঁপে, ক্ষয়ে যায়। আধখোলা transistor-ও ঠিক এভাবে গরম হয়।
Switch হিসেবে আপনি চান সেটি হয় পুরো বন্ধ, নয় পুরো খোলা থাকুক।

## ছবিতে ব্যাখ্যা

```text
 +5 V supply ---+-----------+
                |           |
              motor      K (ring)
                |         diode
                |           A
                +-----------+
                |
                C
 pin --[ R ]--- B   NPN
                E
                |
  0 V ----------+------------- 0 V of the microcontroller (common ground)

 pin HIGH:  pin -> R -> B -> E -> 0 V            small control current
            +5 V -> motor -> C -> E -> 0 V       large load current
 pin LOW:   motor current circles through the diode for a moment, then stops
```

Motor, relay আর valve আসলে **coil**, আর coil-এর current হুট করে থামতে পারে না। তার voltage V = L x (current-এর পরিবর্তন) / (সময়)। 10 mH-এর একটি
coil-এ 0.1 A চলছে, সেটা 10 microsecond-এ বন্ধ করলে তৈরি হতো 0.01 x 0.1 / 0.00001 = 100 V। ছোট transistor তাতে নষ্ট হয়ে যায়। **Flyback diode** সেই
current-কে নিরীহ একটা পথ দেয়।

## কোড উদাহরণ

আগে হাতে হিসাব: একটি fan 5 V থেকে 100 mA নেয়, pin-ও দেয় 5 V।

```text
base current     100 mA / 10             = 10 mA
base resistor    (5 V - 0.7 V) / 10 mA   = 430 ohm
E12 value below  390 ohm      real base current  4.3 V / 390 = 11.0 mA   (below 20 mA)
heat             0.2 V x 0.1 A           = 20 mW
```

আমরা হিসাবের ঠিক **নিচের** standard মানটা নিই, কারণ base current একটু বেশি হলে saturation আরও নিশ্চিত হয়। প্রোগ্রামটি কয়েকটি load-এর জন্য একই কাজ
করে:

```python
E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]
VALUES = [n * 10 ** d for d in range(5) for n in E12]     # 10 ohm to 820 kilo-ohm

def switch(v_pin, load_ma, pin_limit_ma=20):
    base_ma = load_ma / 10
    ideal = (v_pin - 0.7) / base_ma * 1000
    chosen = max(v for v in VALUES if v <= ideal)
    real_ma = (v_pin - 0.7) / chosen * 1000
    return ideal, chosen, real_ma, real_ma <= pin_limit_ma

for v_pin, load_ma in [(5, 100), (5, 30), (3.3, 100), (5, 300)]:
    ideal, chosen, real_ma, ok = switch(v_pin, load_ma)
    note = "ok" if ok else "too much for the pin, use a MOSFET"
    print(f"{v_pin} V, {load_ma} mA: {ideal:.0f} -> {chosen} ohm, base {real_ma:.1f} mA, {note}")
```

আউটপুট:

```text
5 V, 100 mA: 430 -> 390 ohm, base 11.0 mA, ok
5 V, 30 mA: 1433 -> 1200 ohm, base 3.6 mA, ok
3.3 V, 100 mA: 260 -> 220 ohm, base 11.8 mA, ok
5 V, 300 mA: 143 -> 120 ohm, base 35.8 mA, too much for the pin, use a MOSFET
```

## ধাপে ধাপে বিশ্লেষণ

1. `load_ma / 10` হলো forced gain। যেমন PN2222A-র saturation-এর মান দেওয়া আছে 150 mA collector আর 15 mA base current-এ, মানে একই অনুপাতে;
   collector আর emitter-এর মাঝে তখন সর্বোচ্চ 0.3 V।
2. `(v_pin - 0.7)` হলো resistor-এর ভাগে যে voltage থাকে। বাকিটা রেখে দেয় base-emitter junction।
3. `max(v for v in VALUES if v <= ideal)` হিসাবের মানের চেয়ে বেশি নয়, এমন সবচেয়ে বড় E12 মানটি খুঁজে দেয়।
4. `real_ma` যাচাই করে **বেছে নেওয়া** resistor দিয়ে, হিসাবের আদর্শ মান দিয়ে নয়। Pin-কে তো এই current-টাই দিতে হবে।
5. 300 mA-তে pin-কে 20 mA-র বেশি দিতে হতো। তখন MOSFET নিন, নয়তো এমন driver chip যার ভেতরে transistor stage তৈরিই আছে।
6. Motor-এর current কখনো pin দিয়ে যায় না। তা আসে supply থেকে, শুধু **ground** এক। Ground এক না হলে base current-এর ফেরার পথ থাকে না, কিছুই চালু
   হয় না।

MOSFET হলে সাধারণত gate-এর আগে 100 থেকে 220 ohm-এর একটি resistor দিন, আর gate থেকে source-এ প্রায় 10 kilo-ohm। দ্বিতীয়টি MOSFET-কে বন্ধ রাখে সেই
সময়টুকু, যখন microcontroller সবে চালু হচ্ছে আর তার pin-গুলো তখনও output হয়নি।

## আরেকটি উদাহরণ

এবার transistor-কে দেখি **amplifier** হিসেবে। Microphone-এর 0.1 V সিগন্যাল বড় করতে হবে। Transistor-কে থাকতে হবে active region-এর মাঝামাঝি, যাতে
output ওপরে-নিচে দুদিকেই নড়তে পারে। এই বিশ্রামের বিন্দু ঠিক করাকে বলে **biasing**।

```text
 +9 V ---+---------------+
         |               |
       [ 47k ]        [ 4.7k ]  RC
         |               |
         |               +-----||----- out
         |               C
 in --||-+-------------- B   NPN
         |               E
       [ 10k ]           |
         |            [ 1k ]  RE
         |               |
  0 V ---+---------------+------------ 0 V
```

```python
vcc, r1, r2, rc, re = 9.0, 47_000, 10_000, 4_700, 1_000

vb = vcc * r2 / (r1 + r2)          # voltage divider
ve = vb - 0.7                      # base-emitter junction
ic = ve / re                       # emitter current, nearly equal to the collector current
vc = vcc - ic * rc                 # what the collector resistor leaves over
gain = -rc / re

print(f"VB {vb:.2f} V  VE {ve:.2f} V  IC {ic * 1000:.2f} mA  VC {vc:.2f} V")
print(f"gain {gain:.1f}: 0.1 V in gives {abs(gain) * 0.1:.2f} V out")
print(f"room: up {vcc - vc:.2f} V, down {vc - ve:.2f} V")
```

এখানে নতুন যা আছে:

* আউটপুট `VB 1.58 V  VE 0.88 V  IC 0.88 mA  VC 4.87 V`। বিশ্রামের বিন্দু 9 V-এর প্রায় মাঝখানে।
* Gain নির্ভর করে দুটি **resistor**-এর ওপর (`-4.7`), hFE-র ওপর নয়। তাই একই মডেলের যেকোনো transistor বসালেও সার্কিট একই রকম চলে।
* Output ওপরে প্রায় 4 V আর নিচে প্রায় 3 V নড়তে পারে (প্রিন্ট হওয়া মানের চেয়ে কম, কারণ একই সময়ে emitter-ও ওপরে ওঠে)। 1 V input দিলে লাগত
  4.7 V, তখন তরঙ্গের মাথা আর তলা কেটে যেত (**clipping**)।
* `||` চিহ্নের capacitor সিগন্যাল যেতে দেয় আর DC আটকায়, তাই বিশ্রামের বিন্দু সরে না। Resistor-গুলোর সঙ্গে মিলে এরাই AC সিগন্যালের লেসনের সেই
  high-pass filter।
* ছোট base current-টা আমরা ধরিনি। hFE = 100 হলে তা প্রায় 9 microampere, আর divider দিয়ে বইছে 158 microampere।

## সাধারণ ভুলগুলো

* **Base resistor না দেওয়া।** Base আর emitter মিলে একটা diode। Resistor ছাড়া pin, transistor, এমনকি দুটোই নষ্ট হতে পারে।
* **hFE দিয়ে switch হিসাব করা।** Transistor active region-এ থেকে যায়, motor দুর্বল চলে, transistor গরম হয়।
* **VGS(th) মানেই "on" ভাবা।** আপনার gate voltage-এ RDS(on) কত, সেটা খুঁজুন।
* **Flyback diode উল্টো লাগানো।** তখন transistor যতক্ষণ on, diode-ও ততক্ষণ current নেয় আর load-কে short করে দেয়।
* **Gate খোলা ফেলে রাখা।** সেখানে চার্জ জমে, হাত কাছে নিলেই load এলোমেলো চালু-বন্ধ হয়।
* **Pin গুলিয়ে ফেলা।** একই চেহারার package-এ pin-এর ক্রম আলাদা হতে পারে। ঠিক আপনার মডেলটির datasheet-এর ছবি দেখে নিন।
* **Board-এর 5 V pin থেকে motor চালানো।** আলাদা ব্যাটারি নিন, আর ground দুটো জুড়ে দিন।

## নিজে চেষ্টা করুন

আগে হাতে হিসাব করুন, তারপর পাইথনে মিলিয়ে নিন।

1. **Relay।** একটি relay coil 5 V থেকে 72 mA নেয়, pin দেয় 5 V। আদর্শ resistor, E12 মান আর আসল base current বের করুন।
   *প্রত্যাশিত:* 597 ohm, `560 ohm`, `7.7 mA`।
2. **আধখোলা।** MOSFET দিয়ে যাচ্ছে 2 A। RDS(on) = 0.05 ohm ধরে তাপ হিসাব করুন, আবার 0.5 ohm ধরে, কারণ gate voltage কম পড়েছে।
   *প্রত্যাশিত:* `0.20 W` এবং `2.00 W`।
3. **Voltage-এর ঝাঁকুনি।** 20 mH-এর coil-এ 0.1 A চলছে, diode ছাড়া 20 microsecond-এ বন্ধ করা হলো। *প্রত্যাশিত:* `100 V`।

Resistor দশ গুণ বড় এলে বুঝবেন, হয় hFE ব্যবহার করেছেন, নয়তো mA আর A-র মাঝে 1000-এর হিসাব হারিয়েছেন।

## ছোট অ্যাসাইনমেন্ট

5 V USB supply দিয়ে, কিংবা simulator-এ, transistor দিয়ে চালু-বন্ধ হয় এমন একটি LED night light বানান:

1. Parallel-এ দুটি LED, প্রতিটির নিজের 220 ohm resistor। এগুলো যাবে +5 V থেকে একটি NPN transistor-এর collector-এ। Emitter যাবে 0 V-এ।
2. মোট current হিসাব করুন (প্রতি LED-তে 2 V আর transistor-এ 0.2 V ধরুন), তারপর base resistor।
3. একটি push button হয়ে base resistor-কে +5 V-এ জুড়ুন। Button চেপে ধরে VBE আর VCE মাপুন।
4. Base resistor বদলে 100 kilo-ohm দিন, আবার VCE মাপুন। LED কেন মলিন হলো, আর transistor এখন কোন region-এ, তা ব্যাখ্যা করুন।

জমা দিন schematic, হিসাব, আর অনুমান করা ও মাপা মানের একটি টেবিল।

## সারসংক্ষেপ

* Transistor দিয়ে ছোট সিগন্যাল বড় current নিয়ন্ত্রণ করে। শক্তি আসে supply থেকে, pin থেকে নয়।
* BJT switch: IB = IC / 10, R = (pin-এর V - 0.7 V) / IB, ঠিক নিচের standard মান, তারপর pin-এর সীমা যাচাই।
* MOSFET switch: RDS(on) আপনার gate voltage-এ উল্লেখ করা থাকতে হবে। তাপ I x I x RDS(on)।
* প্রতিটি coil-এ flyback diode লাগে, cathode ধনাত্মক supply-র দিকে। Ground-গুলো জোড়া থাকতে হবে।
* Amplifier-এ transistor বিশ্রাম নেয় তার সীমার মাঝামাঝি, আর gain ঠিক করে দুটি resistor।
* এরপর আসছে **operational amplifier**, যেখানে অনেকগুলো transistor মিলে সহজে ব্যবহারযোগ্য একটি chip।
