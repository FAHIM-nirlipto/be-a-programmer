---
title: "SQLite, Oracle ও PostgreSQL এ Execution Plan পড়া"
objectives:
  - SQLite এর EXPLAIN QUERY PLAN আউটপুট পড়া - SCAN, SEARCH, covering index ও temp B-tree।
  - একটি plan থেকে join order এবং প্রতিটি টেবিলের access path বের করা।
  - EXPLAIN PLAN FOR ও DBMS_XPLAN দিয়ে Oracle এর plan তৈরি করা ও পড়া।
  - PostgreSQL EXPLAIN ANALYZE ও Oracle DISPLAY_CURSOR দিয়ে আনুমানিক ও আসল row সংখ্যা তুলনা করা।
quiz:
  - question: একটি SQLite plan এ USE TEMP B-TREE FOR ORDER BY লাইনটি আছে। এটি আপনাকে কী জানাচ্ছে?
    options:
      - "কুয়েরিটি ব্যর্থ হয়েছিল এবং SQLite আবার চেষ্টা করেছে"
      - "row গুলো চাওয়া ক্রমে কোনো index থেকে আসছে না, তাই SQLite একটি অস্থায়ী কাঠামোতে সেগুলো sort করছে"
      - "একটি নতুন স্থায়ী index তৈরি হয়েছে"
      - "ORDER BY অংশটি উপেক্ষা করা হয়েছে"
    explanation: temp B-tree হলো একটি বাড়তি sort ধাপ। ORDER BY এর ক্রমের সাথে মেলে এমন একটি index সেটি দূর করতে পারে।
  - question: "একটি join এর plan এ লাইনগুলো হলো: SCAN e, তারপর SEARCH d USING INTEGER PRIMARY KEY (rowid=?)। join টি কীভাবে চলছে?"
    options:
      - "দুটি টেবিলই পুরো scan হয় এবং ফলাফল merge করা হয়"
      - "e হলো বাইরের লুপ, যা row ধরে ধরে পড়া হয়; প্রতিটি row এর জন্য SQLite primary key দিয়ে মিলে যাওয়া d row খুঁজে নেয়"
      - "আগে d পড়া হয়, তারপর e"
      - "টেবিল দুটি hash join দিয়ে জোড়া হয়"
    explanation: SQLite nested loop ব্যবহার করে। তালিকার প্রথম টেবিলটি বাইরের লুপ; পরের প্রতিটি SEARCH হলো বাইরের প্রতি row তে একবার করা lookup।
  - question: Oracle এর DBMS_XPLAN আউটপুটে একটি ধাপে E-Rows = 1 কিন্তু A-Rows = 250000 দেখাচ্ছে। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "কুয়েরিতে syntax error আছে"
      - "optimiser এর অনুমান মারাত্মক ভুল, সাধারণত পুরনো বা অনুপস্থিত statistics এর কারণে, তাই সে হয়তো খারাপ plan বেছেছে"
      - "index টি নষ্ট হয়ে গেছে"
      - "ফলাফলটি cache করা ছিল"
    explanation: আনুমানিক row সংখ্যাই optimiser এর সিদ্ধান্ত চালায়। অনুমান আর বাস্তবের বিশাল ফারাকই প্রথমে খতিয়ে দেখতে হবে; DBMS_STATS দিয়ে statistics সংগ্রহ করলে প্রায়ই ঠিক হয়ে যায়।
  - question: shop ডেটাসেটে এই join টি কয়টি row ফেরত দেয়? (plan কখনো উত্তর বদলায় না - শুধু কাজের পরিমাণ বদলায়)
    explanation: ঢাকার customer রা হলেন Arif (order 1, 3, 8, 16), Chandni (4, 13), Fuad (7, 14) ও Habib (10, 15) - মোট 10টি order। optimiser যে join order বা access path-ই বেছে নিক, ফলাফল একই থাকে।
  - question: এই SQLite কুয়েরি কী ফেরত দেয়?
    explanation: join condition ছাড়া nested loop বাইরের 3টি row এর প্রতিটির জন্য ভেতরের input (2টি row) একবার করে পার হয়, তাই 3 x 2 = 6টি row। বড় টেবিলে এমন লুপসহ plan একটি সতর্ক সংকেত।
  - question: WHERE customer_id = 7 এর plan এ লেখা SEARCH ... USING INDEX। শুধু ওই index এর ভেতরে থাকা কলামগুলো select করার পর লেখা হলো USING COVERING INDEX। কী বদলাল?
    options:
      - "ডেটাবেস টেবিলটির দ্বিতীয় একটি কপি তৈরি করেছে"
      - "শুধু index থেকেই কুয়েরির উত্তর দেওয়া যাচ্ছে, তাই প্রতিটি row এর জন্য টেবিলে গিয়ে খোঁজার আর দরকার নেই"
      - "ফলাফলটি এখন চিরকালের জন্য মেমোরিতে cache হয়ে গেছে"
      - "index টি নতুন করে বানানো হয়েছে"
    explanation: সাধারণ index search মিলে যাওয়া entry খুঁজে বাকি কলামের জন্য টেবিলে যায়। covering index এ কুয়েরির দরকারি সব কলাম আগে থেকেই থাকে।
---

## কেন এটা গুরুত্বপূর্ণ

কুয়েরি ধীর হলে আন্দাজে কাজ করা ব্যয়বহুল: একটি index যোগ করলেন, কিছু বদলাল না, আরেকটি যোগ করলেন, write ধীর হয়ে গেল।
**Execution plan** হলো ডেটাবেস নিজে আপনাকে বলছে সে ঠিক কী করার সিদ্ধান্ত নিয়েছে - কোন টেবিল আগে পড়ছে, scan করছে না
search করছে, কোথায় sort করছে। plan পড়া হলো performance কাজের মূল দক্ষতা, এই track এর performance-investigation প্রজেক্টে
এটি লাগবে, আর senior ইন্টারভিউতে প্রায়ই একটি plan হাতে দিয়ে জিজ্ঞেস করা হয় "এখানে সমস্যা কোথায়?"

## সহজ ব্যাখ্যা

একটি plan হলো **operation** এর একটি গাছ (tree)। একেক ডেটাবেস এদের একেক নামে ডাকে, কিন্তু ধারণা একই:

| ধারণা | SQLite | Oracle | PostgreSQL |
|---|---|---|---|
| প্রতিটি row পড়া | `SCAN t` | `TABLE ACCESS FULL` | `Seq Scan` |
| index ধরে লাফ দেওয়া | `SEARCH t USING INDEX i (col=?)` | `INDEX RANGE SCAN` + `TABLE ACCESS BY INDEX ROWID` | `Index Scan` |
| index এ দরকারি সব কলাম আছে | `USING COVERING INDEX` | শুধু `INDEX RANGE SCAN` (টেবিল ধাপ নেই) | `Index Only Scan` |
| primary key দিয়ে lookup | `USING INTEGER PRIMARY KEY (rowid=?)` | `INDEX UNIQUE SCAN` | pkey এর উপর `Index Scan` |
| বাড়তি sort | `USE TEMP B-TREE FOR ORDER BY` | `SORT ORDER BY` | `Sort` |
| join | nested loop (লাইনের ক্রম) | `NESTED LOOPS`, `HASH JOIN`, `MERGE JOIN` | `Nested Loop`, `Hash Join`, `Merge Join` |

SQLite সবসময় **nested loop** দিয়ে join করে: plan এর প্রথম টেবিলটি বাইরের লুপ এবং পরের প্রতিটি লাইন বাইরের প্রতি row তে
একবার করে চলে। এ কারণেই দ্বিতীয় টেবিলে `SCAN` নয়, `SEARCH` থাকা উচিত।

```text
 SCAN e                                  e এর প্রতিটি row এর জন্য (17টি) ...
 SEARCH d USING INTEGER PRIMARY KEY      ...   id দিয়ে তার d row খোঁজো (প্রতিটি 1 ধাপ)
 USE TEMP B-TREE FOR ORDER BY            তারপর join করা row গুলো sort করো

    e row 1 --lookup--> d(2)
    e row 2 --lookup--> d(2)        খরচ ~ rows(e) x log(rows(d)) + sort
    e row 3 --lookup--> d(1)
```

**আনুমানিক বনাম আসল।** `EXPLAIN QUERY PLAN` (SQLite), `EXPLAIN PLAN FOR` (Oracle) এবং সাধারণ `EXPLAIN`
(PostgreSQL) কুয়েরি না চালিয়েই দেখায় optimiser কী *আশা করছে*। `EXPLAIN ANALYZE` (PostgreSQL) ও
`DBMS_XPLAN.DISPLAY_CURSOR(..., 'ALLSTATS LAST')` (Oracle) দেখায় *আসলে* কী ঘটেছে। আনুমানিক ও আসল row সংখ্যায় বড় ফারাক
থাকলে বুঝতে হবে statistics পুরনো অথবা ডেটা একদিকে হেলে আছে (skewed)।

## বাস্তব জীবনের উপমা

Execution plan হলো আপনার navigation অ্যাপের বেছে নেওয়া রাস্তা। "SCAN" মানে একটি বাড়ি খুঁজতে এলাকার প্রতিটি রাস্তায় গাড়ি
চালানো; "SEARCH USING INDEX" মানে সোজা ঠিকানায় চলে যাওয়া; temp B-tree মানে ডেলিভারির আগে থেমে পার্সেলগুলো সাজানো।
আনুমানিক row হলো অ্যাপের অনুমান করা যাত্রার সময়; আসল row হলো যাত্রায় সত্যিই যত সময় লাগল। অনুমান যখন বিরাট ভুল হয়, বুঝতে
হবে মানচিত্র (statistics) পুরনো হয়ে গেছে।

## কোড উদাহরণ

sort সহ একটি join, তারপর filter এর সাথে মেলে এমন index যোগ করার পর একই কুয়েরি:

```sql dataset=hr
EXPLAIN QUERY PLAN
SELECT e.first_name, d.name
FROM employees e
JOIN departments d ON d.id = e.department_id
WHERE e.salary > 100000
ORDER BY e.salary DESC;

CREATE INDEX idx_employees_salary ON employees(salary);

EXPLAIN QUERY PLAN
SELECT e.first_name, d.name
FROM employees e
JOIN departments d ON d.id = e.department_id
WHERE e.salary > 100000
ORDER BY e.salary DESC;
```

একটি grouping যার temp B-tree লাগে, এবং একটি covering index যা টেবিলে যাওয়া বন্ধ করে দেয়:

```sql dataset=school
EXPLAIN QUERY PLAN
SELECT course_id, COUNT(*) FROM enrollments GROUP BY course_id;

CREATE INDEX idx_enrollments_course_score ON enrollments(course_id, score);

EXPLAIN QUERY PLAN
SELECT course_id, COUNT(*), AVG(score) FROM enrollments GROUP BY course_id;
```

Oracle 19c / 23ai - একটি plan তৈরি করা ও দেখা (Oracle Database Free তে অনুশীলন করুন):

```sql norun
EXPLAIN PLAN FOR
SELECT e.first_name, d.department_name
FROM   employees e JOIN departments d ON d.department_id = e.department_id
WHERE  e.salary > 10000;

SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY(format => 'TYPICAL'));
```

সাধারণ আউটপুট (সংক্ষেপিত):

```text
--------------------------------------------------------------------------------------------
| Id | Operation                     | Name              | Rows | Bytes | Cost (%CPU)|
--------------------------------------------------------------------------------------------
|  0 | SELECT STATEMENT              |                   |   15 |   570 |     5  (0) |
|  1 |  NESTED LOOPS                 |                   |   15 |   570 |     5  (0) |
|  2 |   NESTED LOOPS                |                   |   15 |   570 |     5  (0) |
|* 3 |    TABLE ACCESS FULL          | EMPLOYEES         |   15 |   345 |     3  (0) |
|* 4 |    INDEX UNIQUE SCAN          | DEPT_ID_PK        |    1 |       |     0  (0) |
|  5 |   TABLE ACCESS BY INDEX ROWID | DEPARTMENTS       |    1 |    15 |     1  (0) |
--------------------------------------------------------------------------------------------
Predicate Information:
   3 - filter("E"."SALARY">10000)
   4 - access("D"."DEPARTMENT_ID"="E"."DEPARTMENT_ID")
```

PostgreSQL 16 / 17 - `EXPLAIN (ANALYZE, BUFFERS)` কুয়েরিটি চালায় এবং আসল সংখ্যাগুলো যোগ করে দেয়:

```text
Hash Join  (cost=1.14..2.43 rows=6 width=64) (actual time=0.031..0.036 rows=8 loops=1)
  Hash Cond: (e.department_id = d.id)
  ->  Seq Scan on employees e  (cost=0.00..1.21 rows=6 width=40) (actual time=0.008..0.010 rows=8 loops=1)
        Filter: (salary > 100000)
        Rows Removed by Filter: 9
  ->  Hash  (cost=1.06..1.06 rows=6 width=32) (actual time=0.012..0.012 rows=6 loops=1)
        ->  Seq Scan on departments d  (cost=0.00..1.06 rows=6 width=32) (actual time=0.004..0.006 rows=6 loops=1)
  Buffers: shared hit=2
Planning Time: 0.120 ms
Execution Time: 0.060 ms
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম hr plan `employees` scan করে (বাইরের লুপ), প্রতিটি department তার integer primary key দিয়ে খুঁজে নেয়, এবং
   `USE TEMP B-TREE FOR ORDER BY` যোগ করে, কারণ কোনো কিছুই row গুলো salary এর ক্রমে দিচ্ছে না।
2. `CREATE INDEX idx_employees_salary` এর পর SQLite পারে `SEARCH e USING INDEX idx_employees_salary (salary>?)`
   করতে। index টি উল্টো দিক থেকে হাঁটলে row গুলো salary অনুযায়ী সাজানো অবস্থাতেই আসে, তাই `ORDER BY` এর temp B-tree
   উধাও হয়ে যায় - একটি index-ই filter আর sort দুটোই ঠিক করল।
3. school উদাহরণে উপযুক্ত index ছাড়া `course_id` দিয়ে group করতে একই course id গুলোকে পাশাপাশি আনার জন্য temp B-tree
   লাগে। `(course_id, score)` এর composite index আগে থেকেই course অনুযায়ী সাজানো এবং score ও ধারণ করে, তাই SQLite
   `COVERING INDEX` দেখায় এবং কোনো temp B-tree লাগে না।
4. Oracle এর plan পড়ুন **সবচেয়ে বেশি ইনডেন্ট করা** operation থেকে বাইরের দিকে: ধাপ 3 (filter সহ EMPLOYEES এর full
   scan) লুপটি চালায়; ধাপ 4 department এর primary key খোঁজে; ধাপ 5 department row টি আনে। তারকাচিহ্ন দিয়ে predicate
   থাকা ধাপগুলো চিহ্নিত, যেগুলো *Predicate Information* এ তালিকাভুক্ত - `access` মানে index এ পথ খুঁজতে ব্যবহৃত,
   `filter` মানে পড়ার পরে যাচাই করা।
5. `Cost` হলো optimiser এর ভেতরের আনুমানিক হিসাব, কেবল একই কুয়েরির ভিন্ন plan তুলনা করতে কাজে লাগে - এটি সেকেন্ড নয়।
6. PostgreSQL এ `rows=6` (অনুমান) এর সাথে `actual ... rows=8` তুলনা করুন। এখানে যথেষ্ট কাছাকাছি; 100 গুণ ফারাক হলে সেটি
   লাল সংকেত। `Rows Removed by Filter` দেখায় অপচয় হওয়া পড়া, `Buffers: shared hit` দেখায় cache থেকে পড়া page।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি join ছিল। এবারেরটিতে একটিমাত্র টেবিল এবং খুব পরিচিত একটি পেজ: "এই customer এর order গুলো দেখাও,
পুরনোটা আগে"। আমরা এর তিনটি plan পড়ব, আর প্রতিটিতে আরেকটু করে কাজ কমবে।

```sql dataset=shop
-- 1. no useful index: read every order, then sort
EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;

CREATE INDEX ix_orders_cust_date ON orders(customer_id, ordered_at);

-- 2. one index for the filter AND the order
EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;

-- 3. ask only for what the index already holds
EXPLAIN QUERY PLAN
SELECT id, ordered_at FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;

SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;
```

এখানে নতুন যা আছে:

* প্রথম plan এ দুটি লাইন, `SCAN orders` ও `USE TEMP B-TREE FOR ORDER BY`: 16টি order-ই পড়া হয় এবং পরে মিলে যাওয়াগুলো
  sort করা হয়।
* composite index এ equality কলাম আগে আর sort কলাম পরে থাকে। `customer_id = 1` এর ভেতরে entry গুলো আগে থেকেই তারিখ
  অনুযায়ী সাজানো, তাই দ্বিতীয় plan এ মাত্র একটি লাইন, `SEARCH orders USING INDEX
  ix_orders_cust_date (customer_id=?)`, কোনো sort নেই।
* তৃতীয় plan এ লেখা `USING COVERING INDEX`, কারণ `id` (rowid) ও `ordered_at` দুটোই index এর ভেতরে আছে এবং `status`
  আর চাওয়া হচ্ছে না।
* শেষ কুয়েরিটি 4টি row ফেরত দেয়, order 1, 3, 8 ও 16, তারিখের ক্রমে। plan তিনবার বদলেছে; উত্তর একবারও বদলায়নি।

## সাধারণ ভুলগুলো

* **plan কে script এর মতো উপর থেকে নিচে পড়া।** Oracle ও PostgreSQL এ সবচেয়ে ভেতরের (বেশি ইনডেন্ট করা) ধাপ আগে চলে;
  SQLite এ লাইনের ক্রম হলো লুপের nesting ক্রম।
* **cost কে সময় মনে করা।** cost হলো ইচ্ছামতো এককে আনুমানিক হিসাব।
* **আনুমানিক বনাম আসল row উপেক্ষা করা।** বেশিরভাগ খারাপ plan এর ব্যাখ্যা ভুল অনুমান; statistics হালনাগাদ করুন
  (SQLite/PostgreSQL এ `ANALYZE`, Oracle এ `DBMS_STATS.GATHER_TABLE_STATS`)।
* **ছোট টেবিল দেখে সিদ্ধান্ত টানা।** 17টি row তে full scan-ই *সঠিক* পছন্দ; optimiser নষ্ট হয়নি।
* **production এ `UPDATE` এর উপর `EXPLAIN ANALYZE` চালানো।** এটি সত্যিই কাজটা করে ফেলে; `BEGIN ... ROLLBACK` এ মুড়ে নিন।
* **সব version এ হুবহু একই plan text আশা করা।** SQLite এর শব্দচয়ন release ভেদে বদলায়; ধারণাটা পড়ুন, হুবহু স্ট্রিং নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে plan টি অনুমান করুন, তারপর `EXPLAIN QUERY PLAN` চালিয়ে মিলিয়ে দেখুন।

1. **Primary key।** `shop` এ `SELECT * FROM customers WHERE id = 3` এর plan দেখুন। *প্রত্যাশিত:* একটি লাইন, যাতে আছে
   `SEARCH customers USING INTEGER PRIMARY KEY`।
2. **Unique কলাম।** `shop` এ `email` দিয়ে `customers` খোঁজার plan দেখুন। আপনি কোনো index বানাননি। *প্রত্যাশিত:* একটি
   `SEARCH` যা `sqlite_autoindex_customers_1` ব্যবহার করে - `UNIQUE` constraint এর জন্য SQLite এর বানানো index।
3. **একটি sort দূর করুন।** `shop` এ `SELECT id FROM orders ORDER BY status` এর plan দেখুন, তারপর একটি index যোগ করুন যাতে
   sort টি উধাও হয়। *প্রত্যাশিত:* আগে plan এ `USE TEMP B-TREE FOR ORDER BY` থাকবে; পরে থাকবে না।

অনুমান ভুল হলে লিখে রাখুন কোন index বা constraint এর কথা আপনি ভাবেননি।

## ছোট অ্যাসাইনমেন্ট

shop এর এই কুয়েরিটি নিন: "2025-05 বা তার পরের order গুলোর প্রতিটি order line, product এর নাম ও customer এর নামসহ"।
এর `EXPLAIN QUERY PLAN` টুকে রাখুন, প্রতিটি টেবিলের access method ও লুপের ক্রম তালিকা করুন, তারপর এক বা দুটি index যোগ করে
আবার plan টুকুন। performance investigation প্রজেক্টে যে ছাঁচ ব্যবহার করবেন সেই ছাঁচে পাঁচ লাইনের আগে/পরে নোট লিখুন:
কুয়েরি, সমস্যা, পরিবর্তন, নতুন plan, trade-off।

## সারসংক্ষেপ

* একটি plan দেখায় access path (scan, search, covering), join order এবং বাড়তি sort।
* SQLite: `SCAN` বনাম `SEARCH`, `COVERING INDEX`, `USE TEMP B-TREE`, লাইনের ক্রমে nested loop।
* Oracle: `EXPLAIN PLAN FOR` + `DBMS_XPLAN.DISPLAY`; আসল row দেখতে `ALLSTATS LAST` সহ `DISPLAY_CURSOR`।
* PostgreSQL: `EXPLAIN (ANALYZE, BUFFERS)` আনুমানিক ও আসল row ও সময় দেখায়।
* আনুমানিক ও আসল row এর বড় ফারাক সাধারণত পুরনো statistics বোঝায়।
* এরপর: **Oracle** ধাপ, শুরু হবে Oracle এর নিজস্ব SQL দিয়ে।
