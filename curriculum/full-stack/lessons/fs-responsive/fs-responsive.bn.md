---
title: "Responsive Design: এক সাইট, সব পর্দা"
objectives:
  - viewport meta tag কী এবং mobile-এ কেন এটি দরকার তা ব্যাখ্যা করা।
  - min-width media query ও যুক্তিসঙ্গত breakpoint দিয়ে mobile-first CSS লেখা।
  - fluid unit (%, rem, vw, clamp) এবং নিজে থেকে খাপ খাওয়া layout (Grid auto-fill, Flexbox wrap) ব্যবহার করা।
  - ছবি ও touch target responsive করা এবং device emulation দিয়ে পরীক্ষা করা।
quiz:
  - question: '"mobile-first" CSS মানে কী?'
    options:
      - "সাইটটি শুধু ফোনে চলে"
      - "মূল style ছোট পর্দার জন্য, আর min-width media query বড় পর্দার layout যোগ করে"
      - "ফোন আগে CSS download করে"
      - "প্রতিটি breakpoint-এ max-width query ব্যবহার করা"
    explanation: সবচেয়ে সরল এক-কলামের layout দিয়ে শুরু করুন, জায়গা বাড়লে সমৃদ্ধ করুন। এতে সাধারণত কম CSS override করতে হয়।
  - question: media query থাকা সত্ত্বেও ফোনে পেজটি ছোট ও zoom out দেখায়। সবচেয়ে সম্ভবত কী নেই?
    options:
      - "একটি CSS reset"
      - '<meta name="viewport" content="width=device-width, initial-scale=1">'
      - "একটি JavaScript polyfill"
      - "<main> element"
    explanation: viewport meta tag না থাকলে mobile ব্রাউজার desktop-এর width-এ (প্রায় 980px) render করে ছোট করে দেখায়, তাই আপনার mobile query কখনো মেলে না।
  - question: "root font size 16px। 360px চওড়া container-এ `width: 20rem` এবং `width: 50%` হিসাবে কত px হয়?"
    explanation: rem root font size-কে গুণ করে; % হলো ধারণকারী block-এর সাপেক্ষে।
  - question: "`font-size: clamp(1.5rem, 4vw, 3rem)` কী করে?"
    options:
      - "সবসময় 4vw"
      - "viewport-এর width অনুযায়ী বাড়ে-কমে, কিন্তু 1.5rem-এর নিচে বা 3rem-এর উপরে যায় না"
      - "মানগুলোর মধ্যে যেকোনো একটি এলোমেলোভাবে বেছে নেয়"
      - "কেবল print-এ কাজ করে"
    explanation: clamp(min, preferred, max) নিরাপদ সীমাসহ fluid typography দেয় - প্রায়ই কয়েকটি media query-র কাজ একাই করে।
  - question: একটি ব্রাউজারের অন্তত (slot width x device pixel ratio) পিক্সেলের ছবি দরকার। এটি কী প্রিন্ট করে?
    explanation: প্রয়োজন হলো 360, 720 ও 1800 পিক্সেল। অন্তত ততটা বড় প্রথম ফাইলটি নেওয়া হয়, আর কোনোটিই যথেষ্ট বড় না হলে সবচেয়ে বড়টি।
  - question: mobile-first CSS-এ কোন rule-টি সব media query-র বাইরে লেখা উচিত?
    options:
      - "desktop-এর তিন কলামের grid"
      - "সবচেয়ে ছোট পর্দায় কাজ করে এমন এক-কলামের layout"
      - "mouse-এর hover effect"
      - "1200px-এর নির্দিষ্ট width"
    explanation: মূল style সব জায়গায় প্রযোজ্য, তাই সেগুলো সবচেয়ে ছোট পর্দার উপযোগী হওয়া উচিত। জায়গা বাড়লে min-width query তার সাথে যোগ করে।
exercise:
  prompt: >
    `columnsFor(width)` সম্পূর্ণ করুন - mobile-first নিয়ম: ডিফল্টে 1 কলাম, 600px থেকে 2, 900px থেকে 3 এবং 1200px থেকে
    4 (min-width media query-র মতো সীমা অন্তর্ভুক্ত)। প্রোগ্রাম কয়েকটি width-এর ফলাফল প্রিন্ট করে।
  hint: সবচেয়ে বড় breakpoint আগে যাচাই করুন - if (width >= 1200) return 4; তারপর 900, তারপর 600।
---

## কেন এটা গুরুত্বপূর্ণ

পৃথিবীর বেশিরভাগ দেশের মতো বাংলাদেশেও web traffic-এর অধিকাংশ আসে ফোন থেকে - প্রায়ই mobile data-তে চলা মাঝারি মানের
Android ডিভাইস থেকে। যে সাইট শুধু আপনার ২৪ ইঞ্চি মনিটরে ভালো দেখায় সে তার বেশিরভাগ ব্যবহারকারী হারায়, আর Google
mobile-এ অনুপযোগী পেজকে নিচে রাখে। **Responsive design** মানে একটিই codebase, যার layout যেকোনো পর্দায় খাপ খায়: ফোনে এক
কলাম, ট্যাবলেটে দুই, desktop-এ পূর্ণ dashboard। নিয়োগদাতারা ধরেই নেন আপনি এটি পারেন; ফোনে ভেঙে যাওয়া portfolio-ই একজন
reviewer-এর চোখে প্রথম পড়ে।

## সহজ ব্যাখ্যা

তিনটি ভিত্তি:

1. প্রতিটি পেজের `<head>`-এ **viewport meta tag**:
   `<meta name="viewport" content="width=device-width, initial-scale=1">`। এটি mobile ব্রাউজারকে বলে desktop সাজার ভান না
   করে ডিভাইসের আসল width ব্যবহার করতে।
2. **Fluid layout।** relative unit আর নিজে থেকে খাপ খাওয়া layout-কে অগ্রাধিকার দিন:
   * `%` - parent-এর সাপেক্ষে; `rem` - root font size-এর সাপেক্ষে (ব্যবহারকারীর setting মানে); `vw`/`vh` - viewport-এর
     শতকরা; `ch` - একটি অক্ষরের width (পড়ার উপযোগী লাইনের দৈর্ঘ্যের জন্য চমৎকার)।
   * ছবিতে `max-width: 100%`, যাতে কখনো উপচে না পড়ে।
   * Grid `repeat(auto-fill, minmax(240px, 1fr))` এবং Flexbox `flex-wrap: wrap` যতগুলো ধরে ততগুলো কলাম বানায়।
   * fluid font size ও spacing-এর জন্য `clamp(min, preferred, max)`।
3. fluid layout যে বদলগুলো নিজে পারে না তার জন্য **media query**। **mobile-first** লিখুন: ছোট পর্দার জন্য মূল style, তারপর
   `@media (min-width: ...)` block, যা জায়গা বাড়ার সাথে জটিলতা যোগ করে।

```text
  0px ---------- 600px ---------- 900px ---------- 1200px ---------->
  | 1 column     | 2 columns      | 3 columns      | 4 columns
  | base styles  | @media (min-width: 600px) ...   | ...
```

নির্দিষ্ট ফোন মডেল দেখে নয়, *আপনার content* যেখানে ভাঙে সেখানে breakpoint বসান। সরু window দিয়ে শুরু করে চওড়া করতে থাকুন,
যতক্ষণ না layout খারাপ দেখায় - সেটিই একটি breakpoint।

**touch**-এর কথাও মনে রাখুন: tap target অন্তত প্রায় 44x44 CSS পিক্সেল হওয়া উচিত, touch screen-এ hover effect বলে কিছু
নেই, আর form-এ সঠিক input type ব্যবহার করুন যাতে ফোন সঠিক keyboard দেখায়।

## বাস্তব জীবনের উপমা

Responsive design হলো পাত্রে রাখা পানির মতো। গ্লাস, বাটি বা বোতল যেটাতেই ঢালুন, কিছু না হারিয়ে পাত্রের আকার নেয়। fixed-width
ওয়েবসাইট হলো বরফ: নিজের আকার ধরে রাখে, তাই ছোট পাত্রে আঁটেই না। fluid unit আপনার layout-কে পানির মতো আচরণ করায়; আর
media query হলো সেই অল্প কিছু জায়গা যেখানে আপনি ইচ্ছে করে আকার বদলান - যেন ভিন্ন মুখওয়ালা জগে ঢালা।

## কোড উদাহরণ

একটি mobile-first পেজ layout: ফোনে এক কলাম, 900px থেকে sidebar, সবখানে fluid type।

```css
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  font-size: clamp(1rem, 0.9rem + 0.4vw, 1.125rem);
  line-height: 1.6;
}

img { max-width: 100%; height: auto; display: block; }

.page { padding: 1rem; display: grid; gap: 1rem; }          /* base: single column */

.article { max-width: 70ch; }                               /* readable line length */

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: 0.75rem;
}

.nav { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.nav a { padding: 0.75rem 1rem; }                           /* comfortable tap target */

@media (min-width: 900px) {
  .page { grid-template-columns: 1fr 280px; padding: 2rem; }   /* main + sidebar */
}

@media (hover: hover) {
  .nav a:hover { text-decoration: underline; }               /* only where hovering exists */
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

Responsive ছবি ব্রাউজারকে ছোট পর্দায় ছোট ফাইল download করতে দেয়:

```html
<img src="hero-800.jpg"
     srcset="hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w"
     sizes="(min-width: 900px) 60vw, 100vw"
     alt="Students working together in a computer lab">
```

## ধাপে ধাপে বিশ্লেষণ

1. `clamp(1rem, 0.9rem + 0.4vw, 1.125rem)` viewport-এর সাথে লেখা একটু একটু করে বড় করে, কিন্তু 16 থেকে 18 px-এর মধ্যে রাখে
   (ডিফল্ট root size-এ)।
2. `img { max-width: 100% }` সরু পর্দায় ছবিকে উপচে পড়তে দেয় না - mobile-এর সবচেয়ে সাধারণ বাগ।
3. `.page` শুরুতে এক কলামের grid। ফোনের জন্য আলাদা কিছু লাগে না; এটাই mobile-first।
4. `max-width: 70ch` চওড়া পর্দায় অনুচ্ছেদকে পড়ার উপযোগী রাখে (লম্বা লাইন পড়া কষ্টকর)।
5. gallery-র `minmax(min(100%, 220px), 1fr)` কোনো media query ছাড়াই যতগুলো ধরে ততগুলো কলাম বানায়; `min(100%, 220px)` 220px-এর
   চেয়ে সরু পর্দায় উপচে পড়া আটকায়।
6. `flex-wrap: wrap` navigation link-গুলোকে উপচে না পড়ে দ্বিতীয় লাইনে যেতে দেয়।
7. 900px-এর একমাত্র media query sidebar কলাম ও বেশি padding যোগ করে।
8. `(hover: hover)` ও `(prefers-reduced-motion: reduce)` আকার নয়, *ডিভাইস ও ব্যবহারকারী* সম্পর্কিত media feature - এরা
   touch screen আর accessibility পছন্দকে সম্মান করে।
9. `srcset` ও `sizes` ব্রাউজারকে ফোনে 1600px-এর বদলে 400px ছবি বেছে নিতে দেয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে layout বদলেছিল। এবার পেজের **ওজন**: `srcset` থাকলে ব্রাউজার আসলে কোন ছবিটি download করে? প্রোগ্রামটি মূল
হিসাবটি নকল করে, তাই দেখতে পাবেন কেন তীক্ষ্ণ পর্দার ছোট ফোনও বড় ফাইল চাইতে পারে।

```javascript
const files = [400, 800, 1600];                 // widths listed in srcset

function slotWidth(viewport) {                   // sizes="(min-width: 900px) 60vw, 100vw"
  return viewport >= 900 ? viewport * 0.6 : viewport;
}

function pickImage(viewport, dpr) {
  const needed = Math.round(slotWidth(viewport) * dpr);
  const chosen = files.find(w => w >= needed) ?? files[files.length - 1];
  return { needed, chosen };
}

const devices = [
  { name: "small phone", viewport: 360, dpr: 1 },
  { name: "modern phone", viewport: 390, dpr: 3 },
  { name: "tablet", viewport: 768, dpr: 2 },
  { name: "laptop", viewport: 1280, dpr: 1 },
];

for (const d of devices) {
  const { needed, chosen } = pickImage(d.viewport, d.dpr);
  console.log(`${d.name}: needs ${needed}px, downloads ${chosen}w`);
}
```

এখানে নতুন যা আছে:

* CSS প্রয়োগ হওয়ার **আগেই** `sizes` ব্রাউজারকে বলে ছবিটি কত চওড়া হবে: 900px থেকে window-র 60%, তার নিচে পুরো width।
* **Device pixel ratio** (DPR) হলো প্রতি CSS পিক্সেলে আসল পিক্সেলের সংখ্যা। DPR 3-এর 390px ফোনের দরকার `1170px`, তাই সে
  `1600w` ফাইলটি download করে।
* আউটপুট হলো `small phone: needs 360px, downloads 400w`, `modern phone: needs 1170px, downloads 1600w`,
  `tablet: needs 1536px, downloads 1600w` এবং `laptop: needs 768px, downloads 800w`।
* আসল ব্রাউজার ভিন্নভাবেও বেছে নিতে পারে - যেমন ধীর network-এ, বা বড় ফাইল আগে থেকে cache-এ থাকলে। এটিকে একটি মডেল হিসেবে
  ধরুন, আর আসল সত্যের জন্য *Network* প্যানেল দেখুন।

## সাধারণ ভুলগুলো

* **viewport meta tag ভুলে যাওয়া।** তখন ফোনে media query "কাজ করে না" বলে মনে হয়।
* container-এ `width: 1200px`-এর মতো **fixed width**। `max-width` আর fluid width ব্যবহার করুন।
* **ডজন ডজন `max-width` override সহ desktop-first।** এতে CSS ও বাগ দুটোই বেশি হয়; ছোট থেকে শুরু করুন।
* **ডিভাইস-নির্দিষ্ট breakpoint** (কোনো একটি iPhone-এর জন্য ঠিক 375px)। content-এর যেখানে দরকার সেখানে ভাঙুন।
* **mobile-এ গুরুত্বপূর্ণ content লুকানো।** ফোনের ব্যবহারকারীরও একই তথ্য দরকার; লুকানোর বদলে নতুন করে সাজান।
* **শুধু desktop ব্রাউজার resize করে পরীক্ষা।** আসল ফোনেও দেখুন - touch, ধীর network ও on-screen keyboard ভিন্ন আচরণ করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Chrome DevTools-এর device mode দিয়ে যাচাই করুন।

1. **Overflow ভাঙুন।** 360px পর্দায় একটি 1200px ছবি বসান, তারপর `max-width: 100%; height: auto` যোগ করুন।
   *প্রত্যাশিত:* আনুভূমিক scrollbar চলে যায়।
2. **Fluid heading।** `font-size: clamp(1.5rem, 5vw, 3rem)` ও 16px root-এ 320px, 600px ও 1200px-এ কত size পান?
   *প্রত্যাশিত:* `24px`, `30px` এবং `48px`।
3. **Query ছাড়া card।** `repeat(auto-fill, minmax(min(100%, 250px), 1fr))` দিয়ে কোনো gap ছাড়া ছয়টি card বানান।
   *প্রত্যাশিত:* 360px-এ `1` কলাম আর 800px-এ `3` কলাম (পেজের padding বাদ দিয়ে)।

window-টি সবসময় সরু থেকে চওড়ার দিকে ধীরে টানুন; জনপ্রিয় device size-গুলোর মাঝখানেই প্রায়ই সমস্যা লুকিয়ে থাকে।

## ছোট অ্যাসাইনমেন্ট

আপনার portfolio পেজটি responsive করুন। viewport meta tag যোগ করুন, প্রজেক্টগুলোকে নিজে থেকে মানিয়ে নেওয়া grid বানান, একটি
`min-width` breakpoint দিন যেখানে header উপর-নিচে থেকে পাশাপাশি হয়, আর মূল heading-এ `clamp` ব্যবহার করুন। Chrome DevTools
device mode-এ 320px, 768px ও 1280px-এ এবং নিজের ফোনে পরীক্ষা করুন। আনুভূমিক scrolling থাকলে ঠিক করুন (hint: DevTools
viewport-এর চেয়ে চওড়া element চিহ্নিত করে দেখাতে পারে)।

## সারসংক্ষেপ

* সবসময় viewport meta tag রাখুন।
* mobile-first বানান: সরল মূল style, আর `min-width` media query দিয়ে সমৃদ্ধি।
* fluid unit, `clamp`, Grid `auto-fill`/`minmax` ও Flexbox wrapping বেছে নিন - কম breakpoint লাগবে।
* ছবি নমনীয় করুন (`max-width: 100%`, `srcset`) আর touch target বড় রাখুন।
* content যেখানে ভাঙে সেখানে breakpoint বসান, এবং আসল ডিভাইসে পরীক্ষা করুন।
