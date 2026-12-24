---
title: "Asynchronous JavaScript: Promise, async/await এবং fetch"
objectives:
  - JavaScript-এ asynchronous কোড কেন দরকার এবং event loop কীভাবে কাজের সূচি ঠিক করে তা ব্যাখ্যা করা।
  - then/catch এবং async/await দিয়ে promise তৈরি ও ব্যবহার করা।
  - Promise.all দিয়ে স্বাধীন কাজগুলো সমান্তরালে চালানো এবং ব্যর্থতা সামলানো।
  - fetch দিয়ে API call করা, response.ok যাচাই করা এবং JSON ঠিকভাবে parse করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথমে চলে synchronous কোড (A, D)। তারপর সব microtask (promise callback, C) চলে পরের macrotask (timer, B)-এর আগে।
  - question: একটি async ফাংশন সবসময় কী ফেরত দেয়?
    options: ["আপনি যে মান return করেন, সাথে সাথেই", "একটি Promise", "undefined", "একটি callback"]
    explanation: "`async function f() { return 1; }`-ও একটি Promise ফেরত দেয়, যা 1 দিয়ে resolve হয়।"
  - question: fetch() resolve হয়েছে, কিন্তু সার্ভার উত্তর দিয়েছে 404। promise-টির কী হলো?
    options:
      - "এটি 404 error দিয়ে reject হয়েছে"
      - "এটি স্বাভাবিকভাবে resolve হয়েছে - response.ok বা response.status আপনাকেই যাচাই করতে হবে"
      - "এটি কখনো settle হয় না"
      - "এটি নিজে থেকে আবার চেষ্টা করে"
    explanation: fetch কেবল network ব্যর্থতায় reject করে। HTTP error status-ও resolve হয়, তাই response.ok যাচাই করুন।
  - question: রেন্ডার করার আগে আপনার তিনটি স্বাধীন API ফলাফল দরকার। সবচেয়ে দ্রুত সঠিক উপায় কোনটি?
    options:
      - "একটির পর একটি await করা"
      - "await Promise.all([callA(), callB(), callC()])"
      - "setTimeout দিয়ে ৩ সেকেন্ড অপেক্ষা করা"
      - "await ছাড়া call করা"
    explanation: Promise.all সবগুলো একসাথে চালায় এবং সব সফল হলে resolve হয় (একটি ব্যর্থ হলেই সাথে সাথে reject করে)।
  - question: এটি কী প্রিন্ট করে?
    explanation: async ফাংশন প্রথম await পর্যন্ত synchronous-ভাবে চলে। বাকিটা microtask হিসেবে সারিতে যায়, তাই caller এগিয়ে গিয়ে আগে 3 প্রিন্ট করে।
  - question: আপনি একটি ব্যর্থ রিকোয়েস্ট আবার চেষ্টা করেন। কোন রিকোয়েস্টটি স্বয়ংক্রিয়ভাবে আবার পাঠানো সবচেয়ে বিপজ্জনক?
    options:
      - "GET /api/products"
      - "গ্রাহকের কার্ড থেকে টাকা কাটে এমন একটি POST, যাতে কোনো idempotency key নেই"
      - "network error দেওয়া একটি GET"
      - "DELETE /api/drafts/7"
    explanation: উত্তর হারিয়ে গেলেও সার্ভার প্রথম চেষ্টাটি প্রক্রিয়া করে ফেলতে পারে। পেমেন্টের POST আবার পাঠালে দুবার টাকা কাটা যেতে পারে।
exercise:
  prompt: >
    `loadUser` ও `loadOrders` API call-এর অনুকরণ করে। `main` সম্পূর্ণ করুন যাতে এটি Promise.all দিয়ে দুটির জন্য
    সমান্তরালে অপেক্ষা করে এবং `Rina has 3 orders` প্রিন্ট করে।
  hint: "const [user, orders] = await Promise.all([loadUser(), loadOrders()]);"
---

## কেন এটা গুরুত্বপূর্ণ

ওয়েব অ্যাপ্লিকেশনের প্রায় সব আকর্ষণীয় কাজেই সময় লাগে: API থেকে ডেটা আনা, ফাইল পড়া, ব্যবহারকারীর ক্লিকের অপেক্ষা।
JavaScript আপনার কোড চালায় **একটিমাত্র thread**-এ - সে যদি ধীরগতির network রিকোয়েস্টের জন্য থেমে বসে থাকত, পুরো পেজ
জমে যেত। asynchronous প্রোগ্রামিং আপনার কোডকে একটি ধীর কাজ *শুরু* করে এগিয়ে যেতে এবং ফলাফল এলে তাতে সাড়া দিতে দেয়।
আপনার backend-এ প্রতিটি `fetch`, Node-এ প্রতিটি database call আর React-এ প্রতিটি loading spinner বুঝতে promise ও
`async/await` বোঝা লাগে।

## সহজ ব্যাখ্যা

**Promise** হলো এমন একটি অবজেক্ট যা এখনও তৈরি না হওয়া একটি ফলাফলকে বোঝায়। এটি তিনটি অবস্থার একটিতে থাকে:
*pending*, *fulfilled* (একটি মান সহ) অথবা *rejected* (একটি error সহ)। আপনি এতে প্রতিক্রিয়া জুড়ে দেন:

```javascript
const p = new Promise(resolve => setTimeout(() => resolve(42), 10));
p.then(value => console.log("got", value)).catch(err => console.error(err));
```

`async/await` একই জিনিসের আরও সুন্দর syntax। `async` ফাংশনের ভেতরে `await promise` promise settle না হওয়া পর্যন্ত *শুধু
সেই ফাংশনটিকে* (পুরো প্রোগ্রামকে নয়) থামিয়ে রাখে, তারপর মানটি দেয় অথবা error ছুঁড়ে দেয়:

```javascript norun
async function loadProfile() {
  try {
    const res = await fetch("/api/me");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("could not load profile:", err.message);
    return null;
  }
}
```

এই সবকিছু চালায় যে সূচিকার, সে হলো **event loop**:

```text
  call stack (runs your synchronous code to the end)
        |
        v  when the stack is empty:
  1. run ALL microtasks  (promise callbacks, code after await)
  2. run ONE macrotask   (setTimeout/setInterval callbacks, I/O, UI events)
  3. repeat
```

এজন্যই resolve হওয়া promise-এর `.then` চলে `setTimeout(..., 0)` callback-এর আগে।

**fetch** হলো HTTP রিকোয়েস্টের জন্য ব্রাউজারের (এবং Node 18+-এর) ফাংশন। এটি `Response`-এর একটি promise ফেরত দেয়। দুটি
বিষয়ে সবাই হোঁচট খায়: এটি 404 বা 500-এর মতো **HTTP error-এ reject করে না** (`res.ok` যাচাই করুন), আর body পড়তে হয়
আরেকটি await দিয়ে: `await res.json()`।

স্বাধীন কাজগুলো একই সময়ে চালাতে ব্যবহার করুন `Promise.all([...])` (কোনোটি ব্যর্থ হলেই দ্রুত ব্যর্থ হয়) অথবা
`Promise.allSettled([...])` (সবার জন্য অপেক্ষা করে এবং প্রতিটির ফলাফল জানায়)।

## বাস্তব জীবনের উপমা

ভিড়ের ফুচকার দোকানে অর্ডার: আপনি টাকা দিয়ে একটি টোকেন পান (promise)। আপনি কাউন্টারে পাথরের মতো দাঁড়িয়ে থাকেন না;
বন্ধুদের সাথে গল্প করেন (অন্য কোড চলে)। আপনার নম্বর ডাকলে (promise resolve হলে) প্লেট নিয়ে আসেন (`then` / `await`)।
তেঁতুল জল ফুরিয়ে গেলে তারা নম্বর ডেকে সেটাই জানায় (rejection) এবং আপনি অন্য কিছু বেছে নেন (`catch`)। দোকানি যে ক্রমে
নম্বর ডাকেন, সেটিই event loop।

## কোড উদাহরণ

Node-এ চালানো যায়: দেরি সহ অনুকরণ করা API call, sequential বনাম parallel, এবং error handling।

```javascript
const delay = (ms, value, fail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));

const getUser = id => delay(50, { id, name: "Rina" });
const getCourses = id => delay(50, ["CS101", "MATH201"]);
const getGrades = id => delay(50, null, true).catch(() => "grades unavailable");

async function sequential() {
  const start = Date.now();
  const user = await getUser(1);
  const courses = await getCourses(1);
  return { user: user.name, courses, ms: Date.now() - start };
}

async function parallel() {
  const start = Date.now();
  const [user, courses, grades] = await Promise.all([getUser(1), getCourses(1), getGrades(1)]);
  return { user: user.name, courses, grades, ms: Date.now() - start };
}

async function main() {
  const s = await sequential();
  console.log("sequential took about", Math.round(s.ms / 50) * 50, "ms");
  const p = await parallel();
  console.log("parallel took about", Math.round(p.ms / 50) * 50, "ms", p.grades);

  try {
    await delay(10, "server returned 500", true);
  } catch (err) {
    console.log("caught:", err.message);
  }

  const results = await Promise.allSettled([getUser(2), delay(10, "timeout", true)]);
  console.log(results.map(r => r.status));
}

main();
```

## ধাপে ধাপে বিশ্লেষণ

1. `delay` `setTimeout`-কে একটি promise-এ মুড়ে দেয়: `ms` মিলিসেকেন্ড পরে `value` দিয়ে resolve হয়, অথবা `fail` true
   হলে একটি `Error` দিয়ে reject করে। callback-ভিত্তিক API এভাবেই "promisify" করা হয়।
2. `getGrades` সবসময় ব্যর্থ হয়, কিন্তু নিজের `.catch` সেই ব্যর্থতাকে একটি বিকল্প মানে বদলে দেয় - তাই `Promise.all` এর
   কারণে reject করে না।
3. `sequential` একটি call-এর পর আরেকটির জন্য অপেক্ষা করে: মোট সময় হলো **যোগফল** (প্রায় 100 ms)।
4. `parallel` await করার আগেই তিনটি শুরু করে দেয়, তাই মোট সময় হলো সবচেয়ে **লম্বা** একটি call-এর সমান (প্রায় 50 ms)।
   স্বাধীন রিকোয়েস্টের ক্ষেত্রে এটি বিনা খরচের গতি।
5. `await`-এর চারপাশের `try/catch` rejection-কে ঠিক throw হওয়া error-এর মতোই সামলায়।
6. `Promise.allSettled` কখনো reject করে না; প্রতিটি promise-এর জন্য `fulfilled` বা `rejected` জানায় - dashboard-এ কাজে
   লাগে, যেখানে একটি widget ব্যর্থ হলে পুরো পেজ সাদা হয়ে যাওয়া উচিত নয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে কয়েকটি call একবার করে চালানো হয়েছিল। বাস্তবের network **কিছুক্ষণের জন্যও** ব্যর্থ হয়, তাই এটি ব্যর্থ call
আবার চেষ্টা করে, প্রতিবার একটু বেশি অপেক্ষা করে (**exponential backoff**)। এখানে লুপের ভেতরে `await` একদম ঠিক, কারণ
পরের চেষ্টা শুরুর আগে আগেরটি শেষ হতে হবে।

```javascript
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function flakyService(failures) {
  let calls = 0;
  return async () => {
    calls += 1;
    if (calls <= failures) throw new Error(`network down (call ${calls})`);
    return `data after ${calls} calls`;
  };
}

async function retry(task, attempts, delayMs) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await task();
    } catch (err) {
      if (i === attempts) throw err;
      console.log(`${err.message} - retrying in ${delayMs} ms`);
      await sleep(delayMs);
      delayMs *= 2;
    }
  }
}

async function main() {
  console.log(await retry(flakyService(2), 4, 10));
  try {
    await retry(flakyService(5), 3, 10);
  } catch (err) {
    console.log("gave up:", err.message);
  }
}

main();
```

এখানে নতুন যা আছে:

* `retry` পায় একটি **ফাংশন**, promise নয়। promise ইতিমধ্যে শুরু হয়ে গেছে, তাকে আবার চালানো যায় না।
* `return await task()` গুরুত্বপূর্ণ: `await` না থাকলে rejection লুপের ভেতরের `catch` ব্লক এড়িয়ে যেত।
* প্রথম call প্রিন্ট করে `network down (call 1) - retrying in 10 ms`, তারপর
  `network down (call 2) - retrying in 20 ms`, তারপর `data after 3 calls`।
* দ্বিতীয় সার্ভিসটি অনেক বেশিবার ব্যর্থ হয়: retry-র দুটি লাইন আবার প্রিন্ট হয়, তারপর
  `gave up: network down (call 3)`।
* কেবল সেসব কাজই retry করুন যা আবার করা নিরাপদ, আর সবসময় চেষ্টার একটি সর্বোচ্চ সংখ্যা ঠিক করে দিন।

## সাধারণ ভুলগুলো

* **`await` ভুলে যাওয়া।** `const data = fetch(url);` আপনাকে ডেটা নয়, Promise দেয়। বাগটি দেখা দেয় `[object Promise]`
  বা `undefined` property হিসেবে।
* **`forEach`-এর ভেতরে `await`।** `forEach` ফেরত আসা promise উপেক্ষা করে, তাই কাজ শেষ হওয়ার আগেই লুপের পরের কোড চলে।
  `for...of` (sequential) অথবা `Promise.all(items.map(...))` (parallel) ব্যবহার করুন।
* **`res.ok` যাচাই না করা।** 404-এর HTML error পেজ তখন `res.json()`-এ গিয়ে বিভ্রান্তিকর parse error দেয়।
* **Unhandled rejection।** প্রতিটি promise chain-এর কোথাও একটি `catch` লাগবে; Node-এ unhandled rejection পুরো process
  crash করায়।
* **ভুল করে sequential কোড।** স্বাধীন রিকোয়েস্ট একটি একটি করে await করলে পেজ ধীর হয়।
* **async আর parallel গুলিয়ে ফেলা।** JavaScript আপনার ফাংশন কয়েকটি CPU core-এ চালায় না; সে *অপেক্ষাগুলোকে* একসাথে
  চলতে দেয়, আর network-নির্ভর অ্যাপের সেটাই দরকার।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি `node` দিয়ে রান করুন।

1. **আগে অনুমান করুন।** `A` synchronous-ভাবে প্রিন্ট করুন, `setTimeout(..., 0)` দিয়ে `B` এবং `queueMicrotask` দিয়ে `C`
   সূচিতে রাখুন, তারপর `D` প্রিন্ট করুন। *প্রত্যাশিত:* `A D C B`, প্রতি লাইনে একটি।
2. **মোট সময়।** 30, 60 ও 90 ms-এর তিনটি delay বানান। একবার একটি একটি করে await করুন, আরেকবার `Promise.all` দিয়ে একসাথে,
   এবং `Date.now()` দিয়ে দুটোই মাপুন। *প্রত্যাশিত:* প্রায় `180` ms এবং প্রায় `90` ms।
3. **আংশিক ব্যর্থতা।** `Promise.allSettled`-কে দুটি resolve হওয়া ও একটি reject হওয়া promise দিন এবং কয়টি fulfilled হলো
   প্রিন্ট করুন। *প্রত্যাশিত:* `2`।

কোড চালানোর আগে আউটপুটের ক্রমটি মুখে বলুন; যেখানে অনুমান ভুল হয়, সেখানেই আপনার পড়া দরকার।

## ছোট অ্যাসাইনমেন্ট

`fetchWithTimeout(promise, ms)` লিখুন, যা promise-এর মান দিয়ে resolve হবে, অথবা `ms`-এর বেশি সময় নিলে
`new Error("timeout")` দিয়ে reject করবে (hint: দেরি করা একটি rejection-এর সাথে `Promise.race`)। `delay(100, "slow")` এবং 50
ও 200 timeout দিয়ে পরীক্ষা করুন। তারপর নিজের একটি `forEach` + `await` লুপকে sequential `for...of` এবং parallel
`Promise.all` দুই রূপেই আবার লিখুন, আর `Date.now()` দিয়ে পার্থক্য মাপুন।

## সারসংক্ষেপ

* Promise ভবিষ্যতের মান বোঝায়; `async/await` asynchronous কোডকে উপর থেকে নিচে পড়ার মতো করে লিখতে দেয়।
* event loop চালায় synchronous কোড, তারপর সব microtask (promise), তারপর একটি macrotask (timer, I/O)।
* স্বাধীন কাজ সমান্তরালে চালাতে `Promise.all`, আর আংশিক ব্যর্থতা গ্রহণযোগ্য হলে `allSettled`।
* HTTP error-এও `fetch` resolve হয় - সবসময় `res.ok` যাচাই করুন, তারপর `await res.json()`।
* এরপর: **TypeScript** দিয়ে type-এর ভুল চলার আগেই ধরা।
