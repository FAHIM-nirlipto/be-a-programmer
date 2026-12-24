---
title: View ও Common Table Expression
objectives:
  - "একটি view তৈরি করা, টেবিলের মতো সেটিতে কুয়েরি চালানো, আর কোনটি সংরক্ষিত থাকে ও কোনটি থাকে না তা বলতে পারা।"
  - "view, CTE, derived table ও materialised view-এর মধ্যে কোনটি কখন লাগবে তা ঠিক করা।"
  - "anchor অংশ ও recursive অংশসহ একটি recursive CTE পড়া ও লেখা।"
  - "একটি hierarchy ধরে নিচে নামা ও উপরে ওঠা, এবং recursion যেন শেষ হয় তা নিশ্চিত করা।"
quiz:
  - question: "`CREATE VIEW paid_orders AS SELECT ...` চালালে ডেটাবেস কী সংরক্ষণ করে?"
    options:
      - "row-গুলোর একটি কপি, যা প্রতি রাতে হালনাগাদ হয়"
      - "কুয়েরির লেখাটি; view ব্যবহার করলে প্রতিবার টেবিল থেকেই row পড়া হয়"
      - "row-গুলোর একটি কপি, যা একটি trigger হালনাগাদ করে"
      - "কিছুই না; কুয়েরি শেষ হলেই view মুছে যায়"
    explanation: "সাধারণ view হলো নাম দিয়ে রাখা একটি কুয়েরি। তাই এটি সবসময় এখনকার ডেটা দেখায়। ডেটাবেস row জমিয়ে রাখে শুধু materialised view-এর বেলায়।"
  - question: দুটি রিপোর্ট আর একটি মোবাইল screen-এর "প্রতি অর্ডারের revenue"-র একই সংজ্ঞা দরকার। সংজ্ঞাটি কোথায় থাকা উচিত?
    options:
      - "একটি CTE-তে, যা তিনটি কুয়েরিতেই কপি করা হবে"
      - "একটি view-তে, যাতে নিয়মটি একবারই লেখা থাকে"
      - "মোবাইল screen-এর অ্যাপ্লিকেশন কোডে"
      - "প্রথম রিপোর্টের তৈরি করা একটি temporary টেবিলে"
    explanation: "CTE বাঁচে শুধু তার নিজের statement-এর ভেতরে। view সবাই ব্যবহার করতে পারে, আর নিয়ম বদলালে বদলাতে হয় এক জায়গায়।"
  - question: "recursive CTE-র প্রথম SELECT, অর্থাৎ UNION ALL-এর আগেরটির কাজ কী?"
    options:
      - "এটি শুরুর row-গুলো দেয় এবং ঠিক একবারই চলে"
      - "recursion কখন থামবে তা এটি ঠিক করে"
      - "প্রতিটি স্তরের জন্য এটি একবার করে চলে"
      - "এটি চূড়ান্ত ফলাফল সাজায়"
    explanation: "এটিই anchor। এরপর দ্বিতীয় SELECT বারবার চলে, আগের রাউন্ডে পাওয়া row-গুলোর উপর।"
  - question: "এটি কয়টি row ফেরত দেয়? `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 2 FROM n WHERE x < 7) SELECT x FROM n;`"
    options:
      - "3টি row - 1, 3, 5"
      - "4টি row - 1, 3, 5, 7"
      - "5টি row - 1, 3, 5, 7, 9"
      - "7টি row - 1 থেকে 7"
    explanation: "শর্তটি পরীক্ষা হয় পুরোনো মানের উপর। 5 থেকে আমরা 7-এ যাই; 7 থেকে আর পরের ধাপ নেই, কারণ 7 < 7 মিথ্যা।"
  - question: একটি category টেবিলে ভুল আছে - A হলো B-র parent, আবার B হলো A-র parent। UNION ALL-সহ, বাড়তি কোনো সুরক্ষা ছাড়া একটি recursive CTE-তে কী হবে?
    options:
      - "ডেটাবেস চক্রটি ধরে ফেলে এবং সাথে সাথে error দেয়"
      - "A আর B একবার করে ফেরত আসে"
      - "কোনো সীমা বা মেমরি শেষ না হওয়া পর্যন্ত row তৈরি হতেই থাকে"
      - "কোনো row ফেরত আসে না"
    explanation: "UNION ALL প্রতিটি row রেখে দেয়, তাই সবসময়ই আরেকটি রাউন্ড থাকে। গভীরতার সীমা দিন, দেখা হয়ে যাওয়া id-গুলো একটি path-এ মনে রাখুন, কিংবা row-গুলো সত্যিই হুবহু এক হলে UNION ব্যবহার করুন।"
  - question: "বেশিরভাগ ডেটাবেসে এটি ব্যর্থ হয় কেন? `CREATE VIEW v AS SELECT ...;` এবং তারপর `UPDATE v SET revenue = 0;` যেখানে revenue হলো `SUM(quantity * unit_price)`"
    options:
      - "কোনো ডেটাবেসেই view কখনো update করা যায় না"
      - "view-র একটি row তৈরি হয় টেবিলের অনেকগুলো row থেকে, তাই কী বদলাতে হবে ডেটাবেস তা জানতে পারে না"
      - "UPDATE-এর আগে view-টি drop করতে হয়"
      - "SUM শুধু CTE-তে চলে"
    explanation: "এক টেবিলের সরল view দিয়ে update করা অনেক সিস্টেমেই যায়। কিন্তু aggregate-এর পেছনে বদলানোর মতো নির্দিষ্ট একটি row নেই। SQLite-এর view সবসময় শুধু পড়ার জন্য।"
  - question: একটি dashboard 4 কোটি row-র উপর একটি view পড়ে, সময় লাগে 50 সেকেন্ড, আর ডেটা এক ঘণ্টা পুরোনো হলেও চলে। কোনটি সবচেয়ে মানানসই?
    options:
      - "প্রথম view-র উপর আরেকটি view"
      - "view-টির নাম বদলানো"
      - "প্রতি ঘণ্টায় হালনাগাদ হয় এমন একটি materialised view বা সারাংশ টেবিল"
      - "view-র বদলে একই কুয়েরি CTE হিসেবে লেখা"
    explanation: "view বা CTE কাজ কমায় না, শুধু কাজটির একটি নাম দেয়। ফলাফল জমিয়ে রাখলে কাজ কমে, আর তার দাম হলো ডেটা সামান্য পুরোনো থাকা।"
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে আপনি কুয়েরির ভেতরে কুয়েরি বসিয়েছেন। এতে ভালোই চলে, যতক্ষণ না একই বারো লাইন পাঁচটি রিপোর্টে ছড়িয়ে পড়ে আর কেউ একটি
নিয়ম শুধরে দেয় মাত্র চারটিতে। পরের মাসে একই মিটিংয়ে দুই ম্যানেজার আনেন দুই রকম revenue। কুয়েরির একটি নাম দিলেই সমস্যাটা মেটে:
সবার জন্য **view**, একটি statement-এর জন্য **common table expression** (CTE)।

আরেকটি প্রশ্ন আছে, যার উত্তর নির্দিষ্ট সংখ্যক join দিয়ে দেওয়াই যায় না: "এই ম্যানেজারের নিচে যত স্তরই থাকুক, সবাইকে দাও"।
category, মন্তব্য, ফোল্ডার, যন্ত্রাংশের তালিকা - সবার গড়নই এমন। **recursive** CTE প্রায় দশ লাইনে এর উত্তর দেয়।

## সহজ ব্যাখ্যা

**view** হলো নাম দিয়ে সংরক্ষণ করা একটি `SELECT`। টেবিলের মতোই এতে কুয়েরি চালান, কিন্তু এর ভেতরে কোনো row থাকে না। প্রতিবার
ব্যবহারের সময় ডেটাবেস তখনকার ডেটার উপর কুয়েরিটি চালায়।

```sql norun
CREATE VIEW active_products AS
SELECT id, name, price FROM products WHERE active = 1;

SELECT * FROM active_products WHERE price < 500;
DROP VIEW active_products;
```

view ব্যবহারের কারণ তিনটি: ব্যবসার একটি নিয়মের একটাই সংজ্ঞা, জটিল join-এর একটি সরল চেহারা, আর সুরক্ষা। salary কলাম বাদ দেওয়া
একটি view পড়ার অনুমতি কাউকে দেওয়া যায়, পেছনের টেবিলটি পড়ার অনুমতি না দিয়েই।

কাছাকাছি জিনিসগুলোর পার্থক্য:

| জিনিস | কোথায় থাকে | row জমা থাকে? | কখন ব্যবহার করবেন |
|---|---|---|---|
| derived table `FROM (...) t` | একটি কুয়েরির এক জায়গায় | না | ছোট, একবারই লাগে |
| CTE `WITH t AS (...)` | একটি statement-এ | সাধারণত না | ধাপে ধাপে কাজ, দুবার ব্যবহার, recursion |
| view | ডেটাবেসে, সবার জন্য | না | অনেক কুয়েরি একই নিয়ম মানে |
| materialised view | ডেটাবেসে | **হ্যাঁ**, পরের refresh পর্যন্ত | কুয়েরি ধীর, সামান্য পুরোনো ডেটা চলবে |

PostgreSQL ও Oracle-এ materialised view আছে। SQLite-এ এর বদলে নিজেই একটি সাধারণ সারাংশ টেবিল বানাতে হয়।

**recursive CTE**-র দুটি অর্ধেক, মাঝখানে `UNION ALL`:

1. **anchor** - একটি সাধারণ `SELECT`, যা প্রথম row-গুলো দেয়;
2. **recursive অংশ** - একটি `SELECT`, যা খোদ CTE থেকেই পড়ে। এটি দেখে শুধু আগের রাউন্ডের row-গুলো।

কোনো রাউন্ডে নতুন row না আসা পর্যন্ত ডেটাবেস দ্বিতীয় অংশটি চালাতে থাকে। সব রাউন্ড মিলিয়েই ফলাফল।

## বাস্তব জীবনের উপমা

view হলো গুদামঘরের দেয়ালে একটি জানালা। গোছানো একটি তাক দেখা যায় তাতে, আর যে-ই তাকাক, এই মুহূর্তে যা আছে তা-ই দেখে।
materialised view হলো সেই তাকের একটি ছবি: এক নজরে দেখা যায়, তবে সকালে তোলা।

recursion হলো বড় পরিবারে বিয়ের খবর ছড়ানোর মতো। আপনি বাবা-মাকে ফোন করলেন (anchor)। যে-ই খবরটা মাত্র শুনল, সে ফোন করে নিজের
ছেলেমেয়েদের। প্রতি রাউন্ডে ফোন করে শুধু নতুন যারা জেনেছে তারা, আর শেষ রাউন্ডের কারও আর কাউকে জানানোর না থাকলে ব্যাপারটা শেষ।

## ছবিতে ব্যাখ্যা

```text
 WITH RECURSIVE team AS ( anchor  UNION ALL  recursive part )

 round 0  anchor             Rumana
                                |  কার manager_id = Rumana?
 round 1                     Sajid   Nabila   Imtiaz
                                |        |       |
 round 2      Tushar Mehjabin Pavel  Rakib Sharmin  Kaniz
                                |
 round 3                     (কোনো row নেই)  -> থামো

 result = round 0 + round 1 + round 2 = 1 + 3 + 6 = 10 rows
```

## কোড উদাহরণ

প্রথমে এমন একটি view, যা একটি নিয়ম পাকা করে দেয়: একটি অর্ডারের মূল্য কত? তারপর দুটি আলাদা প্রশ্নে সেটির ব্যবহার।

```sql dataset=shop
CREATE VIEW order_values AS
SELECT o.id AS order_id, o.customer_id, o.status, o.ordered_at,
       SUM(oi.quantity * oi.unit_price) AS value
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED'
GROUP BY o.id, o.customer_id, o.status, o.ordered_at;

-- the three biggest orders
SELECT v.order_id, c.name, v.value
FROM order_values v
JOIN customers c ON c.id = v.customer_id
ORDER BY v.value DESC
LIMIT 3;

-- the view always shows current data
SELECT value FROM order_values WHERE order_id = 9;
UPDATE order_items SET quantity = 2 WHERE order_id = 9;
SELECT value FROM order_values WHERE order_id = 9;
```

এবার Rumana-র (employee 2) অধীনে যাঁরা সরাসরি বা অন্য কারও মাধ্যমে কাজ করেন, সবাই:

```sql dataset=hr
WITH RECURSIVE team AS (
    SELECT id, first_name, manager_id, 0 AS level, first_name AS path
    FROM employees
    WHERE id = 2

    UNION ALL

    SELECT e.id, e.first_name, e.manager_id, t.level + 1, t.path || ' > ' || e.first_name
    FROM employees e
    JOIN team t ON e.manager_id = t.id
)
SELECT level, first_name, path
FROM team
ORDER BY path;
```

## ধাপে ধাপে বিশ্লেষণ

1. `CREATE VIEW` এখনো কিছু চালায় না। শুধু কুয়েরিটি `order_values` নামে রেখে দেয়। বাতিল অর্ডার সেখানেই বাদ, তাই কোনো রিপোর্টের আর
   নিয়মটি ভুলে যাওয়ার সুযোগ নেই।
2. প্রথম প্রশ্নটি view-কে টেবিলের মতোই `customers`-এর সাথে join করে। ফেরত আসে অর্ডার 10, 12 ও 3, মূল্য `9500.0`, `6250.0` ও
   `5200.0`।
3. অর্ডার 9-এর মূল্য `1900.0`। টেবিলে `UPDATE` চালানোর পর একই কুয়েরি দেয় `3800.0`। view-টি কেউ refresh করেনি; refresh করার মতো কিছু
   ছিলই না।
4. দ্বিতীয় কুয়েরিতে anchor বেছে নেয় একটি row, Rumana, যার `level` 0।
5. recursive অংশ `employees`-কে `team`-এর সাথে join করে: "কার ম্যানেজার আগের রাউন্ডে আছেন?" level-এ 1 যোগ হয়, path লম্বা হয়।
   কলামের সংখ্যা ও ক্রম anchor-এর সাথে মিলতে হবে।
6. রাউন্ড 1-এ পাওয়া যায় Sajid, Nabila ও Imtiaz। রাউন্ড 2-এ ছয়জন। রাউন্ড 3-এ কেউ নেই, তাই 10টি row নিয়ে recursion শেষ।
7. `ORDER BY path` প্রত্যেককে তাঁর ম্যানেজারের নিচে দেখায়, যেমন `Rumana > Sajid > Tushar`। শেষের `ORDER BY` না থাকলে row-র
   ক্রমের কোনো নিশ্চয়তা নেই - recursive কুয়েরিতেও না, অন্য কোথাও না।

product ভেদে keyword-এ সামান্য পার্থক্য আছে। SQLite, PostgreSQL ও MySQL লেখে `WITH RECURSIVE`; Oracle ও SQL Server লেখে শুধু
`WITH`, আর Oracle-এ নামের পরে কলামের তালিকাও লাগে। Oracle-এর পুরোনো `CONNECT BY` syntax-ও আছে।

## আরেকটি উদাহরণ

recursive CTE এমন row-ও বানাতে পারে যা কোথাও নেই। প্রতি মাসে কত বই বিক্রি হলো তার চার্টে বিক্রিহীন মাসে শূন্য দেখানো দরকার, অথচ
`GROUP BY` দিতে পারে শুধু সেই মাসগুলোই যেগুলো ডেটায় আছে।

```sql dataset=shop
WITH RECURSIVE months(month_start) AS (
    SELECT '2025-01-01'
    UNION ALL
    SELECT date(month_start, '+1 month') FROM months WHERE month_start < '2025-08-01'
),
book_sales AS (
    SELECT date(o.ordered_at, 'start of month') AS month_start, SUM(oi.quantity) AS sold
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN products p ON p.id = oi.product_id
    WHERE p.category_id = 1 AND o.status <> 'CANCELLED'
    GROUP BY date(o.ordered_at, 'start of month')
)
SELECT strftime('%Y-%m', m.month_start) AS month, COALESCE(b.sold, 0) AS books
FROM months m
LEFT JOIN book_sales b ON b.month_start = m.month_start
ORDER BY m.month_start;
```

এখানে নতুন যা আছে:

* `months` কোনো টেবিল থেকেই পড়ে না। anchor একটি তারিখ, আর প্রতি রাউন্ডে এক মাস যোগ হয়। recursive অংশের `WHERE`-টাই জরুরি ব্রেক:
  না থাকলে ক্যালেন্ডার চলতেই থাকত।
* শর্তটি দেখে **পুরোনো** মান। জুলাই থেকে (`< '2025-08-01'`) এটি আগস্ট বানায়; আগস্টে এসে থামে। মোট 8টি row।
* একটি `WITH`-এ recursive আর সাধারণ CTE একসাথে থাকতে পারে, মাঝখানে কমা দিয়ে। `RECURSIVE` শব্দটি বসে একবার, শুরুতে।
* `LEFT JOIN` শুরু হয় পুরো ক্যালেন্ডার থেকে, আর `COALESCE` না-পাওয়া মাসগুলোকে `0` করে। জানুয়ারি থেকে আগস্টের ফলাফল
  `1, 0, 2, 2, 0, 1, 0, 0`।

## সাধারণ ভুলগুলো

* **view দিলে কুয়েরি দ্রুত হয়, এমন ভাবা।** কাজ একই, শুধু নামটা ছোট। ভেতরের কুয়েরিটি যেভাবে মাপতেন, এটিও সেভাবেই মাপুন।
* **view-র উপর view, তার উপর view।** চার স্তর নিচে গিয়ে কেউ আর জানে না কোন টেবিলগুলো পড়া হচ্ছে। দুই স্তরই যথেষ্ট।
* **view-তে `SELECT *`।** পরে টেবিলে কলাম যোগ হলে একেক product-এ view একেক রকম আচরণ করে। কলামের নাম লিখে দিন।
* **শেষ হওয়ার শর্ত নেই।** ডেটায় চক্র থাকলে (A আছে B-র নিচে, B আছে A-র নিচে) বা `WHERE` বাদ পড়লে row আসতেই থাকে। নিরাপত্তার সীমা
  হিসেবে `WHERE level < 20` দিন, অথবা যেসব id আগেই path-এ আছে সেগুলো বাদ দিন।
* **উল্টো দিকে join করা।** `e.manager_id = t.id` **নিচে** নামে, টিমের দিকে। `e.id = t.manager_id` **উপরে** ওঠে, বসদের দিকে। ফলাফলে
  একটিমাত্র row এলে সম্ভবত দিকটা ভুল হয়েছে।
* **view-র সুরক্ষাকে বেশি ভরসা করা।** view ডেটা আড়াল করে তখনই, যখন ব্যবহারকারীর সরাসরি টেবিলটি পড়ার অধিকার নেই।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL playground-এ লিখুন এবং প্রত্যাশিত ফলাফলের সাথে মেলান।

1. **নিরাপদ একটি view।** (`hr`) id, পুরো নাম ও যোগদানের তারিখ নিয়ে, কিন্তু salary ছাড়া, `staff_public` নামে একটি view বানান। তারপর
   view-র কয়টি row-র মানুষ 2023 বা তার পরে যোগ দিয়েছেন, গুনুন। *প্রত্যাশিত:* `5`।
2. **সিঁড়ি বেয়ে উপরে।** (`hr`) Tushar (id 5) থেকে শুরু করে CEO পর্যন্ত উঠুন। level-এর ক্রমে first name দেখান। *প্রত্যাশিত:*
   `Tushar`, `Sajid`, `Rumana`, `Zahid`।
3. **নামতা।** কোনো টেবিল ছাড়াই recursive CTE দিয়ে 7, 14, 21 ... 70 সংখ্যাগুলো বানান। *প্রত্যাশিত:* 10টি row, শেষটি `70`।

কোনো recursive কুয়েরি আটকে গেছে মনে হলে থামান, শেষে `LIMIT 20` দিন, আর প্রথম কয়েকটি row দেখুন।

## ছোট অ্যাসাইনমেন্ট

`hr` dataset-এর উপর ছোট একটি "ম্যানেজমেন্ট রিপোর্ট" বানান। প্রথমে এমন একটি view, যা প্রত্যেক employee-র সাথে পদবি ও department-এর
নাম দেখায় (`LEFT JOIN` নিন, কারণ Pavel-এর department নেই)। তারপর একটি recursive CTE লিখুন, যা **প্রত্যেক** ম্যানেজারের জন্য যেকোনো
স্তরে তাঁর নিচের সবাইকে ফেরত দেয়: প্রত্যেক employee-কে নিজেরই root ধরে শুরু করুন আর `root_id`-কে রাউন্ড থেকে রাউন্ডে বয়ে নিন।
সবশেষে প্রতি root-এর জন্য মানুষ গুনুন ও salary যোগ করুন। Rumana-র ফলাফল হাতে গুনে মেলান: 9 জন। কোন অংশটি view হিসেবে রাখবেন আর
কোনটি শুধু CTE হিসেবে, দুই বাক্যে লিখুন।

## সারসংক্ষেপ

* view হলো নাম দেওয়া, সংরক্ষিত একটি কুয়েরি। এতে কোনো row থাকে না, আর এটি সবসময় এখনকার ডেটা দেখায়।
* CTE একটি statement-এর ভেতরের ধাপকে নাম দেয়; materialised view row জমিয়ে রাখে, তাই তাকে refresh করতে হয়।
* recursive CTE মানে একটি anchor, `UNION ALL`, আর এমন একটি অংশ যা আগের রাউন্ড পড়ে।
* `e.manager_id = t.id` গাছ বেয়ে নিচে নামে, `e.id = t.manager_id` উপরে ওঠে।
* প্রতিটি recursion-এর একটি শেষ দরকার: আর সন্তান নেই, একটি `WHERE` শর্ত, কিংবা level-এর সীমা।
* এরপর: **aggregation**, যেখানে `GROUP BY` ও `HAVING`-এর পুরো ব্যাখ্যা পাবেন।
