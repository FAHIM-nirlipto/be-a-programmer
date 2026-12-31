---
title: "HTTP, TLS ও অন্যান্য Application Protocol"
objectives:
  - "একটি HTTP/1.1 বার্তা byte ধরে ধরে পড়া, আর HTTP/2 ও HTTP/3 কী বদলায় তা ব্যাখ্যা করা।"
  - "একটি পেজের round trip গোনা আর সময়টা কোথায় যায় তা বোঝানো।"
  - "একটি TLS certificate ঠিক কী প্রমাণ করে আর কী করে না, তা নিখুঁতভাবে বলা।"
  - "একটি মেইলের পথ বর্ণনা করা, আর দূর থেকে সার্ভারে ঢোকা ও ফাইল পাঠানোর জন্য ঠিক protocol বাছা।"
quiz:
  - question: "একটি ওয়েবসাইটের certificate বৈধ, ব্রাউজার কোনো সতর্কতা দেখাচ্ছে না। আপনি নিশ্চিতভাবে কী জানেন?"
    options:
      - "সাইটের পেছনের কোম্পানিটি সৎ"
      - "সার্ভারে কোনো নিরাপত্তার ফাঁক নেই"
      - "আপনি এমন সার্ভারের সাথে কথা বলছেন যার হাতে এই domain নামের key আছে, আর মাঝপথে কেউ ডেটা পড়তে বা বদলাতে পারছে না"
      - "সরকার সাইটটি যাচাই করেছে"
    explanation: "TLS নামটা প্রমাণ করে আর পথটা সুরক্ষিত রাখে। প্রতারকও নিজের domain-এর জন্য বৈধ certificate পেতে পারে, যেমন এমন নামের জন্য যা দেখতে আপনার ব্যাংকের মতো।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "শব্দটিতে 2টি character, আর UTF-8-এ প্রতিটির লাগে 3 byte। Content-Length গোনে byte, তাই সেটি হতো 6।"
  - question: "একটি IP address-এর একটিমাত্র সার্ভারে shop.example.com আর api.example.com দুটোই চলে। HTTP/1.1 রিকোয়েস্ট কোন সাইটের জন্য, সে কীভাবে জানে?"
    options:
      - "Host header থেকে"
      - "Client-এর source port থেকে"
      - "DNS record-এর TTL থেকে"
      - "জানার উপায় নেই, প্রতিটি সাইটের আলাদা address লাগে"
    explanation: "HTTP/1.1-এ Host header বাধ্যতামূলক। HTTPS-এ client নামটা TLS handshake-এও পাঠায় (SNI), যাতে সার্ভার ঠিক certificate বেছে নিতে পারে।"
  - question: "হারানো একটি packet HTTP/2-এর চেয়ে HTTP/3-কে কম ভোগায়। প্রধান কারণ কী?"
    options:
      - "HTTP/3 encryption ব্যবহার করে না"
      - "HTTP/3 হারানো ডেটা কখনো আবার পাঠায় না"
      - "HTTP/3 প্রতিটি packet দুবার পাঠায়"
      - "HTTP/3 চলে QUIC-এর ওপর, যে প্রতিটি stream আলাদাভাবে সাজায়; HTTP/2-তে TCP স্রোতের একটা ফাঁকই সব stream থামিয়ে দেয়"
    explanation: "TCP চেনে শুধু byte-এর একটা স্রোত। একটা টুকরো না এলে পেছনের সবকিছু অপেক্ষা করে। QUIC-ও হারানো ডেটা আবার পাঠায়, তবে অপেক্ষা করতে হয় শুধু ওই stream-কে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Head আর body-কে আলাদা করে একটি ফাঁকা লাইন। Status line-এর দ্বিতীয় শব্দটি code, আর 'no such page'-এ আছে 12টি character।"
  - question: "আপনার মেইল প্রোগ্রাম provider-এর মাধ্যমে একটি মেইল পাঠাচ্ছে। কোন কথাটি ঠিক?"
    options:
      - "আনা আর পাঠানো দুটোই হয় IMAP দিয়ে, SMTP তার পুরোনো নাম"
      - "সে SMTP দিয়ে মেইলটা তুলে দেয় (port 465 বা 587), আর প্রাপক তা পড়েন IMAP দিয়ে"
      - "সে সরাসরি প্রাপকের ফোনে যুক্ত হয়"
      - "মেইলের লেখা বয়ে নিতে সে DNS ব্যবহার করে"
    explanation: "SMTP মেইল নেয় প্রেরক থেকে সার্ভারে, আর এক সার্ভার থেকে আরেক সার্ভারে। IMAP mailbox পড়ার জন্য। DNS শুধু বলে কোন সার্ভার দায়িত্বে (MX)।"
  - question: "প্রতি রাতে একটি সার্ভারে নিজে থেকে ফাইল পাঠাতে হবে। কোনটি সবচেয়ে ভালো?"
    options:
      - "FTP, কারণ ফাইলের জন্য এটিই সবচেয়ে সরল protocol"
      - "Telnet, কারণ এটি সব সিস্টেমে চলে"
      - "SSH key-সহ SFTP, কারণ login আর ডেটা দুটোই encrypt করা থাকে আর port লাগে মাত্র একটি"
      - "TLS ছাড়া HTTP, কারণ সার্ভারটা দেশের ভেতরেই"
    explanation: "সাধারণ FTP আর Telnet নেটওয়ার্কে পাসওয়ার্ড পাঠায় এমনভাবে, যা যে কেউ পড়তে পারে। SFTP চলে SSH-এর ভেতরে, আর নামে মিল থাকলেও এটি FTP নয়।"
exercise:
  prompt: >
    এই সার্ভার বাংলা লেখাসহ একটি HTTP উত্তর বানায়। ব্রাউজারে লেখার শেষটা কাটা পড়ে, কারণ `Content-Length`-এ character গোনা হচ্ছে। গুনতে হবে
    UTF-8 লেখার byte। এমনভাবে ঠিক করুন যেন প্রিন্ট হয় `Content-Length: 26`।
  hint: আগে লেখাটাকে byte বানান। স্ট্রিংয়ের একটি মেথড আছে, encode()।
---

## কেন এটা গুরুত্বপূর্ণ

এতক্ষণে byte ঠিক প্রোগ্রামে ঠিক ক্রমে পৌঁছেছে। এবার দুই প্রোগ্রামকে একে অন্যের কথা বুঝতে হবে। এটাই **application protocol**-এর কাজ: কে
আগে কথা বলবে, বার্তা দেখতে কেমন হবে, ভুল হলে তার মানে কী।

HTTP আপনি রোজই ব্যবহার করেন, বেশিরভাগ সময় এমন library দিয়ে যা সবকিছু আড়াল করে রাখে। যতক্ষণ চলে, আরামই লাগে। তারপর একদিন শুক্রবার সন্ধ্যায়
certificate-এর মেয়াদ ফুরোয়, সার্ভার 20 ms-এ উত্তর দিলেও পেজ আসতে তিন সেকেন্ড লাগে, কিংবা SSH হঠাৎ সাবধান করে দেয় যে কেউ হয়তো আড়ি পাতছে।
তখন জানতে হয় library-র নিচে আসলে কী ঘটছে।

## সহজ ব্যাখ্যা

Method, status code আর header আপনি HTTP ও JSON-এর লেসন থেকেই চেনেন। এখানে আমরা এক ধাপ গভীরে যাব।

**HTTP/1.1 আসলে সাধারণ লেখা।** একটি রিকোয়েস্ট মানে একটি শুরুর লাইন, কিছু header, একটি ফাঁকা লাইন আর চাইলে একটি body। প্রতিটি লাইন শেষ হয়
`\r\n` দিয়ে। দুটি header সবচেয়ে জরুরি। `Host` বলে কোন ওয়েবসাইট, কারণ একই address-এ অনেক সাইট থাকে। আর `Content-Length` বলে body কত
**byte**-এর। দৈর্ঘ্য পরিষ্কার না থাকলে প্রাপক জানত না TCP স্রোতের কোথায় বার্তাটা শেষ।

**ভার্সনগুলো** অর্থ একই রাখে (GET মানে GET, 404 মানে 404), বদলায় বয়ে নেওয়ার উপায়:

| ভার্সন | কীসের ওপর চলে | নতুন কী |
|---|---|---|
| HTTP/1.1 | TCP | প্রতি connection-এ একটার পর একটা উত্তর, তাই ব্রাউজার কয়েকটা connection খোলে |
| HTTP/2 | TCP, ব্রাউজারে সবসময় TLS-সহ | binary frame, একসাথে অনেক রিকোয়েস্ট (stream), সংকুচিত header |
| HTTP/3 | UDP-র ওপর QUIC | stream-গুলোকে একে অন্যের জন্য অপেক্ষা করতে হয় না, TLS 1.3 ভেতরেই থাকে, শুরু হয় দ্রুত |

**TLS** TCP আর অ্যাপ্লিকেশনের মাঝখানে একটা সুরক্ষিত পথ বসায়। TLS-এর ভেতরে HTTP চললে সেটাই HTTPS। TLS 1.3-এ (RFC 9846, আগে ছিল RFC 8446)
ব্যাপারটা এভাবে এগোয়:

1. Client পাঠায় *ClientHello*: কোন কোন algorithm সে পারে, key exchange-এ তার অংশ, আর সাধারণত সার্ভারের নাম (SNI)।
2. সার্ভার তার অংশ দিয়ে উত্তর দেয়। এবার দুজনেই একই গোপন key হিসাব করতে পারে, আড়ি পাতা লোক পারে না। এখান থেকে সবকিছু encrypt করা।
3. সার্ভার তার **certificate** পাঠায়, আর তার সাথে মেলা private key দিয়ে handshake-এ স্বাক্ষর করে।
4. Client certificate যাচাই করে: আমি বিশ্বাস করি এমন কোনো authority কি এতে স্বাক্ষর করেছে? নামটা কি ঠিক? আজকের তারিখ কি মেয়াদের ভেতরে? সব ঠিক
   থাকলে তবেই সে রিকোয়েস্ট পাঠায়।

**কী প্রমাণ হয়:** অন্য প্রান্তের হাতে এই *নামের* key আছে, আর মাঝপথে কেউ ডেটা পড়ছে না বা বদলাচ্ছে না। **কী প্রমাণ হয় না:** কোম্পানিটা সৎ,
সার্ভারটা নিরাপদ, বা *আপনি* কে। শেষেরটার জন্য আছে login।

**মেইলে** দুই ধরনের protocol লাগে। **SMTP** বয়ে নেয়: আপনার প্রোগ্রাম মেইলটা provider-এর হাতে তুলে দেয় (port 465, শুরু থেকেই TLS, অথবা 587,
STARTTLS-সহ)। Provider DNS-এ প্রাপকের MX record খোঁজে, তারপর এক সার্ভার থেকে আরেক সার্ভারে port 25-এ মেইলটা এগিয়ে দেয়। **IMAP** পড়ে:
প্রাপকের প্রোগ্রাম mailbox-এ উঁকি দেয় (port 993, TLS-সহ)।

**SSH** (port 22) আপনাকে অন্য একটি মেশিনে সুরক্ষিত terminal দেয়। এখানে সাধারণত কোনো certificate authority থাকে না। সার্ভারের থাকে একটি
**host key**, আর প্রথমবার ঢোকার সময় আপনার client সেটা মনে রাখে। **SFTP** SSH-এর ভেতর দিয়ে ফাইল পাঠায়। পুরোনো **FTP** পাসওয়ার্ড পাঠায়
এমনভাবে, যা পড়া যায়, আর ডেটার জন্য বাড়তি connection খোলে, যা firewall আর NAT-এর সাথে ঝামেলা করে।

## বাস্তব জীবনের উপমা

Certificate হলো জাতীয় পরিচয়পত্রের মতো। এটি প্রমাণ করে, ইনি সত্যিই নাসরিন আক্তার। তিনি আপনার ধার শোধ করবেন কি না, তা প্রমাণ করে না। আর
ব্রাউজার হলো ব্যাংকের কর্মকর্তা: কার্ডটা কি ঠিক অফিস থেকে দেওয়া, ছবি কি মেলে, মেয়াদ কি আছে?

HTTP/1.1 হলো এক লাইনের একটি কাউন্টার: সামনে কারও ঝামেলার কাজ থাকলে সবাই আটকে যায়। HTTP/2-তে কাউন্টার অনেক, কিন্তু সব কাগজ আসে একটাই কনভেয়ার
বেল্টে। বেল্ট থামলে সব কাউন্টার বসে থাকে। HTTP/3 প্রতিটি কাউন্টারকে নিজের বেল্ট দেয়।

SSH হলো ব্যবসার কোনো অংশীদারের সাথে প্রথম দেখার মতো। আপনি মুখটা মনে রাখেন। পরেরবার অন্য কেউ দরজা খুলে "আমিই সেই লোক" বললে টাকা দেওয়ার আগে
আপনি খোঁজ নেন।

## ছবিতে ব্যাখ্যা

```text
 HTTPS with TCP and TLS 1.3                    HTTP/3 with QUIC

 client                    server              client                    server
   | SYN ------------------> |                   | ClientHello ----------> |
   | <-------------- SYN-ACK |  1 round trip     | <--- ServerHello, cert  |  1 round trip
   | ACK, ClientHello -----> |                   | GET /  ---------------> |
   | <--- ServerHello, cert  |  1 round trip     | <--------------- 200 OK |  1 round trip
   | GET /  ---------------> |
   | <--------------- 200 OK |  1 round trip
                                               total: 2 round trips
 total: 3 round trips
```

প্রতি round trip 80 ms হলে প্রথম উত্তর আসে 240 ms বা 160 ms পরে, সাথে যোগ হয় DNS আর সার্ভারের নিজের কাজ।

## কোড উদাহরণ

এই ছোট্ট সার্ভার কাঁচা byte নেয়, socket থেকে ঠিক যেভাবে আসে, আর একই address-এ দুটি ওয়েবসাইট চালায়।

```python
SITES = {"shop.example.com": "Welcome to the shop", "api.example.com": "চা: 15"}

def parse(raw):
    head, body = raw.split(b"\r\n\r\n", 1)
    lines = head.decode("ascii").split("\r\n")
    method, path, version = lines[0].split(" ")
    headers = {}
    for line in lines[1:]:
        name, value = line.split(":", 1)
        headers[name.lower()] = value.strip()
    return method, path, headers, body

def answer(raw):
    method, path, headers, body = parse(raw)
    if "host" not in headers:
        status, text = "400 Bad Request", "Host is missing"
    elif headers["host"] not in SITES:
        status, text = "404 Not Found", "unknown site"
    else:
        status, text = "200 OK", SITES[headers["host"]]
    data = text.encode("utf-8")
    head = f"HTTP/1.1 {status}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: {len(data)}\r\n\r\n"
    return head.encode("ascii") + data

for host in ("Host: shop.example.com", "HOST:api.example.com", "Host: old.example.com", "X-Test: 1"):
    reply = answer(f"GET / HTTP/1.1\r\n{host}\r\n\r\n".encode("ascii"))
    lines = reply.split(b"\r\n")
    print(f"{host:<24} {lines[0].decode():<25} {lines[2].decode()}")
```

আউটপুট:

```text
Host: shop.example.com   HTTP/1.1 200 OK           Content-Length: 19
HOST:api.example.com     HTTP/1.1 200 OK           Content-Length: 10
Host: old.example.com    HTTP/1.1 404 Not Found    Content-Length: 12
X-Test: 1                HTTP/1.1 400 Bad Request  Content-Length: 15
```

## ধাপে ধাপে বিশ্লেষণ

1. `raw.split(b"\r\n\r\n", 1)` কাটে প্রথম ফাঁকা লাইনে। তার আগের সবটা head, পরের সবটা body।
2. প্রথম লাইনে তিনটি অংশ: method, path আর version। `split(":", 1)` কাটে শুধু প্রথম colon-এ, কারণ মানের ভেতরেও colon থাকতে পারে, যেমন
   `Host: localhost:8080`।
3. Header-এর নামে ছোট-বড় হাতের অক্ষরে তফাত নেই। `name.lower()` তাই `Host` আর `HOST`-কে এক করে দেয়।
4. `Host` header ঠিক করে কোন ওয়েবসাইট। HTTP/1.1-এ এটি ছাড়া রিকোয়েস্ট ভুল, আর উত্তর হতেই হবে 400।
5. `len(data)` গোনে byte। `চা: 15`-তে 6টি character, কিন্তু 10 byte, কারণ বাংলা character দুটির প্রতিটির লাগে 3 byte।
6. ডেটার আগে আসে status line, দুটি header আর একটি ফাঁকা লাইন। Client ঠিক `Content-Length` পরিমাণ byte পড়ে আর জেনে যায় উত্তর শেষ। তাই
   connection-টা পরের রিকোয়েস্টের জন্য খোলা রাখা যায়।

আসল নেটওয়ার্কে এর সবটাই চোখে দেখা যায়:

```bash norun
curl -v https://example.com/                                     # handshake, headers and body
curl -sI https://example.com/                                    # only the headers
openssl s_client -connect example.com:443 -servername example.com   # certificate chain and dates
```

## আরেকটি উদাহরণ

সার্ভার দ্রুত, তবু পেজ ধীর কেন? 6টি ফাইলের একটি পেজের round trip গুনে আমরা চারটি উপায় মিলিয়ে দেখব।

```python
FILES = 6

def total(setup, mode):
    if mode == "new connection each time":
        return FILES * (setup + 1)
    if mode == "one after the other":
        return setup + FILES
    return setup + 2            # first the page, then all other files together

ways = [
    ("HTTP/1.1, TLS 1.2", 3, "new connection each time"),
    ("HTTP/1.1, TLS 1.3", 2, "one after the other"),
    ("HTTP/2,   TLS 1.3", 2, "all together"),
    ("HTTP/3,   QUIC   ", 1, "all together"),
]
for name, setup, mode in ways:
    trips = total(setup, mode)
    print(f"{name}  {mode:<25} {trips:>2} round trips  {trips * 80:>4} ms at 80 ms")
```

এখানে নতুন যা আছে:

* `setup` হলো প্রথম রিকোয়েস্টের আগের round trip-এর সংখ্যা: TCP-র 1টি, তারপর TLS 1.2 হলে আরও 2টি, TLS 1.3 হলে আরও 1টি। QUIC দুটোই একবারে সারে।
* ফলাফল `24`, `8`, `4` আর `3` round trip, মানে 1920, 640, 320 আর 240 ms। সার্ভার কিন্তু একটুও দ্রুত হয়নি।
* সবচেয়ে বড় লাভ একই connection বারবার ব্যবহারে। তাই আগে দেখুন আপনার client সত্যিই তা করে কি না। পাইথনে যেমন একটি session বা connection pool
  এই কাজ করে।
* মডেলটি সরল। ব্রাউজার একসাথে কয়েকটি HTTP/1.1 connection খোলে, আর বড় ফাইলে TCP window-র কারণে বাড়তি round trip লাগে।

## সাধারণ ভুলগুলো

* **"তালা চিহ্ন মানে সাইটটা আসল।"** এর মানে *নামটা* ঠিক। নামটা পড়ুন। `bank.example.com.pay.example.net`-এর মালিক `example.net`।
* **Error এড়াতে certificate যাচাই বন্ধ করা** (`verify=False`, `curl -k`)। তখন মাঝখানের যে কেউ সার্ভার সাজতে পারে। আসল কারণটা সারান: ভুল
  নাম, পেরিয়ে যাওয়া মেয়াদ, না থাকা intermediate certificate, বা ভুল ঘড়ি।
* **Byte-এর বদলে character গোনা।** ইংরেজি লেখায় কেউ টের পায় না। বাংলায় উত্তরের শেষটা কাটা পড়ে।
* **নবায়ন করতে ভুলে যাওয়া।** Certificate-এর শেষ তারিখ আছে। নবায়ন স্বয়ংক্রিয় করুন, আর কয়েক সপ্তাহ আগে সাবধান করবে এমন নজরদারিও রাখুন।
* **UDP 443 বন্ধ রেখে অবাক হওয়া।** তাহলে HTTP/3 চলে না। ব্রাউজার HTTP/2-তে ফিরে যায়, তাই ধীর হয়, কিন্তু অচল হয় না।
* **বদলে যাওয়া host key নিয়ে SSH-এর সতর্কতা উপেক্ষা করা।** প্রায়ই সার্ভার নতুন করে ইনস্টল হয়েছে, তবে আক্রমণও হতে পারে। আগে নিরাপদ উৎস থেকে
  পাওয়া fingerprint-এর সাথে মেলান।
* **পথে TLS থাকলে জমা রাখাও encrypt করা, এমন ভাবা।** মাঝের প্রতিটি mail server-এ মেইলটা পড়া যায়।

## নিজে চেষ্টা করুন

1. **দৈর্ঘ্য হিসাব করুন।** `Price: ৳`-এর পরেই `50` থাকলে UTF-8-এ মোট কত byte? ৳ চিহ্নটির লাগে 3 byte। *প্রত্যাশিত:* `12`।
2. **Round trip গুনুন।** দ্বিতীয় প্রোগ্রামে `FILES = 20` দিন। *প্রত্যাশিত:* `80`, `22`, `4` আর `3` round trip।
3. **নাম পড়ুন।** `*.example.com`-এর certificate কি `shop.example.com`, `a.shop.example.com` আর `example.com`-এর জন্য বৈধ?
   *প্রত্যাশিত:* `yes`, `no`, `no`। তারা চিহ্নটি ঠিক একটি label-এর জায়গা নেয়।

দ্বিতীয়টায় দেখুন কোন সংখ্যাগুলো বদলায়নি। পাশাপাশি চলা stream-এর সুবিধা এটাই।

## ছোট অ্যাসাইনমেন্ট

প্রায়ই ব্যবহার করেন এমন একটি ওয়েবসাইট নিন। শুধু দেখবেন, আক্রমণ বা বদল কিছুই করবেন না।

1. ব্রাউজারের developer tools খুলে *Network* ট্যাবে যান, পেজটা reload করুন। *Protocol* কলামটি চালু করুন। কোন ভার্সনগুলো দেখছেন (`h2`, `h3`)?
2. প্রথম রিকোয়েস্টের সময়ের হিসাব দেখুন। DNS, connection, TLS আর অপেক্ষায় কত সময় গেল?
3. Certificate-টা দেখুন: কোন কোন নামের জন্য বৈধ, কে দিয়েছে, মেয়াদ কবে শেষ?
4. প্রযুক্তির লোক নন এমন একজন ম্যানেজারের জন্য আধা পৃষ্ঠার নোট লিখুন: "তালা চিহ্নটা আমাদের গ্রাহককে কী বলে, আর কী বলে না?"

## সারসংক্ষেপ

* HTTP/1.1 বার্তা মানে শুরুর লাইন, header, ফাঁকা লাইন আর একটি body, যার দৈর্ঘ্য দেওয়া থাকে byte-এ।
* HTTP/2 একটি TCP connection-এ অনেক stream পাঠায়। HTTP/3 QUIC ব্যবহার করে, তাই কিছু হারালে আটকায় শুধু একটি stream।
* TLS সার্ভারের নাম প্রমাণ করে আর পথ সুরক্ষিত রাখে। সততা নিয়ে কিছুই বলে না।
* দূরত্বের দাম round trip-এ দিতে হয়। বড় সার্ভার কেনার আগে একই connection বারবার ব্যবহার করুন।
* SMTP মেইল বয়, IMAP পড়ে, SSH দেয় সুরক্ষিত terminal, আর FTP-র জায়গা নিয়েছে SFTP।
* এরপর সব মিলিয়ে কাজ: একটি ছোট নেটওয়ার্কের পরিকল্পনা আর ধাপে ধাপে ত্রুটি খোঁজা।
