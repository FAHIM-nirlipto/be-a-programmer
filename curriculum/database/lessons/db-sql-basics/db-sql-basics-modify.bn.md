---
title: "ডেটা পরিবর্তন: INSERT, UPDATE এবং DELETE"
objectives:
  - column-গুলো স্পষ্ট করে লিখে INSERT দিয়ে row যোগ করা।
  - UPDATE ... WHERE দিয়ে নিরাপদে row বদলানো এবং ফলাফল যাচাই করা।
  - DELETE দিয়ে row মুছে ফেলা এবং foreign key কেন তাতে বাধা দিতে পারে তা বোঝা।
  - কী বদলাল তা দেখতে RETURNING ব্যবহার করা (SQLite 3.35+, PostgreSQL; Oracle-এ RETURNING INTO)।
quiz:
  - question: UPDATE products SET price = 0; কী করে?
    options:
      - "কিছুই না, কারণ কোনো WHERE নেই"
      - "শুধু প্রথম পণ্যটির দাম বদলায়"
      - "প্রতিটি পণ্যের দাম 0 করে দেয়"
      - "syntax error দেয়"
    explanation: WHERE না থাকলে UPDATE (বা DELETE) টেবিলের প্রতিটি row-কে ছোঁয়। সব সময় আগে WHERE লিখে পরীক্ষা করুন।
  - question: shop ডেটাসেটে শেষ ফলাফলে কী প্রিন্ট হয়?
    explanation: তিনটি পণ্যের stock ছিল 0 (SQL Pocket Reference, Desk Organizer, Plant Pot)। update-এর পর প্রত্যেকটির 10, আর আগে অন্য কোনো পণ্যের ঠিক 10 ছিল না।
  - question: school ডেটাসেটে (foreign key চালু) DELETE FROM departments WHERE id = 4; দিলে কী হয়?
    options:
      - "বিভাগ 4 ও তার সব শিক্ষক মুছে যায়"
      - "FOREIGN KEY constraint error দিয়ে ব্যর্থ হয়, কারণ teachers ও courses এখনো এটিকে রেফার করছে"
      - "বিভাগ 4 মুছে যায় আর শিক্ষকদের department_id = 4-ই থাকে"
      - "সব বিভাগ মুছে যায়"
    explanation: teachers ও courses-এর row-গুলো বিভাগ 4-কে নির্দেশ করে এবং foreign key-গুলোতে কোনো ON DELETE action নেই, তাই ডেটাবেস কোনো orphan row রেখে যেতে রাজি হয় না।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: DELETE কয়টি row সরাল তা rowcount জানায় - 15 ও 25 ওয়ালা row দুটি।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: SET-এর ডান পাশের প্রতিটি এক্সপ্রেশন row-এর পুরোনো মান পড়ে, তাই দুটি column-এর মান অদলবদল হয়ে যায়। এটি একটার পর একটা দুটি পাইথন assignment-এর মতো চলে না।
  - question: একটি দোকান এমন একটি পণ্য বিক্রি বন্ধ করল যা পুরোনো অর্ডারে আছে। সাধারণত সবচেয়ে ভালো পরিবর্তন কোনটি?
    options:
      - "পণ্যটি এবং যেসব order_items-এ সেটি আছে সব DELETE করা"
      - "row-টি রেখে সেটিকে আর বিক্রির জন্য নয় বলে চিহ্নিত করা, যেমন UPDATE products SET active = 0 দিয়ে"
      - "এর primary key বদলে ঋণাত্মক সংখ্যা করা"
      - "foreign key বন্ধ করে তারপর পণ্যটি মুছে ফেলা"
    explanation: পুরোনো অর্ডারগুলোকে তখনো বলতে হবে কী কেনা হয়েছিল। row-টিকে inactive চিহ্নিত করা (soft delete) ইতিহাস ঠিক রাখে, আর মুছতে গেলে হয় foreign key বাধা দেবে, নয়তো অতীতের রেকর্ড নষ্ট হবে।
exercise:
  prompt: >
    একটি দোকান category 3-এর (Stationery) প্রতিটি পণ্যে 10% ছাড় দেয়। প্রোগ্রামটি ভুল row-গুলোতে ছাড় প্রয়োগ করে ভুল
    টোটাল প্রিন্ট করছে। UPDATE-টি ঠিক করুন যাতে শুধু category 3 বদলায় এবং প্রোগ্রামটি প্রথম লাইনে `top: 200.0` ও
    দ্বিতীয় লাইনে `pens: 108.0` প্রিন্ট করে।
  hint: UPDATE-টিতে কোনো WHERE নেই, তাই এটি প্রতিটি row বদলায়। category_id 3-কে লক্ষ্য করে একটি WHERE যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

ডেটা পড়লে কারও ক্ষতি হয় না। বদলালে হতে পারে। `WHERE` ছাড়া একটিমাত্র `UPDATE` বাস্তবে ব্যাংক অ্যাকাউন্ট খালি করেছে,
প্রত্যেক গ্রাহকের পাসওয়ার্ড রিসেট করেছে, আর সব অর্ডারকে shipped বানিয়ে দিয়েছে। পেশাদাররা `INSERT`, `UPDATE` ও
`DELETE` - একসাথে যাদের বলে **DML** (data manipulation language) - ব্যবহার করেন একটি সহজ শৃঙ্খলা মেনে: বদলানোর আগে দেখে
নিন, ঠিক যা চেয়েছেন তা-ই বদলান, আর কী বদলাল তা যাচাই করুন।

## সহজ ব্যাখ্যা

**INSERT** নতুন row যোগ করে:

```sql norun
INSERT INTO table (col1, col2) VALUES (v1, v2), (v3, v4);
INSERT INTO archive_table (col1, col2) SELECT col1, col2 FROM table WHERE ...;
```

সব সময় column-গুলোর তালিকা লিখুন। তাহলে কেউ নতুন column যোগ করলেও আপনার স্টেটমেন্ট কাজ করতে থাকবে, আর ভুল করে কোনো
মান ভুল জায়গায় বসবে না। যেসব column বাদ দেন সেগুলো পায় তাদের `DEFAULT` মান, অথবা `NULL`, অথবা - SQLite-এ
`INTEGER PRIMARY KEY` হলে - পরের ফাঁকা সংখ্যাটি।

**UPDATE** বিদ্যমান row বদলায়:

```sql norun
UPDATE table SET col1 = new_value, col2 = col2 + 1 WHERE condition;
```

ডান পাশে row-এর *পুরোনো* মানগুলো ব্যবহার করা যায়, তাই `stock = stock - 1` কাজ করে।

**DELETE** row সরিয়ে ফেলে:

```sql norun
DELETE FROM table WHERE condition;
```

`UPDATE` ও `DELETE` দুটোই `WHERE`-এর সাথে মেলা **প্রতিটি row**-তে প্রভাব ফেলে - আর `WHERE` না থাকলে টেবিলের প্রতিটি
row-তে।

**RETURNING** (SQLite 3.35+, PostgreSQL, MariaDB) একটি DML স্টেটমেন্টকে তার ছোঁয়া row-গুলো ফেরত দিতে বাধ্য করে, যা নতুন
তৈরি হওয়া id পাওয়ার জন্য বেশ কাজের। Oracle-এ PL/SQL-এর ভেতরে আছে `RETURNING ... INTO`, আর Oracle 23ai নতুন ও পুরোনো
মানসহ `RETURNING`-ও সমর্থন করে।

এখানে foreign key আপনাকে রক্ষা করে: অস্তিত্বহীন গ্রাহকের নামে অর্ডার insert করা যায় না, আবার যে গ্রাহকের অর্ডার আছে তাঁকে
মুছে ফেলাও যায় না (যদি না key-টি `ON DELETE CASCADE` বা `SET NULL` দিয়ে ঘোষণা করা থাকে)।

## বাস্তব জীবনের উপমা

ডেটাবেস সম্পাদনা করা ভূমি অফিসের সরকারি খতিয়ান সম্পাদনার মতো। সাবধানী কেরানি প্রথমে ঠিক কোন এন্ট্রিগুলো তা *খুঁজে*
বের করেন (SELECT), সংখ্যাটা মিলিয়ে নেন ("আমি 3টি এন্ট্রি বদলাতে যাচ্ছি, ঠিক তো?"), তারপর বদলান, তারপর এন্ট্রিগুলো আবার
পড়েন। অসাবধানী কেরানি কোন দাগ তা না বলেই লিখে দেন "মালিক = Rahim" - আর Rahim গোটা জেলার মালিক হয়ে যান।

## ছবিতে ব্যাখ্যা

প্রতিটি UPDATE বা DELETE-এর নিরাপদ কর্মধারা:

```text
 1. SELECT * FROM products WHERE category_id = 3;     -> 3টি row দেখুন
 2. BEGIN;                                             -> একটি transaction শুরু করুন
 3. UPDATE products SET ... WHERE category_id = 3;     -> "3 rows affected"  (ধাপ 1-এর সাথে মেলে?)
 4. SELECT ... দিয়ে যাচাই করুন                            -> ঠিক দেখাচ্ছে?
 5. COMMIT;  অথবা  ROLLBACK;                            -> রেখে দিন বা বাতিল করুন
```

transaction ঠিকভাবে শিখবেন তার নিজের মডিউলে; আপাতত মনে রাখুন যে ধাপ 1 ও ধাপ 3-এর সংখ্যা মিলতে হবে।

## কোড উদাহরণ

প্রতিটি Run ডেটাসেটের একটি তাজা কপি থেকে শুরু হয়, তাই নির্ভয়ে পরীক্ষা করুন।

```sql dataset=shop
-- 1. A new customer signs up; RETURNING shows the generated id
INSERT INTO customers (name, email, city, joined_on)
VALUES ('Kamal Hossain', 'kamal@example.org', 'Rangpur', '2025-09-01')
RETURNING id, name;

-- 2. Restock every product that ran out
SELECT id, name, stock FROM products WHERE stock = 0;
UPDATE products SET stock = 25 WHERE stock = 0 AND active = 1;
SELECT id, name, stock FROM products WHERE id IN (3, 10, 15);

-- 3. Remove the payment rows for cancelled orders (there are none - DELETE affects 0 rows)
DELETE FROM payments
WHERE order_id IN (SELECT id FROM orders WHERE status = 'CANCELLED');
SELECT COUNT(*) AS payments_left FROM payments;
```

দেখুন একটি foreign key কীভাবে orphan row ফিরিয়ে দেয়। `school` ডেটাসেট নিয়ে playground-এ এটি পেস্ট করুন (এখানে এটি রান
করা যায় না বলে চিহ্নিত, কারণ এটি ইচ্ছা করেই ব্যর্থ হয়):

```sql norun
-- Student 99 does not exist, so this INSERT is rejected
INSERT INTO enrollments (student_id, course_id, term, score) VALUES (99, 1, '2025-T2', 70);
-- SQL error: FOREIGN KEY constraint failed
```

## ধাপে ধাপে বিশ্লেষণ

1. `INSERT`-এ চারটি column লেখা আছে; `id` বাদ দেওয়ায় SQLite নিজে 11 বসায়। `RETURNING id, name` সেই মানগুলো `SELECT`-এর
   মতো ফেরত দেয়।
2. প্রথম `SELECT` stock 0 ওয়ালা তিনটি পণ্য দেখায়। `UPDATE`-এ `AND active = 1` যোগ করা আছে, তাই inactive Desk Organizer
   (id 10)-এর stock 0-ই থাকে - শেষ `SELECT` তা প্রমাণ করে।
3. `DELETE` বাতিল হওয়া অর্ডার খুঁজতে একটি subquery ব্যবহার করে। বাতিল অর্ডার দুটির (4 ও 15) কোনোটির payment নেই, তাই 0টি
   row মোছে এবং 12টি payment থেকে যায়। "0 rows affected" পুরোপুরি বৈধ একটি ফলাফল।
4. school উদাহরণে playground foreign key চালু করে (`PRAGMA foreign_keys = ON`)। মনে রাখুন, পুরোনো সংস্করণের সাথে
   সামঞ্জস্যের জন্য SQLite-এ এটি ডিফল্টভাবে **বন্ধ** থাকে - নিজের অ্যাপে সব সময় চালু করুন। Oracle ও PostgreSQL সব
   সময়ই এটি মেনে চলে।

## আরেকটি উদাহরণ

দোকানটি চায় বাতিল অর্ডারগুলো চালু টেবিল থেকে সরে যাক, কিন্তু হিসাবরক্ষক বলছেন কিছুই হারানো চলবে না। তাই আমরা **আগে কপি
করি, তারপর মুছি**, এবং parent-এর আগে child। সেই সাথে একটি পণ্যকে না মুছেই অবসরে পাঠাই।

```sql dataset=shop
-- 1. make an archive table and copy the cancelled orders into it
CREATE TABLE archived_orders (
    id           INTEGER PRIMARY KEY,
    customer_id  INTEGER NOT NULL,
    ordered_at   TEXT NOT NULL
);
INSERT INTO archived_orders (id, customer_id, ordered_at)
SELECT id, customer_id, ordered_at FROM orders WHERE status = 'CANCELLED';

-- 2. delete the children first, then the parents
DELETE FROM order_items
WHERE order_id IN (SELECT id FROM archived_orders)
RETURNING order_id, product_id;

DELETE FROM orders
WHERE id IN (SELECT id FROM archived_orders);

-- 3. retire a product instead of deleting it (a "soft delete")
UPDATE products SET active = 0 WHERE id = 3
RETURNING name, stock, active;

SELECT (SELECT COUNT(*) FROM orders)          AS live_orders,
       (SELECT COUNT(*) FROM archived_orders) AS archived,
       (SELECT COUNT(*) FROM order_items)     AS items_left;
```

এখানে নতুন যা আছে:

* `INSERT INTO ... SELECT` কোনো `VALUES` তালিকা ছাড়াই `SELECT` যতগুলো row পায় ততগুলো কপি করে। এখানে এটি অর্ডার 4 ও 15
  কপি করে।
* দুটি `DELETE` স্টেটমেন্টের ক্রম গুরুত্বপূর্ণ। `order_items` নির্দেশ করে `orders`-কে, তাই আগে অর্ডার মুছলে
  `FOREIGN KEY constraint failed` দিয়ে ব্যর্থ হতো। প্রথম delete ফেরত দেয় `4, 7` ও `15, 12` জোড়া দুটি।
* soft delete একটি column বদলায় এবং row-টি রেখে দেয়, তাই পুরোনো অর্ডার এখনো পণ্যের নাম দেখাতে পারে। এটি ফেরত দেয়
  `SQL Pocket Reference`, `0`, `0`।
* শেষ লাইনটি ফেরত দেয় `14`, `2`, `24`: 14টি চালু অর্ডার, 2টি archive করা এবং 24টি order item।
* আসল সিস্টেমে এই সব স্টেটমেন্ট একটি transaction-এ মুড়ে দিতেন, যাতে সবগুলো একসাথে সফল হয় অথবা একসাথে ব্যর্থ হয়।

## সাধারণ ভুলগুলো

* **WHERE ছাড়া লেখা।** আগে `WHERE` লিখুন, `SELECT` হিসেবে চালান, তারপর সেটিকে `UPDATE`/`DELETE`-এ বদলান।
* **INSERT-এ column তালিকা বাদ দেওয়া।** টেবিল বদলে গেলে `INSERT INTO customers VALUES (...)` নীরবে ভেঙে পড়ে।
* **key column update করা।** অন্য টেবিল যে primary key রেফার করে তা বদলালে হয় ব্যর্থ হবে, নয়তো orphan তৈরি হবে। key
  কখনো বদলানো উচিত নয় - এজন্যই আমরা surrogate key ব্যবহার করি।
* **child-এর আগে parent মোছা।** `orders`-এর আগে `order_items`, আর গ্রাহকের আগে অর্ডার মুছুন (বা অন্য জায়গায় assign করুন) -
  অথবা ভেবেচিন্তে key-টি `ON DELETE CASCADE` দিয়ে ডিজাইন করুন।
* **ভুলে যাওয়া যে SQLite-এ foreign key ডিফল্টভাবে বন্ধ** - নিজের Python/Java কোডে প্রতিটি connection-এ
  `PRAGMA foreign_keys = ON` চালান।
* Oracle/PostgreSQL-এ **বিশাল টেবিল খালি করতে DELETE ব্যবহার করা**, যেখানে `TRUNCATE TABLE` মুহূর্তেই করত (তবে
  `TRUNCATE`-এ ফিল্টার করা যায় না এবং Oracle-এ rollback করা যায় না)।

## নিজে চেষ্টা করুন

`shop` ডেটাসেটে তিনটি অনুশীলন। প্রতিটি Run তাজা ডেটা থেকে শুরু হয়।

1. **একটি row যোগ করুন।** `'Toys'` নামে একটি category insert করুন এবং `RETURNING id, name` ব্যবহার করুন।
   *প্রত্যাশিত:* `6`, `Toys`।
2. **একটি দল বদলান।** category 1-এর প্রতিটি পণ্যের দামে 50 টাকা যোগ করুন, তার আগে `SELECT` দিয়ে সেই row-গুলো দেখে নিন।
   *প্রত্যাশিত:* 3টি row বদলাবে; পণ্য 1, 2 ও 3-এর দাম হবে `900`, `770` ও `500`।
3. **foreign key-এর মুখোমুখি হোন।** গ্রাহক 10-কে মুছুন, গ্রাহক গুনুন, তারপর গ্রাহক 1-কে মোছার চেষ্টা করুন।
   *প্রত্যাশিত:* প্রথম delete-এর পর সংখ্যা `9`, আর দ্বিতীয় delete `FOREIGN KEY constraint failed` দিয়ে ব্যর্থ হবে।

Run চাপার *আগে* মুখে বলুন কয়টি row বদলাবে বলে আশা করছেন। অবাক হওয়াটাই আপনার সতর্ক সংকেত।

## ছোট অ্যাসাইনমেন্ট

`hr` ডেটাসেটে:

1. 100000-200000 বেতনসীমা সহ `'DevOps Engineer'` নামে একটি নতুন job insert করুন।
2. সেই job-এ, বিভাগ 2-এ, কর্মচারী 2-এর অধীনে একজন নতুন কর্মচারী নিয়োগ দিন। id দেখতে `RETURNING` ব্যবহার করুন।
3. বিভাগ 6-এর (Support) প্রত্যেক কর্মচারীর বেতন 7% বাড়ান, পূর্ণসংখ্যায় রাউন্ড করে। আগে ও পরে `SELECT` দিয়ে যাচাই করুন।
4. বিভাগ 2 মোছার চেষ্টা করুন। এররটি পড়ুন এবং কেন এটি হলো তা এক বাক্যে ব্যাখ্যা করুন।

## সারসংক্ষেপ

* `INSERT INTO t (cols) VALUES (...)` - সব সময় column-গুলোর তালিকা লিখুন।
* `UPDATE t SET ... WHERE ...` ও `DELETE FROM t WHERE ...` মেলা প্রতিটি row-তে প্রভাব ফেলে - `WHERE` ছাড়া সব row-তে।
* আগে `SELECT` দিয়ে দেখুন, "rows affected" সংখ্যা মিলিয়ে নিন, পরে যাচাই করুন।
* foreign key orphan আটকায়; SQLite-এ `PRAGMA foreign_keys = ON` লাগে।
* এরপর আপনি join দিয়ে টেবিল একত্র করবেন।
