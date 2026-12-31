---
title: "Networking চিট শিট"
summary: "Layer, subnet টেবিল, address range, port, header-এর আকার, DNS record, Wi-Fi আর Windows ও Linux-এ সমস্যা খোঁজার কমান্ড।"
---

# Networking চিট শিট

নেটওয়ার্ক প্ল্যান বা configure করার সময়, কিংবা সমস্যা খুঁজতে গিয়ে চট করে দেখে নেওয়ার জন্য। এখানকার সব address হয় private range-এর, নয়তো
উদাহরণের জন্য রাখা range-এর। শুধু সেই নেটওয়ার্কেই পরীক্ষা বা capture করুন, যেখানে আপনার অনুমতি আছে।

## 1. Layer

| OSI | TCP/IP | ডেটার একক | উদাহরণ | কে পড়ে |
|---|---|---|---|---|
| 7 Application, 6 Presentation, 5 Session | Application | message | HTTP, DNS, SMTP | দুই প্রান্তের কম্পিউটার |
| 4 Transport | Transport | segment (TCP), datagram (UDP) | TCP, UDP | দুই প্রান্তের কম্পিউটার, firewall |
| 3 Network | Internet | packet | IPv4, IPv6, ICMP | router |
| 2 Data link | Link | frame | Ethernet, Wi-Fi | switch, access point |
| 1 Physical | Link | bit | তার, fibre, রেডিও | network card |

TLS থাকে transport আর application-এর মাঝে, ARP থাকে link আর internet-এর মাঝে। পথে প্রতিটি link-এ MAC address বদলায়। IP address একই
থাকে (NAT ছাড়া), আর প্রতিটি router TTL এক করে কমায়।

## 2. IPv4 subnet

| Prefix | Mask | Address | Host-এর জন্য | Block size |
|---|---|---|---|---|
| /8 | 255.0.0.0 | 16,777,216 | 16,777,214 | octet 1-এ 1 |
| /12 | 255.240.0.0 | 1,048,576 | 1,048,574 | octet 2-এ 16 |
| /16 | 255.255.0.0 | 65,536 | 65,534 | octet 2-এ 1 |
| /20 | 255.255.240.0 | 4,096 | 4,094 | octet 3-এ 16 |
| /21 | 255.255.248.0 | 2,048 | 2,046 | octet 3-এ 8 |
| /22 | 255.255.252.0 | 1,024 | 1,022 | octet 3-এ 4 |
| /23 | 255.255.254.0 | 512 | 510 | octet 3-এ 2 |
| /24 | 255.255.255.0 | 256 | 254 | octet 3-এ 1 |
| /25 | 255.255.255.128 | 128 | 126 | octet 4-এ 128 |
| /26 | 255.255.255.192 | 64 | 62 | octet 4-এ 64 |
| /27 | 255.255.255.224 | 32 | 30 | octet 4-এ 32 |
| /28 | 255.255.255.240 | 16 | 14 | octet 4-এ 16 |
| /29 | 255.255.255.248 | 8 | 6 | octet 4-এ 8 |
| /30 | 255.255.255.252 | 4 | 2 | octet 4-এ 4 |
| /31 | 255.255.255.254 | 2 | 2 (router-এর link, RFC 3021) | octet 4-এ 2 |
| /32 | 255.255.255.255 | 1 | একটিমাত্র address | octet 4-এ 1 |

```text
block size     256 - (mask-এর শেষ যে octet 0 নয়)
network        block size-এর সবচেয়ে বড় গুণিতক, যা address-এর চেয়ে বড় নয়
broadcast      network + আকার - 1
যত বড় লাগবে     ডিভাইস + router + network + broadcast, তারপর 2-এর পরের ঘাত
VLSM           সবচেয়ে বড় subnet আগে, তাহলে মাঝে ফাঁক পড়ে না
```

উদাহরণ: `192.168.10.77/26`-এর block size 64, তাই network হলো .64, host .65 থেকে .126, আর broadcast .127। মিলিয়ে নিন:

```python
import ipaddress

net = ipaddress.ip_interface("192.168.10.77/26").network
print(net, net.netmask, net.broadcast_address, net.num_addresses - 2)
```

এটা প্রিন্ট করে `192.168.10.64/26 255.255.255.192 192.168.10.127 62`।

## 3. Address range

| Range | অর্থ |
|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | private (RFC 1918) |
| `100.64.0.0/10` | carrier-grade NAT, provider আর গ্রাহকের মাঝে ব্যবহৃত |
| `127.0.0.0/8`, `::1` | loopback, এই কম্পিউটার নিজেই |
| `169.254.0.0/16` | link-local; সাধারণত মানে "কোনো DHCP server উত্তর দেয়নি" |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `2001:db8::/32` | documentation, উদাহরণে এগুলোই ব্যবহার করুন |
| `2000::/3` | global IPv6 |
| `fc00::/7`, বাস্তবে `fd...` | unique local IPv6, ভেতরে ব্যবহারের জন্য |
| `fe80::/10` | link-local IPv6, প্রতিটি interface-এর একটা থাকে |
| `ff00::/8` | IPv6 multicast; IPv6-এ broadcast নেই |

**IPv6 ছোট করে লেখা:** শুরুর শূন্যগুলো বাদ দিন, সবচেয়ে লম্বা শূন্য-group-এর সারিকে একবার `::` দিয়ে বদলান, অক্ষর ছোট হাতের। একটা LAN
মানে একটা /64।

## 4. পরিচিত port

| Port | Protocol | Service |
|---|---|---|
| 22 | TCP | SSH, SFTP |
| 25 | TCP | mail server থেকে mail server-এ SMTP |
| 53 | UDP ও TCP | DNS |
| 67 / 68 | UDP | DHCP server / client |
| 80 | TCP | HTTP |
| 123 | UDP | NTP, সময় |
| 443 | TCP ও UDP | HTTPS; UDP লাগে HTTP/3-এ (QUIC) |
| 445 | TCP | SMB, Windows-এ ফাইল শেয়ার |
| 465 / 587 | TCP | mail জমা দেওয়া: শুরু থেকেই TLS / STARTTLS |
| 853 | TCP | DNS over TLS |
| 993 | TCP | TLS সহ IMAP |
| 3306 | TCP | MySQL |
| 3389 | TCP ও UDP | Remote Desktop |
| 5432 | TCP | PostgreSQL |

0-1023 হলো system port, 1024-49151 user port, 49152-65535 dynamic port। Port নম্বর শুধু একটা প্রথা: প্রোগ্রাম অন্য port-এও শুনতে পারে।
445, 3306, 3389 বা 5432 কখনো পুরো ইন্টারনেটের জন্য খুলে রাখবেন না।

## 5. Header ও আকার

| Header | Byte | প্রধান field |
|---|---|---|
| Ethernet | 14 + 4 (FCS) | destination MAC, source MAC, type; VLAN tag থাকলে আরও 4 byte |
| IPv4 | option ছাড়া 20 | source, destination, TTL, protocol, length |
| IPv6 | 40 | source, destination, hop limit, next header |
| UDP | 8 | port, length, checksum |
| TCP | option ছাড়া 20 | port, sequence ও ACK number, flag, window |

```text
MTU 1500 - IPv4 20 - TCP 20 = 1460 byte ডেটা প্রতি segment-এ        IPv6: 1500 - 40 - 20 = 1440
MTU 1500 - IPv4 20 - ICMP 8 = 1472 byte, fragment ছাড়া সবচেয়ে বড় ping

EtherType   0800 IPv4     0806 ARP     86DD IPv6     8100 VLAN tag
```

| TCP flag | অর্থ |
|---|---|
| SYN, SYN-ACK, ACK | handshake; একটা SYN এক byte হিসেবে গোনা হয় |
| FIN | "আমার আর কিছু পাঠানোর নেই" |
| RST | connection সাথে সাথে শেষ করে; SYN-এর উত্তরে এলে: ওই port-এ কেউ শুনছে না |

```text
transmission time   bit-এ আকার / bandwidth                propagation time   দূরত্ব / সিগন্যালের গতি
TCP-র সীমা          bit-এ window / round trip time         65,535 byte, 80 ms: প্রায় 6.55 Mbit/s
```

## 6. DHCP, NAT, DNS

* **DHCP:** Discover, Offer, Request, Acknowledge। Lease-এর 50% পার হলে renew, 87.5% থেকে যেকোনো সার্ভারকে জিজ্ঞেস।
* **NAT** private address + port-কে public address + port-এর সাথে মেলায়। বাইরে থেকে ঢুকতে লাগে port forwarding। NAT firewall নয়।
* **DNS বদল:** পুরোনো উত্তর সর্বোচ্চ টেকে বদলের সময় + পুরোনো TTL পর্যন্ত। TTL আগেভাগে কমান।

| Record | এতে যা থাকে |
|---|---|
| A / AAAA | IPv4 / IPv6 address |
| CNAME | alias; একই নামে অন্য কোনো ডেটা থাকতে পারে না |
| MX | priority সহ mail server; CNAME-এর দিকে দেখানো যাবে না |
| NS / SOA | দায়িত্বে থাকা সার্ভার / zone-এর মূল তথ্য |
| TXT | মুক্ত লেখা, যেমন SPF |
| PTR | address থেকে নাম (reverse) |

## 7. Switching, routing, Wi-Fi

* **Switch:** source থেকে শেখে, destination টেবিলে খোঁজে। চেনা হলে forward। অচেনা বা broadcast হলে flood।
* **VLAN:** access port = একটা VLAN, trunk = 802.1Q tag সহ কয়েকটা। VLAN থেকে VLAN-এ যেতে router বা layer 3 switch লাগে।
* **Routing:** ক্রম যা-ই হোক, মেলে এমন সবচেয়ে লম্বা prefix জেতে। `0.0.0.0/0` সবার শেষ ভরসা। ফেরার পথেও route লাগে।
* **2.4 GHz:** channel 1, 6 আর 11, 20 MHz চওড়া। **5 ও 6 GHz:** জায়গা বেশি, দূরত্ব কম।
* **Signal:** -50 dBm খুব ভালো, -67 কলের জন্য যথেষ্ট, -80-র নিচে ভরসা নেই। 10 dB কম = power দশ ভাগের এক ভাগ।
* **নিরাপত্তা:** WPA3, অথবা AES আর লম্বা passphrase সহ WPA2। WEP বা WPA কখনোই নয়। অতিথিদের জন্য আলাদা VLAN।

## 8. পাঁচটি পরীক্ষা, পাঁচটি জায়গা

| # | প্রশ্ন | ফেল করলে যেখানে দেখবেন |
|---|---|---|
| 1 | Link আর ঠিকঠাক address আছে? | তার, Wi-Fi, DHCP |
| 2 | Gateway উত্তর দেয়? | VLAN, mask, switch, router |
| 3 | বাইরের কোনো address-এ পৌঁছায়? | routing, NAT, provider |
| 4 | নাম থেকে address আসে? | DNS |
| 5 | Service তার port-এ উত্তর দেয়? | firewall, service, TLS |

প্রথম যে পরীক্ষা ফেল করে, সেটাই জায়গা দেখিয়ে দেয়। **Refused** = মেশিন উত্তর দিয়েছে, ওই port-এ কেউ শুনছে না। **Timeout** = নীরবতা: firewall,
ভুল address বা ফেরার পথ নেই। শুধু ping ব্যর্থ হলে কিছু প্রমাণ হয় না, কারণ ICMP প্রায়ই আটকানো থাকে।

## 9. Windows ও Linux-এর কমান্ড

| কাজ | Windows | Linux |
|---|---|---|
| Address, gateway, DNS | `ipconfig /all` | `ip addr`, `ip route`, `resolvectl status` |
| নতুন DHCP lease | `ipconfig /release`, তারপর `ipconfig /renew` | সিস্টেমভেদে আলাদা, যেমন `nmcli` |
| প্রতিবেশী (ARP cache) | `arp -a` | `ip neigh` |
| পৌঁছানো যায়? | `ping -n 4 203.0.113.10` | `ping -c 4 203.0.113.10` |
| Router-গুলোর ভেতর দিয়ে পথ | `tracert -d 203.0.113.10` | `traceroute -n 203.0.113.10` |
| Routing table | `route print` | `ip route`, `ip route get 203.0.113.10` |
| DNS-কে জিজ্ঞেস | `nslookup www.example.com` | `dig www.example.com` |
| নির্দিষ্ট DNS server-কে জিজ্ঞেস | `nslookup www.example.com 192.0.2.53` | `dig @192.0.2.53 www.example.com` |
| DNS cache খালি করা | `ipconfig /flushdns` | `resolvectl flush-caches` |
| Port খোলা আছে? | `Test-NetConnection 192.0.2.10 -Port 443` (PowerShell) | `nc -vz 192.0.2.10 443` |
| এই মেশিনে কে শুনছে? | `netstat -ano` | `ss -tulpn` |
| HTTP ও TLS দেখা | `curl.exe -v https://www.example.com/` | `curl -v https://www.example.com/` |
| MTU পরীক্ষা | `ping -f -l 1472 192.0.2.10` | `ping -M do -s 1472 192.0.2.10` |

`192.0.2.x`, `198.51.100.x` আর `203.0.113.x` কখনো উত্তর দেয় না: নিজের নেটওয়ার্কের একটা address বসিয়ে নিন। `resolvectl` আছে শুধু
systemd-resolved চলা সিস্টেমে, আর `dig`, `nc` ও `traceroute` হয়তো আলাদা করে install করতে হবে।

নিজের মেশিনে সরু একটা filter দিয়ে কয়েকটা packet record করুন:

```bash norun
sudo tcpdump -ni any -c 20 'host 192.0.2.10 and tcp port 443'
```

কাজ শেষ হলে recording-টা মুছে ফেলুন। তাতে পাসওয়ার্ড আর ব্যক্তিগত বার্তা থাকতে পারে।
