---
title: জাভা ডেভেলপারদের জন্য SQL
objectives:
  - WHERE, ORDER BY ও LIMIT সহ SELECT query লেখা।
  - INNER JOIN ও LEFT JOIN দিয়ে টেবিল একত্র করা।
  - GROUP BY, aggregate ফাংশন ও HAVING দিয়ে ডেটা সারাংশ করা।
  - NULL সঠিকভাবে সামলানো এবং query-র ফলাফল কীভাবে জাভা অবজেক্টে map হয় তা ভাবা।
quiz:
  - question: কোন clause aggregation-এর পরে group বাছাই (filter) করে?
    options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"]
    explanation: WHERE group করার আগে row বাছাই করে; HAVING GROUP BY থেকে পাওয়া group বাছাই করে।
  - question: "`WHERE email = NULL` কোনো row রিটার্ন করে না কেন?"
    options:
      - "SQLite NULL সমর্থন করে না"
      - "NULL-এর সাথে যেকোনো তুলনার ফল unknown, true নয়; IS NULL ব্যবহার করুন"
      - "email একটি TEXT কলাম"
      - "NULL ছোট হাতের অক্ষরে লিখতে হয়"
    explanation: NULL মানে "অজানা"। NULL = NULL-ও unknown, তাই row-টি ফেরত আসে না। IS NULL / IS NOT NULL ব্যবহার করুন।
  - question: আপনি প্রতিটি department চান, যেগুলোতে কোনো কর্মী নেই সেগুলোও। কোন join?
    options: ["INNER JOIN employees", "LEFT JOIN employees", "CROSS JOIN employees", "কোনো join সম্ভব নয়"]
    explanation: LEFT JOIN বাম টেবিলের প্রতিটি row রাখে এবং ডান পাশে মিল না থাকলে NULL দিয়ে ভরে।
  - question: "school dataset-এ এই query কী রিটার্ন করে? SELECT COUNT(*) FROM students WHERE email IS NULL;"
    explanation: সাতজন শিক্ষার্থীর (id 3, 6, 8, 11, 14, 17 ও 20) কোনো ইমেইল নথিতে নেই।
  - question: "200,000 order পাতায় পাতায় দেখানো query-র filter ও limit কোথায় করা উচিত?"
    options:
      - "সব row জাভার একটি List-এ load করে subList ব্যবহার করে"
      - "SQL-এ WHERE, ORDER BY ও LIMIT/OFFSET (বা keyset pagination) দিয়ে"
      - "ব্রাউজারে জাভাস্ক্রিপ্ট দিয়ে"
      - "কিছু যায় আসে না"
    explanation: ডেটাবেস index ব্যবহার করতে পারে এবং শুধু দরকারি row পাঠাতে পারে। সবকিছু জাভায় load করলে memory, CPU ও network অপচয় হয়।
  - question: "shop dataset-এ এই query কোন একটি সংখ্যা রিটার্ন করে? SELECT COUNT(*) - COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;"
    explanation: COUNT(*) join হওয়া প্রতিটি row গোনে, আর COUNT(o.id) যেসব row-তে order-এর দিকটি NULL সেগুলো বাদ দেয়। পার্থক্যটি হলো কোনো order নেই এমন গ্রাহকের সংখ্যা, এখানে শুধু Jamil Ahmed।
  - question: একটি রিপোর্টে প্রতিটি গ্রাহক ও তাঁর PAID order-এর সংখ্যা দেখাতে হবে, শূন্য হলেও। order-এর status-এর শর্তটি কোথায় থাকবে?
    options:
      - "LEFT JOIN-এর পরে WHERE-এ"
      - "LEFT JOIN-এর ON clause-এ"
      - "ORDER BY-তে"
      - "এক query-তে এটা করা যায় না"
    explanation: ON-এর শর্ত শুধু ঠিক করে কোন order মিলবে, তাই যাদের মিল নেই সেই গ্রাহকেরা NULL সহ থেকে যান। একই শর্ত WHERE-এ দিলে পরে সেই row-গুলো বাদ পড়ে যায়।
exercise:
  prompt: >
    প্রতিটি জাভা ডেভেলপার একদিন না একদিন memory-তে GROUP BY নতুন করে বানান - আমরা ইচ্ছা করেই সেটা করি। ইনপুটের প্রতিটি
    লাইন `city score`। বর্ণানুক্রমে প্রতিটি শহরের জন্য একটি লাইন `city=count:average` আকারে প্রিন্ট করুন, average এক
    দশমিক ঘর পর্যন্ত - অর্থাৎ `SELECT city, COUNT(*), ROUND(AVG(score), 1) FROM ... GROUP BY city ORDER BY city` এর
    সমান।
  hint: "একটি TreeMap<String, List<Integer>> (অথবা count ও sum-এর জন্য দুটি map) ব্যবহার করুন। সব পড়া শেষে String.format(\"%s=%d:%.1f\", ...) দিয়ে প্রিন্ট করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

জাভা ডেভেলপাররা প্রতি সপ্তাহেই SQL লেখেন, JPA ব্যবহার করা প্রজেক্টেও: রিপোর্টের জন্য, performance ঠিক করতে, migration-এ,
"API ভুল যোগফল দিচ্ছে কেন?" ডিবাগ করতে। যে query ডেটাবেসেই filter ও aggregate করে, সেটি 5টি row ফেরত দেয়; নইলে
500,000 row জাভায় এনে লুপে filter করতে হতো। backend পদের ইন্টারভিউতে প্রায় সবসময়ই একটি SQL প্রশ্ন থাকে - সাধারণত
GROUP BY সহ একটি JOIN - আর আপনার log-এ Hibernate-এর বানানো SQL আপনাকেই পড়তে হবে। ভালো SQL আপনাকে ভালো জাভা ডেভেলপার
বানায়।

## সহজ ব্যাখ্যা

একটি relational ডেটাবেস ডেটা রাখে row আর column-এর **টেবিলে**। টেবিলগুলো **key** দিয়ে যুক্ত: primary key (`id`) একটি
row চেনায়, আর foreign key (`department_id`) অন্য টেবিলের একটি row-এর দিকে নির্দেশ করে।

যে ক্রমে লেখেন, সেই ক্রমে একটি query-র গঠন:

```sql norun
SELECT   columns or expressions        -- what to return
FROM     table                          -- where from
JOIN     other_table ON condition       -- combine tables
WHERE    row condition                  -- filter rows
GROUP BY column                         -- make groups
HAVING   group condition                -- filter groups
ORDER BY column [DESC]                  -- sort
LIMIT    n;                             -- keep the first n
```

ডেটাবেস আসলে এটি মোটামুটি FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT ক্রমে হিসাব করে -
এজন্যই WHERE-এ SELECT-এর alias ব্যবহার করা যায় না।

* **INNER JOIN** শুধু দুই পাশেই মিল থাকা row রাখে; **LEFT JOIN** বাম পাশের প্রতিটি row রাখে এবং ডানের অনুপস্থিত কলাম
  `NULL` দিয়ে ভরে।
* **Aggregate**: `COUNT(*)`, `COUNT(col)` (NULL বাদ দেয়), `SUM`, `AVG`, `MIN`, `MAX`।
* **NULL** মানে "অজানা"। `IS NULL` দিয়ে পরীক্ষা করুন, `COALESCE(col, default)` দিয়ে বদলে দিন।

জাভা ডেভেলপারের কাছে প্রতিটি ফলাফল row সাধারণত একটি অবজেক্ট (record বা entity) হয়, আর প্রতিটি কলাম একটি field। query
এমনভাবে সাজান যেন স্ক্রিন বা API-র ঠিক যা দরকার তা-ই ফেরত আসে।

## বাস্তব জীবনের উপমা

টেবিল হলো স্কুল অফিসের রেজিস্টার খাতা: শিক্ষার্থীদের একটি খাতা, কোর্সের একটি, আর ভর্তির একটি যাতে শুধু লেখা "4 নম্বর
শিক্ষার্থী 10 নম্বর কোর্স নিয়েছে"। JOIN হলো কেরানির দুটি খাতা পাশাপাশি রেখে নম্বর মিলিয়ে দেখা। GROUP BY হলো ভর্তির
স্লিপগুলো স্তূপে সাজানো - প্রতি কোর্সে একটি স্তূপ - আর HAVING হলো খুব ছোট স্তূপগুলো ফেলে দেওয়া। ORDER BY ও LIMIT মানে
"স্তূপগুলো সাজাও আর আমাকে প্রথম তিনটি দাও"।

## ছবিতে ব্যাখ্যা

```text
 students                 enrollments                     courses
 id | first_name          student_id | course_id | score  id | title
 ---+-----------          -----------+-----------+------  ---+----------------
  1 | Ayesha  <---------------   1   |     9  ------------> 9 | Intro to Programming
  4 | Karim   <---------------   4   |    10  ------------>10 | Databases

 GROUP BY course_id:   [9: 95, 58, 88, ...]  -> AVG -> ...
                       [10: 93, 81, 97, ...] -> AVG -> ...
```

## কোড উদাহরণ

filter, sort ও limit - `2025-T1`-এর সেরা পাঁচটি score (school dataset):

```sql dataset=school
SELECT s.first_name, s.last_name, c.title, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id
WHERE e.term = '2025-T1' AND e.score IS NOT NULL
ORDER BY e.score DESC, s.last_name
LIMIT 5;
```

GROUP BY ও HAVING দিয়ে aggregate - যেসব কোর্সের গড় কমপক্ষে 80:

```sql dataset=school
SELECT c.code, c.title, COUNT(e.score) AS graded, ROUND(AVG(e.score), 1) AS avg_score
FROM courses c
JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.code, c.title
HAVING AVG(e.score) >= 80
ORDER BY avg_score DESC;
```

LEFT JOIN ও NULL - প্রতিটি কোর্স তার শিক্ষকসহ, শিক্ষক নেই এমন কোর্সটিও:

```sql dataset=school
SELECT c.code, c.title, COALESCE(t.full_name, '(no teacher yet)') AS teacher
FROM courses c
LEFT JOIN teachers t ON t.id = c.teacher_id
ORDER BY c.code;
```

একটি subquery - কোম্পানির গড়ের চেয়ে বেশি আয় করা কর্মী (hr dataset):

```sql dataset=hr
SELECT first_name, last_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
```

shop-এ প্রতিটি order status অনুযায়ী revenue - dashboard endpoint যে ধরনের query চালায়:

```sql dataset=shop
SELECT o.status, COUNT(DISTINCT o.id) AS orders, SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.status
ORDER BY revenue DESC;
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম query key ধরে তিনটি টেবিল join করে। alias (`e`, `s`, `c`) এটিকে ছোট রাখে। `WHERE` অন্য term ও নম্বর না-দেওয়া row
   sort-এর *আগে* বাদ দেয়; `ORDER BY score DESC` সেরাগুলোকে আগে রাখে আর `LIMIT 5` পাঁচটি রাখে।
2. দ্বিতীয় query কোর্স অনুযায়ী ভর্তিগুলো group করে। `COUNT(col)` NULL বাদ দেয় বলে `COUNT(e.score)` শুধু নম্বর পাওয়া row
   গোনে। `HAVING AVG(e.score) >= 80` প্রতি group-এ হিসাব হয় - এটি WHERE-এ দেওয়া যেত না।
3. তৃতীয় query `LEFT JOIN` ব্যবহার করে, তাই `teacher_id = NULL` থাকা `CS202 Web Development`-ও দেখা যায়; `COALESCE`
   অনুপস্থিত নামের জায়গায় পড়ার মতো একটি লেবেল বসায়।
4. subquery একটি সংখ্যা (গড় বেতন) হিসাব করে, আর বাইরের query প্রতিটি কর্মীকে তার সাথে তুলনা করে।
5. শেষ query quantity-কে *order-এর সময়ের দাম* (`unit_price`) দিয়ে গুণ করে; এজন্যই order system বর্তমান product-এর দাম না
   পড়ে order line-এ দামটি সংরক্ষণ করে।
6. জাভায় এই row-গুলোর প্রতিটি স্বাভাবিকভাবে একটি record-এ map হয়, যেমন `record CourseAverage(String code, String title,
   int graded, double avgScore)`, যা `ResultSet` থেকে বা Spring-এর `JdbcClient` দিয়ে ভরা হয়।

## আরেকটি উদাহরণ

আগের উদাহরণগুলো যে row আছে সেগুলোই গুনেছে ও গড় করেছে। ম্যানেজারের রিপোর্ট আরও কড়া: **শহর অনুযায়ী revenue, বাতিল order
বাদ দিয়ে, আর যে শহর কিছুই কেনেনি তাকেও বাদ দেওয়া যাবে না**।

```sql dataset=shop
SELECT c.city,
       COUNT(DISTINCT c.id) AS customers,
       COUNT(DISTINCT o.id) AS orders,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS revenue
FROM customers c
LEFT JOIN orders o
       ON o.customer_id = c.id
      AND o.status <> 'CANCELLED'
LEFT JOIN order_items oi
       ON oi.order_id = o.id
GROUP BY c.city
ORDER BY revenue DESC, c.city;
```

এখানে নতুন যা আছে:

* status-এর শর্তটি `ON` clause-এ। এটি `WHERE`-এ সরালে Barishal চুপচাপ উধাও হয়ে যেত, কারণ সেখানকার একমাত্র গ্রাহকের কোনো
  order নেই এবং `NULL <> 'CANCELLED'` true নয়।
* পরপর দুটি `LEFT JOIN` থাকায় order, ফলে item, না থাকলেও গ্রাহকের row টিকে থাকে।
* item join করলে প্রতিটি order তার item-সংখ্যা অনুযায়ী বারবার আসে, তাই order গোনা হয় `COUNT(DISTINCT o.id)` দিয়ে।
* কোনো row না থাকলে `SUM` দেয় `NULL`, শূন্য নয়; `COALESCE(..., 0)` এটিকে এমন সংখ্যা বানায় যা জাভা কোড নিরাপদে পড়তে পারে।
* ফলাফলে ছয়টি row: Dhaka (4 জন গ্রাহক, 8টি order, 29060) সবার আগে আর Barishal (1 জন গ্রাহক, 0 order, 0) সবার শেষে।

## সাধারণ ভুলগুলো

* **`IS NULL`-এর বদলে `= NULL`।** এটি কখনো মেলে না।
* **group বা aggregate কোনোটিতেই নেই এমন কলাম select করা।** PostgreSQL এটি প্রত্যাখ্যান করে, MySQL-ও তার default
  `ONLY_FULL_GROUP_BY` mode-এ; SQLite চুপচাপ group-এর যেকোনো একটি row থেকে মান নিয়ে নেয়।
* **WHERE-এ aggregate filter করা।** `WHERE AVG(score) > 80` একটি error; `HAVING` ব্যবহার করুন।
* ডান টেবিলকে `WHERE`-এ filter করে **অজান্তে LEFT JOIN-কে INNER JOIN বানিয়ে ফেলা** (`WHERE t.salary > 0` NULL row-গুলো
  সরিয়ে দেয়)। এমন শর্ত `ON` clause-এ রাখুন।
* **ডেটাবেসের কাজ জাভায় করা।** প্রতিটি row load করে stream দিয়ে filter করলে memory ও network অপচয় হয়। filter, aggregate
  ও pagination SQL-এ করুন।
* **N+1 প্যাটার্ন।** লিস্টের জন্য একটি query, তারপর প্রতি row-এ আরেকটি করে। JOIN ব্যবহার করুন।
* **ORDER BY বাদ দেওয়া।** এটি ছাড়া row-এর ক্রম নিশ্চিত নয় - আজ "সাজানো দেখালেও"।

## নিজে চেষ্টা করুন

`shop` dataset-এ তিনটি ছোট অনুশীলন। SQL Playground-এ চালান।

1. **স্টক শেষ।** যেসব product-এর `stock` `0` সেগুলো গুনুন। *প্রত্যাশিত:* `3`।
2. **ব্যস্ত শহর।** একাধিক গ্রাহক আছে এমন শহরগুলো সংখ্যাসহ দেখান, বড় থেকে ছোট।
   *প্রত্যাশিত:* দুটি row, `Dhaka 4` ও `Chattogram 2`।
3. **কখনো order করেননি।** `LEFT JOIN` ও `IS NULL` দিয়ে কোনো order-ই নেই এমন গ্রাহক খুঁজুন।
   *প্রত্যাশিত:* একটি row, `Jamil Ahmed`।

কোনো যোগফল বেশি বড় দেখালে `GROUP BY` ও aggregate সরিয়ে join হওয়া row-গুলো দেখুন: duplicate সাথে সাথে চোখে পড়বে।

## ছোট অ্যাসাইনমেন্ট

`shop` dataset-এ এই প্রশ্নগুলোর উত্তর দেওয়া query লিখুন: (1) category-র নামসহ সবচেয়ে দামি দশটি active product;
(2) যে গ্রাহকেরা কখনো order দেননি (LEFT JOIN + `IS NULL`); (3) প্রতি product-এর মোট বিক্রীত পরিমাণ, শুধু দুইয়ের বেশি
বিক্রি হওয়া product (`HAVING`); (4) প্রতিটি payment method-এর গড় payment amount, দুই দশমিক ঘরে round করা। প্রতিটি
query-র জন্য, একটি row যে জাভা `record`-এ map করবেন সেটি লিখুন।

## সারসংক্ষেপ

* `SELECT ... FROM ... JOIN ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT` - আর হিসাবের ক্রমটি জানুন।
* INNER JOIN মিল থাকা row রাখে; LEFT JOIN বামের সব row রাখে, মিল না থাকলে NULL সহ।
* aggregate group-এর সারাংশ দেয়; HAVING group filter করে; `IS NULL` ও `COALESCE` অজানা মান সামলায়।
* filter ও aggregate ডেটাবেসকে করতে দিন; প্রতিটি ফলাফল row একটি জাভা record-এ map করুন।
* এরপর: **ডেটাবেস transaction** - একাধিক statement একসাথে সফল বা ব্যর্থ করানো।
