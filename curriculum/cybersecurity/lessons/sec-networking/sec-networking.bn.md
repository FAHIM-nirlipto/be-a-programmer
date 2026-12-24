---
title: "সিকিউরিটির জন্য নেটওয়ার্কিং: IP, Subnet, Port, DNS এবং HTTP"
objectives:
  - IPv4 address ও CIDR notation পড়া এবং পাইথনের ipaddress মডিউল দিয়ে একটি subnet-এ কী আছে তা বের করা।
  - private, public ও loopback address চেনা এবং log ও firewall rule-এ এগুলো কেন গুরুত্বপূর্ণ তা ব্যাখ্যা করা।
  - port, TCP বনাম UDP এবং three-way handshake ব্যাখ্যা করা।
  - DNS ও HTTP status code একজন defender-কে কী জানায় তা বর্ণনা করা।
quiz:
  - question: একটি /12 নেটওয়ার্কে কয়টি address থাকে? এটি কী প্রিন্ট করে?
    explanation: "একটি /12 32 bit-এর মধ্যে 12টি স্থির করে দেয়, host-এর জন্য থাকে 20 bit: 2 ** 20 = 1,048,576টি address।"
  - question: এটি কী প্রিন্ট করে?
    explanation: 172.16.0.0/12 চলে 172.16.0.0 থেকে 172.31.255.255 পর্যন্ত। 172.32.0.1 ঠিক বাইরে - "172 দিয়ে শুরু সবই private" ধরে নিলে এই চিরাচরিত ভুলটি হয়।
  - question: একটি ওয়েব সার্ভারের log-এ দেখা যাচ্ছে একটি address থেকে মিনিটে হাজার হাজার রিকোয়েস্ট, সবগুলোর উত্তর 401। সবচেয়ে সম্ভাব্য ঘটনা কী?
    options:
      - "সার্ভার overloaded"
      - "কেউ পাসওয়ার্ড বা token অনুমান করছে - প্রতিটি চেষ্টা unauthenticated বলে প্রত্যাখ্যাত হচ্ছে"
      - "পেজগুলো মুছে ফেলা হয়েছে"
      - "ক্লায়েন্টকে redirect করা হচ্ছে"
    explanation: "401 মানে 'authenticated নয়'। একটি উৎস থেকে হঠাৎ অনেক 401 পাসওয়ার্ড অনুমানের একটি চেনা লক্ষণ; defender এখানে rate limit (429) করবেন বা ব্লক করবেন।"
  - question: TCP ও UDP নিয়ে কোন বক্তব্যটি সঠিক?
    options:
      - "UDP three-way handshake দিয়ে সংযোগ তৈরি করে; TCP করে না"
      - "TCP connection-oriented এবং হারানো ডেটা আবার পাঠায়; UDP কোনো handshake বা পৌঁছানোর নিশ্চয়তা ছাড়াই শুধু datagram পাঠায়"
      - "HTTP সবসময় UDP ব্যবহার করে"
      - "port শুধু UDP-তে আছে"
    explanation: TCP-এর SYN, SYN-ACK, ACK handshake আর acknowledgement একে নির্ভরযোগ্য করে। UDP হালকা, DNS কুয়েরি, ভিডিও কল ও গেমে ব্যবহৃত হয়।
  - question: 127.0.0.1 যে একটি loopback address, তা কেন গুরুত্বপূর্ণ?
    options:
      - "এটি ইন্টারনেটের প্রধান router-এর address"
      - "এখানে পাঠানো ট্রাফিক কখনো মেশিন ছেড়ে বের হয় না, তাই শুধু 127.0.0.1-এ listen করা সার্ভিসে নেটওয়ার্ক থেকে পৌঁছানো যায় না"
      - "firewall সবসময় এটি ব্লক করে"
      - "এটি 10.0.0.0/8 নেটওয়ার্কের অংশ"
    explanation: কোনো admin সার্ভিসকে 0.0.0.0 (সব interface)-এর বদলে 127.0.0.1-এ bind করা সেটিকে নেটওয়ার্কের বাইরে রাখার একটি সহজ উপায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: 10.20.0.0/22 জুড়ে আছে 10.20.0.0 থেকে 10.20.3.255, তাই 10.20.2.0-এর পুরো /24 ভেতরে ধরে। /16 /22-এর চেয়ে বড়, তাই সেটি ভেতরে ধরতে পারে না।
  - question: একটি টেস্ট ডেটাবেস শুধু একই মেশিনের প্রোগ্রাম ব্যবহার করবে। কোন সেটআপ সবচেয়ে নিরাপদ?
    options:
      - "0.0.0.0-এ listen করুন এবং একটি অস্বাভাবিক port নম্বর বেছে নিন"
      - "শুধু 127.0.0.1-এ listen করুন, যাতে অন্য কোনো মেশিন সংযোগ করতে না পারে"
      - "public address-এ listen করুন এবং address-টি কাউকে দেবেন না"
      - "শুধু অফিস সময়ে firewall-এ 0.0.0.0/0 অনুমোদন দিন"
    explanation: loopback-এ listen করা সার্ভিসে নেটওয়ার্ক থেকে একেবারেই পৌঁছানো যায় না। অস্বাভাবিক port বা গোপন address সার্ভিসটিকে শুধু লুকায়, আর scanner তবুও খুঁজে পায়।
exercise:
  prompt: >
    একটি firewall rule 10.20.0.0/22 subnet-কে অনুমতি দেয়। প্রোগ্রামটি সম্পূর্ণ করুন যাতে এটি network address,
    broadcast address, ব্যবহারযোগ্য host address-এর সংখ্যা (সব address থেকে network ও broadcast বাদে), এবং দুটি
    address এর ভেতরে পড়ে কি না তা প্রিন্ট করে।
  hint: "net.broadcast_address, net.num_addresses - 2 এবং ipaddress.ip_address(text) in net ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি সিকিউরিটি alert-এ নেটওয়ার্কের তথ্য থাকে: উৎস address, গন্তব্য port, protocol, DNS নাম, HTTP status
code। যে SOC analyst বলতে পারেন না `10.4.2.17` কোম্পানির ভেতরে নাকি বাইরে ইন্টারনেটে, বা port 3389 খোলা থাকা
গুরুত্বপূর্ণ কি না, তিনি alert-টির triage করতে পারবেন না। firewall rule, cloud security group আর access list লেখা হয়
CIDR notation-এ, আর একটি মাত্র ভুল prefix length পুরো একটি নেটওয়ার্ক উন্মুক্ত করে দিতে পারে। আপনার network engineer
হওয়ার দরকার নেই, কিন্তু এই তথ্যগুলো সাবলীলভাবে পড়তে পারা দরকার।

## সহজ ব্যাখ্যা

**IP address।** একটি IPv4 address 32 bit-এর, লেখা হয় 0 থেকে 255-এর চারটি সংখ্যা দিয়ে: `192.168.10.42`। IPv6 address
128 bit-এর, লেখা হয় hexadecimal-এ: `2001:db8::1`।

**CIDR ও subnet।** `192.168.10.0/24` মানে "প্রথম 24 bit হলো network, বাকিটা host চেনায়"। স্থির bit যত কম, নেটওয়ার্ক তত
বড়:

```text
 192.168.10.0/24
 11000000.10101000.00001010 | 00000000
 <------ 24 network bits --> <8 host bits>  -> 2^8 = 256 addresses
 first: 192.168.10.0 (network)   last: 192.168.10.255 (broadcast)   usable: 254

 /32 = one address     /24 = 256     /16 = 65,536     /8 = 16,777,216     /0 = everything
```

**বিশেষ কিছু range** যা আপনি হরহামেশা দেখবেন:

| Range | অর্থ |
|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | private (RFC 1918) - বাড়ি ও কোম্পানির ভেতরে, ইন্টারনেটে route হয় না |
| `127.0.0.0/8`, `::1` | loopback - মেশিন নিজেই |
| `169.254.0.0/16` | link-local - যে মেশিন DHCP থেকে address পায়নি |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `2001:db8::/32` | ডকুমেন্টেশন ও উদাহরণের জন্য সংরক্ষিত |
| বাকি সব (বেশিরভাগ) | public ইন্টারনেট address |

**Port ও protocol।** IP address মেশিন খুঁজে দেয়; **port** (0-65535) খুঁজে দেয় সেই মেশিনের প্রোগ্রাম। প্রচলিত কিছু:
22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 3389 Remote Desktop, 5432 PostgreSQL। ইন্টারনেটে খোলা ডেটাবেস
port প্রায় প্রতিটি রিভিউতেই একটি finding।

**TCP** connection-oriented ও নির্ভরযোগ্য: এটি three-way handshake দিয়ে শুরু হয় এবং হারানো ডেটা আবার পাঠায়। **UDP**
কোনো handshake ছাড়াই শুধু datagram পাঠায় - দ্রুততর, DNS কুয়েরি, ভয়েস ও ভিডিওতে ব্যবহৃত।

```text
 client                     server:443
   | ---- SYN --------------->  |   "can we talk?"
   | <--- SYN-ACK ------------  |   "yes, I am listening"
   | ---- ACK --------------->  |   connection open, data flows
```

**DNS** নামকে address-এ বদলায়। রেকর্ডের ধরন: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail সার্ভার), `TXT`
(টেক্সট, SPF ও DMARC-এর মতো ইমেইল সিকিউরিটি রেকর্ডে ব্যবহৃত)। defender-রা DNS-এ নজর রাখেন, কারণ malware-কে কোথায়
সংযোগ করবে তা lookup করতে হয়, আর phishing-এ দেখতে-একই-রকম ডোমেইন (`mybank.example`-এর বদলে `rnybank.example`) ব্যবহার
হয়।

**HTTP status code** জানায় রিকোয়েস্টটির কী হলো: `200` OK, `301/302` redirect, `400` bad request, `401` authenticated
নয়, `403` authenticated কিন্তু অনুমতি নেই, `404` পাওয়া যায়নি, `429` অতিরিক্ত রিকোয়েস্ট (rate limited), `500` সার্ভার
error, `503` সার্ভিস অনুপলব্ধ। হঠাৎ অনেক 401 পাসওয়ার্ড অনুমানের ইঙ্গিত দেয়; `/wp-admin` বা `/.env`-এর মতো path-এ অনেক
404 স্বয়ংক্রিয় scanner-এর ইঙ্গিত দেয়; হঠাৎ 500-এর ঢেউ মানে হয়তো কেউ এমন ইনপুট পেয়েছে যা আপনার কোড ভেঙে দেয়।

## বাস্তব জীবনের উপমা

IP address হলো একটি ভবনের রাস্তার ঠিকানা, আর port হলো ভবনের ভেতরের ফ্ল্যাট নম্বর। subnet হলো একটি পাড়া: `/24` হলো 256টি
বাড়ির একটি ছোট গলি, `/16` পুরো একটি জেলা। private address হলো ভেতরের রুম নম্বর, ভবনের বাইরে যার কোনো অর্থ নেই। DNS হলো
ফোনবুক, যা "রহিমের ফার্মেসি"-কে রাস্তার ঠিকানায় বদলায়, আর HTTP status code হলো দোকানদারের ফিরিয়ে দেওয়া চিরকুট: "এই
নিন", "আগে পরিচয়পত্র দেখান", "এই ঘরে আপনার ঢোকার অনুমতি নেই", "আমরা বন্ধ"।

## কোড উদাহরণ

পাইথনের standard library-র `ipaddress` মডিউল bit-এর হিসাবটা আপনার হয়ে করে দেয় - আর ভুল গঠনের ইনপুট প্রত্যাখ্যান করে:

```python
import ipaddress

office = ipaddress.ip_network("192.168.10.0/24")
print("network:  ", office.network_address)
print("broadcast:", office.broadcast_address)
print("usable:   ", office.num_addresses - 2)

for text in ["192.168.10.42", "192.168.11.5", "127.0.0.1", "10.0.0.8", "11.22.33.44"]:
    ip = ipaddress.ip_address(text)
    print(f"{text:<14} in office: {str(ip in office):<5}  private: {str(ip.is_private):<5}  loopback: {ip.is_loopback}")

try:
    ipaddress.ip_address("192.168.10.300")
except ValueError as e:
    print("rejected:", e)
```

আউটপুট:

```text
network:   192.168.10.0
broadcast: 192.168.10.255
usable:    254
192.168.10.42  in office: True   private: True   loopback: False
192.168.11.5   in office: False  private: True   loopback: False
127.0.0.1      in office: False  private: True   loopback: True
10.0.0.8       in office: False  private: True   loopback: False
11.22.33.44    in office: False  private: False  loopback: False
rejected: '192.168.10.300' does not appear to be an IPv4 or IPv6 address
```

## ধাপে ধাপে বিশ্লেষণ

1. `ip_network("192.168.10.0/24")` একটি network অবজেক্ট বানায়। এটি কড়া: `192.168.10.5/24` error দেয়, কারণ host bit
   সেট করা আছে (নিচের দিকে network-এ নামিয়ে নিতে `strict=False` দিন)।
2. `network_address` ও `broadcast_address` হলো প্রথম ও শেষ address; কোনোটিই সাধারণ host-কে দেওয়া হয় না।
3. `ip in office` সত্যিকারের bit-স্তরের যাচাই, স্ট্রিং তুলনা নয়। `192.168.11.5` শুরু হয় "192.168.1" দিয়ে, অথচ সেটি
   অন্য একটি /24-এ - স্ট্রিং prefix দিয়ে যাচাই করলে এখানে ভুল হয়।
4. RFC 1918 address-এর জন্য `is_private` True, আর খেয়াল করুন মডিউলটি loopback ও অন্য কিছু বিশেষ range-কেও private ধরে -
   তাই আলাদা করতে হলে আগে `is_loopback` যাচাই করুন। পাইথনের ভার্সনভেদে কিছু flag সামান্য বদলেছে, তাই সতর্ক টুলগুলো যে
   range নিয়ে চিন্তিত তা স্পষ্ট করে তালিকাভুক্ত করে।
5. `11.22.33.44` সব বিশেষ range-এর বাইরে, তাই এটি public - সেখান থেকে আসা ট্রাফিক ইন্টারনেট থেকে এসেছে।
6. `300` কোনো বৈধ octet নয়, তাই `ip_address` `ValueError` তোলে। নিজের বানানো regular expression-এর বদলে মডিউল দিয়ে
   address যাচাই করলে parsing বাগের একটি পুরো শ্রেণি এড়ানো যায় (এটি `010.0.0.1`-এর মতো শুরুতে শূন্যও প্রত্যাখ্যান করে,
   যা আগে একেক টুল একেকভাবে ব্যাখ্যা করত)।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রশ্ন ছিল একটি address কোথায়। রিভিউয়ের একটি সাধারণ কাজ উল্টো প্রশ্ন করে: আপনার ল্যাবের firewall rule
দেখে বলুন, কোন rule অনেক বেশি মেশিনকে একটি সংবেদনশীল port-এ পৌঁছাতে দিচ্ছে? আমরা প্রতিটি rule বিচার করি তার উৎস network
ও port দিয়ে।

```python
import ipaddress

SENSITIVE = {22: "SSH", 3389: "Remote Desktop", 5432: "PostgreSQL"}
OFFICE = ipaddress.ip_network("192.168.10.0/24")

rules = [
    ("0.0.0.0/0", 443),
    ("0.0.0.0/0", 5432),
    ("192.168.10.0/26", 22),
    ("192.168.0.0/16", 3389),
]

for source, port in rules:
    net = ipaddress.ip_network(source)
    if port not in SENSITIVE:
        verdict = "ok (public service)"
    elif net.subnet_of(OFFICE):
        verdict = "ok (office only)"
    else:
        verdict = f"REVIEW: {net.num_addresses:,} addresses can reach {SENSITIVE[port]}"
    print(f"{source:<16} {port:<5} {verdict}")
```

এখানে নতুন যা আছে:

* `subnet_of` যাচাই করে একটি পুরো network আরেকটির ভেতরে ধরে কি না। `in` যাচাই করে একটি মাত্র address।
* `num_addresses` একটি prefix length-কে এমন সংখ্যায় বদলায় যা একজন ম্যানেজার বোঝেন। `{:,}` হাজারের কমা বসায়।
* private range-ও বেশি চওড়া হতে পারে: `192.168.0.0/16`-এ 65,536টি address, যা অফিসের তুলনায় অনেক বেশি।
* প্রথম ও তৃতীয় rule প্রিন্ট করে `ok (public service)` এবং `ok (office only)`। দ্বিতীয়টি প্রিন্ট করে
  `REVIEW: 4,294,967,296 addresses can reach PostgreSQL` আর চতুর্থটি
  `REVIEW: 65,536 addresses can reach Remote Desktop`।

## সাধারণ ভুলগুলো

* **range অনুমান করা।** "172 দিয়ে শুরু মানেই private" ভুল: শুধু 172.16.0.0 থেকে 172.31.255.255 private।
* **address-কে স্ট্রিং হিসেবে তুলনা।** টেক্সট হিসেবে `"10.0.0.10" < "10.0.0.9"` True। `ipaddress` অবজেক্ট ব্যবহার করুন।
* **"এক মিনিটের জন্য" `0.0.0.0/0` খোলা।** এই rule মানে পুরো ইন্টারনেট, আর সাময়িক rule প্রায়ই ভুলে থেকে যায়।
* **সার্ভিসকে সব interface-এ bind করা।** `0.0.0.0`-এ listen করা একটি development ডেটাবেসে মেশিনে পৌঁছাতে পারে এমন যে কেউ
  ঢুকতে পারে; সত্যিই শেয়ার করা দরকার না হলে `127.0.0.1`-এ bind করুন।
* **401 আর 403 গুলিয়ে ফেলা।** 401 মানে "আপনি কে?"; 403 মানে "আপনি কে তা জানি, আর উত্তর হলো না"।
* **উৎস address-এ চোখ বুজে ভরসা।** proxy বা load balancer-এর পেছনে log-এর address হতে পারে proxy-র নিজের, আর proxy নিজে
  সেট না করলে `X-Forwarded-For`-এর মতো header ক্লায়েন্ট জাল করতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি `ipaddress` মডিউল দিয়ে Playground-এ লিখুন।

1. **খুদে একটি নেটওয়ার্ক।** `10.0.0.0/30`-এ কয়টি address আছে প্রিন্ট করুন।
   *প্রত্যাশিত:* `4`।
2. **network বের করুন।** একটি host কনফিগার করা আছে `192.168.10.77/26` হিসেবে। `ip_network(..., strict=False)` দিয়ে তার
   network প্রিন্ট করুন, তারপর broadcast address। *প্রত্যাশিত:* `192.168.10.64/26`, তারপর `192.168.10.127`।
3. **কোন চতুর্থাংশ?** `.subnets(new_prefix=26)` দিয়ে `192.168.10.0/24`-কে ভাগ করুন এবং যে subnet-এ `192.168.10.200` আছে
   শুধু সেটি প্রিন্ট করুন। *প্রত্যাশিত:* `192.168.10.192/26`।

প্রতিটি অনুশীলন চালানোর আগে `2 ** (32 - prefix)` দিয়ে কাগজে উত্তরটা বের করে নিন।

## ছোট অ্যাসাইনমেন্ট

নিজের কম্পিউটারে আপনার মেশিন যে port-গুলোতে listen করছে তার তালিকা বের করুন (Windows-এ `netstat -an`, Linux-এ
`ss -tuln`) এবং প্রতিটির জন্য লিখুন: কোন প্রোগ্রাম, এটি `127.0.0.1`-এ নাকি সব interface-এ listen করছে, আর তার দরকার আছে
কি না। এরপর একটি পাইথন স্ক্রিপ্ট লিখুন যা stdin থেকে একটি বানানো ওয়েব log-এর কয়েকটি লাইন (`ip status path`) পড়ে এবং
প্রতিটি উৎস address-এর 401 ও 404 গোনে। শুধু নিজের মেশিন আর নিজের ডেটাই পরীক্ষা করুন।

## সারসংক্ষেপ

* IPv4 হলো 32 bit; CIDR `/n` প্রথম n bit স্থির করে, বাকি থাকে 2^(32-n)টি address।
* private (10/8, 172.16/12, 192.168/16), loopback (127/8) ও link-local (169.254/16) range-গুলো জেনে রাখুন।
* port প্রোগ্রাম চেনায়; TCP নির্ভরযোগ্য ও connection-ভিত্তিক, UDP পাঠিয়ে দিয়েই দায় শেষ।
* DNS নামকে address-এর সাথে মেলায় এবং detection-এর জন্য তথ্যের সমৃদ্ধ উৎস।
* log-এর HTTP status code অনুমান (401), scanning (404) ও ভাঙন (500) ধরিয়ে দেয়।
* স্ট্রিংয়ের কৌশলের বদলে parsing ও membership যাচাইয়ে `ipaddress` ব্যবহার করুন।
