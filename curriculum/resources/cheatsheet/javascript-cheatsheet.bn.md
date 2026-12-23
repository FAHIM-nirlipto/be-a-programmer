---
title: "জাভাস্ক্রিপ্ট চিট শিট"
summary: "এক নজরে আধুনিক জাভাস্ক্রিপ্ট (ES2023, Node 20+) - মান, ফাংশন, অ্যারে, অবজেক্ট, async, module এবং প্রচলিত ফাঁদ।"
---

# জাভাস্ক্রিপ্ট চিট শিট

Node 20+ এবং বর্তমান ব্রাউজারগুলোতে যেভাবে আধুনিক জাভাস্ক্রিপ্ট ব্যবহার হয়। উদাহরণগুলো `console.log` দিয়ে প্রিন্ট করে।

## ভেরিয়েবল ও type

```javascript
const name = "Rina";        // cannot be reassigned (default choice)
let count = 0;              // can be reassigned
// var - avoid: function-scoped, hoisted, causes surprises

typeof 42            // "number"   (integers and decimals share one type)
typeof 10n           // "bigint"
typeof "hi"          // "string"
typeof true          // "boolean"
typeof undefined     // "undefined"
typeof null          // "object"   (historical quirk)
typeof []            // "object"   -> use Array.isArray(x)
typeof (() => 1)     // "function"
```

| Falsy মান | `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN` |
|---|---|
| বাকি সবকিছু truthy | `"0"`, `"false"`, `[]`, `{}` সহ |

## জেনে রাখার মতো operator

```javascript
a === b          // strict equality - always prefer over ==
a ?? b           // b only if a is null or undefined
a || b           // b if a is any falsy value
a?.b?.c          // optional chaining: undefined instead of a TypeError
obj.list ??= []  // assign only if null/undefined
2 ** 10          // 1024
7 % 3            // 1   (remainder)
Math.trunc(7 / 2)  // 3  (integer division)
```

## স্ট্রিং

```javascript
const s = `Hello, ${name}!`;          // template literal
s.length; s.toUpperCase(); s.trim();
s.includes("ell"); s.startsWith("He"); s.endsWith("!");
s.slice(0, 5);                         // "Hello"
s.split(", ");                         // ["Hello", "Rina!"]
"a-b-c".replaceAll("-", "+");          // "a+b+c"
"7".padStart(3, "0");                  // "007"
Number("42"); parseInt("42px", 10); parseFloat("3.5kg"); String(42);
(1234.5).toFixed(2);                   // "1234.50"
```

## ফাংশন

```javascript
function add(a, b = 0) { return a + b; }        // declaration (hoisted), default param
const mul = (a, b) => a * b;                     // arrow, implicit return
const toObj = (id) => ({ id });                  // wrap object literals in ()
function sum(...nums) { return nums.reduce((t, n) => t + n, 0); }   // rest params
const greet = ({ name, city = "Dhaka" }) => `${name} from ${city}`;  // destructured param
```

Closure: একটি ফাংশন যেখানে তৈরি হয়েছিল সেখানকার ভেরিয়েবলগুলো মনে রাখে।

```javascript
function counter() { let n = 0; return () => ++n; }
const next = counter(); next(); next();   // 2
```

## অ্যারে

| প্রয়োজন | মেথড | মূল অ্যারে বদলায়? |
|---|---|---|
| প্রতিটি আইটেম রূপান্তর | `map(fn)` | না |
| কিছু আইটেম রাখা | `filter(fn)` | না |
| মিলিয়ে একটি মান বানানো | `reduce(fn, init)` | না |
| প্রথম মিল / তার index | `find(fn)` / `findIndex(fn)` | না |
| কোনো একটি / সবগুলো মেলে | `some(fn)` / `every(fn)` | না |
| আছে কিনা | `includes(x)` | না |
| অংশ কপি | `slice(start, end)` | না |
| সাজানো / উল্টানো কপি | `toSorted(fn)` / `toReversed()` (Node 20+) | না |
| শেষে যোগ / শেষ থেকে সরানো | `push` / `pop` | **হ্যাঁ** |
| শুরুতে যোগ / শুরু থেকে সরানো | `unshift` / `shift` | **হ্যাঁ** |
| মাঝখানে সরানো/ঢোকানো | `splice` | **হ্যাঁ** |
| নিজের জায়গায় সাজানো | `sort(fn)` | **হ্যাঁ** |

```javascript
const nums = [5, 1, 10];
nums.toSorted((a, b) => a - b);       // [1, 5, 10] - numeric sort needs a comparator!
[...nums, 20];                        // copy + append
nums.flatMap(n => [n, n * 2]);        // [5, 10, 1, 2, 10, 20]
Array.from({ length: 3 }, (_, i) => i * i);   // [0, 1, 4]
const [first, ...rest] = nums;        // destructuring
```

## অবজেক্ট

```javascript
const user = { id: 1, name: "Rina", address: { city: "Sylhet" } };
const { name: userName, address: { city } } = user;   // rename + nested destructuring
const updated = { ...user, name: "Rina A." };         // shallow copy with change
const deep = structuredClone(user);                   // deep copy
Object.keys(user); Object.values(user); Object.entries(user);
Object.fromEntries([["a", 1], ["b", 2]]);             // { a: 1, b: 2 }
"name" in user;                                       // true
const key = "score"; const o = { [key]: 10 };         // computed key
JSON.stringify(user); JSON.parse('{"a":1}');
```

আসল dictionary ও অনন্য মানের জন্য `Map` আর `Set`:

```javascript
const counts = new Map(); counts.set("a", (counts.get("a") ?? 0) + 1);
const unique = [...new Set([1, 1, 2])];               // [1, 2]
```

## ক্লাস

```javascript
class Account {
  #balance = 0;                       // private field
  constructor(owner) { this.owner = owner; }
  deposit(amount) { if (amount <= 0) throw new RangeError("amount must be positive"); this.#balance += amount; }
  get balance() { return this.#balance; }
}
class Savings extends Account { constructor(owner, rate) { super(owner); this.rate = rate; } }
```

## Error

```javascript
try {
  JSON.parse("{bad");
} catch (err) {
  console.error(err.name, err.message);    // SyntaxError ...
} finally {
  // always runs
}
throw new Error("something specific went wrong");
```

## Asynchronous কোড

```javascript
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function load() {
  try {
    const res = await fetch("/api/students");          // resolves even on 404/500!
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

await Promise.all([a(), b()]);         // parallel; rejects on first failure
await Promise.allSettled([a(), b()]);  // parallel; never rejects, gives status per promise
await Promise.race([a(), wait(5000)]); // first to settle wins (timeouts)
await Promise.any([a(), b()]);         // first to fulfil
```

Event loop-এর ক্রম: synchronous কোড -> সব microtask (promise callback, `await`-এর পরের কোড) -> একটি macrotask
(timer, I/O) -> আবার microtask...

`forEach`-এর ভেতরে কখনো `await` করবেন না; `for...of` (একটার পর একটা) অথবা `Promise.all(arr.map(...))` (parallel) ব্যবহার
করুন।

## Module

```javascript
// math.js (ES modules: "type": "module" in package.json, or .mjs)
export const PI = 3.14159;
export default function area(r) { return PI * r * r; }

// main.js
import area, { PI } from "./math.js";

// CommonJS (older Node style)
const fs = require("fs");
module.exports = { area };
```

## Node-এর অত্যাবশ্যকীয় বিষয়

```javascript
const input = require("fs").readFileSync(0, "utf8");   // read all of stdin
const lines = input.split("\n").map(l => l.trim()).filter(Boolean);
process.argv.slice(2);                                    // command-line arguments
process.env.API_URL;                                      // environment variable
```

```bash
node app.js            # run a file
npm init -y            # create package.json
npm install express    # add a dependency
npm ci                 # clean install from package-lock.json (CI)
npx vite               # run a package binary
```

## প্রচলিত ফাঁদ

| ফাঁদ | উদাহরণ | সমাধান |
|---|---|---|
| String + number | `"5" + 1` হয় `"51"` | আগে `Number()` দিয়ে রূপান্তর করুন |
| Default sort টেক্সট হিসেবে সাজায় | `[10, 9, 1].sort()` -> `[1, 10, 9]` | `sort((a, b) => a - b)` |
| Floating point | `0.1 + 0.2 !== 0.3` | পূর্ণসংখ্যায় cent/poisha রাখুন, অথবা একটি tolerance দিয়ে তুলনা করুন |
| Reference কপি | `const b = a; b.x = 1` করলে `a`-ও বদলায় | spread বা `structuredClone` |
| return বাদ পড়া | `arr.map(x => { x * 2 })` | `arr.map(x => x * 2)` |
| callback-এ `this` | মেথড এখানে-ওখানে পাঠালে `this` হারায় | arrow function বা `.bind` |
| `NaN !== NaN` | `NaN === NaN` false | `Number.isNaN(x)` |
| fetch ও HTTP error | 404-এ reject হয় না | `res.ok` যাচাই করুন |
