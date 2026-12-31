---
title: "DHCP ও NAT"
objectives:
  - "DHCP-র চারটি বার্তা ধাপে ধাপে অনুসরণ করা এবং client কোন কোন সেটিং পায় তা বলা।"
  - "Lease নবায়নের সময় হিসাব করা, আর ব্যবহারকারীর সাথে মানানসই pool ও lease time ঠিক করা।"
  - "Port translation-সহ NAT-এর ভেতর দিয়ে একটি packet-এর যাওয়া ও ফেরা অনুসরণ করা।"
  - "NAT কী কী ভাঙে, port forwarding কী করে, আর NAT কেন firewall-এর বিকল্প নয় তা ব্যাখ্যা করা।"
quiz:
  - question: "একটি নতুন ল্যাপটপ address পাওয়ার সময় বার্তাগুলোর ঠিক ক্রম কোনটি?"
    options:
      - "Request, Offer, Discover, Acknowledge"
      - "Discover, Offer, Request, Acknowledge"
      - "Offer, Discover, Acknowledge, Request"
      - "Discover, Request, Offer, Acknowledge"
    explanation: "Client সার্ভার খোঁজে (Discover), সার্ভার একটি address প্রস্তাব করে (Offer), client তার একটি চায় (Request), আর সেই সার্ভার নিশ্চিত করে (Acknowledge)।"
  - question: "একটি PC-তে address দেখাচ্ছে 169.254.83.12, আর কোনো ওয়েবসাইট খুলছে না। এ থেকে কী বোঝা যায়?"
    options:
      - "PC-টি provider-এর কাছ থেকে public address পেয়েছে"
      - "PC-র DNS server ভুল, বাকি সব ঠিক আছে"
      - "Router-এর NAT port শেষ হয়ে গেছে"
      - "PC কোনো DHCP server-এর উত্তর পায়নি, তাই নিজেই নিজেকে একটি link-local address দিয়েছে"
    explanation: "169.254.0.0/16 হলো IPv4-এর link-local range। Router এটি forward করে না, তাই PC বড়জোর একই link-এর প্রতিবেশীদের নাগাল পায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Default মান ধরলে lease-এর 50%-এ (13:00) client নিজের সার্ভারের কাছে নবায়ন চায়, 87.5% থেকে (16:00) যেকোনো সার্ভারকে জিজ্ঞেস করে, আর 17:00-এ address-টি ব্যবহার বন্ধ করতেই হয়।"
  - question: "একই router-এর পেছনের দুটি PC-ই source port 50000 দিয়ে একই web server-এর সাথে যোগাযোগ করছে। Router উত্তরগুলো আলাদা করে কীভাবে?"
    options:
      - "দুটি flow-কে আলাদা আলাদা public port দেয় আর দুটোই নিজের টেবিলে মনে রাখে"
      - "HTTP header-এ লেখা private address পড়ে"
      - "প্রতিটি উত্তর দুটি PC-তেই পাঠায়"
      - "Web server-এর কাছে MAC address জানতে চায়"
    explanation: "Port translation-এর কারণে public address আর public port-এর জোড়াটি হয় অনন্য। টেবিল দেখে প্রতিটি উত্তর ঠিক private address ও port-এ ফেরে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "ভেতরের কেউ public port 40003 দিয়ে কোনো flow খোলেনি। তাই router-এর টেবিলে এর কোনো লাইন নেই, আর packet কোথায় পাঠাবে সে জানে না।"
  - question: "আপনি চান ইন্টারনেট থেকে গ্রাহকেরা আপনার router-এর পেছনে 192.168.1.20-তে থাকা web server-এ পৌঁছাক। কী লাগবে?"
    options:
      - "সার্ভারের জন্য আরও লম্বা DHCP lease"
      - "কিছুই না, private address সব জায়গা থেকেই পাওয়া যায়"
      - "সার্ভারের জন্য একটি স্থির address আর router-এ একটি port forwarding নিয়ম"
      - "সার্ভারে দ্বিতীয় একটি default gateway"
    explanation: "নিয়ম না থাকলে বাইরে থেকে আসা নতুন connection NAT টেবিলে কিছু পায় না। নিয়মটি যেমন public port 443-কে পাঠায় 192.168.1.20:443-এ, আর ওই address বদলে গেলে চলবে না।"
  - question: "আপনার বাসার router-এর WAN দিকে দেখাচ্ছে 100.70.4.9। একটি ওয়েবসাইট বলছে আপনি এসেছেন 203.0.113.80 থেকে। এর মানে কী?"
    options:
      - "ওয়েবসাইটটি ভুল বলছে"
      - "আপনার provider আরও একবার address অনুবাদ করে, তাই শুধু নিজের router-এ port forwarding করলে হবে না"
      - "আপনার router-এ আক্রমণ হয়েছে"
      - "আপনার PC IPv6 ব্যবহার করছে"
    explanation: "100.64.0.0/10 হলো carrier-grade NAT-এর জন্য রাখা shared address space। Public address-টি provider-এর NAT ডিভাইসের, সেখানে আপনি নিয়ম বসাতে পারবেন না।"
exercise:
  prompt: >
    এই NAT টেবিলে ভুল আছে: router শুধু private port মনে রাখে। দুটি PC একই source port ব্যবহার করলে দ্বিতীয়টি প্রথমটির লাইন দখল করে নেয়।
    key বদলে এমন করুন যেন দুটি PC-ই নিজের আলাদা public port পায়। প্রোগ্রামটিকে প্রিন্ট করতে হবে `40001 40002 40001`।
  hint: ভেতর থেকে আসা একটি flow চেনা যায় address আর port একসাথে ধরলে। একটি tuple dictionary-র key হতে পারে।
---

## কেন এটা গুরুত্বপূর্ণ

সিলেটের একটি ক্যাফেতে ঢুকে Wi-Fi-এর নামে চাপ দিলেন, কয়েক সেকেন্ড পরেই পেজ খুলে গেল। আপনি address, mask, gateway কিছুই টাইপ
করেননি, আর আরও চল্লিশজন অতিথি আপনার সাথে একটাই public address ভাগ করে চালাচ্ছেন। প্রথম কাজটা করেছে **DHCP**, দ্বিতীয়টা **NAT**।

যতক্ষণ ঠিক আছে, দুটোই চুপচাপ কাজ করে। তারপর একদিন শুনবেন "Connected, no internet", "আমার এখানে চলে, কিন্তু সহকর্মীর ওখানে চলে না",
"বাইরে থেকে আমার সার্ভারে কেউ ঢুকতে পারছে না"। এসবের পেছনে খুব প্রায়ই এই দুটোর একটা থাকে। বার্তাগুলো আর টেবিলটা চেনা থাকলে কারণটা
কয়েক মিনিটেই বেরিয়ে আসে।

## সহজ ব্যাখ্যা

**DHCP** (Dynamic Host Configuration Protocol) ডিভাইসকে সেটিং বিলি করে। নতুন ডিভাইসের তখনও কোনো address নেই, তাই সে পুরো লোকাল
নেটওয়ার্কে হাঁক দেয়। কথাবার্তা হয় চারটি বার্তায়, আর তাদের আদ্যক্ষর মিলে হয় **DORA**:

1. **Discover**, client সবাইকে: "এখানে কোনো DHCP server আছে?" উৎস `0.0.0.0`, গন্তব্য `255.255.255.255`।
2. **Offer**, সার্ভার: "তুমি 192.168.1.23 নিতে পারো।"
3. **Request**, client সবাইকে: "আমি *এই* সার্ভারের প্রস্তাবটা নিলাম।" অন্য সার্ভাররা শুনে নিজেদের প্রস্তাব ফিরিয়ে নেয়।
4. **Acknowledge**, সার্ভার: "ঠিক আছে। 8 ঘণ্টার জন্য এটা তোমার।"

Client ব্যবহার করে UDP port 68, সার্ভার 67। উত্তরে address ছাড়াও থাকে subnet mask, default gateway, DNS server আর **lease time**।

**Lease।** Address দেওয়া হয় ধার হিসেবে। Default হিসেবে, সময়ের 50% গেলে (T1) client নিজের সার্ভারের কাছে মেয়াদ বাড়াতে চায়। সাড়া না
পেলে 87.5% থেকে (T2) যেকোনো সার্ভারকে জিজ্ঞেস করে। তাতেও উত্তর না এলে মেয়াদ শেষে address-টি ছেড়ে দিতে হয়:

```text
 lease 8 ঘণ্টা, শুরু 09:00
 T1 = 0.5   x 8 h = 4 h  -> 13:00  একই সার্ভারের কাছে নবায়ন
 T2 = 0.875 x 8 h = 7 h  -> 16:00  যেকোনো সার্ভারকে জিজ্ঞাসা
 শেষ          8 h        -> 17:00  address ব্যবহার বন্ধ
```

**Reservation।** Printer আর সার্ভারের address সবসময় একই থাকা উচিত। DHCP server-এ আপনি একটি address-কে ডিভাইসের MAC address-এর
সাথে বেঁধে দেন। সবকিছুর হিসাব তবু এক জায়গাতেই থাকে।

**Relay।** Broadcast কখনো router পার হয় না। তাহলে কোম্পানির দশটি VLAN-এর জন্য কি দশটি সার্ভার লাগবে? না। প্রতিটি VLAN-এর router-এ
একটি *relay agent* চলে। সে বার্তাগুলো কেন্দ্রীয় সার্ভারে পৌঁছে দেয় আর জানিয়ে দেয় কোন subnet থেকে এসেছে।

**NAT** (Network Address Translation) আছে, কারণ public IPv4 address কম পড়ে গেছে। ভেতরে সবাই private address ব্যবহার করে, আর
ইন্টারনেটের router সেগুলো forward করে না। বাসার router private source address-এর জায়গায় নিজের একমাত্র public address বসিয়ে দেয়।
Flow-গুলো যেন মিশে না যায়, সেজন্য সে **port**-ও অনুবাদ করে। এর সঠিক নাম NAPT, অনেকে বলেন PAT। প্রতিটি flow-এর জন্য router নিজের
টেবিলে একটি লাইন লেখে, আর সেই লাইন ধরেই উত্তর ফেরার পথ খুঁজে পায়।

**বাইরে থেকে ভেতরে** আসা নতুন connection-এর জন্য টেবিলে কোনো লাইন নেই। আপনি সার্ভার চালালে নিয়মটা হাতে লিখে দিতে হয়। এর নাম
**port forwarding**, যেমন "public port 443 যাবে 192.168.1.20:443-এ"।

**Carrier-grade NAT।** অনেক provider আপনাকে public address দেয়ই না। আপনার router আর তাদের আরও বড় NAT ডিভাইসের মাঝখানে তারা shared
range `100.64.0.0/10` ব্যবহার করে। তখন কয়েকশো গ্রাহক হয়তো একটাই address ভাগ করেন, আর আপনার router-এ port forwarding করেও লাভ হয় না।

## বাস্তব জীবনের উপমা

DHCP হলো হোটেলের রিসেপশন। আপনি রুম চাইলেন, তারা একটা প্রস্তাব করল, আপনি রাজি হলেন, আর হাতে পেলেন চাবি, সাথে ছাড়ার তারিখ। আরও থাকতে
চাইলে সময় থাকতে মেয়াদ বাড়ান। কিছু না বলে চলে গেলে বুকিংয়ের তারিখ পর্যন্ত রুমটা আটকেই থাকে।

NAT হলো অফিসের টেলিফোন অপারেটর। 200 জন কর্মী সবাই একই নম্বর থেকে বাইরে ফোন করেন। অপারেটর টুকে রাখেন "7 নম্বর লাইন: মিস সুলতানা,
তৃতীয় তলা", তারপর উত্তর এলে ঠিক জায়গায় জুড়ে দেন। অচেনা কেউ extension ছাড়া ফোন করলে তিনি জানেন না কাকে দেবেন, যদি না আগে থেকে নিয়ম
থাকে: "অর্ডার নিয়ে প্রশ্ন সবসময় extension 20-এ"। এটাই port forwarding।

## ছবিতে ব্যাখ্যা

```text
 private network 192.168.1.0/24              router                     internet
                                       public 203.0.113.5
 PC-A 192.168.1.10:50000 ----+                                        web server
                             +----> [  NAT table  ] ---------------->  198.51.100.80:443
 PC-B 192.168.1.11:50000 ----+

 NAT table        private side             public side
                  192.168.1.10:50000  <->  203.0.113.5:40001
                  192.168.1.11:50000  <->  203.0.113.5:40002

 out    source 192.168.1.11:50000   becomes   source 203.0.113.5:40002
 back   target 203.0.113.5:40002    becomes   target 192.168.1.11:50000
```

## কোড উদাহরণ

Router-এর টেবিল দুই দিকেই লাগে: ভেতর থেকে বাইরে, আর বাইরে থেকে ভেতরে।

```python
PUBLIC = "203.0.113.5"
to_public = {}      # (private ip, private port) -> public port
to_private = {}     # public port -> (private ip, private port)
next_port = 40001

def outgoing(ip, port):
    global next_port
    flow = (ip, port)
    if flow not in to_public:
        to_public[flow] = next_port
        to_private[next_port] = flow
        next_port += 1
    return f"{PUBLIC}:{to_public[flow]}"

def incoming(port):
    if port not in to_private:
        return "dropped, no entry"
    ip, private_port = to_private[port]
    return f"{ip}:{private_port}"

print("A goes out as", outgoing("192.168.1.10", 50000))
print("B goes out as", outgoing("192.168.1.11", 50000))
print("A again      ", outgoing("192.168.1.10", 50000))
print("answer 40002 ->", incoming(40002))
print("stranger 8080 ->", incoming(8080))

to_private[443] = ("192.168.1.20", 443)      # port forwarding, written by the administrator
print("visitor 443 ->", incoming(443))
```

আউটপুট:

```text
A goes out as 203.0.113.5:40001
B goes out as 203.0.113.5:40002
A again       203.0.113.5:40001
answer 40002 -> 192.168.1.11:50000
stranger 8080 -> dropped, no entry
visitor 443 -> 192.168.1.20:443
```

## ধাপে ধাপে বিশ্লেষণ

1. `flow = (ip, port)` প্রেরককে চেনায়। শুধু port যথেষ্ট নয়, কারণ A আর B দুজনই 50000 ব্যবহার করছে।
2. নতুন flow এলে router পরের খালি public port-টি নেয় আর **দুটি** dictionary-তেই লেখে।
3. A আবার পাঠালে লাইনটা আগে থেকেই আছে। Public port 40001-ই থাকে, তাই web server একটাই connection দেখে।
4. `incoming(40002)` দ্বিতীয় dictionary-তে খুঁজে B-কে পায়। Web server কখনো private address-টা জানতেই পারে না।
5. Port 8080-র কোনো লাইন নেই। ভেতরের কেউ এই packet চায়নি, তাই router-এর এটা পাঠানোর কোনো জায়গা নেই।
6. 443-এর লাইনটা স্থায়ী, একজন মানুষের লেখা। Port forwarding এর বেশি কিছু করে না।

আসল router protocol-টাও (TCP না UDP) মনে রাখে, আর অনেক সময় অন্য প্রান্তের address-ও। কিছুক্ষণ চুপচাপ থাকলে সে লাইনটা মুছেও দেয়, কারণ
port-এর সংখ্যা সীমিত।

## আরেকটি উদাহরণ

সিলেটের ক্যাফেটির pool-এ আছে 100টি address, আর 10 ঘণ্টা ধরে প্রতি ঘণ্টায় 20 জন অতিথি আসেন। একজন অতিথি এক ঘণ্টা থাকেন আর বিদায় না
জানিয়েই চলে যান, তাই lease শেষ না হওয়া পর্যন্ত address-টা আটকে থাকে। কয়েক রকম lease time ধরে আমরা সবচেয়ে ব্যস্ত মুহূর্তটা গুনব।

```python
POOL = 100
STAY = 60                                   # minutes in the cafe
arrivals = [3 * i for i in range(200)]      # one guest every 3 minutes, 10 hours

def blocked_until(arrival, lease):
    end = arrival + lease
    renew = arrival + lease / 2             # T1: the client extends while it is present
    while renew < arrival + STAY:
        end = renew + lease
        renew += lease / 2
    return end

for lease in (30, 120, 1440):
    ends = [blocked_until(a, lease) for a in arrivals]
    busiest = max(sum(1 for a, e in zip(arrivals, ends) if a <= now < e) for now in arrivals)
    verdict = "fits" if busiest <= POOL else "pool is empty, guests get nothing"
    print(f"lease {lease:>4} min: {busiest:>3} addresses needed, {verdict}")
```

এখানে নতুন যা আছে:

* শুধু অতিথির সংখ্যা নয়, তাঁরা চলে যাওয়ার পরও address কতক্ষণ আটকে থাকে, হিসাবে সেটাও লাগে।
* প্রোগ্রামটি 30, 120 আর 1440 মিনিটের lease-এর জন্য দেখায় `25`, `40` আর `200`টি address। শুধু শেষেরটা pool-এ আঁটে না।
* মাঝেরটা হাতে মিলিয়ে দেখুন: 120 মিনিটের lease নেওয়া অতিথি 60 মিনিটের প্রথম নবায়নের আগেই চলে যান। Address আটকে থাকে 120 মিনিট, আর এই
  সময়ে আসেন 120 / 3 = 40 জন।
* খুব ছোট lease-ও বিনা পয়সার নয়: প্রতিটি ডিভাইস তখন ঘন ঘন নবায়ন করে। ক্যাফের জন্য এক-দুই ঘণ্টা মানানসই, স্থায়ী কর্মীদের অফিসে এক দিন
  বা তার বেশি।

## সাধারণ ভুলগুলো

* **Pool-এর ভেতরে হাতে বসানো address।** কেউ printer-এ 192.168.1.50 টাইপ করলেন, ওদিকে DHCP-ও .50 বিলি করল। তখন দুই ডিভাইসের এক
  address, আর দুটোই চলে মাঝেমধ্যে। Reservation ব্যবহার করুন, অথবা হাতে বসানো address pool-এর বাইরে রাখুন।
* **ভুল করে দ্বিতীয় একটি DHCP server।** ব্যক্তিগত Wi-Fi router-এর LAN port অফিসের নেটওয়ার্কে লাগালে সেটাও DHCP request-এর উত্তর
  দিতে থাকে। কিছু PC তখন ভুল gateway পায়। Managed switch-এর *DHCP snooping* এটা আটকাতে পারে।
* **"NAT আছে, firewall লাগবে না।"** NAT অচেনা packet ফেলে দেয় শুধু টেবিলে লাইন নেই বলে। ভেতর থেকে শুরু হওয়া কিছুই সে যাচাই করে না, আর
  IPv6 সাধারণত NAT ছাড়াই চলে। নিয়মের জায়গা firewall।
* **ভেতর থেকে port forwarding পরীক্ষা করা।** অনেক router ভেতর থেকে নিজেরই public address-এ আসা রিকোয়েস্ট অনুবাদ করে না। আরও সেটিং
  বদলানোর আগে মোবাইল ইন্টারনেট থেকে পরীক্ষা করুন।
* **চুপচাপ লাইন যে মুছে যায়, তা ভুলে যাওয়া।** অনেকক্ষণ নীরব connection তার NAT-এর লাইন হারাতে পারে, তখন আর কিছুই পৌঁছায় না। তাই
  লম্বা connection রাখা প্রোগ্রাম ছোট ছোট keep-alive বার্তা পাঠায়।
* **Public IP address ধরে block করা।** একটা address-এর পেছনে পুরো একটা ক্যাম্পাস থাকতে পারে, আর carrier-grade NAT হলে শত শত পরিবার।

## নিজে চেষ্টা করুন

1. **কাগজে lease।** 24 ঘণ্টার একটি lease শুরু হলো সোমবার 10:00-এ। T1, T2 আর শেষ কখন? *প্রত্যাশিত:* `Monday 22:00`,
   `Tuesday 07:00`, `Tuesday 10:00`।
2. **টেবিল পড়ুন।** প্রথম প্রোগ্রামে "A again"-এর পরে আরেকটি কল দিন: `outgoing("192.168.1.10", 50001)`। এটি কোন public port পায়, আর
   40001 নয় কেন? *প্রত্যাশিত:* `203.0.113.5:40003`, কারণ source port আলাদা মানে flow-ও আলাদা।
3. **আরও বেশি ভিড়।** দ্বিতীয় প্রোগ্রামে 10 ঘণ্টা ধরে প্রতি মিনিটে একজন অতিথি আনুন (`arrivals = list(range(600))`), তারপর 120 মিনিটের
   lease-টা দেখুন। *প্রত্যাশিত:* `120 addresses needed`, মানে pool ফাঁকা।

শেষেরটার আগে ভেবে নিন: হাতের হিসাবে কোন সংখ্যাটা বদলাচ্ছে?

## ছোট অ্যাসাইনমেন্ট

নিজের সংযোগটা খুঁটিয়ে দেখুন। যে নেটওয়ার্ক আপনার নয়, সেখানে কিছু বদলাবেন না।

1. নিজের address, mask, gateway, DNS server আর দেখালে lease-এর সময় বের করুন: Windows-এ `ipconfig /all`, অনেক Linux সিস্টেমে
   `ip addr`, `ip route` আর `resolvectl status`।
2. "what is my IP" ধরনের একটি পেজ যে address দেখায়, তার সাথে আপনারটা মেলান। Router-এর পেজ খোলার অনুমতি থাকলে WAN address-টাও লিখুন।
   NAT কি একবার, দুবার, নাকি একবারও নেই?
3. একটি কোচিং সেন্টারের DHCP পরিকল্পনা করুন: 3টি printer, কর্মীদের 12টি PC, আর প্রায় 60 জন শিক্ষার্থী, যাঁরা প্রতি দুই ঘণ্টায় বদলান।
   subnet, pool, reservation আর lease time লিখুন, প্রতিটির কারণসহ।

## সারসংক্ষেপ

* DHCP চলে Discover, Offer, Request, Acknowledge দিয়ে, আর দেয় address, mask, gateway, DNS server ও lease time।
* Client lease-এর 50%-এ নবায়ন করে। ডিভাইস চলে গেলেও lease শেষ না হওয়া পর্যন্ত address আটকে থাকে।
* 169.254.x.x address মানে কোনো DHCP server উত্তর দেয়নি।
* Port translation-সহ NAT প্রতিটি private address ও port-কে একটি public port-এর সাথে মেলায়, আর টেবিল ধরে উত্তর ফেরে।
* বাইরে থেকে আসা নতুন connection-এর জন্য port forwarding লাগে, আর carrier-grade NAT-এর পেছনে সেটাও যথেষ্ট নয়।
* এরপর দেখবেন flow-গুলোর ভেতরটা: port, connection আর নির্ভরযোগ্য ডেলিভারি, TCP ও UDP দিয়ে।
