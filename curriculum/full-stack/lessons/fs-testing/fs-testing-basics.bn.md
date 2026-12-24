---
title: "টেস্টিংয়ের ভিত্তি: test pyramid এবং Arrange-Act-Assert"
objectives:
  - automated test কেন আছে এবং test pyramid এর প্রতিটি স্তর কী কাজে লাগে তা ব্যাখ্যা করা।
  - unit, integration ও end-to-end টেস্ট আলাদা করা এবং একটি বাগের জন্য সঠিকটি বেছে নেওয়া।
  - Arrange-Act-Assert কাঠামোতে পড়তে সহজ একটি টেস্ট লেখা।
  - JUnit 5, pytest ও Vitest এ লেখা একই টেস্ট চিনতে পারা।
quiz:
  - question: একটি সুস্থ test pyramid এ কোন ধরনের টেস্ট সবচেয়ে বেশি থাকে?
    options:
      - "আসল UI তে ক্লিক করে চলা end-to-end টেস্ট"
      - "প্রতিটি release এর আগে tester এর করা manual টেস্ট"
      - "একটি ফাংশন বা ক্লাসকে আলাদাভাবে যাচাই করা দ্রুত unit test"
      - "Load test"
    explanation: unit test লেখা সস্তা, মিলিসেকেন্ডে চলে এবং সরাসরি ভাঙা কোডের দিকে আঙুল তোলে, তাই এগুলোই চওড়া ভিত্তি। end-to-end টেস্ট মূল্যবান কিন্তু ধীর ও ভঙ্গুর, তাই গুরুত্বপূর্ণ journey গুলোর জন্য অল্প কয়েকটি রাখা হয়।
  - question: "একটি টেস্ট আসল (টেস্ট) ডেটাবেস সহ Spring Boot অ্যাপ চালু করে POST /api/orders পাঠায়। এটি কোন ধরনের টেস্ট?"
    options: ["Unit test", "Integration test", "End-to-end test", "ব্রাউজারের smoke test"]
    explanation: এটি যাচাই করে কয়েকটি আসল অংশ (controller, service, repository, ডেটাবেস) একসাথে কাজ করে কি না, কিন্তু ব্রাউজার ছাড়া। এটিই integration test।
  - question: এই "টেস্ট" একটি add ফাংশন যাচাই করে। এটি কী প্রিন্ট করে?
    explanation: "JavaScript এ \"2\" + 3 হলো স্ট্রিং \"23\", আর \"23\" === 5 হলো false। ফর্ম থেকে সংখ্যার বদলে টেক্সট চলে আসা এরকম ছোট একটি টেস্টেই ধরা পড়ে।"
  - question: টেস্টের Assert অংশে কী থাকে?
    options:
      - "টেস্টের দরকারি অবজেক্টগুলো তৈরি করা"
      - "যে কোড টেস্ট হচ্ছে সেটি কল করা"
      - "ফলাফল (বা দৃশ্যমান প্রভাব) আপনার প্রত্যাশার সাথে মেলে কি না যাচাই করা"
      - "debug আউটপুট প্রিন্ট করা"
    explanation: Arrange প্রস্তুত করে, Act ঠিক একটি কাজ করে, Assert যাচাই করে। তিনটি আলাদা রাখলে ব্যর্থ টেস্ট পড়া সহজ হয়।
  - question: একটি টেস্ট আপনার ল্যাপটপে পাস করে কিন্তু CI তে দশবারে প্রায় একবার ব্যর্থ হয়। একে কী বলে এবং আপনার কী করা উচিত?
    options:
      - "flaky test - লুকানো নির্ভরতা (সময়, ক্রম, randomness, নেটওয়ার্ক) খুঁজে সরিয়ে ফেলুন"
      - "ধীর টেস্ট - মুছে ফেলুন"
      - "স্বাভাবিক ব্যাপার - আবার re-run চাপুন"
      - "compile error - JDK আপগ্রেড করুন"
    explanation: flaky test সাধারণত বর্তমান সময়, টেস্টের ক্রম, ভাগাভাগি করা ডেটা বা আসল network কলের উপর নির্ভর করে। আবার চালালে সমস্যাটি ঢাকা পড়ে এবং টিম লাল build উপেক্ষা করতে শিখে যায়।
  - question: একটি টেস্ট দুটি অ্যারে তুলনা করতে `===` ব্যবহার করে। এটি কী প্রিন্ট করে?
    explanation: অ্যারে ও অবজেক্টের ক্ষেত্রে === reference তুলনা করে, তাই আলাদা দুটি অ্যারে কখনো সমান হয় না। এই কাজের জন্য test framework গুলো deep comparison দেয়, যেমন Vitest এর toEqual।
  - question: একটি ফাংশন শুধু শুক্রবারে ছাড় দেয়। কীভাবে নিশ্চিত করবেন যে এর টেস্ট প্রতিদিন একই ফলাফল দেয়?
    options:
      - "টেস্ট শুধু শুক্রবারে চালানো"
      - "তারিখটি ফাংশনে আর্গুমেন্ট হিসেবে পাঠানো এবং টেস্টে একটি নির্দিষ্ট শুক্রবার ও একটি নির্দিষ্ট শনিবার দেওয়া"
      - "assertion এ দুই ফলাফলই মেনে নেওয়া"
      - "পাস না হওয়া পর্যন্ত টেস্ট আবার চালানো"
    explanation: তারিখকে input বানালে আসল ঘড়ির উপর লুকানো নির্ভরতা দূর হয়, তাই দুটি শাখাই নিশ্চিতভাবে টেস্ট করা যায়।
exercise:
  prompt: >
    password এর নিয়ম হলো - অন্তত 8টি অক্ষর, অন্তত একটি অঙ্ক এবং অন্তত একটি বড় হাতের অক্ষর। নিচের পাঁচটি টেস্টের দুটি
    ব্যর্থ হয়। `isStrongPassword` ঠিক করুন (টেস্টে হাত দেবেন না) যাতে প্রতিটি লাইনে PASS প্রিন্ট হয়।
  hint: "\"অন্তত 8\" মানে >= 8, > 8 নয়। আর /[A-Z]/ এর জন্য আরেকটি regular expression যাচাই যোগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

যতবার কোড বদলান, আগে কাজ করত এমন কিছু ভেঙে ফেলার ঝুঁকি নেন। টেস্ট না থাকলে তা জানার একমাত্র উপায় হলো পুরো
অ্যাপ্লিকেশনে হাতে ক্লিক করে দেখা - আর release এর আগের সন্ধ্যা ছয়টায় কেউই সেটা ঠিকমতো করে না। **automated test** হলো
একটি ছোট প্রোগ্রাম, যা জানা input দিয়ে আপনার কোড চালায় এবং ফলাফল যাচাই করে। ভালো একটি test suite আপনাকে ভয় ছাড়া
refactor করতে দেয়, কোডের কেমন আচরণ করার কথা তা নথিবদ্ধ করে রাখে, এবং "একজন গ্রাহক একটি বাগ পেয়েছেন" কে "push করার
দুই মিনিট পরেই CI একটি বাগ পেয়েছে" তে বদলে দেয়।

ইন্টারভিউয়াররা টেস্টিং নিয়ে প্রশ্ন করেন কারণ এটি কোড *লিখতে* পারা মানুষকে কোড *রক্ষণাবেক্ষণ* করতে পারা মানুষ থেকে
আলাদা করে। আসল test ফোল্ডার আছে এমন portfolio প্রজেক্ট সাথে সাথেই চোখে পড়ে।

## সহজ ব্যাখ্যা

একটি টেস্ট একটি প্রশ্নের উত্তর দেয়: *"এটা করলে কি আমি ওটা পাই?"* বেশিরভাগ টেস্ট তিনটি ধাপ মানে, যার নাম
**Arrange-Act-Assert (AAA)**:

1. **Arrange** - input ও অবজেক্ট প্রস্তুত করুন (দুটি আইটেম সহ একটি cart)।
2. **Act** - যা টেস্ট করছেন সেই একটি জিনিস কল করুন (`cart.total()`)।
3. **Assert** - ফলাফলকে প্রত্যাশার সাথে তুলনা করুন (`540`)।

টেস্ট তিন আকারের হয়, যা সাধারণত **test pyramid** হিসেবে আঁকা হয়:

```text
            /\
           /E2E\        অল্প   - আসল ব্রাউজার + আসল backend + আসল DB, ব্যবহারকারীর পুরো journey
          /------\               ধীর (সেকেন্ড-মিনিট), ভঙ্গুর, তবে ব্যবহারকারীর সবচেয়ে কাছাকাছি
         /  Integ \     কিছু   - কয়েকটি আসল অংশ একসাথে: controller + service + DB,
        /----------\             বা React পেজ + তার hook, ব্রাউজার automation ছাড়া
       /    Unit    \   অনেক   - একটি ফাংশন বা ক্লাস, নেটওয়ার্ক নেই, ডেটাবেস নেই
      /--------------\           প্রতিটি কয়েক মিলিসেকেন্ড, ভাঙা লাইনটি হুবহু দেখিয়ে দেয়
```

* **Unit test** একটি ছোট অংশকে আলাদাভাবে যাচাই করে। এগুলো দ্রুত, তাই শত শত রাখা যায়।
* **Integration test** যাচাই করে অংশগুলো একসাথে মেলে কি না: SQL সত্যিই repository র প্রত্যাশিত জিনিস ফেরত দেয় কি না,
  endpoint সত্যিই আপনার নথিভুক্ত JSON বানায় কি না।
* **End-to-end (E2E) test** আসল অ্যাপ্লিকেশনকে ব্যবহারকারীর মতো চালায় (Playwright, Cypress)। এগুলো এমন সংযোগের ভুল ধরে যা
  আর কিছুই ধরতে পারে না, কিন্তু প্রতিটি ধীর, তাই "sign up, log in, অর্ডার দেওয়া" এর মতো গুরুত্বপূর্ণ journey র জন্য রাখুন।

## বাস্তব জীবনের উপমা

একটি বাস বানানোর কথা ভাবুন। unit test হলো লাগানোর আগে প্রতিটি brake pad কে টেবিলে রেখে যাচাই করা। integration test হলো
brake pedal, hydraulic line ও pad মিলে একটি চাকা থামায় কি না দেখা। end-to-end test হলো একজন চালকের যাত্রীর সমান ভার সহ
তৈরি বাসটি ডিপোতে চালিয়ে দেখা। test drive কখনোই বাদ দেবেন না - কিন্তু যদি শুধু test drive ই করেন, প্রতিটি খারাপ brake pad
ধরা পড়বে চালকের হাতে, ধীরে ও ব্যয়বহুলভাবে, আর তবুও আপনি জানবেন না *কোন* pad টি খারাপ ছিল।

## কোড উদাহরণ

বাস্তব প্রজেক্টে test framework ব্যবহার হয়, তবে framework আসলে এই ধারণাটির একটি সুবিধাজনক মোড়ক মাত্র। কৌশলটা দেখতে এখানে
হাতে বানানো একটি ছোট test runner - **Run** চাপুন:

```javascript
function test(name, fn) {
  try { fn(); console.log(`PASS ${name}`); }
  catch (e) { console.log(`FAIL ${name} - ${e.message}`); }
}
function expectEqual(actual, expected) {
  if (actual !== expected) throw new Error(`expected ${expected} but got ${actual}`);
}

// code under test: money is kept in cents to avoid floating point surprises
function cartTotal(items, couponPercent = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return Math.round(subtotal * (100 - couponPercent) / 100);
}

test("empty cart costs nothing", () => {
  expectEqual(cartTotal([]), 0);
});

test("adds price times quantity", () => {
  const items = [{ price: 250, qty: 2 }, { price: 100, qty: 1 }];   // Arrange
  const total = cartTotal(items);                                    // Act
  expectEqual(total, 600);                                           // Assert
});

test("applies a 10% coupon", () => {
  expectEqual(cartTotal([{ price: 600, qty: 1 }], 10), 540);
});

test("a coupon can never make the total negative", () => {
  expectEqual(cartTotal([{ price: 600, qty: 1 }], 120), 0);
});
```

শেষ টেস্টটি ব্যর্থ হয় - আর সেটাই উদ্দেশ্য। এটি এমন একটি নিয়ম নথিভুক্ত করছে যা এখনো কেউ implement করেনি: 120% এর একটি
coupon (admin এর টাইপিং ভুল) গ্রাহককে উল্টো টাকা দিয়ে দিত।

এই ট্র্যাকে যে তিনটি framework এর দেখা পাবেন, সেগুলোতে একই unit test (এদের জন্য প্রজেক্ট সেটআপ লাগে, তাই এখানে চলে না):

```java norun
// JUnit 5 - src/test/java/shop/CartTest.java, run with: mvn test
class CartTest {
    @Test
    void appliesTenPercentCoupon() {
        Cart cart = new Cart(List.of(new Item("pen", 250, 2), new Item("pad", 100, 1)));  // Arrange
        long total = cart.totalCents(10);                                                // Act
        assertEquals(540, total);                                                        // Assert
    }
}
```

```python norun
# pytest - tests/test_cart.py, run with: pytest
import pytest
from shop.cart import cart_total

@pytest.mark.parametrize("items, coupon, expected", [
    ([], 0, 0),
    ([(250, 2), (100, 1)], 0, 600),
    ([(600, 1)], 10, 540),
])
def test_cart_total(items, coupon, expected):
    assert cart_total(items, coupon) == expected
```

```javascript norun
// Vitest - src/cart.test.ts, run with: npx vitest
import { describe, it, expect } from "vitest";
import { cartTotal } from "./cart";

describe("cartTotal", () => {
  it("applies a 10% coupon", () => {
    expect(cartTotal([{ price: 600, qty: 1 }], 10)).toBe(540);
  });
});
```

## ধাপে ধাপে বিশ্লেষণ

1. `test(name, fn)` একটি টেস্ট ফাংশন চালায়। ফাংশনটি throw করলে টেস্ট ব্যর্থ; নাহলে পাস। JUnit, pytest ও Vitest ভেতরে
   ভেতরে এভাবেই কাজ করে - assertion মানে স্রেফ এমন কোড যা না মিললে throw করে।
2. `expectEqual` হলো আমাদের **assertion**। এর error message বলে *X প্রত্যাশিত ছিল কিন্তু পেলাম Y*, টেস্ট লাল হলে আপনার ঠিক
   এই তথ্যটাই দরকার। ভালো assertion message ঘণ্টার পর ঘণ্টা বাঁচায়।
3. "adds price times quantity" টেস্টটি প্রতি ধাপে এক লাইন দিয়ে AAA দেখায়। বেশিরভাগ টেস্ট এতটাই ছোট হওয়া উচিত।
4. প্রতিটি টেস্ট **স্বাধীন**: নিজের ডেটা নিজেই বানায়। যে টেস্ট অন্য একটি টেস্ট আগে চলার উপর নির্ভর করে, কেউ অন্য ক্রমে
   চালানোর দিনই সেটি ভেঙে যাবে।
5. ব্যর্থ coupon টেস্টটি **test-first bug fixing** নামের অভ্যাসটি দেখায়: বাগ পেলে আগে তা পুনরুৎপাদন করে এমন টেস্ট লিখুন (লাল),
   তারপর কোড ঠিক করুন (সবুজ)। এরপর টেস্টটি বাগটি ফিরে আসা থেকে পাহারা দেয়।
6. pytest এর ভার্সনটি `parametrize` দিয়ে একটি টেস্ট body অনেকগুলো input সারি দিয়ে চালায়। একই ধারণার জন্য JUnit এ আছে
   `@ParameterizedTest` এবং Vitest এ `it.each` - শুধু ডেটা বদলালে এগুলো ব্যবহার করুন।

## আরেকটি উদাহরণ

প্রথম টেস্টগুলোর input ছিল স্থির। বাস্তব কোড প্রায়ই **আজকের তারিখের** উপর নির্ভর করে, ফলে টেস্ট একদিন পাস করে আর পরের দিন
ব্যর্থ হয়। সমাধান হলো তারিখটি ভেতরে পাঠিয়ে দেওয়া। এই উদাহরণে **case এর একটি টেবিল** ও ব্যবহার করা হয়েছে, তাই নতুন টেস্ট যোগ
করা মানে একটি সারি যোগ করা।

```javascript
// code under test: a book may be kept 14 days, then the fine is 5 taka a day, at most 100
function lateFine(borrowedOn, today) {
  const DAY = 24 * 60 * 60 * 1000;
  const days = Math.round((Date.parse(today) - Date.parse(borrowedOn)) / DAY);
  if (days < 0) throw new RangeError("borrowed in the future");
  return Math.min(Math.max(days - 14, 0) * 5, 100);
}

const cases = [
  ["returned the same day", "2026-03-01", 0],
  ["last free day", "2026-03-15", 0],
  ["first late day", "2026-03-16", 5],
  ["fine is capped", "2026-09-01", 100],
];

for (const [name, today, expected] of cases) {
  const actual = lateFine("2026-03-01", today);
  console.log(actual === expected ? "PASS" : "FAIL", name, actual);
}

try {
  lateFine("2026-03-01", "2026-02-01");
  console.log("FAIL future date was accepted");
} catch (e) {
  console.log("PASS future date:", e.message);
}
```

এখানে নতুন যা আছে:

* `today` একটি প্যারামিটার, তাই সময় টেস্টের নিয়ন্ত্রণে। production কোড আসল তারিখ পাঠায়; টেস্ট পাঠায় স্থির একটি।
* case গুলো ঠিক **সীমানার** উপর (14তম ও 15তম দিন), যেখানে `>` আর `>=` এর ভুল লুকিয়ে থাকে।
* শেষ ব্লকটি যাচাই করে যে ভুল input **ব্যর্থ** হয়। শুধু সাফল্য আশা করা টেস্ট কখনো প্রমাণ করে না যে পাহারাটি কাজ করে।
* আউটপুট হলো `PASS returned the same day 0`, `PASS last free day 0`, `PASS first late day 5`,
  `PASS fine is capped 100` এবং `PASS future date: borrowed in the future`।

## সাধারণ ভুলগুলো

* **আচরণের বদলে implementation টেস্ট করা।** ফাংশন কী ফেরত দেয় বা ব্যবহারকারী কী দেখেন তার উপর assert করুন, কোন private
  helper কল হলো তার উপর নয়। নাহলে কিছু ভুল না থাকলেও প্রতিটি refactor টেস্ট ভাঙবে।
* **এক টেস্টে অনেকগুলো act।** একটি টেস্ট register, login, profile এডিট ও মোছা সব করলে নাম দেখে বোঝা যায় না কী ব্যর্থ হলো।
  প্রতি টেস্টে একটি আচরণ।
* **edge case না থাকা।** খালি লিস্ট, শূন্য, ঋণাত্মক সংখ্যা, হুবহু সীমানা ("অন্তত 8"), খুব বড় মান ও ডুপ্লিকেট - বাগ থাকে এখানেই।
  শুধু happy path প্রায় কিছুই প্রমাণ করে না।
* **Flaky test।** বর্তমান তারিখ, random সংখ্যা, টেস্টের ক্রম বা আসল বাইরের API এর উপর নির্ভর করলে টেস্ট "মাঝে মাঝে" ব্যর্থ হয়।
  ঘড়ি inject করুন, random seed স্থির করুন, প্রতি টেস্টে ডেটা reset করুন।
* **100% coverage এর পেছনে ছোটা।** coverage বলে কোন লাইন চলেছে, আপনি কিছু যাচাই করেছেন কি না তা নয়। অর্থবহ assertion ছাড়া
  টেস্ট coverage বাড়ায়, কিছুই ধরে না।
* **উল্টো pyramid** ("ice-cream cone"): বেশিরভাগ ধীর UI টেস্ট আর অল্প unit test। suite চল্লিশ মিনিট নেয়, এলোমেলো ব্যর্থ হয় এবং
  কেউ বিশ্বাস করে না।

## নিজে চেষ্টা করুন

কোড উদাহরণের runner টি নিয়ে এডিটরে কাজ করুন।

1. **লাল টেস্টটি ঠিক করুন।** `cartTotal` বদলান যাতে 100 এর বেশি coupon কে 100 ধরা হয়। *প্রত্যাশিত:* চারটি লাইনেই `PASS`।
2. **আগে টেস্ট লিখুন।** একটি টেস্ট যোগ করুন যে ঋণাত্মক coupon কিছুই বদলায় না (`-10` সহ একটি 600 আইটেমের `cartTotal` হলো
   `600`), রান করুন, তারপর কোড ঠিক করুন। *প্রত্যাশিত:* ঠিক করার আগে `FAIL ... expected 600 but got 660`, পরে `PASS`।
3. **নিজের একটি টেবিল।** `gradeFor(score)` লিখুন (`80+` হলে `A`, `60+` হলে `B`, `40+` হলে `C`, নাহলে `F`) এবং একটি টেবিল থেকে
   `80`, `79`, `40` ও `39` টেস্ট করুন। *প্রত্যাশিত:* `A`, `B`, `C` ও `F` এর জন্য চারটি `PASS` লাইন।

যে টেস্টকে কখনো ব্যর্থ হতে দেখেননি, সেটি এখনো প্রমাণ করেনি যে সে ব্যর্থ হতে পারে।

## ছোট অ্যাসাইনমেন্ট

আপনার একটি প্রজেক্ট বেছে নিন এবং তার অবশ্যই থাকতে হবে এমন পাঁচটি আচরণ লিখুন (যেমন "খালি search সব product ফেরত দেয়")।
প্রতিটির জন্য ঠিক করুন সেটি unit, integration নাকি end-to-end টেস্টের যোগ্য এবং কেন তা লিখুন। তারপর অন্তত দুটির unit test
আপনার stack এর framework দিয়ে লিখুন - Spring Boot এর জন্য JUnit 5 (`mvn test`), Django/Python এর জন্য pytest, Vite React অ্যাপের
জন্য Vitest। ইচ্ছা করে একটি টেস্ট ব্যর্থ করান এবং failure message টি পড়ুন: শুধু message দেখে একজন সহকর্মী কি সমস্যাটি বুঝতে
পারবেন?

## সারসংক্ষেপ

* automated test জানা input দিয়ে কোড চালিয়ে ফলাফল যাচাই করে, তাই পরিবর্তন নিরাপদ হয় এবং বাগ আগেভাগে ধরা পড়ে।
* pyramid: অনেক দ্রুত unit test, কিছু integration test, গুরুত্বপূর্ণ journey র জন্য অল্প কয়েকটি end-to-end test।
* টেস্ট লিখুন Arrange-Act-Assert আকারে, প্রতি টেস্টে একটি আচরণ, স্পষ্ট নাম ও assertion message সহ।
* সীমানা টেস্ট করুন - খালি, শূন্য, boundary, বড় মান - এবং টেস্টগুলোকে স্বাধীন ও নির্ধারিত (deterministic) রাখুন।
* এরপর: ধীর বা অনিশ্চিত dependency র বদলে **test double**, এবং REST endpoint ও React component টেস্ট করা।
