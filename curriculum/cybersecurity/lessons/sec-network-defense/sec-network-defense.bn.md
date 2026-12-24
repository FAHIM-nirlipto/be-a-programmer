---
title: "Firewall, segmentation ও network defence"
objectives:
  - "default-deny নীতিতে firewall rule লেখা এবং rule-এর ক্রম কেন গুরুত্বপূর্ণ (first match wins) তা ব্যাখ্যা করা।"
  - "পাইথনের ipaddress মডিউল দিয়ে source ও destination address-কে CIDR range-এর সাথে আর port-কে range-এর সাথে মেলানো।"
  - "এমন segmented network ডিজাইন করা যেখানে প্রতিটি tier শুধু তার সত্যিকারের দরকারি জায়গাতেই পৌঁছাতে পারে।"
  - "least exposure, egress filtering এবং IDS ও IPS-এর পার্থক্য ব্যাখ্যা করা।"
quiz:
  - question: "একটি firewall-এ ক্রমানুসারে এই rule-গুলো আছে: (1) deny tcp any any 22, (2) allow tcp 10.0.9.0/24 any 22। 10.0.9.4-এর admin SSH করতে পারছেন না। কেন?"
    options:
      - "SSH TCP ব্যবহার করে না"
      - "first-match পদ্ধতিতে rule 2 দেখার আগেই rule 1 admin-এর packet-এর সাথে মিলে যায়"
      - "10.0.9.4 address-টি 10.0.9.0/24-এর ভেতরে নেই"
      - "firewall সবসময় allow rule সবার শেষে যাচাই করে"
    explanation: "বেশিরভাগ firewall প্রথম মিলে যাওয়া rule-এই থেমে যায়। সরু allow-এর ওপরে বসানো চওড়া deny সেটিকে ঢেকে দেয় - নির্দিষ্ট rule আগে রাখুন, সবকিছু ধরা rule সবার শেষে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "/24 প্রথম 24টি bit স্থির রাখে, তাই 10.0.1.0/24-এ পড়ে 10.0.1.0 থেকে 10.0.1.255। 10.0.2.1 আলাদা একটি /24-এ।"
  - question: এই network-এ কতটি address আছে?
    explanation: "32 - 28 = 4টি host bit, আর 2-এর ঘাত 4 মানে 16টি address (192.168.10.16 থেকে 192.168.10.31)।"
  - question: IDS ও IPS-এর প্রধান পার্থক্য কী?
    options:
      - "IDS ট্রাফিক encrypt করে, IPS decrypt করে"
      - "IDS নজর রাখে ও alert দেয়; IPS ট্রাফিকের পথেই বসে এবং যা ধরে তা আটকাতে পারে"
      - "IPS শুধু IPv6-এর জন্য"
      - "কোনো পার্থক্য নেই"
    explanation: "intrusion detection system ট্রাফিকের একটি কপি দেখে alert দেয়। intrusion prevention system থাকে inline, তাই packet ফেলে দিতে পারে - যার মানে একটি false positive আসল ব্যবহারকারীকেও আটকে দিতে পারে।"
  - question: "ডেটাবেস সার্ভার 0.0.0.0:5432-এ listen করছে, কিন্তু ব্যবহার করে শুধু একই মেশিনের app server। least exposure অনুযায়ী সবচেয়ে ভালো সমাধান কী?"
    options:
      - "port বদলে 15432 করা, যাতে আক্রমণকারী খুঁজে না পায়"
      - "127.0.0.1-এ (বা private interface-এ) bind করা এবং firewall-এ 5432 আটকানো"
      - "ডেটাবেসে আরও লম্বা পাসওয়ার্ড দিয়ে public রেখে দেওয়া"
      - "কিছুই না - ডেটাবেস তো পৌঁছানোর জন্যই"
    explanation: "যে সার্ভিসে পৌঁছানোই যায় না তাকে network থেকে আক্রমণও করা যায় না। অন্য port-এ সরানো আড়াল করা, সুরক্ষা নয়; port scanner প্রতিটি খোলা port খুঁজে পায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "10.0.2.0/24-এর প্রতিটি address 10.0.0.0/16-এর ভেতরে, কিন্তু /16-এর বেশিরভাগই /24-এর বাইরে।"
  - question: একটি stateful firewall আপনার web server-কে একটি update server-এ connection খুলতে দেয়। উত্তরগুলো ফিরে আসতে আর কী লাগবে?
    options:
      - "সব inbound ট্রাফিক অনুমোদন করা একটি rule"
      - "বাড়তি কিছুই না - firewall connection-টি মনে রাখে এবং তার উত্তর ঢুকতে দেয়"
      - "port 22 খোলার একটি rule"
      - "update চলাকালে firewall বন্ধ রাখা"
    explanation: "stateful firewall connection-এর হিসাব রাখে, তাই rule লেখা হয় যে পক্ষ connection শুরু করে তার জন্য। সব inbound খুলে দিলে default deny বাতিল হয়ে যায়।"
exercise:
  prompt: >
    একটি সার্ভারে এই listening port-গুলো দেখা যাচ্ছে। শুধু 80 ও 443 public হওয়া উচিত, আর 22-এ পৌঁছানো যাবে কেবল admin
    subnet থেকে। লুপটি সম্পূর্ণ করুন যাতে এটি ছোট থেকে বড় ক্রমে প্রতিটি port-এর জন্য `<port> <process>: public`,
    `<port> <process>: admin subnet only` অথবা `<port> <process>: close or bind to 127.0.0.1` প্রিন্ট করে।
  hint: "sorted(listening)-এর ওপর লুপ চালান। আগে `port in public`, তারপর `port in admin_only` যাচাই করুন, আর বাকি সবকিছুকে অপ্রয়োজনীয় exposure ধরুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিটি খোলা port একটি দরজা। আক্রমণকারীরা অবিরাম পুরো IPv4 internet scan করে, আর ভুল করে খোলা রয়ে যাওয়া কোনো ডেটাবেস, cache বা
debug port সাধারণত কয়েক ঘণ্টার মধ্যেই ধরা পড়ে। অনেক আসল ডেটা ফাঁস আদৌ কোনো চতুর hack ছিল না - শুধু authentication ছাড়া internet-এ
listen করা একটি Redis, Elasticsearch বা MongoDB।

network defence আপনার কোডের SQL injection বাগ সারাবে না, কিন্তু কোনো একটি জিনিস ভেঙে পড়ার পর **আক্রমণকারী কত দূর যেতে পারবে** তা
এটিই ঠিক করে। web server দখল হয়ে গেলেও network যদি তাকে শুধু ডেটাবেসের একটি port-এ যেতে দেয়, ক্ষতি সীমিত থাকে। আর সবাই যদি সবার
সাথে কথা বলতে পারে ("flat network"), একটি দুর্বল laptop-ই পুরো কোম্পানি হয়ে উঠতে পারে। এটি network-এ প্রয়োগ করা defence in depth।

বরাবরের মতোই: শুধু নিজের network, অথবা যা পরীক্ষা করার লিখিত অনুমতি আছে সেটিই scan ও test করুন। অনুমতিহীন scanning ও access
বেশিরভাগ দেশে অপরাধ (যেমন যুক্তরাষ্ট্রের CFAA, যুক্তরাজ্যের Computer Misuse Act, এবং বাংলাদেশে বলবৎ cyber আইন - Cyber Security
Act 2026; সর্বশেষ পাঠটি দেখে নিন)।

## সহজ ব্যাখ্যা

**firewall** প্রতিটি connection দেখে - protocol, source address, destination address, destination port - এবং একটি ক্রম-সাজানো
**rule** তালিকার সাথে মেলায়। প্রতিটি rule বলে *allow* অথবা *deny*।

* **প্রথম মিলটিই চূড়ান্ত (first match wins)।** rule যাচাই হয় ওপর থেকে নিচে, আর প্রথম যেটি মেলে সেটিই সিদ্ধান্ত দেয়। তাই ক্রমও
  নিরাপত্তার অংশ: সরু, নির্দিষ্ট rule আগে রাখুন, চওড়া rule পরে।
* **Default deny।** কিছুই না মিললে উত্তর *deny*। আপনি লেখেন কী অনুমোদিত; বাকি সব আটকানো। উল্টোটি ("deny না থাকলে allow") মানে
  প্রতিটি নতুন সার্ভিস ততক্ষণ খোলা, যতক্ষণ না কারও মনে পড়ে সেটি আটকাতে।
* **CIDR range** একগুচ্ছ address বোঝায়: `10.0.1.0/24` মানে "প্রথম 24টি bit স্থির" - 10.0.1.0 থেকে 10.0.1.255 পর্যন্ত 256টি
  address। `0.0.0.0/0` মানে প্রতিটি IPv4 address।
* **Stateful** firewall connection মনে রাখে: web server বাইরে কোনো connection খুললে তার উত্তর আপনাআপনি ঢুকতে পারে, তাই rule লিখতে
  হয় শুধু যেদিক থেকে connection *শুরু* হয় সেদিকের জন্য।

**Segmentation** network-কে কয়েকটি zone-এ ভাগ করে মাঝে firewall বসায়, যাতে প্রতিটি tier শুধু দরকারি জায়গায় পৌঁছায়। **Least
exposure** মানে সার্ভিস listen করবে শুধু যেখানে না করলেই নয় (`0.0.0.0`-এর বদলে `127.0.0.1`), আর ডিজাইনে থাকা port-গুলোই খোলা
থাকবে। **Egress filtering** *বাইরে যাওয়া* ট্রাফিকও সীমিত করে, যাতে সার্ভারে ঢোকা malware ইচ্ছামতো বাইরে যোগাযোগ করতে না পারে।

```text
   Internet
      |
      | শুধু tcp/443
      v
 +-----------+   শুধু tcp/5432    +-------------+
 | WEB tier  | -----------------> | DATA tier   |      Internet থেকে DATA tier-এ
 | 10.0.1.0/24                    | 10.0.2.0/24 |  <-- কোনো রাস্তাই নেই
 +-----------+                    +-------------+
      ^                                  ^
      |  শুধু tcp/22                     |  শুধু tcp/22
 +----------------------------------------------+
 | ADMIN subnet 10.0.9.0/24 (VPN + MFA)         |
 +----------------------------------------------+
```

**IDS** (intrusion detection system, যেমন passive mode-এ Suricata বা Zeek) ট্রাফিকের একটি কপি দেখে এবং **signature** (পরিচিত খারাপ
প্যাটার্ন) বা **anomaly** (অস্বাভাবিক আচরণ) ধরে alert দেয়। **IPS** বসে inline, আর যা চিহ্নিত করে তা ফেলে দিতে পারে। দুটিই লগ তৈরি
করে - যা আগের লেসনের detection rule-গুলোর খোরাক।

## বাস্তব জীবনের উপমা

একটি বড় হাসপাতাল প্রত্যেক অতিথিকে সব জায়গায় হাঁটতে দেয় না। মূল ফটক সবার জন্য খোলা, ওয়ার্ডে যেতে ভিজিটর ব্যাজ লাগে, ফার্মেসি ও
অপারেশন থিয়েটার খোলে কেবল কর্মীদের কার্ডে, আর সার্ভার রুমের একটিই দরজা, সাথে একটি লগ খাতা। প্রতিটি দরজার রক্ষীর কাছে একটি ছোট
তালিকা: "কর্মীর কার্ড আর B ধরনের ব্যাজ ঢুকতে পারবে; *বাকি কেউ নয়*"। সেই তালিকাই default deny-সহ firewall rule set, আর আলাদা
আলাদা zone হলো segmentation। চোর অপেক্ষাকক্ষে ঢুকে পড়লেও ফার্মেসিতে পৌঁছাতে পারে না।

## কোড উদাহরণ

একটি ছোট packet filter: ক্রম-সাজানো rule, `ipaddress` দিয়ে CIDR মেলানো, port range, first match wins, default deny।

```python
import ipaddress

# (action, protocol, source, destination, ports) - checked top to bottom, first match wins
RULES = [
    ("allow", "tcp", "any",         "10.0.1.10/32", "443"),   # public HTTPS to the web server
    ("allow", "tcp", "10.0.1.0/24", "10.0.2.20/32", "5432"),  # web tier -> database, nothing else
    ("allow", "tcp", "10.0.9.0/24", "10.0.0.0/16",  "22"),    # SSH only from the admin subnet
    ("deny",  "any", "any",         "any",          "any"),   # explicit default deny (logged)
]


def port_matches(spec, port):
    if spec == "any":
        return True
    if "-" in spec:
        low, high = map(int, spec.split("-"))
        return low <= port <= high                     # ranges are inclusive
    return port == int(spec)


def addr_matches(spec, ip):
    return spec == "any" or ipaddress.ip_address(ip) in ipaddress.ip_network(spec)


def decide(proto, src, dst, port):
    for number, (action, r_proto, r_src, r_dst, r_ports) in enumerate(RULES, start=1):
        if (r_proto in ("any", proto) and addr_matches(r_src, src)
                and addr_matches(r_dst, dst) and port_matches(r_ports, port)):
            return action.upper(), f"rule {number}"    # first match wins - stop here
    return "DENY", "no rule matched"                    # implicit default deny


packets = [
    ("tcp", "198.51.100.23", "10.0.1.10", 443),   # internet user -> website
    ("tcp", "198.51.100.23", "10.0.2.20", 5432),  # internet -> database directly
    ("tcp", "10.0.1.15",     "10.0.2.20", 5432),  # web server -> database
    ("tcp", "10.0.9.4",      "10.0.2.20", 22),    # admin laptop -> SSH on database
    ("tcp", "10.0.1.15",     "10.0.2.20", 22),    # web server -> SSH on database
]
for proto, src, dst, port in packets:
    verdict, reason = decide(proto, src, dst, port)
    print(f"{src} -> {dst}:{port} {verdict} ({reason})")
```

আউটপুট:

```text
198.51.100.23 -> 10.0.1.10:443 ALLOW (rule 1)
198.51.100.23 -> 10.0.2.20:5432 DENY (rule 4)
10.0.1.15 -> 10.0.2.20:5432 ALLOW (rule 2)
10.0.9.4 -> 10.0.2.20:22 ALLOW (rule 3)
10.0.1.15 -> 10.0.2.20:22 DENY (rule 4)
```

## ধাপে ধাপে বিশ্লেষণ

1. `RULES` একটি ক্রম-সাজানো লিস্ট। কমেন্টগুলো বলে প্রতিটি rule *কেন* আছে - আসল rule set-এও এটি দরকার, নইলে পুরোনো rule সরানোর
   সাহস কেউ পায় না।
2. `addr_matches` লেখাকে আসল অবজেক্টে রূপ দেয়: `ipaddress.ip_network("10.0.1.0/24")` ও `ipaddress.ip_address("10.0.1.15")`। `in`
   operator bit ধরে সঠিক মিল করে, যা `startswith("10.0.1.1")`-এর মতো স্ট্রিং কৌশল পারে না (সেটি ভুল করে 10.0.1.150-ও মিলিয়ে ফেলত)।
3. `port_matches` সমর্থন করে `any`, একটি port, এবং `8000-8100`-এর মতো **দুই প্রান্ত-সহ** range।
4. কোনো rule মিলতেই `decide` ফিরে আসে - লুপের ভেতরের এই `return`-ই "first match wins"।
5. শেষ rule-টি একটি স্পষ্ট deny-all। লুপের পরের `return "DENY"`-এর সাথে এটি বাড়তি মনে হতে পারে, কিন্তু স্পষ্ট catch-all rule
   কাজের, কারণ firewall সে যা আটকায় তা **লগ** করতে পারে।
6. ফলাফল দেখুন: internet ডেটাবেসে পৌঁছাতে পারে না, আর দখল হয়েছে বলে মনে হওয়া web server-ও পাশ ঘুরে ডেটাবেসে SSH করতে পারে না -
   পারে শুধু admin subnet। segmentation তার কাজ করছে।

## আরেকটি উদাহরণ

packet filter-টি উত্তর দেয় "এই packet-এর কী হবে?"। reviewer আরেকটি প্রশ্নও করেন: "এই তালিকার কোনো rule কি অকেজো?"। আগের কোনো rule
যদি একটি rule-এর মেলার সবকিছুই আগে ধরে ফেলে, তবে সেটি **shadowed**, অর্থাৎ কখনো কোনো সিদ্ধান্ত দেয় না। এই checker একটিও packet না
পাঠিয়ে তালিকাটিকে নিজের সাথে তুলনা করে এমন rule খুঁজে বের করে।

```python
import ipaddress

RULES = [
    ("allow", "any",         "10.0.1.10/32", "443"),
    ("deny",  "any",         "10.0.0.0/16",  "22"),
    ("allow", "10.0.9.0/24", "10.0.2.20/32", "22"),     # SSH for the admin subnet
    ("allow", "10.0.1.0/24", "10.0.2.20/32", "5432"),
]

def network(spec):
    return ipaddress.ip_network("0.0.0.0/0" if spec == "any" else spec)

def covers(earlier, later):
    _, e_src, e_dst, e_port = earlier
    _, l_src, l_dst, l_port = later
    return (network(l_src).subnet_of(network(e_src))
            and network(l_dst).subnet_of(network(e_dst))
            and e_port in ("any", l_port))

def shadowed(rules):
    found = []
    for i, later in enumerate(rules):
        for j, earlier in enumerate(rules[:i]):
            if covers(earlier, later):
                found.append((i + 1, j + 1, earlier[0] != later[0]))
                break
    return found

for number, by, conflict in shadowed(RULES):
    note = "and says the OPPOSITE" if conflict else "(duplicate)"
    print(f"rule {number} never runs: rule {by} covers it {note}")
```

এখানে নতুন যা আছে:

* checker-টি `subnet_of` দিয়ে **পুরো range** নিয়ে যুক্তি করে: পরের rule-এর সব source ও সব destination কি আগের rule-টির ভেতরেই
  আছে? এখানকার সব rule TCP-র, তাই protocol বাদ রাখা হয়েছে।
* এটি প্রিন্ট করে `rule 3 never runs: rule 2 covers it and says the OPPOSITE`। তালিকা দেখে মনে হয় admin-দের ঢুকতে দেওয়া হচ্ছে, অথচ
  তাঁরা বাইরে আটকা।
* উল্টো action-এর shadowed rule একটি আসল বাগ। একই action-এর হলে সেটি শুধু আবর্জনা।
* সমাধান হলো rule 3-কে rule 2-এর ওপরে তোলা। তখন সরু allow আগে যাচাই হয় আর চওড়া deny তবুও বাকি সবাইকে আটকায়।
* এই সহজ যাচাই একবারে আগের একটি rule-এর সাথে তুলনা করে, আর শুধু একক port বোঝে। আগের কয়েকটি rule মিলে যে rule-কে ঢেকে দেয় তা এটি
  ধরতে পারে না।

## সাধারণ ভুলগুলো

* debug করার সময় যোগ করা **"সাময়িক" any-any rule**, যা আর কখনো সরানো হয় না।
* **Shadowed rule** - নির্দিষ্ট rule-এর ওপরে চওড়া rule, ফলে নির্দিষ্টটি কখনো চলে না।
* তালিকার শেষে **default allow**, অথবা এমন firewall যার rule ফাইল load না হলে সব খুলে যায় (fail open)।
* "কাজ করছিল তাই" **0.0.0.0-এ bind করা সার্ভিস।** কোথায় কী সত্যিই listen করছে দেখতে `ss -tlnp` (Linux) চালান।
* **আড়াল দিয়ে নিরাপত্তা** - SSH-কে port 2222-এ সরালে লগের কোলাহল কমে, কিন্তু কিছুই সুরক্ষিত হয় না।
* **বাইরে যাওয়া ট্রাফিক উপেক্ষা করা।** egress rule না থাকলে দখল হওয়া সার্ভার আপনার ডেটা যেখানে খুশি পাঠাতে পারে।
* **IPv6 ভুলে যাওয়া।** একই host IPv6-এ হাট করে খোলা থাকলে নিখুঁত IPv4 rule set কোনো কাজের নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। নিজের কম্পিউটারে চালান; কোনো আসল network লাগবে না।

1. **ভেতরে না বাইরে?** `10.0.9.200` `10.0.9.0/25`-এর অন্তর্ভুক্ত কি না যাচাই করুন। *প্রত্যাশিত:* `False`।
2. **zone-এর আকার।** `172.16.4.0/22`-এ address-এর সংখ্যা প্রিন্ট করুন। *প্রত্যাশিত:* `1024`।
3. **ক্রম ভেঙে দেখুন।** packet filter-এর নিজের কপিতে `("deny", "tcp", "any", "any", "22")`-কে প্রথম rule হিসেবে যোগ করে admin
   laptop-এর packet আবার পরীক্ষা করুন। *প্রত্যাশিত:* `DENY (rule 1)`।

আসল কোনো rule তালিকা বদলানোর আগে লিখে রাখুন কোন packet-গুলো তবুও যেতে পারবে আর কোনগুলো তবুও আটকাবে।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট অনলাইন দোকানের network আঁকুন: একটি public ওয়েবসাইট, একটি ভেতরের admin panel, একটি API, একটি PostgreSQL ডেটাবেস ও একটি
Redis cache। প্রতিটি অংশকে একটি zone-এ রাখুন, তারপর ওপরের format-এ পুরো rule তালিকা লিখুন (সবচেয়ে নির্দিষ্টটি আগে, default deny
সবার শেষে)। আপনার বানানো দশটি packet - পাঁচটি যা যেতেই হবে, পাঁচটি যা যেতে পারবে না - উদাহরণের প্রোগ্রামে চালিয়ে প্রতিটি রায়
মিলিয়ে দেখুন। সবশেষে প্রতিটি rule কেন আছে তা এক বাক্যে লিখুন।

## সারসংক্ষেপ

* firewall প্রতিটি connection-কে ক্রম-সাজানো rule তালিকার সাথে মেলায়; প্রথম মিলে যাওয়া rule সিদ্ধান্ত দেয়।
* Default deny: ডিজাইনে যা দরকার শুধু তাই অনুমোদন করুন, বাকি সব আটকান - এবং আটকানোগুলো লগ করুন।
* CIDR range ও port range নিখুঁতভাবে মেলাতে হবে; `ipaddress` ব্যবহার করুন, কখনো স্ট্রিং prefix নয়।
* Segmentation ও least exposure একটি সিস্টেম ভেঙে পড়ার পর আক্রমণকারীর চলাচল সীমিত করে।
* IDS ধরে ও alert দেয়; IPS আটকাতেও পারে। দুটিই monitoring-এর উৎস, তার বিকল্প নয়।
