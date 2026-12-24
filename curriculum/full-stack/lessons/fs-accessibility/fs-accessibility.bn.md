---
title: "Web Accessibility: সবার ব্যবহারযোগ্য পেজ"
objectives:
  - এমন native HTML element বেছে নেওয়া যা কিবোর্ড সাপোর্ট, role ও নাম বিনা খরচে এনে দেয়।
  - dialog ও dynamic পেজে কিবোর্ড focus দৃশ্যমান, যৌক্তিক ও নিয়ন্ত্রণে রাখা।
  - contrast ratio হিসাব করা এবং WCAG 2.2 AA-র সীমার সাথে মেলানো।
  - error ও অবস্থার পরিবর্তন screen reader-কে জানানো, এবং শুধু HTML যথেষ্ট না হলেই ARIA ব্যবহার করা।
quiz:
  - question: '"Delete"-এর জন্য <div onclick="...">-এর চেয়ে <button> কেন ভালো?'
    options:
      - "এটি দ্রুত লোড হয়"
      - "এতে focus করা যায়, Enter ও Space-এ সাড়া দেয়, আর screen reader-কে জানায় যে এটি একটি button"
      - "div-কে লাল background দেওয়া যায় না"
      - "ব্রাউজার div element-এ click event আটকে দেয়"
    explanation: native button সাথে করে আনে focus, কিবোর্ডে চালানোর ক্ষমতা, role ও disabled অবস্থা। div-এ এর সবই নিজে বানাতে হয়, আর সাধারণত একটি অংশ বাদ পড়ে যায়।
  - question: সাধারণ লেখার জন্য WCAG 2.2-এর AA স্তরে কত contrast ratio লাগে?
    options: ["কমপক্ষে 2:1", "কমপক্ষে 3:1", "কমপক্ষে 4.5:1", "কমপক্ষে 21:1"]
    explanation: সাধারণ লেখার জন্য 4.5:1। বড় লেখা (24px, অথবা bold হলে প্রায় 18.7px) এবং control-এর দৃশ্যমান অংশের জন্য 3:1। 21:1 হলো সাদার উপর কালো, অর্থাৎ সর্বোচ্চ।
  - question: একটি dialog-এ focus করা যায় এমন এই element-গুলো আছে। শেষটিতে Tab চাপা হলো। এটি কী প্রিন্ট করে?
    explanation: ভাগশেষ অপারেটর ঘুরিয়ে শুরুতে আনে। শেষ element-এ Tab চাপলে প্রথমটিতে, আর প্রথমটিতে Shift+Tab চাপলে শেষটিতে যায়, তাই focus dialog-এর ভেতরেই থাকে।
  - question: নীল রিংটি দেখতে খারাপ লাগে বলে ডিজাইনার সব button-এ outline none দিতে বললেন। আপনি কী করবেন?
    options:
      - "সরিয়ে দেবেন; সাইটে শুধু মাউস ব্যবহারকারীরাই আসেন"
      - "সরিয়ে দিয়ে তার বদলে title attribute যোগ করবেন"
      - "এর জায়গায় সুন্দর করে ডিজাইন করা, স্পষ্ট দেখা যায় এমন একটি :focus-visible style দেবেন"
      - "রিং যেন কখনো না আসে, তাই button-গুলোতে tabindex=\"-1\" দেবেন"
    explanation: কিবোর্ড ব্যবহারকারীকে দেখতে হয় তিনি কোথায় আছেন। :focus-visible কিবোর্ডের focus-এ রিং দেখায়, আর মাউসের click-এর পরে সাধারণত দেখায় না, তাই ডিজাইনও শান্ত থাকে।
  - question: '"Add to cart" চাপার পর পেজের উপরে "3 items in cart" লেখাটি বদলায়। focus থাকে button-এই। screen reader ব্যবহারকারী তা কীভাবে শুনবেন?'
    options:
      - "নিজে থেকেই, কারণ DOM-এর প্রতিটি পরিবর্তন পড়ে শোনানো হয়"
      - "লেখাটি রাখতে হবে role=\"status\" দেওয়া এমন element-এ, যা পেজে আগে থেকেই আছে"
      - "প্রতি click-এর পর focus লেখাটিতে সরিয়ে নিতে হবে"
      - "লেখাটি বড় হাতের অক্ষরে লিখতে হবে"
    explanation: role="status" হলো একটি ভদ্র live region। ব্যবহারকারী একটু থামলে screen reader নতুন লেখাটি জানায়, আর focus থাকে তিনি যেখানে কাজ করছেন সেখানেই।
  - question: একটি button-এর accessible name বের করার সরল নিয়ম এটি। কী প্রিন্ট করে?
    explanation: শুধু icon থাকলে কোনো নাম হয় না, ব্যবহারকারী কেবল "button" শোনেন। aria-label দৃশ্যমান X-এর জায়গা নেয়, নাহলে সেটি একটি অক্ষর হিসেবে পড়া হতো।
  - question: ARIA সম্পর্কে কোন কথাটি ঠিক?
    options:
      - "ARIA যেকোনো element-এ কিবোর্ডের আচরণ যোগ করে"
      - "ARIA সহায়ক প্রযুক্তিকে কী বলা হবে তা বদলায়, কিন্তু কোনো আচরণ যোগ করে না"
      - "ARIA attribute যত বেশি, পেজ তত বেশি accessible"
      - "ARIA শুধু মোবাইলে লাগে"
    explanation: div-এ role="button" দিলে শুধু ঘোষণাটি বদলায়। focus ও key সামলানোর কাজ আপনারই থেকে যায়, তাই প্রথম পছন্দ native element।
exercise:
  prompt: >
    `nextFocus`-এর কাজ dialog-এর ভেতরে focus সরানো: Tab-এর জন্য `step` হলো 1, Shift+Tab-এর জন্য -1। দুই প্রান্তেই একে ঘুরে
    আসতে হবে **এবং disabled control বাদ দিতে হবে**। এখন এর কোনোটিই করে না। ঠিক করুন। ধরে নিতে পারেন অন্তত একটি control চালু আছে।
  hint: (index + step + controls.length) % controls.length ব্যবহার করুন, আর control-টি disabled থাকলে do...while লুপে সেটি আবার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একটি স্কুল ভর্তির ফর্ম online-এ দিয়েছে। একজন বাবা চোখে দেখেন না, তিনি screen reader ব্যবহার করেন; সেটি বলে "edit, edit, edit,
button"। জন্মতারিখের ঘর কোনটি, তাঁর জানার উপায় নেই। হাত ভাঙা একজন মা শুধু কিবোর্ড চালাতে পারেন, আর date picker-টি খুলতেই
পারছেন না। একজন শিক্ষার্থী কড়া রোদে বাসস্ট্যান্ডে দাঁড়িয়ে, হালকা ধূসর লেখাগুলো তার চোখে আর পড়ছে না।

ভুল এঁদের কারোই নয়। ভুল ফর্মটির। **Accessibility** (অনেকে লেখেন *a11y*: a, মাঝে 11টি অক্ষর, y) মানে ভিন্ন সামর্থ্য, ভিন্ন ডিভাইস
ও ভিন্ন পরিস্থিতির মানুষ আপনার বানানো জিনিসটি ব্যবহার করতে পারেন। এতে আপনার কাজও সহজ হয়: একই label ও role আপনার UI test-কে
element খুঁজতে সাহায্য করে, আর যেসব অফিসকর্মী দ্রুত কাজ করেন, কিবোর্ড সাপোর্ট পেলে তাঁরাও খুশি। কোড লেখার সময় করলে এর বেশিরভাগই
কয়েক মিনিটের কাজ, আর একেবারে শেষে কেউ চাইলে কয়েক সপ্তাহের।

## সহজ ব্যাখ্যা

সবার মানা standard-টি হলো **WCAG**, অর্থাৎ W3C-র Web Content Accessibility Guidelines। এই লেসনে version 2.2 ব্যবহার করা হয়েছে।
এর শর্তগুলোর তিনটি স্তর: A, AA ও AAA; টিম ও চুক্তিতে সাধারণত লক্ষ্য থাকে **AA**। চারটি মূলনীতি প্রশ্ন হিসেবে মনে রাখা সহজ:

| মূলনীতি | প্রশ্ন | উদাহরণ |
|---|---|---|
| Perceivable | সবাই কি টের পান? | ছবির বিকল্প লেখা, contrast |
| Operable | সবাই কি চালাতে পারেন? | কিবোর্ড, যথেষ্ট সময়, target-এর আকার |
| Understandable | কথাটি কি পরিষ্কার? | label, কাজে লাগে এমন error message |
| Robust | সফটওয়্যার কি পড়তে পারে? | ঠিকঠাক নাম, role ও অবস্থা |

ব্রাউজার আপনার HTML থেকে দুটি গাছ বানায়: একটি DOM, যা আপনি চেনেন; অন্যটি **accessibility tree**। screen reader ব্যবহার করে
দ্বিতীয়টি। প্রতিটি control সম্পর্কে সেখানে তিনটি তথ্য থাকে:

* **Name** - "Delete student", যা আসে লেখা, `<label>` বা `aria-label` থেকে
* **Role** - button, link, checkbox, heading
* **State** - checked, expanded, disabled, invalid

native element তিনটিই নিজে পূরণ করে। তাই সবচেয়ে জরুরি নিয়মটি ছোট: **আগে ঠিক HTML element-টি ব্যবহার করুন**। HTML-এ মানানসই
element না থাকলে **ARIA** attribute (`role`, `aria-label`, `aria-expanded`...) গাছটি শুধরে দিতে পারে। তবে ARIA বদলায় শুধু
ঘোষণাটি। এটি কখনো focus, key সামলানো বা কোনো আচরণ যোগ করে না।

WCAG 2.2 AA-র কয়েকটি সংখ্যা জেনে রাখা ভালো:

* সাধারণ লেখার contrast কমপক্ষে **4.5:1**, বড় লেখা এবং control-এর যে অংশ দেখতেই হবে তার জন্য **3:1**
* pointer target কমপক্ষে **24 x 24** CSS pixel, কিছু ব্যতিক্রম আছে, যেমন বাক্যের ভেতরের link
* লেখা **200%** পর্যন্ত বড় করলেও কোনো তথ্য হারানো চলবে না
* **320** CSS pixel চওড়াতেও দুই দিকে scroll না করেই কাজ করা যাবে

## বাস্তব জীবনের উপমা

একটি দোকানে ঢুকতে তিনটি সিঁড়ি আর চমৎকার একটি কাচের দরজা। মালিক বলেন, "হুইলচেয়ারের কোনো ক্রেতা তো আমাদের কখনো আসে না।"
আসবেন কীভাবে, ঢুকতেই তো পারেন না! একটি ঢালু পথ বানালে হুইলচেয়ার ব্যবহারকারী তো আসবেনই, সাথে আসবেন বাচ্চার গাড়ি ঠেলা বাবা-মা,
মালপত্রের ট্রলি নিয়ে আসা মানুষটি, আর হাঁটু ব্যথার দাদি।

native HTML হলো এমন ভবন, যেখানে ঢালু পথ আগে থেকেই আছে। click করা যায় এমন `<div>` হলো একটি জানালা, যেটি বেয়ে মানুষকে ঢুকতে
বলছেন; আর ARIA হলো সেই জানালায় টাঙানো একটি সাইনবোর্ড, যাতে লেখা "দরজা"।

## ছবিতে ব্যাখ্যা

```text
 what you write                          what the screen reader says

 <div class="btn" onclick>Delete</div>   "Delete"                       no role, Tab never stops here
 <button><svg .../></button>             "button"                       no name
 <button>Delete</button>                 "Delete, button"               fine
 <input placeholder="Phone">             "Phone, edit"                  hint disappears while typing
 <label for="p">Phone</label>
 <input id="p" aria-invalid="true"
        aria-describedby="p-err">        "Phone, edit, invalid entry, Enter 11 digits"

 focus in a modal dialog

   page [Edit] --Enter--> dialog [Name] -> [Save] -> [Cancel] --+
     ^                       ^                                  |  Tab goes round
     |                       +----------------------------------+
     +------- Esc: close, focus returns to [Edit]
```

## কোড উদাহরণ

error সহ একটি ফর্ম ফিল্ড, একটি status বার্তা আর একটি dialog। কঠিন অংশটুকু native `<dialog>` নিজেই করে দেয়।

```html
<style>
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden;
                     clip-path: inset(50%); white-space: nowrap; }
</style>

<a href="#main">Skip to main content</a>
<main id="main" tabindex="-1">
  <h1>Admission</h1>
  <form novalidate>
    <label for="phone">Guardian's phone</label>
    <input id="phone" name="phone" type="tel" autocomplete="tel" aria-describedby="phone-help phone-error">
    <p id="phone-help">11 digits, for example 01700000000</p>
    <p id="phone-error"></p>
    <button type="submit">Send</button>
  </form>
  <p id="status" role="status"></p>

  <button type="button" id="open-remove">
    <svg aria-hidden="true" width="24" height="24"><path d="M4 6h16"/></svg>
    <span class="visually-hidden">Remove application of Rina Akter</span>
  </button>

  <dialog id="remove" aria-labelledby="remove-title">
    <h2 id="remove-title">Remove this application?</h2>
    <form method="dialog">
      <button value="cancel">Keep it</button>
      <button value="remove">Remove</button>
    </form>
  </dialog>
</main>
```

```javascript norun
const phone = document.querySelector("#phone");
const error = document.querySelector("#phone-error");
const status = document.querySelector("#status");
const dialog = document.querySelector("#remove");

document.querySelector("main > form").addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = /^01\d{9}$/.test(phone.value.trim());
  phone.setAttribute("aria-invalid", String(!ok));
  error.textContent = ok ? "" : "Error: enter 11 digits, starting with 01.";
  if (ok) status.textContent = "Application sent.";
  else phone.focus();
});

document.querySelector("#open-remove").addEventListener("click", () => dialog.showModal());
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "remove") status.textContent = "Application removed.";
});
```

contrast হলো পাটিগণিত, তাই প্রোগ্রাম দিয়েই যাচাই করা যায়। **Run** চাপুন:

```javascript
function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

for (const color of ["#000000", "#767676", "#777777", "#aaaaaa"]) {
  const ratio = contrast(color, "#ffffff");
  console.log(color, ratio.toFixed(2), ratio >= 4.5 ? "ok" : "too weak");
}
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম link দিয়ে কিবোর্ড ব্যবহারকারী navigation ডিঙিয়ে যেতে পারেন। আসল পেজে focus না পাওয়া পর্যন্ত এটি লুকিয়ে রাখতে পারেন।
2. `<label for>` input-কে তার নাম দেয়, আর label-এ click করলে ঘরটিতে focus যায়। placeholder কিন্তু label নয়।
3. `aria-describedby` সাহায্যের লেখা ও error-কে ঘরটির সাথে জোড়ে। screen reader নামের পরে দুটিই পড়ে। error শুধু লাল রঙে নয়,
   কথায়ও লেখা আছে।
4. submit ব্যর্থ হলে `phone.focus()` ব্যবহারকারীকে সমস্যার জায়গায় নিয়ে যায়। সফল হলে focus যেখানে ছিল সেখানেই থাকে, আর
   `role="status"` বার্তাটি ঘোষণা করে। লেখা বদলানোর *আগে* থেকেই ফাঁকা element-টি পেজে থাকতে হবে।
5. icon button-এ একটি লুকানো লেখা আছে, যা বলে **কী** সরানো হবে। ত্রিশ সারির তালিকায় "Remove" নামের ত্রিশটি button কোনো কাজের নয়।
   `<svg>`-তে `aria-hidden`, কারণ সেটি নতুন কিছু জানায় না।
6. `showModal()` focus-কে dialog-এর ভেতরে নেয়, পেজের বাকি অংশ নিষ্ক্রিয় করে, Esc-এ বন্ধ হয় এবং শেষে focus ফিরিয়ে দেয়।
   `<div class="modal">` এর একটিও করে না।
7. `<main>`-এ `tabindex="-1"` থাকলে link বা script সেখানে focus রাখতে পারে, অথচ Tab-এর নতুন কোনো থামার জায়গা যোগ হয় না।
   `tabindex="5"`-এর মতো ধনাত্মক মান এড়িয়ে চলুন: এগুলো স্বাভাবিক ক্রম নষ্ট করে।
8. contrast প্রোগ্রামে প্রতিটি রঙের channel-কে আগে linear করা হয়, তারপর ওজন দেওয়া হয় (চোখ সবুজে সবচেয়ে সংবেদনশীল), শেষে তুলনা।
   ফলাফল `21.00`, `4.54`, `4.48` ও `2.32`: ধূসর `#767676` ও `#777777` চোখে হুবহু এক লাগে, অথচ পাস করে শুধু প্রথমটি।

## আরেকটি উদাহরণ

single-page app-এ সমস্যার বড় অংশ রঙ নয়, নাম না থাকা। একটি automatic checker যা করে, এই প্রোগ্রামটিও তা-ই করে: পেজের একটি বর্ণনা
ধরে ধরে এগোয় আর নিয়ম ভাঙা জায়গাগুলো জানায়।

```javascript
const page = [
  { tag: "h1", text: "Students" },
  { tag: "img", src: "rina.jpg" },
  { tag: "img", src: "line.png", alt: "" },
  { tag: "h3", text: "Class 7" },
  { tag: "input", id: "search", placeholder: "Search" },
  { tag: "button", text: "", icon: "trash" },
  { tag: "button", text: "", icon: "edit", ariaLabel: "Edit Rina Akter" },
  { tag: "div", text: "Add student", onClick: true },
];
const labels = { name: "Name" };           // label[for] -> text

function audit(elements) {
  const problems = [];
  let level = 0;
  for (const el of elements) {
    if (el.tag === "img" && el.alt === undefined) problems.push(`img ${el.src}: no alt attribute`);
    if (el.tag === "input" && !labels[el.id]) problems.push(`input #${el.id}: no label`);
    if (el.tag === "button" && !(el.text || el.ariaLabel)) problems.push(`button (${el.icon}): no name`);
    if (el.tag === "div" && el.onClick) problems.push(`div "${el.text}": use a button`);
    if (/^h[1-6]$/.test(el.tag)) {
      const now = Number(el.tag[1]);
      if (now > level + 1) problems.push(`${el.tag} "${el.text}": skips a level`);
      level = now;
    }
  }
  return problems;
}

const problems = audit(page);
problems.forEach(p => console.log("-", p));
console.log(problems.length, "problems");
```

এখানে নতুন যা আছে:

* `alt=""` আর `alt` *না থাকা* এক জিনিস নয়। প্রথমটি বলে "এটি সাজসজ্জা, এড়িয়ে যান"; দ্বিতীয়টির বেলায় অনেক screen reader ফাইলের নাম
  পড়ে শোনায়। তাই যাচাইটি `=== undefined`, `!el.alt` নয়।
* প্রোগ্রামটি জানায় `img rina.jpg: no alt attribute`, `h3 "Class 7": skips a level`, `input #search: no label`,
  `button (trash): no name`, `div "Add student": use a button`, এবং তারপর `5 problems`।
* axe বা Lighthouse-এর মতো টুল এভাবেই কাজ করে, শুধু নিয়ম অনেক বেশি। `alt` না থাকলে তারা ধরতে পারে, কিন্তু `alt="image"` যে কোনো
  কাজের নয়, বা focus-এর ক্রমটি যে বিভ্রান্তিকর, তা তারা জানতে পারে না।
* তাই দুটিই লাগবে: প্রতিটি build-এ automatic যাচাই, আর কিবোর্ড ও screen reader দিয়ে মানুষের করা পরীক্ষা।

## সাধারণ ভুলগুলো

* **বিকল্প না দিয়ে focus outline সরিয়ে ফেলা।** মাউস ছাড়া পেজটি চালিয়ে দেখুন: দুবার Tab চাপতেই পথ হারাবেন।
* **রঙকেই একমাত্র সংকেত বানানো।** "লাল ঘরগুলো ভুল" কথাটি বর্ণান্ধ ব্যবহারকারীকে কিছুই জানায় না। সাথে লেখা বা icon দিন।
* **মেরামত হিসেবে `role="button"`।** এরপরও `tabindex="0"`, Enter ও Space সামলাতে হবে। বরং element-টিই বদলে ফেলুন।
* **link ও button গুলিয়ে ফেলা।** link অন্য জায়গায় নিয়ে যায়; button এখানেই কিছু একটা করে।
* **"Click here" নামের link।** screen reader ব্যবহারকারীরা প্রায়ই সব link-এর একটি তালিকা খোলেন, আর সেখানে বিশবার "click here"
  শোনেন।
* **লেখাসহ live region একসাথে তৈরি করা।** অনেক screen reader তখন চুপ থাকে। ফাঁকা element-টি পেজে রেখে দিন, লেখা দিন পরে।
* **শুধু টুল দিয়ে পরীক্ষা।** automatic যাচাইয়ে শূন্য সমস্যা মানে "চোখে পড়ার মতো ভুল নেই", "accessible" নয়।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন: একটি Playground-এ, বাকি দুটি আপনার রোজকার যেকোনো ওয়েবসাইটে।

1. **সবচেয়ে হালকা ধূসর খুঁজুন।** contrast প্রোগ্রামের লিস্টে `#757575`, `#6b7280` ও `#9ca3af` বসান। *প্রত্যাশিত:* `4.61 ok`,
   `4.83 ok` ও `2.54 too weak`।
2. **দশবার Tab।** একটি খবরের সাইট খুলে মাউস সরিয়ে রাখুন। দশবার Tab চাপুন, প্রতিবার লিখে রাখুন focus দেখতে পেলেন কি না। তারপর কোনো
   একটিতে Enter চাপুন। *প্রত্যাশিত:* দশটি হ্যাঁ/না উত্তরের তালিকা। প্রতিটি "না" রিপোর্ট করার মতো একটি সমস্যা।
3. **নাম লিখুন।** শিক্ষার্থীদের টেবিলের তিনটি icon button-কে ভালো accessible name দিন: একটি পেনসিল, একটি বিন, আর 4 লেখা একটি ঘণ্টা।
   *প্রত্যাশিত:* অনেকটা "Edit Rina Akter", "Remove Rina Akter" ও "Notifications, 4 unread"-এর মতো: কাজ আর বস্তু, icon নিয়ে
   একটি কথাও নয়।

২ নম্বর অনুশীলনের পরে ফোনের screen reader (TalkBack বা VoiceOver) পাঁচ মিনিটের জন্য চালু করুন। এরপর আপনার HTML লেখার ধরনই বদলে
যাবে।

## ছোট অ্যাসাইনমেন্ট

আগে বানানো React task list-টি নিন। শুধু কিবোর্ড দিয়ে চালান, যা কাজ করে না ঠিক করুন। তারপর যোগ করুন: স্পষ্ট একটি
`:focus-visible` style, input-এর জন্য সত্যিকারের label, "2 of 5 tasks done" জানায় এমন একটি `role="status"` লাইন, আর প্রতিটি
task-এর জন্য delete button, যা `<dialog>`-এ নিশ্চিত হয়ে নেয়। একটি task মুছলে তার button-টিও আর থাকে না, তখন focus কোথায় যাবে
সেই সিদ্ধান্ত নিন। contrast প্রোগ্রাম দিয়ে সব রঙ যাচাই করুন এবং Chrome DevTools-এ Lighthouse চালান। Lighthouse ধরতে পারেনি এমন
একটি সমস্যা লিখুন।

## সারসংক্ষেপ

* "কাজ করে" কথাটির মধ্যেই accessibility পড়ে। সাধারণ লক্ষ্য WCAG 2.2-এর AA স্তর।
* native element নিয়ে আসে নাম, role, অবস্থা ও কিবোর্ড সাপোর্ট। ARIA বর্ণনা দেয়, আচরণ যোগ করে না।
* focus দেখা যেতে হবে, যৌক্তিক ক্রমে চলতে হবে, খোলা modal-এর ভেতরে থাকতে হবে এবং শেষে ফিরে আসতে হবে।
* contrast: সাধারণ লেখায় 4.5:1, বড় লেখা ও control-এ 3:1। রঙকে কখনো একমাত্র সংকেত বানাবেন না।
* error জুড়ে দিন `aria-describedby` দিয়ে, আর পরিবর্তন জানান পেজে আগে থেকেই থাকা live region দিয়ে।
* এরপর: **Next.js**, এবং আপনার HTML কোথায় তৈরি হওয়া উচিত সেই প্রশ্ন।
