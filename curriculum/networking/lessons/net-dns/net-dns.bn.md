---
title: "DNS"
objectives:
  - "আপনার কম্পিউটার থেকে resolver, root আর TLD হয়ে authoritative server পর্যন্ত একটি নামের পথ অনুসরণ করা।"
  - "ঠিক ধরনের record বাছা, আর CNAME ও MX-এর চেনা ভুলগুলো এড়ানো।"
  - "একটি পুরোনো উত্তর cache-এ কতক্ষণ টিকে থাকতে পারে তা হিসাব করা।"
  - "সার্ভিস বন্ধ না রেখে নতুন address-এ সরিয়ে নেওয়া, আর dig দিয়ে বদলটা যাচাই করা।"
quiz:
  - question: "আপনার ল্যাপটপ provider-এর resolver-কে www.example.com জিজ্ঞেস করল। এই নাম আগে কেউ চায়নি। চূড়ান্ত উত্তরটা কার জানা?"
    options:
      - "Root server-দের, কারণ ইন্টারনেটের সব নাম তাদের কাছে জমা"
      - ".com-এর সার্ভারদের, কারণ নামের শেষে .com আছে"
      - "example.com-এর authoritative server-দের"
      - "Default gateway-র"
    explanation: "Root আর TLD server শুধু বলে দেয় এরপর কোন সার্ভার দায়িত্বে আছে। example.com-এর record থাকে তার নিজের authoritative server-এ।"
  - question: "একটি A record-এর TTL ছিল 86400 সেকেন্ড। আপনি এখন address বদলালেন। কোনটি ঠিক?"
    options:
      - "কিছু resolver আরও 24 ঘণ্টা পর্যন্ত পুরোনো address দিতে পারে"
      - "সব ব্যবহারকারী সাথে সাথে নতুন address পান"
      - "সব ব্যবহারকারী ঠিক 24 ঘণ্টা পুরোনো address পান"
      - "Web server restart করার পরই বদলটা কার্যকর হয়"
    explanation: "প্রতিটি resolver নিজের কপি রাখে তার নিজের সময় ফুরানো পর্যন্ত। যে এক মিনিট আগে জিজ্ঞেস করেছে সে প্রায় এক দিন পুরোনোটা রাখবে, আরেকজন হয়তো এখনই নতুন করে জিজ্ঞেস করবে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "কপিটি 300 সেকেন্ড বৈধ। 1300-তে বাকি সময় 0, আর TTL 0 হলে cache থেকে আর উত্তর দেওয়া চলে না।"
  - question: "আপনি চান example.com নিজেই (www ছাড়া) shop.example.net-এর alias হোক, তাই এর জন্য একটি CNAME বানালেন। এটা চলে না কেন?"
    options:
      - "CNAME শুধু IP address-এর দিকে ইঙ্গিত করতে পারে"
      - "CNAME-কে একই domain-এর কোনো নামের দিকেই যেতে হয়"
      - "DNS থেকে CNAME record তুলে দেওয়া হয়েছে"
      - "যেখানে CNAME থাকে সেখানে অন্য কোনো record রাখা যায় না, অথচ example.com-এ অন্তত SOA আর NS record লাগেই"
    explanation: "এটা RFC 1034-এর নিয়ম। খালি domain-এর জন্য A আর AAAA record দিন, অথবা DNS provider-এর এমন বিশেষ সুবিধা নিন যা নিজেই গন্তব্যের address বের করে দেয়।"
  - question: "info@example.com-এর মেইল কোথায় দিতে হবে, তা অন্য mail server-দের জানায় কোন record?"
    options:
      - "সবসময় example.com-এর A record"
      - "example.com-এর MX record"
      - "info-র PTR record"
      - "mail-এর CNAME record"
    explanation: "MX একটি preference সংখ্যা-সহ mail server-দের নাম বলে, আর সবচেয়ে ছোট সংখ্যাটি আগে চেষ্টা করা হয়। কোনো MX record-ই না থাকলে তবেই প্রেরক domain-এর নিজের address-এ চেষ্টা করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "DNS-এর নাম পড়া হয় ডান থেকে বাঁয়ে: আগে top-level domain, তারপর domain, তারপর তার subdomain।"
  - question: "আপনি এক মিনিট আগেভাগে new.example.com খুলে NXDOMAIN পেলেন। এখন record-টি আছে, তবু আপনি NXDOMAIN-ই পাচ্ছেন, অথচ এক সহকর্মী পেজটা দেখছেন। কেন?"
    options:
      - "Record-টির ধরন ভুল"
      - "আপনার resolver নেতিবাচক উত্তরটা কিছুক্ষণের জন্য cache করে রেখেছে"
      - "আপনার সহকর্মী HTTP/3 ব্যবহার করছেন"
      - "NXDOMAIN মানে সার্ভারে চাপ বেশি"
    explanation: "\"এই নাম নেই\" - এই উত্তরও জমা থাকে। কতক্ষণ থাকবে তার সীমা দেয় zone-এর SOA record। আগে record বানান, তারপর পরীক্ষা করুন।"
exercise:
  prompt: >
    একটি record-এর TTL 86400 সেকেন্ড। পরিকল্পনা হলো আগে এটি কমিয়ে 300 করা, অপেক্ষা করা, তারপর address বদলানো। প্রোগ্রামটি অপেক্ষার
    সময় হিসাব করে, কিন্তু দুটি TTL উল্টে ফেলেছে। বদলের আগে ততক্ষণ অপেক্ষা করতে হবে, যতক্ষণ কোনো resolver-এর কাছে পুরোনো TTL থাকতে পারে। বদলের
    পরে পুরোনো address টিকতে পারে নতুন TTL-এর সমান সময়। এমনভাবে ঠিক করুন যেন প্রিন্ট হয়
    `wait 24.0 h before the change` আর `keep the old server 5.0 min after it`।
  hint: TTL কমানোর এক সেকেন্ড আগে যে resolver জিজ্ঞেস করেছে, সে এখনও পুরোনো মান ধরেই চলছে।
---

## কেন এটা গুরুত্বপূর্ণ

মানুষ মনে রাখে নাম, socket-এর লাগে address। মাঝখানে আছে DNS, মানে Domain Name System। প্রোগ্রামের প্রায় প্রতিটি কাজ শুরু হয় একটা DNS
প্রশ্ন দিয়ে: পেজ খোলা, API কল, ডেটাবেসে যুক্ত হওয়া, মেইল পৌঁছানো। উত্তর ভুল হলে বা দেরি হলে মনে হয় সব ভেঙে পড়েছে, অথচ সব সার্ভারই
চলছে।

কোনো কিছু সরানোর কাজ কেমন যাবে, সেটাও ঠিক করে DNS। একটা কোম্পানি hosting বদলাল, DNS-এ address বদলাল, পুরোনো সার্ভার বন্ধ করে দিল, আর
অর্ধেক গ্রাহক পরদিন পর্যন্ত error দেখলেন। এক ঘণ্টার পরিকল্পনা থাকলে কেউ টেরই পেত না। সেই পরিকল্পনাটাই এখানে শিখবেন।

## সহজ ব্যাখ্যা

**ছড়িয়ে থাকা একটি ঠিকানার খাতা।** সব নাম জানে এমন কোনো একক সার্ভার নেই। নামগুলো একটা গাছের মতো সাজানো, পড়তে হয় ডান থেকে বাঁয়ে: root,
তারপর `com` বা `bd` (top-level domain, TLD), তারপর `example.com`, তারপর `www.example.com`। গাছের যে অংশ আলাদাভাবে সামলানো হয়, তার নাম
**zone**। Zone-এর মালিক **authoritative server** চালান, আসল record থাকে সেখানেই।

**একটি প্রশ্নে চারটি ভূমিকা:**

1. **Stub resolver**, আপনার operating system-এর ভেতরে। সে শুধু প্রশ্ন করে আর অপেক্ষা করে। তার আগে নিজের cache আর `hosts` ফাইল দেখে নেয়।
2. **Recursive resolver**, যেটি চালায় আপনার provider, কোম্পানি বা কোনো public সার্ভিস। খাটুনিটা এর, আর উত্তর জমাও রাখে এ-ই।
3. **Root** আর **TLD** server। তারা address জানে না, তবে এরপর কোন সার্ভার দায়িত্বে তা বলে দেয়।
4. Domain-এর **authoritative server**। চূড়ান্ত উত্তর দেয় এটিই।

**যে record-গুলো রোজ লাগে:**

| ধরন | কোন প্রশ্নের উত্তর | উদাহরণ মান |
|---|---|---|
| `A` / `AAAA` | IPv4 / IPv6 address কোনটি? | `203.0.113.10` / `2001:db8::10` |
| `CNAME` | এই alias-এর আসল নাম কী? | `shops.example.net.` |
| `MX` | মেইল নেয় কোন সার্ভার? | `10 mail.example.com.` |
| `NS` | Zone-এর দায়িত্বে কোন কোন সার্ভার? | `ns1.example.com.` |
| `TXT` | যেকোনো লেখা, যেমন মেইলের জন্য SPF | `"v=spf1 mx -all"` |
| `PTR` | এই address-এর নাম কী (উল্টো খোঁজা)? | `mail.example.com.` |
| `SOA` | Zone-এর মূল তথ্য | serial number, নানা সময় |

**Caching ও TTL।** প্রতিটি record-এর একটি TTL থাকে, সেকেন্ডে। Resolver ততক্ষণ উত্তরটা রেখে দিতে পারে। লম্বা TTL মানে প্রশ্ন কম আর উত্তর
দ্রুত, ছোট TTL মানে বদল তাড়াতাড়ি পৌঁছায়। "এই নাম নেই" (NXDOMAIN) - এই উত্তরও জমা থাকে, আর কতক্ষণ থাকবে তার সীমা দেয় SOA record।

অনেকে বলেন, "DNS *propagate* হতে 48 ঘণ্টা লাগে"। আসলে কিছুই ছড়ায় না। পুরোনো কপিগুলোর মেয়াদ ফুরোয় মাত্র, আর কখন ফুরোবে তা আপনি হিসাব করতে
পারেন:

```text
 TTL 3600 s = 1 h.   আপনি record বদলালেন 10:20-এ।
 Resolver A জিজ্ঞেস করেছিল 09:50  -> কপি বৈধ 10:50 পর্যন্ত  -> আরও 30 মিনিট পুরোনো উত্তর
 Resolver B জিজ্ঞেস করেছিল 10:19  -> কপি বৈধ 11:19 পর্যন্ত  -> আরও 59 মিনিট পুরোনো উত্তর
 সবচেয়ে খারাপ অবস্থা: 10:20-এর ঠিক আগে জিজ্ঞেস করা -> 11:20 পর্যন্ত = বদলের সময় + পুরোনো TTL
```

**কীসে চড়ে যায়।** প্রশ্ন সাধারণত যায় UDP port 53-এ। উত্তর বেশি বড় হলে সেটি "truncated" চিহ্ন নিয়ে ফেরে, আর client আবার জিজ্ঞেস করে TCP
port 53-এ। তাই firewall-এ দুটোই খোলা রাখতে হয়। পুরোনো ধাঁচের DNS encrypt করা নয়। DNS over TLS (port 853) আর DNS over HTTPS মাঝপথের
লোকদের কাছ থেকে প্রশ্নগুলো আড়াল করে। **DNSSEC** মেটায় আরেকটা সমস্যা: এটি record-এ স্বাক্ষর দেয়, তাই resolver জাল উত্তর ধরতে পারে। কিন্তু
এতে কিছু গোপন থাকে না।

## বাস্তব জীবনের উপমা

কুড়িগ্রামের একটি গ্রামে আপনি একটা বাড়ি খুঁজছেন। জাতীয় ডাকঘর বলল: "বাড়িটা চিনি না, তবে কুড়িগ্রামের জেলা অফিস জানবে।" সেখানে শুনলেন:
"ইউনিয়ন অফিসে যান।" ইউনিয়ন অফিস বাড়িটা চেনে। আপনি হলেন recursive resolver, আর যে বন্ধু আপনাকে পাঠিয়েছে সে stub resolver।

ঠিকানাটা আপনি খাতায় টুকে রাখলেন, পাশে লিখলেন "এক মাস চলবে"। পরের বন্ধু চাইলে খাতা দেখেই বলে দেবেন। এর মধ্যে পরিবারটি বাসা বদলালে মাস শেষ
না হওয়া পর্যন্ত খাতাটা ভুল। গ্রামের কোনো দোষ নেই, আপনার কপিটাই পুরোনো।

## ছবিতে ব্যাখ্যা

```text
 laptop            provider-এর resolver
   |  www.example.com?  |
   |------------------->|  cache ফাঁকা
   |                    |---- www.example.com? ---> root          "com-এর সার্ভারদের জিজ্ঞেস করো"
   |                    |---- www.example.com? ---> com servers   "ns1.example.com-কে জিজ্ঞেস করো"
   |                    |---- www.example.com? ---> ns1           "A 203.0.113.10, TTL 300"
   |                    |  উত্তরটা 300 s জমা রাখে
   |<-------------------|
   |  203.0.113.10      |
   |                    |
   |  300 s-এর মধ্যে পরের যে গ্রাহক জিজ্ঞেস করবেন, তিনি cache থেকেই উত্তর পাবেন
```

## কোড উদাহরণ

এই প্রোগ্রামটি recursive resolver সাজে। প্রতিটি সার্ভার শুধু নিজের অংশটুকু জানে, আর একটি referral (`NS`) পরের সার্ভারে নিয়ে যায়।

```python
servers = {
    "root": {"com": ("NS", "com-server")},
    "com-server": {"example.com": ("NS", "example-server")},
    "example-server": {
        "example.com": ("A", "203.0.113.10"),
        "www.example.com": ("CNAME", "example.com"),
    },
}

def ask(server, name):
    zone = servers[server]
    if name in zone:
        return zone[name]
    labels = name.split(".")
    for i in range(1, len(labels)):
        parent = ".".join(labels[i:])
        if parent in zone and zone[parent][0] == "NS":
            return zone[parent]
    return ("NXDOMAIN", "-")

def resolve(name):
    server = "root"
    while True:
        kind, value = ask(server, name)
        print(f"  {server:<14} {name:<17} -> {kind} {value}")
        if kind == "NS":
            server = value
        elif kind == "CNAME":
            name, server = value, "root"
        else:
            return value

print("result:", resolve("www.example.com"))
print("result:", resolve("shop.example.com"))
```

আউটপুট:

```text
  root           www.example.com   -> NS com-server
  com-server     www.example.com   -> NS example-server
  example-server www.example.com   -> CNAME example.com
  root           example.com       -> NS com-server
  com-server     example.com       -> NS example-server
  example-server example.com       -> A 203.0.113.10
result: 203.0.113.10
  root           shop.example.com  -> NS com-server
  com-server     shop.example.com  -> NS example-server
  example-server shop.example.com  -> NXDOMAIN -
result: -
```

## ধাপে ধাপে বিশ্লেষণ

1. `ask` আগে হুবহু নামটা খোঁজে। না পেলে দায়িত্বে থাকা ওপরের zone খোঁজে আর referral-টা ফেরত দেয়।
2. `resolve` শুরু করে root থেকে, তারপর referral ধরে এগোয়। ল্যাপটপ এসবের কিছুই দেখে না।
3. `www.example.com`-এর উত্তর একটি CNAME, মানে alias। এবার resolver-কে **অন্য** নামটা খুঁজতে হবে। এখানে সে আবার root থেকে শুরু করে। আসল
   resolver পথটা এইমাত্র শিখেছে, তাই সোজা ঠিক সার্ভারে চলে যায়।
4. `shop.example.com`-ও authoritative server পর্যন্ত যায়, কিন্তু সেখানে এমন record নেই। NXDOMAIN বলার অধিকার শুধু এই সার্ভারেরই, কারণ zone-টির
   দায়িত্ব তার।

আসল নেটওয়ার্কে একই প্রশ্নগুলো করা যায় `dig` দিয়ে:

```bash norun
dig www.example.com A                    # ask your normal resolver
dig @ns1.example.com www.example.com A   # ask the authoritative server directly
dig +trace www.example.com               # follow the way from the root yourself
dig example.com MX +short                # only the values
```

একটি উদাহরণ উত্তর, একটু ছোট করে। `212` হলো resolver-এর cache-এ আর যত সময় বাকি:

```text
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 41873
;; ANSWER SECTION:
www.example.com.     212    IN   CNAME   example.com.
example.com.         212    IN   A       203.0.113.10
```

## আরেকটি উদাহরণ

এবার হিসাবে আসছে সময়। 1200 সেকেন্ডে address বদলাল। যে গ্রাহক cache রাখা একটি resolver-এর পেছনে আছেন, তিনি কখন টের পাবেন?

```python
history = [(0, "192.0.2.10", 3600), (1200, "198.51.100.7", 3600)]   # since when, address, ttl

def authoritative(now):
    valid = [entry for entry in history if entry[0] <= now]
    return valid[-1][1], valid[-1][2]

cached_address, expires = None, 0
for now in (600, 1190, 1300, 4100, 4200, 4300):
    if now >= expires:
        cached_address, ttl = authoritative(now)
        expires = now + ttl
        source = "asked"
    else:
        source = "cache"
    truth = authoritative(now)[0]
    note = "" if truth == cached_address else "  <- old address!"
    print(f"{now:>5}  {cached_address:<13} {source}{note}")
```

এখানে নতুন যা আছে:

* প্রোগ্রামটি cache-এর উত্তরকে authoritative server-এর সত্যিটার সাথে মিলিয়ে দেখে।
* 600-তে resolver জিজ্ঞেস করে, আর উত্তরটা রাখতে পারে 600 + 3600 = 4200 পর্যন্ত। 1300 আর 4100-এর লাইনের শেষে তাই `<- old address!`, যদিও বদল
  হয়েছে 1200-তে।
* ঠিক 4200-তে কপির মেয়াদ শেষ, resolver আবার জিজ্ঞেস করে, আর গ্রাহক পান `198.51.100.7`।
* **নিরাপদ পরিকল্পনা** বেরিয়ে আসে এখান থেকেই। TTL কমিয়ে 300 করুন আর *পুরোনো* TTL-এর সমান সময় অপেক্ষা করুন (এখানে এক ঘণ্টা)। তারপর address
  বদলান। দুটি সার্ভারই অন্তত আরও পাঁচ মিনিট চালু রাখুন, আরও ভালো হয় পুরোনোটায় রিকোয়েস্ট আসা থামা পর্যন্ত। শেষে TTL আবার বাড়িয়ে দিন।

## সাধারণ ভুলগুলো

* **Address বদলানোর মুহূর্তেই TTL কমানো।** Resolver-রা ততক্ষণে পুরোনো record পুরোনো TTL-সহ জমা রেখেছে। নতুন ছোট TTL কাজে লাগে শুধু তাদের, যারা
  এরপর জিজ্ঞেস করে।
* **পুরোনো সার্ভার সাথে সাথে বন্ধ করা।** কিছু প্রোগ্রাম TTL-এর চেয়েও বেশি সময় address রেখে দেয়। বন্ধ করার আগে পুরোনো সার্ভারের log দেখুন।
* **অন্য record-এর পাশে CNAME।** যে নামে CNAME আছে, সেখানে আর কোনো ডেটা রাখা যায় না। তাই খালি domain কখনো CNAME হতে পারে না।
* **MX একটি alias-এর দিকে তাক করা।** MX record-এর গন্তব্য এমন নাম হতে হবে যার নিজের A বা AAAA record আছে, CNAME নয়।
* **Zone file-এ ডট ভুলে যাওয়া।** শেষে ডট না থাকলে `shops.example.net` হয়ে যায় `shops.example.net.example.com.`।
* **শুধু নিজের resolver দিয়ে পরীক্ষা করা।** Authoritative server-কেও জিজ্ঞেস করুন। সেটা ঠিক আর আপনার resolver ভুল হলে শুধু অপেক্ষা করতে হবে।
* **নামের সমস্যায় সার্ভারকে সন্দেহ করা।** Address দিয়ে সংযোগ হয় কিন্তু নাম দিয়ে হয় না? আগে DNS দেখুন।

## নিজে চেষ্টা করুন

1. **সবচেয়ে খারাপ অবস্থার হিসাব।** TTL 14400 সেকেন্ড, address বদলাল 22:00-এ। পুরোনোটা কারও চোখে পড়তে পারে কখন পর্যন্ত?
   *প্রত্যাশিত:* পরদিন `02:00`।
2. **একটি record যোগ করুন।** প্রথম প্রোগ্রামে দিন `"shop.example.com": ("CNAME", "www.example.com")`। `shop.example.com` খুঁজতে ফলাফলের আগে
   কয় লাইন প্রিন্ট হয়? *প্রত্যাশিত:* `9`, তিনটি নামের প্রতিটির জন্য তিনটি করে।
3. **উল্টো দিক থেকে পরিকল্পনা।** সরানোর কাজ হবে শুক্রবার 20:00-এ, TTL 86400। TTL কমাতে হবে সবচেয়ে দেরিতে কখন? *প্রত্যাশিত:*
   `Thursday 20:00`।

DNS-এর পরিকল্পনা সবসময় পুরোনো TTL থেকে শুরু হয়, কারণ অন্যদের cache সেটা ধরেই চলছে।

## ছোট অ্যাসাইনমেন্ট

একটি স্কুল তাদের ওয়েবসাইট `192.0.2.50` থেকে `203.0.113.50`-তে সরাচ্ছে। মেইল আগের provider-এর কাছেই থাকবে। সব record-এর TTL: 43200।

1. Zone-টি ছোট একটি টেবিলে লিখুন: খালি domain, `www`, মেইল, name server। কোন record বদলাবে চিহ্ন দিন।
2. প্রতিটি ধাপের তারিখ আর সময়সহ একটি পরিকল্পনা লিখুন: TTL কমানো, বদল, যাচাই, বন্ধ করা, TTL বাড়ানো।
3. যে তিনটি `dig` কমান্ড দিয়ে বদলটা যাচাই করবেন সেগুলো লিখুন, আর কী দেখার আশা করছেন তা-ও।
4. পছন্দের কোনো domain-এর ওপর `dig` বা `nslookup` চালান। কী কী ধরনের record আছে, TTL কত? শুধু দেখুন, কিছু বদলাবেন না।

## সারসংক্ষেপ

* DNS হলো zone-এর একটি গাছ। Resolver root থেকে referral ধরে ধরে authoritative server-এ পৌঁছায়।
* A আর AAAA দেয় address, CNAME দেয় alias, MX দেয় mail server, NS দেয় দায়িত্বে থাকা সার্ভার।
* TTL শেষ না হওয়া পর্যন্ত উত্তর cache-এ থাকে, এমনকি "এই নাম নেই" উত্তরটাও।
* পুরোনো উত্তর সবচেয়ে বেশি টিকতে পারে বদলের সময় + পুরোনো TTL পর্যন্ত। তাই আগেভাগে TTL কমান, তারপর বদলান, তারপর বন্ধ করুন।
* কাউকে দোষ দেওয়ার আগে resolver আর authoritative server-এর উত্তর মিলিয়ে দেখুন।
* এরপর address-টা কাজে লাগাবেন: HTTP, TLS আর অন্য application protocol।
