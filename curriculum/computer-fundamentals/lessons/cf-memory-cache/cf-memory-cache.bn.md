---
title: "মেমরি ও Cache"
objectives:
  - RAM আর ROM এবং SRAM আর DRAM-এর পার্থক্য বলা, আর memory address কী তা বোঝানো।
  - memory hierarchy ব্যাখ্যা করা, আর কোনো একটি মেমরি কেন একসঙ্গে দ্রুত, বড় ও সস্তা হয় না তা বলা।
  - একটি address-কে block, line, tag ও offset-এ ভেঙে হাতে হিসাব করে hit না miss তা ঠিক করা।
  - hit rate ও average memory access time বের করা।
  - এমন লুপ লেখা যা cache-এর বিরুদ্ধে না গিয়ে locality-কে কাজে লাগায়।
quiz:
  - question: CPU চেয়েছে মাত্র 4 byte, তবু cache পুরো 64 byte-এর একটি block কপি করে আনে কেন?
    options:
      - "কারণ একটি address শুধু 64 byte-এর একটি দলকেই নির্দেশ করতে পারে"
      - "কারণ একবার পড়ার পর RAM বাকি 60 byte হারিয়ে ফেলে"
      - "কারণ যে byte ব্যবহার হলো, তার পাশেরগুলোও শিগগির লাগার সম্ভাবনা বেশি"
      - "কারণ অপারেটিং সিস্টেম মেমরি পড়ে ফাইল ধরে ধরে"
    explanation: একে বলে spatial locality। প্রতিটি byte-এর নিজস্ব address আছে ঠিকই, কিন্তু প্রোগ্রাম সাধারণত পাশাপাশি থাকা ডেটা ধরে এগোয়। তাই block-টা একবার আনলে পরের access-গুলো hit হয়ে যায়।
  - question: একটি cache-এ 16 byte-এর block আর 4টি line আছে। address 200-এর জন্য এটি কী প্রিন্ট করে?
    explanation: 200 = 12 x 16 + 8, অর্থাৎ block 12, offset 8। block 12 যায় line 12 mod 4 = 0-তে, আর তার tag 12 // 4 = 3।
  - question: cache hit-এ লাগে 2 ns, miss penalty 60 ns, আর 90% access hit হয়। গড় access time কত?
    options: ["8 ns", "6 ns", "31 ns", "56 ns"]
    explanation: "গড় = hit time + miss rate x penalty = 2 + 0.10 x 60 = 8 ns। hit time যোগ করতে ভুললে 6 ns আসে, 2 আর 60-এর সাধারণ গড় নিলে 31 ns, আর miss rate-এর জায়গায় hit rate বসালে 56 ns।"
  - question: বিদ্যুৎ চলে গেল। কোন মেমরিতে তখনও তথ্য থেকে যায়?
    options:
      - "DRAM-এ, কারণ তার capacitor-গুলো charge ধরে রাখে"
      - "firmware রাখা flash chip-এ"
      - "SRAM-এ, কারণ তার refresh লাগে না"
      - "L3 cache-এ, কারণ এটাই সবচেয়ে বড় cache"
    explanation: flash হলো non-volatile। SRAM-এর refresh লাগে না, কিন্তু বিদ্যুৎ লাগে, আর cache-এর সব level-ই SRAM। DRAM-এর charge refresh করতে সারাক্ষণ বিদ্যুৎ চাই।
  - question: এটি কী প্রিন্ট করে?
    explanation: address 0-15 হলো block 0, আর 16-31 হলো block 1। address 0 আর 16 miss, বাকি চারটি hit।
  - question: একটি লুপের পালা করে দুটি block দরকার, কিন্তু direct-mapped cache-এ দুটোই সবসময় একই line-এ পড়ে। cache-এর বাকি অংশ ফাঁকা। এই miss-গুলোকে কী বলে?
    options: ["Compulsory miss", "Capacity miss", "Page fault", "Conflict miss"]
    explanation: জায়গা যথেষ্ট আছে, কিন্তু কোথায় বসবে সেই নিয়মের কারণেই দুটো block এক line-এ গিয়ে পড়ছে। set-associative cache প্রতিটি block-কে কয়েকটি জায়গার সুযোগ দেয়, তাই conflict miss কমে।
  - question: প্রতি byte-এর একটি address ধরলে, 32-bit address দিয়ে একটি processor কত byte পর্যন্ত নাগাল পায়?
    options: ["32 GiB", "4 GiB", "2 GiB", "প্রতি core-এর জন্য 4 GB"]
    explanation: 2-এর ঘাত 32 মানে 4,294,967,296টি address, অর্থাৎ 4 GiB। এ কারণেই পুরোপুরি 32-bit একটি সিস্টেম 16 GB-র মেমরি মডিউল সরাসরি পুরোটা ব্যবহার করতে পারে না।
exercise:
  prompt: >
    একটি মেমরি সিস্টেমের hit time 1 ns, miss penalty 80 ns। 200টি access-এর মধ্যে 190টি hit হয়েছে। প্রোগ্রামটির প্রিন্ট করার
    কথা average memory access time, এক ঘর দশমিকসহ: `5.0`। কিন্তু যেখানে miss rate বসার কথা, সেখানে hit rate বসানো হয়েছে।
    ঠিক করুন।
  hint: penalty দেয় শুধু miss-গুলো। 200টি access-এর মধ্যে miss কয়টি?
---

## কেন এটা গুরুত্বপূর্ণ

দুটি প্রোগ্রাম একই ডেটার ওপর একই সংখ্যক যোগ করে, অথচ একটির সময় লাগে কয়েক গুণ বেশি। CPU এক, algorithm-ও এক। পার্থক্যটা হলো কে
কোন ক্রমে মেমরি ছুঁচ্ছে। আধুনিক CPU এক nanosecond-এরও কম সময়ে একটি instruction শেষ করতে পারে, কিন্তু RAM থেকে একটি মান আনতে
লাগে প্রায় একশ nanosecond। ধীর প্রোগ্রাম বেশির ভাগ সময় হিসাব করে না, **অপেক্ষা করে**। হার্ডওয়্যার এর সমাধান দিয়েছে cache
দিয়ে, তবে সেটা শুধু সেই প্রোগ্রামেরই উপকারে আসে যা নির্দিষ্ট ধরনে চলে। hit rate আর average access time-এর প্রশ্ন টেকনিক্যাল
চাকরির পরীক্ষায়ও নিয়মিত আসে।

## সহজ ব্যাখ্যা

**RAM ও address।** মেমরি হলো নম্বর দেওয়া বাক্সের একটা লম্বা সারি। প্রতিটি বাক্সে থাকে এক byte, আর তার নম্বরটাই **address**।
*n* bit-এর address দিয়ে 2ⁿ টি আলাদা address হয়, তাই 32 bit-এ 4 GiB পর্যন্ত পৌঁছানো যায়। "Random access" মানে যেকোনো
বাক্সে প্রায় একইভাবে পৌঁছানো যায়, আগের বাক্সগুলো পার হয়ে আসতে হয় না।

**মেমরির প্রধান ধরনগুলো:**

| ধরন | bit কীভাবে রাখে | বিদ্যুৎ লাগে? | কোথায় থাকে |
|---|---|---|---|
| **DRAM** | ছোট্ট capacitor-এর charge হিসেবে, সেকেন্ডে বহুবার refresh করতে হয় | হ্যাঁ | main memory, অর্থাৎ RAM মডিউল |
| **SRAM** | transistor-এর ছোট একটি সার্কিটে, refresh লাগে না | হ্যাঁ | CPU-র ভেতরের register ও cache |
| **ROM / flash** | আটকে রাখা charge বা স্থায়ী তারের বিন্যাসে | না | firmware chip, SSD (flash) |

SRAM দ্রুত, কিন্তু প্রতি bit-এ DRAM-এর চেয়ে অনেক বেশি জায়গা নেয়, তাই দামি। খাঁটি ROM কখনো বদলানো যায় না; আজকের motherboard-এ
firmware থাকে flash chip-এ, যা update করা যায়।

**Hierarchy।** একই সঙ্গে দ্রুত, বড় আর সস্তা মেমরি কেউ বানাতে পারে না। তাই কম্পিউটার কয়েক রকম মেমরি স্তরে স্তরে সাজায়: CPU-র
কাছে অল্প একটু দ্রুত মেমরি, দূরে অনেকখানি ধীর মেমরি। নিচের সংখ্যাগুলো মোটামুটি ধারণা দেওয়ার জন্য, কোনো নির্দিষ্ট মেশিনের মাপ নয়:

| স্তর | সাধারণ আকার | সাধারণ সময় | 1 ns-কে 1 সেকেন্ড ধরলে |
|---|---|---|---|
| Register | কয়েকশ byte | 1 ns-এর কম | এক সেকেন্ডেরও কম |
| L1 cache | প্রতি core-এ কয়েক দশ KB | প্রায় 1 ns | 1 সেকেন্ড |
| L2 cache | কয়েকশ KB থেকে কয়েক MB | প্রায় 4 ns | 4 সেকেন্ড |
| L3 cache | কয়েক MB থেকে কয়েক দশ MB | প্রায় 15 ns | 15 সেকেন্ড |
| RAM | 8 থেকে 64 GB | প্রায় 100 ns | 2 মিনিটের কম |
| SSD | 256 GB থেকে 4 TB | প্রায় 100 µs | এক দিনের বেশি |
| Hard disk | 1 থেকে 20 TB | প্রায় 10 ms | প্রায় চার মাস |

**Cache** হলো SRAM, যেখানে RAM-এর সম্প্রতি ব্যবহার করা অংশের কপি থাকে। যা চাই তা সেখানে থাকলে **hit**। না থাকলে **miss**: তখন নিচের
স্তর থেকে পুরো একটি **block** (বেশির ভাগ PC-তে 64 byte) কপি হয়ে না আসা পর্যন্ত CPU অপেক্ষা করে।

**এত ছোট একটা কপিতে কাজ হয় কেন?** কারণ প্রোগ্রামের **locality** থাকে:

* **Temporal locality**: এইমাত্র যা লাগল, শিগগির আবার লাগতে পারে। যেমন লুপের কাউন্টার।
* **Spatial locality**: যা লাগল তার পাশেরটাও শিগগির লাগতে পারে। যেমন অ্যারের পরের উপাদান।

প্রভাবটা মাপা যায় দুটি সূত্রে:

```text
hit rate            = hits / all accesses          miss rate = 1 - hit rate
average access time = hit time + miss rate x miss penalty
```

hit time 1 ns, penalty 80 ns আর 95% hit হলে: 1 + 0.05 × 80 = **5 ns**। 90% hit হলে: 1 + 0.10 × 80 = **9 ns**। hit rate মাত্র
পাঁচ পয়েন্ট বাড়ায় মেমরি প্রায় দ্বিগুণ দ্রুত হয়ে গেল। তাই নজর রাখতে হয় miss rate-এর ওপর।

## বাস্তব জীবনের উপমা

ধরুন আপনি অ্যাসাইনমেন্ট লিখছেন। হাতের নিচের পৃষ্ঠাটা হলো **register**। টেবিলে খোলা তিনটি বই হলো **cache**। ঘরের বইয়ের তাক হলো
**RAM**, আর শহরের ওই মাথার পাবলিক লাইব্রেরি হলো **ডিস্ক**।

তাকের একটি বই থেকে আপনার একটা লাইন দরকার। আপনি কিন্তু লাইনটা টুকে বই আবার তাকে রেখে আসেন না; পুরো বইটাই টেবিলে আনেন, কারণ পরের
লাইনগুলোও হয়তো লাগবে (spatial locality)। বইটা টেবিলেই থাকে, কারণ আবার দেখতে হতে পারে (temporal locality)। টেবিল ভরে গেলে একটা
বই ফেরত যায়। আর যদি নিয়ম থাকে যে দুটো বই টেবিলের ওই একই কোণে ছাড়া রাখা যাবে না, তাহলে টেবিলের বাকিটা ফাঁকা থাকলেও সারা দিন এই দুটোই
অদলবদল করতে হবে। এটাই conflict miss।

## ছবিতে ব্যাখ্যা

আমাদের মডেল cache-টি **direct-mapped**: প্রতিটি block-এর জন্য ঠিক একটি line নির্দিষ্ট। এতে 16 byte-এর 4টি line আছে।

```text
address 68  ->  block  = 68 // 16 = 4        (which 16-byte piece of RAM)
                offset = 68 %  16 = 4        (which byte inside the piece)
                line   =  4 %   4 = 0        (the only place it may sit)
                tag    =  4 //  4 = 1        (the name written on the line)

 line 0  [tag 0 | bytes 0-15 ]   <--- blocks 0, 4, 8, 12 ... compete for this line
 line 1  [tag 0 | bytes 16-31]   <--- blocks 1, 5, 9, 13 ...
 line 2  [ empty             ]   <--- blocks 2, 6, 10, 14 ...
 line 3  [ empty             ]   <--- blocks 3, 7, 11, 15 ...
```

binary-তে দেখলে ভাগ করারও দরকার নেই: 68 হলো `1 00 0100`, অর্থাৎ tag `1`, line `00`, offset `0100`। আকারগুলো 2-এর ঘাত, তাই
হার্ডওয়্যার শুধু address-এর bit-গুলোকে তিন ভাগে কেটে নেয়।

এবার আটটি access হাতে ট্রেস করি:

```text
address  block  line  tag   what is on the line    result
      0      0     0    0   empty                  MISS  (load block 0)
      4      0     0    0   tag 0                  hit
      8      0     0    0   tag 0                  hit
     12      0     0    0   tag 0                  hit
     16      1     1    0   empty                  MISS  (load block 1)
     20      1     1    0   tag 0                  hit
     64      4     0    1   tag 0                  MISS  (block 4 pushes block 0 out)
      0      0     0    0   tag 1                  MISS  (block 0 must come back)

4 hits of 8 = 50%      average = 1 + 0.50 x 80 = 41 ns
```

## কোড উদাহরণ

একই cache, এবার পাইথন মডেল হিসেবে। ফল ওপরের টেবিলের সঙ্গে মিলিয়ে দেখুন।

```python
BLOCK_SIZE = 16
LINES = 4
HIT_TIME = 1       # ns
PENALTY = 80       # ns

def simulate(addresses):
    tags = [None] * LINES            # None means: this line is empty
    hits = 0
    for address in addresses:
        block = address // BLOCK_SIZE
        line = block % LINES
        tag = block // LINES
        if tags[line] == tag:
            hits += 1
            result = "hit"
        else:
            tags[line] = tag         # load the block, throw the old one out
            result = "MISS"
        print(f"{address:4} block {block} line {line} tag {tag} {result}")
    return hits

trace = [0, 4, 8, 12, 16, 20, 64, 0]
hits = simulate(trace)
miss_rate = 1 - hits / len(trace)
average = HIT_TIME + miss_rate * PENALTY
print(f"hits {hits} of {len(trace)}, average {average:.1f} ns")
```

## ধাপে ধাপে বিশ্লেষণ

1. মডেলটির মনে রাখার জন্য শুধু `tags` লাগে। আসল line-এ 16 byte ডেটা আর একটি "valid" bit-ও থাকে; এখানে "এখনো valid নয়" কথাটা
   বোঝায় `None`।
2. `address // BLOCK_SIZE` থেকে block পাওয়া যায়। address 0 থেকে 15 সবই block 0, তাই এরা একই line ভাগ করে নেয়।
3. `block % LINES` থেকে line পাওয়া যায়। block 4-এর ফল 0, block 0-এর মতোই। টক্করটা লাগে এখান থেকেই।
4. `block // LINES` হলো **tag**। শুধু line-এর নম্বর দেখে বোঝা যায় না সেখানে block 0, 4 না 8 বসে আছে; tag দেখে বোঝা যায়।
5. tag মিললে hit। না মিললে নতুন tag পুরোনোটার জায়গা নেয়। line 2 আর 3 তখনও ফাঁকা, তবু অন্য কোনো line-এর কথা ভাবাই হয় না।
6. শেষ লাইন প্রিন্ট করে `hits 4 of 8, average 41.0 ns`, হাতের হিসাবের সঙ্গে হুবহু এক।

আসল cache সাধারণত **set-associative**: একটি block তার set-এর, ধরুন, 8টি জায়গার যেকোনোটিতে বসতে পারে, আর জায়গা না থাকলে cache
পুরোনো একটিকে সরায়, প্রায়ই মোটামুটি **least recently used**-টিকে, অর্থাৎ যেটি সবচেয়ে বেশি সময় ধরে ব্যবহার হয়নি। সামান্য বাড়তি
হার্ডওয়্যারেই এতে বেশির ভাগ conflict এড়ানো যায়।

miss তিন রকমের। **Compulsory** miss হয় কোনো block জীবনে প্রথমবার লাগলে। **Capacity** miss হয় যখন প্রোগ্রামের ডেটা cache-এর ধারণক্ষমতার
চেয়ে বেশি। **Conflict** miss হয় যখন অনেকগুলো block একই জায়গা নিয়ে টানাটানি করে।

## আরেকটি উদাহরণ

8 × 8 সংখ্যার একটি টেবিল, প্রতিটি সংখ্যা 8 byte, মেমরিতে সারির পর সারি রাখা। cache-এ 64 byte-এর 4টি line, তাই এক line-এ ঠিক এক সারি
ধরে। আমরা 64টি সংখ্যার সবগুলো দুবার ঘুরে দেখব: একবার সারি ধরে, একবার কলাম ধরে।

```python
BLOCK_SIZE = 64
LINES = 4
SIZE = 8           # an 8 x 8 table
ITEM = 8           # bytes per number

def count_misses(addresses):
    tags = [None] * LINES
    misses = 0
    for address in addresses:
        block = address // BLOCK_SIZE
        line, tag = block % LINES, block // LINES
        if tags[line] != tag:
            tags[line] = tag
            misses += 1
    return misses

def address_of(row, col):
    return (row * SIZE + col) * ITEM

by_row = [address_of(r, c) for r in range(SIZE) for c in range(SIZE)]
by_col = [address_of(r, c) for c in range(SIZE) for r in range(SIZE)]

for name, trace in (("row by row", by_row), ("column by column", by_col)):
    misses = count_misses(trace)
    rate = 100 * (len(trace) - misses) / len(trace)
    print(f"{name}: {misses} misses, hit rate {rate:.1f}%")
```

এখানে নতুন যা আছে:

* দুই মাত্রার টেবিল কীভাবে এক মাত্রার মেমরিতে থাকে, `address_of` তা দেখায়: `row` টি পুরো সারি বাদ দিন, তারপর `col` টি আইটেম।
* সারি ধরে গেলে প্রতি সারিতে একটি miss, তারপর সাতটি hit: `row by row: 8 misses, hit rate 87.5%`।
* কলাম ধরে গেলে প্রতি ধাপে 64 byte লাফ, তাই প্রতিবারই নতুন block। লুপ যতক্ষণে row 0-তে ফেরে, ততক্ষণে row 4 তার line দখল করে নিয়েছে:
  `column by column: 64 misses, hit rate 0.0%`।
* দুটি লুপই সমান কাজ করে, যোগফলও একই দেয়। শুধু ক্রম আলাদা। C, Java বা NumPy-তে বড় টেবিলে পার্থক্যটা সহজেই মাপা যায়। সাধারণ
  পাইথন লিস্টে প্রভাব কম, কারণ লিস্টে থাকে অন্য কোথাও রাখা অবজেক্টের reference।

## সাধারণ ভুলগুলো

* **দুটি সময়ের সাধারণ গড় নেওয়া।** (1 + 80) / 2 তখনই ঠিক, যখন ঠিক অর্ধেক access miss হয়। miss rate দিয়ে ওজন দিতে হবে।
* **Hit rate আর miss rate গুলিয়ে ফেলা।** penalty দেয় শুধু miss। hit rate বেশি অথচ ফল penalty-র কাছাকাছি এলে বুঝবেন দুটো উল্টে
  গেছে।
* **Hit time ভুলভাবে ধরা।** ওপরের সূত্রে penalty হলো *বাড়তি* সময়। প্রশ্নে যদি miss-এর মোট সময় দেওয়া থাকে, তাহলে লিখুন hit rate × hit
  time + miss rate × miss-এর মোট সময়। আগে প্রশ্নটা ভালো করে পড়ুন।
* **Cache-কে "বাড়তি RAM" ভাবা।** cache-এ থাকে *কপি*। 16 MB cache আপনার মেমরিতে 16 MB যোগ করে না।
* **বেশি RAM মানেই বেশি গতি, এমন ভাবা।** প্রোগ্রামগুলো RAM-এ না আঁটলে RAM বাড়িয়ে লাভ হয়। অর্ধেক RAM ফাঁকা থাকলে আরও RAM লাগিয়ে তেমন
  কিছু বদলায় না।
* **50টি আইটেমের লুপের ক্রম নিয়ে মাথা ঘামানো।** এমনিতেই সব cache-এ ধরে যায়। আগে মাপুন, আর নজর দিন বড় ডেটায়।

## নিজে চেষ্টা করুন

প্রথম দুটি কাগজে করুন, তারপর মডেল দিয়ে মিলিয়ে নিন।

1. **গড় সময়।** hit time 2 ns, penalty 100 ns, আর 97% access hit।
   *প্রত্যাশিত:* `5.0 ns` (2 + 0.03 × 100)।
2. **Address কাটুন।** প্রথম মডেলে (16 byte-এর block, 4 line) address 100 নিন। block, line, tag ও offset বের করুন।
   *প্রত্যাশিত:* block 6, line 2, tag 1, offset 4।
3. **বড় cache।** দ্বিতীয় প্রোগ্রামে `LINES = 8` দিন। আগে অনুমান করুন দুই ক্রমে কয়টি করে miss হবে।
   *প্রত্যাশিত:* দুই ক্ষেত্রেই 8টি miss আর 87.5% hit rate, কারণ পুরো টেবিলটাই (512 byte) এখন cache-এ ধরে যায়।

কোনো সংখ্যা দেখে অবাক হলে প্রতিটি access-এর block, line ও tag প্রিন্ট করুন। টেবিলটা দেখলেই কারণ ধরা পড়বে।

## ছোট অ্যাসাইনমেন্ট

প্রথম প্রোগ্রামটিকে একই আকারের একটি **two-way set-associative** cache-এ রূপ দিন: 2টি set, প্রতিটিতে 2টি জায়গা। set হলো
`block % 2`, আর tag হলো `block // 2`। প্রতি set-এর জন্য tag-এর একটি ছোট লিস্ট রাখুন, সবশেষে ব্যবহার করাটা থাকবে শেষে। hit হলে
tag-টি শেষে সরান। miss হলে আর set ভরা থাকলে প্রথমটি বাদ দিন। একই আটটি address চালান। এবার কয়টি hit পেলেন, আর কোন access-টি miss
থেকে hit হয়ে গেল? কেন হলো, দুই বাক্যে লিখুন। (মিলিয়ে নিন: address 0-র শেষ access-টি hit হয়ে যায়, তাই মোট 5টি hit।)

## সারসংক্ষেপ

* মেমরির প্রতিটি byte-এর একটি address আছে; *n* bit-এর address দিয়ে 2ⁿ byte পর্যন্ত পৌঁছানো যায়।
* DRAM হলো বড় main memory, SRAM হলো ছোট দ্রুত cache, আর flash বিদ্যুৎ ছাড়াই firmware ধরে রাখে।
* দ্রুত, বড় আর সস্তা একসঙ্গে মেলে না বলে মেমরি স্তরে স্তরে সাজানো। locality আছে বলেই এই স্তরগুলো কাজে লাগে।
* একটি address ভাগ হয় tag, line ও offset-এ। সেখানে আসলে কোন block আছে, তা বলে tag।
* Average access time = hit time + miss rate × miss penalty, তাই hit rate-এর কয়েক পয়েন্টও অনেক বড় ব্যাপার।
* ডেটা যে ক্রমে রাখা, সেই ক্রমেই এগোন। এরপর আসছে hierarchy-র ধীর কিন্তু স্থায়ী প্রান্ত: **storage**।
