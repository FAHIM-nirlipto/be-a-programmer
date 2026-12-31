---
title: "Ethernet, Switch ও VLAN"
objectives:
  - "Ethernet frame-এর field আর MAC address-এর অংশগুলো পড়া।"
  - "প্রতিটি frame-এর জন্য আগে থেকে বলা, switch শিখবে, forward করবে, flood করবে নাকি drop করবে।"
  - "একটা IP address-এর পেছনের MAC address ARP কীভাবে খুঁজে বের করে তা বোঝানো।"
  - "তারের loop কেন নেটওয়ার্ক থামিয়ে দেয়, আর Spanning Tree Protocol তা নিয়ে কী করে তা বলা।"
  - "একটা switch-কে VLAN-এ ভাগ করা, আর trunk দিয়ে switch-এর সাথে switch যুক্ত করা।"
quiz:
  - question: "একটা switch একটি frame পেল। শেখার জন্য সে কোন address ব্যবহার করে?"
    options:
      - "Destination MAC address"
      - "Source IP address"
      - "Source MAC address"
      - "Destination IP address"
    explanation: "যে port দিয়ে frame ঢুকেছে, সেই port দিয়েই ডিভাইসটিকে পাওয়া যায় - এর প্রমাণ source address। Destination দিয়ে শুধু বেরোনোর পথ খোঁজা হয়।"
  - question: "Destination MAC address টেবিলে নেই। Switch কী করবে?"
    options:
      - "যে port দিয়ে এসেছে সেটি বাদে ওই VLAN-এর সব port দিয়ে frame পাঠিয়ে দেবে"
      - "frame-টা drop করবে"
      - "প্রেরককে একটা error পাঠাবে"
      - "router-কে জিজ্ঞেস করবে"
    explanation: "একে বলে flooding। ঠিক ডিভাইসটি frame পায়, বাকিরা উপেক্ষা করে। ডিভাইসটি উত্তর দেওয়ামাত্র switch তার port জেনে যায়।"
  - question: "এটি কী প্রিন্ট করে?"
    explanation: "A-কে আগে দেখা গেছে port 1-এ, পরে port 3-এ। সবচেয়ে নতুন দেখাটাই থাকে, তাই ল্যাপটপ অন্য socket-এ সরলে তার প্রথম frame-এর পরেই আবার খুঁজে পাওয়া যায়।"
  - question: "আপনার PC 192.168.1.10/24 ইন্টারনেটের 198.51.100.80-তে পৌঁছাতে চায়। সে কোন address-এর জন্য ARP request পাঠায়?"
    options:
      - "198.51.100.80-এর জন্য"
      - "নিজের address-এর জন্য"
      - "ওয়েবসাইটটির DNS server-এর জন্য"
      - "নিজের default gateway-র IP address-এর জন্য"
    explanation: "ARP কাজ করে শুধু লোকাল নেটওয়ার্কের ভেতরে। Frame-কে আগে যেতে হবে router-এর কাছে, তাই PC-র দরকার router-এর MAC address।"
  - question: "VLAN tag-এ VLAN নম্বরের জন্য আছে 12 bit, আর 0 ও 4095 মান দুটি সংরক্ষিত। এটি কী প্রিন্ট করে?"
    explanation: "12 bit-এ 4096টি মান হয়। সংরক্ষিত দুটি বাদ দিলে ব্যবহার করা যায় 1 থেকে 4094।"
  - question: "কেউ একটা তারের দুই মাথাই একই সাধারণ switch-এ লাগিয়ে দিল, যার loop থেকে বাঁচার কোনো ব্যবস্থা নেই। পরের broadcast-এ কী হবে?"
    options:
      - "switch নিজের frame চিনতে পেরে drop করবে"
      - "broadcast ঘুরতে ঘুরতে সংখ্যায় বাড়বে, যতক্ষণ না নেটওয়ার্ক অচল হয়ে যায়"
      - "কিছুই না, 64 রাউন্ড পরে TTL loop-টা শেষ করে দেবে"
      - "সংযোগ দ্বিগুণ দ্রুত হবে"
    explanation: "Ethernet frame-এ TTL নেই। প্রতি রাউন্ডে broadcast আবার flood হয়, একে বলে broadcast storm। Managed switch তা ঠেকায় Spanning Tree Protocol দিয়ে।"
  - question: "একই switch-এর দুটি PC আছে VLAN 10 আর VLAN 20-এ। তারা কীভাবে ডেটা আদান-প্রদান করতে পারে?"
    options:
      - "সরাসরি, কারণ switch একটাই"
      - "শুধু যদি তাদের MAC address একই হয়"
      - "দুটি VLAN-এর সাথেই যুক্ত একটা router বা layer 3 switch-এর মাধ্যমে"
      - "কখনোই না"
    explanation: "দুটি VLAN মানে যেন দুটি আলাদা switch। যেকোনো দুই নেটওয়ার্কের মতো এখানেও packet পার করতে লাগে router, আর সেখানে নিয়মও বসানো যায়।"
exercise:
  prompt: >
    একটা frame এসেছে port 2 দিয়ে; switch সেটিকে কোন কোন port-এ flood করবে, প্রোগ্রামটির তা প্রিন্ট করার কথা। কিন্তু সবচেয়ে জরুরি নিয়মটাই
    সে ভুলে গেছে, frame যেখান থেকে এসেছে সেখানেও ফেরত পাঠাচ্ছে। ঠিক করুন।
  hint: "List comprehension-এ একটা শর্ত যোগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

তার দিয়ে চলা প্রায় সব নেটওয়ার্কই Ethernet আর switch ব্যবহার করে, আর Wi-Fi-ও কয়েক মিটার পরে এসে তাতেই মেশে। অনেক অদ্ভুত
সমস্যার বাস এখানে: কেউ তার "গোছানোর" পর নেটওয়ার্ক মরে গেল, জায়গা বদলানোর পর printer উধাও, কোনো অতিথি হিসাব বিভাগের PC দেখতে
পাচ্ছেন। Switch যদি আপনার কাছে শুধু মিটমিট করা বাতিওয়ালা একটা বাক্স হয়, এসব ধরতে পারবেন না। সুখবর হলো, switch মাত্র তিনটি সহজ নিয়মে
চলে, আর সেগুলো আপনি পাইথনে বিশ লাইনেই লিখে ফেলবেন।

## সহজ ব্যাখ্যা

**MAC address।** প্রতিটি network interface-এর 48 bit-এর একটা address থাকে, লেখা হয় ছয় জোড়া hexadecimal অঙ্কে, যেমন
`02:1a:2b:00:00:07`। প্রথম অর্ধেক সাধারণত বলে কোম্পানি কোনটা, দ্বিতীয় অর্ধেক বলে card কোনটা। (`02` দিয়ে শুরু address কোম্পানি দেয় না,
স্থানীয়ভাবে ঠিক করা হয়, তাই উদাহরণের জন্য ভালো।) MAC address শুধু লোকাল link-এর জন্য। `ff:ff:ff:ff:ff:ff` হলো **broadcast** address:
লোকাল নেটওয়ার্কের সবাই এটা পড়ে।

**Frame।** Ethernet ডেটা পাঠায় frame-এ:

| Field | Byte | অর্থ |
|---|---|---|
| Destination MAC | 6 | কে পড়বে (সবার আগে, যাতে switch দ্রুত সিদ্ধান্ত নিতে পারে) |
| Source MAC | 6 | কে পাঠিয়েছে |
| Type | 2 | ভেতরে কী: `0800` IPv4, `0806` ARP, `86DD` IPv6 |
| Data | 46-1500 | সাধারণত একটা IP packet, খুব ছোট হলে ভরাট করা হয় |
| FCS | 4 | checksum, নষ্ট frame ফেলে দেওয়া হয় |

**Switch**-এর একটা টেবিল আছে: MAC address -> port। প্রতিটি frame-এর জন্য সে এটা করে:

1. **শেখা:** *source* address আর port টেবিলে লেখে।
2. *Destination* address **খোঁজা**।
   * অন্য port-এ পাওয়া গেল: শুধু সেই port-এ **forward**।
   * একই port-এ পাওয়া গেল: **drop**, প্রাপক ওটা আগেই পেয়ে গেছে।
   * পাওয়া গেল না, অথবা broadcast: যে port দিয়ে এসেছে সেটি বাদে সব port-এ **flood**।

ব্যবহার না হলে টেবিলের লেখা কিছুক্ষণ পরে মুছে যায়, অনেক ডিভাইসে 300 সেকেন্ড পরে।

**ARP** (Address Resolution Protocol) IP আর MAC-কে মিলিয়ে দেয়। আপনার PC প্রতিবেশীর IP address জানে, কিন্তু frame বানাতে লাগে MAC
address। তাই সে সবাইকে জিজ্ঞেস করে: "192.168.1.20 কার?" মালিক নিজের MAC address জানায়, আর PC উত্তরটা কিছুক্ষণ রেখে দেয় তার **ARP
cache**-এ। লক্ষ্য অন্য নেটওয়ার্কে হলে PC জিজ্ঞেস করে তার **default gateway**-র, মানে router-এর, MAC address।

**VLAN** (virtual LAN) একটা switch-কে কয়েকটি যৌক্তিক switch-এ ভাগ করে। যে port একটাই VLAN-এর, সেটি **access port**, PC আর printer-এর
জন্য। যে port কয়েকটি VLAN বহন করে, যেমন দুই switch-এর মাঝে, সেটি **trunk**। Trunk-এ প্রতিটি frame-এ VLAN নম্বরসহ 4 byte-এর একটা tag
বসে (standard IEEE 802.1Q), যাতে ওপাশ বুঝতে পারে frame-টা কোন VLAN-এর।

## বাস্তব জীবনের উপমা

নম্বর দেওয়া দরজার একটা অফিস ভবনে নতুন একজন receptionist এলেন। আক্তার ম্যাডামের নামে একটা চিঠি এল। তাঁর দরজা কোনটা receptionist জানেন
না, তাই সব দরজায় একটা করে কপি দিয়ে এলেন। সাথে তিনি লিখে রাখেন কে কোন দরজা থেকে চিঠি *জমা দেন*: "বড়ুয়া সাহেব, দরজা 3।" এক দিন পরে
প্রায় সবাইকে চিনে ফেলেন, আর সোজা ঠিক দরজায় যান। কেউ ঘর বদলালে তাঁর পরের চিঠিই তালিকাটা ঠিক করে দেয়। এটাই learning switch। আর VLAN হলো
একই ভবনে দুই কোম্পানি, reception একটাই: receptionist এক কোম্পানির চিঠি কখনোই অন্য কোম্পানির দরজায় নেন না, সবাইকে জিজ্ঞেস করতে হলেও
না।

## ছবিতে ব্যাখ্যা

চারটি PC, টেবিল ফাঁকা। A পাঠাল B-কে, তারপর B উত্তর দিল:

```text
            [ switch ]                 table after the frame     what the switch did
            1  2  3  4
            |  |  |  |
            A  B  C  D

 1. A -> B  in 1, out 2 3 4            A:1                       learned A, B unknown: flood
 2. B -> A  in 2, out 1                A:1  B:2                  learned B, A known: forward
 3. A -> B  in 1, out 2                A:1  B:2                  both known: forward
```

দুটি switch, দুটি VLAN আর একটা trunk:

```text
   VLAN 10 office      VLAN 20 guests
   [PC1] [PC2]         [Laptop1]
     |     |              |
   +-1-----2--------------3---+   trunk, frames tagged 10 or 20   +--------------------+
   |        switch SW1      8 |===================================| 8   switch SW2     |
   +--------------------------+                                   +-1-----------2------+
                                                                    |           |
                                                                  [PC3]     [Laptop2]
                                                                  VLAN 10   VLAN 20

 A broadcast of PC1 reaches PC2 and PC3. Laptop1 and Laptop2 never see it.
```

## কোড উদাহরণ

তিনটি নিয়ম, প্রোগ্রাম হিসেবে:

```python
BROADCAST = "ff:ff"

class Switch:
    def __init__(self, ports):
        self.ports = ports
        self.table = {}

    def receive(self, port, src, dst):
        self.table[src] = port                       # rule 1: learn
        out = self.table.get(dst)                    # rule 2: look up
        if dst != BROADCAST and out == port:
            return "drop, same port"
        if dst != BROADCAST and out is not None:
            return f"forward to {out}"
        others = [p for p in self.ports if p != port]
        return f"flood to {others}"                  # rule 3: flood

sw = Switch([1, 2, 3, 4])
frames = [
    (1, "aa:01", "aa:02"),
    (2, "aa:02", "aa:01"),
    (1, "aa:01", "aa:02"),
    (3, "aa:03", BROADCAST),
    (4, "aa:01", "aa:03"),
    (2, "aa:02", "aa:01"),
]
for port, src, dst in frames:
    print(f"in {port}: {src} -> {dst}  {sw.receive(port, src, dst)}")
print(sw.table)
```

আউটপুট (MAC address ছোট করে দুই জোড়ায় লেখা):

```text
in 1: aa:01 -> aa:02  flood to [2, 3, 4]
in 2: aa:02 -> aa:01  forward to 1
in 1: aa:01 -> aa:02  forward to 2
in 3: aa:03 -> ff:ff  flood to [1, 2, 4]
in 4: aa:01 -> aa:03  forward to 3
in 2: aa:02 -> aa:01  forward to 4
{'aa:01': 4, 'aa:02': 2, 'aa:03': 3}
```

## ধাপে ধাপে বিশ্লেষণ

1. `self.table[src] = port` সব সময় সবার আগে। যে frame পরে drop হবে, সে-ও switch-কে কিছু একটা শিখিয়ে গেছে।
2. প্রথম frame-এ `aa:02` অচেনা, তাই frame flood হয়। PC 3 আর PC 4 address দেখে বোঝে ওটা তাদের নয়, আর উপেক্ষা করে।
3. দ্বিতীয় frame-এর উত্তর থেকে switch শেখে `aa:02` কোথায়। এরপর থেকে PC 3 আর PC 4-কে আর বিরক্ত করা হয় না।
4. Broadcast প্রতিবারই flood হয়। এই address কোনো ডিভাইসের নিজের নয়, তাই source হিসেবে এটি কখনো টেবিলে ওঠে না।
5. পঞ্চম frame-এ `aa:01` দেখা দিল port 4-এ: ল্যাপটপটা সরানো হয়েছে। Assignment পুরোনো লেখাটাকে মুছে নতুনটা বসায়।
6. তাই শেষ frame যায় port 4-এ, port 1-এ নয়। সরানোর পর ল্যাপটপ চুপ করে থাকলে, লেখাটার মেয়াদ শেষ না হওয়া পর্যন্ত switch পুরোনো port-এই
   পাঠাত। এ কারণেই কিছু ডিভাইস জায়গা বদলানোর পর নিজেই নিজের খবর জানায়।

**Loop এত বিপজ্জনক কেন।** দুটি switch দুটি তার দিয়ে যুক্ত, কোনো সুরক্ষা নেই। একটা broadcast যায় তার 1 দিয়ে, flood হয়ে ফেরে তার 2 দিয়ে,
এভাবেই চলতে থাকে। Ethernet frame-এ TTL নেই, তাই চক্রটা কেউ থামায় না। হাতে হিসাব করি, 1 Gbit/s-এ সবচেয়ে ছোট frame-এর জন্য:

```text
 64 bytes frame + 8 bytes preamble + 12 bytes gap   = 84 bytes = 672 bits
 1,000,000,000 bit/s / 672 bit                      = about 1,488,095 frames per second
```

ভুলে থেকে যাওয়া একটা frame-ই লাইন ভরে ফেলতে পারে, আর প্রতিটি PC-কে প্রতিটি broadcast পড়তে হয়। **Spanning Tree Protocol** (STP) এটা
ঠেকায়: switch-গুলো নিজেদের মধ্যে কথা বলে, loop খুঁজে বের করে আর একটা port বন্ধ রাখে। চালু তারটা নষ্ট হলে বন্ধ port-টা খুলে দেওয়া হয়। তাই
switch-এর মাঝে দুটি তার থাকা ভালো, যতক্ষণ STP চালু আছে।

## আরেকটি উদাহরণ

Frame বানানোর আগে PC-র একটা MAC address দরকার। এই প্রোগ্রাম PC-র সিদ্ধান্তটাই নেয়: লোকাল নাকি gateway, cache নাকি প্রশ্ন।

```python
import ipaddress

LAN = ipaddress.ip_network("192.168.1.0/24")
GATEWAY = "192.168.1.1"
owners = {"192.168.1.1": "aa:fe", "192.168.1.20": "aa:20"}   # devices that are switched on

cache = {}

def mac_for(target):
    next_hop = target if ipaddress.ip_address(target) in LAN else GATEWAY
    if next_hop in cache:
        return f"cache: {next_hop} is {cache[next_hop]}"
    if next_hop not in owners:
        return f"broadcast 'who has {next_hop}?', no answer"
    cache[next_hop] = owners[next_hop]
    return f"broadcast 'who has {next_hop}?', answer {cache[next_hop]}"

for target in ["192.168.1.20", "192.168.1.20", "198.51.100.80", "203.0.113.10", "192.168.1.77"]:
    print(f"{target:14} {mac_for(target)}")
```

এখানে নতুন কী:

* PC আগে জিজ্ঞেস করে, "লক্ষ্যটা কি আমার নেটওয়ার্কে?" এর পরেই কেবল জানা যায় *কার* MAC address লাগবে।
* প্রথম লাইনে আসে `192.168.1.20   broadcast 'who has 192.168.1.20?', answer aa:20`, দ্বিতীয়টিতে
  `192.168.1.20   cache: 192.168.1.20 is aa:20`। প্রশ্নটা করা হয় একবারই।
* ইন্টারনেটের দুটি address-এরই পরের ধাপ একই। `198.51.100.80`-এর জন্য জিজ্ঞেস করা হয় `192.168.1.1`-এর কথা, আর `203.0.113.10` সেই
  উত্তর cache-এই পেয়ে যায়: `203.0.113.10   cache: 192.168.1.1 is aa:fe`।
* শেষ লাইন শেষ হয় `no answer` দিয়ে: ডিভাইসটা বন্ধ, অথবা নেই-ই। আসল PC তখন জানায় "Destination host unreachable"।

আসল কম্পিউটারে cache দেখা যায় `ip neigh` (Linux) বা `arp -a` (Windows) দিয়ে।

## সাধারণ ভুলগুলো

* **শেখা আর খোঁজা গুলিয়ে ফেলা।** শেখা হয় source থেকে, খোঁজা হয় destination। এই বিষয়ে পরীক্ষায় সবচেয়ে বেশি ভুল হয় এখানেই।
* **Switch traffic গোপন রাখে ভাবা।** অচেনা address আর প্রতিটি broadcast সে flood করে। গোপনীয়তা আসে encryption থেকে, আলাদা রাখার কাজ
  করে VLAN।
* **ইন্টারনেটে ARP পাঠানো।** ARP কখনো router পার হয় না। বাইরে শেষ router তার নিজের নেটওয়ার্কে একই কাজ করে।
* **Trunk-এর দুই মাথায় আলাদা VLAN রাখা।** এক পাশে VLAN 20-এর অনুমতি না থাকলে ঠিক অতিথিরাই নেটওয়ার্ক পান না, বাকি সবার সব ঠিক।
* **VLAN-কেই subnet ভাবা।** VLAN আলাদা করে layer 2-তে, subnet হলো layer 3-এর address-এর সীমা। বাস্তবে প্রতিটি VLAN-কে নিজের subnet
  দেওয়া হয়, কিন্তু দুটোই আলাদা করে configure করতে হয়।
* **ডেস্কের নিচের unmanaged switch দিয়ে loop বানিয়ে ফেলা।** ঝুলে থাকা একটা তারের মাথা লাগানোর আগে দেখুন তার অন্য মাথাটা কোথায়।

## নিজে চেষ্টা করুন

1. টেবিল ফাঁকা, port 1 থেকে 4, এমন একটা switch পরপর পেল: C (port 3) থেকে A, A (port 1) থেকে C, B (port 2) থেকে A। প্রতিটির জন্য
   switch কী করবে লিখুন। *Expected:* flood to 1, 2, 4; forward to 3; forward to 1।
2. প্রথম প্রোগ্রামের লিস্টের শেষে `(3, "aa:02", "aa:03")` frame-টি যোগ করুন। *Expected:*
   `in 3: aa:02 -> aa:03  drop, same port`।
3. একটা switch-এ 24টি port: 1-10 হলো VLAN 10, 11-20 হলো VLAN 20, 21-24 হলো VLAN 30। Port 5-এর একটা PC broadcast পাঠাল। কয়টি port দিয়ে
   সেটা বেরোবে?
   *Expected:* 9টি।

কোনো উত্তর না মিললে প্রতিটি frame-এর পরে টেবিলটা এঁকে দেখুন।

## ছোট অ্যাসাইনমেন্ট

একটা ছোট ক্লিনিকে 16 port-এর একটা switch আছে। তারা তিনটি দল আলাদা রাখতে চায়: 6টি অফিসের PC, 4টি ক্যামেরা আর দর্শনার্থীদের জন্য 3টি
access port। পাশের ভবনে 8 port-এর আরেকটা switch বসবে। দুটি switch-এর জন্যই একটা টেবিল বানান: port নম্বর, ডিভাইস, mode (access বা
trunk) আর VLAN; অন্তত একটা port খালি রাখুন। তারপর উত্তর দিন: কোন দুটি দল একে অপরের সাথে কথা বলতে পারবে, packet পার করবে কোন ডিভাইস,
আর STP বন্ধ থাকা অবস্থায় কেউ দুই switch-এর মাঝে দ্বিতীয় একটা তার লাগালে কী হতো?

## সারসংক্ষেপ

* MAC address 48 bit-এর, কাজে লাগে লোকাল link-এ। `ff:ff:ff:ff:ff:ff` পৌঁছায় VLAN-এর সবার কাছে।
* Switch শেখে source address থেকে, আর সিদ্ধান্ত নেয় destination address দেখে: forward, flood বা drop।
* ARP broadcast করে জানতে চায় একটা IP address-এর পেছনের MAC address। অন্য নেটওয়ার্কের বেলায় প্রশ্নটা হয় gateway-কে নিয়ে।
* Ethernet frame-এ TTL নেই। Loop হলে broadcast storm হয়, আর তা ঠেকাতে STP একটা port বন্ধ রাখে।
* VLAN একটা switch থেকে কয়েকটি যৌক্তিক switch বানায়। Access port বহন করে একটা VLAN, trunk বহন করে অনেকগুলো, 802.1Q tag দিয়ে।
* VLAN থেকে VLAN-এ যেতে লাগে router বা layer 3 switch।
* এরপর তার উধাও: একই LAN রেডিওতে কীভাবে চলে।
