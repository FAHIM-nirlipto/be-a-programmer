---
title: "Process, Scheduling ও Virtual Memory"
objectives:
  - একটি process-এর অবস্থাগুলো বর্ণনা করা, আর context switch-এ কী কী তুলে রাখা হয় তা বলা।
  - FCFS, SJF ও round robin-এর Gantt chart আঁকা, আর waiting ও turnaround time বের করা।
  - page table দিয়ে একটি virtual address অনুবাদ করা, আর page fault ও thrashing বোঝানো।
  - FIFO ও LRU page replacement হাতে করে তুলনা করা।
  - deadlock-এর চারটি শর্ত বলা, আর তার একটি ভাঙা।
quiz:
  - question: একটি process ডিস্ক থেকে ডেটা চেয়েছে। ডেটা না আসা পর্যন্ত সে কোন অবস্থায় থাকে?
    options:
      - "Running, কারণ সে এখনো শেষ হয়নি"
      - "Ready, কারণ সে এগোতে চায়"
      - "Terminated, kernel পরে তাকে আবার চালু করে"
      - "Waiting (blocked), আর CPU পায় অন্য একটি process"
    explanation: Ready মানে "CPU ফাঁকা থাকলে এখনই চলতে পারত"। এই process পারত না, কারণ তার ডেটাই নেই। ডিস্কের interrupt-এর পর সে ready হয়, সঙ্গে সঙ্গে running নয়।
  - question: তিনটি job সময় 0-তে আসে, কাজ 24, 3 আর 3 ms, আর এই ক্রমেই চলে (FCFS)। গড় waiting time কত?
    options: ["17 ms", "27 ms", "10 ms", "3 ms"]
    explanation: "তারা অপেক্ষা করে 0, 24 আর 27 ms, তাই (0 + 24 + 27) / 3 = 17 ms। 27 ms হলো গড় turnaround time (24, 27, 30)। ছোট job দুটি আগে চললে গড় waiting time হতো মাত্র 3 ms।"
  - question: একটি page-এ 4096 byte। virtual address 5000-এর জন্য এটি কী প্রিন্ট করে?
    explanation: 5000 = 1 x 4096 + 904। page 1 আছে frame 2-তে, আর offset একই থাকে, তাই 2 x 4096 + 904 = 9096।
  - question: round robin-এ quantum এমন বড় করা হলো যে তা প্রতিটি job-এর চেয়ে লম্বা। তখন scheduler কেমন আচরণ করে?
    options: ["Shortest job first-এর মতো", "First come, first served-এর মতো", "কখনো বদলায় না, তাই প্রথম job চিরকাল চলে", "Priority scheduling-এর মতো"]
    explanation: প্রতিটি job তার প্রথম পালাতেই শেষ হয়, তাই চলে queue-র ক্রমে। উল্টো দিকের চরম অবস্থা হলো খুব ছোট quantum; তখন সময় যায় শুধু বদলাবদলিতে।
  - question: 3টি frame নিয়ে FIFO page replacement। এটি কয়টি page fault গোনে?
    explanation: 1, 2 আর 3 আনা হয়, তারপর 1 hit। page 4 এসে সবচেয়ে পুরোনো page 1-কে বের করে দেয়, যদিও সেটি এইমাত্র ব্যবহার হয়েছে। তাই 1-এ আবার fault।
  - question: সাধারণ একটি page fault-এ, যেখানে page-টি process-এরই কিন্তু আছে ডিস্কে, অপারেটিং সিস্টেম কী করে?
    options:
      - "segmentation fault দিয়ে process শেষ করে দেয়"
      - "process-টি গোড়া থেকে আবার চালু করে"
      - "page-টি ফাঁকা একটি frame-এ আনে, page table ঠিক করে, আর instruction-টি আবার চালায়"
      - "process-কে একটি ফাঁকা page দেয়, পুরোনো তথ্য হারিয়ে যায়"
    explanation: process শুধু টের পায় access-টায় একটু বেশি সময় লাগল। segmentation fault হয় এমন address-এ, যা process-এর নয়।
  - question: নিয়ম হলো, সব প্রোগ্রামকে lock নিতে হবে একই নির্দিষ্ট ক্রমে। এতে deadlock-এর কোন শর্তটি ভাঙে?
    options: ["Circular wait", "Mutual exclusion", "Hold and wait", "No preemption"]
    explanation: সবাই যদি lock 2-এর আগে lock 1 নেয়, তাহলে 2 হাতে রেখে কেউ 1-এর জন্য অপেক্ষা করতে পারে না, চক্রও তৈরি হয় না। lock তখনও একবারে একজনের, আর একটি হাতে রেখে পরেরটির অপেক্ষাও করা যায়।
exercise:
  prompt: >
    তিনটি job সময় 0-তে আসে আর দেওয়া ক্রমেই চলে (FCFS)। প্রোগ্রামটির গড় **waiting** time এক ঘর দশমিকসহ প্রিন্ট করার কথা, `17.0`।
    কিন্তু waiting time টোকার আগেই সে job-এর নিজের কাজ যোগ করে ফেলে, তাই প্রিন্ট হয় turnaround time। ঠিক করুন।
  hint: একটি job শুরু হওয়া পর্যন্ত অপেক্ষা করে। সেই মুহূর্তে ঘড়িতে কত?
---

## কেন এটা গুরুত্বপূর্ণ

আপনার ল্যাপটপে হয়তো আটটি core, অথচ process কয়েকশ; তবু প্রোগ্রাম compile হওয়ার সময়ও গান বাজে। কে কতক্ষণ হিসাব করবে, কেউ একজন তা
ঠিক করছে: **scheduler**। আবার প্রতিটি প্রোগ্রামকে কেউ এই অনুভূতিও দিচ্ছে যে পুরো মেমরিটা তার একার: **virtual memory**। দুটো বুঝলে বলতে
পারবেন, RAM কম থাকলে মেশিন একটু ধীর না হয়ে হঠাৎ প্রায় থেমে যায় কেন, আর দুটি সঠিক প্রোগ্রাম কীভাবে একে অন্যকে চিরকাল আটকে রাখতে
পারে। scheduling-এর টেবিল আর page fault সেমিস্টার ফাইনাল ও চাকরির পরীক্ষারও চেনা প্রশ্ন।

## সহজ ব্যাখ্যা

**Process** হলো চলমান একটি প্রোগ্রাম, যার নিজের মেমরি, খোলা ফাইল আর কোডের কোথায় আছে সেই অবস্থান থাকে। kernel এই সব লিখে রাখে একটি
রেকর্ডে, যার নাম **process control block**। একটি process সবসময় এই অবস্থাগুলোর একটিতে থাকে:

* **new**: তৈরি হচ্ছে
* **ready**: চলতে প্রস্তুত, CPU-র অপেক্ষায়
* **running**: এখন CPU তার কাছে
* **waiting** (blocked): অন্য কিছুর অপেক্ষায়, যেমন ডিস্ক, network বা একটি key
* **terminated**: শেষ

**Context switch** এক process-এর register-গুলো তুলে রেখে আরেকটির register বসায়। এই সময়টায় কারও কাজই এগোয় না, আর এরপর cache-ও ভরা
থাকে ভুল ডেটায়।

**Scheduling algorithm:**

| নাম | নিয়ম | সুবিধা | দুর্বলতা |
|---|---|---|---|
| **FCFS** | যে আগে আসে সে আগে | সরল, আসার ক্রম মানে | একটি লম্বা job সব ছোট job-কে আটকে রাখে |
| **SJF** | সবচেয়ে ছোট job আগে | গড় waiting time সবচেয়ে কম | দৈর্ঘ্য আন্দাজ করতে হয়; লম্বা job-এর পালা না-ও আসতে পারে |
| **Round robin** | সবাই এক টুকরো সময় (**quantum**) পায়, তারপর পরেরজন | দ্রুত সাড়া দেয় | context switch বেশি |
| **Priority** | সবচেয়ে জরুরিটা আগে | জরুরি কাজ আগে হয় | কম জরুরি job **starve** করতে পারে, অর্থাৎ পালাই না আসতে পারে |

starvation-এর ওষুধ হলো **ageing**: একটি job যত বেশি অপেক্ষা করে, তার priority তত বাড়ে। আসল সিস্টেমগুলো এসব ধারণা মিলিয়ে চলে।

তিনটি সময় সবসময় জানতে চাওয়া হয়:

```text
turnaround time = completion - arrival        (the whole stay)
waiting time    = turnaround - burst          (burst = the job's own CPU time)
response time   = first start - arrival       (how long until something happens)
```

**Virtual memory।** প্রোগ্রাম ব্যবহার করে **virtual** address। virtual memory কাটা থাকে **page**-এ, সাধারণত 4 KB, আর RAM কাটা থাকে
সমান আকারের **frame**-এ। কোন page কোন frame-এ আছে, তা বলে process-এর **page table**। প্রতিটি access অনুবাদ করে হার্ডওয়্যার (MMU), আর
সাম্প্রতিক অনুবাদগুলো রাখে ছোট একটি cache-এ, যার নাম **TLB**। লাভ দুটি: এক process আরেকটির মেমরি দেখতে পায় না, আর সব page একসঙ্গে
RAM-এ থাকতে হয় না।

কোনো page না থাকলে **page fault** হয়: kernel সেটি ডিস্ক থেকে আনে আর instruction-টি আবার চালায়। RAM ভরা থাকলে অন্য একটি page-কে যেতে
হয়। **FIFO** সরায় যেটি সবার আগে আনা হয়েছিল, **LRU** সরায় যেটি সবচেয়ে বেশি সময় ধরে ব্যবহার হয়নি। RAM খুব বেশি কম হলে সব process-এর
page একে অন্যকে ঠেলে বের করতে থাকে, মেশিন তখন শুধু page টানাটানি করে: এর নাম **thrashing**।

**Deadlock।** কয়েকটি process গোল হয়ে একে অন্যের অপেক্ষায় থাকে, কেউই এগোতে পারে না। চারটি শর্তই একসঙ্গে থাকতে হয়:
**mutual exclusion** (একবারে শুধু একজন ব্যবহার করতে পারে), **hold and wait** (একটি হাতে রেখে আরেকটি চাওয়া), **no preemption** (কেউ
কেড়ে নিতে পারে না) আর **circular wait** (অপেক্ষার চক্র)। একটি ভাঙলেই যথেষ্ট।

## বাস্তব জীবনের উপমা

একজন নাপিত, একটাই চেয়ার, আর অপেক্ষায় থাকা খদ্দেরের সারি। চেয়ারের লোকটি **running**, বেঞ্চে বসা লোকেরা **ready**। একজন গেছেন কোন কাট
দেবেন তার ছবি আনতে: তিনি **waiting**, তাঁর জন্য চেয়ার ফাঁকা রাখার মানে হয় না।

যে আগে আসে সে আগে - এই নিয়মে বিরক্ত হয় সেই ছেলেটা, যার লাগবে দুই মিনিট অথচ সামনে পুরো একটা বরযাত্রীর দল। ছোট কাজ আগে করলে ছেলেটা খুশি,
কিন্তু ভিড়ের দিনে বরের পালা আর আসেই না। round robin হতো এমন নাপিত, যিনি পালা করে প্রতি মাথায় পাঁচ মিনিট করে কাটেন: সবাই কাজ এগোতে
দেখে, কিন্তু প্রতিবার চেয়ার ঝাড়তেই অনেক সময় যায়।

আর **deadlock**: দুই নাপিতের একটাই কাঁচি, একটাই চিরুনি। একজন কাঁচি ধরে চিরুনির অপেক্ষায়, অন্যজন চিরুনি ধরে কাঁচির অপেক্ষায়। দুজনেই
ভদ্রলোক, তাই দোকান বন্ধ হওয়া পর্যন্ত দুজনেই দাঁড়িয়ে।

## ছবিতে ব্যাখ্যা

```text
            admitted              gets the CPU                 exit
   [new] ------------> [ready] ------------------> [running] --------> [terminated]
                        ^   ^                        |    |
                        |   +--- time slice over ----+    | asks for disk, network, key
                        |                                 v
                        +------- data has arrived ---- [waiting]
```

তিনটি job: P1 (আসে 0-তে, লাগে 6), P2 (আসে 1-এ, লাগে 3), P3 (আসে 2-এ, লাগে 1)। সব সময় ms-এ।

```text
time      0  1  2  3  4  5  6  7  8  9  10

FCFS      |P1               |P2      |P3|      waiting: P1 0, P2 5, P3 7    average 4.00
SJF       |P1               |P3|P2      |      waiting: P1 0, P2 6, P3 4    average 3.33
RR q=2    |P1   |P2   |P3|P1   |P2|P1   |      waiting: P1 4, P2 4, P3 2    average 3.33

P2 with FCFS: completion 9, turnaround 9 - 1 = 8, waiting 8 - 3 = 5
```

round robin-এর queue ধাপে ধাপে: P1 চলে 0 থেকে 2। এর মধ্যে P2 আর P3 এসে গেছে, তাই queue হলো P2, P3, P1। P2 চলে 2 থেকে 4, তার আরও 1
লাগবে। P3 চলে 4 থেকে 5, সে শেষ। P1 চলে 5 থেকে 7, P2 শেষ হয় 8-এ, P1 10-এ। একটি slice শেষ হওয়ার ঠিক মুহূর্তেই নতুন job এলে আমরা নতুনটিকে
আগে queue-তে দিই; পরীক্ষায় এই নিয়মটা লিখে দেবেন।

এখানে SJF আর round robin-এর গড় সমান, কিন্তু response time দেখুন: P3 শুরু হয় round robin-এ 2 ms পর, SJF-এ 4 ms পর, FCFS-এ 7 ms পর।

## কোড উদাহরণ

দুটি algorithm-এর জন্য একটি simulator-ই যথেষ্ট: quantum সব job-এর চেয়ে লম্বা হলে round robin-ই FCFS।

```python
from collections import deque

def round_robin(jobs, quantum):
    """jobs: list of (name, arrival, burst), sorted by arrival"""
    left = {name: burst for name, _, burst in jobs}
    coming = deque(jobs)
    queue = deque()
    clock, chart, done = 0, [], {}

    def admit():                                  # move arrived jobs into the queue
        while coming and coming[0][1] <= clock:
            queue.append(coming.popleft()[0])

    admit()
    while queue or coming:
        if not queue:                             # nothing to do: jump to the next arrival
            clock = coming[0][1]
            admit()
        name = queue.popleft()
        slice_ = min(quantum, left[name])
        chart.append(f"{name}:{clock}-{clock + slice_}")
        clock += slice_
        left[name] -= slice_
        admit()                                   # new jobs queue before the old one
        if left[name] > 0:
            queue.append(name)
        else:
            done[name] = clock
    return chart, done

jobs = [("P1", 0, 6), ("P2", 1, 3), ("P3", 2, 1)]
for label, quantum in (("FCFS", 100), ("RR 2", 2)):
    chart, done = round_robin(jobs, quantum)
    waits = {n: done[n] - arrival - burst for n, arrival, burst in jobs}
    print(label, " ".join(chart))
    print("  waiting", waits, f"average {sum(waits.values()) / len(waits):.2f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. কোন job-এর কত কাজ বাকি, মনে রাখে `left`। `queue` হলো **ready** অবস্থা, আর যে job-গুলো এখনো আসেনি সেগুলো থাকে `coming`-এ।
2. যেসব job-এর আসার সময় হয়ে গেছে, `admit` তাদের queue-তে তোলে।
3. queue ফাঁকা কিন্তু আরও job আসার বাকি থাকলে CPU **idle**, ঘড়ি তখন লাফিয়ে পরের আসার সময়ে যায়। এমন simulator-এ সবচেয়ে বেশি যে বাগ
   হয়, তা হলো এই অবস্থাটা ভুলে যাওয়া।
4. `min(quantum, left[name])` থাকায় কাজ শেষ হলে job আগেই থামতে পারে। P3-এর লাগে 2 ms-এর মধ্যে মাত্র 1।
5. slice-এর পর আগে queue-তে ঢোকে নতুন আসা job, তারপর থামানো job-টি। ওপরের নিয়মটাই এটা।
6. Waiting time = completion − arrival − burst। আউটপুটে FCFS-এর জন্য `average 4.00` আর round robin-এর জন্য `average 3.33`, হাতের
   হিসাবের মতোই।

এই মডেলে context switch-এ কোনো খরচ নেই। বাস্তবে quantum 4 ms আর switch 1 ms হলে প্রতি 5 ms-এ 1 ms নষ্ট হতো। তাই quantum হতে হবে
switch-এর তুলনায় লম্বা, আবার এত ছোট যেন মানুষ অপেক্ষাটা টের না পায়।

## আরেকটি উদাহরণ

এবার মেমরি। প্রোগ্রামটি page table দিয়ে virtual address অনুবাদ করে। `None` মানে page-টি process-এরই, কিন্তু আছে ডিস্কে।

```python
PAGE = 4096
page_table = {0: 5, 1: 2, 2: None}      # page -> frame
free_frames = [7]

def translate(address):
    page, offset = divmod(address, PAGE)
    if page not in page_table:
        return f"{address}: page {page} is not ours -> segmentation fault"
    note = ""
    if page_table[page] is None:
        page_table[page] = free_frames.pop()
        note = " (page fault, loaded from disk)"
    frame = page_table[page]
    return f"{address}: page {page} offset {offset} -> {frame * PAGE + offset}{note}"

for address in (100, 5000, 8200, 8204, 20000):
    print(translate(address))
```

এখানে নতুন যা আছে:

* 5000-এর হাতে হিসাব: 5000 / 4096 = 1, ভাগশেষ 904। page 1 আছে frame 2-তে, তাই 2 × 4096 + 904 = **9096**। offset কখনো বদলায় না।
* 8200 পড়ে page 2-তে, যা ডিস্কে। kernel সেটি frame 7-এ আনে: 7 × 4096 + 8 = 28680। একই page-এর পরের access, 8204, সেটাকে RAM-এই
  পায়। আবার সেই locality।
* 20000 পড়ে page 4-এ, যা process-টির নয়। এটা প্রোগ্রামের বাগ, মেমরির ঘাটতি নয়।
* প্রোগ্রাম দেখে পরপর address, অথচ page 0, 1 আর 2 আছে frame 5, 2 আর 7-এ।

আর কোনো frame ফাঁকা না থাকলে? 3টি frame আর page-এর ক্রম 1 2 3 1 4 1 ধরলে:

```text
page      1    2    3    1    4                 1
FIFO      F    F    F    hit  F (1 goes out)    F (2 goes out)     5 faults
LRU       F    F    F    hit  F (2 goes out)    hit                4 faults
```

page 1 সবার আগে আনা হয়েছিল বলে FIFO সেটাই সরায়, যদিও এইমাত্র ব্যবহার হয়েছে। LRU ব্যবহারটা খেয়াল করে, তাই রেখে দেয়।

## সাধারণ ভুলগুলো

* **Waiting আর turnaround time গুলিয়ে ফেলা।** turnaround-এ job-এর নিজের কাজও থাকে, waiting-এ থাকে না।
* **Arrival time ভুলে যাওয়া।** যে job 2-এ এসে 9-এ শুরু হয়, সে অপেক্ষা করেছে 7 ms, 9 নয়।
* **SJF-কে ভবিষ্যৎ দেখতে দেওয়া।** সময় 0-তে এসেছে শুধু P1, তাই P1-ই শুরু হয়, পরে আরও ছোট job এলেও। preemptive সংস্করণ হলে তখন বদলাত।
* **Ready আর waiting গুলিয়ে ফেলা।** ready-র অভাব শুধু CPU-র। waiting-এর অভাব অন্য কিছুর।
* **Page fault মানেই ভুল ভাবা।** প্রোগ্রাম load-ই হয় page fault-এর মাধ্যমে। সমস্যা হয় শুধু খুব বেশি হলে।
* **মেশিন ধীর হলেই আন্দাজে কোনো process বন্ধ করা।** আগে দেখুন কীসের ঘাটতি: CPU, মেমরি না ডিস্ক।
* **ভিন্ন ভিন্ন ক্রমে lock নেওয়া।** প্রোগ্রাম আর ডেটাবেসে deadlock-এর নিত্যদিনের কারণ এটিই।

## নিজে চেষ্টা করুন

1. **লম্বা job-এর পেছনে সারি।** 10, 1 আর 1 ms-এর তিনটি job একসঙ্গে সময় 0-তে আসে। 10, 1, 1 ক্রমে আর 1, 1, 10 ক্রমে গড় waiting time
   বের করুন। *প্রত্যাশিত:* 7.00 ms আর 1.00 ms।
2. **অন্য quantum।** প্রথম প্রোগ্রামটি quantum 1 দিয়ে চালান। আগে chart-টা এঁকে নিন।
   *প্রত্যাশিত:* `P1:0-1 P2:1-2 P1:2-3 P3:3-4 P2:4-5 P1:5-6 P2:6-7 P1:7-8 P1:8-9 P1:9-10`, গড় 2.67।
3. **Frame খুঁজুন।** page table হলো `{0: 3, 1: 8}`, এক page-এ 4096 byte। virtual address 4100 কোথায়?
   *প্রত্যাশিত:* page 1, offset 4, physical address 32772।

আপনার chart আর প্রোগ্রামের ফল না মিললে প্রতিটি slice-এর পর queue মিলিয়ে দেখুন। প্রথম যেখানে অমিল, নিয়মটা ভেঙেছে সেখানেই।

## ছোট অ্যাসাইনমেন্ট

simulator-এ **shortest job first** যোগ করুন: CPU ফাঁকা হলেই, যে job-গুলো ততক্ষণে এসে গেছে তাদের মধ্যে সবচেয়ে ছোটটি বেছে নিন আর শেষ
পর্যন্ত চালান। লেসনের তিনটি job দিয়ে মিলিয়ে নিন (গড় 3.33)। তারপর P4 যোগ করুন, আসে 3-এ, লাগে 2 ms, আর তিনটি algorithm একটি টেবিলে
তুলনা করুন: গড় waiting time, সবচেয়ে বেশি waiting time, context switch-এর সংখ্যা। তিনটি বাক্য লিখুন: প্রিন্টের সারির জন্য কোনটি নেবেন,
ডেস্কটপের জন্য কোনটি, আর কেন?

## সারসংক্ষেপ

* একটি process হয় new, ready, running, waiting নয়তো terminated। context switch register বদলায়, আর তাতে সময় যায়।
* FCFS সরল, SJF-এর গড় waiting time সবচেয়ে কম, round robin দ্রুত সাড়া দেয়, আর priority-তে ageing লাগে।
* Waiting time = completion − arrival − burst।
* Page table বলে কোন page কোন frame-এ। offset একই থাকে। page না থাকলে page fault, খুব বেশি হলে thrashing।
* সম্প্রতি যা ব্যবহার হয়েছে LRU তা রেখে দেয়; FIFO ব্যবহারের দিকে তাকায় না।
* Deadlock-এর জন্য চারটি শর্ত লাগে। lock নেওয়ার ক্রম নির্দিষ্ট করে দিলে চক্র ভাঙে। এরপর: এই process হয়ে যে **software** চলে।
