---
title: "Computer, Network ও Electronics গ্লসারি"
summary: "তিনটি ট্র্যাকের 100টি শব্দের সহজ ভাষার সংজ্ঞা - কম্পিউটার কীভাবে কাজ করে, নেটওয়ার্ক কীভাবে ডেটা বয়, আর সার্কিট কেমন আচরণ করে - access point থেকে Zener diode পর্যন্ত।"
---
# Computer, Network ও Electronics গ্লসারি

নিজের কোডের নিচে তাকালে, অর্থাৎ মেশিনের ভেতরে, তারে আর সার্কিটে, যেসব শব্দের দেখা পান, সেগুলোর ছোট সংজ্ঞা।
টার্মগুলো ইংরেজি বর্ণানুক্রমে সাজানো; সংজ্ঞার ভেতরে **bold** করা শব্দের নিজস্ব এন্ট্রি আছে। বন্ধনীর অক্ষরটি ট্র্যাক বোঝায়:
C = Computer Fundamentals, N = Networking, E = Electronics।

## A

**Access point (AP)** (N) - যে ডিভাইস তারবিহীন ডিভাইসগুলোকে **LAN**-এ নিয়ে আসে। বাসার বাক্সটা সাধারণত একসাথেই access point,
**switch** আর **router**।

**ADC (analogue-to-digital converter)** (E) - **Voltage** মাপে ধাপে ধাপে। 10 bit আর 5 V হলে প্রায় 4.9 mV-এর 1024টি ধাপ।

**Address** (C) - Memory-তে একটা byte-এর নম্বর। n টি address bit দিয়ে হয় 2^n টি address।

**Alternating current (AC)** (E) - যে current বারবার দিক বদলায়। বাংলাদেশে মেইন লাইনে থাকে 220 V, 50 Hz। তুলনা করুন **direct
current**-এর সাথে।

**ALU (arithmetic logic unit)** (C) - CPU-র যে অংশ হিসাব আর তুলনা করে। সে নিজে কিছু ঠিক করে না; নির্দেশ দেয় **control unit**।

**ARP (Address Resolution Protocol)** (N) - একটা IPv4 address কোন **MAC address**-এর, তা লোকাল নেটওয়ার্কে **broadcast** করে
জেনে নেয়। IPv6-এ এর জায়গায় আছে Neighbour Discovery।

## B

**Bandwidth** (N) - একটা link সেকেন্ডে কত bit বইতে পারে। তুলনা করুন **latency** আর **throughput**-এর সাথে।

**BIOS** (C) - PC-র পুরোনো ধরনের **firmware**। এটি disk-এর প্রথম sector পড়ে। তুলনা করুন **UEFI**-র সাথে।

**Boot loader** (C) - ছোট একটা প্রোগ্রাম, যা **kernel**-কে RAM-এ তুলে তার হাতে দায়িত্ব ছেড়ে দেয়।

**Breadboard** (E) - ঝালাই ছাড়াই সার্কিট পরীক্ষা করার ছিদ্রওয়ালা বোর্ড। আধা সারির পাঁচটি ছিদ্র ভেতরে জোড়া থাকে।

**Broadcast** (N) - লোকাল নেটওয়ার্কের সবার জন্য একটা বার্তা। একটা IPv4 **subnet**-এর শেষ address হলো তার broadcast address।
IPv6-এ broadcast নেই।

## C

**Cache** (C) - ছোট কিন্তু দ্রুত memory, যেখানে সম্প্রতি ব্যবহার করা ডেটার কপি থাকে। ডেটা পাওয়া গেলে hit, না পেলে miss।

**Capacitance** (E) - প্রতি volt-এ একটা **capacitor** কতটা charge নেয়। একক farad (F); আসল যন্ত্রাংশে থাকে µF, nF বা pF।

**Capacitor** (E) - যে যন্ত্রাংশ দুটি plate-এ charge জমায়। এর **voltage** লাফাতে পারে না, আর স্থির DC-তে এটা একটা খোলা ফাঁক।

**CNAME** (N) - **DNS**-এর একটা record, যা একটা নামকে আরেকটা নামের alias বানায়।

**Context switch** (C) - একটা **process**-এর **register**-গুলো তুলে রেখে আরেকটার register বসানো। এতে সময় যায়, আর ওই সময়ে কোনো
প্রোগ্রামেরই কাজ এগোয় না।

**Control unit** (C) - CPU-র যে অংশ instruction decode করে, আর অন্য অংশগুলোকে বলে কী করতে হবে।

**Current** (E) - একটা বিন্দু দিয়ে সেকেন্ডে কতটা charge যায়। একক ampere (A), সূত্র I = Q / t।

**Cutoff frequency** (E) - একটা **filter**-এর সীমানা। একটা resistor আর একটা capacitor থাকলে fc = 1 / (2 x pi x R x C), আর সেখানে
input-এর 70.7 % বাকি থাকে।

## D

**Deadlock** (C) - কয়েকটা process গোল হয়ে একে অপরের জন্য অপেক্ষা করে, তাই কেউই এগোতে পারে না।

**Default gateway** (N) - যে **router**-এর কাছে কম্পিউটার নিজের **subnet**-এর বাইরের সবকিছু পাঠায়।

**DHCP** (N) - ডিভাইসকে নিজে থেকেই IP address, mask, gateway আর DNS server দেয়, তবে সীমিত সময়ের জন্য। ওই সময়টার নাম
**lease**।

**Diode** (E) - যে যন্ত্রাংশ current-কে শুধু এক দিকে যেতে দেয়। গায়ে ছাপা দাগটা cathode-এর দিক।

**Direct current (DC)** (E) - যে current সব সময় একই দিকে বয়, যেমন ব্যাটারি থেকে।

**DNS** (N) - ছড়িয়ে থাকা একটা ঠিকানার খাতা, যা `www.example.com`-এর মতো নামকে IP address-এ বদলে দেয়।

**DRAM** (C) - RAM module-এর memory। প্রতিটি bit একটু charge, যাকে সারাক্ষণ তাজা (refresh) করতে হয়। তুলনা করুন **SRAM**-এর
সাথে।

**Driver** (C) - যে সফটওয়্যার **kernel**-এর সাধারণ নির্দেশকে একটা নির্দিষ্ট ডিভাইসের ভাষায় বদলে দেয়।

## E

**Encapsulation** (N) - উপরের layer থেকে পাওয়া ডেটার সামনে প্রতিটি layer নিজের header বসিয়ে দেয়।

**Encoding** (C) - অক্ষর কীভাবে byte হয় তার নিয়ম, যেমন **UTF-8**।

## F

**File system** (C) - Disk-এর যে ব্যবস্থা block-গুলোকে নামওয়ালা ফাইলে সাজায়, যেমন NTFS বা ext4।

**Filter** (E) - যে সার্কিট কিছু frequency যেতে দেয় আর বাকিগুলোকে দুর্বল করে। Low-pass ধীর সিগন্যাল যেতে দেয়, high-pass দ্রুত
সিগন্যাল।

**Firewall** (N) - কোন traffic যেতে পারবে, নিয়ম দেখে তা ঠিক করে।

**Firmware** (C) - ডিভাইসের একটা chip-এ থাকা সফটওয়্যার। চালু করার পর সবার আগে এটাই চলে।

**Flip-flop** (E) - যে সার্কিট একটা bit মনে রাখে, আর নতুন মান নেয় শুধু clock-এর edge-এ।

**Floating point** (C) - দশমিক বিন্দুওয়ালা সংখ্যার format: sign, exponent আর fraction। 0.1-এর মতো অনেক দশমিক ভগ্নাংশ এতে জমা থাকে
কেবল কাছাকাছি মান হিসেবে।

**Flyback diode** (E) - Coil, motor বা relay-র দুই মাথায় লাগানো একটা **diode**। **Transistor** বন্ধ হলে এটা current-কে নিরাপদ একটা
পথ দেয়।

**Forward voltage** (E) - Current বয়ে নেওয়ার সময় একটা **diode**-এর দুই মাথায় যে **voltage** থেকে যায়: silicon-এ প্রায় 0.7 V, লাল
LED-তে প্রায় 2 V।

**Fragmentation** (C) - একটা ফাইলের block-গুলো disk-জুড়ে ছড়িয়ে থাকা। এতে hard disk ধীর হয়, SSD-তে প্রায় কিছুই আসে যায় না।

**Frame** (N) - Layer 2-এ ডেটার একক, যেমন Ethernet-এ। Virtual memory-তে (C) frame হলো RAM-এর একটা টুকরো, যাতে একটা **page**
আঁটে।

## G

**GPIO** (E) - **Microcontroller**-এর একটা সাধারণ কাজের pin, প্রোগ্রাম যাকে input বা output হিসেবে ব্যবহার করে।

**Ground** (E) - সার্কিটের যে বিন্দু থেকে voltage মাপা হয়, 0 V। ব্যাটারির সার্কিটে সাধারণত minus প্রান্ত।

## H

**Handshake** (N) - একটা **TCP** connection-এর শুরু: SYN, SYN-ACK, ACK।

**Hexadecimal** (C) - 16 base-এর সংখ্যা পদ্ধতি, অঙ্ক 0 থেকে 9 আর A থেকে F। একটা অঙ্ক মানে ঠিক চারটি bit।

## I

**Inductor** (E) - তারের একটা coil, যা magnetic field-এ শক্তি জমায়। এর **current** লাফাতে পারে না।

**Interrupt** (C) - Hardware-এর একটা সংকেত, যা পেয়ে CPU একটু থামে আর handler নামের ছোট একটা কোড চালায়। তুলনা করুন **system
call**-এর সাথে।

**IP address** (N) - নেটওয়ার্ক থেকে নেটওয়ার্কে যোগাযোগের জন্য ডিভাইসের ঠিকানা: IPv4-এ 32 bit, IPv6-এ 128 bit।

## K

**Kernel** (C) - অপারেটিং সিস্টেমের মূল অংশ। Memory, process আর ডিভাইস সামলায়, আর তার সবকিছু করার অনুমতি আছে।

**Kirchhoff's laws** (E) - একটা node-এ ঢোকা সব current-এর যোগফল শূন্য, আর একটা বন্ধ loop ঘুরে সব voltage-এর যোগফলও শূন্য।

## L

**LAN (local area network)** (N) - একটা ঘর, ভবন বা ক্যাম্পাসের নেটওয়ার্ক। লাইনগুলো প্রতিষ্ঠানের নিজের। তুলনা করুন **WAN**-এর সাথে।

**Latency** (N) - ডেটা পৌঁছাতে কত সময় লাগে, millisecond-এ।

**Lease** (N) - **DHCP** যত সময়ের জন্য একটা address ধার দেয়। অর্ধেক সময় পার হলে client সেটা renew করে।

**Logic gate** (E) - ছোট একটা সার্কিট, যা high আর low দিয়ে হিসাব করে, যেমন AND, OR, NOT বা NAND।

**Longest prefix match** (N) - **Router**-এর নিয়ম: যত route মেলে, তার মধ্যে সবচেয়ে লম্বা prefix-ওয়ালাটা জেতে।

## M

**MAC address** (N) - Network interface-এর 48 bit-এর address। এটা চলে শুধু লোকাল link-এ।

**Mask** (C) - যে সংখ্যা আপনার দরকারি bit-গুলো চিহ্নিত করে, যেমন bit 3-এর জন্য `1 << 3`। নেটওয়ার্কের বেলায় দেখুন **subnet mask**।

**Microcontroller** (E) - একটা chip-এই processor, memory আর input/output pin। একটা ডিভাইস নিয়ন্ত্রণ করে।

**MOSFET** (E) - যে **transistor** চলে তার gate-এর **voltage** দিয়ে। নিয়ন্ত্রণের voltage কম হলে দেখে নিন, ঠিক ওই voltage-এই
RDS(on) উল্লেখ করা আছে কি না।

**MTU** (N) - একটা link এক টুকরোয় সবচেয়ে বড় যে packet বইতে পারে, Ethernet-এ সাধারণত 1500 byte।

## N

**NAT** (N) - Private address আর **port**-এর জায়গায় public address আর port বসায়, তাই অনেক ডিভাইস একটা address ভাগ করে চলে। এটা
**firewall** নয়।

## O

**Ohm's law** (E) - V = I x R, সব সময় ওই একটা যন্ত্রাংশের দুই মাথার **voltage** দিয়ে।

**Op-amp (operational amplifier)** (E) - যে chip নিজের দুই input-এর পার্থক্যকে বিপুল গুণে বাড়ায়। Feedback-এর দুটি resistor দিয়ে gain
ঠিক হয়।

**Overflow** (C) - ফলটা হাতে থাকা bit-গুলোয় আঁটে না। Signed byte-এ 127 + 1 হয়ে যায় -128।

## P

**Packet** (N) - Layer 3-এ ডেটার একক। **Router** এর IP header পড়ে।

**Page** (C) - Virtual memory-র একটা টুকরো, সাধারণত 4 KB। দরকারের সময় RAM-এ না থাকলে page fault হয়, আর kernel সেটা load করে।

**Pipeline** (C) - CPU একসাথে কয়েকটা instruction নিয়ে কাজ করে, প্রতিটি থাকে আলাদা ধাপে।

**Port** (N) - 16 bit-এর একটা সংখ্যা, যা কম্পিউটারের ঠিক প্রোগ্রামটার কাছে নিয়ে যায়, যেমন HTTPS-এর জন্য 443। ডিভাইসের গায়ে তার
লাগানোর জায়গাকেও port বলে।

**Private address** (N) - `10.0.0.0/8`, `172.16.0.0/12` বা `192.168.0.0/16`-এর ভেতরের একটা address। ইন্টারনেটে এটা forward করা হয়
না।

**Process** (C) - চলমান একটা প্রোগ্রাম, যার নিজের memory, খোলা ফাইল আর কোডের মধ্যে একটা অবস্থান আছে।

**Protocol** (N) - যোগাযোগের দুই পক্ষ যে নিয়মগুলো মেনে চলে।

**Pull-up resistor** (E) - খোলা একটা input-কে high-এ ধরে রাখে, যাতে সে noise না ধরে।

**PWM (pulse width modulation)** (E) - খুব দ্রুত চালু-বন্ধ করা। যতটা সময় চালু থাকে তার অনুপাত, অর্থাৎ duty cycle, গড় মানটা ঠিক করে।

## R

**RAID** (C) - কয়েকটা disk জুড়ে একটা বানায়। বেশির ভাগ level একটা disk নষ্ট হলেও টিকে থাকে, RAID 0 টেকে না। RAID ব্যাকআপ নয়।

**Register** (C) - CPU-র ভেতরের খুব দ্রুত একটা জমা রাখার জায়গা। Electronics-এ (E) এটা এক clock-এ চলা একদল **flip-flop**।

**Resistance** (E) - একটা যন্ত্রাংশ **current**-কে কতটা জোরে আটকায়। একক ohm (Ω)।

**RMS (root mean square)** (E) - যে DC voltage একটা resistor-কে সমান গরম করত। Sine wave হলে peak মান ভাগ 1.414।

**Router** (N) - আলাদা আলাদা নেটওয়ার্ককে যুক্ত করে, আর তাদের মধ্যে **packet** এগিয়ে দেয়।

## S

**Scheduling** (C) - এরপর কোন **process** CPU পাবে, **kernel** যেভাবে তা ঠিক করে, যেমন round robin।

**Short circuit** (E) - প্রায় কোনো **resistance** নেই এমন একটা পথ। Current খুব বেড়ে যায়, তার আর ব্যাটারি গরম হয়ে ওঠে।

**SRAM** (C) - ছোট ছোট transistor সার্কিট দিয়ে বানানো দ্রুত memory, লাগে **cache**-এ। Refresh লাগে না, তবে chip-এ জায়গা নেয় বেশি।
তুলনা করুন **DRAM**-এর সাথে।

**SSID** (N) - একটা Wi-Fi নেটওয়ার্কের নাম। নাম লুকিয়ে রাখলে সুরক্ষা হয় না।

**Subnet** (N) - একটা address range-এর অংশ। `/26` মানে 26টি bit নেটওয়ার্ক বোঝায়, আর 6টি bit ডিভাইস।

**Subnet mask** (N) - Prefix length-ই, অন্য চেহারায়: নেটওয়ার্কের প্রতিটি bit-এ 1, host-এর প্রতিটি bit-এ 0। `/26` হলো
`255.255.255.192`।

**Switch** (N) - এক নেটওয়ার্কের ডিভাইসগুলোকে যুক্ত করে, আর শিখে নেয় কোন **MAC address** কোন socket-এ আছে।

**System call** (C) - প্রোগ্রাম **kernel**-এর কাছে একটা কাজ চায়, যেমন ফাইল পড়া। তুলনা করুন **interrupt**-এর সাথে।

## T

**TCP** (N) - Byte-এর পুরো ধারাটা ঠিক ক্রমে পৌঁছে দেয়, আর যা হারায় তা আবার পাঠায়। তুলনা করুন **UDP**-র সাথে।

**Throughput** (N) - সেকেন্ডে সত্যি সত্যি যতটা ডেটা পৌঁছায়। এটা সব সময় **bandwidth**-এর নিচে থাকে।

**Time constant** (E) - R x C বা L / R, লেখা হয় τ। এক τ পরে capacitor পৌঁছায় 63 %-এ, পাঁচ τ পরে 99 %-এর উপরে।

**TLS** (N) - Connection-কে encrypt করে, আর সার্ভারের নামের প্রমাণ দেয়। HTTPS হলো TLS-এর ভেতরে HTTP।

**Transistor** (E) - যে যন্ত্রাংশে ছোট একটা সিগন্যাল বড় একটা current নিয়ন্ত্রণ করে। Switch হিসেবেও চলে, amplifier হিসেবেও।

**TTL (time to live)** (N) - IP **packet**-এ এমন একটা সংখ্যা, যা প্রতিটি router এক করে কমায়, তাই কিছুই চিরকাল ঘুরতে থাকে না।
**DNS**-এ যত সেকেন্ড একটা উত্তর জমা রাখা যায়।

**Two's complement** (C) - ঋণাত্মক পূর্ণ সংখ্যা রাখার প্রচলিত উপায়। প্রথম bit-এর স্থানীয় মান ঋণাত্মক, এক byte-এ -128।

## U

**UDP** (N) - Connection ছাড়া, কোনো নিশ্চয়তা ছাড়া আলাদা আলাদা packet পাঠায়। ছোট আর দ্রুত, যেমন DNS-এর প্রশ্নের জন্য।

**UEFI** (C) - আজকের PC-র **firmware**। EFI system partition থেকে একটা **boot loader** ফাইল চালু করে।

**UTF-8** (C) - লেখার জন্য প্রচলিত **encoding**। একটা ASCII অক্ষরে লাগে 1 byte, একটা বাংলা অক্ষরে 3।

## V

**Virtual memory** (C) - প্রতিটি **process**-এর নিজের address থাকে, আর hardware সেগুলোকে RAM-এর আসল জায়গায় বদলে দেয়।

**VLAN** (N) - এক ডিভাইসের ভেতরে কয়েকটা logical **switch**। আলাদা VLAN-এর ডিভাইস একে অপরের কাছে পৌঁছাতে **router** লাগে।

**Voltage** (E) - দুটি বিন্দুর মধ্যে প্রতি একক charge-এর শক্তি। একক volt (V)।

**Voltage divider** (E) - Series-এ দুটি resistor, যা ছোট একটা voltage বানায়: Vout = Vin x R2 / (R1 + R2)। সিগন্যালের জন্য ভালো, motor-এর
জন্য নয়।

## W

**WAN (wide area network)** (N) - জেলা বা দেশজুড়ে ছড়ানো নেটওয়ার্ক। লাইনগুলো অপারেটরের।

## Z

**Zener diode** (E) - যে **diode** উল্টো দিকে প্রায় স্থির একটা voltage ধরে রাখে। এর সাথে সব সময় একটা series resistor লাগে।
