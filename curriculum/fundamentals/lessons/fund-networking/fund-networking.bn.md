---
id: fund-networking
title: "Networking-এর প্রাথমিক ধারণা: IP, DNS, Port আর localhost"
objectives:
  - IP অ্যাড্রেস কী তা ব্যাখ্যা করা, আর IPv4 থেকে IPv6, public থেকে private আলাদা করা।
  - DNS কীভাবে একটা domain নামকে IP অ্যাড্রেসে বদলায়, তা বর্ণনা করা।
  - port কী আর একটা কম্পিউটার কেন একসাথে অনেক সার্ভার চালাতে পারে, তা ব্যাখ্যা করা।
  - localhost আর 127.0.0.1 দিয়ে নিজের মেশিনের প্রোগ্রামে পৌঁছানো।
quiz:
  - question: DNS কী করে?
    options:
      - "আপনার traffic encrypt করে"
      - "example.com-এর মতো নামকে IP অ্যাড্রেসে অনুবাদ করে"
      - "প্রোগ্রামকে port বরাদ্দ দেয়"
      - "ডাউনলোড দ্রুত করে"
    explanation: DNS হলো ইন্টারনেটের ফোনবুক - এটা একটা domain নামের IP অ্যাড্রেস খুঁজে দেয়।
  - question: আপনার Spring Boot অ্যাপ ল্যাপটপে 8080 port-এ চলছে। কোন ঠিকানা সেটা ব্রাউজারে খুলবে?
    options: ["http://8080.localhost", "http://localhost:8080", "http://127.0.0.1/8080", "http://www.8080.com"]
    explanation: প্রথমে host (localhost), তারপর একটা colon আর port নম্বর।
  - question: এটা কী প্রিন্ট করে?
    explanation: 192.168.x.x হলো একটা private range, যা বাসা আর অফিসের নেটওয়ার্কের ভেতরে ব্যবহার হয়।
  - question: এটা কী প্রিন্ট করে?
    explanation: urlparse URL-কে ভাগ করে; hostname হলো নামের অংশ, আর স্পষ্ট করে লেখা port হলো 8443।
  - question: একটা সার্ভার কেন একই সাথে ওয়েব সার্ভার আর ডেটাবেস চালাতে পারে?
    options:
      - "কারণ তাদের IP অ্যাড্রেস আলাদা"
      - "কারণ প্রতিটি প্রোগ্রাম নিজের port-এ listen করে"
      - "কারণ DNS তাদের আলাদা করে"
      - "পারে না - দুটো কম্পিউটার লাগে"
    explanation: একটা IP অ্যাড্রেস, অনেক port। যেমন ওয়েব সার্ভার 443-এ আর PostgreSQL 5432-এ।
  - question: এটা কী প্রিন্ট করে?
    explanation: URL-এ port লেখা নেই, তাই u.port হলো None, আর তার বদলে HTTP-র ডিফল্ট port 80 ব্যবহার হয়।
  - question: আপনার অ্যাপ 8080 port-এ চলছে আর শুধু 127.0.0.1-এ listen করছে। একই Wi-Fi-তে থাকা একজন বন্ধু আপনার ল্যাপটপের ঠিকানার সাথে 8080 port লিখল। কী হবে?
    options:
      - "কাজ করবে, কারণ আপনারা একই Wi-Fi-তে"
      - "সংযোগ ব্যর্থ হবে, কারণ অ্যাপটা শুধু আপনার নিজের মেশিন থেকে সংযোগ নেয়"
      - "DNS আপনাআপনি ঠিকানা বদলে দেবে"
      - "বন্ধু অ্যাপটা 80 port-এ দেখবে"
    explanation: 127.0.0.1 হলো loopback অ্যাড্রেস। যে প্রোগ্রাম শুধু সেখানে listen করে, অন্য কোনো ডিভাইস তার কাছে পৌঁছাতে পারে না।
---

## কেন এটা গুরুত্বপূর্ণ

একটা একক স্ক্রিপ্টের বাইরে কিছু বানাতে গেলেই networking-এর সাথে দেখা হয়। "অ্যাপ ডেটাবেসে কানেক্ট করতে পারছে না", "port 8080
is already in use", "আমার মেশিনে চলে কিন্তু সার্ভারে না", "DNS এখনো propagate হয়নি" - ডেভেলপারের জীবনে এগুলো প্রতিদিনের বাক্য।
আপনাকে network engineer হতে হবে না, কিন্তু এক প্রোগ্রাম কীভাবে অন্যটিকে খুঁজে পায় তার পরিষ্কার ছবি থাকা দরকার। সেই ছবির চারটি
টুকরো: **IP অ্যাড্রেস**, **DNS**, **port** আর **localhost**।

## সহজ ব্যাখ্যা

**IP অ্যাড্রেস** - নেটওয়ার্কের প্রতিটি ডিভাইসের একটা ঠিকানা থাকে, যাতে তার কাছে ডেটা পৌঁছানো যায়, যেমন প্রতিটি বাড়ির একটা ডাক
ঠিকানা থাকে।

* **IPv4** দেখতে `142.250.183.14`-এর মতো: 0 থেকে 255-এর চারটি সংখ্যা। এমন ঠিকানা আছে মাত্র প্রায় 4.3 billion, যা পুরো বিশ্বের
  জন্য যথেষ্ট নয়।
* **IPv6** দেখতে `2001:db8::8a2e:370:7334`-এর মতো: অনেক লম্বা, ঠিকানার সংখ্যা কার্যত অফুরন্ত।
* `192.168.x.x`, `10.x.x.x` আর `172.16.x.x - 172.31.x.x`-এর মতো **private** অ্যাড্রেস বাসা বা অফিসের ভেতরে ব্যবহার হয়। আপনার
  router-এর ইন্টারনেটে একটাই **public** অ্যাড্রেস থাকে, যা সে আপনার সব ডিভাইসের মধ্যে ভাগ করে দেয়।

**DNS** (Domain Name System) - মানুষ মনে রাখে `github.com`, কম্পিউটারের দরকার IP অ্যাড্রেস। আপনি একটা নাম টাইপ করলে কম্পিউটার
একটা DNS resolver-কে জিজ্ঞেস করে "github.com-এর IP কী?" আর একটা সংখ্যা ফেরত পায়। উত্তর কিছু সময়ের জন্য cache করা থাকে
(*TTL*, time to live), তাই DNS-এর পরিবর্তন সবার কাছে পৌঁছাতে কয়েক মিনিট বা ঘণ্টা লাগতে পারে।

**Port** - IP অ্যাড্রেস ডেটাকে সঠিক *কম্পিউটারে* পৌঁছে দেয়; **port** পৌঁছে দেয় সেই কম্পিউটারের সঠিক *প্রোগ্রামে*। port হলো 0
থেকে 65535-এর মধ্যে একটা সংখ্যা। কয়েকটা সুপরিচিত:

| Port | সাধারণত যে ব্যবহার করে |
|---|---|
| 22 | SSH (remote terminal) |
| 80 | HTTP |
| 443 | HTTPS |
| 3306 | MySQL |
| 5432 | PostgreSQL |
| 1521 | Oracle Database |
| 8080 | development ওয়েব সার্ভারের প্রচলিত পছন্দ (Spring Boot-এর ডিফল্ট) |
| 5173 | Vite dev server (React ফ্রন্টএন্ড) |

একটা নির্দিষ্ট port-এ একবারে একটাই প্রোগ্রাম *listen* করতে পারে। এজন্যই মাঝে মাঝে "Address already in use" দেখেন।

**localhost** - একটা বিশেষ নাম, যার মানে সবসময় "এই কম্পিউটারটাই"। এটা `127.0.0.1` (IPv4) বা `::1` (IPv6)-এ resolve হয়।
localhost-এর traffic কখনো আপনার মেশিন ছেড়ে যায় না, তাই development-এর জন্য এটা আদর্শ।

**TCP আর UDP** - ডেটা পাঠানোর দুটি প্রচলিত উপায়। TCP নির্ভরযোগ্য আর ক্রম ঠিক রাখে (ওয়েব, ডেটাবেস, email); UDP দ্রুত, কিন্তু
packet হারাতে পারে (ভিডিও কল, গেম, DNS lookup)।

## বাস্তব জীবনের উপমা

একটা বড় অ্যাপার্টমেন্ট বিল্ডিং ভাবুন। বিল্ডিংটার **রাস্তার ঠিকানা** হলো IP অ্যাড্রেস। ভেতরের প্রতিটি **ফ্ল্যাট নম্বর** হলো port:
ডাকঘর (নেটওয়ার্ক) চিঠি বিল্ডিংয়ে পৌঁছে দেয়, আর ফ্ল্যাট নম্বর ঠিক করে সেটা 443 নম্বর ফ্ল্যাটের ওয়েব সার্ভার পাবে, নাকি 5432
নম্বর ফ্ল্যাটের ডেটাবেস। **DNS** হলো শহরের ডিরেক্টরি, যেখানে "রহমান পরিবার" খুঁজলে পান "বাড়ি 12, রোড 5"। আর **localhost** হলো
একটা চিরকুটে "নিজের কাছে" লিখে নিজের টেবিলেই রেখে দেওয়া - সেটা ডাকঘরে যায়ই না।

## ছবিতে ব্যাখ্যা

```text
 You type: https://shop.example.com/cart

 1. DNS lookup        shop.example.com  --->  [DNS resolver]  --->  203.0.113.25
 2. Connect           your laptop 192.168.1.10:53122  ===TCP===>  203.0.113.25:443
 3. HTTPS request     GET /cart
 4. Response          200 OK + HTML

 Inside the server 203.0.113.25:
   port 443  -> web server (nginx)
   port 8080 -> Java application (only reachable from inside)
   port 5432 -> PostgreSQL       (only reachable from inside)
```

## কোড উদাহরণ

standard library নেটওয়ার্কে হাত না দিয়েই অ্যাড্রেস আর URL বিশ্লেষণ করতে পারে।

```python
import ipaddress
from urllib.parse import urlparse

DEFAULT_PORTS = {"http": 80, "https": 443}

urls = [
    "https://shop.example.com/cart",
    "http://localhost:8080/api/health",
    "http://192.168.1.20:5173/",
]

for text in urls:
    u = urlparse(text)
    port = u.port or DEFAULT_PORTS[u.scheme]
    print(f"{u.hostname:18} port {port:5}  path {u.path}")

print()
for addr in ["127.0.0.1", "192.168.1.20", "10.0.0.5", "8.8.8.8", "::1"]:
    ip = ipaddress.ip_address(addr)
    kind = "loopback" if ip.is_loopback else "private" if ip.is_private else "public"
    print(f"{addr:13} IPv{ip.version}  {kind}")

network = ipaddress.ip_network("192.168.1.0/24")
print()
print("Addresses in", network, "=", network.num_addresses)
print("Is 192.168.1.77 inside?", ipaddress.ip_address("192.168.1.77") in network)
```

আসল কোনো নাম খুঁজতে নেটওয়ার্ক লাগে, তাই এই অংশটা `norun`:

```python norun
import socket
print(socket.gethostbyname("example.com"))   # asks DNS, prints an IPv4 address
print(socket.gethostbyname("localhost"))     # 127.0.0.1 - no network needed for this one
```

## ধাপে ধাপে বিশ্লেষণ

1. `urlparse(text)` URL-কে ভাগে ভাগ করে: `scheme` (`https`), `hostname`, `port`, `path`।
2. URL-এ port লেখা না থাকলে `u.port` হয় `None`, তাই `u.port or DEFAULT_PORTS[u.scheme]` HTTPS-এর জন্য 443 আর HTTP-র জন্য 80
   ধরে নেয় - ব্রাউজারও ঠিক এটাই করে।
3. f-string-এর `{u.hostname:18}` নামটাকে 18 ক্যারেক্টার পর্যন্ত ভরাট করে, যাতে কলামগুলো সোজা থাকে।
4. `ipaddress.ip_address(addr)` যাচাই করে টেক্সটটা বৈধ IP কিনা, আর এমন একটা object ফেরত দেয় যে তার `version` (4 বা 6) জানে,
   আর জানে সে loopback (`127.0.0.1`, `::1`) নাকি private।
5. `ip_network("192.168.1.0/24")` একটা পুরো range বর্ণনা করে। `/24` মানে প্রথম 24 bit স্থির, বাকি থাকে 8 bit = 256টি ঠিকানা।
   এই "CIDR" notation cloud আর Docker-এর সেটিংয়ে সারাক্ষণ দেখা যায়।
6. `in network` সদস্যতা যাচাই করে - একটা firewall rule-ও ঠিক এই প্রশ্নই করে।

## আরেকটি উদাহরণ

একটা মেশিনে প্রজেক্টের সার্ভিসগুলো চালু করার আগে দুটো জিনিস জানতে চান: কোনো দুটো কি একই port নিয়ে ঝগড়া করবে, আর কোনগুলোতে
অন্য কম্পিউটার থেকে পৌঁছানো যাবে?

```python
import ipaddress

services = [
    ("web app", "0.0.0.0", 8080),
    ("database", "127.0.0.1", 5432),
    ("old web app", "127.0.0.1", 8080),
    ("frontend", "127.0.0.1", 5173),
]

used = {}
for name, address, port in services:
    if port in used:
        print(f"{name}: cannot start, port {port} is taken by {used[port]}")
        continue
    used[port] = name
    if ipaddress.ip_address(address).is_loopback:
        reach = "only this machine"
    else:
        reach = "other machines too"
    print(f"{name}: port {port}, {reach}")
```

এখানে নতুন যা আছে:

* সার্ভার বেছে নেয় কোন অ্যাড্রেসে সে **listen** করবে। `127.0.0.1` শুধু local সংযোগ নেয়, আর `0.0.0.0` মানে "এই মেশিনের প্রতিটি
  network interface"।
* কোন port দখল হয়ে আছে তা একটা ডিকশনারি মনে রাখে, "Address already in use" এররের অনুকরণে। (এই সহজ মডেলে `0.0.0.0:8080`,
  `127.0.0.1:8080`-কেও আটকায়।)
* ডেটাবেস loopback-এই থাকে, development-এর সময় নিরাপদ পছন্দ।
* আউটপুট হলো `web app: port 8080, other machines too`, `database: port 5432, only this machine`,
  `old web app: cannot start, port 8080 is taken by web app` আর `frontend: port 5173, only this machine`।

## সাধারণ ভুলগুলো

* **"Connection refused"।** সাধারণত এর মানে ওই port-এ কেউ listen করছে না: সার্ভার চালু হয়নি, বা অন্য port-এ চালু হয়েছে। আগে
  startup log-এ port-টা দেখুন।
* **"Address already in use" / "Port 8080 was already in use"।** অন্য কোনো প্রোগ্রাম (প্রায়ই আপনার অ্যাপেরই পুরনো কপি) এখনো
  চলছে। সেটা বন্ধ করুন, বা অন্য port বেছে নিন।
* **Docker-এর ভেতরে localhost ব্যবহার।** container-এর ভেতরে `localhost` মানে *container নিজে*, আপনার ল্যাপটপ নয়। Docker
  শেখার সময় এটার সাথে দেখা হবে।
* **URL-এ port ভুলে যাওয়া।** `http://localhost/api` যায় 80 port-এ, 8080-এ থাকা আপনার অ্যাপে নয়।
* **ডেটাবেসের port ইন্টারনেটের জন্য খুলে রাখা।** ডেটাবেসে পৌঁছানো উচিত শুধু অ্যাপ্লিকেশন সার্ভার থেকে, সারা দুনিয়া থেকে নয়।
* **DNS সমস্যার দোষ কোডকে দেওয়া।** `ping example.com` ব্যর্থ হলেও `ping 93.184.215.14` কাজ করলে সমস্যা নাম resolve করায়, আপনার
  প্রোগ্রামে নয়।

## নিজে চেষ্টা করুন

একটা টার্মিনাল আর ওপরের কোড ব্যবহার করুন।

1. `ping -c 2 localhost` চালান (Windows-এ: `ping -n 2 localhost`)।
   *প্রত্যাশিত:* `127.0.0.1` বা `::1` থেকে দুটি reply।
2. আরেকটি উদাহরণে old web app-এর port বদলে `8081` করুন।
   *প্রত্যাশিত:* `old web app: port 8081, only this machine`।
3. `ipaddress` দিয়ে যাচাই করুন `172.20.1.5` আর `172.40.1.5` private কিনা।
   *প্রত্যাশিত:* `True`, তারপর `False`।

কিছু কানেক্ট না হলে ক্রমানুসারে জিজ্ঞেস করুন: সেটা কি চলছে, কোন port-এ, কোন অ্যাড্রেসে?

## ছোট অ্যাসাইনমেন্ট

1. নিজের IP অ্যাড্রেস খুঁজে বের করুন: Windows-এ `ipconfig`, Linux-এ `ip addr`, macOS-এ `ifconfig` বা System Settings।
   সেটা private নাকি public? ওপরের কোড দিয়ে যাচাই করুন।
2. টার্মিনালে `nslookup github.com` চালান আর যে IP অ্যাড্রেস ফেরত আসে তা লিখে রাখুন।
3. একটা খালি ফোল্ডারে `python -m http.server 8000` দিয়ে Python-এর ছোট্ট built-in ওয়েব সার্ভার চালু করুন, তারপর ব্রাউজারে
   `http://localhost:8000` খুলুন। এবার একই port-এ দ্বিতীয় একটা কপি চালু করার চেষ্টা করে এররটা পড়ুন। Ctrl+C দিয়ে দুটোই বন্ধ করুন।

## সারসংক্ষেপ

* **IP অ্যাড্রেস** কম্পিউটার খুঁজে দেয়; **port** সেই কম্পিউটারের প্রোগ্রাম খুঁজে দেয়।
* **DNS** নামকে IP অ্যাড্রেসে অনুবাদ করে আর উত্তরগুলো কিছু সময় cache করে রাখে।
* private range (`192.168.x.x`, `10.x.x.x`) থাকে local নেটওয়ার্কের ভেতরে; আপনার router একটা public IP ভাগ করে দেয়।
* **localhost** = `127.0.0.1` = এই মেশিন; development-এর জন্য আদর্শ।
* সুপরিচিত port: 22 SSH, 80 HTTP, 443 HTTPS, 5432 PostgreSQL, 8080 প্রচলিত dev server।
* এরপর শিখবেন এই সবকিছু নিরাপদ রাখতে: পাসওয়ার্ড, hashing, HTTPS আর least privilege।
