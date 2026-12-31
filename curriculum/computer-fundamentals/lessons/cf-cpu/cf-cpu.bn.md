---
title: "CPU কীভাবে প্রোগ্রাম চালায়"
objectives:
  - "CPU-র অংশগুলোর নাম বলা - control unit, ALU, register ও bus - আর প্রতিটির কাজ বোঝানো।"
  - "Fetch-decode-execute চক্র ধরে ছোট একটি প্রোগ্রাম register-এর পর register trace করা।"
  - "Instruction-এর সংখ্যা, প্রতি instruction-এ cycle আর clock speed থেকে সময় হিসাব করা।"
  - "Pipeline আর একাধিক core কোন কাজ দ্রুত করতে পারে, কোনটি পারে না, তা ব্যাখ্যা করা।"
quiz:
  - question: "Program counter (PC)-এ কী থাকে?"
    options:
      - "কয়টি প্রোগ্রাম খোলা আছে তার সংখ্যা"
      - "শেষ যোগের ফল"
      - "শুরু থেকে কয়টি instruction চলেছে তার সংখ্যা"
      - "পরের instruction-এর address"
    explanation: "CPU PC-তে থাকা address থেকে instruction আনে, তারপর PC-কে এগিয়ে দেয়। Jump মানে এতে নতুন একটি address লেখা, এর বেশি কিছু নয়। শেষ যোগের ফল থাকে ডেটার register-এ।"
  - question: "একটি মেশিনের accumulator শুরুতে 0। এটি কী প্রিন্ট করে?"
    explanation: "LOAD দেয় 7, দুটি ADD-এ হয় 12 ও 17, আর STORE 17-কে address 20-তে কপি করে। Accumulator-এর মান থেকে যায়, আর address 21 শুধু পড়া হয়েছে।"
  - question: "একটি instruction আনার পর কোন কোন circuit কাজ করবে, তা কোন অংশ ঠিক করে?"
    options: ["ALU", "Control unit", "Data bus", "Clock"]
    explanation: "Control unit instruction-টি decode করে নিয়ন্ত্রণের সংকেত পাঠায়। ALU শুধু যা বলা হয় তা-ই হিসাব করে। Clock তাল দেয়, কিন্তু কোনো সিদ্ধান্ত নেয় না।"
  - question: "সময় = instruction-এর সংখ্যা x প্রতি instruction-এ cycle / clock speed। এটি কী প্রিন্ট করে?"
    explanation: "600 কোটি x 0.5 = 300 কোটি cycle। 3 GHz মানে সেকেন্ডে 300 কোটি cycle, তাই লাগে 1 সেকেন্ড। CPI 1-এর কম হওয়ার মানে এক cycle-এ একাধিক instruction শেষ হয়।"
  - question: "CPU X চলে 4.2 GHz-এ, CPU Y 3.6 GHz-এ। আপনার প্রোগ্রাম Y-তে দ্রুত চলে। সবচেয়ে ভালো ব্যাখ্যা কোনটি?"
    options:
      - "এই প্রোগ্রামের প্রতিটি instruction-এ Y-এর কম cycle লাগে"
      - "X-এর clock speed নিশ্চয়ই ভুল মাপা হয়েছে"
      - "Clock speed কম হলে প্রোগ্রাম সবসময় দ্রুত চলে"
      - "Y-এর hard disk বড়"
    explanation: "সময় নির্ভর করে instruction-এর সংখ্যা, প্রতি instruction-এ cycle আর clock speed, তিনটির ওপর একসাথে। নতুন নকশার CPU এক cycle-এ বেশি কাজ করে, তাই শুধু gigahertz দিয়ে দুটি মডেলের তুলনা হয় না।"
  - question: "5 ধাপের একটি pipeline ভরে যাওয়ার পর প্রতি cycle-এ একটি instruction শেষ করে। এটি কী প্রিন্ট করে?"
    explanation: "Pipeline ছাড়া 20টি instruction-এ লাগে 20 x 5 = 100 cycle। আদর্শ pipeline-এ প্রথমটিতে লাগে 5 cycle, আর বাকি 19টির প্রতিটিতে আরও একটি করে: 24।"
  - question: "একটি রিপোর্ট প্রোগ্রাম একটি core-এর 100% নেয়, বাকি সাতটি বসে থাকে। কোম্পানি একই গতির 16 core-এর CPU কিনল। কী হবে?"
    options:
      - "রিপোর্ট অর্ধেক সময়ে তৈরি হবে"
      - "রিপোর্ট ষোলো ভাগের এক ভাগ সময়ে তৈরি হবে"
      - "রিপোর্টে প্রায় একই সময় লাগবে, কারণ এর কাজ core-গুলোর মধ্যে ভাগ করা হয়নি"
      - "রিপোর্ট চালুই হবে না, কারণ এটি 8 core-এর জন্য লেখা"
    explanation: "বেশি core কাজে লাগে তখনই, যখন প্রোগ্রাম তার কাজ ভাগ করে, অথবা কয়েকটি প্রোগ্রাম একসাথে চলে। ধাপের পর ধাপের একটিমাত্র ধারা তখনও একটি core-এই চলে।"
exercise:
  prompt: >
    একটি প্রোগ্রাম 800 কোটি instruction চালায়। CPU-র প্রতি instruction-এ লাগে 1.5 cycle, আর clock 4 GHz। প্রোগ্রামটির কাজ সময়টা দুই
    দশমিক ঘরে প্রিন্ট করা, অর্থাৎ `3.00`। কিন্তু এটি gigahertz-কে hertz ধরে নিচ্ছে, আর প্রতি instruction-এর cycle ভুলে যাচ্ছে। ঠিক
    করে দিন।
  hint: "আগে মোট cycle হিসাব করুন। এক gigahertz মানে সেকেন্ডে একশো কোটি cycle।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনার পাইথন প্রোগ্রাম, একটি গেম আর অপারেটিং সিস্টেম, সবার একটি জায়গায় মিল: শেষ পর্যন্ত একটি CPU খুব ছোট ছোট ধাপ চালায়, যেমন "এই
সংখ্যাটা আনো", "ওটা যোগ করো", "address 7 থেকে চালিয়ে যাও"। ভেতরে আর কিছু নেই। এই ছোট চক্রটা যিনি বুঝেছেন, তিনি বোঝেন লুপে সময় লাগে
কেন, debugger "step" করলে কী দেখায়, আর "বেশি gigahertz" মানেই কেন বেশি দ্রুত নয়।

কম্পিউটার সায়েন্সের পরীক্ষায় সবচেয়ে বেশি আসা বিষয়গুলোর একটিও এই fetch-decode-execute চক্র।

## সহজ ব্যাখ্যা

একটি CPU-তে তিন ধরনের অংশ থাকে।

* **Control unit (CU)**: প্রতিটি instruction পড়ে, আর অন্য অংশগুলোকে বলে কী করতে হবে।
* **Arithmetic logic unit (ALU)**: যোগ, বিয়োগ, তুলনা করে, সাথে গত লেসনের AND, OR আর shift।
* **Register**: CPU-র ভেতরে অল্প কয়েকটি অত্যন্ত দ্রুত রাখার জায়গা। এই মুহূর্তে যা দরকার, তা-ই এখানে থাকে।

কিছু register-এর কাজ নির্দিষ্ট:

| Register | কাজ |
|---|---|
| Program counter (PC) | পরের instruction-এর address |
| Instruction register (IR) | এখন যে instruction চলছে |
| Accumulator (ACC) বা সাধারণ register | হিসাবের সংখ্যা |
| Flags (status register) | শেষ ফল সম্পর্কে একেকটি bit: zero, negative, carry, overflow |
| Stack pointer (SP) | stack-এর মাথার address, ফাংশন কলের সময় লাগে |

CPU মেমরির সাথে যুক্ত থাকে **bus** দিয়ে: *address bus* বলে কোথায়, *data bus* মান বহন করে, আর *control bus* বলে পড়তে হবে না লিখতে হবে।

চক্রটি অবিরাম চলতে থাকে:

1. **Fetch**: PC-তে থাকা address থেকে instruction এনে IR-এ রাখা, আর PC-কে পরেরটিতে এগিয়ে দেওয়া।
2. **Decode**: control unit বের করে instruction-টির অর্থ কী, আর কোন ডেটা লাগবে।
3. **Execute**: ALU হিসাব করে, অথবা মেমরি পড়া বা লেখা হয়, অথবা PC নতুন মান পায়। ফল জায়গামতো লেখা হয়।

**Jump** হলো এমন instruction, যা PC বদলে দেয়। *Conditional* jump তা করে কেবল যদি কোনো flag বা register-এর নির্দিষ্ট মান থাকে। সব `if` আর
সব লুপ এটি দিয়েই তৈরি।

**Clock।** একটি clock সংকেত তাল দেয়। 4 GHz মানে সেকেন্ডে 400 কোটি **cycle**, তাই একটিতে লাগে 0.25 nanosecond। একটি instruction-এ গড়ে
যতগুলো cycle লাগে, তাকে বলে **CPI** (cycles per instruction)।

> সময় = instruction-এর সংখ্যা × CPI ÷ clock speed

**Pipeline।** একটি instruction যখন execute হচ্ছে, পরেরটি তখনই decode হচ্ছে, আর তার পরেরটি fetch হচ্ছে। **Core** হলো একই চিপে পাশাপাশি বসানো
পূর্ণাঙ্গ CPU। হার্ডওয়্যার **thread** থাকলে একটি core দুটি প্রোগ্রামের register তৈরি রাখে আর ফাঁকা সময় ভালোভাবে কাজে লাগায়, কিন্তু তাতে
সেটি দুটি পুরো core হয়ে যায় না।

## বাস্তব জীবনের উপমা

এমন একজন রাঁধুনির কথা ভাবুন, যিনি রেসিপি হুবহু মানেন, কিন্তু একবারে জানেন কেবল একটি লাইন। পাতার ওপর রাখা আঙুল দেখায় পরের লাইন: এটিই **PC**।
তিনি লাইনটি পড়েন (fetch), বোঝেন (decode), করেন (execute)। আঙুল এগিয়ে যায়। "ঝোল বেশি পাতলা হলে 4 নম্বর লাইনে ফিরে যান" হলো conditional
jump। টেবিলের বাটিগুলো হলো register, আর সেগুলো হাতে গোনা কয়েকটি। ভাঁড়ার ঘর হলো মেমরি।

**Pipeline** হলো ধোয়া, শুকানো আর ইস্ত্রি করার একটি লন্ড্রি। প্রথম দফার ইস্ত্রি শেষ হওয়া পর্যন্ত আপনি দ্বিতীয় দফা ধোয়ার জন্য বসে থাকেন না।
একটি দফা তাতে দ্রুত হয় না, কিন্তু পুরো কাজ আগে শেষ হয়। একাধিক **core** হলো একাধিক লন্ড্রি। আপনার শার্ট যদি একটাই হয়, তাতে কোনো লাভ
নেই।

## ছবিতে ব্যাখ্যা

```text
 +------------------------- CPU --------------------------+         +--- memory ----+
 |                                                        | address | 0: LOAD  5    |
 |  control unit          registers            ALU        |-------->| 1: ADD   6    |
 |  +-----------+     +----------------+    +--------+    |         | 2: STORE 7    |
 |  | decode    |     | PC     1       |    |  + -   |    |  data   | 3: HALT       |
 |  | signals   |---->| IR     LOAD 5  |<-->| AND OR |    |<------->| 4: -          |
 |  +-----------+     | ACC    250     |    | shift  |    |         | 5: 250        |
 |                    | flags  Z=0     |    +--------+    | control | 6: 60         |
 |                    +----------------+                  |-------->| 7: 0          |
 +--------------------------------------------------------+         +---------------+

 pipeline (3 stages)     cycle  1  2  3  4  5
 instruction 1                  F  D  E
 instruction 2                     F  D  E
 instruction 3                        F  D  E      3 instructions in 5 cycles, not 9
```

## কোড উদাহরণ

এটি ছোট কিন্তু সম্পূর্ণ একটি মেশিন। আসল কম্পিউটারের মতোই প্রোগ্রাম আর ডেটা একই `memory`-তে। এটি একটি দামের সাথে ডেলিভারি চার্জ যোগ করে।

```python
memory = [
    ("LOAD", 5),     # 0
    ("ADD", 6),      # 1
    ("STORE", 7),    # 2
    ("HALT", 0),     # 3
    0,               # 4  not used
    250,             # 5  price
    60,              # 6  delivery charge
    0,               # 7  place for the total
]

pc, acc, steps = 0, 0, 0
running = True
while running:
    ir = memory[pc]                 # fetch
    pc += 1
    operation, address = ir         # decode
    if operation == "LOAD":         # execute
        acc = memory[address]
    elif operation == "ADD":
        acc += memory[address]
    elif operation == "STORE":
        memory[address] = acc
    elif operation == "HALT":
        running = False
    steps += 1
    print(f"step {steps}: {operation:5} PC={pc} ACC={acc}")

print("total at address 7:", memory[7])
```

আউটপুট:

```text
step 1: LOAD  PC=1 ACC=250
step 2: ADD   PC=2 ACC=310
step 3: STORE PC=3 ACC=310
step 4: HALT  PC=4 ACC=310
total at address 7: 310
```

## ধাপে ধাপে বিশ্লেষণ

1. শুরুতে PC হলো 0। মেশিন `("LOAD", 5)` আনে, আর সাথে সাথে PC-কে 1 করে দেয়। তাই প্রথম instruction চলার সময়ই trace-এ দেখায় `PC=1`: PC সবসময়
   **পরেরটির** দিকে তাকিয়ে থাকে।
2. `operation, address = ir` হলো decode। আসল CPU-তে instruction হলো bit-এর একটি বিন্যাস; কিছু bit বলে কোন operation, বাকিগুলো বলে কোন
   register বা address।
3. LOAD address 5-এর মান accumulator-এ কপি করে। এখানে 5 একটি address, যে সংখ্যা আনা হচ্ছে সেটি নয়।
4. ADD কাজ করায় ALU-কে দিয়ে: 250 + 60 = 310। STORE accumulator-এর মান address 7-এ লেখে, আর ACC-তেও মানটি থেকে যায়।
5. HALT লুপ শেষ করে। এটি না থাকলে মেশিন পরের ঘর, address 4, আনত আর **ডেটা**-কে instruction ভেবে চালাতে চাইত। Jump ভুল address-এ গেলে আসল
   প্রোগ্রামও ঠিক এভাবেই ক্র্যাশ করে।
6. পাইথনের একটি লাইন, `total = price + charge`, নিল তিনটি instruction। লক্ষ লক্ষ লাইন হয়ে যায় শত শত কোটি ধাপ, আর এ জন্যই প্রতিটি ধাপের
   গতি এত জরুরি।

## আরেকটি উদাহরণ

কোন CPU দ্রুত, আর বেশি core-এ কতটা লাভ? CPU A-র হিসাব হাতে: 1200 কোটি instruction × 2 cycle = 2400 কোটি cycle। 4 GHz-এ লাগে 24 / 4 = 6
সেকেন্ড। CPU B-র প্রতি instruction-এ লাগে মাত্র 1 cycle, তবে clock 3 GHz: 12 / 3 = 4 সেকেন্ড। জিতল "ধীর"-টিই।

Core-এর হিসাব: ধরুন কাজের 25% একটির পর একটি ধাপেই করতে হয়, আর 75% ভাগ করা যায়। 4 core-এ সময় লাগবে মূল সময়ের 0.25 + 0.75 / 4 = 0.4375
অংশ।

```python
def seconds(instructions, cpi, ghz):
    return instructions * cpi / (ghz * 10**9)

work = 12 * 10**9
print(f"CPU A, 4 GHz, CPI 2: {seconds(work, 2, 4):.1f} s")
print(f"CPU B, 3 GHz, CPI 1: {seconds(work, 1, 3):.1f} s")

def speedup(serial_part, cores):
    return 1 / (serial_part + (1 - serial_part) / cores)

for cores in (1, 2, 4, 16, 1000):
    print(f"{cores:4} cores: {speedup(0.25, cores):.2f} times as fast")

def pipeline_cycles(n, stages, bubbles=0):
    return stages + n - 1 + bubbles

print("1000 instructions, 5 stages:", 1000 * 5, "->", pipeline_cycles(1000, 5), "cycles")
print("with 200 lost cycles:", pipeline_cycles(1000, 5, 200))
```

আউটপুট:

```text
CPU A, 4 GHz, CPI 2: 6.0 s
CPU B, 3 GHz, CPI 1: 4.0 s
   1 cores: 1.00 times as fast
   2 cores: 1.60 times as fast
   4 cores: 2.29 times as fast
  16 cores: 3.37 times as fast
1000 cores: 3.99 times as fast
1000 instructions, 5 stages: 5000 -> 1004 cycles
with 200 lost cycles: 1204
```

এখানে নতুন যা আছে:

* **একটি নয়, তিনটি বিষয়।** বাক্সের গায়ে ছাপা থাকে clock speed, কিন্তু instruction-এর সংখ্যা আর CPI-ও সমান গুরুত্বপূর্ণ।
* **Amdahl-এর সূত্র।** যে অংশ ভাগ করা যায় না, সেটিই সীমা বেঁধে দেয়। এমন কাজ 25% হলে 1000টি core-ও 4 গুণ পর্যন্ত পৌঁছায় না।
* **Bubble।** Pipeline-কে মাঝে মাঝে অপেক্ষা করতে হয়, যেমন একটি instruction-এর যখন ঠিক আগেরটির ফল লাগে, অথবা jump-এর কারণে যখন আগেই আনা
  instruction-গুলো বাতিল হয়ে যায়। এটি এড়াতে আধুনিক CPU আগে থেকেই আন্দাজ করে jump কোন দিকে যাবে (*branch prediction*)।
* এসব সূত্র কেবল মডেল। মেমরির জন্য অপেক্ষা, যা পরের লেসনের বিষয়, অনেক সময় সব হিসাবের চেয়েও বেশি সময় খায়।

## সাধারণ ভুলগুলো

* **Address আর মান গুলিয়ে ফেলা।** `LOAD 5` আনে address 5-এ *যা আছে* তা। খোদ 5 সংখ্যাটি আনার জন্য অনেক instruction set-এ আলাদা রূপ থাকে।
* **"PC এখনকার instruction দেখায়।"** Fetch-এর পরেই এটি পরেরটি দেখায়। হাতে jump trace করার সময় এটি কাজে লাগে।
* **শুধু gigahertz দেখে CPU তুলনা।** একই মডেল পরিবারের ভেতরে এটি চলে, আলাদা নকশার মধ্যে নয়। আপনার প্রোগ্রামের মতো প্রোগ্রাম দিয়ে করা মাপ
  দেখুন।
* **"8 core মানে 8 গুণ দ্রুত।"** কেবল পুরোপুরি ভাগ করা যায় এমন কাজে। নইলে বাকি core-গুলো বসে থাকে।
* **"Pipeline একটি instruction-কে দ্রুত করে।"** না, এটি সেকেন্ডে বেশি instruction শেষ করে। একটির জন্য ধাপ লাগে আগের সমানই।
* **ALU সিদ্ধান্ত নেয় ভাবা।** এটি শুধু হিসাব করে। সিদ্ধান্ত হয় flag দেখে conditional jump দিয়ে।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন। প্রথমটির জন্য PC, IR আর ACC কলামের একটি টেবিল বানান।

1. **Trace।** মেমরি: 0 `LOAD 4`, 1 `ADD 4`, 2 `STORE 5`, 3 `HALT`, 4-এ আছে 21, 5-এ আছে 0। শেষে address 5-এ কী থাকবে, আর HALT আনার পর
   মেশিনে PC কত? *প্রত্যাশিত:* `42` আর `4`।
2. **সময়।** 900 কোটি instruction, CPI 1.2, 3.6 GHz, এক দশমিক ঘরে round করা। *প্রত্যাশিত:* `3.0` সেকেন্ড।
3. **সীমা।** একটি প্রোগ্রামের 10% ভাগ করা যায় না। 8 core-এ এটি কত গুণ দ্রুত, দুই দশমিক ঘর পর্যন্ত? *প্রত্যাশিত:* `4.71`।

প্রথমটি মিলিয়ে নিতে কোড উদাহরণের `memory` লিস্টটি বদলে চালান।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণের মেশিনে `SUB` instruction যোগ করুন, আর যোগ করুন `JNZ address`, যা accumulator 0 না হলে jump করে। এরপর এর জন্য একটি প্রোগ্রাম
লিখুন, যা 5 + 4 + 3 + 2 + 1 যোগ করে। গণনার সংখ্যা, যোগফল আর ধ্রুবক 1-এর জন্য ঘর লাগবে। চালানোর আগে প্রথম রাউন্ডটি কাগজে trace করুন। মেশিনকে
দিয়ে তার ধাপ গোনান, আর পাইথনে সরাসরি করা সমাধানের সাথে মেলান। আপনার লুপের এক রাউন্ডে মেশিনের কয় ধাপ লাগে? শেষে দুটি বাক্যে লিখুন একটি
compiler-কে কী করতে হয়।

## সারসংক্ষেপ

* Control unit পরিচালনা করে, ALU হিসাব করে, register এখনকার মান রাখে, আর bus CPU-কে মেমরির সাথে যুক্ত করে।
* Fetch, decode, execute - আর PC তখনই পরের instruction দেখাচ্ছে। Jump PC বদলে দেয়।
* সময় = instruction × CPI ÷ clock speed। Gigahertz তিনটি বিষয়ের একটি মাত্র।
* Pipeline-এ instruction-গুলো একটির ওপর আরেকটি চলে, আর core-গুলো পাশাপাশি কাজ করে। যে কাজ ভাগ হয় না, তা-ই লাভের সীমা টানে।
* এরপর: CPU এত সময় মেমরির জন্য বসে থাকে কেন, আর cache কীভাবে সাহায্য করে।
