---
title: "Authentication: Session বনাম JWT, Cookie এবং CORS"
objectives:
  - authentication ও authorisation এবং 401 ও 403 এর পার্থক্য বোঝা।
  - server-side session ও JWT access token এর তুলনা করা, তাদের trade-off সহ।
  - HttpOnly, Secure, SameSite এবং মেয়াদ দিয়ে cookie নিরাপদভাবে সেট করা।
  - CORS ব্যাখ্যা করা - এটি কী রক্ষা করে, কী করে না, এবং কীভাবে configure করতে হয়।
quiz:
  - question: authentication ও authorisation এর পার্থক্য কী?
    options:
      - "দুটো একই জিনিস"
      - "authentication প্রমাণ করে আপনি কে; authorisation ঠিক করে আপনি কী করতে পারবেন"
      - "authentication শুধু admin দের জন্য"
      - "authorisation ঘটে ব্রাউজারে"
    explanation: লগইন হলো authentication। একজন USER student মুছতে পারবে না, এই যাচাই হলো authorisation।
  - question: কোন cookie attribute পেজের JavaScript কে (ঢুকিয়ে দেওয়া script সহ) session cookie পড়তে বাধা দেয়?
    options: ["Secure", "HttpOnly", "SameSite=Lax", "Path=/"]
    explanation: HttpOnly cookie টিকে document.cookie থেকে লুকিয়ে রাখে, ফলে XSS বাগের ক্ষতি সীমিত হয়। Secure শুধু HTTPS এ পাঠানো নিশ্চিত করে।
  - question: JWT এর মাঝের অংশ হলো base64url এ encode করা JSON। এটি কী প্রিন্ট করে?
    explanation: JWT এর payload যে কেউ decode করতে পারে - এটি encode করা, encrypt করা নয়। এতে কখনো গোপন কিছু রাখবেন না, এবং বিশ্বাস করার আগে সবসময় signature যাচাই করুন।
  - question: "http://localhost:5173 এ চলা আপনার React অ্যাপ http://localhost:8000 এর API কল করে এবং ব্রাউজার CORS error দেখায়। সমাধান কোথায়?"
    options:
      - "React কোডে - no-cors mode যোগ করা"
      - "API সার্ভারে - CORS configuration এ http://localhost:5173 origin টি অনুমতি দেওয়া"
      - "ব্রাউজারের settings এ"
      - "fetch থেকে axios এ চলে যাওয়া"
    explanation: CORS হলো সার্ভারের ব্রাউজারকে জানানো যে অন্য কোন কোন origin তার রেসপন্স পড়তে পারবে। সার্ভারকে Access-Control-Allow-Origin header পাঠাতে হয়।
  - question: server session এর তুলনায় দীর্ঘমেয়াদি stateless JWT এর একটি প্রধান দুর্বলতা কী?
    options:
      - "এতে user id রাখা যায় না"
      - "মেয়াদ শেষ হওয়ার আগে বাতিল করা কঠিন, কারণ সার্ভার এটিকে কোথাও খুঁজে দেখে না"
      - "এটি শুধু জাভার সাথে কাজ করে"
      - "এটি সবসময় 1 MB এর বড় হয়"
    explanation: session সার্ভার থেকে সাথে সাথে মুছে ফেলা যায়। denylist যোগ না করলে বা refresh token সহ access token স্বল্পমেয়াদি না রাখলে JWT তার exp পর্যন্ত বৈধ থাকে।
  - question: server-side session store সাথে সাথে logout সমর্থন করে। এটি কী প্রিন্ট করে?
    explanation: logout এর পর সার্ভার session টি ভুলে যায়, তাই একই cookie মান এখন অকেজো। বাড়তি কাজ ছাড়া stateless JWT তে এমন কোনো সুইচ নেই।
  - question: STUDENT role এর একজন লগইন করা user `DELETE /api/students/4` কল করল, যা শুধু admin করতে পারে। সার্ভারের কোন status ফেরত দেওয়া উচিত?
    options:
      - "401 Unauthorized"
      - "403 Forbidden"
      - "404 Not Found, কারণ student মুছতে পারে না"
      - "200 OK, কিন্তু কিছু না মোছা"
    explanation: সার্ভার জানে কলকারী কে, তাই 401 নয়। কলকারী authenticated কিন্তু অনুমতি নেই, সেটি 403।
exercise:
  prompt: >
    `sessionCookie(id, maxAgeSeconds)` সম্পূর্ণ করুন যাতে এটি একটি নিরাপদ Set-Cookie header মান ফেরত দেয়:
    `sid=<id>; Path=/; Max-Age=<seconds>; HttpOnly; Secure; SameSite=Lax`।
  hint: prompt এ দেখানো ক্রমে অংশগুলো "; " দিয়ে জোড়া দিন।
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি বাস্তব অ্যাপ্লিকেশনেই user থাকে, আর যে মুহূর্তে থাকে, প্রতিটি রিকোয়েস্টে দুটি প্রশ্ন আসে: *এ কে?*
(**authentication**) এবং *সে কি এটা করতে পারে?* (**authorisation**)। এগুলোতে ভুল করা কোনো সাজসজ্জার বাগ নয় - এটি data
breach। full stack developer রা ঠিক সেখানে বসে থাকেন যেখানে ঝুঁকিগুলো মিলে যায়: ব্রাউজার credential রাখে, frontend
পাঠায়, backend যাচাই করে। session, token, cookie ও CORS আপনাকে এতটা ভালো বুঝতে হবে যেন একটি ডিজাইন বেছে নিতে পারেন এবং
ইন্টারভিউতে তা ব্যাখ্যা করতে পারেন।

## সহজ ব্যাখ্যা

**লগইন** username ও password কে সংরক্ষিত **password hash** (bcrypt বা Argon2 - কখনো plain text নয়) এর সাথে মিলিয়ে দেখে।
তারপর সার্ভারকে পরের রিকোয়েস্টগুলোতে user কে চিনতে হয়। প্রধান ডিজাইন দুটি:

**1. Server-side session (stateful)**

```text
 ব্রাউজার                          সার্ভার
   | POST /login (user+password) -> | hash যাচাই, session তৈরি {id: a8f3, user: 7}
   | <- Set-Cookie: sid=a8f3; HttpOnly; Secure; SameSite=Lax
   | GET /api/orders  Cookie: sid=a8f3 -> | session a8f3 খোঁজা -> user 7
```

cookie তে থাকে শুধু একটি random id; ডেটা থাকে সার্ভারে (memory, ডেটাবেস, Redis)। logout বা "সব জায়গা থেকে logout" মানে
session টি মুছে ফেলা। একটি site থেকে পরিবেশিত web app এর জন্য সহজ ও নিরাপদ।

**2. Token / JWT (stateless)**

```text
   | POST /api/auth/login -> | hash যাচাই, JWT sign {sub: 7, role: USER, exp: ...}
   | <- { accessToken: "eyJhbGci..." }
   | GET /api/students  Authorization: Bearer eyJhbGci... -> | signature + exp যাচাই, কোথাও খোঁজা নেই
```

একটি **JWT** এর তিনটি base64url অংশ: `header.payload.signature`। signature (যেমন সার্ভারের গোপন secret দিয়ে
HMAC-SHA256) প্রমাণ করে token টি সার্ভারই দিয়েছে এবং কেউ বদলায়নি। payload **যে কেউ পড়তে পারে** - এটি encode করা,
encrypt করা নয়। mobile app ও অন্যান্য service ব্যবহার করে এমন API এর জন্য JWT মানানসই। এর দুর্বলতা হলো বাতিল করা: চুরি
হওয়া token মেয়াদ শেষ না হওয়া পর্যন্ত কাজ করে, তাই access token স্বল্পমেয়াদি (কয়েক মিনিট) রাখুন এবং refresh token
ব্যবহার করুন।

**Cookie** ব্রাউজার নিজে থেকেই পাঠায়। এগুলোকে শক্ত করুন:

* `HttpOnly` - JavaScript পড়তে পারে না (XSS এর ক্ষতি সীমিত করে)।
* `Secure` - শুধু HTTPS এ পাঠানো হয়।
* `SameSite=Lax` (বা `Strict`) - বেশিরভাগ cross-site রিকোয়েস্টে পাঠানো হয় না (CSRF এর বিরুদ্ধে প্রধান প্রতিরক্ষা)।
* `Max-Age`/`Expires` - আয়ু সীমিত করে।

`localStorage` এ JWT রাখা টিউটোরিয়ালে খুব সাধারণ, কিন্তু এতে যেকোনো ঢুকিয়ে দেওয়া script তা পড়তে পারে; ব্রাউজার অ্যাপের
জন্য HttpOnly cookie বেশি নিরাপদ।

**CORS** (Cross-Origin Resource Sharing): একটি *origin* হলো scheme + host + port। ডিফল্টভাবে `http://localhost:5173` এর
একটি পেজ `http://localhost:8000` এ রিকোয়েস্ট *পাঠাতে* পারে, কিন্তু API `Access-Control-Allow-Origin: http://localhost:5173`
দিয়ে উত্তর না দিলে ব্রাউজার পেজটিকে রেসপন্স *পড়তে* দেবে না। সাধারণ নয় এমন রিকোয়েস্টে (JSON body, `Authorization`
header) ব্রাউজার আগে একটি `OPTIONS` **preflight** পাঠায়। CORS ব্রাউজার কার্যকর করে *user* দের রক্ষা করতে; এটি আপনার API কে
curl বা অন্য সার্ভার থেকে রক্ষা করে না - সেই কাজ authentication এর।

## বাস্তব জীবনের উপমা

session হলো cloakroom এর টিকিট: আপনি একটি নম্বর লেখা রসিদ পান, কোট থাকে কাউন্টারের পেছনে, আর কর্মচারী যেকোনো সময় আপনার
টিকিট বাতিল করতে পারেন। JWT হলো স্বাক্ষর করা visitor badge: তাতে আপনার নাম ও access level লেখা, সাথে একটি hologram
(signature), যাতে গার্ড রিসেপশনে ফোন না করেই ভরসা করতে পারে - কিন্তু কেউ চুরি করলে ছাপানো মেয়াদ শেষ না হওয়া পর্যন্ত সেটি
চলবে। CORS হলো ভবনের নিয়ম যে আপনার হয়ে কোন কোন কোম্পানির কুরিয়ার রিসেপশন থেকে কাগজ তুলতে পারবে।

## কোড উদাহরণ

Node এর built-in `crypto` দিয়ে একটি HS256 JWT sign ও verify করা - যাতে library গুলো আপনার হয়ে কী করে তা বোঝেন।
(production এ `jose` এর মতো রক্ষণাবেক্ষণ হওয়া library ব্যবহার করুন।)

```javascript
const crypto = require("crypto");

const b64url = obj => Buffer.from(JSON.stringify(obj)).toString("base64url");

function sign(payload, secret) {
  const data = b64url({ alg: "HS256", typ: "JWT" }) + "." + b64url(payload);
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return data + "." + sig;
}

function verify(token, secret, nowSeconds) {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed" };
  const [h, p, s] = parts;
  const header = JSON.parse(Buffer.from(h, "base64url").toString());
  if (header.alg !== "HS256") return { ok: false, reason: "unexpected algorithm" };
  const expected = crypto.createHmac("sha256", secret).update(h + "." + p).digest();
  const given = Buffer.from(s, "base64url");
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return { ok: false, reason: "bad signature" };
  }
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return { ok: false, reason: "expired" };
  return { ok: true, payload };
}

const SECRET = "change-me-to-a-long-random-value";
const now = 1_800_000_000;
const token = sign({ sub: "7", role: "USER", exp: now + 900 }, SECRET);
console.log(token.split(".").length, "parts");
console.log(verify(token, SECRET, now));

const [h, , s] = token.split(".");
const forged = h + "." + b64url({ sub: "7", role: "ADMIN", exp: now + 900 }) + "." + s;
console.log(verify(forged, SECRET, now));
console.log(verify(token, SECRET, now + 901));
```

Express অ্যাপে server-side CORS configuration দেখতে এরকম (অন্য framework গুলোতেও সমতুল্য ব্যবস্থা আছে):

```javascript norun
app.use(cors({
  origin: ["http://localhost:5173", "https://portal.example.org"],  // never "*" together with credentials
  credentials: true,                                                // allow cookies
  methods: ["GET", "POST", "PUT", "DELETE"],
}));
```

## ধাপে ধাপে বিশ্লেষণ

1. `sign` বানায় `header.payload` এবং সার্ভারের secret দিয়ে তার উপর একটি HMAC-SHA256 হিসাব করে।
2. `verify` আগে গঠন যাচাই করে, তারপর প্রত্যাশিত algorithm ছাড়া অন্য যেকোনোটি প্রত্যাখ্যান করে - token থেকেই `alg: none`
   মেনে নেওয়া একটি বিখ্যাত দুর্বলতা।
3. এটি signature আবার হিসাব করে `timingSafeEqual` দিয়ে তুলনা করে, যা প্রথম byte বা শেষ byte যেখানেই অমিল হোক একই সময়
   নেয়, ফলে আক্রমণকারী রেসপন্সের সময় দেখে byte ধরে ধরে signature আন্দাজ করতে পারে না।
4. signature বৈধ হলেই কেবল payload বিশ্বাস করে এবং `exp` যাচাই করে।
5. জাল token টি বদলানো payload (`role: ADMIN`) এর সাথে বৈধ একটি signature পুনরায় ব্যবহার করে - যাচাই ব্যর্থ হয়।
6. শেষ কলটি মেয়াদের এক সেকেন্ড পরে, তাই সেটিও ব্যর্থ। লক্ষ্য করুন, payload পুরোটা সময়ই পড়া যাচ্ছিল: JWT এর claim যে
   কেউ দেখতে পারে, তাই এতে কখনো password বা ব্যক্তিগত ডেটা রাখবেন না।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল token নিয়ে। এটি তার *আগের* ধাপ নিয়ে: password নিরাপদে রাখা, লগইন করা, session তৈরি করা এবং password
আন্দাজকারীকে আটকে দেওয়া। এতে ব্যবহার করা হয়েছে `scrypt`, Node এ built-in একটি ধীর password hashing ফাংশন।

```javascript
const crypto = require("crypto");

function hashPassword(password, salt = crypto.randomBytes(16)) {
  const hash = crypto.scryptSync(password, salt, 32);
  return salt.toString("hex") + ":" + hash.toString("hex");
}

function checkPassword(password, stored) {
  const [saltHex, hashHex] = stored.split(":");
  const hash = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 32);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}

const users = new Map([["rina", hashPassword("blue-river-42")]]);
const sessions = new Map();
const failures = new Map();

function login(name, password) {
  if ((failures.get(name) ?? 0) >= 3) return 429;
  const stored = users.get(name);
  if (!stored || !checkPassword(password, stored)) {
    failures.set(name, (failures.get(name) ?? 0) + 1);
    return 401;
  }
  failures.delete(name);
  sessions.set(crypto.randomBytes(32).toString("hex"), name);
  return 200;
}

console.log(login("rina", "blue-river-42"), sessions.size);
console.log(login("rina", "wrong"), login("rina", "wrong"), login("rina", "wrong"));
console.log(login("rina", "blue-river-42"));
console.log(hashPassword("same") === hashPassword("same"));
```

এখানে নতুন যা আছে:

* ডেটাবেসে থাকে `salt:hash`, password কখনো নয়। যাচাই মানে দেওয়া password কে একই salt দিয়ে আবার hash করা।
* random **salt** একই password এর দুটি hash কে আলাদা করে দেয়, তাই শেষ লাইনটি `false` প্রিন্ট করে।
* session id আসে `crypto.randomBytes` থেকে, কোনো counter থেকে নয়, তাই আন্দাজ করা যায় না।
* তিনবার ব্যর্থ হওয়ার পর account টি `429 Too Many Requests` দেয়, সঠিক password দিলেও। বাস্তব সিস্টেম এই counter এর মেয়াদ
  শেষ করে এবং IP ঠিকানা ধরেও সীমা দেয়, যাতে আক্রমণকারী অন্যদের চিরকালের জন্য আটকে দিতে না পারে।
* হুবহু আউটপুট হলো `200 1`, তারপর `401 401 401`, তারপর `429`, তারপর `false`।

## সাধারণ ভুলগুলো

* **verify না করে শুধু decode করা।** `JSON.parse(atob(payload))` বলে token টি কী *দাবি করছে*, সেটি আসল কি না তা বলে না।
* **দুর্বল বা commit করা secret।** ছোট secret brute force করে বের করা যায়; Git এ থাকা secret সবার জানা। environment
  variable থেকে লম্বা random মান ব্যবহার করুন।
* **XSS সুরক্ষা ছাড়া localStorage এ token রাখা।** যেকোনো ঢুকিয়ে দেওয়া script তা চুরি করতে পারে।
* **credentials সহ `Access-Control-Allow-Origin: *`**, বা যেকোনো origin কে ফেরত পাঠিয়ে দেওয়া। স্পষ্ট একটি তালিকা অনুমতি দিন।
* **CORS API কে নিরাপদ করে ভাবা।** এটি শুধু ব্রাউজারকে সীমিত করে; প্রতিটি endpoint এ authentication ও authorisation যাচাই
  তবুও লাগবে।
* **শুধু frontend এ authorise করা।** Delete বাটন লুকানো UX এর ব্যাপার; সার্ভারকে তবুও 403 দিতে হবে।
* **লগইনে তথ্য ফাঁস করা।** "Wrong password" আর "no such user" আলাদা করলে আক্রমণকারী কোন account আছে তা বের করতে পারে। বলুন
  "invalid username or password", এবং চেষ্টার সংখ্যা সীমিত করুন।

## নিজে চেষ্টা করুন

দুটি উদাহরণ বাড়িয়ে রান করুন।

1. **Logout।** সফল হলে `login` যেন session id ফেরত দেয়, সেটি মোছার জন্য `logout(sid)` যোগ করুন, এবং আগে ও পরে
   `sessions.size` প্রিন্ট করুন। *প্রত্যাশিত:* `1`, তারপর `0`।
2. **অনুপস্থিত claim।** JWT উদাহরণে `exp` ছাড়া একটি token sign করে verify করুন। *প্রত্যাশিত:*
   `{ ok: false, reason: 'expired' }`, কারণ সংখ্যার `exp` না থাকা token প্রত্যাখ্যাত হয়।
3. **Authorisation।** `canDelete(token)` লিখুন যা token যাচাই করে অবৈধ হলে `401`, বৈধ `USER` token এ `403` এবং বৈধ `ADMIN`
   token এ `204` ফেরত দেয়। *প্রত্যাশিত:* একটি জাল, একটি user ও একটি admin token এর জন্য প্রিন্ট হয় `401 403 204`।

আগে ব্যর্থতার ক্ষেত্রগুলো টেস্ট করুন: যে security কোডের শুধু happy-path টেস্ট আছে, সেটি আসলে টেস্ট করা হয়নি।

## ছোট অ্যাসাইনমেন্ট

academy র starter backend গুলোর একটি চালান এবং `curl` দিয়ে seed করা `student` account এ লগইন করুন। ফেরত আসা access token
এর payload হাতে decode করুন (`.` দিয়ে ভাগ করে মাঝের অংশটি base64url-decode করুন) এবং তার claim গুলো লিখুন। `Authorization`
header সহ ও ছাড়া `GET /api/students` কল করে status code টুকে রাখুন, তারপর student হিসেবে একটি `DELETE` চেষ্টা করুন (403
আশা করুন)। শেষে student portal প্রজেক্টের জন্য session নাকি JWT বেছে নেবেন তা এক অনুচ্ছেদে লিখে যুক্তি দিন।

## সারসংক্ষেপ

* Authentication = আপনি কে; authorisation = আপনি কী করতে পারেন; 401 বনাম 403।
* session সার্ভারে state রাখে এবং বাতিল করা সহজ; JWT স্বয়ংসম্পূর্ণ, স্বাক্ষর করা এবং বাতিল করা কঠিন।
* সবসময় JWT এর signature, algorithm ও মেয়াদ যাচাই করুন; এর payload যে কেউ পড়তে পারে।
* HttpOnly, Secure, SameSite ও মেয়াদ দিয়ে cookie শক্ত করুন।
* CORS সার্ভারকে ব্রাউজারের cross-origin পড়া অনুমোদন করতে দেয়; এটি access control নয়।
