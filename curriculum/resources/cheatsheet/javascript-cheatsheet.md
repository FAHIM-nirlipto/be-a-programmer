---
id: javascript-cheatsheet
title: JavaScript Cheat Sheet
category: cheatsheet
tracks: [full-stack]
languages: [javascript]
summary: Modern JavaScript (ES2023, Node 20+) at a glance - values, functions, arrays, objects, async, modules and common traps.
---

# JavaScript Cheat Sheet

Modern JavaScript as used in Node 20+ and current browsers. Examples print with `console.log`.

## Variables and types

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

| Falsy values | `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN` |
|---|---|
| Everything else is truthy | including `"0"`, `"false"`, `[]`, `{}` |

## Operators worth knowing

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

## Strings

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

## Functions

```javascript
function add(a, b = 0) { return a + b; }        // declaration (hoisted), default param
const mul = (a, b) => a * b;                     // arrow, implicit return
const toObj = (id) => ({ id });                  // wrap object literals in ()
function sum(...nums) { return nums.reduce((t, n) => t + n, 0); }   // rest params
const greet = ({ name, city = "Dhaka" }) => `${name} from ${city}`;  // destructured param
```

Closures: a function remembers variables from where it was created.

```javascript
function counter() { let n = 0; return () => ++n; }
const next = counter(); next(); next();   // 2
```

## Arrays

| Need | Method | Mutates? |
|---|---|---|
| transform each item | `map(fn)` | no |
| keep some items | `filter(fn)` | no |
| combine into one value | `reduce(fn, init)` | no |
| first match / its index | `find(fn)` / `findIndex(fn)` | no |
| any / all match | `some(fn)` / `every(fn)` | no |
| contains | `includes(x)` | no |
| copy part | `slice(start, end)` | no |
| sorted / reversed copy | `toSorted(fn)` / `toReversed()` (Node 20+) | no |
| add / remove at end | `push` / `pop` | **yes** |
| add / remove at start | `unshift` / `shift` | **yes** |
| remove/insert in middle | `splice` | **yes** |
| sort in place | `sort(fn)` | **yes** |

```javascript
const nums = [5, 1, 10];
nums.toSorted((a, b) => a - b);       // [1, 5, 10] - numeric sort needs a comparator!
[...nums, 20];                        // copy + append
nums.flatMap(n => [n, n * 2]);        // [5, 10, 1, 2, 10, 20]
Array.from({ length: 3 }, (_, i) => i * i);   // [0, 1, 4]
const [first, ...rest] = nums;        // destructuring
```

## Objects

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

`Map` and `Set` for real dictionaries and unique values:

```javascript
const counts = new Map(); counts.set("a", (counts.get("a") ?? 0) + 1);
const unique = [...new Set([1, 1, 2])];               // [1, 2]
```

## Classes

```javascript
class Account {
  #balance = 0;                       // private field
  constructor(owner) { this.owner = owner; }
  deposit(amount) { if (amount <= 0) throw new RangeError("amount must be positive"); this.#balance += amount; }
  get balance() { return this.#balance; }
}
class Savings extends Account { constructor(owner, rate) { super(owner); this.rate = rate; } }
```

## Errors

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

## Asynchronous code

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

Event loop order: synchronous code -> all microtasks (promise callbacks, code after `await`) -> one macrotask
(timers, I/O) -> microtasks again...

Never `await` inside `forEach`; use `for...of` (sequential) or `Promise.all(arr.map(...))` (parallel).

## Modules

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

## Node essentials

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

## Common traps

| Trap | Example | Fix |
|---|---|---|
| String + number | `"5" + 1` is `"51"` | convert with `Number()` first |
| Default sort is text | `[10, 9, 1].sort()` -> `[1, 10, 9]` | `sort((a, b) => a - b)` |
| Floating point | `0.1 + 0.2 !== 0.3` | integer cents/poisha, or compare with a tolerance |
| Reference copy | `const b = a; b.x = 1` changes `a` | spread or `structuredClone` |
| Missing return | `arr.map(x => { x * 2 })` | `arr.map(x => x * 2)` |
| `this` in callbacks | method loses `this` when passed around | arrow functions or `.bind` |
| `NaN !== NaN` | `NaN === NaN` is false | `Number.isNaN(x)` |
| fetch and HTTP errors | 404 does not reject | check `res.ok` |
