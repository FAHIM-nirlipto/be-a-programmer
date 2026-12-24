---
title: "Accessibility ও Mobile Testing: নিজের ল্যাপটপের বাইরে"
objectives:
  - হাতের কাছে যা আছে তাতে টেস্ট না করে, ঝুঁকি ও ব্যবহারের তথ্য দেখে অল্প কয়েকটি device বেছে নেওয়া।
  - শুধু ফোনেই ঘটে এমন জিনিস টেস্ট করা - rotation, দুর্বল নেটওয়ার্ক, বাধা, gesture ও পর্দার keyboard।
  - ছোট, বারবার করা যায় এমন রুটিন মেনে keyboard ও screen reader দিয়ে একটি পেজ যাচাই করা।
  - automated accessibility scan-এর সাথে হাতে করা যাচাই মেলানো, এবং কোনটির চোখে কী এড়িয়ে যায় তা জানা।
quiz:
  - question: একটি automated accessibility scan কোনো violation পায়নি। এখন আপনি কী জানেন?
    options:
      - "পেজটি সবার জন্যই accessible"
      - "মেশিন যে নিয়মগুলো যাচাই করতে পারে সেগুলোতে সমস্যা মেলেনি; keyboard ও screen reader-এর জন্য এখনো মানুষ লাগবে"
      - "scan নষ্ট, কারণ সব পেজেই violation থাকে"
      - "শুধু রঙগুলো যাচাই হয়েছে"
    explanation: ছবির বিকল্প লেখা আছে কি না, টুল তা দেখতে পারে, কিন্তু লেখাটির কোনো মানে হয় কি না, তা পারে না। অনেক সমস্যায় মানুষের বিচার লাগে।
  - question: কোন প্রশ্নের নির্ভরযোগ্য উত্তর শুধু সত্যিকারের ফোনেই মেলে?
    options:
      - "layout কি 390 pixel চওড়ায় আঁটে?"
      - "menu button-এর কি label আছে?"
      - "ফোন কল এলে ticket-এর payment কি টিকে থাকে, আর রোদে দাঁড়িয়ে আসল বুড়ো আঙুলে পেজটি কি ব্যবহার করা যায়?"
      - "link-টি কি ঠিক পেজে নিয়ে যায়?"
    explanation: ডেস্কটপ ব্রাউজারের emulation নকল করে আকার, touch ও user agent; operating system, তার বাধাগুলো, hardware বা হাত নয়।
  - question: ফোনের screenshot-এ একটি button 60 pixel চওড়া। device pixel ratio 3। এটি কী প্রিন্ট করে?
    explanation: WCAG কথা বলে CSS pixel নিয়ে। এখানে 60 device pixel মানে মাত্র 20 CSS pixel, তাই button-টি 24-এর চেয়ে ছোট।
  - question: দশবার Tab চাপলেন, এখন আর বুঝতে পারছেন না কোথায় আছেন, অথচ Enter চাপলে পেজ সাড়া দেয়। বাগটি কী?
    options:
      - "পেজটিতে mouse লাগে, আর এটাই স্বাভাবিক"
      - "focus দেখা যায় না, তাই keyboard ব্যবহারকারী জানেন না Enter চাপলে কী হবে"
      - "এই পেজে Tab বন্ধ করে দেওয়া উচিত"
      - "লেখার contrast খুব কম"
    explanation: WCAG 2.4.7 (level AA) বলে focus দেখা যেতে হবে। সাধারণত কেউ একজন বিকল্প না দিয়েই CSS থেকে outline সরিয়ে ফেলেছেন।
  - question: ছবি সাজানো যায় শুধু টেনে (drag করে)। level AA-তে WCAG 2.2 কী চায়?
    options:
      - "drag করা বাদ দিতে হবে"
      - "ছবিগুলো আরও বড় হতে হবে"
      - "সাধারণ tap বা click-এ করার আরেকটি উপায়, যেমন উপরে ও নিচে নেওয়ার button"
      - "কীভাবে drag করতে হয় তার একটি ভিডিও"
    explanation: 2.5.7 চায় drag ছাড়া এক আঙুলে বা এক click-এ করার একটি বিকল্প, যদি না drag করাটাই অপরিহার্য হয়। drag থাকতে পারে, সমস্যা নেই।
  - question: এটি টেস্টের combination গোনে। কী প্রিন্ট করে?
    explanation: সব combination হলো গুণফল, 36। তাই কেউ সবকিছুর সাথে সবকিছু টেস্ট করেন না, বাছাই করেন ঝুঁকি দেখে।
  - question: screen reader-এর সমস্যা নিয়ে কোন bug report-টি সবচেয়ে ভালো?
    options:
      - "দৃষ্টিহীনদের জন্য পেজটি কাজ করে না"
      - "Accessibility খারাপ, ঠিক করে দিন"
      - "TalkBack, ticket পেজ - bin icon-টিকে শুধু 'button' বলে পড়া হয়। প্রত্যাশিত 'Delete ticket, button'। WCAG 4.1.2, level A"
      - "আমার ফোনে icon-টি অদ্ভুত দেখায়"
    explanation: এতে টুল, জায়গা, কী পড়া হলো, কী পড়া উচিত ছিল এবং criterion, সবই আছে। developer সঙ্গে সঙ্গে কাজে নামতে পারেন।
exercise:
  prompt: >
    তালিকায় আছে কত শতাংশ দর্শক কোন ধরনের ফোন ব্যবহার করেন (সাইটের নিজস্ব পরিসংখ্যান ধরে নেওয়া বানানো সংখ্যা)।
    সবচেয়ে বড় অংশ থেকে নিচের দিকে device বাছুন, যতক্ষণ না অন্তত 80 শতাংশ ঢাকা পড়ে। বেছে নেওয়া প্রতিটি device-এর জন্য এক
    লাইন, তারপর মোট কত শতাংশ ঢাকা পড়ল তা প্রিন্ট করুন। শুরুর কোড শুধু প্রথমটি বাছে।
  hint: "sorted(shares.items(), key=lambda pair: -pair[1]) দিয়ে সাজান, আর covered >= goal হওয়ামাত্র break দিয়ে লুপ ছাড়ুন।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনার সব টেস্ট সবুজ। সেগুলো চলেছে দ্রুত একটি কম্পিউটারে, বড় পর্দায়, mouse, নিখুঁত নেটওয়ার্ক আর ভালো চোখ নিয়ে। এবার ticket সাইটের
ব্যবহারকারীদের সাথে পরিচিত হোন। করিম ticket কাটেন পর্দা-ফাটা পুরোনো ফোনে, দুই টাওয়ারের মাঝামাঝি চলন্ত বাসে বসে। সালমার কবজি ভেঙেছে,
এ মাসে তিনি শুধু keyboard চালান। হোসেন সাহেব দৃষ্টিহীন, পেজটি তিনি কানে শোনেন।

তাঁদের কাছে "আমার কম্পিউটারে তো চলে" কথাটির কোনো দাম নেই। এ পর্যন্ত শেখা টেস্টগুলোতে তাঁদের সমস্যা ধরাও পড়ে কম, কারণ functional test
element-এ click করে কোডের নাম ধরে। button-টি বুড়ো আঙুলের জন্য বেশি ছোট, বা screen reader শুধু "button, button, button" বলে যাচ্ছে, script
তা খেয়ালই করে না।

বিষয় দুটি আসলে একসূত্রে গাঁথা। বড় target কাজে লাগে যাঁর হাত কাঁপে তাঁর, *আবার* যাঁর বাস কাঁপে তাঁরও। ভালো contrast সাহায্য করে দুর্বল
চোখকে, *আবার* রোদে দাঁড়ানো সবাইকে।

## সহজ ব্যাখ্যা

**Mobile testing** চারটি প্রশ্ন করে:

| প্রশ্ন | যা করে দেখবেন |
|---|---|
| **কোন device?** | ছোট ও বড় পর্দা, পুরোনো ও নতুন system version, কম মেমরি |
| **কোন নেটওয়ার্ক?** | ধীর, কোনো ধাপের মাঝখানে offline, Wi-Fi থেকে mobile data-য় বদল |
| **কোন বাধা?** | ফোন কল, পর্দা lock, অন্য অ্যাপে গিয়ে ফেরা, battery কম |
| **কোন হাত?** | portrait ও landscape, এক বুড়ো আঙুল, button ঢেকে ফেলা পর্দার keyboard, swipe করে পেছনে যাওয়া |

সব combination কখনোই টেস্ট করা হবে না। নিজের সাইটের পরিসংখ্যান দেখে এমন কয়েকটি device বাছুন, যেগুলো মিলে সবচেয়ে জরুরি বৈশিষ্ট্যগুলো
ঢেকে ফেলে। রোজকার কাজ emulator-এ করুন, release-এর আগে আসল device-এ নিশ্চিত হয়ে নিন।

**Accessibility testing** জানতে চায়, ভিন্ন ভিন্ন সামর্থ্যের মানুষ একই কাজটি করতে পারেন কি না। সবার চেনা মাপকাঠি W3C-র **WCAG 2.2**,
যার level তিনটি: A, AA ও AAA। চুক্তি ও আইনে সাধারণত AA চাওয়া হয়। tester-দের সামনে সবচেয়ে বেশি আসে এই criterion-গুলো:

| Criterion | সংক্ষেপে | Level |
|---|---|---|
| 2.1.1, 2.1.2 | সবকিছু keyboard-এ চলে, আর যেকোনো জায়গা থেকে আবার বেরোনোও যায় | A |
| 2.4.7 | focus দেখা যায় | AA |
| 1.4.3 | লেখার contrast অন্তত 4.5:1, বড় লেখায় 3:1 | AA |
| 1.4.10 | 320 CSS pixel চওড়ায় পাশে scroll না করেই ব্যবহার করা যায় | AA |
| 1.3.4 | portrait ও landscape দুটিতেই চলে | AA |
| 2.5.7 | drag করার একটি সহজ বিকল্প আছে | AA |
| 2.5.8 | target অন্তত 24 বাই 24 CSS pixel, কিছু ব্যতিক্রম সহ, যেমন চারপাশে যথেষ্ট ফাঁকা জায়গা | AA |
| 4.1.2 | প্রতিটি control-এর নাম, role ও value আছে | A |

যাচাইয়ের স্তর তিনটি: কয়েক সেকেন্ডের **automated scan**, কয়েক মিনিটের **keyboard** যাত্রা, আর মূল কাজগুলোর জন্য **screen reader**
যাত্রা। প্রতিটি স্তর এমন কিছু খুঁজে পায়, যা আগেরটি দেখতে পারে না।

## বাস্তব জীবনের উপমা

নতুন একটি community centre তৈরি হয়েছে। দরজাটি স্থপতি নিজেই পরীক্ষা করেছেন: তিনি সুস্থ, দিনটি ছিল শুকনো, দুই হাত ছিল খালি। দরজা
খোলে।

ভালো একজন পরিদর্শক আসেন তালিকা হাতে। wheelchair ঠেলে দরজা পর্যন্ত যান। দুই হাতে বাজারের ব্যাগ নিয়ে আসেন। আসেন বৃষ্টির মধ্যে, যখন
বাতিও নেই। চোখ বন্ধ করে হাতড়ে লিফট খোঁজেন। ফিতা দিয়ে মেপে জানা যায় দরজাটি 90 সেন্টিমিটার চওড়া: এটি automated scan, দ্রুত ও নিখুঁত।
কিন্তু যে দরজা টেনে খুলতে হয় তাতে "Push" লেখা ঝুলছে, এ কথা কোনো ফিতাই বলে দেয় না।

## ছবিতে ব্যাখ্যা

```text
 what each layer finds                                               time per page

   automated scan    missing label, low contrast, wrong role          seconds
 +------------------------------------------------------------+
   keyboard          focus invisible, trap, strange order, menu    a few minutes
                     that opens only with the mouse
 +------------------------------------------------------------+
   screen reader     names without sense, silent error messages,   10-20 minutes
                     picture of a table read as nonsense
 +------------------------------------------------------------+
   people with       everything we did not think of                a planned session
   disabilities

 mobile: from cheap to real

   browser window ---> device emulation ---> Android emulator ---> real phone, real bus
   (width)             (touch, user agent)   / iOS simulator       (heat, thumb, network, calls)
```

## কোড উদাহরণ

আগে থেকেই চেনা Playwright প্রথম স্তরটি কয়েকটি নকল device-এ চালাতে পারে। scan-এর ইঞ্জিন axe আসে `@axe-core/playwright` প্যাকেজের
সাথে। প্রথমে configuration, তারপর টেস্ট:

```javascript norun
// playwright.config.js
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  use: { baseURL: "http://localhost:3000" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["iPhone 13"] } },
    { name: "narrow", use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 640 } } },
  ],
});
```

```javascript norun
// tests/ticket.a11y.spec.js
const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

test("no violations that a machine can find", async ({ page }) => {
  await page.goto("/ticket/1207");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("no sideways scrolling", async ({ page }) => {
  await page.goto("/ticket/1207");
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBe(0);
});

test("the dialog can be used with the keyboard", async ({ page }) => {
  await page.goto("/ticket/1207");
  const open = page.getByRole("button", { name: "Delete ticket" });
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();              // the focus comes back
});

test("losing the network does not lose the form", async ({ page, context }) => {
  await page.goto("/ticket/new");
  await page.getByLabel("Passenger name").fill("Karim");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toContainText("No connection");
  await expect(page.getByLabel("Passenger name")).toHaveValue("Karim");
});
```

## ধাপে ধাপে বিশ্লেষণ

1. `projects` প্রতিটি টেস্ট তিনবার চালায়। `devices["iPhone 13"]` ঠিক করে আকার, touch, pixel ratio ও user agent। তবু এটি আপনার
   কম্পিউটারেরই একটি ব্রাউজার, iPhone নয়।
2. `narrow` project 320 pixel যাচাই করে। 1280 pixel-এর window-কে 400 শতাংশ zoom করলেও এটিই দাঁড়ায়, আর দুর্বল চোখের অনেকে সেভাবেই
   পড়েন।
3. `withTags` scan-কে WCAG-র নিয়মে সীমাবদ্ধ রাখে। না দিলে axe পরামর্শগুলোও জানায়।
4. `getByRole("button", { name: ... })` নিজেই ছোট একটি accessibility test। role ও নাম ধরে locator যদি button-টি খুঁজে না পায়,
   screen reader ব্যবহারকারীও পাবেন না।
5. dialog-এর টেস্টটি এমন কিছু দেখে, যা কোনো scan দেখতে পারে না: Escape-এ বন্ধ হয়, আর focus ফিরে যায় ব্যবহারকারী যেখানে ছিলেন সেখানে।
6. `setOffline(true)` হলো টানেল। টেস্টটি চায় বোঝা যায় এমন একটি message, *আবার* ঘরে লেখাটিও যেন থাকে।

বাকি স্তরগুলো হাতে করতে হয়। একটি পেজের জন্য এই **দশ মিনিটের রুটিন**-ই যথেষ্ট:

1. mouse সরিয়ে রাখুন। `Tab` চেপে পেজজুড়ে যান: প্রতিটি থামার জায়গা কি দেখা যায়, ক্রম কি মানানসই, সব জায়গা থেকে কি বেরোনো যায়? `Enter`,
   `Space`, তীর চিহ্নের key ও `Escape` দিয়ে ব্যবহার করুন।
2. ব্রাউজার zoom করুন 200 শতাংশে, তারপর 400 শতাংশে। কিছু কি কাটা পড়ে?
3. একটি screen reader চালু করুন: Windows-এ NVDA (বিনামূল্যে), Apple device-এ VoiceOver, Android-এ TalkBack। ফোনে পরের element-এ
   যেতে ডানে swipe করুন, চালু করতে double-tap করুন।
4. চোখ বন্ধ করে মূল কাজটি করুন, এখানে: একটি ticket কাটা। যে ঘোষণাই কাজে লাগে না, লিখে রাখুন।
5. ইচ্ছে করে একটি ভুল করুন। error message-টি কি পড়ে শোনানো হয়?

## আরেকটি উদাহরণ

অনেক টিম control-গুলোর তথ্য জোগাড় করে প্রোগ্রাম দিয়ে যাচাই করে। এই ছোট audit চলে element-এর একটি তালিকা নিয়ে, যেমনটি একটি script
পেজ থেকে পড়ে আনতে পারে: নাম, role আর CSS pixel-এ আকার।

```python
elements = [
    ("Search", "button", 44, 44),
    ("", "button", 40, 40),
    ("Read more", "link", 80, 26),
    ("Read more", "link", 80, 26),
    ("Close", "button", 18, 18),
    ("Passenger name", "textbox", 280, 40),
]

problems = []
seen = {}
for number, (name, role, width, height) in enumerate(elements, start=1):
    if not name.strip():
        problems.append((number, "A ", "no name, a screen reader says only: " + role))
    elif (name, role) in seen:
        problems.append((number, "? ", f"same text as number {seen[name, role]}, is the purpose clear?"))
    else:
        seen[name, role] = number
    if min(width, height) < 24:
        problems.append((number, "AA", f"{width} x {height}, smaller than 24 x 24, check the spacing"))

for number, level, text in problems:
    print(f"{number}  {level}  {text}")
print(f"{len(problems)} to look at, {len(elements)} elements")
```

এখানে নতুন যা আছে:

* আউটপুটে তিনটি বিষয় ধরা পড়ে: `2  A   no name, a screen reader says only: button`, তারপর
  `4  ?   same text as number 3, is the purpose clear?`, তারপর `5  AA  18 x 18, smaller than 24 x 24, check the spacing`,
  আর শেষে `3 to look at, 6 elements`।
* নিশ্চিত বাগ শুধু প্রথমটি। দ্বিতীয়টিতে মানুষ লাগে: আশেপাশের লেখা থেকে দুটি "Read more" link হয়তো স্পষ্টই বোঝা যায়। তৃতীয়টি চলতে পারে,
  যদি button-এর চারপাশে যথেষ্ট ফাঁকা জায়গা থাকে।
* তাই ভালো টুল "failed" না বলে বলে "to look at"। মিথ্যা সতর্কতায় ভরা রিপোর্ট টিম অল্প দিনেই আর খুলে দেখে না।

## সাধারণ ভুলগুলো

* **Scan সবুজ, টিক, কাজ শেষ।** scan হলো শুরু। যে ছবির বিকল্প লেখা "image1.png", সেটি অনেক automated যাচাইয়েই pass করে।
* **শুধু নিজের ফোনে টেস্ট।** developer ও tester-দের ফোন সাধারণত ব্যবহারকারীদের চেয়ে নতুন।
* **Emulation-এ বেশি ভরসা।** এতে গরম হওয়া নেই, ধীর processor নেই, আসল পর্দার keyboard নেই। Playwright-এর offline mode
  WebSocket-ও নির্ভরযোগ্যভাবে ঢাকে না।
* **একেবারে শেষে accessibility টেস্ট।** ভুল একটি heading প্রথম দিনে ঠিক করতে লাগে এক মিনিট। release-এর পরে সেটি একটি প্রজেক্ট। scan
  রাখুন pipeline-এ, রুটিনটি রাখুন definition of done-এ।
* **সবকিছু ARIA দিয়ে মেরামত।** সত্যিকারের `<button>`-এ কিছুই লাগে না। রিপোর্টে সঠিক HTML element-এর পরামর্শ দিন।
* **প্রভাব না লিখে রিপোর্ট।** শুধু "4.1.2 লঙ্ঘন" লিখবেন না। যোগ করুন: "দৃষ্টিহীন একজন যাত্রী ticket মুছতে পারেন না।"
* **মানুষের অভিনয়।** দশ মিনিট চোখ বন্ধ রাখলে বাগ মেলে, কিন্তু যাঁরা রোজ screen reader ব্যবহার করেন, এতে তাঁদের জায়গা পূরণ হয় না।
  তাঁদের আমন্ত্রণ জানান, আর তাঁদের সময়ের দাম দিন।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন: দুটি সত্যিকারের পেজে, একটি Playground-এ।

1. **Mouse ছাড়া।** একটি খবরের সাইট খুলে শুধু keyboard দিয়ে তৃতীয় খবরটিতে, তারপর search-এ পৌঁছানোর চেষ্টা করুন। *প্রত্যাশিত:* অন্তত
   একটি জায়গার নাম বলতে পারবেন, যেখানে focus দেখা যায়নি বা পথটি খুব লম্বা ছিল। প্রথম `Tab`-এই কি "Skip to content" link আছে?
2. **টানেল।** ফোনে একটি form খুলে অর্ধেক পূরণ করুন, aeroplane mode চালু করে পাঠান। তারপর আবার বন্ধ করুন। *প্রত্যাশিত:* ভালো সাইট আপনার
   লেখা রেখে দেয় এবং কী করতে হবে বলে। আপনারটি কী করল লিখে রাখুন।
3. **আরও কড়া audit।** ধরুন আপনার টিম শুধু button-এর জন্য নিজেদের লক্ষ্য ঠিক করল 44 pixel। উপরের প্রোগ্রামটি বদলান। *প্রত্যাশিত:* 2 নম্বর
   এখন `40 x 40` নিয়েও দেখা দেয়, 5 নম্বর থাকে, link-এর আকার আর যাচাই হয় না, আর শেষ লাইন বলে `4 to look at, 6 elements`।

প্রথম অনুশীলনটি সপ্তাহে একবার নিজের product-এ করুন। এক মাস পরে দেখবেন আপনার test case-ই বদলে গেছে।

## ছোট অ্যাসাইনমেন্ট

একটি ওয়েবসাইটের একটি কাজ বাছুন, যেমন "খোলা থাকার সময় বের করা" বা "একটি বই cart-এ রাখা"। চারভাবে টেস্ট করুন: axe browser extension বা
অন্য কোনো scanner দিয়ে, শুধু keyboard দিয়ে, screen reader দিয়ে, আর ধীর বা খারাপ connection-এর ফোনে। সত্যিকারের অর্ডার দেবেন না। একটি
টেবিল বানান: কী পেলেন, কোন পথে পেলেন, মিললে WCAG criterion, আর মানুষের উপর তার প্রভাব। scanner-এর চোখ এড়িয়ে গেছে কোনগুলো? শেষে এই
সাইটের জন্য তিনটি ফোনের একটি সেট ঠিক করুন, প্রতিটির কারণ এক বাক্যে লিখে।

## সারসংক্ষেপ

* device বাছুন ঝুঁকি ও নিজের ব্যবহারের পরিসংখ্যান দেখে; রোজ emulate করুন, নিশ্চিত হোন আসল ফোনে।
* নেটওয়ার্ক, বাধা, rotation ও বুড়ো আঙুল টেস্ট করুন, কারণ ফোনে এগুলোই স্বাভাবিক অবস্থা।
* প্রচলিত মাপকাঠি WCAG 2.2 level AA: keyboard, দৃশ্যমান focus, contrast, reflow, target-এর আকার, নাম।
* scan, keyboard, screen reader: প্রতিটি স্তর এমন কিছু পায়, যা আগেরটি দেখতে পারে না।
* মানুষের উপর প্রভাব, হুবহু ঘোষণা বা আকার, আর criterion - রিপোর্টে তিনটিই লিখুন।
* এরপর: **CI/CD testing**, যেখানে এসব যাচাইয়ের automated অংশ প্রতিটি পরিবর্তনের সাথে চলে।
