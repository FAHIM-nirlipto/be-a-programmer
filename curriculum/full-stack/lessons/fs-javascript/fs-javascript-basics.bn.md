---
title: "JavaScript-এর মূল বিষয়: ভ্যালু, ফাংশন, অ্যারে এবং অবজেক্ট"
objectives:
  - const ও let দিয়ে ভেরিয়েবল ডিক্লেয়ার করা এবং primitive type-গুলো জানা।
  - === ব্যবহার করে equality ও type coercion-এর ফাঁদ এড়ানো।
  - arrow function ও default parameter সহ ফাংশন লেখা।
  - অ্যারে মেথড (map, filter, reduce) দিয়ে ডেটা রূপান্তর করা এবং অবজেক্ট, destructuring ও spread নিয়ে কাজ করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "স্ট্রিং থাকলে + জোড়া লাগায় (concatenate); - শুধু সংখ্যায় কাজ করে, তাই \"5\"-কে 5 বানানো হয়।"
  - question: যে মানটিকে আর reassign করবেন না, তার জন্য ডিফল্টভাবে কোন declaration ব্যবহার করবেন?
    options: ["var", "let", "const", "function"]
    explanation: const reassign করা আটকায় (যে অবজেক্টকে নির্দেশ করে সেটি তবুও বদলানো যায়)। শুধু reassign করতে হলে let ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: filter রাখে 120 ও 80; reduce 0 থেকে শুরু করে সেগুলো যোগ করে।
  - question: '`const copy = { ...user, city: "Sylhet" }` কী করে?'
    options:
      - "user.city বদলে Sylhet করে"
      - "user-এর সব property নিয়ে একটি নতুন অবজেক্ট বানায়, যেখানে city হয় Sylhet"
      - "একটি অ্যারে বানায়"
      - "user const বলে error দেয়"
    explanation: অবজেক্ট spread property-গুলো একটি নতুন অবজেক্টে কপি করে; পরের key আগেরটিকে ছাপিয়ে যায়। মূল অবজেক্ট অক্ষত থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: floating-point সংখ্যা আনুমানিক (0.30000000000000004), আর typeof null হলো "object" - পুরোনো একটি বাগ, যা compatibility-র জন্য রেখে দেওয়া হয়েছে।
  - question: এটি কী প্রিন্ট করে?
    explanation: spread শুধু প্রথম স্তর কপি করে। কপিতে name আলাদা মান, কিন্তু দুটি অবজেক্টই একই tags অ্যারেকে নির্দেশ করে।
  - question: ডেলিভারি চার্জ 0 একটি বৈধ মান। কোন expression এটি রেখে দেয় এবং চার্জ null বা undefined হলেই কেবল 60 ব্যবহার করে?
    options: ["charge || 60", "charge ?? 60", "charge && 60", "charge == 60"]
    explanation: "?? কেবল null ও undefined-এর ক্ষেত্রে বিকল্প মান নেয়। || 0, খালি স্ট্রিং আর false-কেও বদলে দেয়।"
exercise:
  prompt: >
    `summary(orders)` ফাংশনটি সম্পূর্ণ করুন যাতে এটি PAID অর্ডারের সংখ্যা (`paidCount`) ও তাদের মোট টাকার পরিমাণ
    (`paidTotal`) সহ একটি অবজেক্ট ফেরত দেয়। filter ও reduce ব্যবহার করুন। প্রোগ্রাম ফলাফলটি JSON আকারে প্রিন্ট করে।
  hint: "const paid = orders.filter(o => o.status === 'PAID'); তারপর paid.length এবং paid.reduce((s, o) => s + o.amount, 0)।"
---

## কেন এটা গুরুত্বপূর্ণ

JavaScript-ই একমাত্র প্রোগ্রামিং ভাষা যা প্রতিটি ওয়েব ব্রাউজারে সরাসরি চলে, আর Node.js দিয়ে সার্ভার, build tool এবং
command-line script-ও চালায়। full stack অ্যাপ্লিকেশনের প্রতিটি React কম্পোনেন্ট, প্রতিটি form validation আর প্রতিটি API
call হলো JavaScript (অথবা TypeScript, যা compile হয়ে JavaScript হয়)। প্রতিদিনের বেশিরভাগ front-end কাজ কোনো চতুর
অ্যালগরিদম নয় - API থেকে ডেটা এনে পর্দার উপযোগী করে সাজানো। অ্যারে, অবজেক্ট আর ফাংশন ঠিক এই কাজের জন্যই।

## সহজ ব্যাখ্যা

**ভেরিয়েবল।** যে মান reassign করবেন না তার জন্য `const`, যেটি করবেন তার জন্য `let`। পুরোনো `var` এড়িয়ে চলুন - এটি
block scope মানে না এবং অপ্রত্যাশিত ঝামেলা তৈরি করে।

**Primitive type**: `number` (পূর্ণ ও দশমিক সংখ্যার জন্য একটিই type), `string`, `boolean`, `undefined` (কোনো মান দেওয়া
হয়নি), `null` (ইচ্ছাকৃতভাবে খালি), `bigint` এবং `symbol`। বাকি সবই **অবজেক্ট** - অ্যারে আর ফাংশনও।

**Equality।** `===` কোনো রূপান্তর ছাড়া মান ও type দুটোই তুলনা করে; `==` আগে বিভ্রান্তিকর নিয়মে type বদলে নেয়
(`0 == ""` হলো `true`)। সবসময় `===` ও `!==` ব্যবহার করুন।

**ফাংশন** নিজেই একটি ভ্যালু। একে ভেরিয়েবলে রাখা যায় এবং অন্য ফাংশনে পাঠানো যায়:

```javascript
function greet(name = "friend") {          // default parameter
  return `Hello, ${name}!`;                // template literal
}
const square = n => n * n;                 // arrow function
console.log(greet(), greet("Rina"), square(7));
```

**অ্যারে** ক্রমানুসারে সাজানো লিস্ট রাখে। যে তিনটি মেথড আপনি সারাক্ষণ ব্যবহার করবেন:

* `map(fn)` - প্রতিটি item রূপান্তর করে একই দৈর্ঘ্যের একটি নতুন অ্যারে বানায়।
* `filter(fn)` - যেসব item-এর জন্য `fn` true দেয় সেগুলো রাখে।
* `reduce(fn, start)` - সব item মিলিয়ে একটি মান বানায় (একটি যোগফল, একটি অবজেক্ট, একটি map)।

**অবজেক্ট** নামওয়ালা মানগুলোকে একসাথে রাখে: `{ name: "Rina", age: 21 }`। পড়তে হয় `user.name` বা `user["name"]` দিয়ে।
**Destructuring** মানগুলো বের করে আনে (`const { name, age } = user;`) আর **spread** কপি করে (`{ ...user }`,
`[...list]`)। বদলে ফেলার বদলে কপি করা - এই অভ্যাসের উপরই React দাঁড়িয়ে আছে।

## বাস্তব জীবনের উপমা

অ্যারে মেথডের chain হলো আম প্যাকিং কারখানার একটি উৎপাদন লাইন। আম আসে বেল্টে (অ্যারে)। `filter` হলেন সেই কর্মী যিনি
থেঁতলে যাওয়া আম সরান, `map` হলো সেই স্টেশন যেখানে প্রতিটি আম বাক্সে ভরা হয়, আর `reduce` হলেন শেষ মাথার মানুষটি যিনি
ট্রাকের মোট ওজন গোনেন। প্রতিটি স্টেশন একটিই সহজ কাজ করে, আর মূল আমের স্তূপ বদলায় না - প্রতিটি স্টেশন পরেরটিকে একটি
নতুন বেল্ট দেয়।

## কোড উদাহরণ

সাধারণ front-end ডেটা সাজানো: API থেকে আসা product-গুলোকে পেজের দরকার অনুযায়ী রূপ দেওয়া।

```javascript
const products = [
  { id: 1, name: "Notebook", price: 120, category: "stationery", stock: 40 },
  { id: 2, name: "Headphones", price: 1850, category: "electronics", stock: 0 },
  { id: 3, name: "Pen (pack of 5)", price: 60, category: "stationery", stock: 200 },
  { id: 4, name: "USB cable", price: 250, category: "electronics", stock: 15 },
];

// 1. only products in stock, as short labels
const labels = products
  .filter(p => p.stock > 0)
  .map(p => `${p.name} - ${p.price} BDT`);
console.log(labels);

// 2. total stock value
const stockValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
console.log("stock value:", stockValue);

// 3. group by category with reduce
const byCategory = products.reduce((groups, p) => {
  (groups[p.category] ??= []).push(p.name);
  return groups;
}, {});
console.log(byCategory);

// 4. destructuring and spread: update without mutating
const [first] = products;
const { name, price } = first;
const discounted = { ...first, price: price * 0.9 };
console.log(name, first.price, discounted.price);

// 5. find and some
console.log(products.find(p => p.id === 4)?.name, products.some(p => p.stock === 0));
```

## ধাপে ধাপে বিশ্লেষণ

1. `filter(p => p.stock > 0)` headphones বাদ দিয়ে একটি নতুন অ্যারে দেয়; `map` বাকি প্রতিটি অবজেক্টকে একটি label স্ট্রিং
   বানায়। মূল `products` অ্যারে অক্ষত থাকে।
2. `reduce` `0` থেকে শুরু করে প্রতিটি product-এর `price * stock` যোগ করে। সবসময় শুরুর মান দিন - না দিলে `reduce` প্রথম
   উপাদানটি ব্যবহার করে, যা খালি অ্যারে ও অবজেক্টের ক্ষেত্রে ভেঙে পড়ে।
3. `reduce` দিয়ে grouping একটি অবজেক্ট বানায়। `??=` key আগে থেকে না থাকলেই কেবল একটি খালি অ্যারে বসায়।
4. `const [first] = products` প্রথম উপাদানটি নেয়; `const { name, price } = first` দুটি property বের করে আনে।
5. `{ ...first, price: price * 0.9 }` একটি **নতুন** অবজেক্ট বানায় - `first.price` এখনও 120। "বদলাবেন না, কপি করুন" - React-এ
   state আপডেট এভাবেই হয়।
6. `find` মিলে যাওয়া প্রথম item ফেরত দেয়, না পেলে `undefined`; optional chaining `?.` কিছু না মিললে crash আটকায়। `some`
   উত্তর দেয় "অন্তত একটি আছে কি?"।

## আরেকটি উদাহরণ

প্রথম উদাহরণে product-এর একটি লিস্ট পড়ে নতুন আকার দেওয়া হয়েছিল। এবার দুই স্তর গভীরে থাকা ডেটা **বদলানো** হবে - একটি
অর্ডার, যাতে আছে একজন customer আর কয়েকটি লাইন - মূলটিতে হাত না দিয়ে। সেই ফাঁদটিও দেখানো হয়েছে যা থেকে একটিমাত্র spread
আপনাকে বাঁচায় না।

```javascript
const order = {
  id: 501,
  customer: { name: "Mitu", city: "Khulna" },
  lines: [
    { sku: "RICE", qty: 2, price: 90 },
    { sku: "OIL", qty: 1, price: 180 },
  ],
};

const shallow = { ...order };
shallow.customer.city = "Dhaka";                       // also changes order!
console.log("after shallow copy:", order.customer.city);

const moved = { ...order, customer: { ...order.customer, city: "Sylhet" } };
console.log(order.customer.city, "->", moved.customer.city);

const more = {
  ...order,
  lines: order.lines.map(l => (l.sku === "OIL" ? { ...l, qty: l.qty + 1 } : l)),
};
const total = o => o.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
console.log("totals:", total(order), total(more));
console.log("unchanged line reused:", more.lines[0] === order.lines[0]);

const backup = structuredClone(order);
backup.lines[0].qty = 99;
console.log("original qty:", order.lines[0].qty);
```

এখানে নতুন যা আছে:

* `{ ...order }` হলো **shallow** কপি: `shallow.customer` আর `order.customer` একই অবজেক্ট, তাই প্রথম প্রিন্ট হওয়া লাইনটি
  `after shallow copy: Dhaka`।
* nested মান বদলাতে হলে সেখানে যাওয়ার পথের **প্রতিটি স্তর** spread করুন। পরের লাইনটি `Dhaka -> Sylhet`।
* `map` আর spread মিলে অ্যারের একটি লাইন আপডেট করে; অন্য লাইনটি কপি হয় না, আবার ব্যবহৃত হয়। আউটপুট
  `totals: 360 540` এবং `unchanged line reused: true`।
* `structuredClone` deep কপি বানায়, তাই backup বদলালেও অর্ডারটি যেমন ছিল তেমনই থাকে: `original qty: 2`।

## সাধারণ ভুলগুলো

* **`==` ব্যবহার করা।** `"0" == false` হলো `true`। `===` ব্যবহার করুন।
* **শেয়ার করা ডেটা বদলে ফেলা।** `const copy = original;` অবজেক্ট নয়, *reference* কপি করে। `copy` বদলালে `original`-ও
  বদলায়। shallow কপির জন্য spread, আর deep কপির জন্য `structuredClone` ব্যবহার করুন।
* **ব্লক বডির arrow-তে `return` ভুলে যাওয়া।** `arr.map(x => { x * 2 })` প্রতিটি item-এর জন্য `undefined` দেয়; লিখুন
  `x => x * 2` অথবা `x => { return x * 2; }`।
* খালি অ্যারেতে **শুরুর মান ছাড়া `reduce`** চালালে `TypeError` হয়।
* **টাকার হিসাবে floating-point।** `0.1 + 0.2` হলো `0.30000000000000004`। টাকা রাখুন পূর্ণসংখ্যার পয়সা/cent হিসেবে।
* **`const` নিয়ে বিভ্রান্তি।** `const list = []; list.push(1);` চলে - `const` reassign আটকায়, পরিবর্তন নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি `node` দিয়ে বা Playground-এ রান করুন।

1. **জোড় সংখ্যার বর্গ।** `[1, 2, 3, 4, 5, 6]` থেকে `filter` ও `map` ব্যবহার করুন, তারপর ফলাফল কমা দিয়ে জুড়ে প্রিন্ট করুন।
   *প্রত্যাশিত:* `4,16,36`।
2. **সবচেয়ে লম্বা নাম।** `["Rina", "Ayesha", "Karim"]`-এ `reduce` চালিয়ে সবচেয়ে লম্বা স্ট্রিংটি বের করুন।
   *প্রত্যাশিত:* `Ayesha`।
3. **শহর অনুযায়ী গণনা।** `["Dhaka", "Sylhet", "Dhaka", "Dhaka"]` থেকে `reduce` দিয়ে গণনার একটি অবজেক্ট বানিয়ে
   `JSON.stringify` দিয়ে প্রিন্ট করুন। *প্রত্যাশিত:* `{"Dhaka":3,"Sylhet":1}`।

কোনো chain অদ্ভুত ফলাফল দিলে প্রতিটি ধাপের পর অ্যারেটি প্রিন্ট করুন - প্রতি স্টেজে একটি `console.log` দোষী ধাপটি দ্রুত
ধরিয়ে দেয়।

## ছোট অ্যাসাইনমেন্ট

`products` অ্যারে দিয়ে এমন কোড লিখুন যা প্রিন্ট করে: (1) সব electronics-এর নাম, দাম অনুযায়ী বেশি থেকে কম (`sort`
অ্যারে বদলে দেয়, তাই `sort` ডাকার আগে `[...products]` দিয়ে কপি করুন); (2) গড় দাম, দুই দশমিক ঘর পর্যন্ত; (3) প্রতিটি
product id থেকে তার নামে যাওয়ার একটি অবজেক্ট, `reduce` বা `Object.fromEntries` দিয়ে বানানো। `node assignment.js` দিয়ে
রান করুন।

## সারসংক্ষেপ

* ডিফল্টভাবে `const`, reassign করলে `let`, আর তুলনায় `===` ব্যবহার করুন।
* ফাংশন নিজেই ভ্যালু; arrow function ও default parameter কোড ছোট রাখে।
* `map`, `filter` ও `reduce` মূল ডেটা না বদলে রূপান্তর করে।
* destructuring ও spread দিয়ে অবজেক্ট ও অ্যারে পড়া ও কপি করা হয় - immutable আপডেটের ভিত্তি।
* এরপর: যে কোড অপেক্ষা করে - **promise এবং async/await**।
