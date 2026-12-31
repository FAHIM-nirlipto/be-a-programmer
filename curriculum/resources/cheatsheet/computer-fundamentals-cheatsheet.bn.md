---
title: "Computer Fundamentals চিট শিট"
summary: "সংখ্যা পদ্ধতি, ডেটার format, bit mask, CPU, cache, storage, boot, scheduling, spreadsheet আর সমস্যা খোঁজা - পুরো ট্র্যাকের টেবিল ও সূত্র এক জায়গায়।"
---

# Computer Fundamentals চিট শিট

সবকিছু সংক্ষেপে, ট্র্যাকের ক্রম মেনে। গতি আর আকারের সংখ্যাগুলো সাধারণ ধারণা দেওয়ার জন্য, নির্দিষ্ট কোনো মেশিনের মাপ নয়।

## 1. কম্পিউটার ও তার অংশ

| প্রজন্ম | প্রযুক্তি | আকার অনুযায়ী ধরন | সাধারণ কাজ |
|---|---|---|---|
| প্রথম | vacuum tube | Microcontroller | একটা ডিভাইস নিয়ন্ত্রণ করে |
| দ্বিতীয় | transistor | Personal computer | একজন ব্যবহারকারী, অনেক কাজ |
| তৃতীয় | integrated circuit | Server | অন্য অনেক কম্পিউটারকে সেবা দেয় |
| চতুর্থ | microprocessor | Mainframe | খুব বেশি সংখ্যক ছোট লেনদেন |
| পঞ্চম | লক্ষ্য দিয়ে সংজ্ঞায়িত: parallel কাজ, AI | Supercomputer | বিশাল একটাই হিসাব |

টেবিলের বাঁ আর ডান অর্ধেক দুটি আলাদা তালিকা। Supercomputer মানেই "পঞ্চম প্রজন্মের কম্পিউটার" নয়।

| অংশ | কেনার আগে দেখে নিন |
|---|---|
| CPU | হুবহু মডেল, socket, watt, motherboard মডেলটা চেনে কি না |
| RAM | DDR4 না DDR5, module-এর আকার (DIMM না SO-DIMM), খালি slot আছে নাকি ঝালাই করা |
| Storage | NVMe না SATA, খালি M.2 slot, ধারণক্ষমতা |
| Power supply | বাড়তি কিছু হাতে রেখে watt, connector, মান |
| Port | USB-C শুধু একটা আকৃতি; গতি কত আর charge হয় কি না, পড়ে নিন |

## 2. সংখ্যা পদ্ধতি

| Decimal | Binary | Octal | Hex | | Decimal | Binary | Octal | Hex |
|---|---|---|---|---|---|---|---|---|
| 0 | 0000 | 0 | 0 | | 8 | 1000 | 10 | 8 |
| 1 | 0001 | 1 | 1 | | 9 | 1001 | 11 | 9 |
| 2 | 0010 | 2 | 2 | | 10 | 1010 | 12 | A |
| 3 | 0011 | 3 | 3 | | 11 | 1011 | 13 | B |
| 4 | 0100 | 4 | 4 | | 12 | 1100 | 14 | C |
| 5 | 0101 | 5 | 5 | | 13 | 1101 | 15 | D |
| 6 | 0110 | 6 | 6 | | 14 | 1110 | 16 | E |
| 7 | 0111 | 7 | 7 | | 15 | 1111 | 17 | F |

* **যেকোনো base থেকে decimal:** অঙ্ক x স্থানীয় মান, তারপর যোগ। hex-এর `2F` = 2 x 16 + 15 = 47।
* **Decimal থেকে যেকোনো base:** বারবার ভাগ করুন, ভাগশেষগুলো পড়ুন শেষ থেকে শুরুর দিকে।
* **ভগ্নাংশ থেকে binary:** বারবার 2 দিয়ে গুণ করুন, পূর্ণ অংশগুলো পড়ুন শুরু থেকে শেষের দিকে। 0.625 = 0.101।
* **Binary থেকে hex:** ডান দিক থেকে 4 bit-এর দল। **Binary থেকে octal:** ডান দিক থেকে 3 bit-এর দল।
* পাইথনে: `0b101`, `0o17`, `0x2F`; `bin(n)`, `oct(n)`, `hex(n)`; `int("2F", 16)`।

| 2-এর ঘাত | মান | মনে রাখুন এভাবে |
|---|---|---|
| 2^8 | 256 | এক byte-এ যতগুলো pattern |
| 2^10 | 1,024 | KiB |
| 2^16 | 65,536 | port-এর সংখ্যা |
| 2^20 | 1,048,576 | MiB |
| 2^30 | 1,073,741,824 | GiB |
| 2^32 | 4,294,967,296 | 32 bit দিয়ে যত address, 4 GiB |

## 3. ডেটার format

| Bit | Unsigned | Signed (two's complement) |
|---|---|---|
| 8 | 0 থেকে 255 | -128 থেকে 127 |
| 16 | 0 থেকে 65,535 | -32,768 থেকে 32,767 |
| 32 | 0 থেকে 4,294,967,295 | -2,147,483,648 থেকে 2,147,483,647 |
| n | 0 থেকে 2^n - 1 | -2^(n-1) থেকে 2^(n-1) - 1 |

* **ঋণাত্মক সংখ্যা:** ধনাত্মক সংখ্যাটা পুরো প্রস্থে লিখুন, সব bit উল্টে দিন, 1 যোগ করুন। `0000 0101` হয়ে যায় `1111 1011` = -5।
* **Floating point (IEEE 754, 32 bit):** 1টি sign bit, 8টি exponent bit (জমা থাকে + 127 করে), 23টি fraction bit। কখনো `==` দিয়ে
  তুলনা করবেন না।
* **UTF-8:** ASCII-র জন্য 1 byte, বাংলা অক্ষরের জন্য 3, বেশির ভাগ emoji-র জন্য 4।
* **একক:** kB, MB, GB, TB বাড়ে 1000 গুণ করে। KiB, MiB, GiB, TiB বাড়ে 1024 গুণ করে। "1 TB" disk মানে প্রায় 931 GiB।
* **b মানে bit, B মানে byte।** 480 Mbit/s = 60 MB/s।

```text
ছবি (uncompressed)    width x height x 3 byte
শব্দ (uncompressed)    সেকেন্ডে sample x প্রতি sample-এ byte x channel x সেকেন্ড
পাঠাতে সময়            byte-এ আকার x 8 / সেকেন্ডে bit
```

## 4. লজিক ও bit mask

| A | B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

**De Morgan:** (A·B)' = A' + B' আর (A + B)' = A'·B'। **Absorption:** A + A·B = A।

```python
x = 0b10000001
print(f"{x | (1 << 3):08b}")     # set bit 3
print(f"{x & ~(1 << 0):08b}")    # clear bit 0
print(f"{x ^ (1 << 7):08b}")     # toggle bit 7
print((x & (1 << 7)) != 0)       # test bit 7
print(13 << 2, 13 >> 2)          # times 4, divided by 4 without the rest
```

এটা প্রিন্ট করে `10001001`, `10000000`, `00000001`, `True` আর `52 3`। Bit গোনা হয় ডান দিক থেকে, শুরু 0 থেকে।

## 5. CPU

```text
fetch     PC-তে থাকা address থেকে instruction আসে IR-এ, PC এগিয়ে যায়
decode    control unit বের করে কী করতে হবে
execute   ALU হিসাব করে, অথবা memory পড়া বা লেখা হয়, অথবা jump এসে PC বদলে দেয়
```

| সূত্র | অর্থ |
|---|---|
| সময় = instruction x CPI / clock speed | CPI = প্রতি instruction-এ cycle |
| এক cycle = 1 / clock speed | 4 GHz: 0.25 ns |
| pipeline ছাড়া cycle = ধাপ x instruction | 5 ধাপ, 20 instruction: 100 |
| আদর্শ pipeline-এ cycle = ধাপ + instruction - 1 | একই উদাহরণ: 24 |

বেশি core কাজে লাগে শুধু তখনই, যখন কাজটা ভাগ করা যায়। Clock speed দিয়ে তুলনা করুন শুধু একই মডেল পরিবারের ভেতরে।

## 6. Memory ও cache

| স্তর | সাধারণ আকার | সাধারণ সময় |
|---|---|---|
| Register | কয়েকশ byte | 1 ns-এর কম |
| L1 cache | প্রতি core-এ কয়েক দশ KB | প্রায় 1 ns |
| L2 cache | কয়েকশ KB থেকে কয়েক MB | প্রায় 4 ns |
| L3 cache | কয়েক MB থেকে কয়েক দশ MB | প্রায় 15 ns |
| RAM | 8 থেকে 64 GB | প্রায় 100 ns |
| SSD | 256 GB থেকে 4 TB | প্রায় 100 µs |
| Hard disk | 1 থেকে 20 TB | প্রায় 10 ms |

```text
গড় access time = hit time + miss rate x miss penalty          1 + 0.05 x 80 = 5 ns
block  = address // block size        offset = address % block size
line   = block % line-এর সংখ্যা         tag    = block // line-এর সংখ্যা      (direct-mapped)
page   = address // page size         page-এর ভেতরের offset একই থাকে
```

## 7. Storage

```text
hard disk-এ এক read  = seek time + আধা পাক + transfer time     আধা পাক = 30,000 ms / rpm
ফাইলের block         = ফাইলের আকার / block size, উপরের দিকে round   slack = block x block size - ফাইলের আকার
```

| RAID | n টি disk-এর কয়টি ব্যবহারযোগ্য | কী হারালেও টিকে থাকে |
|---|---|---|
| 0 | n | কোনো disk-ই নয় |
| 1 | 2-এর মধ্যে 1 | একটি disk |
| 5 | n - 1 (অন্তত 3টি disk) | যেকোনো একটি disk |
| 6 | n - 2 (অন্তত 4টি disk) | যেকোনো দুটি disk |
| 10 | n / 2 (অন্তত 4টি disk) | প্রতিটি mirror জোড়ায় একটি disk |

* **MBR:** চারটি primary partition, 512 byte-এর sector হলে 2 TiB পর্যন্ত। **GPT:** আধুনিক টেবিল, সাধারণত 128টি partition।
* RAID ব্যাকআপ নয়। **3-2-1:** 3টি কপি, 2 ধরনের মাধ্যম, 1টি অন্য জায়গায়। ফিরিয়ে এনে পরীক্ষা করার পরেই ব্যাকআপকে ব্যাকআপ ধরবেন।

## 8. Boot ও অপারেটিং সিস্টেম

| ধাপ | এখানে আটকালে যা দেখবেন |
|---|---|
| Firmware (UEFI), POST | beep শব্দ, logo নেই |
| Boot loader | "No bootable device" |
| Kernel | kernel panic, নীল পর্দা |
| প্রথম process, service | কোনো service-এর জন্য অপেক্ষা |
| Login, desktop | login-এর পর কালো পর্দা |

**System call** = প্রোগ্রাম নিজের ইচ্ছায় kernel-কে অনুরোধ করে। **Interrupt** = hardware খবর দেয়, যেকোনো সময়।

| Scheduling | নিয়ম | দুর্বলতা |
|---|---|---|
| FCFS | যে আগে আসে সে আগে | একটা লম্বা কাজ ছোটগুলোকে আটকে রাখে |
| SJF | সবচেয়ে ছোট কাজ আগে | লম্বা কাজ কখনো সুযোগ না-ও পেতে পারে (starvation) |
| Round robin | সবাই একটু করে সময় পায় | context switch বেশি |
| Priority | সবচেয়ে জরুরিটা আগে | starvation, সমাধান: ageing |

```text
turnaround = completion - arrival      waiting = turnaround - burst      response = first start - arrival
```

**Deadlock**-এর জন্য চারটিই লাগে: mutual exclusion, hold and wait, no preemption, circular wait। Lock নেওয়ার ক্রম বেঁধে দিলে চক্রটা
ভেঙে যায়।

## 9. Spreadsheet ও লাইসেন্স

| Reference | এক সারি নিচে কপি করলে | এক কলাম ডানে কপি করলে |
|---|---|---|
| `B2` | `B3` | `C2` |
| `$B$2` | `$B$2` | `$B$2` |
| `$B2` | `$B3` | `$B2` |
| `B$2` | `B$2` | `C$2` |

```text
=IF(B2>=33,"pass","fail")            =SUMIF(A2:A6,"Pen",D2:D6)
=COUNTIF(A2:A6,"Pen")                =VLOOKUP(A2,$J$2:$K$20,2,FALSE)      FALSE = exact match
```

MIT ও Apache 2.0: copyright notice আর লাইসেন্সের লেখাটা রাখুন। GPL: বিলি করলে একই লাইসেন্সে source-ও দিন। লাইসেন্স নেই মানে অনুমতিও
নেই। এটা একটা সংক্ষিপ্ত ধারণা, আইনি পরামর্শ নয়।

## 10. কিছু ঠিকমতো না চললে

**বর্ণনা - সন্দেহ - পরীক্ষা - মেরামত - যাচাই - লিখে রাখা।** মেরামতের আগে ডেটা বাঁচান। একবারে একটা জিনিস বদলান।

| যা দেখছেন | সম্ভাব্য কারণ | প্রথম পদক্ষেপ |
|---|---|---|
| CPU প্রায় 100%, clock স্বাভাবিক | হিসাবের চাপ বেশি | কোন process, খুঁজে বের করুন |
| CPU প্রায় 100%, clock অনেক কম, গরম | thermal throttling | বাতাস চলার পথ পরিষ্কার করুন |
| memory ভরা, প্রচুর paging, disk ব্যস্ত | RAM কম | কিছু প্রোগ্রাম বন্ধ করুন |
| disk ব্যস্ত, memory খালি | disk ধীর বা নষ্ট হচ্ছে | আগে ব্যাকআপ, তারপর SMART দেখুন |
| সব অলস, একটা সাইট ধীর | নেটওয়ার্ক বা ওপাশের সমস্যা | অন্য একটা সাইট খুলে দেখুন |

**নিরাপত্তা:** desktop-এর case খোলার আগে সুইচ বন্ধ করুন *এবং* plug খুলুন। **Power supply কখনো খুলবেন না**: এর capacitor-এ charge
থেকে যেতে পারে। ফুলে ওঠা ব্যাটারি ব্যবহার করবেন না।
