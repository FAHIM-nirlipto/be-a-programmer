---
title: "CSS: Box Model, Specificity, Flexbox এবং Grid"
objectives:
  - cascade, inheritance ও specificity ব্যাখ্যা করা, এবং কোন rule জিতবে তা আগে থেকে বলতে পারা।
  - box model এবং box-sizing border-box আত্মবিশ্বাসের সাথে ব্যবহার করা।
  - Flexbox দিয়ে কম্পোনেন্ট এবং Grid দিয়ে পেজ সাজানো।
  - custom property (CSS variable) ও সরল class নামকরণ দিয়ে style গুছিয়ে রাখা।
quiz:
  - question: কোন selector-এর specificity সবচেয়ে বেশি?
    options: ["div p", ".card p", "#main p", "p"]
    explanation: একটি id selector যেকোনো সংখ্যক class ও element-এর চেয়ে ভারী। #main p হলো (1,0,1)।
  - question: একটি element-এর width 200px, প্রতি পাশে padding 10px এবং border 2px, box-sizing ডিফল্ট (content-box)। এর রেন্ডার হওয়া width কত px হিসাব হয়?
    explanation: content-box হলে padding ও border ঘোষিত width-এর বাইরে যোগ হয়। border-box হলে element-টি ঠিক 200px হতো।
  - question: আপনার একটি বাটনের সারি দরকার, যা সমান দূরত্বে থাকবে এবং উল্লম্বভাবে মাঝখানে থাকবে। কোন টুলটি সবচেয়ে মানানসই?
    options: ["12 কলামের Grid", "justify-content ও align-items সহ Flexbox", "float: left", "position: absolute"]
    explanation: Flexbox বানানোই হয়েছে একমাত্রিক layout-এর জন্য, যেমন toolbar, navbar এবং বাটনের সারি।
  - question: "একই specificity-র দুটি rule একটি element-কে ভিন্ন রং দিচ্ছে। কোনটি জিতবে?"
    options: ["stylesheet-এ যেটি আগে আছে", "যেটি পরে আছে", "কোনোটিই না - ব্রাউজার কালো রং বেছে নেয়", "যে selector-টি ছোট"]
    explanation: specificity সমান হলে source order সিদ্ধান্ত নেয় - পরের declaration জেতে।
  - question: একটি flex container 600px চওড়া, তাতে দুটি item-এর flex-basis 100px। প্রথমটির flex-grow 1, দ্বিতীয়টির flex-grow 3। এটি কী প্রিন্ট করে?
    explanation: ফাঁকা জায়গা 400px। এটি 1 অনুপাত 3 হারে ভাগ হয়, তাই item দুটি তাদের basis-এর উপর পায় 100px ও 300px। flex-grow বাড়তি জায়গা ভাগ করে, মোট width নয়।
  - question: "প্রথমে আছে `.sidebar .title { color: blue; }`, পরে `.title { color: red; }`। title class-ওয়ালা একটি h2 আছে .sidebar-এর ভেতরে। এর রং কী হবে?"
    options:
      - "লাল, কারণ পরের rule সবসময় জেতে"
      - "নীল, কারণ (0,2,0) হারিয়ে দেয় (0,1,0)-কে, আর source order কাজে আসে কেবল সমান হলে"
      - "বেগুনি, কারণ দুটি রং মিশে যায়"
      - "কালো, কারণ rule দুটি পরস্পরবিরোধী"
    explanation: source order-এর আগে specificity তুলনা করা হয়। প্রথম rule-এ দুটি class আছে, তাই আগে লেখা হলেও সেটিই জেতে।
exercise:
  prompt: >
    `renderedWidth(width, padding, border, boxSizing)` ফাংশনটি সম্পূর্ণ করুন যাতে এটি element-এর মোট রেন্ডার হওয়া
    width ফেরত দেয়। "content-box" হলে দুই পাশেই padding ও border যোগ হয়; "border-box" হলে মোট width শুধু `width`।
  hint: content-box-এর ক্ষেত্রে width + 2 * padding + 2 * border ফেরত দিন।
---

## কেন এটা গুরুত্বপূর্ণ

CSS হলো সেই জায়গা যেখানে অনেক ডেভেলপার ঘণ্টার পর ঘণ্টা হারান: কোনো style "apply হচ্ছে না", কোনো একটি screen size-এ
layout ভেঙে যায়, একটি বাটন রহস্যজনকভাবে ৪ পিক্সেল বেশি চওড়া। এর প্রায় প্রতিটি সমস্যা আসে তিনটি ধারণা থেকে -
**cascade** (কোন rule জিতবে), **box model** (একটি element আসলে কত বড়) এবং **layout system** (Flexbox ও Grid)।
এগুলো একবার ভালো করে শিখে নিলে CSS আর অনুমানের খেলা থাকে না। নিয়োগদাতারাও এটা খেয়াল করেন: পরিষ্কার, অনুমানযোগ্য CSS
একজন পেশাদার front-end ডেভেলপারের স্পষ্ট লক্ষণ।

## সহজ ব্যাখ্যা

একটি CSS rule-এ থাকে একটি **selector** (কোন element-গুলো) এবং **declaration** (কী বদলাবে):

```css
.card h2 { color: #0f766e; margin-bottom: 0.5rem; }
```

একাধিক declaration একই element-কে লক্ষ্য করলে **cascade** ঠিক করে কোনটি জিতবে, এই ক্রমে:

1. গুরুত্ব (`!important` - এটি এড়িয়ে চলুন) এবং উৎস (আপনার style ব্রাউজারের ডিফল্টকে হারায়)।
2. **Specificity** - তিনটি সংখ্যায় লেখা একটি স্কোর `(ids, classes, elements)`:
   `#main` হলো (1,0,0), `.card` বা `[type=email]` বা `:hover` হলো (0,1,0), `h2` বা `::before` হলো (0,0,1)।
   বাঁ থেকে ডানে তুলনা করুন: একটি id যেকোনো সংখ্যক class-কে হারায়।
3. **Source order** - specificity সমান হলে পরের rule জেতে।

কিছু property (যেমন `color` ও `font-family`) child-রা **উত্তরাধিকার সূত্রে পায় (inherit)**; অন্যগুলো (যেমন `margin`,
`border`) পায় না।

**Box model**: প্রতিটি element হলো content, padding, border ও margin দিয়ে গড়া একটি বাক্স।

```text
 +---------------- margin ----------------+
 |  +------------- border -------------+  |
 |  |  +---------- padding ---------+  |  |
 |  |  |         content            |  |  |
 |  |  +----------------------------+  |  |
 |  +----------------------------------+  |
 +----------------------------------------+
```

ডিফল্টভাবে (`content-box`) `width` কেবল content-এর মাপ ঠিক করে; padding ও border তার উপর যোগ হয়। প্রায় প্রতিটি আধুনিক
stylesheet শুরু হয় `*, *::before, *::after { box-sizing: border-box; }` দিয়ে, যাতে `width` মানে চোখে দেখা width-ই হয়।

**Layout**: **Flexbox** item-গুলোকে একটি অক্ষ বরাবর সাজায় (একটি সারি *অথবা* একটি কলাম) - navbar, toolbar, সারিবদ্ধ
card। **Grid** সাজায় দুই মাত্রায় (সারি *এবং* কলাম) - পেজ layout, gallery।

**Custom property** (`--brand: #0f766e;` তারপর `color: var(--brand);`) দিয়ে design token একবার সংজ্ঞায়িত করে বারবার
ব্যবহার করা যায়, theme বদলানোও এর মধ্যে পড়ে।

## বাস্তব জীবনের উপমা

Specificity অনেকটা কর্মস্থলের নির্দেশনার মতো। দেয়ালে টাঙানো সাধারণ নোটিশ ("স্টাফরা নীল পরবে") হলো element selector।
টিমের নিয়ম ("design টিম কালো পরবে") হলো class। ম্যানেজারের পক্ষ থেকে একজন কর্মীকে ব্যক্তিগত নোট ("করিম, আজ কোম্পানির
জ্যাকেটটা পরবেন") হলো id। সবচেয়ে সুনির্দিষ্ট নির্দেশটি জেতে; দুটি নোট সমান সুনির্দিষ্ট হলে সবচেয়ে সাম্প্রতিকটি জেতে।

## কোড উদাহরণ

একটি responsive card layout - পেজের জন্য Grid আর প্রতিটি card-এর ভেতরে Flexbox:

```css
:root {
  --brand: #0f766e;
  --radius: 12px;
  --gap: 1rem;
}
*, *::before, *::after { box-sizing: border-box; }

body { font-family: system-ui, sans-serif; margin: 0; color: #1f2937; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--gap);
  padding: var(--gap);
}

.card {
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  border-radius: var(--radius);
  padding: 1rem;
}
.card h2 { margin: 0 0 0.5rem; color: var(--brand); }
.card .actions {
  margin-top: auto;              /* pushes the buttons to the bottom of the card */
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.button { background: var(--brand); color: white; border: 0; padding: 0.5rem 1rem; border-radius: 8px; }
.button:hover { filter: brightness(1.1); }
```

আর ব্রাউজার যেভাবে specificity তুলনা করে তা দেখানোর একটি ছোট্ট প্রোগ্রাম:

```javascript
function compare(a, b) {          // a and b are [ids, classes, elements]
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? "first wins" : "second wins";
  }
  return "tie - later rule wins";
}
console.log(compare([0, 1, 1], [0, 0, 3]));   // .card p      vs  body div p
console.log(compare([1, 0, 0], [0, 5, 0]));   // #nav         vs  .a.b.c.d.e
console.log(compare([0, 1, 0], [0, 1, 0]));   // .title       vs  .heading
```

## ধাপে ধাপে বিশ্লেষণ

1. `:root` একবারই custom property সংজ্ঞায়িত করে; প্রতিটি `var(--brand)` সেগুলো পড়ে, তাই rebrand করা মানে এক লাইনের বদল।
2. সার্বজনীন `box-sizing: border-box` rule সব জায়গায় width-কে অনুমানযোগ্য করে।
3. `.cards` Grid ব্যবহার করে: `repeat(auto-fill, minmax(240px, 1fr))` যতগুলো ধরে ততগুলো কলাম বানায়, প্রতিটি অন্তত
   240px, আর বাড়তি জায়গা ভাগ করে নেয় - একটিও media query ছাড়াই responsive।
4. প্রতিটি `.card` একটি উল্লম্ব Flexbox। `.actions`-এর `margin-top: auto` ফাঁকা জায়গাটুকু শুষে নেয়, তাই লেখার দৈর্ঘ্য
   ভিন্ন হলেও বাটনগুলো card-এর নিচে এক লাইনে থাকে।
5. `.actions` একটি আনুভূমিক Flexbox, যা child-গুলোকে ছড়িয়ে দেয় এবং উল্লম্বভাবে মাঝখানে রাখে।
6. `.button:hover`-এর specificity (0,2,0), কারণ pseudo-class class-এর মতোই গোনা হয়।
7. JavaScript কোডটি specificity tuple বাঁ থেকে ডানে তুলনা করে: একটি id পাঁচটি class-কে হারায়, আর সমান হলে source
   order-এর কাছে ফিরে যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে দুটি selector তুলনা করা হয়েছিল। এবার CSS ডেভেলপাররা প্রতি সপ্তাহে যে আরেকটি প্রশ্ন করেন তার উত্তর:
"এই কলামটা ওটার চেয়ে চওড়া কেন?" কয়েক লাইনেই এটি নকল করে দেখায়, Flexbox কীভাবে `flex-basis` ও `flex-grow` দিয়ে একটি
সারির ফাঁকা জায়গা ভাগ করে।

```javascript
// a simplified version of how flexbox shares free space
function layoutRow(containerWidth, gap, items) {
  const totalGap = gap * (items.length - 1);
  const totalBasis = items.reduce((sum, item) => sum + item.basis, 0);
  const free = containerWidth - totalGap - totalBasis;
  const totalGrow = items.reduce((sum, item) => sum + item.grow, 0);
  return items.map(item => {
    const extra = free > 0 && totalGrow > 0 ? (free * item.grow) / totalGrow : 0;
    return `${item.name}: ${item.basis + extra}px`;
  });
}

const row = [
  { name: "sidebar", basis: 200, grow: 0 },
  { name: "content", basis: 300, grow: 3 },
  { name: "ads", basis: 100, grow: 1 },
];

console.log(layoutRow(1032, 16, row).join(" | "));
console.log(layoutRow(632, 16, row).join(" | "));
```

এখানে নতুন যা আছে:

* দুটি gap আর তিনটি `flex-basis` মান আগে বাদ দেওয়া হয়। কেবল যা **অবশিষ্ট থাকে** তা-ই ভাগ হয়।
* `flex-grow: 0` sidebar-কে তার basis-এই রাখে। ফাঁকা জায়গার তিন ভাগ পায় `content`, এক ভাগ `ads`।
* দ্বিতীয় call-এ সারিতে কোনো ফাঁকা জায়গা নেই, তাই প্রতিটি item তার basis-এই থাকে। (জায়গা ঋণাত্মক হলে আসল ব্রাউজার
  তখন `flex-shrink` দিয়ে item-গুলো চেপে ছোট করে।)
* আউটপুট হলো `sidebar: 200px | content: 600px | ads: 200px`, তারপর
  `sidebar: 200px | content: 300px | ads: 100px`।
* CSS-এ এই একই সারি হলো `flex: 0 0 200px`, `flex: 3 1 300px` এবং `flex: 1 1 100px` - shorthand-এর ক্রম grow, shrink,
  basis।

## সাধারণ ভুলগুলো

* **`!important` দিয়ে specificity-র সাথে লড়াই।** এতে অস্ত্র প্রতিযোগিতা শুরু হয়। বরং যে rule-কে override করতে চান তার
  specificity কমান, আর style করার জন্য id selector এড়িয়ে চলুন।
* **`box-sizing: border-box` ভুলে যাওয়া।** এতে element padding-এর সমান পরিমাণে container ছাপিয়ে বেরিয়ে যায়।
* **সবকিছুতে Grid কিংবা সবকিছুতে Flexbox।** এক অক্ষ: Flexbox। দুই অক্ষ: Grid। দুটো একসাথে ভালোই চলে।
* **লেখাওয়ালা container-এ নির্দিষ্ট পিক্সেল height।** অনুবাদ আর ব্যবহারকারীর font setting-এ লেখা বড় হয়; height
  স্বয়ংক্রিয় থাকতে দিন।
* **`.page .main .list ul li a span`-এর মতো গভীর selector।** পড়তে কষ্ট, আর markup বদলালেই ভেঙে যায়। প্রতি selector-এ
  এক-দুটি class নামই যথেষ্ট।
* **রঙের contrast।** সাদার উপর হালকা ধূসর লেখা accessibility নির্দেশিকায় ফেল করে; contrast ratio যাচাই করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি আগে কাগজে হিসাব করুন, তারপর DevTools বা Playground-এ মিলিয়ে নিন।

1. **Selector-এর স্কোর দিন।** `nav ul li a`, `.menu a:hover` এবং `#top .menu a`-এর specificity লিখুন।
   *প্রত্যাশিত:* `(0,0,4)`, `(0,2,1)` এবং `(1,1,1)`।
2. **Box-এর হিসাব।** একটি element-এর `width: 250px`, `padding: 20px`, `border: 5px solid` এবং `margin: 10px`। margin
   ধরে এটি আনুভূমিকভাবে কত জায়গা নেয়, `content-box` আর `border-box` দুই ক্ষেত্রে?
   *প্রত্যাশিত:* `320px` এবং `270px`।
3. **Grid-এর কলাম।** একটি container 1000px চওড়া, তাতে `repeat(auto-fill, minmax(240px, 1fr))` ও `gap: 16px`। কয়টি
   কলাম হবে, আর প্রতিটি কত চওড়া? *প্রত্যাশিত:* `3`টি কলাম, প্রতিটি `322.67px` (আসন্ন মান)।

কোনো layout আপনাকে অবাক করলে কোড বদলানোর আগে DevTools-এর *Computed* ট্যাব খুলে box model-এর ছবিটি পড়ুন।

## ছোট অ্যাসাইনমেন্ট

HTML লেসনের portfolio পেজটি style করুন। অন্তত চারটি custom property সংজ্ঞায়িত করুন (brand রং, লেখার রং, radius,
spacing)। `auto-fill` ও `minmax` সহ Grid দিয়ে প্রজেক্ট card-গুলো সাজান, আর navigation-কে বানান একটি Flexbox সারি।
তারপর DevTools খুলে একটি heading সিলেক্ট করুন এবং *Styles* প্যানেল পড়ুন: কেটে দেওয়া (crossed out) একটি declaration
খুঁজে বের করুন এবং specificity বা source order দিয়ে ব্যাখ্যা করুন সেটি কেন হেরেছে।

## সারসংক্ষেপ

* cascade বিজয়ী declaration বাছাই করে গুরুত্ব, specificity `(ids, classes, elements)`, তারপর source order দিয়ে।
* box model হলো content + padding + border + margin; অনুমানযোগ্য width-এর জন্য `border-box` ব্যবহার করুন।
* Flexbox সামলায় একমাত্রিক layout; Grid সামলায় দ্বিমাত্রিক layout।
* custom property বারবার ব্যবহার হওয়া মানকে নামওয়ালা design token বানায়।
* এরপর: **JavaScript** দিয়ে পেজকে interactive করা।
