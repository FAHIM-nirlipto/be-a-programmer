---
title: "ওহমের সূত্র ও Power"
objectives:
  - "voltage, current ও resistance-এর যেকোনো দুটি জানা থাকলে তৃতীয়টি হিসাব করা।"
  - "একটি যন্ত্রাংশ কতটা power তাপে বদলায় তা হিসাব করা এবং তা সইতে পারে এমন resistor বাছা।"
  - "LED-র জন্য বাজারে পাওয়া যায় এমন resistor বেছে নিয়ে আসল current যাচাই করা।"
  - "চার band-এর resistor-এর রঙের কোড tolerance-সহ পড়া।"
quiz:
  - question: "1 kΩ resistor-এর দুই মাথায় 5 V। current কত?"
    options: ["5 A", "5 mA", "0.2 mA", "5000 mA"]
    explanation: "I = V / R = 5 V / 1000 ohm = 0.005 A = 5 mA। volt-কে kilo-ohm দিয়ে ভাগ করলে সরাসরি milliampere পাওয়া যায়।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "voltage একই থাকলে resistance যত বাড়ে, current তত কমে। resistance দ্বিগুণ মানে current অর্ধেক।"
  - question: "একটি resistor-এর দুই মাথার voltage দ্বিগুণ করা হলো। তার power-এর কী হবে?"
    options: ["একই থাকবে", "দ্বিগুণ হবে", "চার গুণ হবে", "অর্ধেক হবে"]
    explanation: "P = V x V / R। voltage দ্বিগুণ হলে current-ও দ্বিগুণ হয়, তাই power বাড়ে 2 x 2 = 4 গুণ।"
  - question: "একটি লাল LED (2.0 V) resistor-সহ 5 V supply-তে চলছে। resistor-এর current হিসাব করতে কোন voltage ধরবেন?"
    options:
      - "3 V, resistor-এর ভাগে যেটুকু থাকে"
      - "5 V, পুরো supply"
      - "2 V, LED-র voltage"
      - "7 V, supply আর LED যোগ করে"
    explanation: "ওহমের সূত্রে লাগে ঠিক ওই resistor-এর দুই মাথার voltage। LED রাখে প্রায় 2 V, তাই বাকি থাকে 3 V।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "0.02 A-র বর্গ 0.0004, তার সঙ্গে 150 ohm গুণ করলে 0.06 W, মানে 60 mW।"
  - question: "একটি LED-র হিসাবে এল অন্তত 270.5 Ω। ঠিক করা current-এর নিচে থাকতে কোন E12 মান নেবেন?"
    options: ["220 Ω", "270 Ω", "330 Ω", "390 Ω"]
    explanation: "270 Ω একটুখানি ছোট, তাই পরের বড় E12 মান 330 Ω। 390 Ω-ও নিরাপদ, তবে আলো অকারণে কমে যাবে।"
  - question: "একটি resistor-এর band brown, black, red, gold। মান কত?"
    options: ["102 Ω, 5 %", "100 Ω, 5 %", "10 kΩ, 5 %", "1 kΩ, 5 %"]
    explanation: "brown 1, black 0, আর red মানে 100 দিয়ে গুণ: 10 x 100 = 1000 ohm। gold হলো 5 শতাংশ tolerance।"
exercise:
  prompt: >
    একটি 470 Ω resistor 9 V-এ লাগানো। প্রোগ্রামটির milliampere-এ current আর milliwatt-এ power প্রিন্ট করার কথা:
    `19.1 mA` ও `172.3 mW`। দুটো সূত্রেই একটা করে ভুল আছে। ঠিক করুন।
  hint: "current হলো voltage ভাগ resistance, আর power হলো voltage গুণ CURRENT।"
---

## কেন এটা গুরুত্বপূর্ণ

ইলেকট্রনিক্সে নতুনদের সবচেয়ে সাধারণ প্রশ্ন: "এই LED-তে কোন resistor লাগবে?" আর সবচেয়ে সাধারণ দুর্ঘটনা: কোনো একটা যন্ত্রাংশ
অতিরিক্ত গরম হয়ে গেছে। ছোট্ট একটা সূত্র প্রথমটার উত্তর দেয়, দ্বিতীয়টা ঠেকায়। এই ট্র্যাকের প্রতিটি লেসনে এটা লাগবে, বাইরেও
লাগবে: সরু cable-এ ফোন ধীরে charge হয় কেন, ফোন গরম হয় কেন, ব্যাটারি কতক্ষণ চলবে। ইঞ্জিনিয়াররা এই হিসাব করেন বিদ্যুৎ চালু করার
আগে, পোড়া গন্ধ পাওয়ার পরে নয়।

## সহজ ব্যাখ্যা

resistor-এ voltage যে হারে বাড়ে, current-ও সেই হারে বাড়ে। voltage দ্বিগুণ করলে current দ্বিগুণ। দুটোর এই স্থির অনুপাতটাই
resistance। এটাই **ওহমের সূত্র**:

```text
V = I x R          voltage  = current x resistance
I = V / R          current  = voltage / resistance
R = V / I          resistance = voltage / current

units:  volt = ampere x ohm        volt = milliampere x kilo-ohm
```

এককের দ্বিতীয় সমীকরণটা অনেক শূন্য লেখা বাঁচায়: 2.2 kΩ-এ 5 V মানে 5 / 2.2 = 2.27 mA।

`V` সব সময় **ওই একটি যন্ত্রাংশের দুই মাথার** voltage, ব্যাটারির voltage নয়। বেশির ভাগ ভুল উত্তরের শুরু এখানেই।

**Power** হলো একটা যন্ত্রাংশ প্রতি সেকেন্ডে কতটা শক্তি নেয়। একক watt (W)। resistor তার পুরোটাই তাপ বানায়।

```text
P = V x I          with Ohm's law also:   P = I x I x R      P = V x V / R
```

প্রতিটি resistor-এর একটা power rating আছে। প্রচলিত ছোটগুলো 0.25 W-এর। পুরো rating-এ চালালে খুব গরম হয়, তাই অর্ধেকের বেশি
ব্যবহার না করাই ভালো অভ্যাস: 0.25 W-এর জন্য 125 mW।

ওহমের সূত্র সব কিছুর বেলায় খাটে না। LED তার forward voltage-এর নিচে প্রায় কোনো current নেয় না, আর তার উপরে গেলে current খাড়া
হয়ে বাড়ে। লাল LED রাখে প্রায় 2 V, নীল ও সাদা প্রায় 3 V; ঠিক মানটা datasheet-এ **forward voltage** নামে থাকে। অর্থাৎ LED নিজের
current নিজে সামলাতে পারে না। series-এ বসানো একটা resistor-কেই কাজটা করতে হয়।

## বাস্তব জীবনের উপমা

স্টেডিয়ামের একটা গেট ভাবুন। ভিড়ের চাপ হলো voltage, গেট কতটা চওড়া তা ঠিক করে resistance, আর মিনিটে কত জন ঢুকছে সেটা current।
চাপ বাড়লে বা গেট চওড়া হলে বেশি লোক ঢোকে। বড় ভিড় সরু গেট দিয়ে ঠেলাঠেলি করে ঢুকলে জায়গাটা গরম হয়ে ওঠে। সেটাই power, আর তা
নির্ভর করে দুটোর উপরেই: কত জোরে ঠেলছে আর কত জন পার হচ্ছে।

## ছবিতে ব্যাখ্যা

LED-র সার্কিট, পাশে যন্ত্রাংশের voltage লেখা:

```text
        +5 V
          |
         [ ]  R = 330 ohm       3.0 V across R    (5.0 - 2.0)
         [ ]                    I = 3.0 V / 330 ohm = 9.1 mA
          |
          +------ 2.0 V at this point
          |
        -----  anode
         \ /   red LED          2.0 V across the LED
        -----  cathode
          |
        GND (0 V)
```

পথ একটাই, তাই দুটো যন্ত্রাংশ দিয়েই যায় একই 9.1 mA।

resistor-এর চারটি রঙিন band। যেদিকে band-গুলো কাছাকাছি, সেদিক থেকে পড়তে হয়:

```text
   ---[ orange | orange | brown |      gold ]---
          3        3       x10         5 %            33 x 10 = 330 ohm

  0 black   1 brown   2 red    3 orange   4 yellow
  5 green   6 blue    7 violet 8 grey     9 white
  third band = number of zeros        tolerance: brown 1 %, red 2 %, gold 5 %
```

সব মান কিনতে পাওয়া যায় না। **E12 series**-এ প্রতি দশকে বারোটি ধাপ: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, তারপর একই
সংখ্যাগুলো 10, 100 ইত্যাদি দিয়ে গুণ। E24-এ ধাপ দ্বিগুণ।

## কোড উদাহরণ

আগে হাতে। USB থেকে 5 V, 2.0 V-এর লাল LED, current চাই সর্বোচ্চ 10 mA:

```text
voltage left for R     5.0 V - 2.0 V = 3.0 V
ideal resistance       3.0 V / 10 mA = 0.3 kilo-ohm = 300 ohm
next larger E12 value  330 ohm
real current           3.0 V / 330 ohm = 9.09 mA
heat in the resistor   3.0 V x 9.09 mA = 27.3 mW     (far below 125 mW)
power in the LED       2.0 V x 9.09 mA = 18.2 mW
```

আর হিসাবটা মিলিয়ে দেখার প্রোগ্রাম:

```python
E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]

def next_e12(ohms):
    factor = 1
    while True:
        for base in E12:
            if base * factor >= ohms:
                return base * factor
        factor *= 10

supply = 5.0
led = 2.0
max_ma = 10

ideal = (supply - led) / (max_ma / 1000)
chosen = next_e12(ideal)
amps = (supply - led) / chosen

print(f"ideal   : {ideal:.0f} ohm")
print(f"chosen  : {chosen} ohm")
print(f"current : {amps * 1000:.2f} mA")
print(f"resistor: {(supply - led) * amps * 1000:.1f} mW")
print(f"LED     : {led * amps * 1000:.1f} mW")
```

## ধাপে ধাপে বিশ্লেষণ

1. `next_e12` বারোটি সংখ্যা ধরে এগোয়, প্রথমে 1 দিয়ে গুণ, তারপর 10, তারপর 100। যথেষ্ট বড় প্রথম মানটাই ফেরত দেয়। 10 Ω-এর নিচের
   মান বাদ রাখা হয়েছে, LED-র জন্য তাতে অসুবিধা নেই।
2. `supply - led` হলো resistor-এর দুই মাথার voltage। নতুনরা ঠিক এই বিয়োগটাই ভুলে যান।
3. `max_ma / 1000` ampere বানায়, কারণ volt-কে ampere দিয়ে ভাগ করলে ohm হয়। আউটপুট `ideal   : 300 ohm`।
4. আমরা **উপরের দিকে** যাই: `chosen  : 330 ohm`। resistor বড় মানে current কম, তাই সীমা ঠিক থাকে।
5. আসল যন্ত্রাংশ ধরে current আবার হিসাব হয়: `current : 9.09 mA`।
6. দুটি power হলো 27.3 mW আর 18.2 mW। মিলে 45.5 mW, ঠিক যতটা supply দেয়: 5 V × 9.09 mA। যেকোনো সার্কিটে হিসাব যাচাইয়ের
   ভালো উপায় এই যোগফল।

## আরেকটি উদাহরণ

একটা ড্রয়ারে পেলেন নাম-লেখা নেই এমন কিছু resistor। রঙের band বলে গায়ে লেখা মান, আর tolerance বলে মাপা মান কোন সীমার মধ্যে
থাকলে সেটা স্বাভাবিক।

```python
DIGITS = ["black", "brown", "red", "orange", "yellow",
          "green", "blue", "violet", "grey", "white"]
TOLERANCE = {"brown": 1, "red": 2, "gold": 5}

def decode(bands):
    first, second, zeros, tol = bands.split()
    ohms = (DIGITS.index(first) * 10 + DIGITS.index(second)) * 10 ** DIGITS.index(zeros)
    return ohms, TOLERANCE[tol]

drawer = [
    ("red red brown gold", 214),
    ("yellow violet red gold", 4650),
    ("brown black orange gold", 11200),
]

for bands, measured in drawer:
    ohms, percent = decode(bands)
    low = ohms * (100 - percent) / 100
    high = ohms * (100 + percent) / 100
    verdict = "ok" if low <= measured <= high else "outside, check it"
    print(f"{ohms} ohm, {low:.0f} to {high:.0f}, measured {measured}: {verdict}")
```

এখানে নতুন যা আছে:

* `DIGITS` লিস্টে অবস্থানটাই অঙ্ক, তাই পুরো অর্থ উদ্ধারের কাজ একা `index` করে দেয়।
* তৃতীয় band শূন্য গোনে: red-এর জন্য `10 ** 2`।
* 220 Ω resistor মেপে 209 থেকে 231 Ω পাওয়া যেতে পারে, তাই এখানকার 214 Ω স্বাভাবিক: `220 ohm, 209 to 231, measured 214: ok`।
* দ্বিতীয় লাইন `4700 ohm, 4465 to 4935, measured 4650: ok`, তৃতীয়টি
  `10000 ohm, 9500 to 10500, measured 11200: outside, check it`। শেষেরটা ফেলে দেওয়ার আগে দুই পা-ই সার্কিটের বাইরে রেখে, ধাতুতে
  আঙুল না লাগিয়ে আরেকবার মাপুন।

## সাধারণ ভুলগুলো

* **resistor-এর হিসাবে supply voltage ধরা।** 5 V / 330 Ω কিন্তু LED-র current নয়। আগে forward voltage বাদ দিন।
* **milliampere আর ampere গুলিয়ে ফেলা।** 9 V / 470 Ω = 0.019। এটা ampere, অর্থাৎ 19 mA।
* **বর্গ ভুলে যাওয়া।** P = I × I × R। current দ্বিগুণ হলে তাপ চার গুণ।
* **LED-র resistor নিচের দিকে নেওয়া।** তাহলে current আপনার ঠিক করা সীমা পেরিয়ে যায়।
* **power rating না দেখা।** 9 V-এ 47 Ω মানে 1.7 W। ছোট 0.25 W resistor পুড়ে যাবে; আঙুলও পুড়তে পারে।
* **ভুল দিক থেকে band পড়া।** সোনালি band থাকে শেষে।
* **চালু সার্কিটে resistance মাপা।** মাপ ভুল আসে, meter-এরও ক্ষতি হতে পারে। বিদ্যুৎ বন্ধ, এক পা বাইরে।

## নিজে চেষ্টা করুন

আগে হাতে হিসাব করুন, তারপর পাইথনে মেলান।

1. **অজানা resistor।** একটা যন্ত্রাংশে 6 V দিলে 12 mA বয়। resistance কত? *প্রত্যাশিত:* `500 ohm`।
2. **নীল LED।** supply 5 V, forward voltage 3.0 V, সর্বোচ্চ 8 mA। ideal মান আর E12 মান বের করুন। *প্রত্যাশিত:* `250 ohm`, তারপর
   `270 ohm`, আসল current `7.41 mA`।
3. **বেশি গরম?** একটি 100 Ω resistor 5 V-এ বসানো। power কত, আর 0.25 W-এর resistor কি ঠিক হবে? *প্রত্যাশিত:* `250 mW`; না, এটা
   তার পুরো rating, 0.5 W-এর বা আরও বড় মানের resistor নিন।

উত্তর অস্বাভাবিক বড় বা ছোট লাগলে volt, milliampere আর kilo-ohm এক লাইনে লিখে দেখুন কোন এককটা মিলছে না।

## ছোট অ্যাসাইনমেন্ট

5 V USB supply-র জন্য তিন LED-র ছোট একটা indicator board ডিজাইন করুন। প্রতিটির নিজের resistor থাকবে: লাল (2.0 V), সবুজ (2.2 V)
আর সাদা (3.0 V)। প্রতি LED-তে সর্বোচ্চ 8 mA। একটা টেবিলে লিখুন resistor-এর voltage, ideal মান, E12 মান, আসল current,
resistor-এর তাপ আর তার রঙের band। তারপর board-টা USB থেকে মোট কত current নেয় হিসাব করুন। একই টেবিল প্রিন্ট করে এমন একটা
প্রোগ্রাম লিখে মিলিয়ে দেখুন। বানালে প্রতিটি resistor-এর দুই মাথার voltage মেপে সেখান থেকে current বের করুন। meter-কে সার্কিটের
ভেতরে ঢোকানোর চেয়ে এটা নিরাপদ।

## সারসংক্ষেপ

* V = I × R, সব সময় ওই একটি যন্ত্রাংশের দুই মাথার voltage দিয়ে। volt, milliampere আর kilo-ohm একসঙ্গে মেলে।
* P = V × I। resistor-এ পুরোটাই তাপ, আর তা current-এর বর্গের সঙ্গে বাড়ে।
* LED-র resistor: forward voltage বাদ দিন, current দিয়ে ভাগ করুন, পরের বড় E12 মানটা নিন।
* রঙের band: অঙ্ক, অঙ্ক, কয়টি শূন্য, tolerance।
* resistor-এর power rating-এর বড়জোর অর্ধেকটা ব্যবহার করুন।
* এরপর কয়েকটি resistor একসঙ্গে জুড়বেন, আর দুটি দিয়েই দরকারমতো ছোট যেকোনো voltage বানাতে পারবেন।
