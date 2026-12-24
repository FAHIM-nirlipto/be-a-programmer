---
title: "টেবিল একত্র করা: INNER ও OUTER Join"
objectives:
  - row মেলানোর দৃষ্টিকোণ থেকে join কী করে তা ব্যাখ্যা করা।
  - table alias ব্যবহার করে দুটি ও তিনটি টেবিলের INNER JOIN কুয়েরি লেখা।
  - যেসব row-এর কোনো মিল নেই সেগুলো রাখতে LEFT JOIN ব্যবহার করা এবং এতে তৈরি হওয়া NULL চিনতে পারা।
  - ON শর্ত বাদ পড়া এবং outer join ফিল্টার করে নষ্ট করার চিরচেনা ভুলগুলো এড়ানো।
quiz:
  - question: school ডেটাসেটে এটি কোন সংখ্যা ফেরত দেয়?
    explanation: কোর্স আছে 12টি, কিন্তু CS202 Web Development-এর teacher_id NULL। inner join মিল ছাড়া row বাদ দেয়, তাই থাকে 11টি।
  - question: school ডেটাসেটে এটি কোন সংখ্যা ফেরত দেয়?
    explanation: LEFT JOIN বাম টেবিলের (courses) প্রতিটি row রাখে। CS202 একবার আসে, শিক্ষকের column-গুলোতে NULL নিয়ে।
  - question: আপনি লিখলেন LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = 'PAID'। অর্ডারবিহীন গ্রাহকেরা হারিয়ে গেলেন। কেন?
    options:
      - "SQLite-এ LEFT JOIN কখনো মিলহীন row রাখে না"
      - "মিলহীন গ্রাহকদের ক্ষেত্রে o.status হলো NULL, আর WHERE শর্ত NULL = 'PAID' সত্যি হয় না, তাই তাঁরা বাদ পড়েন"
      - "ON শর্তটি ভুল"
      - "আপনার বরং RIGHT JOIN দরকার"
    explanation: ডান টেবিলের ওপর WHERE শর্ত দিলে LEFT JOIN আবার inner join হয়ে যায়। মিলহীন row রাখতে শর্তটি ON-এ সরিয়ে নিন।
  - question: কোনো join শর্ত ছাড়া FROM students, courses লিখলে কী হয়?
    options:
      - "এরর"
      - "শুধু মিল থাকা row"
      - "প্রতিটি ছাত্র প্রতিটি কোর্সের সাথে জোড়া হয় - 20 x 12 = 240 row-এর একটি Cartesian product"
      - "খালি ফলাফল"
    explanation: শর্ত না থাকলে প্রতিটি row প্রতিটি row-এর সাথে জোড়া হয় (CROSS JOIN)। এটা খুব কম ক্ষেত্রেই আপনি চান।
  - question: shop ডেটাসেটে 10 জন গ্রাহক ও 16টি অর্ডার আছে। এটি কোন সংখ্যা ফেরত দেয়?
    explanation: নয়জন গ্রাহকের অর্ডার আছে, যা প্রতি অর্ডারে একটি row দেয় - 16টি। Jamil Ahmed-এর কোনো অর্ডার নেই, আর LEFT JOIN তাঁকে একবার রাখে, অর্ডারের column-গুলোতে NULL দিয়ে। 16 + 1 = 17।
  - question: shop-এ অর্ডার 16টি, কিন্তু orders o JOIN order_items oi ON oi.order_id = o.id ফেরত দেয় 26টি row। কেন?
    options:
      - "join শর্তটি ভুল, তাই Cartesian product তৈরি হয়েছে"
      - "একটি অর্ডার তার প্রতিটি লাইনের জন্য একবার করে আসে, আর কয়েকটি অর্ডারে একাধিক লাইন আছে"
      - "যেসব অর্ডারের কোনো লাইন নেই সেগুলোর জন্য INNER JOIN একটি করে NULL row যোগ করে"
      - "SQLite দুই টেবিলের প্রতিটি row গোনে"
    explanation: join প্রতিটি মিলে যাওয়া জোড়ার জন্য একটি row ফেরত দেয়। তিন লাইনের একটি অর্ডার order_items-এর তিনটি row-এর সাথে মেলে, তাই সেটি তিনবার দেখা যায়। ফলাফলে row থাকে অর্ডার লাইনের সমান - 26টি - অর্ডারের সমান নয়।
---

## কেন এটা গুরুত্বপূর্ণ

ভালো রিলেশনাল ডিজাইন ডেটাকে কয়েকটি টেবিলে ভাগ করে: গ্রাহক এক জায়গায়, অর্ডার আরেক জায়গায়, পণ্য আরেক জায়গায়। সঠিকতার
জন্য এটা দারুণ, কিন্তু মানুষ পড়তে চায় *একটিমাত্র* রিপোর্ট: "Arif Chowdhury 2 এপ্রিল একটি Wireless Mouse অর্ডার করেছেন"।
**Join** সেই টুকরোগুলো আবার জোড়া লাগায়। `SELECT`-এর পরে এটিই SQL-এর সবচেয়ে বেশি ব্যবহৃত ফিচার, SQL ইন্টারভিউয়ের
সবচেয়ে প্রচলিত বিষয় - আর নীরবে ভুল সংখ্যা তৈরি হওয়ার সবচেয়ে বড় উৎস।

## সহজ ব্যাখ্যা

join দুটি টেবিলের row দেখে এবং যেসব জোড়া একটি শর্ত পূরণ করে সেগুলো একত্র করে - সাধারণত শর্তটি হলো "এই foreign key ঐ
primary key-এর সমান"।

* **INNER JOIN** (বা শুধু `JOIN`) - শুধু মিলে যাওয়া জোড়া রাখে। যে row-এর সঙ্গী নেই তা হারিয়ে যায়।
* **LEFT (OUTER) JOIN** - বাম টেবিলের *প্রতিটি* row রাখে। সঙ্গী না থাকলে ডান টেবিলের column-গুলো `NULL` দিয়ে ভরা হয়।
* **RIGHT JOIN** - এর আয়নার প্রতিচ্ছবি (SQLite 3.39 থেকে সমর্থন করে; বেশিরভাগ মানুষ টেবিল দুটি অদলবদল করে LEFT-ই
  লেখেন)।
* **FULL OUTER JOIN** - দুই পাশের মিলহীন row-ই রাখে (SQLite 3.39+, PostgreSQL, Oracle)।
* **CROSS JOIN** - প্রতিটি row-এর সাথে প্রতিটি row, কোনো শর্ত নেই।

table **alias** join-কে পড়ার উপযোগী রাখে: `FROM courses c JOIN teachers t ON t.id = c.teacher_id`। এরপর লিখবেন `c.title`
ও `t.full_name`। দুই টেবিলেই `id` বা `name` নামের column থাকলে alias দেওয়া বাধ্যতামূলক।

## বাস্তব জীবনের উপমা

একটি স্কুলের আছে কোর্সের তালিকা ও শিক্ষকের তালিকা। রুটিন ছাপাতে কোর্স শিটের শিক্ষক নম্বরের সাথে শিক্ষকের কার্ডের নম্বর
মিলিয়ে প্রতিটি কোর্সকে তার শিক্ষকের সাথে জোড়া দিতে হয়।

* **inner join** রুটিনে শুধু সেই কোর্সগুলোই থাকে যেগুলোর শিক্ষক আছেন। শিক্ষকের অপেক্ষায় থাকা Web Development বাদ পড়ে -
  প্রধান শিক্ষক যদি এই তালিকা দিয়ে কোর্স গোনেন, তাহলে তা বিপজ্জনক।
* **left join** রুটিনে প্রতিটি কোর্স থাকে; Web Development-এর শিক্ষকের ঘরটি খালি দেখায়। প্রধান শিক্ষক সঙ্গে সঙ্গে
  ফাঁকটি দেখতে পান।

## ছবিতে ব্যাখ্যা

```text
 courses (বাম)                    teachers (ডান)
 +----+---------+------------+    +----+----------------+
 | id | code    | teacher_id |    | id | full_name      |
 +----+---------+------------+    +----+----------------+
 |  9 | CS101   |     6      |--->|  6 | Imran Kabir    |
 | 10 | CS201   |     7      |--->|  7 | Farhana Yasmin |
 | 11 | CS202   |   NULL     |    +----+----------------+
 +----+---------+------------+

 INNER JOIN:  CS101-Imran, CS201-Farhana              (CS202 বাদ)
 LEFT JOIN:   CS101-Imran, CS201-Farhana, CS202-NULL  (CS202 রইল)

        INNER            LEFT
      (  [##]  )      [####]##)
      A   AB   B      A   AB   B
```

## কোড উদাহরণ

```sql dataset=school
-- Every course with its department and (if any) its teacher
SELECT c.code,
       c.title,
       d.name                        AS department,
       COALESCE(t.full_name, '(unassigned)') AS teacher
FROM courses c
JOIN departments d    ON d.id = c.department_id
LEFT JOIN teachers t  ON t.id = c.teacher_id
ORDER BY d.name, c.code;
```

```sql dataset=shop
-- Order lines with the customer and product names, for delivered orders
SELECT o.id AS order_id,
       cu.name AS customer,
       p.name AS product,
       oi.quantity,
       oi.unit_price,
       oi.quantity * oi.unit_price AS line_total
FROM orders o
JOIN customers   cu ON cu.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
JOIN products    p  ON p.id = oi.product_id
WHERE o.status = 'DELIVERED'
ORDER BY o.id, p.name;
```

```sql dataset=shop
-- Every order and its payment, if there is one
SELECT o.id, o.status, pay.method, pay.amount
FROM orders o
LEFT JOIN payments pay ON pay.order_id = o.id
ORDER BY o.id;
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম কুয়েরিতে `JOIN departments d` হলো inner join - এটি নিরাপদ, কারণ `department_id` `NOT NULL` এবং প্রতিটি কোর্সের
   একটি বিভাগ আছে।
2. `LEFT JOIN teachers t` CS202-কে রাখে, যদিও তার `teacher_id` `NULL`।
3. `COALESCE(t.full_name, '(unassigned)')` প্রথম যে আর্গুমেন্ট NULL নয় সেটি ফেরত দেয়, ফলে অনুপস্থিত শিক্ষক পড়ার মতো
   লেখায় পরিণত হয়। Oracle-এ `NVL`-ও আছে।
4. দ্বিতীয় কুয়েরি চারটি টেবিল শিকলের মতো জোড়ে। এটিকে একটি পথ হিসেবে পড়ুন: অর্ডার -> তার গ্রাহক, অর্ডার -> তার
   লাইনগুলো, লাইন -> তার পণ্য। প্রতিটি `ON` একটি করে foreign key অনুসরণ করে।
5. `p.price` নয়, `oi.unit_price` ব্যবহার করা হয়েছে, কারণ অর্ডারে দেখাতে হবে গ্রাহক আসলে যে দাম দিয়েছিলেন।
6. তৃতীয় কুয়েরিতে অর্ডার 4, 9, 15 ও 16-এর method ও amount `NULL` - বাতিল বা একেবারে নতুন অর্ডার, যেগুলোর টাকা দেওয়া
   হয়নি। inner join এগুলো লুকিয়ে ফেলত।

## আরেকটি উদাহরণ

সেলস টিমের দুটি প্রশ্ন, দুটিতেই "প্রতিটি" শব্দটি আছে। প্রথমত: "Chattogram ও Barishal-এর **প্রত্যেক** গ্রাহককে তাঁদের
অর্ডারসহ দেখান"। দ্বিতীয়ত: "2025 সালের প্রথম ত্রৈমাসিকের **প্রতিটি** অর্ডারের সাথে card payment থাকলে দেখান"। দুই ক্ষেত্রেই
যে row-গুলোর সঙ্গী নেই, টিম ঠিক সেগুলোই দেখতে চায়।

```sql dataset=shop
-- 1) Every customer of two cities with their orders (customers come first: they are the left table)
SELECT cu.name,
       cu.city,
       o.id     AS order_id,
       o.status
FROM customers cu
LEFT JOIN orders o ON o.customer_id = cu.id
WHERE cu.city IN ('Chattogram', 'Barishal')
ORDER BY cu.name, o.id;

-- 2) Every order placed before April 2025, with its CARD payment if it has one
SELECT o.id,
       o.status,
       pay.method,
       pay.amount
FROM orders o
LEFT JOIN payments pay ON pay.order_id = o.id
                      AND pay.method = 'CARD'
WHERE o.ordered_at < '2025-04-01'
ORDER BY o.id;
```

এখানে নতুন যা আছে:

* **যে টেবিল হারানো চলবে না তা বামে থাকবে।** কুয়েরি 1-এ সেটি `customers`, `orders` নয়। ফলাফলে চারটি row: Bristy Saha
  দুবার (অর্ডার 2 ও 11), Ishrat Jahan একবার (অর্ডার 12) এবং Jamil Ahmed একবার, `order_id` ও `status`-এ `NULL` সহ - তিনি
  কখনো অর্ডার করেননি। inner join ফেরত দিত মাত্র তিনটি row।
* **one-to-many join-এ "one" দিকটি পুনরাবৃত্ত হয়।** Bristy Saha একজন গ্রাহক, কিন্তু প্রতি অর্ডারে একবার করে আসেন।
* ***বাম* টেবিলের ওপর `WHERE` ফিল্টার ক্ষতিকর নয়।** `cu.city IN (...)` ও `o.ordered_at < '2025-04-01'` শুধু সেই column
  দেখে যেগুলো join কখনো `NULL` দিয়ে ভরে না, তাই কোনো মিলহীন row হারায় না।
* ***ডান* টেবিলের ফিল্টারের জায়গা `ON`।** কুয়েরি 2 প্রথম ত্রৈমাসিকের সাতটি অর্ডারই ফেরত দেয়: 1, 3 ও 7-এ `CARD` সহ
  1340.0, 5200.0 ও 3500.0; অর্ডার 2, 4, 5 ও 6-এ `NULL` (অন্যভাবে টাকা দেওয়া হয়েছে, বা দেওয়াই হয়নি)।
  `pay.method = 'CARD'`-কে `WHERE`-এ সরালে থাকে মাত্র তিনটি row - outer join নীরবে inner join হয়ে গেছে।

## সাধারণ ভুলগুলো

* **ON শর্ত ভুলে যাওয়া** (বা ভুল column-এ join করা)। পাবেন Cartesian product বা অর্থহীন জোড়া। সব সময় foreign key-কে
  সে যে primary key রেফার করে তার সাথে join করুন।
* **WHERE-এ outer টেবিল ফিল্টার করা।** `LEFT JOIN payments p ... WHERE p.method = 'CARD'` মিলহীন row-গুলো আবার সরিয়ে
  দেয়। রাখতে চাইলে ফিল্টারটি `ON`-এ দিন: `LEFT JOIN payments p ON p.order_id = o.id AND p.method = 'CARD'`।
* **one-to-many join-এর পরে গোনা।** orders-কে order_items-এর সাথে join করলে প্রতিটি অর্ডার প্রতি লাইনে একবার করে আসে,
  তাই `COUNT(*)` অর্ডার নয়, লাইন গোনে। `COUNT(DISTINCT o.id)` ব্যবহার করুন - বিস্তারিত Aggregations মডিউলে।
* **দ্ব্যর্থক column নাম।** `SELECT id FROM orders JOIN payments ...` ব্যর্থ হয়, কারণ দুই টেবিলেই `id` আছে।
* **ব্যবসার প্রশ্ন "সব" বললেও INNER বেছে নেওয়া।** "*সব* কোর্স ও তাদের শিক্ষকদের তালিকা দিন" মানে LEFT।

## নিজে চেষ্টা করুন

`school` ডেটাসেটে তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে
দেখুন।

1. **দুটি টেবিল।** প্রত্যেক শিক্ষকের পুরো নাম তাঁর বিভাগের নামসহ তালিকা করুন, শিক্ষকের নাম অনুসারে সাজিয়ে।
   *প্রত্যাশিত:* 8টি row; প্রথমটি `Arif Hossain | Arts`, শেষটি `Tanvir Hasan | Science`।
2. **মিলহীন row রাখুন।** Computing বিভাগের (`department_id = 4`) প্রতিটি কোর্সের code তার শিক্ষকের পুরো নামসহ দেখান -
   যে কোর্সের এখনো শিক্ষক নেই সেটিও। *প্রত্যাশিত:* 3টি row - `CS101 | Imran Kabir`, `CS201 | Farhana Yasmin`,
   `CS202 | NULL`।
3. **তিনটি টেবিল।** টার্ম `2025-T2`-এর জন্য ঢাকায় থাকেন এমন প্রতিটি enrolled ছাত্রের first name, কোর্সের title ও score
   দেখান, first name অনুসারে সাজিয়ে। *প্রত্যাশিত:* 5টি row - Anika (Web Development, 85), Ayesha (English Writing, 81),
   Farzana (Introduction to Programming, `NULL`), Mim (Web Development, `NULL`), Nusrat (Drawing, 85)।

join চালানোর আগে মুখে বলুন কয়টি row আশা করছেন। আসল সংখ্যা আলাদা হলে আপনি এইমাত্র হয় একটি হারানো মিল, নয় একটি পুনরাবৃত্ত
row খুঁজে পেয়েছেন - এবং পেয়েছেন আপনার ব্যবহারকারীদের আগেই।

## ছোট অ্যাসাইনমেন্ট

`hr` ডেটাসেটে:

1. প্রত্যেক কর্মচারীকে তাঁর job title ও বিভাগের নামসহ তালিকা করুন। বিভাগের জন্য LEFT JOIN ব্যবহার করুন, যাতে Pavel Mia
   (কোনো বিভাগ নেই) বাদ না পড়েন।
2. প্রতিটি প্রজেক্টকে তাতে নিযুক্ত মানুষদের নাম ও ভূমিকাসহ তালিকা করুন, প্রজেক্ট অনুসারে এবং hours বড় থেকে ছোট ক্রমে
   সাজিয়ে।
3. `employees JOIN assignments` থেকে কয়টি row পান তা গুনুন এবং ব্যাখ্যা করুন কেন তা নিযুক্ত কর্মচারীর সংখ্যার চেয়ে বেশি।

## সারসংক্ষেপ

* join একটি শর্ত দিয়ে দুই টেবিলের row জোড়া দেয় - সাধারণত foreign key = primary key।
* INNER শুধু মিল রাখে; LEFT বামের প্রতিটি row রাখে এবং ফাঁক `NULL` দিয়ে ভরে।
* alias ব্যবহার করুন, একবারে একটি foreign key join করুন, আর অনুপস্থিত মান দেখাতে `COALESCE` ব্যবহার করুন।
* LEFT JOIN-এর ডান টেবিলের শর্তের জায়গা `ON`, `WHERE` নয়।
* এরপর: self join ও anti-join - একটি টেবিলকে তার নিজের সাথে জোড়া এবং *কোনো* মিল নেই এমন row খুঁজে বের করা।
