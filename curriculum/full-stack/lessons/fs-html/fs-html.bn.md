---
title: "HTML: স্ট্রাকচার, সেমান্টিক্স এবং অ্যাক্সেসিবল ফর্ম"
objectives:
  - HTML কীসের দায়িত্ব নেয় এবং ব্রাউজার কীভাবে একে DOM ট্রিতে রূপান্তর করে তা ব্যাখ্যা করা।
  - অর্থহীন div এর বদলে semantic এলিমেন্ট (header, nav, main, article, footer) ব্যবহার করা।
  - label, input type এবং validation অ্যাট্রিবিউট দিয়ে অ্যাক্সেসিবল ফর্ম তৈরি করা।
  - ব্যবহারকারীর লেখা টেক্সট HTML-এ বসানোর আগে escape করা।
quiz:
  - question: পেজের মূল, অনন্য কনটেন্টকে কোন এলিমেন্ট দিয়ে মুড়ে রাখা উচিত?
    options: ["<div id=\"main\">", "<main>", "<section>", "<body>"]
    explanation: প্রতি পেজে একটিই <main> থাকা উচিত। স্ক্রিন রিডার ব্যবহারকারীরা এক লাফে সরাসরি সেখানে চলে যেতে পারেন।
  - question: প্রতিটি ফর্ম input-এর সাথে for/id দিয়ে যুক্ত একটি <label> থাকা উচিত কেন?
    options:
      - "এতে input বড় দেখায়"
      - "স্ক্রিন রিডার label-টি পড়ে শোনায়, আর label-এ ক্লিক করলে input-এ focus চলে যায়"
      - "label ছাড়া ব্রাউজার ফর্ম submit করতে দেয় না"
      - "এটি শুধু পাসওয়ার্ডের ক্ষেত্রে দরকার"
    explanation: label থেকে input একটি accessible name পায় এবং ক্লিক করার জায়গাটাও বড় হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: Escape করলে মার্কআপের অক্ষরগুলো entity হয়ে যায়, ফলে ব্রাউজার এগুলো থেকে এলিমেন্ট না বানিয়ে সাধারণ টেক্সট হিসেবে দেখায়।
  - question: কোন input type মোবাইল ব্যবহারকারীকে ইমেইল লেখার উপযোগী কিবোর্ড দেয় এবং ইমেইল ফিল্ডের জন্য বিল্ট-ইন validation করে?
    options: ["type=\"text\"", "type=\"email\"", "type=\"string\"", "type=\"mail\""]
    explanation: type="email" ফোনে ইমেইল কিবোর্ড দেখায় এবং submit করার আগেই ব্রাউজারকে ফরম্যাট যাচাই করতে দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথমে & escape হয়, তারপর ডাবল কোট। &quot; না থাকলে টেক্সটের ভেতরের প্রথম কোটটিই alt অ্যাট্রিবিউটকে আগেভাগে শেষ করে দিত এবং ট্যাগটি ভেঙে যেত।
  - question: একটি "Delete" কন্ট্রোল অন্য কোনো URL-এ না গিয়েই পেজের একটি লিস্ট থেকে একটি সারি মুছে দেয়। কোন এলিমেন্টটি সঠিক?
    options:
      - "<a href=\"#\">Delete</a>"
      - "<div onclick=\"remove()\">Delete</div>"
      - "<button type=\"button\">Delete</button>"
      - "<span class=\"btn\">Delete</span>"
    explanation: যে কাজ অন্য কোথাও নিয়ে যায় না সেটি একটি button। button-এ Tab দিয়ে পৌঁছানো যায়, Enter ও Space দিয়ে কাজ করে এবং স্ক্রিন রিডার একে button হিসেবেই ঘোষণা করে; link হলো অন্য URL-এ যাওয়ার জন্য, আর div/span-এর নিজস্ব কোনো অর্থই নেই।
exercise:
  prompt: >
    `field(id, labelText, type)` সম্পূর্ণ করুন যাতে এটি একটি অ্যাক্সেসিবল ফর্ম ফিল্ড রিটার্ন করে: একই id-র input-এর
    সাথে যুক্ত একটি label, সাথে `required` অ্যাট্রিবিউট। প্রোগ্রামটি একটি ইমেইল ফিল্ডের HTML প্রিন্ট করে।
  hint: "একটি template literal ব্যবহার করুন, যেখানে তিন জায়গায় ${id} বসবে।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনি জীবনে যত ওয়েব পেজ বানাবেন - পোর্টফোলিও, ড্যাশবোর্ড, চেকআউট - সবকিছুর শুরু **HTML** দিয়ে। HTML বলে দেয়
*কোন জিনিসটা কী*: এটা একটা হেডিং, এটা নেভিগেশন, এটা ইমেইল ঠিকানা লেখার ফর্ম ফিল্ড। দেখতে কেমন হবে তা ঠিক করে CSS,
আর কীভাবে আচরণ করবে তা ঠিক করে জাভাস্ক্রিপ্ট; কিন্তু HTML ভুল হলে দুটোই কঠিন হয়ে যায়: স্টাইল স্ট্রাকচারের সাথে লড়াই
করে, স্ক্রিপ্ট ভুল এলিমেন্ট খুঁজে আনে, সার্চ ইঞ্জিন পেজটিকে ভুল বোঝে, আর যাঁরা স্ক্রিন রিডার ব্যবহার করেন তাঁরা পেজটি
ব্যবহারই করতে পারেন না। ফ্রন্ট-এন্ড ডেভেলপমেন্টে মান বাড়ানোর সবচেয়ে সস্তা উপায় হলো ভালো HTML লেখা।

## সহজ ব্যাখ্যা

HTML হলো **এলিমেন্ট** দিয়ে তৈরি টেক্সট। একটি এলিমেন্টে সাধারণত একটি opening tag, কনটেন্ট এবং একটি closing tag থাকে,
আর থাকতে পারে **অ্যাট্রিবিউট (attribute)**, যা বাড়তি তথ্য যোগ করে:

```html
<a href="/projects" class="nav-link">Projects</a>
```

ব্রাউজার HTML পড়ে অবজেক্টের একটি ট্রি তৈরি করে, যার নাম **DOM** (Document Object Model)। CSS এই ট্রিকে স্টাইল করে;
জাভাস্ক্রিপ্ট একে পড়ে এবং বদলায়।

```text
 html
 ├── head  (title, meta, links to CSS)
 └── body
     ├── header ── nav ── a, a, a
     ├── main
     │   ├── h1
     │   └── article ── h2, p, img
     └── footer
```

**Semantic এলিমেন্ট** বলে দেয় পেজের একটি অংশের *অর্থ* কী: `<header>`, `<nav>`, `<main>`, `<article>`,
`<section>`, `<aside>`, `<footer>`, `<button>`। একটি `<div>`-এর কোনো অর্থ নেই; যখন কোনো semantic এলিমেন্ট মানায় না,
শুধু তখনই স্টাইল বসানোর খুঁটি হিসেবে এটি ব্যবহার করুন। হেডিং `<h1>`-`<h6>` মিলে একটি রূপরেখা তৈরি করে: প্রতি পেজে একটি
`<h1>`, তারপর কোনো লেভেল বাদ দিয়ে লাফ দেবেন না।

**ফর্ম** ডেটা সংগ্রহ করে। প্রতিটি input-এর দরকার একটি `<label>`, একটি `name` (সার্ভারে যে key পাঠানো হয়) এবং সঠিক
`type` (`email`, `password`, `number`, `date`, `tel`...)। `required`, `minlength`, `min`, `max` এবং `pattern`-এর মতো
অ্যাট্রিবিউট ব্রাউজারেই বিনা খরচে validation দেয় - তবে সার্ভারকে আবার validate করতেই হবে, কারণ ব্রাউজারকে যে কেউ পাশ
কাটিয়ে যেতে পারে।

## বাস্তব জীবনের উপমা

HTML হলো একটি বাড়ির নকশা (floor plan)। এটি বলে "এই ঘরটা রান্নাঘর, এটা শোবার ঘর, এই দরজা দিয়ে বাইরে যাওয়া যায়"।
CSS হলো রং আর আসবাবপত্র; জাভাস্ক্রিপ্ট হলো বিদ্যুৎ, যা জিনিসপত্র সচল করে। নকশায় রান্নাঘরের নাম যদি লেখা থাকে
"৭ নম্বর ঘর", তাহলে রংমিস্ত্রি, ইলেকট্রিশিয়ান এবং গাইড কুকুর নিয়ে আসা অতিথি - সবারই কাজ কঠিন হয়ে যায়। Semantic HTML
মানে প্রতিটি ঘরের গায়ে ঠিকঠাক নাম লিখে দেওয়া।

## কোড উদাহরণ

একটি ছোট, সম্পূর্ণ, অ্যাক্সেসিবল পেজ:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rina Akter - Junior Developer</title>
</head>
<body>
  <header>
    <nav aria-label="Main">
      <a href="#projects">Projects</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <h1>Rina Akter</h1>
    <section id="projects">
      <h2>Projects</h2>
      <article>
        <h3>Bus Timetable App</h3>
        <img src="bus.png" alt="Screenshot of the timetable showing three routes">
        <p>A React app that shows the next buses from my stop.</p>
      </article>
    </section>
    <section id="contact">
      <h2>Contact</h2>
      <form action="/contact" method="post">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" required>
        <label for="msg">Message</label>
        <textarea id="msg" name="message" minlength="10" required></textarea>
        <button type="submit">Send</button>
      </form>
    </section>
  </main>
  <footer><p>&copy; 2026 Rina Akter</p></footer>
</body>
</html>
```

জাভাস্ক্রিপ্টে ডেটা থেকে HTML তৈরি করার সময় আগে ডেটাকে escape করে নিন। এটি Node-এ রান হয়:

```javascript
function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const comments = ["Great work!", "<img src=x onerror=alert('hacked')>"];
const html = "<ul>" + comments.map(c => `<li>${escapeHtml(c)}</li>`).join("") + "</ul>";
console.log(html);
```

## ধাপে ধাপে বিশ্লেষণ

1. `<!doctype html>` ব্রাউজারকে standards mode-এ নিয়ে যায়; `lang="en"` স্ক্রিন রিডারকে জানায় কোন ভাষার কণ্ঠ ব্যবহার
   করতে হবে।
2. `viewport` meta ট্যাগ পেজটিকে ফোনে সঠিক মাপে দেখায় - এটি না থাকলে মোবাইল ব্রাউজার নিজেকে 980px চওড়া ডেস্কটপ বলে
   ভান করে।
3. `<nav aria-label="Main">` নেভিগেশন অংশটির একটি নাম দেয়, যাতে assistive technology একে তালিকায় দেখাতে পারে।
4. `<h1>` আছে ঠিক একটি; সেকশনগুলো ব্যবহার করে `<h2>`, আর article-এর ভেতরে প্রজেক্টের শিরোনাম ব্যবহার করে `<h3>`।
5. `alt` টেক্সট বর্ণনা করে ছবিতে কী দেখা যাচ্ছে। শুধু সাজসজ্জার ছবিতে `alt=""` দেওয়া হয়, যাতে স্ক্রিন রিডার সেগুলো
   বাদ দিয়ে যায়।
6. প্রতিটি input-এর আছে একটি `label`, যার `for` ওই input-এর `id`-র সাথে মেলে, সার্ভারের জন্য একটি `name`, এবং
   validation অ্যাট্রিবিউট।
7. `<button type="submit">` একটি আসল button: এতে focus দেওয়া যায় এবং এটি কিবোর্ড দিয়ে কাজ করে, যা ক্লিকযোগ্য
   `<div>` পারে না।
8. জাভাস্ক্রিপ্ট অংশে `escapeHtml` সবার আগে `&` বদলায় (নইলে এইমাত্র তৈরি করা entity-গুলোই আবার escape হয়ে যেত),
   তারপর বাকি বিশেষ অক্ষরগুলো। ক্ষতিকর কমেন্টটি তখন নিরীহ টেক্সট হিসেবে দেখায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল হেডিং আর একটি ফর্ম নিয়ে একটি পেজ। বাস্তব পেজে **ছক আকারের ডেটা (tabular data)**-ও দেখাতে হয় -
সময়সূচি, মূল্য তালিকা, অর্ডারের ইতিহাস। এবার আমরা অবজেক্টের একটি অ্যারে থেকে একটি অ্যাক্সেসিবল `<table>` তৈরি করব,
ঠিক যেভাবে কোনো সার্ভার বা স্ক্রিপ্ট ডেটা থেকে পেজ বানানোর সময় করে। এটি Node-এ রান হয়:

```javascript
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const routes = [
  { no: 7, from: "Mirpur", to: "Motijheel", note: "AC & non-AC" },
  { no: 27, from: "Uttara", to: "Azimpur", note: "" },
];

function routeTable(caption, rows) {
  const head = ["Route", "From", "To", "Note"]
    .map(h => `<th scope="col">${h}</th>`).join("");
  const body = rows.map(r =>
    `<tr><th scope="row">${r.no}</th><td>${escapeHtml(r.from)}</td>` +
    `<td>${escapeHtml(r.to)}</td><td>${escapeHtml(r.note) || "-"}</td></tr>`
  ).join("\n");
  return `<table>\n<caption>${escapeHtml(caption)}</caption>\n` +
    `<thead><tr>${head}</tr></thead>\n<tbody>\n${body}\n</tbody>\n</table>`;
}

console.log(routeTable("Buses from my stop", routes));
```

এখানে নতুন যা আছে:

* টেবিল হলো **ডেটা**-র জন্য, পেজের লেআউট সাজানোর জন্য কখনোই নয়। `<caption>` হলো টেবিলের শিরোনাম, আর `<thead>` ও
  `<tbody>` হেডার সারিকে ডেটার সারিগুলো থেকে আলাদা করে।
* `<th scope="col">` একটি কলাম হেডার চিহ্নিত করে, আর `<th scope="row">` একটি সারির হেডার। তখন স্ক্রিন রিডার একটি
  ঘরকে শুধু "Azimpur" না বলে "Route 27, To: Azimpur" হিসেবে পড়তে পারে।
* `String(text)` থাকায় `escapeHtml` সংখ্যাও নিতে পারে, আর ডেটা থেকে আসা প্রতিটি মান এর ভেতর দিয়েই যায়। `AC & non-AC`
  নোটটি প্রিন্ট হয় `AC &amp; non-AC` হিসেবে, যা ব্রাউজার দেখায় `AC & non-AC`।
* ফাঁকা ঘর বিভ্রান্তি তৈরি করে, তাই নোট খালি স্ট্রিং হলে `escapeHtml(r.note) || "-"` একটি ড্যাশ প্রিন্ট করে
  (জাভাস্ক্রিপ্টে খালি স্ট্রিং falsy)।
* আউটপুট শুরু হয় `<table>` এবং `<caption>Buses from my stop</caption>` দিয়ে, আর ডেটার দুটি সারি হলো
  `<tr><th scope="row">7</th><td>Mirpur</td><td>Motijheel</td><td>AC &amp; non-AC</td></tr>` এবং
  `<tr><th scope="row">27</th><td>Uttara</td><td>Azimpur</td><td>-</td></tr>`।

## সাধারণ ভুলগুলো

* **Div soup।** শুধু `<div>` আর `<span>` দিয়ে বানানো পেজ দেখতে ঠিকই কাজ করে, কিন্তু সার্চ ইঞ্জিন ও স্ক্রিন রিডারের
  কাছে এর স্ট্রাকচার অদৃশ্য।
* **button ও link-এর বদলে ক্লিকযোগ্য div।** এগুলোতে Tab দিয়ে পৌঁছানো যায় না, Enter দিয়ে চালানোও যায় না। কোনো কাজ
  করানোর জন্য `<button>` এবং নেভিগেশনের জন্য `<a href>` ব্যবহার করুন।
* **label-এর বদলে placeholder।** টাইপ শুরু করলেই placeholder টেক্সট উধাও হয়ে যায়, আর স্ক্রিন রিডার অনেক সময় এটি
  পড়েও শোনায় না। চোখে দেখা যায় এমন একটি label রাখুন।
* **alt টেক্সট নেই বা অকেজো।** `alt="image"` কারও কোনো কাজে লাগে না। ছবিটির উদ্দেশ্য কী, তা বর্ণনা করুন।
* **innerHTML দিয়ে ব্যবহারকারীর টেক্সট বসানো।** cross-site scripting (XSS) ঠিক এভাবেই ঘটে। `textContent` ব্যবহার
  করুন, অথবা এমন framework যা নিজে থেকেই escape করে, নয়তো নিজেই escape করুন।
* **ব্রাউজারের validation-কে বিশ্বাস করা।** `required` ও `type="email"` ব্যবহারকারীর সুবিধার জন্য; সার্ভারকে তবুও
  সবকিছু validate করতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। উপরের উদাহরণ থেকে `escapeHtml` কপি করে Playground-এ নিন, প্রতিটি ফাংশন লিখুন, রান করুন এবং
প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি বাক্য escape করুন।** `escapeHtml("5 < 6 & 7 > 2")` প্রিন্ট করুন। *প্রত্যাশিত:* `5 &lt; 6 &amp; 7 &gt; 2`।
2. **একটি নিরাপদ link।** `link(href, text)` লিখুন, যা একটি `<a>` এলিমেন্ট রিটার্ন করে এবং **দুটো** মানই escape করে।
   `link("/projects?a=1&b=2", "My <best> work")` প্রিন্ট করুন। *প্রত্যাশিত:*
   `<a href="/projects?a=1&amp;b=2">My &lt;best&gt; work</a>`।
3. **label সহ একটি ড্রপডাউন।** `selectField(id, label, options)` লিখুন, যা একটি `<select>`-এর সাথে যুক্ত একটি
   `<label>` রিটার্ন করে, যেখানে প্রতিটি আইটেমের জন্য একটি করে `<option>` থাকে।
   `selectField("city", "City", ["Dhaka", "Khulna"])` প্রিন্ট করুন। *প্রত্যাশিত:*
   `<label for="city">City</label><select id="city" name="city"><option>Dhaka</option><option>Khulna</option></select>`।

আপনার আউটপুট যদি একটি অক্ষরেও আলাদা হয়, প্রত্যাশিত লাইনের সাথে টুকরো টুকরো করে মিলিয়ে দেখুন - HTML-এ একটি বাদ পড়া
কোট বা ভুল `for`/`id` জোড়া ঠিক সেই ধরনের বাগ, যা কোনো শব্দ না করেই একটি ফর্ম ভেঙে দেয়।

## ছোট অ্যাসাইনমেন্ট

একটিমাত্র `index.html` ফাইলে নিজের পোর্টফোলিও পেজের কাঠামো তৈরি করুন: নেভিগেশন সহ header, `<h1>` হিসেবে আপনার নাম
সহ একটি main সেকশন, দুটি `<article>` কার্ড সহ একটি projects সেকশন, এবং name, email ও message ফিল্ড সহ একটি
contact ফর্ম। ব্রাউজারে এটি খুলুন, তারপর বারবার Tab চাপুন - প্রতিটি link ও ফিল্ডে কি যুক্তিসঙ্গত ক্রমে পৌঁছাতে
পারছেন? সবশেষে একটি accessibility checker চালান (যেমন Chrome DevTools-এর Lighthouse ট্যাব) এবং এটি যত সমস্যা দেখায়
সব ঠিক করুন।

## সারসংক্ষেপ

* HTML কনটেন্টের অর্থ ও স্ট্রাকচার বর্ণনা করে; ব্রাউজার একে DOM ট্রিতে রূপান্তর করে।
* Semantic এলিমেন্টকে অগ্রাধিকার দিন; একটি `<h1>` এবং হেডিংয়ের যৌক্তিক ক্রম ব্যবহার করুন।
* অ্যাক্সেসিবল ফর্মের জন্য লাগে label, name, সঠিক input type এবং validation অ্যাট্রিবিউট।
* ব্রাউজারের validation একটি সুবিধামাত্র - সার্ভার আবার validate করে।
* XSS ঠেকাতে ব্যবহারকারীর দেওয়া টেক্সট HTML-এ বসানোর আগে escape করুন।
* এরপর: **CSS** দিয়ে এই স্ট্রাকচারকে সুন্দর করে তোলা।
