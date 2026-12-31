---
title: "TCP, UDP ও Socket"
objectives:
  - "Port কী তা ব্যাখ্যা করা, আর সার্ভারের একটিমাত্র port কীভাবে একসাথে হাজার হাজার connection ধরে রাখে তা বোঝানো।"
  - "Handshake, ডেটা পাঠানো আর হারানো একটি segment - এই পুরো পথে sequence ও acknowledgement number হিসাব করা।"
  - "Flow control আর congestion control আলাদা করা, এবং একটি window সর্বোচ্চ কত গতি দিতে পারে তা হিসাব করা।"
  - "TCP আর UDP-র মধ্যে বেছে নেওয়া, আর TCP-কে byte-এর স্রোত ধরে socket কোড লেখা।"
quiz:
  - question: "একটি client SEQ 4000 দিয়ে handshake শুরু করল। সার্ভার SYN-ACK-এ কোন acknowledgement number ফেরত দেবে?"
    options:
      - "4000"
      - "4001"
      - "5000"
      - "1"
    explanation: "ACK number বলে এরপর কোন byte চাই। SYN নিজেই একটি byte হিসেবে গোনা হয়, তাই 4000-এর পরে 4001।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Sequence number গোনে byte, packet নয়। আগের segment যেখানে শেষ, পরেরটা সেখান থেকেই শুরু।"
  - question: "একটি web server port 443-এ listen করছে। একই port-এ 5,000 client একসাথে যুক্ত থাকে কীভাবে?"
    options:
      - "সার্ভার প্রতিটি client-এর জন্য নতুন একটি listening port খোলে"
      - "Client-রা পালা করে আসে, তাই এক মুহূর্তে একজনই যুক্ত থাকে"
      - "এদের জন্য operating system 65535-এর ওপরের port ব্যবহার করে"
      - "একটি connection চেনা যায় দুটি address আর দুটি port মিলিয়ে, আর এই সমন্বয় প্রতিটি client-এর জন্য আলাদা"
    explanation: "Source address, source port, destination address আর destination port মিলে (protocol-সহ) একটি connection চেনায়। সার্ভারের দিকটা সবগুলোতেই এক হতে পারে।"
  - question: "আপনার প্রোগ্রাম দুবার sendall() কল করে, প্রতিবার 100 byte। অন্য পাশ একবার recv(4096) কল করে। সে কী পেতে পারে?"
    options:
      - "1 থেকে 200 byte-এর যেকোনো পরিমাণ, কারণ TCP বার্তার সীমানা ধরে রাখে না"
      - "সবসময় ঠিক 100 byte, কারণ প্রতিটি কল একটি বার্তা"
      - "সবসময় ঠিক 200 byte"
      - "4096 byte, বাকিটা শূন্য দিয়ে ভরা"
    explanation: "TCP দেয় ঠিক ক্রমে সাজানো byte-এর একটি স্রোত। বার্তা কোথায় শেষ তা প্রোগ্রামকেই চিহ্নিত করতে হয়, যেমন সামনে দৈর্ঘ্য লিখে বা newline দিয়ে।"
  - question: "বড় একটি ফাইল ডাউনলোড করছে পুরোনো একটি ফোন, যে ডেটা দ্রুত জমা রাখতে পারে না। ফোনটির কথা ভেবে প্রেরককে ধীর করে কোন ব্যবস্থা?"
    options:
      - "cwnd দিয়ে congestion control"
      - "Three-way handshake"
      - "Receive window দিয়ে flow control"
      - "Checksum"
    explanation: "প্রাপক প্রতিটি ACK-এ জানায় তার আর কত জায়গা বাকি (window)। Congestion control বাঁচায় মাঝখানের নেটওয়ার্ককে, প্রাপককে নয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "150 আসেনি, তাই ACK দুবার 150-তেই আটকে থাকে। এই সরল প্রাপক আগেভাগে আসা segment জমিয়ে রাখে না। 150 আসার পর সে পৌঁছায় মাত্র 200-তে, পরের ডেটা আবার পাঠাতে হবে। আসল TCP সাধারণত সেগুলো রেখে দেয়।"
  - question: "শুধু UDP সবচেয়ে মানানসই কোন কাজে?"
    options:
      - "সফটওয়্যার আপডেট ডাউনলোড করা"
      - "দুটি ব্যাংকের মধ্যে টাকা পাঠানো"
      - "দ্রুতগতির একটি গেমে খেলোয়াড়দের এখনকার অবস্থান সেকেন্ডে 30 বার পাঠানো"
      - "একটি ডেটাবেস synchronise করা"
    explanation: "হারানো একটি অবস্থানের 33 ms পর আর কোনো দাম নেই, কারণ নতুনটা এসে গেছে। আবার পাঠানোর অপেক্ষা করা ওই ফাঁকটুকুর চেয়েও খারাপ। বাকি কাজগুলোতে প্রতিটি byte দরকার।"
exercise:
  prompt: >
    একটি ডাউনলোড 65,535 byte-এর window ব্যবহার করে, আর একবার যাওয়া-আসায় (round trip) লাগে 80 ms। প্রতি round trip-এ সর্বোচ্চ একটি window পাঠানো যায়।
    প্রোগ্রামটির প্রিন্ট করার কথা সর্বোচ্চ সম্ভব গতি, megabit per second-এ, দুই দশমিক ঘরে। কিন্তু এটি bit-এর বদলে byte হিসাব করে, আর
    মিলিসেকেন্ডকে সেকেন্ড ধরে নেয়। এমনভাবে ঠিক করুন যেন `6.55` প্রিন্ট হয়।
  hint: এক byte-এ 8 bit, আর 80 ms মানে 80 / 1000 সেকেন্ড।
---

## কেন এটা গুরুত্বপূর্ণ

IP যথাসাধ্য চেষ্টা করে, কিন্তু কোনো কথা দেয় না। Packet হারাতে পারে, দুবার আসতে পারে, পরেরটা আগেরটাকে পেছনে ফেলে দিতে পারে। তবু 4 GB-র
একটি ফাইল একটাও ভুল byte ছাড়া পৌঁছায়, আর packet হারালেও ভিডিও কল চলতে থাকে। এই তফাত গড়ে দেয় IP-র ঠিক ওপরের স্তরটা: **TCP** আর
**UDP**।

প্রত্যেক backend ডেভেলপারকে এই স্তরের মুখোমুখি হতে হয়। "Connection refused" নাকি "timed out"? লাইন দ্রুত, তবু সিঙ্গাপুরে ফাইল যেতে এত
সময় লাগে কেন? সার্ভার অর্ধেক JSON পাচ্ছে কেন? এই লেসনের পর তিনটিরই উত্তর দিতে পারবেন।

## সহজ ব্যাখ্যা

**Port।** IP address পৌঁছে দেয় মেশিনে, port পৌঁছে দেয় প্রোগ্রামে। Port হলো 16 bit-এর সংখ্যা। IANA এগুলোকে ভাগ করেছে system port
(0-1023, যেমন 22, 53 আর 443), user port (1024-49151) আর dynamic port-এ (49152-65535)। Client সাধারণত operating system-এর কাছ
থেকে ওপরের দিকের খালি একটি port পায়। একটি connection-এর পরিচয় পাঁচটি মানে: protocol, source address, source port, destination
address, destination port। তাই একটা ল্যাপটপ একই সার্ভারে দশটা ট্যাব খুলতে পারে।

**UDP** packet-এ যোগ করে মাত্র 8 byte: দুটি port, একটি দৈর্ঘ্য আর একটি checksum। কোনো connection নেই, আবার পাঠানো নেই, ক্রমও নেই। এটি
দ্রুত আর সরল, তবে হারানো ডেটা সামলানোর দায়িত্ব অ্যাপ্লিকেশনের।

**TCP** অনির্ভরযোগ্য packet দিয়ে নির্ভরযোগ্য connection গড়ে তোলে। এর পেছনে পাঁচটি ধারণা:

1. **Handshake।** দুই পক্ষ শুরুর সংখ্যা নিয়ে একমত হয়: SYN, SYN-ACK, ACK।
2. **Sequence number।** প্রতিটি *byte*-এর একটি নম্বর আছে। তাই প্রাপক ডেটা সাজাতে পারে আর ফাঁক টের পায়।
3. **Acknowledgement।** ACK number বলে, "এই নম্বরের আগের সব পেয়েছি, এবার এটা পাঠাও"।
4. **Retransmission।** যার স্বীকৃতি আসেনি তা আবার পাঠানো হয়: হয় timer শেষ হলে, নয়তো তারও আগে, তিনটি duplicate ACK পেলে।
5. **Window।** স্বীকৃতি না আসা ডেটা একসাথে কতটুকু পথে থাকতে পারবে, তার একটা সীমা আছে।

**হাতে হিসাব করুন।** Client শুরু করে 1000 দিয়ে, সার্ভার 5000 দিয়ে। SYN এক byte হিসেবে গোনা হয়। Client 300 byte-এর একটি রিকোয়েস্ট
পাঠায়, আর সার্ভার উত্তর দেয় 2000 byte, সর্বোচ্চ 1460 byte-এর দুটি segment-এ:

```text
 client -> server   SYN          seq 1000
 server -> client   SYN-ACK      seq 5000   ack 1001      (1000 + 1)
 client -> server   ACK          seq 1001   ack 5001      (5000 + 1)
 client -> server   300 bytes    seq 1001   ack 5001
 server -> client   ACK          seq 5001   ack 1301      (1001 + 300)
 server -> client   1460 bytes   seq 5001   ack 1301
 server -> client    540 bytes   seq 6461   ack 1301      (5001 + 1460)
 client -> server   ACK          seq 1301   ack 7001      (6461 + 540)
```

**দুটি window, দুটি কারণ।** *Receive window* প্রাপককে বাঁচায়: "আমার কাছে এত byte-এর জায়গা আছে"। এটাই **flow control**। *Congestion
window* বাঁচায় নেটওয়ার্ককে: প্রেরক সাবধানে শুরু করে, দ্রুত বাড়ায় (slow start), তারপর ধীরে বাড়ায়, আর packet হারাতে থাকলে গতি কমায়।
এটা **congestion control**। দুটির মধ্যে যেটা ছোট, সেটাই চলে।

**গতির সীমা বেঁধে দেয় window।** একবার যাওয়া-আসায় সর্বোচ্চ এক window ডেটা পাঠানো যায়। 65,535 byte আর 80 ms ধরলে:

```text
 65,535 bytes x 8       = 524,280 bits per round trip
 524,280 bits / 0.080 s = 6,553,500 bit/s = about 6.55 Mbit/s     even on a 1 Gbit/s line
 needed for 100 Mbit/s: 100,000,000 x 0.080 / 8 = 1,000,000 bytes on the way
```

Header-এ window ঘরটি 16 bit-এর, তাই এর সর্বোচ্চ মান 65,535। Handshake-এর সময় ঠিক হওয়া *window scale* option এটাকে গুণ করে বাড়ায়, আর
আধুনিক সিস্টেমে এটি default হিসেবেই চালু থাকে।

**বন্ধ করা।** যার আর কিছু বলার নেই সে FIN পাঠায়, দুই পক্ষই আলাদাভাবে। যে আগে বন্ধ করে, সে কিছুক্ষণ TIME-WAIT অবস্থায় অপেক্ষা করে, যাতে দেরিতে
আসা packet নতুন কোনো connection-এ ঢুকে না পড়ে। RST একটি connection সাথে সাথেই শেষ করে দেয়।

## বাস্তব জীবনের উপমা

UDP হলো কমলাপুর স্টেশনের মাইকের ঘোষণা। ঠিক তখন ট্রেন গেলে একটা শব্দ শুনতে পেলেন না, কেউ আবার বলবেও না। ঘোষণার জন্য এটুকুই যথেষ্ট।

TCP হলো ফোনে সাবধানে লম্বা একটা account number বলা। আগে: "শুনতে পাচ্ছেন?", "পাচ্ছি, আপনি আমাকে পাচ্ছেন?", "হ্যাঁ।" তারপর আপনি ভাগ ভাগ করে
বলেন, আর ওপাশ থেকে শোনা যায় "অষ্টম অঙ্ক পর্যন্ত পেয়েছি"। একই কথা তিনবার শুনলে বুঝবেন নবমটা হারিয়ে গেছে। তিনি যদি বলেন "একটু আস্তে, আমার
কলম ধীর", সেটা flow control। আর লাইনে খসখস শুনে আপনি নিজেই ধীরে বললে, সেটা congestion control।

## ছবিতে ব্যাখ্যা

```text
 sender                                         receiver
   |  seq 1001  6 bytes "Hello "   ------------>  |  1006 পর্যন্ত সব পেয়েছে
   |  <------------------------------- ack 1007   |
   |  seq 1007  5 bytes "from "    ----X  হারাল   |
   |  seq 1012  6 bytes "Bogura"   ------------>  |  ফাঁক! "Bogura" রেখে দিল, এখনও 1007 চাই
   |  <------------------------------- ack 1007   |  duplicate ACK
   |  seq 1018  1 byte  "!"        ------------>  |  "!" রেখে দিল
   |  <------------------------------- ack 1007   |  duplicate ACK
   |  seq 1007  5 bytes "from "    ------------>  |  ফাঁক ভরল, সব ঠিক ক্রমে পৌঁছাল
   |  <------------------------------- ack 1019   |
```

## কোড উদাহরণ

প্রাপকের দিকটা প্রোগ্রাম হিসেবে: এটি সাজায়, আগেভাগে আসা segment রেখে দেয়, duplicate বাদ দেয় আর ACK হিসাব করে।

```python
def receive(segments, expected):
    early = {}
    text = ""
    for seq, data in segments:
        if seq >= expected:
            early[seq] = data
        while expected in early:
            piece = early.pop(expected)
            text += piece
            expected += len(piece)
        print(f"seq {seq} {data!r:<9} -> ack {expected}  waiting: {sorted(early)}")
    return text

arrived = [
    (1001, "Hello "),
    (1012, "Bogura"),      # 1007 was lost on the way
    (1018, "!"),
    (1007, "from "),       # sent again
    (1001, "Hello "),      # a late duplicate
]
print("application reads:", receive(arrived, 1001))
```

আউটপুট:

```text
seq 1001 'Hello '  -> ack 1007  waiting: []
seq 1012 'Bogura'  -> ack 1007  waiting: [1012]
seq 1018 '!'       -> ack 1007  waiting: [1012, 1018]
seq 1007 'from '   -> ack 1019  waiting: []
seq 1001 'Hello '  -> ack 1019  waiting: []
application reads: Hello from Bogura!
```

## ধাপে ধাপে বিশ্লেষণ

1. `expected` হলো পরের যে byte-টি এখনও আসেনি তার নম্বর। এটাই ঠিক ACK number।
2. `seq >= expected` হলে segment-টি নতুন, তাই `early`-তে ঢোকে। দেরিতে আসা duplicate 1001 এর চেয়ে ছোট, তাই বাদ পড়ে।
3. ফাঁক ছাড়া এখন যা যা বসে, `while` লুপ সব পৌঁছে দেয়। 1007 আসামাত্র "from ", "Bogura" আর "!" একসাথে চলে যায়।
4. 2 আর 3 নম্বর লাইনে `ack 1007` আবার এসেছে। আসল প্রেরকের কাছে এগুলো duplicate ACK। এমন তিনটি পেলে সে timer-এর অপেক্ষা না করেই হারানো
   segment আবার পাঠায় (*fast retransmit*)।
5. অ্যাপ্লিকেশন দেখে একটা পরিষ্কার লেখা। মাঝে যে ফাঁক ছিল তা সে জানতেই পারে না, শুধু একটু অপেক্ষা করতে হয়েছে।

এই অপেক্ষার একটা নাম আছে: **head-of-line blocking**। "Bogura" এসে বসে ছিল, তবু দেওয়া যাচ্ছিল না। HTTP/2-তে এর সাথে আবার দেখা হবে।

আসল প্রোগ্রামে আপনি byte গোনেন না। **Socket** ব্যবহার করেন, বাকিটা operating system করে:

```python norun
import socket

with socket.create_connection(("shop.example.com", 7000), timeout=5) as conn:   # handshake happens here
    conn.sendall(b"PRICE 4711\n")
    answer = b""
    while not answer.endswith(b"\n"):        # one recv() may return only a part
        part = conn.recv(4096)
        if not part:                         # b"" means: the other side has closed
            break
        answer += part
print(answer.decode())
```

## আরেকটি উদাহরণ

একটা ফাইল যেতে আসলে কত সময় লাগে? TCP ছোট করে শুরু করে। আমরা 500টি segment পাঠাব: শুরু 10 দিয়ে (RFC 6928-এর শুরুর মান), প্রতি round
trip-এ দ্বিগুণ, 64-এর threshold পর্যন্ত, তারপর প্রতি round trip-এ এক করে বাড়বে। দ্বিতীয় একটা সীমা বসায় প্রাপকের window।

```python
def round_trips(segments, receive_window, threshold=64):
    window = 10
    sent = 0
    trips = 0
    while sent < segments:
        sent += min(window, receive_window)
        trips += 1
        if window < threshold:
            window = min(window * 2, threshold)     # slow start
        else:
            window += 1                             # congestion avoidance
    return trips

for receive_window in (1000, 50):
    trips = round_trips(500, receive_window)
    for rtt_ms in (5, 80):
        print(f"receive window {receive_window:>4}, rtt {rtt_ms:>2} ms: {trips} round trips, {trips * rtt_ms} ms")
```

এখানে নতুন যা আছে:

* `min(window, receive_window)` ওপরের সেই নিয়মটাই: ছোট window-ই ঠিক করে দেয়।
* Receive window বড় হলে রাউন্ডগুলো হয় 10, 20, 40, 64, 65, 66 এভাবে। যোগফল 500 ছাড়ায় 10 নম্বর রাউন্ডে। Window মাত্র 50 segment হলে লাগে
  12 রাউন্ড।
* লাইনের গতির চেয়ে দূরত্বের প্রভাব বেশি: 10টি round trip দেশের ভেতরে `50 ms`, আর প্রতি round trip 80 ms হলে `800 ms`। এজন্যই কনটেন্ট
  ব্যবহারকারীর কাছাকাছি রাখা হয়, আর একই connection বারবার ব্যবহার করা হয়।
* এই মডেলে packet হারানো ধরা হয়নি। হারালে প্রেরক window ছোট করে ফেলে। কতটা, আর আবার কীভাবে বাড়ে, তা algorithm-এর ওপর নির্ভর করে। আজকাল
  অনেক সিস্টেম CUBIC ব্যবহার করে।

## সাধারণ ভুলগুলো

* **"একটা send মানে একটা recv।"** নিজের মেশিনে ছোট বার্তায় এটা চলে, production-এ গিয়ে ভাঙে। বার্তার শেষ চিহ্নিত করুন দৈর্ঘ্য বা
  separator দিয়ে, আর পড়ুন লুপের ভেতরে।
* **Refused আর timeout গুলিয়ে ফেলা।** *Refused* মানে মেশিন RST দিয়ে উত্তর দিয়েছে: ওই port-এ কেউ listen করছে না। *Timeout* মানে কোনো
  উত্তরই আসেনি: প্রায়ই packet ফেলে দেওয়া firewall, ভুল address, বা ফেরার route নেই।
* **দুটি window গুলিয়ে ফেলা।** Flow control প্রাপকের জন্য, congestion control নেটওয়ার্কের জন্য।
* **"UDP সবসময় দ্রুত।"** এতে handshake আর অপেক্ষা বাঁচে, দূরত্ব কমে না। সব ডেটাই দরকার হলে আবার পাঠানোর ব্যবস্থা নিজেকে বানাতে হয়। HTTP/3-এর
  ভিত্তি QUIC ঠিক এটাই করে, UDP-র ওপরে।
* **Client-এ timeout না রাখা।** তাহলে প্রোগ্রাম বন্ধ হয়ে যাওয়া সার্ভারের জন্য অনেকক্ষণ বসে থাকতে পারে।
* **"ACK এসেছে মানে কাজ হয়ে গেছে।"** এটা শুধু বলে byte-গুলো অন্য পাশের operating system-এ পৌঁছেছে। প্রোগ্রাম অর্ডারটা জমা রাখল কি না, তা
  জানাতে পারে শুধু প্রোগ্রামের নিজের উত্তর।

## নিজে চেষ্টা করুন

1. **হাতে-কলমে।** Client SEQ 7000, সার্ভার SEQ 200। Handshake-এর পর client পাঠাল 80 byte, তারপর 120 byte। এরপর সার্ভারের ACK number কত?
   *প্রত্যাশিত:* `7201`।
2. **আরেকটা হারানো।** প্রথম প্রোগ্রামে `arrived` থেকে আবার পাঠানো 1007-এর লাইনটি মুছে দিন। *প্রত্যাশিত:* শেষ লাইন
   `application reads: Hello `, যদিও "Bogura!" পৌঁছেছিল।
3. **অজানা window।** Round trip 120 ms হলে 50 Mbit/s পেতে কত byte-এর window লাগবে? *প্রত্যাশিত:* `750000`।

তৃতীয়টায় প্রতিটি সংখ্যার পাশে একক লিখুন। এখানে বেশিরভাগ ভুল হয় 8 দিয়ে গুণ বা ভাগ করতে ভুলে গেলে।

## ছোট অ্যাসাইনমেন্ট

নিজের কম্পিউটারের জন্য দুটি ছোট প্রোগ্রাম লিখুন: `127.0.0.1`-এ port 7000-এ একটি সার্ভার, আর একটি client।

1. Client `ADD 20 22`-এর মতো লাইন পাঠায়। সার্ভার ফলাফল আর একটি newline দিয়ে উত্তর দেয়।
2. Client-কে দিয়ে একটিমাত্র `sendall`-এ তিনটি কমান্ড পাঠান। সার্ভারকে তিনটিরই উত্তর দিতে হবে।
3. সার্ভার বন্ধ রেখে client চালান, error message-টা লিখে রাখুন। তারপর আপনার নেটওয়ার্কে কোনো ডিভাইসের নেই এমন একটি address দিন, timeout
   3 সেকেন্ড। দুটি error-এর তফাত এক বাক্য করে বোঝান।
4. কোনটিতে TCP আর কোনটিতে UDP নেবেন, কারণসহ ঠিক করুন: চ্যাট, প্রতি সেকেন্ডে রিপোর্ট পাঠানো তাপমাত্রার সেন্সর, ভয়েস কল, পরীক্ষার খাতা আপলোড।

## সারসংক্ষেপ

* Port চেনায় প্রোগ্রামকে। দুটি address, দুটি port আর protocol মিলে চেনায় connection-কে।
* UDP আলাদা আলাদা packet পাঠায়, কোনো নিশ্চয়তা ছাড়া। TCP দেয় পুরো byte-এর স্রোত, ঠিক ক্রমে।
* ACK number হলো পরের যে byte চাই তার নম্বর। SYN আর FIN প্রতিটি এক হিসেবে গোনা হয়।
* Flow control প্রাপককে বাঁচায়, congestion control নেটওয়ার্ককে, আর window ভাগ round trip time গতির সীমা ঠিক করে।
* TCP বার্তা চেনে না। বার্তা কোথায় শেষ, তা আপনার প্রোগ্রামকেই চিহ্নিত করতে হবে।
* এরপর দেখবেন `example.com`-এর মতো নাম কীভাবে socket-এর দরকারি address হয়ে যায়: DNS।
