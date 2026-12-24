---
title: "Real-Time ফিচার: Polling, Server-Sent Events ও WebSocket"
objectives:
  - স্পষ্ট কারণ দেখিয়ে polling, server-sent events ও WebSocket-এর মধ্যে একটি বেছে নেওয়া।
  - event id ও বিরতির পরে আবার শুরু করা সহ একটি server-sent event stream পাঠানো ও গ্রহণ করা।
  - ক্রমে বাড়তে থাকা, এলোমেলো বিরতিতে reconnect করা, যাতে একটি restart নিজের সার্ভারের উপরেই আক্রমণ না হয়ে যায়।
  - হারানো, দুবার আসা ও দেরিতে আসা বার্তা সামলানো, এবং দীর্ঘস্থায়ী connection নিরাপদ রাখা।
quiz:
  - question: একটি পেজে একটি পার্সেলের অবস্থা দেখানো হয়, যা দিনে বার তিনেক বদলায়। শুরুটা কীভাবে করা সবচেয়ে বুদ্ধিমানের?
    options:
      - "message broker সহ একটি WebSocket"
      - "polling, যেমন পেজটি চোখের সামনে থাকলে মিনিটে একবার"
      - "প্রতি সেকেন্ডে পেজ reload করা"
      - "প্রতিটি দর্শকের জন্য একটি server-sent event stream"
    explanation: এক মিনিটের দেরিতে কারো ক্ষতি নেই, আর polling-এর জন্য নতুন কোনো পরিকাঠামো লাগে না। real-time প্রযুক্তির খরচ চলতেই থাকে, তাই তার পেছনে কারণ থাকা চাই।
  - question: server-sent events সম্পর্কে কোন কথাটি ঠিক?
    options:
      - "একই stream-এ ব্রাউজার ও সার্ভার দুজনেই যেকোনো সময় পাঠাতে পারে"
      - "শুধু সার্ভার পাঠায়; ব্রাউজার নিজেই আবার connect করে এবং শেষ যে event id দেখেছে তা জানায়"
      - "এর জন্য sse:// দিয়ে শুরু হওয়া বিশেষ protocol লাগে"
      - "ভিডিওর মতো binary ডেটাও এতে পাঠানো যায়"
    explanation: SSE হলো একটি সাধারণ HTTP রেসপন্স, যা শেষ হয় না। এটি একমুখী ও শুধু লেখার জন্য, তবে reconnect ও Last-Event-ID ব্রাউজারে আগে থেকেই তৈরি।
  - question: প্রতিটি চেষ্টার আগে কতক্ষণ অপেক্ষা করতে হবে, এটি তার হিসাব। কী প্রিন্ট করে?
    explanation: বিরতি প্রতিবার দ্বিগুণ হয়, কিন্তু 20 সেকেন্ডের সীমা কখনো ছাড়ায় না।
  - question: reconnect-এর বিরতিতে একটি এলোমেলো অংশ (jitter) যোগ করা হয় কেন?
    options:
      - "সার্ভারের ঠিকানা লুকাতে"
      - "যাতে একসাথে connection হারানো হাজার হাজার client একই মুহূর্তে ফিরে না আসে"
      - "কারণ ব্রাউজার নির্দিষ্ট সময়ের timer চালাতে দেয় না"
      - "যাতে বার্তাগুলো ঠিক ক্রমে আসে"
    explanation: restart-এর পরে সব client একই গণনা শুরু করে। এলোমেলো অংশ না থাকলে তারা ঢেউয়ের মতো ফেরে, আর প্রতিটি ঢেউ সার্ভারকে আবার ফেলে দিতে পারে।
  - question: event id আসে লেখা হিসেবে। এটি কী প্রিন্ট করে?
    explanation: লেখার তুলনা হয় অক্ষর ধরে ধরে, আর "1" আসে "9"-এর আগে। তুলনা করার আগে id-কে সংখ্যায় বদলে নিন।
  - question: reconnect-এর পরে client এমন একটি order event পেল, যেটি সে আগেই পেয়েছে। সবচেয়ে ভালো প্রতিক্রিয়া কোনটি?
    options:
      - "এটিকে error ধরে connection বন্ধ করা"
      - "উপেক্ষা করা, কারণ শেষ যেটি নিয়ে কাজ হয়েছে তার চেয়ে এর id নতুন নয়"
      - "এর টাকাটা মোটের সাথে আবার যোগ করা"
      - "পেজ reload করা"
    explanation: সাবধান থাকতে সার্ভার শেষ কয়েকটি event আবার পাঠালে একই বার্তা দুবার আসা স্বাভাবিক। যে client শেষ id মনে রাখে, সে নিশ্চিন্তে উপেক্ষা করতে পারে।
  - question: login cookie দিয়ে একটি WebSocket খোলা হচ্ছে। handshake-এর সময় সার্ভারকে নিজে কী যাচাই করতে হবে?
    options:
      - "কিছুই না, কারণ CORS WebSocket-কে রক্ষা করে"
      - "Origin header এবং ব্যবহারকারীর session"
      - "শুধু ব্রাউজারের version"
      - "পর্দার আকার"
    explanation: অন্য সাইট socket খুললেও ব্রাউজার cookie পাঠিয়ে দেয়, আর CORS তা ঠেকায় না। তাই সার্ভার অনুমোদিত সাইটের তালিকার সাথে Origin মেলায় এবং session যাচাই করে।
exercise:
  prompt: >
    `nextDelay(attempt, random)`-এর কাজ মিলিসেকেন্ডে অপেক্ষার সময় ফেরত দেওয়া: শুরু 1000 থেকে, প্রতি চেষ্টায় (0, 1, 2...)
    দ্বিগুণ, তবে কখনো 30000-এর বেশি নয়। তারপর এর একটি অংশ এলোমেলো করুন: বিরতির অর্ধেক নির্দিষ্ট, বাকি অর্ধেক `random`
    (0 থেকে 1) দিয়ে গুণ হবে। পূর্ণসংখ্যায় round করুন। শুরুর কোড সবসময় এক সেকেন্ড অপেক্ষা করে।
  hint: "const full = Math.min(30000, 1000 * 2 ** attempt); ফলাফল হলো full / 2 + (full / 2) * random।"
---

## কেন এটা গুরুত্বপূর্ণ

একজন ক্রেতা বিরিয়ানি অর্ডার করে পেজের দিকে তাকিয়ে আছেন: গ্রহণ হলো? রান্না হচ্ছে? রওনা দিয়েছে? দোকানদার চান অর্ডার আসামাত্র একটি শব্দ
শুনতে। দুজন শিক্ষক একই রুটিন সম্পাদনা করছেন। সব ক্ষেত্রেই আসল ঘটনাটি ঘটে সার্ভারে, পেজ load হওয়ার *পরে*, অথচ HTTP-র সোজা নিয়ম:
জিজ্ঞেস না করলে সার্ভার কথা বলে না।

এই নিয়মের পাশ কাটানোর কয়েকটি পথ আছে, আর নতুনরা প্রায়ই সবকিছুর জন্য সবচেয়ে বড়টি, মানে WebSocket, বেছে নেন। তারপর আসে চমক:
লিফটে ঢুকলে connection চলে যায়, বার্তা দুবার আসে, একটি deployment দশ হাজার ব্যবহারকারীকে একই সেকেন্ডে বের করে দেয়। কোন কৌশল কোথায়
মানায় আর খারাপ connection-এ কীভাবে টিকে থাকতে হয়, এই লেসনে তা-ই দেখবেন। দ্বিতীয় অংশটিই বেশি কঠিন।

## সহজ ব্যাখ্যা

| | Polling | Server-sent events (SSE) | WebSocket |
|---|---|---|---|
| ধারণা | প্রতি n সেকেন্ডে আবার জিজ্ঞেস | একটি HTTP রেসপন্স, যা শেষ হয় না | খোলা একটি দুমুখো লাইন |
| দিক | ব্রাউজার জিজ্ঞেস করে | সার্ভার থেকে ব্রাউজারে | দুই দিকেই |
| দেরি | সর্বোচ্চ n সেকেন্ড | প্রায় নেই | প্রায় নেই |
| Reconnect | দরকার নেই | তৈরিই আছে | আপনাকে লিখতে হয় |
| বিশেষ প্রয়োজন | কিছুই না | proxy-তে buffering বন্ধ | proxy ও সার্ভারের সাপোর্ট, `ws://` বা `wss://` |
| যেখানে মানায় | অবস্থা দেখার পেজ, ধীর পরিবর্তন | notification, live তালিকা, অগ্রগতি | chat, গেম, একসাথে সম্পাদনা |

**Long polling** হলো polling-এর এক আত্মীয়: খবর না আসা পর্যন্ত, অথবা ধরুন 30 সেকেন্ড পার না হওয়া পর্যন্ত, সার্ভার উত্তর আটকে
রাখে। সাধারণ রিকোয়েস্ট দিয়েই এতে দেরি কম হয়।

প্রশ্নগুলো এই ক্রমে করলে ভালো: *তথ্যটি এক মিনিট পুরোনো হলে কি চলে?* তাহলে poll করুন। *খবর কি শুধু সার্ভারের কাছেই থাকে?* তাহলে SSE,
আর ব্রাউজার তার কাজগুলো পাঠাক সাধারণ `POST` দিয়ে। *দুই পক্ষই কি সারাক্ষণ কথা বলে?* তাহলে WebSocket।

SSE stream হলো `text/event-stream` type-এর সাদামাটা লেখা। প্রতিটি event কয়েকটি লাইন, আর শেষ হয় একটি **ফাঁকা লাইন** দিয়ে:

```text
id: 41
event: order
data: {"orderId": 1207, "status": "cooking"}

: a comment, often sent as a sign of life

id: 42
event: order
data: {"orderId": 1207, "status": "on the way"}
```

connection ছিঁড়ে গেলে ব্রাউজার একটু অপেক্ষা করে, আবার connect করে এবং `Last-Event-ID: 42` header পাঠায়। তাই সার্ভার জানে কোথা
থেকে আবার শুরু করতে হবে।

## বাস্তব জীবনের উপমা

আপনার বন্ধু খুলনা থেকে ঢাকা আসছেন, আর আপনি জানতে চান কখন পৌঁছাবেন।

**Polling** হলো দশ মিনিট পরপর ফোন করা: "পৌঁছেছ?" সহজ, কিন্তু বেশিরভাগ কলই বৃথা। **SSE** হলো তাঁকে বলে রাখা, প্রতিটি স্টপে যেন একটি
SMS দেন। আপনি শুধু পড়েন। মাঝে নেটওয়ার্ক না থাকলে লেখেন, "শেষ বার্তা পেয়েছি ফরিদপুর থেকে", আর তিনি বাকিগুলো পাঠিয়ে দেন।
**WebSocket** হলো ফোনের লাইন খোলা রেখে দেওয়া: যে কেউ যখন খুশি কথা বলতে পারেন, কিন্তু সারা পথ ব্যাটারি খরচ হয়, আর লাইন কেটে গেলে
কাউকে আবার ডায়াল করতে হয়।

আর **backoff** হলো লাইন ব্যস্ত পেলে ভদ্র মানুষ যা করেন: এক মিনিট পরে আবার চেষ্টা, তারপর দুই মিনিট, তারপর চার।

## ছবিতে ব্যাখ্যা

```text
 polling                    SSE                              WebSocket
 browser    server          browser          server          browser          server
   |-- new? -->|              |-- GET /stream -->|              |== handshake ===>|
   |<-- no ----|              |<-- id 41 --------|              |<--- message ----|
   |-- new? -->|              |<-- id 42 --------|              |---- message --->|
   |<-- no ----|              x   (tunnel)       |              |<--- message ----|
   |-- new? -->|              |-- GET, last 42 ->|              x   (tunnel)      |
   |<-- YES ---|              |<-- id 43 --------|              |== handshake ===>|   your code,
                                                                                      your resume logic

 server restarts at 10:00:00, 10 000 clients

 fixed delay 5 s      10:00:05  ##########################  everybody at once
 backoff + jitter     10:00:00  ###  ####  ###  ##  ###  #  ##  #  spread over many seconds
```

## কোড উদাহরণ

Node-এর নিজস্ব `http` module দিয়ে একটি সম্পূর্ণ SSE সার্ভার। এটি শেষ event-গুলো জমা রাখে, যাতে ফিরে আসা ব্রাউজার বাদ পড়া অংশটুকু
পেয়ে যায়। `server.js` নামে সেভ করে `node server.js` দিয়ে চালান।

```javascript norun
const http = require("http");

const clients = new Set();
const recent = [];                       // the last 100 events
let nextId = 1;

function format(e) {
  return `id: ${e.id}\nevent: ${e.type}\ndata: ${JSON.stringify(e.data)}\n\n`;
}

function publish(type, data) {
  const e = { id: nextId++, type, data };
  recent.push(e);
  if (recent.length > 100) recent.shift();
  for (const res of clients) res.write(format(e));
}

http.createServer((req, res) => {
  if (req.url !== "/api/orders/stream") {
    res.writeHead(404).end();
    return;
  }
  // a real server checks the session cookie here, before it sends anything
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const last = Number(req.headers["last-event-id"] || 0);
  for (const e of recent) if (e.id > last) res.write(format(e));
  clients.add(res);
  const alive = setInterval(() => res.write(": alive\n\n"), 15000);
  req.on("close", () => {
    clearInterval(alive);
    clients.delete(res);
  });
}).listen(3000);

setInterval(() => publish("order", { orderId: 1207, at: new Date().toISOString() }), 5000);
```

ব্রাউজারের অংশটি ছোট, কারণ `EventSource` নিজেই আবার connect করে:

```javascript norun
const source = new EventSource("/api/orders/stream");
source.addEventListener("order", (e) => {
  const order = JSON.parse(e.data);
  document.querySelector("#status").textContent = `Order ${order.orderId}: ${order.at}`;
});
source.onerror = () => console.log("connection lost, the browser will try again");
```

WebSocket হলে এই অংশটি আপনাকেই লিখতে হয়:

```javascript norun
function connect(attempt = 0) {
  const socket = new WebSocket("wss://shop.example.org/ws/orders");
  socket.onopen = () => { attempt = 0; };
  socket.onmessage = (e) => handle(JSON.parse(e.data));
  socket.onclose = () => {
    const full = Math.min(30000, 1000 * 2 ** attempt);
    setTimeout(() => connect(attempt + 1), full / 2 + Math.random() * (full / 2));
  };
}
connect();
```

## ধাপে ধাপে বিশ্লেষণ

1. `text/event-stream` ব্রাউজারকে জানায় যে উত্তরটি একটি stream। ফাংশনটি কখনো `res.end()` কল করে না।
2. `format` তিনটি ফিল্ড লেখে। শেষের দুটি `\n\n` খুব জরুরি: ফাঁকা লাইনটি না থাকলে ব্রাউজার আরও লেখার অপেক্ষায় থাকে, কিছুই দেখায় না।
3. `publish` প্রতিটি event-কে একটি বাড়তে থাকা id দেয় এবং `recent`-এ রাখে। array-টির সীমা আছে, নাহলে মাসের পর মাস মেমরি বাড়তেই থাকত।
4. ফিরে আসা ব্রাউজার `Last-Event-ID` পাঠায়। সার্ভার আগে তার চেয়ে নতুনগুলো পাঠায়, তারপর client-কে set-এ যোগ করে। মাঝখানে কোনো
   `await` নেই, তাই কোনো event ফসকে যেতে পারে না।
5. প্রতি 15 সেকেন্ডে `: alive` comment-টি চুপচাপ connection-কে proxy-র হাতে বন্ধ হওয়া থেকে বাঁচায়।
6. `req.on("close")` client-কে সরিয়ে দেয়। ভুলে গেলে সার্ভার মরা connection-এ চিরকাল লিখেই যাবে।
7. WebSocket client-এ `onclose` পরের চেষ্টা শুরু করে, বাড়তে থাকা বিরতি দিয়ে, যার অর্ধেক এলোমেলো। connect সফল হলে গণনা আবার 0
   হয়।
8. এই সার্ভার তার client-দের একটিমাত্র process-এ রাখে। process কয়েকটি হলে অর্ডার আসতে পারে A-তে, আর ক্রেতা connect করা থাকতে
   পারেন B-তে। তখন Redis pub/sub-এর মতো একটি ভাগাভাগি করা বার্তা ব্যবস্থাকে খবরটি দুজনের মাঝে বয়ে নিতে হয়।

## আরেকটি উদাহরণ

নেটওয়ার্ক কখনো "ঠিক একবার" পৌঁছানোর কথা দেয় না। reconnect-এর পরে একই event আবার আসতে পারে, আর সার্ভার যদি পুরোনো event ফেলে দিয়ে
থাকে তাহলে কিছু হারিয়েও যায়। এই client দুটিই সামলায়, আর Playground-এ চলে।

```javascript
class OrderFeed {
  constructor() {
    this.lastId = 0;
    this.orders = new Map();
    this.log = [];
  }

  receive({ id, orderId, status }) {
    if (id <= this.lastId) {
      this.log.push(`${id}: repeated, ignored`);
      return;
    }
    if (this.lastId > 0 && id > this.lastId + 1) {
      this.log.push(`${id}: gap after ${this.lastId}, reload the full list`);
    }
    this.lastId = id;
    this.orders.set(orderId, status);
  }
}

const feed = new OrderFeed();
const stream = [
  { id: 41, orderId: 1207, status: "accepted" },
  { id: 42, orderId: 1208, status: "accepted" },
  // --- tunnel, the server repeats the last event to be safe ---
  { id: 42, orderId: 1208, status: "accepted" },
  { id: 43, orderId: 1207, status: "cooking" },
  // --- laptop closed for an hour ---
  { id: 90, orderId: 1208, status: "delivered" },
];
stream.forEach(e => feed.receive(e));

console.log(feed.log.join("\n"));
console.log([...feed.orders].map(([id, status]) => `${id}=${status}`).join(" "));
```

এখানে নতুন যা আছে:

* একটি সংখ্যা, `lastId`, তিনটি প্রশ্নের উত্তর দেয়: এটি কি নতুন? এটি কি আবার এসেছে? মাঝখানে কি কিছু নেই?
* আউটপুট `42: repeated, ignored`, তারপর `90: gap after 43, reload the full list`, এবং শেষে
  `1207=cooking 1208=delivered`।
* ফাঁকের পরেও অর্ডার 1207 বলছে "cooking"। এটি ভুল হতে পারে, কারণ তার পরের event-গুলো হারিয়ে গেছে। তাই client-কে সাধারণ `GET`
  দিয়ে পুরো তালিকা এনে তারপর আবার শোনা চালিয়ে যেতে হবে।
* এর পেছনের নিয়মটি: **stream জানায় যে কিছু একটা বদলেছে; কোনটি সত্যি তা জানে ডেটাবেস।** প্রতিটি real-time পেজেই বর্তমান অবস্থা
  আনার একটি সাধারণ পথ থাকতে হবে।

## সাধারণ ভুলগুলো

* **না ভেবেই WebSocket।** সাথে আসে load balancing, reconnect ও monitoring-এর কাজ। আগে ভাবুন 30 সেকেন্ড পরপর polling করলেই চলে
  কি না।
* **যে polling কখনো ঘুমায় না।** tab আড়ালে গেলে থামান (`document.visibilityState`), আর ETag ব্যবহার করুন, যাতে "কিছু বদলায়নি"
  হয় ছোট্ট একটি `304`।
* **লুপে সঙ্গে সঙ্গে reconnect।** সার্ভার বন্ধ থাকলে আপনার নিজের ব্যবহারকারীরাই তখন আক্রমণকারী হয়ে যান।
* **যে proxy buffer করে।** Nginx default হিসেবে উত্তর জমিয়ে রাখে, ফলে SSE event আসে একসাথে দলা বেঁধে। এই path-এর জন্য
  `proxy_buffering` বন্ধ করুন।
* **অতিরিক্ত stream।** HTTP/1.1-এ ব্রাউজার একটি domain-এ মাত্র ছয়টি connection খোলে, সব tab মিলিয়ে। HTTP/2 ব্যবহার করুন।
* **শুধু শুরুতে login যাচাই করা।** একটি connection কয়েক ঘণ্টা বাঁচতে পারে। session শেষ হলে বা role বদলালে সেটি বন্ধ করুন।
* **URL-এ token।** ব্রাউজারে `EventSource` ও `WebSocket` `Authorization` header দিতে পারে না, তাই অনেকে লেখেন `?token=...`,
  আর সেটি গিয়ে জমা হয় log ফাইলে। বরং HttpOnly cookie ব্যবহার করুন, অথবা কয়েক সেকেন্ডের জন্য একবারই কাজ করে এমন একটি ticket।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন: একটি কাগজে, দুটি Playground-এ।

1. **কৌশল বাছুন।** (ক) 10:00 টায় খোলা পরীক্ষার ফলের পেজ, (খ) ফাইল রূপান্তরের অগ্রগতি, (গ) দুজন মিলে একই বোর্ডে আঁকা, (ঘ) home
   page-এ আবহাওয়া। *প্রত্যাশিত:* (ক) এলোমেলো বিরতিতে polling অথবা SSE, (খ) SSE, (গ) WebSocket, (ঘ) কয়েক মিনিট পরপর polling,
   অথবা কোনো আপডেটই নয়।
2. **polling-এর খরচ।** 5000 ব্যবহারকারী প্রতি 5 সেকেন্ডে poll করেন, আর খবর আসে মিনিটে একটি। এমন প্রোগ্রাম লিখুন, যা মিনিটে কত
   রিকোয়েস্ট হয় এবং তার কয়টি খবর আনে (জনপ্রতি একটি) তা প্রিন্ট করে। *প্রত্যাশিত:* `60000 5000`।
3. **feed ভাঙুন।** উপরের উদাহরণে তৃতীয় event-কে id `44` আর চতুর্থটিকে `43` দিন। *প্রত্যাশিত:* log এখন বলে
   `44: gap after 42, reload the full list`, `43: repeated, ignored` ও `90: gap after 44, reload the full list`, আর
   অর্ডার 1207 থেকে যায় `accepted`। 43-এর বেলায় "ignored" শব্দটি কেন ভুল, এক বাক্যে বুঝিয়ে বলুন।

real-time কোড পরীক্ষা করুন ফোনের aeroplane mode দিয়ে। দশ সেকেন্ড offline থাকলে যা শেখা যায়, সারা দিন পড়েও তা হয় না।

## ছোট অ্যাসাইনমেন্ট

উপরের SSE সার্ভার চালিয়ে ব্রাউজারে পেজটি খুলুন। DevTools-এর Network tab-এ stream-টিতে click করে event আসা দেখুন। সার্ভার থামান,
অপেক্ষা করুন, আবার চালু করুন এবং `Last-Event-ID` request header-টি দেখুন। একটি সমস্যা চোখে পড়বে: restart-এর পরে সার্ভার আবার 1
থেকে গোনে। যে ব্রাউজার আগেই 12 নম্বর event দেখেছে, তার কাছে নতুন 1 থেকে 3 নম্বর event পুরোনো মনে হয়, তাই সে ফিরে আসার আগে যা যা
প্রকাশ হয়েছে তা আর কখনো পাঠানো হয় না। দুটি সমাধান ভাবুন (একটিতে id কোথাও জমা থাকবে), একটি ইমপ্লিমেন্ট করুন, আর পুরো restart-এর সময়
ব্যবহারকারী কী দেখেন তা পাঁচ বাক্যে লিখুন।

## সারসংক্ষেপ

* সবচেয়ে ছোট হাতিয়ারটি নিন: ধীর পরিবর্তনে polling, সার্ভারের খবরে SSE, সত্যিকারের কথোপকথনে WebSocket।
* SSE হলো এমন HTTP রেসপন্স যা শেষ হয় না। event শেষ হয় ফাঁকা লাইনে, আর id থাকে বলে মাঝপথ থেকে আবার শুরু করা যায়।
* reconnect করুন exponential backoff ও jitter দিয়ে, আর একটি সর্বোচ্চ সীমা রেখে।
* বার্তা দুবার আসবে, হারাবে, দেরি করবে - ধরেই নিন। শেষ id মনে রাখুন, আর ফাঁক পেলে পুরো অবস্থা আবার আনুন।
* connection খোলার সময় login ও `Origin` যাচাই করুন, session শেষ হলে connection বন্ধ করুন।
* এরপর: এই সবকিছু **টেস্ট** করা, যাতে নির্ভয়ে বদলাতে পারেন।
