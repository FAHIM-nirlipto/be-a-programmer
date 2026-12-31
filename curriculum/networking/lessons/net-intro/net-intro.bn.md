---
title: "কম্পিউটার নেটওয়ার্ক কী?"
objectives:
  - "আকার, মালিকানা আর প্রযুক্তি দেখে LAN, MAN ও WAN আলাদা করা।"
  - "খরচ আর কোনটা নষ্ট হলে কী হয় - এই দুই দিক থেকে star, ring, bus ও mesh topology তুলনা করা।"
  - "switch, router, access point আর modem বা ONU কোনটা কী কাজ করে তা বলা।"
  - "দূরত্ব ও গতি অনুযায়ী তামার তার, fibre আর তারবিহীন সংযোগের মধ্যে বেছে নেওয়া।"
  - "সাইজ, bandwidth ও দূরত্ব থেকে ডেটা পাঠাতে কত সময় লাগবে তা হিসাব করা।"
quiz:
  - question: "আপনার ইন্টারনেট প্ল্যান \"100 Mbit/s\"। প্রতি সেকেন্ডে সর্বোচ্চ কত megabyte ডাউনলোড আশা করতে পারেন?"
    options: ["100 MB/s", "800 MB/s", "12.5 MB/s", "1 MB/s"]
    explanation: "লাইনের গতি গোনা হয় bit-এ, আর ফাইল byte-এ। 1 byte = 8 bit, তাই 100 / 8 = 12.5 MB/s। header-এর কারণে আসল সংখ্যাটা আরেকটু কম হয়।"
  - question: "Full mesh-এ প্রতিটি ডিভাইস বাকি সব ডিভাইসের সাথে সরাসরি যুক্ত। 6টি ডিভাইসের জন্য এটি কী প্রিন্ট করে?"
    explanation: "6টি ডিভাইসের প্রতিটির সঙ্গী 5টি, মানে 30। কিন্তু প্রতিটি তার দুই প্রান্ত থেকে দুবার গোনা হয়েছে, তাই তার আসলে 15টি।"
  - question: "একটি switch দিয়ে বানানো star নেটওয়ার্কে একটি PC-র তার কেটে গেল। কী হবে?"
    options:
      - "শুধু ওই PC-টি নেটওয়ার্ক হারাবে"
      - "পুরো নেটওয়ার্ক থেমে যাবে"
      - "পাশের দুটি PC-ও নেটওয়ার্ক হারাবে"
      - "কিছুই হবে না, অন্য তারগুলো কাজ চালিয়ে নেবে"
    explanation: "প্রতিটি PC-র switch পর্যন্ত নিজের তার আছে। Star-এর দুর্বল জায়গা মাঝখানের switch, একটা তার নয়।"
  - question: "আপনার বাসার নেটওয়ার্ক আর provider-এর নেটওয়ার্কের মধ্যে packet আনা-নেওয়া করে কোন ডিভাইস?"
    options: ["Switch", "Network card", "Access point", "Router"]
    explanation: "Router আলাদা আলাদা নেটওয়ার্ককে জোড়া দেয়। Switch আর access point জোড়া দেয় একই নেটওয়ার্কের ডিভাইসগুলোকে। বাসার বাক্সটিতে অনেক সময় তিনটিই একসাথে থাকে।"
  - question: "Fibre-এ সিগন্যাল প্রতি সেকেন্ডে প্রায় 200,000 km যায়। 4,000 km তারের জন্য এটি কী প্রিন্ট করে?"
    explanation: "4000 / 200000 হলো 0.02 s, মানে 20 ms। উত্তরটাকেও ফিরে আসতে হয়, তাই যে প্ল্যানই নিন, round trip-এ অন্তত 40 ms লাগবে।"
  - question: "একটি video call-এ ছবি পরিষ্কার, কিন্তু সবাই বারবার একে অপরের কথার ওপর কথা বলে ফেলছেন, কারণ প্রতিটি উত্তর দেরিতে আসছে। সমস্যাটা সম্ভবত কী?"
    options:
      - "Bandwidth খুব কম"
      - "Latency খুব বেশি"
      - "হার্ডডিস্ক ভরে গেছে"
      - "নেটওয়ার্কটি একটি LAN"
    explanation: "ছবি পরিষ্কার মানে প্রতি সেকেন্ডে যথেষ্ট ডেটা আসছে। উত্তর দেরিতে আসাটা delay, অর্থাৎ latency।"
  - question: "একটি ব্যাংক বিভিন্ন জেলার 40টি শাখাকে operator-এর কাছ থেকে ভাড়া নেওয়া লাইন দিয়ে যুক্ত করেছে। এই নেটওয়ার্ককে কী বলে?"
    options: ["LAN", "PAN", "WAN", "Bus"]
    explanation: "এটি বড় এলাকা জুড়ে আছে আর লাইনগুলো অন্যের - WAN-এর দুটি চেনা লক্ষণ। প্রতিটি শাখার ভেতরে আবার একটি করে LAN আছে।"
exercise:
  prompt: >
    30 Mbit/s লাইনে 150 MB-এর একটি ফাইল ডাউনলোড হচ্ছে। প্রোগ্রামটি megabyte-কে সরাসরি megabit দিয়ে ভাগ করে 5 সেকেন্ডের আশ্বাস দিচ্ছে।
    হিসাবটা ঠিক করুন যাতে আসল সময়টা প্রিন্ট হয়।
  hint: "দুটি সংখ্যাকেই একই এককে আনতে হবে। এক megabyte-এ কত megabit?"
---

## কেন এটা গুরুত্বপূর্ণ

"নেটওয়ার্ক স্লো" - যেকোনো অফিসের সবচেয়ে চেনা অভিযোগগুলোর একটি, আবার সবচেয়ে কম কাজের অভিযোগও। স্লো কেন? লাইনটা চিকন বলে,
সার্ভার অনেক দূরে বলে, নাকি করিডরের একটা switch মরতে বসেছে বলে? তিনটির সমাধান তিন রকম, আর দ্রুততর ইন্টারনেট প্ল্যান কিনলে সারে শুধু
প্রথমটা। এই লেসনে আপনি পাবেন দরকারি শব্দগুলো আর কিছু ছোট হিসাব, যা দিয়ে একটা অভিযোগকে উত্তর দেওয়ার মতো প্রশ্নে বদলে ফেলা যায়।
IP address, DNS আর port-এর সাথে আপনার পরিচয় হয়েছে *Basic Networking* লেসনে। এবার আমরা তার নিচের তলায় নামব: ডিভাইস, তার আর
পদার্থবিজ্ঞান।

## সহজ ব্যাখ্যা

**কম্পিউটার নেটওয়ার্ক** হলো এমন একগুচ্ছ ডিভাইস, যেগুলো ডেটা আদান-প্রদানের জন্য একে অপরের সাথে যুক্ত। তিনটি জিনিস সব সময়ই থাকে:
**ডিভাইস** (এদের node বা host-ও বলে), তাদের মাঝের **link** (তার, fibre বা রেডিও), আর **protocol**, মানে যে নিয়ম দুই পক্ষই মেনে চলে।
তিনটির একটিও না থাকলে যোগাযোগ হয় না।

**আকার অনুযায়ী নেটওয়ার্ক**

| নাম | কতটুকু এলাকা | উদাহরণ | লাইনের মালিক কে |
|---|---|---|---|
| PAN (personal area) | কয়েক মিটার | ফোন আর earbuds | আপনি |
| LAN (local area) | একটি ঘর, ভবন বা ক্যাম্পাস | স্কুলের ল্যাব, বাসার Wi-Fi | প্রতিষ্ঠান নিজেই |
| MAN (metropolitan area) | একটি শহর | fibre ring দিয়ে জোড়া শহরের অফিসগুলো | সাধারণত একজন operator |
| WAN (wide area) | জেলা থেকে জেলা, দেশ থেকে দেশ | ব্যাংকের শাখা, ইন্টারনেট | operator, আপনি ভাড়া নেন |

আকারটা শুধু চোখে দেখা পার্থক্য। আসল পার্থক্য মালিকানায়: LAN-এর প্রতিটি তার আপনি নিজে বদলাতে পারেন, আর WAN-এ আপনার হাতে আছে
একটা চুক্তি আর একটা ফোন নম্বর।

**ডিভাইস**

* **Network card** (NIC) হলো কম্পিউটারের নেটওয়ার্কে ঢোকার দরজা, তার দিয়ে হোক বা Wi-Fi দিয়ে।
* **Switch** একই নেটওয়ার্কের ডিভাইসগুলোকে তার দিয়ে জোড়া দেয়, আর ডেটা পাঠায় শুধু সেই port-এ যেখানে সেটা দরকার।
* **Access point** (AP) একই কাজ করে রেডিও দিয়ে: তারবিহীন ডিভাইসগুলোকে LAN-এ নিয়ে আসে।
* **Router** আলাদা নেটওয়ার্ককে জোড়া দেয়, যেমন আপনার LAN আর provider-এর নেটওয়ার্ক।
* **Modem** বা **ONU** আপনার যন্ত্রপাতি আর provider-এর লাইনের মধ্যে অনুবাদকের কাজ করে। Fibre-এর ক্ষেত্রে কাজটা করে ONU।
* **Firewall** ঠিক করে কোন traffic যেতে পারবে।

বাসার ছোট বাক্সটা সাধারণত একাই চারটি: router, switch, access point আর firewall।

**Link**

| Link | এক টানে সাধারণত কত দূর | কোথায় ভালো | কী খেয়াল রাখবেন |
|---|---|---|---|
| Twisted pair, Cat 5e | 1 Gbit/s-এ 100 m | ডেস্ক, ক্যামেরা, access point | বৈদ্যুতিক noise, দুই ভবনের মাঝে বজ্রপাত |
| Twisted pair, Cat 6A | 10 Gbit/s-এ 100 m | সার্ভার, নতুন ভবন | তার মোটা ও শক্ত |
| Multimode fibre | কয়েক শ মিটার | এক তলা থেকে আরেক তলা, কাছাকাছি ভবন | মানানসই optics লাগে |
| Single-mode fibre | বহু কিলোমিটার | ভবন, শহর ও দেশের মধ্যে | fibre-এর মাথায় কখনো চোখ রাখবেন না |
| Wi-Fi | একটি বা কয়েকটি ঘর | ফোন, ল্যাপটপ | সবাই ভাগ করে ব্যবহার করে, দেয়াল বাধা দেয় |

**দুই রকমের "দ্রুত"**

* **Bandwidth** হলো একটা link প্রতি সেকেন্ডে কত bit বইতে পারে। মাপা হয় Mbit/s বা Gbit/s-এ।
* **Latency** হলো একটা bit পৌঁছাতে কতক্ষণ লাগে। মাপা হয় মিলিসেকেন্ডে (ms)।
* **Throughput** হলো আপনি আসলে যা পান। এটি সব সময় bandwidth-এর চেয়ে কম, কারণ header আছে, লাইন ভাগাভাগি হয়, আর packet
  হারায়।

এককের দিকে নজর দিন। লাইনের গতি লেখা হয় **bit**-এ (ছোট হাতের b), ফাইলের সাইজ **byte**-এ (বড় হাতের B), আর 1 byte = 8 bit।

## বাস্তব জীবনের উপমা

দুই শহরের মাঝের একটা মহাসড়কের কথা ভাবুন। Bandwidth হলো লেনের সংখ্যা: লেন যত বেশি, ঘণ্টায় তত বেশি ট্রাক। Latency হলো রাস্তার
দৈর্ঘ্য: দশ লেন থাকলেও প্রথম ট্রাকের সেই পাঁচ ঘণ্টাই লাগবে। পুরো একটা গুদাম সরাতে হলে আপনার দরকার লেন। আর একটা চিঠি পাঠিয়ে
উত্তরের অপেক্ষায় থাকলে বাড়তি লেনে কোনো লাভ নেই, লাভ হয় শুধু রাস্তা ছোট হলে। LAN হলো কারখানার ভেতরের নিজস্ব রাস্তা, কারখানাই
সারায়। WAN হলো সরকারি মহাসড়ক: টোল দেন, আর বন্ধ হয়ে গেলে কাউকে ফোন করেন।

## ছবিতে ব্যাখ্যা

কে কার সাথে যুক্ত, সেই নকশাকে বলে **topology**।

```text
 STAR                 RING                 BUS (historic)          FULL MESH

  A     B            A ----- B            A    B    C    D          A ----- B
   \   /             |       |            |    |    |    |          | \   / |
   [SW]              |       |          ==+====+====+====+==        |   X   |
   /   \             |       |              one shared cable        | /   \ |
  C     D            D ----- C                                      D ----- C

 4 links             4 links              1 cable                  6 links
 switch fails:       one link fails:      cable fails:             one link fails:
 all are cut off     the other way        the whole network        two other ways
                     round still works    stops                    remain
```

বাস্তবের অফিস হলো **extended star** (একে tree-ও বলে): প্রতি তলায় একটি switch, সবগুলো একটি কেন্দ্রীয় switch-এর সাথে যুক্ত, আর সবার
ওপরে router।

```text
        internet
           |
         [ONU]
           |
        [router]
           |
     [central switch]
      /     |      \
 [SW 1F] [SW 2F] [SW 3F]        <- one switch per floor
  | | |   | | |   | | (AP)
  PCs     PCs     PCs  phones
```

## কোড উদাহরণ

আগে হাতে হিসাব। ঢাকা থেকে একটি শাখায় 5 MB-এর একটা রিপোর্ট যাবে 20 Mbit/s লাইনে। Fibre-এর পথ 300 km, আর fibre-এর ভেতরে আলো প্রতি
সেকেন্ডে যায় প্রায় 200,000 km।

```text
 1. size in bits        5 MB x 8              = 40 Mbit
 2. transmission time   40 Mbit / 20 Mbit/s   = 2 s         (putting all bits on the line)
 3. propagation time    300 km / 200,000 km/s = 0.0015 s    (one bit travelling to the other end)
 4. total               2 s + 0.0015 s        = 2.0015 s
```

এবার পাইথন একই হিসাব করবে একেবারে আলাদা তিনটি কাজের জন্য:

```python
KM_PER_SECOND = 200_000   # light in glass fibre, rounded

def transfer_ms(size_mb, mbit_per_s, km):
    transmission = size_mb * 8 / mbit_per_s * 1000
    propagation = km / KM_PER_SECOND * 1000
    return transmission, propagation

jobs = [
    ("report to a branch", 5, 20, 300),
    ("backup in the city", 750, 100, 20),
    ("chat message abroad", 0.001, 20, 8000),
]

for name, size, speed, km in jobs:
    t, p = transfer_ms(size, speed, km)
    share = p / (t + p) * 100
    print(f"{name:20} send {t:9.1f} ms + travel {p:5.1f} ms   distance is {share:.1f}% of the time")
```

আউটপুট:

```text
report to a branch   send    2000.0 ms + travel   1.5 ms   distance is 0.1% of the time
backup in the city   send   60000.0 ms + travel   0.1 ms   distance is 0.0% of the time
chat message abroad  send       0.4 ms + travel  40.0 ms   distance is 99.0% of the time
```

## ধাপে ধাপে বিশ্লেষণ

1. `size_mb * 8` megabyte-কে megabit বানায়। এই 8 না থাকলে প্রতিটি উত্তর আট গুণ ছোট আসত।
2. Megabit-কে প্রতি সেকেন্ডের megabit দিয়ে ভাগ করলে আসে সেকেন্ড। `* 1000` তাকে মিলিসেকেন্ড করে, delay সাধারণত এই এককেই বলা হয়।
3. `km / KM_PER_SECOND` হলো পথ পাড়ি দেওয়ার সময়। এতে bandwidth নেই: দ্রুততর প্ল্যান একে কমাতে পারে না।
4. Backup-এর পুরো এক মিনিটই যায় প্রায় শুধু পাঠাতে। দ্বিগুণ bandwidth-এর লাইন হলে সময় লাগত অর্ধেক।
5. Chat message-এর 99% সময় যায় পথে। Bandwidth দ্বিগুণ করলে 40.4 ms-এর মধ্যে বাঁচত মাত্র 0.2 ms।
6. মডেলটা কিছু জিনিস বাদ দিয়েছে। বাস্তবে packet-কে router-এর queue-তে অপেক্ষা করতে হয়, সেখানে প্রসেসিংও হয়, আর তার কখনো সোজা
   পথে যায় না। তাই মাপা latency সব সময় হিসাবের সর্বনিম্ন মানের চেয়ে বেশি। হিসাবটা আপনাকে বলে কোনটা অসম্ভব, যেমন 4,000 km দূরে
   10 ms-এর round trip।

আসল নেটওয়ার্কে round trip মাপা হয় `ping` দিয়ে:

```bash norun
ping -c 3 203.0.113.10       # Linux and macOS
ping -n 3 203.0.113.10       # Windows
```

```text
Example output (Linux, shortened)
64 bytes from 203.0.113.10: icmp_seq=1 ttl=54 time=41.8 ms
64 bytes from 203.0.113.10: icmp_seq=2 ttl=54 time=42.1 ms
64 bytes from 203.0.113.10: icmp_seq=3 ttl=54 time=41.9 ms
```

## আরেকটি উদাহরণ

নেটওয়ার্ক নিয়ে দ্বিতীয় বড় প্রশ্ন: কিছু একটা নষ্ট হলে কী হবে? আমরা তিনটি topology-কে link-এর লিস্ট হিসেবে লিখব, একবারে একটি করে ডিভাইস
সরাব, আর গুনব সবচেয়ে বড় কত জনের দল তখনও নিজেদের মধ্যে কথা বলতে পারে।

```python
def largest_group(links, removed):
    neighbours = {}
    for a, b in links:
        neighbours.setdefault(a, set()).add(b)
        neighbours.setdefault(b, set()).add(a)
    todo = set(neighbours) - {removed}
    best = 0
    while todo:
        stack, size = [todo.pop()], 0
        while stack:
            node = stack.pop()
            size += 1
            for other in neighbours[node] & todo:
                todo.remove(other)
                stack.append(other)
        best = max(best, size)
    return best

networks = {
    "star": [("SW", "A"), ("SW", "B"), ("SW", "C"), ("SW", "D")],
    "ring": [("A", "B"), ("B", "C"), ("C", "D"), ("D", "E"), ("E", "A")],
    "two switches": [(s, pc) for s in ("SW1", "SW2") for pc in "ABC"],
}

for name, links in networks.items():
    devices = sorted({d for link in links for d in link})
    worst = min(devices, key=lambda d: largest_group(links, d))
    left = largest_group(links, worst)
    print(f"{name:13} {len(links)} links, worst failure {worst}: {left} of {len(devices) - 1} still connected")
```

এখানে নতুন কী:

* নেটওয়ার্কটা রাখা হয়েছে নামের জোড়া হিসেবে। একে বলে **graph**; `stack` দিয়ে করা খোঁজটা এক প্রতিবেশী থেকে আরেক প্রতিবেশীতে হেঁটে যায়।
* যে ডিভাইস নষ্ট হলে নেটওয়ার্ক টুকরো হয়ে যায়, সেটি **single point of failure**। Star-এ সেটা হলো switch।
* আউটপুট: `star          4 links, worst failure SW: 1 of 4 still connected`, তারপর
  `ring          5 links, worst failure A: 4 of 4 still connected`, আর দুই switch-এর জন্য
  `two switches  6 links, worst failure A: 4 of 4 still connected`।
* নির্ভরযোগ্যতার দাম দিতে হয় link দিয়ে। দুটি switch থাকলে প্রতিটি PC-র লাগে দুটি তার আর দুটি network port। তাই অফিসে এটা করা হয়
  সার্ভারের জন্য আর switch থেকে switch-এ, প্রতিটি ডেস্কের জন্য নয়।

## সাধারণ ভুলগুলো

* **MB আর Mbit গুলিয়ে ফেলা।** 40 Mbit/s-এ সেকেন্ডে 5 MB নামে, 40 নয়। একক সব সময় লিখুন, আর b না B তা ঠিক রাখুন।
* **Latency কমাতে bandwidth কেনা।** একটা পেজ যদি 200 ms দূরের সার্ভারে একটার পর একটা 50টি ছোট রিকোয়েস্ট পাঠায়, তাহলে যে প্ল্যানই
  থাকুক, 10 s লাগবে। কাজে দেয় রিকোয়েস্ট কমানো বা কাছের সার্ভার।
* **Wi-Fi-কে ইন্টারনেট ভাবা।** Wi-Fi হলো LAN-এ ঢোকার একটা রাস্তা। Wi-Fi-এর সব দাগ ভরা থেকেও ইন্টারনেট না থাকতে পারে, আবার
  Wi-Fi ছাড়াও ইন্টারনেট থাকতে পারে।
* **তার কীভাবে বিছানো তা দেখে topology বলা।** Star বা ring বলে কে কার সাথে যুক্ত, ছাদের ওপর তার দেখতে কেমন তা নয়।
* **"চলছে তো" বলে 100 m-এর বেশি তামার তার টানা।** আজ চলতে পারে, আর গরমের দিনে packet হারাতে পারে। মাঝখানে একটা switch বসান
  অথবা fibre ব্যবহার করুন।
* **বিদ্যুতের কথা ভুলে যাওয়া।** Load shedding-এর সময় শুধু সার্ভার নয়, পথের ONU, router আর প্রতিটি switch-এরও বিদ্যুৎ লাগে।

## নিজে চেষ্টা করুন

আগে কাগজে হিসাব করুন, তারপর উপরের কোড দিয়ে মিলিয়ে নিন।

1. 900 MB-এর একটি লেকচার ভিডিও 60 Mbit/s-এ ডাউনলোড হচ্ছে। পাঠাতে কত সময় লাগবে?
   *Expected:* 7200 Mbit / 60 Mbit/s = 120 s, অর্থাৎ 2 মিনিট।
2. অফিস আর সার্ভারের মাঝে 6,000 km fibre। Round trip সবচেয়ে কম কত হতে পারে?
   *Expected:* এক দিকে 30 ms, round trip 60 ms।
3. দ্বিতীয় প্রোগ্রামে `("SW1", "SW2")` link-টি যোগ করুন, আর PC `B` থেকে `SW2`-র link-টি বাদ দিন। এখন কোন ডিভাইস নষ্ট হলে সবচেয়ে বেশি
   ক্ষতি, আর তখন কয়টি যুক্ত থাকে?
   *Expected:* `two switches  6 links, worst failure SW1: 3 of 4 still connected`।

কাগজ আর প্রোগ্রামের উত্তর না মিললে সবার আগে এককগুলো দেখুন।

## ছোট অ্যাসাইনমেন্ট

আপনার চেনা একটা জায়গার নেটওয়ার্ক আঁকুন: নিজের বাসা, নিজের বিভাগ বা কোনো দোকান। শুধু যা চোখে দেখা যায় তা-ই দেখুন, কিছু খুলবেন না।
প্রতিটি ডিভাইসের পাশে তার ধরন আর প্রতিটি link-এর পাশে তার মাধ্যম লিখুন। তারপর লিখে তিনটি প্রশ্নের উত্তর দিন: কোন অংশটা LAN আর
WAN কোথা থেকে শুরু, কোন ডিভাইসটা single point of failure, আর কোন link-টা আপনি সবার আগে ভালো করবেন? শেষ উত্তরটার জন্য আপনি
ব্যবহার করেন এমন একটা সাইট পর্যন্ত round trip মাপুন বা আন্দাজ করুন, আর বলুন বড় সমস্যা bandwidth নাকি latency।

## সারসংক্ষেপ

* নেটওয়ার্কে লাগে ডিভাইস, link আর সবার মানা একই নিয়ম (protocol)।
* LAN, MAN আর WAN-এর আকার আলাদা, তবে বড় পার্থক্য হলো লাইনের মালিক কে আর সারায় কে।
* এখনকার LAN হলো star বা extended star। মাঝখানের ডিভাইসটাই এর single point of failure।
* Switch একটি নেটওয়ার্কের ভেতরের ডিভাইস জোড়ে, router জোড়ে নেটওয়ার্কের সাথে নেটওয়ার্ক, আর ONU বা modem আপনাকে provider-এর
  লাইনে যুক্ত করে।
* Transmission time = bit-এ সাইজ / bandwidth। Propagation time = দূরত্ব / সিগন্যালের গতি।
* বেশি bandwidth কাজে লাগে বড় ফাইলে। বারবার ছোট ছোট কথা বলা প্রোগ্রাম ভোগে latency-তে।
* এরপর দেখবেন, নেটওয়ার্কের সব নিয়ম কীভাবে স্তরে স্তরে সাজানো থাকে।
