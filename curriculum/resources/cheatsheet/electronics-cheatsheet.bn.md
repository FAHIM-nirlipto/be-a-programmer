---
title: "Electronics চিট শিট"
summary: "ব্যাটারি ও USB প্রজেক্টের জন্য নিরাপত্তার নিয়ম, সূত্র, resistor-এর রঙের কোড, E12 মান, RC সময়, diode, transistor, op-amp, logic gate আর microcontroller-এর pin।"
---

# Electronics চিট শিট

ব্যাটারি বা USB দিয়ে চলা প্রজেক্টের জন্য, সর্বোচ্চ 12 V DC। 0.7 V-এর মতো মানগুলো সাধারণ মান; শেষ কথা বলে আপনার যন্ত্রাংশের datasheet।

## 1. আগে নিরাপত্তা

* **শুধু ব্যাটারি বা USB, সর্বোচ্চ 12 V DC।** মেইন লাইনের সাথে লাগানো কিছু কখনো খুলবেন না, তাতে তার জুড়বেন না, মাপবেনও না: সকেট, ফ্যান,
  IPS বা adapter, plug খোলার পরেও নয়। ভেতরের capacitor-এ charge থেকে যেতে পারে।
* তার বদলানোর আগে ব্যাটারি খুলে নিন। আবার লাগানোর আগে সার্কিটটা একবার দেখে নিন।
* ব্যাটারি কখনো short করবেন না, lithium cell তো একেবারেই নয়। ঠিকঠাক charger ব্যবহার করুন, ফোলা বা ক্ষতিগ্রস্ত cell কখনো নয়।
* Electrolytic capacitor: দাগের দিকটা minus। উল্টো লাগালে ফেটে যেতে পারে।
* গরম যন্ত্রাংশ বা অদ্ভুত গন্ধ: আগে সংযোগ খুলুন, পরে ভাবুন।
* কেউ মেইন লাইনের শক খেলে: তাঁকে ছোঁবেন না, বিদ্যুৎ বন্ধ করুন, বাংলাদেশে 999-এ কল করুন।

| মাপ | Meter কোথায় লাগবে | সার্কিট | লাল তার |
|---|---|---|---|
| Voltage | যন্ত্রাংশের দুই মাথায় | চালু | V socket |
| Current | খোলা সার্কিটের ফাঁকে | চালু | mA socket, কাজ শেষে আবার V-তে |
| Resistance | যন্ত্রাংশের দুই মাথায় | **বন্ধ**, এক পা খোলা | V/Ω socket |

লাল তার mA socket-এ রেখে meter-টা ব্যাটারির দুই মাথায় ধরা মানেই short circuit।

## 2. একক

| উপসর্গ | গুণক | উদাহরণ |
|---|---|---|
| M (mega) | 1,000,000 | 1 MΩ = 1,000,000 Ω |
| k (kilo) | 1,000 | 4.7 kΩ = 4,700 Ω |
| m (milli) | 0.001 | 20 mA = 0.02 A |
| µ (micro) | 0.000001 | 100 µF = 0.0001 F |
| n (nano) | 0.000000001 | 100 nF = 0.1 µF |
| p (pico) | 0.000000000001 | 1,000 pF = 1 nF |

তিনটি সহজ পথ: V / kΩ = mA। kΩ x µF = ms। V x mA = mW।

## 3. মূল সূত্র

| বিষয় | সূত্র |
|---|---|
| Charge | Q = I x t |
| Ohm-এর সূত্র | V = I x R, I = V / R, R = V / I |
| Power | P = V x I = I x I x R = V x V / R |
| Series | R = R1 + R2 + ... |
| Parallel | 1/R = 1/R1 + 1/R2 + ...; দুটি resistor হলে: R1 x R2 / (R1 + R2) |
| Voltage divider | Vout = Vin x R2 / (R1 + R2), R2 থাকে output আর ground-এর মাঝে |
| Current divider | I1 = I x R2 / (R1 + R2) |
| Kirchhoff | node-এ ঢোকা সব current-এর যোগফল 0; loop ঘুরে সব voltage-এর যোগফল 0 |
| Thevenin | Vth = খোলা অবস্থার voltage; Rth = (Vth - Vload) / Iload |

* V সব সময় ওই একটা যন্ত্রাংশের দুই মাথার voltage।
* Resistor-এ তার rating-এর অর্ধেকের বেশি চাপাবেন না: 0.25 W-এর জন্য 125 mW।
* Divider শুধু সিগন্যালের জন্য ভালো। Load হওয়া উচিত R2-এর অন্তত দশ গুণ।

## 4. Resistor-এর রঙের কোড

| রং | অঙ্ক | গুণক | Tolerance |
|---|---|---|---|
| black | 0 | x1 | |
| brown | 1 | x10 | 1 % |
| red | 2 | x100 | 2 % |
| orange | 3 | x1,000 | |
| yellow | 4 | x10,000 | |
| green | 5 | x100,000 | |
| blue | 6 | x1,000,000 | |
| violet | 7 | x10,000,000 | |
| grey | 8 | | |
| white | 9 | | |
| gold | | x0.1 | 5 % |
| silver | | x0.01 | 10 % |

**4 দাগ:** অঙ্ক, অঙ্ক, গুণক, tolerance। **5 দাগ:** অঙ্ক, অঙ্ক, অঙ্ক, গুণক, tolerance। কম দেখা যায় এমন ব্যবহার টেবিলে নেই। সন্দেহ
হলে মেপে নিন।

| মান | 4 দাগ | 5 দাগ (1 %) |
|---|---|---|
| 220 Ω | red red brown gold | red red black black brown |
| 330 Ω | orange orange brown gold | orange orange black black brown |
| 1 kΩ | brown black red gold | brown black black brown brown |
| 4.7 kΩ | yellow violet red gold | yellow violet black brown brown |
| 10 kΩ | brown black orange gold | brown black black red brown |

**E12 series:** 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, তারপর একই অঙ্কগুলো 10, 100 ইত্যাদি দিয়ে গুণ।

## 5. LED-র resistor

```text
R = (supply - forward voltage) / current          তারপর ঠিক পরের বড় E12 মান
```

প্রায় 10 mA-র জন্য, লালে 2 V আর নীল বা সাদায় 3 V ধরে:

| Supply | লাল: R, আসল current | নীল বা সাদা: R, আসল current |
|---|---|---|
| 3.3 V | 150 Ω, 8.7 mA | resistor-এর জন্য voltage প্রায় থাকেই না: 5 V ব্যবহার করুন |
| 5 V | 330 Ω, 9.1 mA | 220 Ω, 9.1 mA |
| 9 V | 820 Ω, 8.5 mA | 680 Ω, 8.8 mA |
| 12 V | 1 kΩ, 10.0 mA | 1 kΩ, 9.0 mA |

```python
E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]

def led_resistor(supply, forward, milliamps):
    ideal = (supply - forward) / milliamps * 1000
    for factor in (1, 10, 100, 1000):
        for digits in E12:
            if digits * factor >= ideal:
                return digits * factor

print(led_resistor(5, 2, 10), led_resistor(9, 2, 10))
```

এটা প্রিন্ট করে `330 820`।

## 6. Capacitor, coil, filter

| বিষয় | Capacitor | Inductor |
|---|---|---|
| যা লাফাতে পারে না | voltage | current |
| স্থির DC-তে | খোলা ফাঁক | তার |
| জমা শক্তি | C x V x V / 2 | L x I x I / 2 |
| Time constant | R x C | L / R |
| Reactance | 1 / (2 x π x f x C), f বাড়লে কমে | 2 x π x f x L, f বাড়লে বাড়ে |
| জোড়া দিলে | **parallel-এ যোগ হয়** | series-এ যোগ হয় |

| সময় | Charge হয়ে পৌঁছায় | Discharge হয়ে নামে |
|---|---|---|
| 1 τ | 63.2 % | 36.8 % |
| 2 τ | 86.5 % | 13.5 % |
| 3 τ | 95.0 % | 5.0 % |
| 4 τ | 98.2 % | 1.8 % |
| 5 τ | 99.3 % | 0.7 % |

```text
charging     v(t) = V x (1 - e^(-t/tau))         discharging   v(t) = V x e^(-t/tau)
RC cutoff    fc = 1 / (2 x pi x R x C)           1 kilo-ohm ও 1 uF, বা 10 kilo-ohm ও 100 nF: 159 Hz
sine wave    Vrms = Vp / 1.414                   T = 1 / f
decibel      20 x log10(Vout / Vin)              fc-তে: 70.7 %, মানে -3 dB
```

Low-pass: output capacitor-এর দুই মাথায়। High-pass: output resistor-এর দুই মাথায়।

## 7. Diode, transistor, op-amp

| যন্ত্রাংশ | মনে রাখুন |
|---|---|
| Diode | দাগ = cathode; silicon-এ প্রায় 0.7 V, Schottky-তে 0.2 থেকে 0.5 V; current সীমিত করে না |
| Zener | উল্টো দিকে কাজ করে, series resistor সহ, ছোট current-এর জন্য |
| Bridge | current দুটি diode পেরোয়: প্রায় 1.4 V কমে যায় |
| Ripple | প্রায় I / (f x C) |
| Linear regulator | তাপ = (input - output) x current; 7805-এর input-এ 2 থেকে 2.5 V বেশি লাগে |
| Switch হিসেবে NPN | IB = IC / 10, R = (pin voltage - 0.7 V) / IB, ঠিক পরের **ছোট** মান, তারপর pin-এর সীমা মিলিয়ে নিন |
| N-channel MOSFET | RDS(on) উল্লেখ থাকতে হবে **আপনার** gate voltage-এ, শুধু VGS(th) দেখলে হবে না; তাপ = I x I x RDS(on) |
| Coil, motor, relay | flyback diode, cathode থাকবে positive supply-র দিকে |
| Op-amp, non-inverting | Vout = Vin x (1 + Rf / Rg) |
| Op-amp, inverting | Vout = -Vin x Rf / Rin; একটাই supply থাকলে মাঝামাঝি একটা reference-এর চারপাশে |
| Feedback ছাড়া op-amp | comparator: + বেশি হলে output high |

## 8. Logic

| A | B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

```text
A·B + A·B' = A        A + A·B = A        (A·B)' = A' + B'        (A + B)' = A'·B'
K-map      কলামের ক্রম 00 01 11 10; দল হবে 1, 2, 4, 8, 16-এর; দুই কিনারা একে অপরের প্রতিবেশী
74HC, 5 V  প্রায় 3.5 V থেকে 1, প্রায় 1.5 V-এর নিচে 0; অব্যবহৃত input 0 V বা supply-তে জুড়ে দিন
flip-flop  D-র মান নেয় শুধু clock edge-এ
clock      period >= flip-flop delay + logic delay + setup time
```

## 9. Microcontroller

| বিষয় | নিয়ম |
|---|---|
| Arduino Uno-র pin | 5 V, সর্বোচ্চ 20 mA ধরে প্ল্যান করুন |
| ESP32-র pin | 3.3 V; সরাসরি 5 V কখনো নয়, divider বা level shifter ব্যবহার করুন |
| Button | pull-up: খোলা = 1, চাপলে = 0; debounce করুন |
| ADC | voltage = raw x reference / steps; 10 bit আর 5 V: 4.9 mV-এর 1024টি ধাপ |
| PWM | গড় = duty cycle x supply |
| UART | TX যায় RX-এ, দুদিকে একই baud rate |
| I2C | pull-up সহ SDA ও SCL, প্রতিটি address একবারই |
| SPI | SCK, MOSI, MISO আর প্রতি ডিভাইসে একটা CS |
| Motor, relay | transistor, flyback diode, আলাদা ব্যাটারি supply, ground-গুলো জোড়া |

## 10. কাজ করছে না

1. Supply voltage আছে তো? মাপুন ঠিক যন্ত্রাংশটার গায়ে।
2. সব ground একসাথে জোড়া?
3. LED, diode, capacitor আর chip ঠিক দিকে লাগানো?
4. দুই পা কি breadboard-এর একই সারিতে, নাকি লম্বা rail মাঝখানে কাটা?
5. Supply থেকে load-এর দিকে মাপতে থাকুন। শেষ ঠিক মান আর প্রথম ভুল মানের মাঝখানেই সমস্যাটা আছে।
