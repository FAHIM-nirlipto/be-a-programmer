---
title: "Query Optimisation - এমন কুয়েরি লেখা যা ডেটাবেস দ্রুত চালাতে পারে"
objectives:
  - এমন sargable predicate লেখা যাতে optimiser index ব্যবহার করতে পারে।
  - join-সহ-DISTINCT এর বদলে EXISTS ব্যবহার করা, এবং যেখানে আসল খরচ বাড়ে সেখানে SELECT * এড়ানো।
  - N+1 query সমস্যা চেনা এবং join বা IN লিস্ট দিয়ে সেটি ঠিক করা।
  - বড় OFFSET এর বদলে keyset (seek) pagination দিয়ে পেজ ভাগ করা।
  - SQLite এর EXPLAIN QUERY PLAN দিয়ে উন্নতি যাচাই করা, এবং Oracle ও PostgreSQL এর সমতুল্য কমান্ড জানা।
quiz:
  - question: orders(ordered_at) এর উপর একটি index আছে। কোন predicate এটি ব্যবহার করে SEARCH করতে পারে?
    options:
      - "WHERE strftime('%Y-%m', ordered_at) = '2025-03'"
      - "WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01'"
      - "WHERE substr(ordered_at, 1, 7) = '2025-03'"
      - "WHERE ordered_at || '' = '2025-03-01'"
    explanation: range টি কলামটিকে সরাসরি তুলনা করে, তাই B-tree 2025-03-01 এ লাফ দিয়ে গিয়ে April এ থামতে পারে। বাকি প্রতিটি অপশন কলামটিকে একটি expression এর ভেতরে মুড়ে ফেলে, ফলে scan করতে বাধ্য হয়।
  - question: একটি ওয়েব পেজ 50টি order এর লিস্ট দেখায়, তারপর প্রতিটি order এর customer আনতে একটি করে বাড়তি কুয়েরি চালায়। একে কী বলে?
    options: ["cartesian product", "N+1 query সমস্যা", "phantom read", "covering index"]
    explanation: লিস্টের জন্য একটি কুয়েরি আর বিস্তারিত তথ্যের জন্য N টি কুয়েরি। বরং একটি join বা একটিমাত্র WHERE id IN (...) কুয়েরি দিয়ে customer গুলো আনুন।
  - question: shop ডেটাসেটে এটি কয়টি row ফেরত দেয়?
    explanation: order 5, 6 ও 7 দেওয়া হয়েছিল March 2025 এ। half-open range (>= প্রথম দিন, < পরের মাসের প্রথম দিন) কলামের উপর কোনো ফাংশন ছাড়াই দিনের যেকোনো সময়কে ধরে ফেলে।
  - question: বড় টেবিলে keyset pagination (WHERE id > :last_seen ORDER BY id LIMIT 20) কেন LIMIT 20 OFFSET 100000 এর চেয়ে দ্রুত?
    options:
      - "SQLite এ OFFSET সাপোর্ট করে না"
      - "OFFSET থাকলেও ডেটাবেস 100000টি row পড়ে ফেলে দেয়; keyset pagination index দিয়ে সরাসরি পরের row তে চলে যায়"
      - "Keyset pagination পুরো টেবিল cache করে রাখে"
      - "দুটোই সমান দ্রুত"
    explanation: পেজ নম্বর যত বাড়ে OFFSET এর খরচ তত বাড়ে। শেষ দেখা key থেকে seek করলে পেজ 1 আর পেজ 5000 এর খরচ একই থাকে।
  - question: এই পাইথন স্নিপেটটি কী প্রিন্ট করে?
    explanation: প্রতিটি order এর জন্য আলাদা কুয়েরিতে 1 + 5 = 6টি round trip লাগে। একটি IN লিস্ট দিয়ে সব customer একসাথে আনলে লাগে 2টি, আর সেই লিস্টে কেবল 3টি আলাদা id দরকার।
  - question: employees(salary) এর উপর একটি index আছে। WHERE salary * 12 > 1200000 কে কীভাবে লিখলে ডেটাবেস এটি SEARCH করতে পারবে?
    options:
      - "WHERE salary * 12 - 1200000 > 0"
      - "WHERE salary > 100000"
      - "WHERE CAST(salary * 12 AS TEXT) > '1200000'"
      - "WHERE abs(salary * 12) > 1200000"
    explanation: হিসাবটি মানের দিকে সরিয়ে নিন, যাতে কলামটি খালি থাকে। বাকি তিনটিই প্রতিটি row এর জন্য কলাম থেকে কিছু একটা হিসাব করে।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার কুয়েরি কীভাবে চলবে - কোন index, কোন join order, কোন algorithm - তা ঠিক করে ডেটাবেসের **optimiser**। এটি খুবই
চালাক, কিন্তু আপনার SQL যে পথগুলো খোলা রাখে কেবল সেগুলোর মধ্য থেকেই বেছে নিতে পারে। index করা কলামের চারপাশে একটিমাত্র
ফাংশন কল, একটি অপ্রয়োজনীয় `DISTINCT`, কিংবা অ্যাপ্লিকেশন কোডের এমন একটি লুপ যা হাজারটা ছোট কুয়েরি পাঠায় - এর যেকোনোটি
5 millisecond আর 5 second এর পার্থক্য গড়ে দিতে পারে। performance এর কাজ শুরু হয় **এমন কুয়েরি লেখা দিয়ে যাতে optimiser
সাহায্য করতে পারে**, এবং প্রতিটি পরিবর্তন plan দিয়ে প্রমাণ করা দিয়ে।

## সহজ ব্যাখ্যা

বাস্তব জগতের বেশিরভাগ উন্নতি আসে পাঁচটি অভ্যাস থেকে:

1. **Sargable predicate** ("Search ARGument ABLE")। কলামটিকে সরাসরি একটি মানের সাথে তুলনা করুন:
   `hire_date >= '2022-01-01'`, `strftime('%Y', hire_date) = '2022'` নয়। কলামের উপর ফাংশন দিলে সেটি index এর
   চোখের আড়ালে চলে যায়।
2. **আছে কি না জানতে চাইলে EXISTS ব্যবহার করুন।** "যেসব customer এর অন্তত একটি order আছে" হলো একটি semi-join; join
   করে `DISTINCT` দিলে আগে row বহুগুণ হয়, তারপর sort করে সেগুলো ফেলে দিতে হয়।
3. **যে কলামগুলো দরকার শুধু সেগুলোই select করুন।** `SELECT *` প্রতিটি কলাম নেটওয়ার্কের উপর দিয়ে টেনে আনে এবং
   covering index কাজে লাগতে দেয় না।
4. **N+1 এড়িয়ে চলুন।** 50টি row আনার একটি কুয়েরি আর তার পরে 50টি কুয়েরি মানে 51টি round trip। একটি join বা একটি
   `IN (...)` কুয়েরি ব্যবহার করুন।
5. **OFFSET নয়, key ধরে পেজ ভাগ করুন।** `WHERE id > :last_id ORDER BY id LIMIT 20` প্রতিটি পেজে একই খরচে চলে।

```text
  Non-sargable                           Sargable
  strftime('%Y-%m', ordered_at)='2025-03'   ordered_at >= '2025-03-01'
                                            AND ordered_at <  '2025-04-01'
  প্রতি row: হিসাব করো, তুলনা করো             B-tree: 2025-03-01 এ লাফ দাও,
  [x][x][x][x][x][x][x][x][x][x]            2025-04-01 পর্যন্ত পড়ো, থামো
   SCAN (সব পড়ে)                            [ ][ ][ ][x][x][x][ ][ ][ ]
                                             SEARCH (3টি পড়ে)
```

## বাস্তব জীবনের উপমা

একজন লাইব্রেরিয়ান প্রকাশের তারিখ অনুযায়ী কার্ড সাজিয়ে রাখেন। "1 March থেকে 31 March এর মধ্যে প্রকাশিত বই" চাইলে তিনি
পরপর সাজানো এক গোছা কার্ড টেনে বের করতে পারেন। কিন্তু "যেসব বইয়ের প্রকাশের মাস রোমান সংখ্যায় লিখলে III হয়" চাইলে তাকে
প্রতিটি কার্ড বের করে, তারিখ রূপান্তর করে মিলিয়ে দেখতে হয় - উত্তর একই, পরিশ্রম একশ গুণ। আপনার SQL হলো সেই প্রশ্ন;
sargable predicate হলো প্রশ্নের সেই রূপ যার উত্তর লাইব্রেরিয়ান তার সাজানো ড্রয়ার থেকেই দিতে পারেন।

## কোড উদাহরণ

একই index এর উপর non-sargable বনাম sargable - দুটি plan মিলিয়ে দেখুন:

```sql dataset=shop
CREATE INDEX idx_orders_ordered_at ON orders(ordered_at);

EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE strftime('%Y-%m', ordered_at) = '2025-03';

EXPLAIN QUERY PLAN
SELECT id FROM orders
WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';

SELECT id, ordered_at FROM orders
WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';
```

অস্তিত্ব যাচাই: join সহ DISTINCT বনাম EXISTS (ফলাফল একই, বড় টেবিলে কাজ কম):

```sql dataset=shop
SELECT DISTINCT c.name
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'DELIVERED';

SELECT c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customer_id = c.id AND o.status = 'DELIVERED');
```

Keyset pagination - employee দের পেজ 2, প্রতি পেজে 5 জন, পেজ 1 এ শেষ দেখা id এর পর থেকে:

```sql dataset=hr
SELECT id, first_name, last_name
FROM employees
WHERE id > 5          -- last id of the previous page
ORDER BY id
LIMIT 5;
```

একই যাচাই অন্য ডেটাবেসে কেমন দেখায় (এখানে চালানো যাবে না):

```sql norun
-- Oracle 19c / 23ai
EXPLAIN PLAN FOR
  SELECT id FROM orders WHERE ordered_at >= DATE '2025-03-01' AND ordered_at < DATE '2025-04-01';
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);
-- after really running the query, with actual row counts:
SELECT /*+ GATHER_PLAN_STATISTICS */ id FROM orders WHERE ...;
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST'));

-- PostgreSQL 16 / 17: runs the query and shows estimated AND actual rows and time
EXPLAIN (ANALYZE, BUFFERS)
  SELECT id FROM orders WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';
```

## ধাপে ধাপে বিশ্লেষণ

1. `ordered_at` এর index প্রতিটি order এর তারিখ সাজানো অবস্থায় রাখে।
2. প্রথম plan দেখায় একটি **scan** (এখানে ছোট index টিরই, কারণ এতে `id` আছে): তুলনা করার আগে SQLite কে প্রতিটি
   entry এর জন্য `strftime` হিসাব করতে হয়।
3. দ্বিতীয় plan দেখায় `SEARCH ... (ordered_at>? AND ordered_at<?)`: SQLite প্রথম March এর মানে লাফ দিয়ে যায় এবং
   শেষেরটির পর থেমে যায়। দশ লাখ row এর টেবিলে এটাই দশ লাখ entry পড়া আর কয়েক ডজন পড়ার পার্থক্য।
4. half-open range `>= '2025-03-01' AND < '2025-04-01'` হলো `BETWEEN '2025-03-01' AND '2025-03-31'` এর চেয়ে নিরাপদ,
   কারণ পরেরটিতে `2025-03-31 18:00:00` বাদ পড়ে যেত - ওই text টি `'2025-03-31'` এর চেয়ে বড়।
5. অস্তিত্ব যাচাইয়ের দুটি কুয়েরিই একই ছয়টি নাম ফেরত দেয়। `EXISTS` প্রতি customer এর প্রথম delivered order পেলেই
   থামে; `DISTINCT` সংস্করণটি আগে সব জোড়া তৈরি করে, তারপর ডুপ্লিকেট সরায়।
6. keyset কুয়েরিটি primary key ব্যবহার করে id 5 এর ঠিক পর থেকে শুরু করে। অ্যাপ্লিকেশন পেজ নম্বরের বদলে প্রতিটি পেজের
   শেষ id মনে রাখে।
7. Oracle এর `DBMS_XPLAN.DISPLAY` দেখায় **আনুমানিক** plan; `ALLSTATS LAST` সহ `DISPLAY_CURSOR` দেখায় আসলে কী
   ঘটেছে। PostgreSQL এর `EXPLAIN ANALYZE` statement টি সত্যিই চালায়, তাই ডেটা বদলায় এমন statement কে একটি
   transaction এ মুড়ে পরে roll back করুন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা একটি ধীর predicate ঠিক করেছি। এবার ঠিক করব একটি ধীর *প্রোগ্রাম*: এমন একটি পেজ যা March এর প্রতিটি
order কে customer এর নামসহ দেখায়। প্রথম সংস্করণ প্রতিটি order এর জন্য আলাদা কুয়েরি পাঠায় (N+1); দ্বিতীয়টি পাঠায় একটিমাত্র
join। statement গুলো SQLite কে দিয়েই গোনাব, যাতে পার্থক্যটা আন্দাজ না করে নিজের চোখে দেখতে পান।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_at TEXT);
    INSERT INTO customers VALUES (1, 'Arif'), (2, 'Bristy'), (3, 'Chandni');
    INSERT INTO orders VALUES (1, 1, '2025-03-01'), (2, 2, '2025-03-02'),
                              (3, 1, '2025-03-05'), (4, 3, '2025-03-09');
""")
log = []
db.set_trace_callback(log.append)          # called once for every SQL statement

# N+1: one query for the list, then one more for every row
slow = []
for order_id, cid in db.execute("SELECT id, customer_id FROM orders ORDER BY id").fetchall():
    name = db.execute("SELECT name FROM customers WHERE id = ?", (cid,)).fetchone()[0]
    slow.append((order_id, name))
print("N+1 version :", len(log), "queries")

log.clear()
fast = db.execute("""SELECT o.id, c.name FROM orders o
                     JOIN customers c ON c.id = o.customer_id ORDER BY o.id""").fetchall()
print("join version:", len(log), "queries")
print("same result :", slow == fast)
```

এখানে নতুন যা আছে:

* `set_trace_callback` প্রোগ্রামের পাঠানো প্রতিটি statement রেকর্ড করে। সময় মাপার চেয়ে কুয়েরি গোনা অনেক সময় সমস্যা
  খোঁজার দ্রুততর উপায়।
* লুপটি দেখতে নিরীহ, কিন্তু ডেটা বাড়লে এর খরচও বাড়ে: 4টি order মানে 5টি কুয়েরি, 4,000টি order মানে 4,001টি।
* প্রতিটি আলাদা কুয়েরি দ্রুত এবং primary key ব্যবহার করে, তাই কোনো slow-query log এ এগুলো ধরা পড়বে না। আসল খরচ হলো
  ডেটাবেস সার্ভারে যাতায়াতের সংখ্যা।
* join টি একটি statement এই হুবহু একই জোড়াগুলো ফেরত দেয়। আউটপুট হলো `N+1 version : 5 queries`,
  `join version: 1 queries` এবং `same result : True`।

## সাধারণ ভুলগুলো

* **না মেপে optimise করা।** আগে plan ও সময় টুকে রাখুন, একটি জিনিস বদলান, আবার মাপুন।
* **index করা কলামের উপর ফাংশন ও হিসাব** (`upper(email) = ...`, `salary * 12 > ...`)। হিসাবটি মানের দিকে সরান
  (`salary > 100000 / 12`) অথবা একটি expression index তৈরি করুন।
* **Implicit type conversion।** Oracle এ একটি `VARCHAR2` কলামকে সংখ্যার সাথে তুলনা করলে কলামটি রূপান্তরিত হয় এবং তার
  index অকেজো হয়ে যায়।
* **ভিন্ন ভিন্ন কলামের মধ্যে `OR`** index ব্যবহার আটকাতে পারে; কখনো কখনো দুটি sargable কুয়েরির `UNION ALL` বেশি দ্রুত।
* **শুরুতে wildcard দেওয়া `LIKE '%term'`** - এক্ষেত্রে full-text search ভেবে দেখুন।
* **ORM এর ভেতরে লুকানো N+1।** Hibernate বা Django এর lazy loading প্রতি row তে একটি কুয়েরি চালায়; fetch join,
  `select_related` বা `prefetch_related` ব্যবহার করুন।
* **ছোট টেস্ট ডেটায় ভরসা করা।** 16টি row তে সব plan-ই দ্রুত। বাস্তবসম্মত পরিমাণ ডেটা দিয়ে টেস্ট করুন।

## নিজে চেষ্টা করুন

`hr` ডেটাসেটে তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL Playground-এ লিখুন, রান করুন এবং মিলিয়ে দেখুন।

1. **Sargable গণনা।** `hire_date` এর উপর কোনো ফাংশন ছাড়াই গুনুন 1 January 2023 বা তার পরে কয়জন নিয়োগ পেয়েছেন।
   *প্রত্যাশিত:* `5`।
2. **EXISTS।** যেসব department এ অন্তত একজন employee এর বেতন 150000 এর বেশি, নাম অনুযায়ী সাজিয়ে সেগুলোর নাম দেখান।
   *প্রত্যাশিত:* `Data`, `Engineering`, `Executive`।
3. **পরের পেজ।** keyset pagination দিয়ে id 10 এর পরের 3 জন employee (id ও first name) দেখান।
   *প্রত্যাশিত:* `11 Arnob`, `12 Lubna`, `13 Shuvo`।

প্রতিটি অনুশীলনের পর কুয়েরির সামনে `EXPLAIN QUERY PLAN` বসান এবং এক বাক্যে বলুন কেন এটি `SCAN` বা `SEARCH` দেখাচ্ছে।

## ছোট অ্যাসাইনমেন্ট

`hr` ডেটাসেটে "2022 সালে নিয়োগ পাওয়া employee" কুয়েরিটি দুইভাবে লিখুন: একবার `strftime('%Y', hire_date) = '2022'`
দিয়ে, আরেকবার একটি sargable range দিয়ে। `hire_date` এর উপর একটি index তৈরি করুন, `EXPLAIN QUERY PLAN` দিয়ে দুটি plan
তুলনা করুন, এবং পার্থক্যটা তিন বাক্যে ব্যাখ্যা করুন। তারপর "যেসব department এ অন্তত একজন employee 150000 এর বেশি আয়
করেন" কুয়েরিটি `EXISTS` দিয়ে নতুন করে লিখুন।

## সারসংক্ষেপ

* optimiser কে সাহায্য করুন: কলাম সরাসরি তুলনা করুন (sargable), অস্তিত্ব জানতে `EXISTS` ব্যবহার করুন, শুধু দরকারি কলাম
  select করুন।
* N+1 ঠিক করুন join বা `IN` লিস্ট দিয়ে, আর বড় offset এর বদলে key দিয়ে পেজ ভাগ করুন।
* প্রতিটি পরিবর্তন plan দিয়ে প্রমাণ করুন: `EXPLAIN QUERY PLAN` (SQLite), `EXPLAIN PLAN` + `DBMS_XPLAN` (Oracle),
  `EXPLAIN ANALYZE` (PostgreSQL)।
* এরপর: গভীরভাবে **execution plan** - optimiser যা বেছে নিল তার প্রতিটি লাইন পড়া।
