---
title: Index - ডেটাবেস কীভাবে দ্রুত row খুঁজে পায়
objectives:
  - B-tree index কী এবং কেন এটি full scan-কে দ্রুত খোঁজায় পরিণত করে তা ব্যাখ্যা করা।
  - index তৈরি করা এবং EXPLAIN QUERY PLAN দিয়ে প্রমাণ করা যে কুয়েরি সেটি ব্যবহার করছে।
  - leftmost-prefix নিয়ম ব্যবহার করে composite index-এর column-ক্রম বেছে নেওয়া।
  - covering index চিনতে পারা এবং index লেখা ও স্টোরেজে কী খরচ যোগ করে তা বোঝা।
quiz:
  - question: EXPLAIN QUERY PLAN-এর ফলাফলে SCAN employees আর SEARCH employees USING INDEX ...-এর পার্থক্য কী?
    options:
      - "SCAN টেবিলের প্রতিটি row পড়ে; SEARCH একটি index দিয়ে সরাসরি মিলে যাওয়া row-তে লাফ দেয়"
      - "SCAN সব সময় SEARCH-এর চেয়ে দ্রুত"
      - "SEARCH মানে কুয়েরি কোনো row ফেরত দেয়নি"
      - "কোনো পার্থক্য নেই; একই কাজের দুটি নাম"
    explanation: scan পুরো টেবিল ঘুরে দেখে। search একটি index (বা primary key) ব্যবহার করে শুধু সেই row-গুলোতে যায় যেগুলো মিলতে পারে।
  - question: "orders(customer_id, ordered_at)-এর ওপর একটি index আছে। কোন WHERE clause এটিকে দিয়ে search করতে পারবে না?"
    options:
      - "WHERE customer_id = 3"
      - "WHERE customer_id = 3 AND ordered_at >= '2025-06-01'"
      - "WHERE ordered_at >= '2025-06-01'"
      - "WHERE customer_id IN (1, 2)"
    explanation: composite index প্রথমে তার প্রথম column অনুসারে সাজানো থাকে, যেমন ফোন বুক আগে পদবি ও পরে নাম অনুসারে সাজানো। সবচেয়ে বাঁয়ের column-এ শর্ত না থাকলে ডেটাবেস সরাসরি ভেতরে লাফ দিতে পারে না।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: UNIQUE constraint নিজে থেকে একটি index তৈরি করে (sqlite_autoindex_t_1), আর আমরা তৈরি করেছি idx_t_city। INTEGER PRIMARY KEY নিজেই rowid, তার আলাদা index লাগে না।
  - question: প্রতিটি column-এ index দিলেই তো হয়, দিই না কেন?
    options:
      - "SQLite টেবিলপ্রতি একটি মাত্র index রাখতে দেয়"
      - "প্রতিটি INSERT, UPDATE ও DELETE-এ প্রতিটি index হালনাগাদ করতে হয় এবং তা ডিস্ক ও মেমরি খায়, তাই অকেজো index লেখাকে ধীর করে"
      - "index SELECT কুয়েরিকে ধীর করে"
      - "index এক দিন পর নিজে থেকে মুছে যায়"
    explanation: index হলো ডেটার সাজানো কপি। যে পড়াগুলো এটি ব্যবহার করে সেগুলো দ্রুত হয়, আর প্রতিটি লেখায় সময় ও জায়গার খরচ হয়।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: index-এ আছে column a ও rowid (id), তাই প্রথম কুয়েরির উত্তর শুধু index থেকেই আসে। দ্বিতীয়টির b-ও লাগে, যা কেবল টেবিলে আছে, তাই index ব্যবহার হলেও সেটি covering নয়।
  - question: "একটি স্ক্রিন চালায় WHERE customer_id = 1 ORDER BY ordered_at DESC। (customer_id, ordered_at)-এর index কেন ORDER BY-তেও সাহায্য করতে পারে?"
    options:
      - "column যা-ই হোক, index সব সময় প্রতিটি ফলাফল sort করে"
      - "একটি customer_id-র ভেতরে index-এর এন্ট্রিগুলো আগে থেকেই ordered_at ক্রমে থাকে, তাই আলাদা sort লাগে না"
      - "index থাকলে ORDER BY উপেক্ষা করা হয়"
      - "index টেবিলের row-এর ক্রম বদলে দেয়"
    explanation: composite index প্রথমে customer_id ও পরে ordered_at অনুসারে সাজানো। একজন গ্রাহকের কাছে লাফ দেওয়ার পর ডেটাবেস sort ছাড়াই এন্ট্রিগুলো উল্টো দিকে পড়ে নতুনটি আগে দিতে পারে।
---

## কেন এটা গুরুত্বপূর্ণ

দশটি row থাকলে সব কুয়েরিই দ্রুত। এক কোটি row থাকলে সেই একই কুয়েরি এক সেকেন্ড বা এক মিনিট নিতে পারে, আর তা নির্ভর করে
একটি বিষয়ের ওপর: ডেটাবেসকে **প্রতিটি row** পড়তে হচ্ছে, নাকি সে দরকারি row-তে **লাফ** দিতে পারছে। ডেভেলপারের হাতে
performance বাড়ানোর সবচেয়ে শক্তিশালী একক হাতিয়ার index, আর "অ্যাপ স্লো হয়ে গেছে" টিকিটের বেশিরভাগের পেছনে থাকে
অনুপস্থিত বা ভুল index। এর দামটাও জানতে হবে, কারণ প্রতিটি index লেখাকে ধীর করে।

## সহজ ব্যাখ্যা

index না থাকলে `last_name = 'Roy'` খুঁজতে টেবিলটি প্রথম row থেকে শেষ পর্যন্ত পড়তে হয় - একে বলে **full table scan**।
**index** হলো আলাদা, সাজানো একটি কাঠামো, যা index করা column(গুলো) এবং পূর্ণ row-এর দিকে একটি pointer (SQLite-এ rowid,
Oracle-এ ROWID, PostgreSQL-এ ctid) রাখে। সাজানো থাকায় ডেটাবেস **B-tree** ব্যবহার করে লাখ লাখ এন্ট্রির মধ্যেও কয়েক ধাপেই
একটি মান খুঁজে পায়।

```text
                         last_name-এর ওপর B-tree index
                        +----------------------+
                        |   [ Hossain | Paul ]  |          root: 1 page
                        +----------------------+
               /                  |                 \
   +-----------------+  +------------------+  +-----------------+
   | Ahmed Ara Das   |  | Islam Kabir Karim |  | Rahman Roy ...  |   leaves: সাজানো key
   | Fatema Hasan    |  | Mia Nahar         |  | Sarker Uddin    |   + rowid pointer
   +-----------------+  +------------------+  +-----------------+
                                                     |
                                                     v  rowid 5
                                           employees টেবিলের row: Tushar Roy ...
```

দশ লাখ row-এর B-tree মাত্র 3-4 স্তর গভীর, তাই একটি lookup সব page-এর বদলে কয়েকটি page ছোঁয়।

গুরুত্বপূর্ণ শব্দগুলো:

* **Composite index** - কয়েকটি column-এর ওপর index, প্রথমে প্রথমটি, তারপর দ্বিতীয়টি অনুসারে সাজানো।
* **Leftmost prefix** - `(a, b, c)`-এর composite index সাহায্য করে `a`, বা `a, b`, বা `a, b, c`-এর শর্তে, কিন্তু একা `b`-তে
  নয়।
* **Covering index** - কুয়েরির দরকারি প্রতিটি column যে index-এ আছে, ফলে টেবিল পড়তেই হয় না।
* **Selectivity** - একটি মান কত কম row-এর সাথে মেলে। `gender`-এ (দুটি মান) index খুব কমই কাজে আসে; `email`-এ (unique) index
  সব সময় কাজে আসে।

## বাস্তব জীবনের উপমা

পাঠ্যবইয়ের শেষের index-এ বিষয়গুলো বর্ণানুক্রমে পৃষ্ঠা নম্বরসহ থাকে। "normalisation" খুঁজতে আপনি 600 পৃষ্ঠা পড়েন না - index
খুলে কয়েক সেকেন্ডে শব্দটি পান এবং 312 পৃষ্ঠায় চলে যান। সেটাই SEARCH। পুরো বই পড়া হলো SCAN। composite index হলো পদবি ও পরে
নাম অনুসারে সাজানো ফোন বুক: "Roy, Tushar" খোঁজা সহজ, কিন্তু "যাদের নাম Tushar সবাই" খোঁজা অসম্ভব। আর প্রকাশক যখনই একটি
অধ্যায় যোগ করেন, শেষের index-ও হালনাগাদ করতে হয় - সেটাই লেখার খরচ।

## কোড উদাহরণ

আগে ও পরে: একই কুয়েরি, প্রথমে index ছাড়া, তারপর index সহ।

```sql dataset=hr
EXPLAIN QUERY PLAN
SELECT first_name, salary FROM employees WHERE last_name = 'Roy';

CREATE INDEX idx_employees_last_name ON employees(last_name);

EXPLAIN QUERY PLAN
SELECT first_name, salary FROM employees WHERE last_name = 'Roy';

SELECT first_name, salary FROM employees WHERE last_name = 'Roy';
```

composite index ও leftmost-prefix নিয়ম, সাথে একটি covering index:

```sql dataset=shop
CREATE INDEX idx_orders_customer_date ON orders(customer_id, ordered_at);

-- uses the index: condition on the first column
EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE customer_id = 1 AND ordered_at >= '2025-03-01';

-- cannot search the index: the first column is missing
EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE ordered_at >= '2025-03-01';
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম plan বলে `SCAN employees`: SQLite প্রতিটি row পড়ে প্রতিটিতে `last_name = 'Roy'` পরীক্ষা করে।
2. `CREATE INDEX idx_employees_last_name ON employees(last_name)` rowid-সহ last name-গুলোর একটি সাজানো B-tree বানায়।
   index-এর নাম `idx_<table>_<columns>` রাখুন, যাতে উদ্দেশ্য স্পষ্ট হয়।
3. দ্বিতীয় plan বলে `SEARCH employees USING INDEX idx_employees_last_name (last_name=?)`: SQLite tree ধরে "Roy"-তে পৌঁছে শুধু
   মিলে যাওয়া row-গুলো আনে। `?` মানে "একটি মান", আপনার লেখা কোনো bind variable নয়।
4. ফলাফল হুবহু একই। index কখনো বদলায় না কুয়েরি *কী* ফেরত দেয়, শুধু *কত দ্রুত* দেয়।
5. shop উদাহরণে composite index সাজানো `customer_id`, তারপর `ordered_at` অনুসারে। প্রথম কুয়েরি দুটিতেই শর্ত দেয়, তাই plan
   দেখায় `SEARCH ... (customer_id=? AND ordered_at>?)`। index-এ rowid (`id`)-ও আছে, তাই SQLite জানায় **covering index** -
   টেবিলটি ছোঁয়ারই দরকার হয় না।
6. দ্বিতীয় কুয়েরিতে `customer_id`-র কোনো শর্ত নেই। SQLite index-এ লাফ দিতে পারে না; scan করে (টেবিলের বদলে ছোট index-টি scan
   করতে পারে, তবু সেটা scan-ই)।
7. primary key ও `UNIQUE` constraint-এ index নিজে থেকেই হয়। **foreign key-তে হয় না** - SQLite, Oracle ও PostgreSQL-এ সেই
   index আপনাকেই বানাতে হয়।

Oracle ও PostgreSQL একই ধারণা ব্যবহার করে: `CREATE INDEX emp_last_name_ix ON employees(last_name);`, আর তাদের plan-এ SQLite-এর
`SEARCH`-এর জায়গায় দেখায় `INDEX RANGE SCAN` (Oracle) বা `Index Scan using ...` (PostgreSQL)।

## আরেকটি উদাহরণ

একটি দোকানের দুটি স্ক্রিন ধীর। প্রথমটি একজন গ্রাহকের অর্ডার ইতিহাস দেখায়, **নতুনটি আগে**। দ্বিতীয়টি **বড়-ছোট হাতের অক্ষর
উপেক্ষা করে** নাম দিয়ে গ্রাহক খোঁজে। দুটিই ঠিক করা যায়, তবে সাধারণ এক column-এর index দিয়ে নয়।

```sql dataset=shop
-- Screen 1: filter AND sort
EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at DESC;

CREATE INDEX idx_orders_customer_date ON orders(customer_id, ordered_at);

EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at DESC;

-- Screen 2: a function on the column needs an index on the same expression
EXPLAIN QUERY PLAN
SELECT id, name FROM customers WHERE lower(name) = 'eva rahman';

CREATE INDEX idx_customers_lower_name ON customers(lower(name));

EXPLAIN QUERY PLAN
SELECT id, name FROM customers WHERE lower(name) = 'eva rahman';

SELECT id, name FROM customers WHERE lower(name) = 'eva rahman';
```

এখানে নতুন যা আছে:

* প্রথম plan-এ দুটি ধাপ: `SCAN orders` ও `USE TEMP B-TREE FOR ORDER BY`, যার মানে "আমি সব পড়েছি, তারপর নিজে sort করেছি"।
* composite index বানানোর পর plan হলো একটিমাত্র `SEARCH orders USING INDEX idx_orders_customer_date`। sort ধাপটি উধাও, কারণ
  index আগে থেকেই একজন গ্রাহকের অর্ডার তারিখের ক্রমে রাখে।
* `lower(name) = ...` শুরু হয় `SCAN customers` দিয়ে। **expression index** `lower(name)`-এর ফলাফল সংরক্ষণ করে, তাই plan হয়ে
  যায় `SEARCH`। কুয়েরিকে index-এর মতো হুবহু একই expression ব্যবহার করতে হবে।
* শেষ কুয়েরি ফেরত দেয় `5`, `Eva Rahman` - index থাক বা না থাক, উত্তর একই।

## সাধারণ ভুলগুলো

* **না মেপেই index দেওয়া।** আগে ধীর কুয়েরির plan দেখুন; তারপর সেই index যোগ করুন যা plan-টি বদলায়।
* **composite index-এ ভুল column-ক্রম।** `=` দিয়ে ব্যবহৃত column আগে, range column (`>=`, `BETWEEN`) শেষে রাখুন।
* **index করা column-কে ফাংশনে মোড়ানো।** `WHERE upper(last_name) = 'ROY'` `last_name`-এর index ব্যবহার করতে পারে না। কাঁচা
  column তুলনা করুন, অথবা expression / function-based index বানান।
* **শুরুতে wildcard।** `LIKE '%son'` B-tree-তে search করতে পারে না; `LIKE 'Ro%'` নীতিগতভাবে পারে (SQLite-এ এর জন্য
  case-sensitive LIKE বা `COLLATE NOCASE` index লাগে)।
* **foreign key-র index ভুলে যাওয়া।** join ও parent delete তখন child টেবিলের full scan হয়ে যায়।
* **বেশি লেখা হয় এমন টেবিলে অতিরিক্ত index।** প্রতিটি insert প্রতিটি index হালনাগাদ করে। যে index কেউ ব্যবহার করে না তা drop
  করুন।
* **কম selectivity-র column-এ index।** পাঁচটি মানের `status`-এ index খুব কমই scan-কে হারায়।

## নিজে চেষ্টা করুন

`hr` ডেটাসেটে তিনটি অনুশীলন। প্রতিটি কুয়েরির আগে `EXPLAIN QUERY PLAN` লিখুন।

1. **SCAN থেকে SEARCH।** `SELECT * FROM employees WHERE department_id = 2`-এর plan দেখুন, `department_id`-তে index বানান,
   আবার দেখুন। *প্রত্যাশিত:* প্রথমে `SCAN employees`, পরে আপনার index-এর নামসহ `SEARCH employees USING INDEX`।
2. **যে index আগে থেকেই আছে।** কিছু না বানিয়েই `WHERE email = 'tushar@corp.example'`-এর plan দেখুন। *প্রত্যাশিত:*
   `sqlite_autoindex_employees_1` (`UNIQUE`-এর পেছনের index) দিয়ে একটি `SEARCH`।
3. **leftmost prefix।** `SELECT * FROM assignments WHERE employee_id = 5`-কে `WHERE project_id = 2`-এর সাথে তুলনা করুন, তারপর
   ধীরটি ঠিক করুন। *প্রত্যাশিত:* primary key-র কল্যাণে প্রথমটি `SEARCH`; `project_id`-তে index না বানানো পর্যন্ত দ্বিতীয়টি
   `SCAN`।

সব সময় আগে ও পরে plan পড়ুন। যে index plan বদলায় না তা কেবলই বাড়তি খরচ।

## ছোট অ্যাসাইনমেন্ট

school ডেটাসেটে "কোর্স 9-এর সব enrolment" (`SELECT * FROM enrollments WHERE course_id = 9`)-এর জন্য `EXPLAIN QUERY PLAN`
চালান। plan-টি টুকে রাখুন। যে index সাহায্য করবে মনে করেন তা বানান, আবার plan চালান এবং পরিবর্তনটি লিখুন। তারপর
`WHERE student_id = 4` চেষ্টা করুন - আপনার নতুন index ছাড়াই এটি আগে থেকে SEARCH কেন? (ইঙ্গিত: টেবিলের primary key দেখুন।)

## সারসংক্ষেপ

* index হলো কিছু column-এর সাজানো কপি, সাথে row-এর দিকে pointer, B-tree আকারে সংরক্ষিত।
* `EXPLAIN QUERY PLAN` দেখায় `SCAN` (প্রতিটি row) বা `SEARCH ... USING INDEX` (মিলে লাফ)।
* composite index leftmost-prefix নিয়ম মানে; covering index টেবিল পড়া এড়ায়।
* primary key ও UNIQUE-এ index নিজে থেকে হয়, foreign key-তে হয় না।
* index পড়া দ্রুত করে, লেখা ধীর করে - ভেবেচিন্তে যোগ করুন।
* এরপর: **transaction**, যা কোনো কিছু ব্যর্থ হলেও কয়েকটি পরিবর্তনকে সামঞ্জস্যপূর্ণ রাখে।
