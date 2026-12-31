---
title: "Microcontroller ও সেন্সর"
objectives:
  - "GPIO pin input ও output হিসেবে ব্যবহার করা, pull-up সহ, এবং voltage ও current-এর সীমার ভেতরে থেকে।"
  - "ADC-র মানকে voltage আর বাস্তব রাশিতে বদলানো, আর তার resolution বিচার করা।"
  - "PWM দিয়ে power নিয়ন্ত্রণ করা, আর UART, I2C ও SPI-এর মধ্যে ঠিকটি বাছা।"
  - "Hysteresis আর নষ্ট সেন্সরে নিরাপদ প্রতিক্রিয়াসহ control loop লেখা, এবং hardware ছাড়াই তা টেস্ট করা।"
quiz:
  - question: "একটি button একটি pin-কে 0 V-এ জোড়ে, আর pin-টি তার ভেতরের pull-up ব্যবহার করছে। Button চাপা থাকলে প্রোগ্রাম কী পড়ে?"
    options:
      - "1, কারণ button সক্রিয়"
      - "0, কারণ button pin-কে 0 V-এ জুড়ে দেয়"
      - "এলোমেলো মান, কারণ resistor chip-এর ভেতরে"
      - "Millivolt-এ supply voltage"
    explanation: "খোলা pin-কে pull-up 1-এ ধরে রাখে। চাপ দিলে তা 0 V-এ জুড়ে যায়, তাই logic উল্টো। একে বলে active low।"
  - question: "একটি 10-bit ADC 5 V-এর সাপেক্ষে মাপে। কাঁচা মান 512 হলে এটি কী প্রিন্ট করে?"
    explanation: "1024 ধাপের অর্ধেক 512, তাই voltage-ও 5000 mV-এর অর্ধেক।"
  - question: "একটি PWM output 8 bit-এর (0 থেকে 255), আর 5 V চালু-বন্ধ করে। গড় voltage হিসেবে এটি কী প্রিন্ট করে?"
    explanation: "Pin 20 শতাংশ সময় 5 V-এ, বাকি সময় 0 V-এ থাকে। গড় 1 V, কিন্তু pin-এ আসলে কখনোই 1 V থাকে না।"
  - question: "I2C bus-এ pull-up resistor লাগে কেন?"
    options:
      - "কারণ ডিভাইসগুলো লাইনকে শুধু 0-তে টানতে পারে, 1-এ ফেরানোর জন্য কিছু একটা দরকার"
      - "কারণ resistor প্রতিটি ডিভাইসের address জমা রাখে"
      - "কারণ সেগুলো সেন্সরকে current দেয়"
      - "কারণ সেগুলো না থাকলে clock খুব দ্রুত চলত"
    explanation: "I2C-র output হলো open drain। কেউ জোর করে 1 দেয় না, তাই দুটি ডিভাইসের মধ্যে কখনো লড়াই হয় না। 1 বানায় resistor।"
  - question: "একটি সেন্সর module 5 V সিগন্যাল দেয়। আপনার microcontroller চলে 3.3 V-এ, আর তার datasheet-এ 5 V সহ্য করার কথা লেখা নেই। কী করবেন?"
    options:
      - "সরাসরি জুড়ে দেব, কারণ input প্রায় কোনো current নেয় না"
      - "Pin বাঁচাতে ভেতরের pull-up চালু করব"
      - "খুব অল্প সময়ের জন্য pin পড়ব"
      - "Voltage divider বা level shifter দিয়ে সিগন্যাল কমাব"
    explanation: "Pin-এর voltage-এর সীমাও মানতে হয়, শুধু current-এর নয়। বেশি voltage protection diode হয়ে chip-এর ভেতরে ঢোকে আর তাকে নষ্ট করতে পারে।"
  - question: "9600 baud-এর একটি serial সংযোগ প্রতি byte-এ 10 bit পাঠায় (start, 8 data, stop)। 48 byte-এর বার্তায় কত সময় লাগে?"
    explanation: "সেকেন্ডে 9600 bit হারে 480 bit পাঠাতে লাগে 0.05 s, মানে 50 ms।"
  - question: "Temperature সেন্সরের তার ছিঁড়ে গেছে, প্রোগ্রাম পড়ছে -50 ডিগ্রি। Controller-এর কাজ একটি ব্যাটারির বাক্স ঠান্ডা রাখা। নিরাপদ নকশা কোনটি?"
    options:
      - "মানটা ব্যবহার করা, কারণ সেন্সরই সবচেয়ে ভালো জানে"
      - "Fan বন্ধ করা, কারণ খুব ঠান্ডা"
      - "মানটা যে অসম্ভব তা ধরা, fault জানানো, আর নিরাপদ অবস্থায় যাওয়া, এখানে fan চালু"
      - "মান ঠিক না আসা পর্যন্ত microcontroller restart করা"
    explanation: "সেন্সরের range-এর বাইরের মান কোনো মাপ নয়। তথ্য না থাকলে কোন অবস্থা নিরাপদ, তা আপনি আগেই ঠিক করে রাখেন।"
exercise:
  prompt: >
    TMP36 সেন্সর 0 ডিগ্রিতে 500 mV দেয়, আর প্রতি ডিগ্রিতে 10 mV করে বাড়ে। ADC 10 bit-এর, মাপে 3300 mV-এর সাপেক্ষে। কাঁচা মান 240-এর জন্য
    প্রোগ্রামের `27.3 C` প্রিন্ট করার কথা। কিন্তু সে ধরে নিয়েছে ADC 5 V-এর সাপেক্ষে মাপে। ঠিক করুন।
  hint: "সবচেয়ে বড় কাঁচা মানটি মেলে reference voltage-এর সঙ্গে। এই ADC-র reference voltage কত?"
---

## কেন এটা গুরুত্বপূর্ণ

ওয়াশিং মেশিন, রাইস কুকার, সোলার চার্জ কন্ট্রোলার, বায়ুর মান মাপার স্টেশন: সবার ভেতরে আছে ছোট একটা কম্পিউটার, যে বছরের পর বছর একটাই কাজ করে। এমন **microcontroller**-এর দাম কম, আর
এই ট্র্যাকের সবকিছু এতে এক জায়গায় মেলে। সে voltage মাপে, transistor চালায়, gate আর flip-flop দিয়ে হিসাব করে, আর প্রোগ্রামটা লেখেন আপনি। Web server-এর সঙ্গে তফাত হলো, এখানে এক লাইন ভুলে
কোনো যন্ত্রাংশ বেশি গরম হয়ে যেতে পারে, আর "restart" চাপার মতো কেউ পাশে থাকে না।

## সহজ ব্যাখ্যা

Microcontroller-এর একটি chip-এর ভেতরেই থাকে processor, কিছু RAM, প্রোগ্রামের জন্য flash memory আর অনেকগুলো **peripheral**। Arduino Uno (5 V) বা ESP32 (3.3 V)-এর মতো board-এ সঙ্গে থাকে USB
সংযোগ আর voltage regulator।

* **GPIO** (general purpose input/output)। Output হিসেবে pin হয় 0 বা 1, আর কয়েক milliampere দেয়। Arduino Uno-র জন্য প্রতি pin-এ সর্বোচ্চ 20 mA ধরে পরিকল্পনা করুন। Input হিসেবে সে শুধু শোনে। খোলা input noise ধরে, তাই একটি
  **pull-up** resistor তাকে 1-এ ধরে রাখে। অনেক chip-এর ভেতরেই একটা থাকে, সাধারণত 20 থেকে 50 kilo-ohm।
* **ADC** (analogue-to-digital converter)। Voltage মাপে ধাপে ধাপে। 10 bit আর 5 V হলে 1024টি ধাপ, প্রতিটি 4.9 mV।
* **PWM** (pulse width modulation)। Pin দ্রুত 0 আর 1 হতে থাকে। কত ভাগ সময় 1 থাকে, সেটাই **duty cycle**। Motor বা LED টের পায় গড়টা।
* **Timer ও interrupt।** Timer পেছনে বসে clock-এর edge গোনে। কিছু ঘটলে interrupt ছোট একটি ফাংশন ডেকে দেয়।

Digital সেন্সর তৈরি সংখ্যাটাই পাঠায়, একটি **bus** দিয়ে:

| Bus | তার (0 V বাদে) | কোথায় ভালো | খেয়াল রাখুন |
|---|---|---|---|
| UART | TX, RX | GPS, debugging, দুজনের মধ্যে কথা | TX আর RX আড়াআড়ি, দুদিকে একই baud rate |
| I2C | SDA, SCL | দুই তারে অনেক ধীর সেন্সর | pull-up লাগে, প্রতিটি address একবারই |
| SPI | SCK, MOSI, MISO, প্রতি ডিভাইসে একটি CS | display, SD card, দ্রুত ডেটা | pin বেশি লাগে |

সব প্রোগ্রামের গড়ন একই: `setup` চলে একবার, তারপর `loop` চলে চিরকাল: **পড়ো, সিদ্ধান্ত নাও, কাজ করো**।

## বাস্তব জীবনের উপমা

একজন নৈশপ্রহরীর কথা ভাবুন। তাঁর একটা বাঁধা চক্কর আছে (loop)। তিনি থার্মোমিটার দেখেন (ADC), ঘণ্টা শোনেন (input), ভালভ খোলেন (output)। একটা জিনিসের অপেক্ষায় তিনি এক ঘণ্টা ঠায় দাঁড়িয়ে থাকেন না, কারণ
তাহলে বাকি সব চোখ এড়িয়ে যেত। আর ভালো প্রহরী জানেন থার্মোমিটার নষ্ট হলে কী করতে হয়: "মাইনাস 50 ডিগ্রি" তিনি বিশ্বাস করেন না, খবর দেন, আর নিরাপদ দিকটাই বেছে নেন।

## ছবিতে ব্যাখ্যা

```text
 BUTTON WITH PULL-UP                       ANALOGUE SENSOR AND FAN

      3.3 V or 5 V                          +5 V ----+
           |                                         |
       [pull-up]  often inside the chip           [TMP36]---- A0 (ADC)
           |                                         |
           +------- pin                      0 V ----+
           |
         button                              pin 9 (PWM) ---[220]--- gate of a MOSFET
           |                                 fan with its own supply and a flyback diode,
          0 V                                all grounds connected (see the lesson on transistors)

 open: pin = 1     pressed: pin = 0
```

```text
 PWM, 25 % duty cycle             PWM, 75 % duty cycle

 5 V  ##      ##      ##         5 V  ######  ######  ######
 0 V    ______  ______  ______   0 V        __      __      __

 average = 0.25 x 5 V = 1.25 V   average = 0.75 x 5 V = 3.75 V
```

## কোড উদাহরণ

হাতে হিসাব: TMP36 temperature সেন্সর 0 ডিগ্রি সেলসিয়াসে 500 mV দেয়, আর প্রতি ডিগ্রিতে 10 mV বাড়ে। 10-bit ADC মাপছে 5 V-এর সাপেক্ষে, দিয়েছে 163।

```text
voltage        163 x 5000 mV / 1024    = 795.9 mV
temperature    (795.9 - 500) / 10      = 29.6 degrees
one step       5000 / 1024 = 4.88 mV   = 0.49 degrees
```

অর্থাৎ তাপমাত্রার শেষ অঙ্কটায় ভরসা করা যায় না। একটি fan controller-এর Arduino প্রোগ্রাম (C++):

```cpp norun
const int SENSOR = A0, BUTTON = 2, FAN = 9;     // FAN: gate of a logic-level MOSFET
bool fanOn = false;
unsigned long last = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);                // pressed = LOW
  pinMode(FAN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (millis() - last < 1000) return;           // once per second, without delay()
  last = millis();

  float mv = analogRead(SENSOR) * 5000.0 / 1024;
  float temp = (mv - 500) / 10;
  bool broken = temp < -40 || temp > 125;       // outside the range of the sensor

  if (broken || temp >= 30) fanOn = true;
  else if (temp <= 27) fanOn = false;           // between 27 and 30: no change

  bool test = digitalRead(BUTTON) == LOW;       // hold the button to test the fan
  analogWrite(FAN, (fanOn || test) ? 255 : 0);
  Serial.println(broken ? "FAULT" : String(temp, 1));
}
```

সিদ্ধান্তের অংশে কোনো hardware নেই। তাই কিছু গরম হওয়ার আগেই, বানানো কিছু মান দিয়ে পাইথনে তা টেস্ট করা যায়:

```python
def to_celsius(raw, vref_mv=5000, steps=1024):
    return (raw * vref_mv / steps - 500) / 10

def decide(temp, fan_on):
    if temp < -40 or temp > 125:
        return True, "FAULT"
    if temp >= 30:
        return True, "ok"
    if temp <= 27:
        return False, "ok"
    return fan_on, "ok"

fan = False
for raw in (150, 160, 163, 165, 160, 158, 156, 0, 150):
    temp = to_celsius(raw)
    fan, status = decide(temp, fan)
    print(f"raw {raw:4}  {temp:6.1f} C  fan {'on ' if fan else 'off'}  {status}")
```

আউটপুট:

```text
raw  150    23.2 C  fan off  ok
raw  160    28.1 C  fan off  ok
raw  163    29.6 C  fan off  ok
raw  165    30.6 C  fan on   ok
raw  160    28.1 C  fan on   ok
raw  158    27.1 C  fan on   ok
raw  156    26.2 C  fan off  ok
raw    0   -50.0 C  fan on   FAULT
raw  150    23.2 C  fan off  ok
```

## ধাপে ধাপে বিশ্লেষণ

1. `INPUT_PULLUP` ভেতরের resistor চালু করে। Button থাকে pin আর 0 V-এর মাঝে, চাপা মানে `LOW`।
2. `millis()` শুরু থেকে কত millisecond গেল তা দেয়। এই তুলনার কারণে loop চটপট ঘুরে আসে, ফাঁকে অন্য কাজও করা যায়। `delay(1000)` দিলে সব আটকে থাকত।
3. `5000.0` ইচ্ছা করেই দশমিক দিয়ে লেখা। Uno-তে `int` মাত্র 16 bit। 163 x 5000 তাতে ধরে না, আর কোনো সতর্কতা ছাড়াই ভুলভাল মান আসত।
4. 30 আর 27, এই দুটি সীমাই **hysteresis**। 28.1 ডিগ্রিতে fan প্রথমে বন্ধ, পরে চালু: আগে কী হয়েছে, সেটাই ঠিক করে।
5. কাঁচা মান 0 মানে হতো -50 ডিগ্রি। TMP36-এর range -40 থেকে 125 ডিগ্রি, তাই এটা তার মাপ হতেই পারে না। প্রোগ্রাম `FAULT` জানায় আর fan চালু করে, কারণ এখানে ঠান্ডা রাখাটাই নিরাপদ দিক।
6. `analogWrite` duty cycle ঠিক করে, 0 থেকে 255। Pin চালায় শুধু MOSFET-এর gate।
7. পাইথনে এক সেকেন্ডেই নয়টি পরিস্থিতি টেস্ট হয়ে গেল, ছেঁড়া তার-সহ। আসল hardware-এ করতে গেলে ফ্রিজ আর হেয়ার ড্রায়ার লাগত।

## আরেকটি উদাহরণ

TMP102-এর মতো digital সেন্সর রূপান্তরের কাজটা নিজেই করে। চলে 1.4 থেকে 3.6 V-এ, তাই তার জায়গা 3.3 V-এ, 5 V-এ কখনোই নয়। I2C দিয়ে সে দুটি byte পাঠায়। ওপরের 12 bit-ই তাপমাত্রা, প্রতি ধাপ 0.0625 ডিগ্রি, আর ঋণাত্মক
মান আসে two's complement-এ।

```text
bytes 0x19 0x00  ->  0001 1001 0000 (0000)  ->  0x190 = 400  ->  400 x 0.0625 = 25.0 degrees
```

```python
def decode(high, low):
    value = (high << 8 | low) >> 4          # join 16 bits, drop the 4 unused ones
    if value & 0x800:                       # the highest of the 12 bits is the sign
        value -= 0x1000
    return value * 0.0625

for high, low in [(0x19, 0x00), (0x1B, 0x80), (0xFF, 0x60), (0xE7, 0x00)]:
    print(f"0x{high:02X} 0x{low:02X} -> {decode(high, low)} C")

# How long does a text line take on the serial port? 1 start + 8 data + 1 stop bit
line = "temp=25.0;fan=0\n"
for baud in (9600, 115200):
    print(baud, "baud:", round(len(line) * 10 / baud * 1000, 2), "ms")
```

এখানে নতুন যা আছে:

* ফলাফল `25.0`, `27.5`, `-0.625` আর `-25.0`। চিহ্নের ধাপটা না থাকলে -25 ডিগ্রি পড়া হতো 231 ডিগ্রি।
* `high << 8 | low` দুটি byte জোড়ে। উল্টে ফেললে দেখতে বিশ্বাসযোগ্য, অথচ ভুল একটা সংখ্যা আসে। কোন byte আগে আসে, datasheet তা বলে দেয়।
* 16টি অক্ষরে 9600 baud-এ লাগে `16.67 ms`, 115200-এ `1.39 ms`। প্রতি loop-এ অনেক কিছু প্রিন্ট করলে প্রোগ্রাম ধীর হয়ে যায়।
* TMP36-এর এক ধাপ 0.49 ডিগ্রি, এখানে 0.0625। কিন্তু সূক্ষ্ম **resolution** মানেই **accuracy** নয়: datasheet-এ দুটোই দেখুন।

## সাধারণ ভুলগুলো

* **3.3 V pin-এ 5 V দেওয়া।** Divider বা level shifter ব্যবহার করুন। যেমন ESP32-এর pin 5 V-এর জন্য বানানো নয়।
* **Pin থেকে সরাসরি motor বা relay চালানো।** লাগবে transistor, flyback diode আর আলাদা supply।
* **Input খোলা রাখা।** প্রোগ্রাম তখন এমন চাপ "দেখে" যা কেউ দেয়নি।
* **সবখানে `delay()`।** অপেক্ষার সময় প্রোগ্রাম কোনো button বা alarm খেয়াল করে না।
* **পূর্ণসংখ্যার ভাগ।** C++-এ `raw / 1024 * 5000` কাঁচা মান 1024-এর কম হলেই 0 দেয়। আগে গুণ করুন, আর যথেষ্ট বড় type নিন।
* **প্রতিটি মান বিশ্বাস করা।** Range যাচাই করুন, আর সেন্সর নষ্ট হলে কী হবে তা ঠিক করে রাখুন।
* **ভুল pin বা উল্টো সেন্সর।** TMP36 উল্টো লাগালে খুব গরম হয়ে যায়। তার বদলানোর আগে USB cable খুলে ফেলুন।
* **মেইন লাইনের যন্ত্র চালু-বন্ধ করা।** ওটা দক্ষ ইলেকট্রিশিয়ান আর certified যন্ত্রের কাজ। আপনি কম voltage-এর load দিয়ে চর্চা করুন।

## নিজে চেষ্টা করুন

1. **Resolution।** একটি 12-bit ADC 3.3 V-এর সাপেক্ষে মাপে। এক ধাপ কত, আর TMP36-এ তা কত ডিগ্রি? *প্রত্যাশিত:* `0.81 mV`, `0.08` ডিগ্রি।
2. **PWM।** 5 V pin-এ গড় 2 V পেতে `analogWrite`-এ কত দিতে হবে? *প্রত্যাশিত:* `102`, মানে duty cycle 40 শতাংশ।
3. **ব্যাটারির আয়ু।** একটি সেন্সর node প্রতি মিনিটে 1 সেকেন্ড 20 mA নেয়, বাকি 59 সেকেন্ড 0.05 mA। 2000 mAh ব্যাটারি তত্ত্ব অনুযায়ী কতদিন চলবে?
   *প্রত্যাশিত:* গড় `0.38 mA`, প্রায় `218` দিন।

তৃতীয়টি দেখায়, ব্যাটারির ডিভাইস বেশির ভাগ সময় ঘুমিয়ে কাটায় কেন। বাস্তবে ব্যাটারি নিজে নিজেও চার্জ হারায়, তাই কম ধরে পরিকল্পনা করুন।

## ছোট অ্যাসাইনমেন্ট

USB-তে লাগানো Arduino-ধাঁচের একটি board দিয়ে, কিংবা ফ্রি অনলাইন simulator-এ, একটি comfort monitor বানান:

1. জুড়ুন একটি TMP36, pull-up সহ একটি button, আর দুটি LED (সবুজ ও লাল), প্রতিটির নিজের 330 ohm resistor। USB cable লাগানোর আগে datasheet দেখে TMP36-এর pin মিলিয়ে নিন।
2. সিদ্ধান্তটা এমন একটি ফাংশনে লিখুন যা hardware ছোঁয় না, আর পাইথনে অন্তত আটটি মান দিয়ে টেস্ট করুন, নষ্ট সেন্সর-সহ।
3. সেটি C++-এ লিখুন। সবুজ মানে স্বাভাবিক, লাল মানে বেশি গরম (hysteresis-সহ), দুটোই দপদপ করলে সেন্সরে ত্রুটি।
4. Serial port-এ প্রতি সেকেন্ডে এক লাইন প্রিন্ট করুন। ঘরের থার্মোমিটারের সঙ্গে মেলান।

জমা দিন schematic, ফাংশনের দুটি সংস্করণ, টেস্টের আউটপুট, আর আপনার মাপ ও থার্মোমিটারের পার্থক্য নিয়ে তিনটি বাক্য।

## সারসংক্ষেপ

* Microcontroller অন্তহীন এক loop-এ পড়ে, সিদ্ধান্ত নেয়, কাজ করে।
* প্রতিটি pin-এর voltage আর current-এর সীমা মানুন। Pull-up খোলা input-কে নির্দিষ্ট মান দেয়।
* ADC: voltage = raw x reference / ধাপের সংখ্যা। PWM: গড় = duty cycle x supply।
* UART দুজনকে জোড়ে, I2C দুই তারে অনেক সেন্সর, SPI দ্রুত।
* সিদ্ধান্তকে hardware থেকে আলাদা রাখুন, তাহলে নিজের PC-তেই টেস্ট করা যায়।
* একটা ব্যাটারি থেকে শুরু করে আপনি পৌঁছেছেন এমন ডিভাইসে, যে মাপে আর কাজ করে। এবার নিজের একটা প্রজেক্ট ধরুন: ছোট, নথিবদ্ধ, আর নিরাপদ।
