---
title: "Flip-Flop, Counter ও State Machine"
objectives:
  - "Feedback কীভাবে স্মৃতি তৈরি করে, আর latch ও edge-triggered flip-flop-এর তফাত কোথায় তা ব্যাখ্যা করা।"
  - "Flip-flop দিয়ে register, shift register, counter ও frequency divider বানানো।"
  - "Delay আর setup time থেকে সর্বোচ্চ clock frequency হিসাব করা।"
  - "Button debounce করা, আর state table থেকে একটি finite state machine-এর নকশা করা।"
quiz:
  - question: "Rising-edge D flip-flop কখন তার D input-এর মান নেয়?"
    options:
      - "যতক্ষণ clock 1 থাকে"
      - "যখনই D বদলায়"
      - "Clock 0 থেকে 1 হওয়ার মুহূর্তে"
      - "D পুরো এক clock period 1 থাকার পর"
    explanation: "শুধু edge-টাই গোনায় ধরে। Latch-এর enable input যতক্ষণ 1, ততক্ষণ সে স্বচ্ছ; তফাত এখানেই।"
  - question: "পরপর তিনটি flip-flop, প্রতিটি clock-কে দুই দিয়ে ভাগ করে। এটি কী প্রিন্ট করে?"
    explanation: "তিনবার দুই দিয়ে ভাগ মানে 2 x 2 x 2 = 8 দিয়ে ভাগ, তাই 8000 Hz হয় 1000 Hz।"
  - question: "0 থেকে 11, এই 12টি state-এর counter-এ কয়টি flip-flop লাগে?"
    options: ["4", "12", "3", "6"]
    explanation: "তিনটি flip-flop-এ state মাত্র 8টি, চারটিতে 16টি। 16টির মধ্যে চারটি অব্যবহৃত থাকে।"
  - question: "একটি 4-bit shift register প্রতি edge-এ তার সব bit এক ঘর ডানে সরায়। এটি কী প্রিন্ট করে?"
    explanation: "প্রথম edge-এর পর register-এ থাকে [0, 1, 0, 1], দ্বিতীয়টির পর [1, 0, 1, 0]। প্রতিবার শেষ bit-টি বেরিয়ে যায়।"
  - question: "ব্যবহারকারী button একবার চাপলেন, অথচ counter বাড়ল 4। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - "Counter-এ flip-flop কম"
      - "Contact লাফায় (bounce), তাই কয়েকটি edge তৈরি হয়"
      - "Clock এত ধীর যে button দেখতে পায় না"
      - "LED খুব বেশি current নেয়"
    explanation: "ধাতব contact কয়েক millisecond-এর মধ্যে কয়েকবার খোলে আর লাগে। Button debounce না করা পর্যন্ত প্রতিটি edge-ই গোনা হয়।"
  - question: "দুটি flip-flop-এর মাঝের logic আগের চেয়ে ধীর হয়েছে, আর সার্কিট এখন মাঝে মাঝে ভুল করে। কোন শর্তটি ভাঙছে?"
    options:
      - "পরের clock edge-এর আগে ডেটা যথেষ্ট সময় হাতে রেখে স্থির হচ্ছে না"
      - "প্রতি flip-flop-এ clock-এর edge বেশি হয়ে গেছে"
      - "State-এর সংখ্যা 2-এর ঘাত নয়"
      - "Output Q একাধিক input-এ জোড়া"
    explanation: "Flip-flop-এর delay, logic আর setup time মিলে এক clock period-এর ভেতরে আঁটতে হবে। Clock ধীর করলে বা logic ছোট করলে ঠিক হয়।"
  - question: "State table-এর প্রতিটি সারিতে কী থাকতেই হবে?"
    options:
      - "Supply voltage আর current"
      - "শুধু output, কারণ state লুকানো থাকে"
      - "আগের সব input, ঠিক ক্রমে"
      - "এখনকার state, input আর পরের state"
    explanation: "অতীতের যা যা জরুরি, state তার সারাংশ আগেই ধরে রাখে। Input-এর সঙ্গে মিলে সে-ই পরের state ঠিক করে।"
exercise:
  prompt: >
    ডিজিটাল ঘড়িতে এমন একটি counter লাগে যা 0 থেকে 5 পর্যন্ত গিয়ে আবার শুরু করে (মিনিটের দশকের ঘর)। প্রোগ্রামটি আটটি clock edge প্রিন্ট করে,
    দেওয়ার কথা `0 1 2 3 4 5 0 1`, কিন্তু counter-এ একটি state বেশি আছে। ঠিক করুন।
  hint: "কোন মানে থাকলে পরের edge-এ 0-তে ফিরতে হবে? মনে রাখুন, সেই মানটিও একবার দেখানো হয়।"
---

## কেন এটা গুরুত্বপূর্ণ

গত লেসনের সার্কিটগুলো input সঙ্গে সঙ্গেই ভুলে যায়। কিন্তু কম্পিউটারকে মনে রাখতে হয়: একটা ভেরিয়েবলের মান, এখন কোন instruction চলছে, গেট দিয়ে
কতজন ঢুকল। **Sequential** সার্কিট এটা পারে। এর ভেতরে স্মৃতি আছে, আর একটি clock সব অংশকে বলে দেয় কখন এগোতে হবে। Register, RAM, USB আর প্রতিটি
processor এভাবেই তৈরি। এর পেছনের মডেল **state machine** আবার সফটওয়্যারেরও সবচেয়ে কাজের প্যাটার্নগুলোর একটি।

## সহজ ব্যাখ্যা

**Feedback থেকেই স্মৃতি।** Gate-এর output ফিরে নিজের দিকের input-এ এলে সার্কিট একাই একটা মান ধরে রাখতে পারে। সবচেয়ে সহজ উদাহরণ দুটি NOR gate-এর
**SR latch**। S (set) = 1 দিলে Q = 1, R (reset) = 1 দিলে Q = 0, দুটোই 0 থাকলে আগের মান থেকে যায়। দুটোই 1 দেওয়া নিষেধ, কারণ তখন Q আর Q' পরস্পরের উল্টো থাকে
না।

**D latch**-এর আছে একটি data input D আর একটি enable input। Enable 1 থাকলে সে **স্বচ্ছ**, Q চলে D-র পিছু পিছু। Enable 0 হলে মানটা ধরে রাখে।

**D flip-flop** D-র মান নেয় শুধু clock-এর **edge**-এ, যেমন 0 থেকে 1 হওয়ার সময়। বাকি সময় D বদলালেও কোনো প্রভাব নেই। এ জন্যই হাজার হাজার flip-flop একসঙ্গে
কাজ করতে পারে: সবাই একই মুহূর্তে ছবি তোলে।

Flip-flop দিয়ে আমরা বানাই:

* **Register**: একই clock-এর কয়েকটি flip-flop মিলে একটি সংখ্যা রাখে, যেমন 8 bit।
* **Shift register**: এক ধাপের Q যায় পরেরটির D-তে। একটার পর একটা আসা bit-কে সে byte বানায়।
* **Counter**: logic হিসাব করে "এখনকার মান + 1", আর edge তা জমা রাখে।
* **Frequency divider**: যে flip-flop প্রতি edge-এ নিজেকে উল্টে দেয়, তার output-এ থাকে clock-এর অর্ধেক frequency।

**Finite state machine** (FSM) এই সবকিছুর সাধারণ রূপ। তার থাকে state-এর একটি তালিকা, আর একটি টেবিল বলে দেয় কোন input-এ এরপর কোন state।

**সময়ের হিসাব।** Edge-এর ঠিক আগে কিছুক্ষণ (**setup time**) আর ঠিক পরে কিছুক্ষণ (**hold time**) ডেটা স্থির থাকতে হবে। তাই clock period যথেষ্ট লম্বা হওয়া চাই:

```text
clock period  >=  delay of the flip-flop + delay of the logic + setup time
```

## বাস্তব জীবনের উপমা

ফটোগ্রাফার সবার একটা গ্রুপ ছবি তুলছেন। শাটার টেপার আগে সবাই নড়তে পারে। ক্লিক হওয়ামাত্র ছবি স্থির, এরপর কে কী করল তাতে ছবি বদলায় না। এটাই flip-flop।
ঠিক ক্লিকের মুহূর্তে যে নড়ল সে ঝাপসা আসবে: setup বা hold time ভাঙার ফল। Latch হলো জানালার মতো। পর্দা যতক্ষণ সরানো, প্রতিটি নড়াচড়া দেখা যায়; পর্দা টানলে
শেষ দৃশ্যটাই থেকে যায়।

## ছবিতে ব্যাখ্যা

```text
 SR LATCH (two NOR gates, each output goes back to the other gate)

  R ------------[     ]
                [ NOR ]----+---- Q
        +-------[     ]    |
        |                  |
        |    +-------------+
        |    |
        |    +--[     ]
        |       [ NOR ]----+---- Q'
  S ----|-------[     ]    |
        |                  |
        +------------------+
```

```text
 D FLIP-FLOP (rising edge)

 time     1   2   3   4   5   6   7   8
 CLK      0   1   0   1   0   1   0   1
 D        1   1   0   0   0   1   1   1
 Q        0   1   1   0   0   1   1   1
              ^       ^       ^       ^     only here Q takes over D
```

সময় 3-এ D আগেই 0 হয়ে গেছে, কিন্তু Q পরের edge পর্যন্ত, মানে সময় 4 পর্যন্ত, 1-ই ধরে রাখে।

## কোড উদাহরণ

Decade counter 0 থেকে 9 গুনে আবার শুরু করে। হাতে ভাবলে, একটি bit উল্টাবে ঠিক তখনই, যখন তার **নিচের সব bit 1**:

```text
D0 = Q0 XOR 1            flips at every edge
D1 = Q1 XOR Q0
D2 = Q2 XOR (Q1 AND Q0)
D3 = Q3 XOR (Q2 AND Q1 AND Q0)
clear = Q3 AND Q0        true at 9 (1001): the next edge loads 0000
```

```python
def next_state(q3, q2, q1, q0):
    if q3 & q0:                       # state 9 -> back to 0 at the next edge
        return 0, 0, 0, 0
    d0 = q0 ^ 1
    d1 = q1 ^ q0
    d2 = q2 ^ (q1 & q0)
    d3 = q3 ^ (q2 & q1 & q0)
    return d3, d2, d1, d0             # all four are stored at the same moment

q = (0, 0, 0, 0)
for edge in range(12):
    number = int("".join(map(str, q)), 2)
    print(f"edge {edge:2}: {''.join(map(str, q))} = {number}")
    q = next_state(*q)

f, stages = 32_768, 0                 # watch crystal, divided by two again and again
while f > 1:
    f //= 2
    stages += 1
print("flip-flops from 32768 Hz to 1 Hz:", stages)

period_ns = 15 + 20 + 5               # flip-flop + logic + setup
print(f"highest clock: {1000 / period_ns:.1f} MHz")
```

আউটপুটের শেষটা এরকম:

```text
edge  8: 1000 = 8
edge  9: 1001 = 9
edge 10: 0000 = 0
edge 11: 0001 = 1
flip-flops from 32768 Hz to 1 Hz: 15
highest clock: 25.0 MHz
```

## ধাপে ধাপে বিশ্লেষণ

1. `next_state` পুরোপুরি combinational logic: নির্ভর করে শুধু এখনকার bit-গুলোর ওপর। State machine-এর "পরের state" অংশটা এটাই।
2. `return d3, d2, d1, d0` সব নতুন bit একসঙ্গে ফেরত দেয়, আর `q = next_state(*q)` হলো clock edge। অর্ধেক বদলানো কোনো state কেউ কখনো দেখে না।
3. Bit-গুলো একটার পর একটা বদলালে পরের লাইন আগেরটির নতুন মান ব্যবহার করে ফেলত। সেটা হতো অন্য এক সার্কিট। দ্বিতীয় চ্যালেঞ্জে এই ভুলটাই দেখবেন।
4. State 9-এ clear logic জেতে। State 9-ও পুরো এক clock period দেখা যায়, 0-তে যায় **পরের** edge-এ।
5. Quartz ঘড়িতে 32,768 Hz ব্যবহার হয়, কারণ এটি 2-এর 15তম ঘাত। পনেরোটি flip-flop ভাগ করে দেয় ঠিক সেকেন্ডে একটি টিক।
6. Delay তিনটি উদাহরণের মান। আসল নকশায় এগুলো নিতে হয় datasheet থেকে, সবচেয়ে খারাপ ক্ষেত্র ধরে। প্রতি period 40 ns মানে 25 MHz।

**বাইরের সিগন্যাল আমাদের clock চেনে না।** ঠিক edge-এর মুহূর্তে বদলালে flip-flop কিছুক্ষণ 0 আর 1-এর মাঝে ঝুলে থাকতে পারে (**metastability**)। তাই এমন সিগন্যালকে
আগে পরপর দুটি flip-flop পার করানো হয়, যার নাম **synchroniser**।

## আরেকটি উদাহরণ

Push button পরিষ্কারভাবে লাগে না। ধাতু লাফায়, সাধারণত কয়েক millisecond ধরে, আর তাতে কয়েকটি edge তৈরি হয়। আমরা প্রতি 5 ms-এ button পড়ব, আর নতুন মান মেনে নেব
শুধু যখন সেটা **পরপর চারবার** (20 ms) একই থাকে। তারপর একটি state machine বাতির অবস্থা বদলাবে: নেভা, মৃদু, উজ্জ্বল, আবার নেভা।

```python
NEXT = {"OFF": "DIM", "DIM": "BRIGHT", "BRIGHT": "OFF"}      # state table for "button pressed"

def debounce(samples, needed=4):
    stable, count, result = 0, 0, []
    for s in samples:
        count = count + 1 if s != stable else 0
        if count == needed:
            stable, count = s, 0
        result.append(stable)
    return result

raw = [int(c) for c in "000101101111111100101000000001011111111010000000"]
clean = debounce(raw)

def rising(bits):
    return sum(a == 0 and b == 1 for a, b in zip(bits, bits[1:]))

print("raw  ", "".join(map(str, raw)), rising(raw), "edges")
print("clean", "".join(map(str, clean)), rising(clean), "edges")

state = "OFF"
for before, now in zip(clean, clean[1:]):
    if before == 0 and now == 1:
        state = NEXT[state]
        print("pressed ->", state)
```

এখানে নতুন যা আছে:

* কাঁচা সিগন্যালে rising edge 8টি, পরিষ্কারটিতে মাত্র 2টি। ব্যবহারকারী ঠিক দুবারই চেপেছেন: `pressed -> DIM`, তারপর `pressed -> BRIGHT`।
* Input কতক্ষণ ধরে মেনে নেওয়া মান থেকে আলাদা, `count` তা গোনে। উল্টো দিকের একটিমাত্র sample এলেই সে আবার 0।
* এর দাম হলো দেরি: চাপটা মেনে নেওয়া হয় চতুর্থ একই sample-এ। 20 ms মানুষ টের পায় না।
* বাতি সাড়া দেয় **edge**-এ (আগে 0, পরে 1), level-এ নয়। নইলে button চেপে ধরে রাখলে প্রতি sample-এ state বদলাত।
* `NEXT` টেবিলটাই state machine। নতুন একটা mode মানে আরেকটা entry, আরেকটা ভেতরে-ভেতরে `if` নয়।
* Hardware-এ একই কাজ করে একটি resistor আর একটি capacitor (10 kilo-ohm আর 1 microfarad মিলে 10 ms), তারপর Schmitt trigger input।

## সাধারণ ভুলগুলো

* **Edge দরকার যেখানে, সেখানে latch ব্যবহার করা।** Latch স্বচ্ছ থাকার সময় সিগন্যাল এক দৌড়ে কয়েক ধাপ পেরিয়ে যেতে পারে।
* **এক ধাপ দেরিতে reset।** 0 থেকে 9-এর counter ফিরবে 9 থেকে, 10 থেকে নয়।
* **অব্যবহৃত state ভুলে যাওয়া।** চার flip-flop-এ 16টি state। কোনো গোলমালের পর decade counter 12 থেকেও শুরু করতে পারে। বৈধ state-এ ফেরার পথ রাখুন।
* **Button সরাসরি clock input-এ লাগানো।** প্রতিটি লাফ গোনা হবে। আগে debounce করুন।
* **Clock-এর লাইনে logic gate বসানো।** ছোট ছোট ভুয়া pulse (glitch) বাড়তি edge হয়ে যায়। বরং enable input ব্যবহার করুন।
* **Power দেওয়ামাত্র নির্দিষ্ট মান আশা করা।** Reset না থাকলে flip-flop 0 বা 1 যেকোনোটা দিয়ে শুরু করতে পারে।
* **Set আর reset input খোলা রাখা।** 74HC74-এ এগুলো low হলে সক্রিয় হয়। ব্যবহার না করলে supply-তে জুড়ে দিন।

## নিজে চেষ্টা করুন

1. **Counter-এর নকশা।** 0 থেকে 23 ঘণ্টার জন্য কয়টি flip-flop লাগে, আর কয়টি state অব্যবহৃত থাকে? *প্রত্যাশিত:* `5`টি flip-flop, `8`টি অব্যবহৃত state।
2. **Divider।** 1 MHz clock পেরোয় 10টি flip-flop, প্রতিটি দুই দিয়ে ভাগ করে। কত frequency থাকে? *প্রত্যাশিত:* `976.5625 Hz`।
3. **সর্বোচ্চ clock।** Flip-flop-এর delay 12 ns, logic 18 ns, setup time 5 ns। *প্রত্যাশিত:* 35 ns, মানে প্রায় `28.6 MHz`।

দ্বিতীয়টির জন্য ওপরের কোডে `f` আর লুপটা বদলান, আর `//`-এর বদলে `/` ব্যবহার করুন।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি মডেলের জন্য ট্রাফিক বাতির state machine-এর নকশা করুন। State চারটি: `RED`, `RED_YELLOW`, `GREEN` আর `YELLOW`। Input `T` হলো 1, যখন এখনকার state-এর সময় শেষ।

1. তীর দিয়ে state diagram আঁকুন আর state table লিখুন (state, T, পরের state)।
2. দুটি flip-flop দিয়ে state-গুলো encode করুন, D1 আর D0-র সূত্র বের করুন। ইঙ্গিত: 00, 01, 11, 10 ক্রমে নিলে প্রতি ধাপে মাত্র একটি bit বদলায়।
3. নিজের পছন্দের একটি T-এর ধারা দিয়ে পাইথনে 10টি clock edge সিমুলেট করুন।
4. ঐচ্ছিক, 5 V USB supply দিয়ে: একটি 74HC74 দিয়ে এক ধাপের frequency divider বানান (Q' ফিরে যাবে D-তে)। Set আর reset 5 V-এ জুড়ুন, supply pin-এ 100 nF দিন, আর clock
   ধীর রাখুন।

জমা দিন diagram, টেবিল, সূত্র আর সিমুলেশনের আউটপুট।

## সারসংক্ষেপ

* Feedback gate-কে স্মৃতি দেয়। Enable থাকলে latch পিছু পিছু চলে, flip-flop edge-এ ছবি তোলে।
* Register জমা রাখে, shift register bit সরায়, counter এক যোগ করে, আর নিজেকে উল্টানো flip-flop দুই দিয়ে ভাগ করে।
* Delay + logic + setup time এক clock period-এর ভেতরে আঁটতে হবে।
* Button লাফায়। কয়েক millisecond স্থির থাকলে তবেই নতুন মান মেনে নিন।
* State machine একটি টেবিল: এখনকার state + input -> পরের state। সব bit বদলায় একই মুহূর্তে।
* Processor হলো স্মৃতিসহ বিরাট এক state machine। এরপর ছোট একটি আপনি নিজেই প্রোগ্রাম করবেন: **microcontroller**।
