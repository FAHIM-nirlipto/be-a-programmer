---
title: "OSI ও TCP/IP মডেল"
objectives:
  - "OSI-র সাতটি আর TCP/IP-র চারটি স্তরের নাম বলা, প্রতিটির একটি করে কাজসহ।"
  - "একটি message-কে এক পাশে নিচে নামতে (encapsulation) আর অন্য পাশে ওপরে উঠতে (decapsulation) অনুসরণ করা।"
  - "প্রতিটি স্তরের data unit-এর সঠিক নাম বলা - segment, packet, frame, bit।"
  - "Switch আর router কোন header পড়ে, আর পথে কোনগুলো বদলায় তা বলা।"
  - "কোনো সেটিং বদলানোর আগে স্তর ধরে ধরে ত্রুটির জায়গা ছোট করে আনা।"
quiz:
  - question: "TCP ব্যবহার করলে transport স্তরের data unit-কে কী বলে?"
    options: ["Frame", "Packet", "Bit", "Segment"]
    explanation: "TCP বানায় segment, IP সেগুলোকে packet-এ ভরে, Ethernet সেগুলোকে frame-এ ভরে, আর physical স্তর পাঠায় bit।"
  - question: "300 byte-এর একটি message-এ যোগ হলো TCP header (20), IP header (20), Ethernet header (14) আর Ethernet checksum (4)। এটি কী প্রিন্ট করে?"
    explanation: "প্রতিটি স্তর যা পেয়েছে তার চারপাশে নিজের অংশটুকু যোগ করে। ভেতরের কিছু বদলায় না, শুধু পুরোটা বড় হয়।"
  - question: "একটি packet সাধারণ একটি router পার হলো (NAT নেই)। কোন address বদলায়?"
    options:
      - "MAC address বদলায়, IP address একই থাকে"
      - "IP address বদলায়, MAC address একই থাকে"
      - "দুটোই বদলায়"
      - "কোনোটাই বদলায় না"
    explanation: "MAC address শুধু একটা link-এ কাজে লাগে, তাই router পরের link-এর জন্য নতুন frame বানায়। IP address বলে পুরো যাত্রার দুই প্রান্ত কারা।"
  - question: "`ping 203.0.113.10` কাজ করে, কিন্তু ব্রাউজার বলছে shop.example.com নামটা খুঁজে পাচ্ছে না। আগে কোথায় দেখবেন?"
    options:
      - "তারে, layer 1"
      - "routing-এ, layer 3"
      - "DNS-এ, যা application স্তরের অংশ"
      - "switch-এ, layer 2"
    explanation: "Ping সফল হওয়া মানে ওই পথে layer 1 থেকে 3 ঠিক আছে। নামকে address বানানো DNS-এর কাজ, আর DNS একটি application স্তরের protocol।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "যে পাঠায় সে application থেকে link পর্যন্ত নামে। যে পায় সে খোলে উল্টো ক্রমে, তাই সবচেয়ে বাইরের header-টা সবার আগে পড়া হয়।"
  - question: "আপনি Wi-Fi ছেড়ে তার লাগালেন, অথচ ব্রাউজারের কোনো update লাগল না। স্তরে ভাগ করার কোন সুবিধা এতে দেখা যায়?"
    options:
      - "স্তর থাকলে নেটওয়ার্ক দ্রুত হয়"
      - "ওপরের স্তরকে একই সেবা দিলে যেকোনো একটি স্তর বদলে ফেলা যায়"
      - "স্তরগুলো ডেটা encrypt করে"
      - "ব্রাউজারের ভেতরে দুটোরই driver আছে"
    explanation: "ব্রাউজার ব্যবহার করে শুধু transport স্তর। bit কীভাবে যাচ্ছে তা নিচের স্তরগুলোর আড়ালে থাকে।"
  - question: "TCP/IP মডেলের application স্তরে OSI-র কোন কোন স্তর একসাথে আছে?"
    options: ["1 আর 2", "3 আর 4", "4, 5 আর 6", "5, 6 আর 7"]
    explanation: "Session, presentation আর application (5, 6, 7) TCP/IP-তে একটাই স্তর। তিনটির কাজই সামলায় প্রোগ্রাম নিজে বা তার library।"
exercise:
  prompt: >
    যে পায়, তাকে header খুলতে হয় ঠিক ক্রমে: যেটি সবার শেষে যোগ হয়েছে সেটি খুলবে সবার আগে। প্রোগ্রামটি খুলছে যে ক্রমে প্রেরক যোগ
    করেছিল সেই ক্রমে, তাই ভুল header পেয়ে থেমে যাচ্ছে। ক্রমটা ঠিক করুন।
  hint: "frame-এর লেখাটা দেখুন। একেবারে শুরুতে কোন header আছে?"
---

## কেন এটা গুরুত্বপূর্ণ

একটা ওয়েব পেজ না খোলার কারণ হতে পারে ঢিলা plug, ভুল IP address, বন্ধ port বা সার্ভারের কোনো বাগ। সবটাকে একটাই বড় সমস্যা ভাবলে
আপনি এলোমেলোভাবে এটা-ওটা করে দেখবেন। স্তর সেই বড় সমস্যাকে কেটে ছোট ছোট প্রশ্ন বানায়, যার উত্তর হ্যাঁ বা না: সিগন্যাল আছে? পাশের
ডিভাইসে পৌঁছাতে পারছি? অন্য নেটওয়ার্কে পারছি? প্রোগ্রাম উত্তর দিচ্ছে? ইঞ্জিনিয়াররা রোজ এই নম্বর ধরেই কথা বলেন, "এটা layer 2-এর
সমস্যা", আর চাকরির ইন্টারভিউতেও তা-ই চলে। IP address আর port আপনি চেনেন *Basic Networking* থেকে। এখানে দেখবেন কোনটা কোথায়
থাকে, আর একটা আরেকটার ভেতরে কীভাবে বসে।

## সহজ ব্যাখ্যা

যোগাযোগ একটা প্রোগ্রামের পক্ষে অনেক বড় কাজ, তাই একে **স্তরে** (layer) ভাগ করা হয়েছে। প্রতিটি স্তরের কাজ একটাই; সে তার নিচের স্তরকে
ব্যবহার করে আর ওপরের স্তরকে সেবা দেয়। দুই কম্পিউটারের একই স্তর একই নিয়ম মানে, সেই নিয়মই **protocol**।

মডেল দুটি। **OSI মডেলে** সাতটি স্তর, নেটওয়ার্ক নিয়ে মানুষ কথা বলে এই ভাষায়। **TCP/IP মডেলে** চারটি, ইন্টারনেটে আসলে যে
protocol-গুলো চলে এটি তাদের বর্ণনা।

| OSI স্তর | কাজ | Data unit | উদাহরণ | TCP/IP স্তর |
|---|---|---|---|---|
| 7 Application | প্রোগ্রাম যা চায় | message | HTTP, DNS, SMTP | Application |
| 6 Presentation | format, encoding, encryption | message | UTF-8, JPEG | Application |
| 5 Session | কথোপকথন শুরু করা ও ধরে রাখা | message | login session, RPC | Application |
| 4 Transport | প্রোগ্রাম থেকে প্রোগ্রামে | segment (TCP), datagram (UDP) | TCP, UDP | Transport |
| 3 Network | নেটওয়ার্ক থেকে নেটওয়ার্কে | packet | IPv4, IPv6, ICMP | Internet |
| 2 Data link | একই link-এর প্রতিবেশীর কাছে | frame | Ethernet, Wi-Fi | Link |
| 1 Physical | ভোল্টেজ, আলো বা রেডিও হিসেবে bit | bit | তার, connector | Link |

1 থেকে 7 মনে রাখার ইংরেজি বাক্য: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way।

অনেক বইয়ে TCP/IP আঁকা হয় পাঁচ স্তরে, physical আর link আলাদা করে। সবগুলোই একই বাস্তবতার আলাদা ছবি। কিছু protocol আবার কোনো
স্তরেই ঠিকঠাক বসে না: TLS আছে transport আর application-এর মাঝে, ARP আছে link আর internet-এর মাঝে। মডেল হলো মানচিত্র, আইন নয়।

**Encapsulation।** প্রেরক ওপর থেকে নিচে নামে। প্রতিটি স্তর ওপর থেকে যা পায় তার ভেতরে তাকায় না, শুধু সামনে নিজের **header** বসায়।
Ethernet শেষে একটা checksum-ও যোগ করে। প্রাপক নিচ থেকে ওপরে ওঠে আর এক এক করে সেগুলো খুলে ফেলে।

**কে কোনটা পড়ে?** Switch কাজ করে layer 2-তে আর পড়ে Ethernet header। Router কাজ করে layer 3-এ, সে IP header-ও পড়ে। Layer 4 থেকে 7
সাধারণত দেখে শুধু দুই প্রান্তের কম্পিউটার। (Firewall ব্যতিক্রম: সে প্রায়ই আরও বেশি পড়ে।)

## বাস্তব জীবনের উপমা

খুলনা থেকে রংপুরের এক বন্ধুকে কুরিয়ারে জন্মদিনের কার্ড পাঠাচ্ছেন। কার্ডটা লিখলেন (message), তারপর খামে ভরে লিখলেন বন্ধুর নাম আর "flat
4B" (transport: কোন মানুষটি)। খামটা ঢুকল একটা ব্যাগে, তার গায়ে পুরো ঠিকানা (network: শহর থেকে শহরে)। যাত্রার প্রথম অংশের জন্য
ব্যাগে একটা tag লাগল, "van 12, খুলনা ডিপো" (link: শুধু পরের স্টপ)। ডিপোতে van-এর tag ছিঁড়ে নতুন tag লাগানো হলো: "truck 7, ঢাকা
hub"। ব্যাগের গায়ের ঠিকানা সারা পথ একই থাকে, tag বদলায় প্রতি স্টপে। আর কোনো ড্রাইভারই আপনার খাম খোলেন না।

## ছবিতে ব্যাখ্যা

Encapsulation, header-গুলোর সাধারণ সাইজসহ (byte-এ):

```text
 application                                  [ HTTP message 300 ]
 transport                         [ TCP 20 ][ HTTP message 300 ]              = 320  segment
 internet                 [ IP 20 ][ TCP 20 ][ HTTP message 300 ]              = 340  packet
 link       [ Ethernet 14 ][ IP 20 ][ TCP 20 ][ HTTP message 300 ][ FCS 4 ]    = 358  frame
 physical   0101100111010010111...                                             = 2864 bits
```

ডিভাইসগুলোর ভেতর দিয়ে পথ। প্রতিটি ডিভাইস ততটুকুই ওপরে ওঠে যতটুকু তার দরকার:

```text
   PC                 switch               router                switch              server
 +-------------+                                                                 +-------------+
 | application | <------------------------- HTTP ------------------------------> | application |
 | transport   | <------------------------- TCP -------------------------------> | transport   |
 | internet    | <------------ IP -----> [ internet ] <----------- IP ---------> | internet    |
 | link        | <-> [ link ] <--------> [ link     ] <---------> [ link ] <---> | link        |
 +-------------+                                                                 +-------------+
        frame 1: PC -> router (MAC)              frame 2: router -> server (MAC)
```

## কোড উদাহরণ

আগে হাতে হিসাব: একটা লাইনের কতটুকু কাজের ডেটা বহন করে? একটা frame-এ সবচেয়ে বড় যে packet ধরে তার সাইজকে বলে **MTU**; Ethernet-এ তা
সাধারণত 1500 byte।

```text
 1. room for data in one packet   1500 - 20 (IP) - 20 (TCP)              = 1460 bytes
 2. frame                         1500 + 14 + 4                          = 1518 bytes
 3. efficiency                    1460 / 1518                            = 96.2 %
 4. a 10,000 byte message         10000 / 1460 = 6.85, rounded up        = 7 packets
```

(TCP প্রায়ই কিছু option যোগ করে, তাতে প্রতি packet-এ আরও কয়েক byte যায়। আমরা সবচেয়ে ছোট header ধরে হিসাব করছি।)

এবার মূল ধারণাটা পাইথনে। প্রতিটি স্তর হলো তার ওপরের স্তরের ডেটাকে ঘিরে থাকা একটা dictionary, আর প্রতিটিতে একটা field আছে যা বলে
ভেতরে কী আছে:

```python
def send(message):
    segment = {"to_port": 80, "data": message}
    packet = {"to_ip": "192.168.1.20", "protocol": "TCP", "data": segment}
    return {"to_mac": "02:00:00:00:00:20", "type": "IPv4", "data": packet}

def receive(frame, my_mac, my_ip, programs):
    if frame["to_mac"] != my_mac:
        return "link: not my MAC address, ignored"
    packet = frame["data"]
    if packet["to_ip"] != my_ip:
        return "internet: not my IP address, dropped"
    segment = packet["data"]
    if segment["to_port"] not in programs:
        return f"transport: nobody listens on port {segment['to_port']}"
    program = programs[segment["to_port"]]
    return f"application: {program} gets {segment['data']!r}"

frame = send("GET /cart")
print(receive(frame, "02:00:00:00:00:20", "192.168.1.20", {80: "web server"}))
print(receive(frame, "02:00:00:00:00:99", "192.168.1.99", {80: "web server"}))
print(receive(frame, "02:00:00:00:00:20", "192.168.1.77", {80: "web server"}))
print(receive(frame, "02:00:00:00:00:20", "192.168.1.20", {5432: "database"}))
```

আউটপুট:

```text
application: web server gets 'GET /cart'
link: not my MAC address, ignored
internet: not my IP address, dropped
transport: nobody listens on port 80
```

## ধাপে ধাপে বিশ্লেষণ

1. `send` শুরু করে message দিয়ে, তারপর সেটিকে তিনবার মোড়ায়। ভেরিয়েবলের নামগুলোই data unit-গুলোর নাম।
2. `send`-এর শেষ লাইন বানায় সবচেয়ে বাইরের অংশ, frame। তারে এই অংশটাই আগে পৌঁছায়।
3. `receive` যাচাই করে বাইরে থেকে ভেতরে। প্রতিটি স্তরের নিজের address আছে: আগে MAC, তারপর IP, তারপর port।
4. দ্বিতীয় call-এ অন্য একটা কম্পিউটার frame-টা দেখছে। সে প্রথম প্রশ্নেই থেমে যায়, ভেতরে কী ছিল তা জানতেই পারে না।
5. তৃতীয় call-এ MAC address ঠিক, কিন্তু IP address ঠিক নয়। Router হলে এখন packet-টা সামনে পাঠাত, সাধারণ কম্পিউটার ফেলে দেয়।
6. চতুর্থ call-এ layer 3 পর্যন্ত সব ঠিক, কিন্তু port 80-তে কোনো প্রোগ্রাম অপেক্ষা করছে না। ব্যবহারকারী দেখেন "connection refused"।
7. চারটি ফলাফলের প্রতিটি বলে দেয় যাত্রা কোন স্তরে শেষ হয়েছে। Troubleshooting-এ ঠিক এই প্রশ্নগুলোই করা হয়।

আসল Linux কম্পিউটারে একই ক্রম, নিচ থেকে ওপরে (নামগুলো উদাহরণ):

```bash norun
ip link show eth0          # layer 1-2: is the interface up?
ping -c 2 192.168.1.1      # layer 3: do I reach my router?
ping -c 2 203.0.113.10     # layer 3: do I reach another network?
dig shop.example.com       # layer 7: does the name become an address?
curl -I http://shop.example.com   # layers 4-7: does the program answer?
```

## আরেকটি উদাহরণ

Packet-এর কোন কোন অংশ পুরো যাত্রা টিকে থাকে? আমরা একটা packet-কে দুটি router পার করাব আর প্রতিটি link-এ তারে কী থাকে তা লিখে রাখব।

```python
def forward(frame, router_mac, next_mac):
    """A router removes the frame, reduces the TTL and builds a new frame."""
    packet = dict(frame["packet"])
    packet["ttl"] -= 1
    if packet["ttl"] == 0:
        return None
    return {"src": router_mac, "dst": next_mac, "packet": packet}

def show(link, frame):
    p = frame["packet"]
    print(f"{link:8} MAC {frame['src']} -> {frame['dst']}   IP {p['src']} -> {p['dst']}   TTL {p['ttl']}")

packet = {"src": "192.168.1.10", "dst": "192.168.9.20", "ttl": 64}
frame = {"src": "PC", "dst": "R1", "packet": packet}
show("link 1", frame)
frame = forward(frame, "R1", "R2")
show("link 2", frame)
frame = forward(frame, "R2", "SRV")
show("link 3", frame)

packet = {"src": "192.168.1.10", "dst": "192.168.9.20", "ttl": 1}
print("TTL 1 at the first router:", forward({"src": "PC", "dst": "R1", "packet": packet}, "R1", "R2"))
```

এখানে নতুন কী:

* Frame বাঁচে শুধু একটা link পর্যন্ত। Link 2-তে লেখা `MAC R1 -> R2`, সেখানে PC-ও নেই, সার্ভারও নেই। (আসল MAC address-এর বদলে আমরা
  নাম লিখেছি।)
* IP address তিনটি link-এই `192.168.1.10 -> 192.168.9.20`, কারণ এগুলো যাত্রার দুই প্রান্তের নাম।
* **TTL** (time to live) এখানে 64 থেকে শুরু, আর দেখা যায় `TTL 64`, `TTL 63`, `TTL 62`। প্রতিটি router এক করে কমায়।
* TTL 0 হয়ে গেলে packet ফেলে দেওয়া হয়, তাই শেষ লাইনে আসে `TTL 1 at the first router: None`। এর ফলে পথ হারানো packet অনন্তকাল
  ঘুরতে পারে না।

## সাধারণ ভুলগুলো

* **কাজ না জেনে শুধু নাম মুখস্থ করা।** "Layer 3 = network" জেনে লাভ সামান্য। "Layer 3 অন্য নেটওয়ার্কে যাওয়ার পথ খোঁজে, router এটা
  পড়ে" - এটা জানলে আসল ত্রুটির সময় কাজে লাগে।
* **OSI ওপর থেকে গোনা।** Layer 1 হলো তার, layer 7 হলো application।
* **সবকিছুকেই "packet" বলা।** আড্ডায় চলে। কিন্তু পরীক্ষায় বা bug report-এ frame, packet আর segment আলাদা জিনিস।
* **সার্ভার আপনার MAC address দেখতে পাবে ভাবা।** সে দেখে শেষ router-এর MAC address। আপনারটা কখনো আপনার LAN-এর বাইরে যায়নি।
* **Layer 7 থেকে শুরু করা।** ব্রাউজার নতুন করে install করলে ঢিলা তার ঠিক হয় না। নিচ থেকে ওপরে যান, অথবা মাঝখান থেকে একটা ping
  দিয়ে শুরু করে ঠিক করুন কোন দিকে যাবেন।
* **Ping ব্যর্থ হলেই বড় সিদ্ধান্তে আসা।** কিছু সিস্টেম ইচ্ছা করেই ping-এর উত্তর দেয় না। সফল ping কিছু একটা প্রমাণ করে, ব্যর্থ ping শুধু
  একটা ইঙ্গিত।

## নিজে চেষ্টা করুন

1. 1000 byte-এর একটি message একটাই TCP segment-এ Ethernet দিয়ে যাচ্ছে। Segment, packet আর frame কত বড়?
   *Expected:* 1020, 1040 আর 1058 byte।
2. MTU 1500 হলে 50,000 byte-এর একটি ছবির জন্য কয়টি packet লাগে, আর শেষ packet-এ ছবির কত byte থাকে?
   *Expected:* 50000 / 1460 = 34.2, তাই 35টি packet; শেষটিতে থাকে 50000 - 34 x 1460 = 360 byte।
3. প্রথম প্রোগ্রামে `send`-এর `to_port` বদলে 8080 করুন, তারপর `{80: "web server"}` প্রোগ্রামসহ `receive` call করুন।
   *Expected:* `transport: nobody listens on port 8080`।

প্রতিটি সংখ্যা বা বার্তা কোন স্তরের, তা মুখে বলে বলে অভ্যাস করুন।

## ছোট অ্যাসাইনমেন্ট

নিজের অভিজ্ঞতা থেকে বা বানিয়ে পাঁচটি অভিযোগ জোগাড় করুন, যেমন "Wi-Fi চিহ্নে ক্রস দেখাচ্ছে", "শুধু একটা ওয়েবসাইট খুলছে না" বা "router-এ
ping যায়, ইন্টারনেটে যায় না"। প্রতিটির জন্য একটা সারি লিখুন: সবচেয়ে ওপরের কোন স্তর পর্যন্ত নিশ্চিতভাবে ঠিক আছে, কোন স্তরকে সন্দেহ
করছেন, কোন একটা পরীক্ষায় তা নিশ্চিত হবে, আর কে বা কোন কোম্পানি সেটা সারাবে। তারপর পাঁচটি পরীক্ষাকে সাজান যে ক্রমে আপনি করতেন, আর দুই
বাক্যে সেই ক্রমের কারণ বোঝান।

## সারসংক্ষেপ

* স্তর যোগাযোগকে ছোট ছোট কাজে ভাগ করে। প্রতিটি স্তর নিচেরটাকে ব্যবহার করে আর ওপরেরটাকে সেবা দেয়।
* OSI-র সাত স্তর আমাদের দেয় শব্দভাণ্ডার। TCP/IP-র চার স্তর আসল protocol-গুলোর বর্ণনা।
* Data unit: message, segment, packet, frame, bit। প্রতিটি স্তর নিজের header যোগ করে, প্রাপক উল্টো ক্রমে সেগুলো খোলে।
* Switch পড়ে layer 2, router পড়ে layer 3 পর্যন্ত, দুই প্রান্তের কম্পিউটার পড়ে সবটা।
* MAC address প্রতিটি link-এ বদলায়। NAT না থাকলে IP address একই থাকে, আর প্রতি router-এ TTL এক কমে।
* Header-ও জায়গা নেয়: MTU 1500 হলে একটা TCP packet বড়জোর 1460 byte ডেটা বইতে পারে।
* এরপর আপনি frame-টাই খুলে দেখবেন, আর দেখবেন switch কীভাবে শেখে।
