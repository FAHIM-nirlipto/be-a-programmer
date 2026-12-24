---
title: GROUP BY, HAVING ও Aggregate ফাংশন
objectives:
  - COUNT, SUM, AVG, MIN ও MAX দিয়ে অনেক row-কে একটিতে সারসংক্ষেপ করা।
  - GROUP BY দিয়ে group তৈরি করা, মাসের মতো তারিখ থেকে হিসাব করা group-সহ।
  - WHERE ও HAVING-এর পার্থক্য ব্যাখ্যা করা এবং প্রতিটি সঠিক জায়গায় ব্যবহার করা।
  - aggregate ফাংশন NULL-কে কীভাবে দেখে তা অনুমান করা, এবং COUNT(*), COUNT(column) ও COUNT(DISTINCT column)-এর মধ্যে বেছে নেওয়া।
quiz:
  - question: school ডেটাসেটে এটি কী ফেরত দেয়? (তিনটি সংখ্যা স্পেস দিয়ে আলাদা করে লিখুন)
    explanation: enrolment row আছে 59টি। এর তিনটির score NULL, তাই COUNT(score) হলো 56। 20 জন ছাত্রের প্রত্যেকের অন্তত একটি enrolment আছে, তাই COUNT(DISTINCT student_id) হলো 20।
  - question: "`SELECT city, COUNT(*) FROM students WHERE COUNT(*) > 2 GROUP BY city;` কেন ব্যর্থ হয়?"
    options:
      - "COUNT(*) কে GROUP BY-এর সাথে একসাথে ব্যবহার করা যায় না"
      - "group তৈরি হওয়ার আগেই WHERE চলে, তাই সেখানে aggregate চলে না; শর্তটির জায়গা HAVING-এ"
      - "city-কে অবশ্যই কোনো aggregate ফাংশনে মুড়তে হবে"
      - "GROUP BY-কে WHERE-এর আগে আসতে হবে"
    explanation: যৌক্তিক ক্রম হলো FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY। WHERE একেকটি row ফিল্টার করে; HAVING group তৈরি হওয়ার পর পুরো group ফিল্টার করে।
  - question: hr ডেটাসেটে এটি কয়টি row ফেরত দেয়?
    explanation: "সাতটি group আছে: বিভাগ 1-6 এবং Pavel-এর জন্য একটি NULL group, যাঁর কোনো বিভাগ নেই। বিভাগ 1 (শুধু CEO) ও NULL group-এ একজন করে কর্মচারী, তাই থাকে 5টি group।"
  - question: "80, NULL ও 60 নম্বরগুলোর গড় AVG(score) দিয়ে বের করা হলো। ফলাফল কত?"
    options: ["46.67", "70", "NULL", "একটি এরর"]
    explanation: aggregate ফাংশন NULL মান বাদ দেয়, তাই AVG শুধু 80 ও 60-এর গড় করে। "নম্বর দেওয়া হয়নি"-কে যদি সত্যিই শূন্য ধরা উচিত হয় তবেই COALESCE(score, 0) ব্যবহার করুন।
  - question: কোন কুয়েরিটি SQLite, PostgreSQL ও Oracle-এ প্রত্যেক গ্রাহকের অর্ডার সংখ্যা ঠিকভাবে তালিকা করে?
    options:
      - "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id"
      - "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name"
      - "SELECT c.name, c.email, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id"
      - "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY o.id"
    explanation: Oracle-এ SELECT-এর প্রতিটি non-aggregated column-কে GROUP BY-তে থাকতে হয় (PostgreSQL-এও, যদি না সেটি primary key-র ওপর নির্ভরশীল হয়)। অপশন C SQLite ও PostgreSQL-এ চলে, কিন্তু Oracle ORA-00979 দিয়ে ফিরিয়ে দেয়।
  - question: shop ডেটাসেটে এটি কী ফেরত দেয়? (দুটি মান স্পেস দিয়ে আলাদা করে লিখুন)
    explanation: GROUP BY status পাঁচটি bucket বানায়। DELIVERED-এ আছে 16টির মধ্যে 8টি অর্ডার, আর বাকি প্রতিটি status-এ 2টি, তাই সংখ্যা অনুসারে সাজালে প্রথম row হয় DELIVERED, 8।
  - question: "Jamil Ahmed-এর কোনো অর্ডার নেই। `SELECT c.name, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name`-এ তাঁর নামের পাশে কোন সংখ্যা দেখায়?"
    options:
      - "0, কারণ তাঁর কোনো অর্ডার নেই"
      - "1, কারণ LEFT JOIN তাঁর জন্য একটি row রাখে (অর্ডারের ঘরে NULL সহ) আর COUNT(*) row গোনে"
      - "NULL, কারণ aggregate NULL উপেক্ষা করে"
      - "তিনি ফলাফলে আদৌ আসেন না"
    explanation: LEFT JOIN গ্রাহকটিকে একটিমাত্র row হিসেবে রাখে, যার অর্ডারের column-গুলো NULL। COUNT(*) সেই row গোনে, তাই জানায় 1। COUNT(o.id) NULL বাদ দিয়ে সঠিক উত্তর 0 দেয়।
---

## কেন এটা গুরুত্বপূর্ণ

ম্যানেজাররা খুব কমই row চান। তাঁরা চান **সংখ্যা**: মাসভিত্তিক আয়, শহরভিত্তিক ছাত্র, বিভাগভিত্তিক গড় বেতন, সেরা তিন
গ্রাহক। দশ লাখ অর্ডার লাইনের একটি টেবিল তাঁদের কোনো কাজে আসে না, যতক্ষণ না কেউ সেটিকে দশ লাইনের রিপোর্টে নামিয়ে আনে।
সেই কেউটি আপনি, আর হাতিয়ারটি হলো **aggregation**।

aggregation-এই অনেক নীরব বাগ বাস করে। অর্ডারের বদলে অর্ডার লাইন গোনে, বা "এখনো নম্বর দেওয়া হয়নি"-কে শূন্য ধরে এমন রিপোর্ট
কোনো এরর ছাড়াই চলে - শুধু ব্যবসাকে মিথ্যা কথা বলে। এখানে নিয়মগুলো ঠিকভাবে শেখা যেকোনো উন্নত কৌশলের চেয়ে বেশি মূল্যবান।

## সহজ ব্যাখ্যা

**aggregate ফাংশন** অনেকগুলো মানকে একটিতে পরিণত করে:

| ফাংশন | যা ফেরত দেয় |
|---|---|
| `COUNT(*)` | row-এর সংখ্যা |
| `COUNT(col)` | যেসব row-তে `col` NULL **নয়** তার সংখ্যা |
| `COUNT(DISTINCT col)` | ভিন্ন ভিন্ন non-NULL মানের সংখ্যা |
| `SUM(col)`, `AVG(col)` | যোগফল ও গড় (NULL বাদ যায়) |
| `MIN(col)`, `MAX(col)` | সবচেয়ে ছোট ও সবচেয়ে বড় মান |

`GROUP BY` ছাড়া পুরো টেবিলটাই একটি group, তাই ঠিক একটি row ফেরত পান। `GROUP BY city` দিলে ডেটাবেস প্রথমে row-গুলোকে
bucket-এ ভাগ করে - প্রতি শহরে একটি - তারপর **প্রতি bucket-এ** একবার করে aggregate চালায়।

`HAVING` হলো bucket-এর ফিল্টার। `WHERE` হলো row-এর ফিল্টার। একটি কুয়েরি *যৌক্তিকভাবে* যে ক্রমে মূল্যায়িত হয় তা থেকেই বোঝা
যায় দুটিই কেন আছে:

```text
 FROM / JOIN   -> row বেছে নাও
 WHERE         -> একেকটি row ফেলে দাও              (এখনো কোনো group নেই!)
 GROUP BY      -> বাকি row-গুলো bucket-এ ভাগ করো
 HAVING        -> পুরো bucket ফেলে দাও              (aggregate চলে)
 SELECT        -> আউটপুট column হিসাব করো
 ORDER BY      -> ফলাফল সাজাও
 LIMIT         -> প্রথম N টি রাখো
```

## বাস্তব জীবনের উপমা

পরীক্ষার খাতার স্তূপ হাতে একজন শিক্ষকের কথা ভাবুন। "কয়টি খাতা আছে?" হলো পুরো স্তূপে `COUNT(*)`। স্তূপটিকে ক্লাস ধরে
আলাদা গাদায় ভাগ করা হলো `GROUP BY class`। প্রতিটি গাদা গুনে একটি স্টিকি নোটে সংখ্যা লেখা হলো group প্রতি `COUNT(*)`।
ভাগ করার *আগে* ফাঁকা জমা দেওয়া খাতাগুলো সরানো হলো `WHERE`। গোনার *পরে* পাঁচটির কম খাতার গাদাগুলো উপেক্ষা করা হলো
`HAVING`। আর যে খাতায় এখনো নম্বর বসেনি তা ক্লাসের গড় কমায় না - আপনি সেটি বাদ রাখেন, ঠিক যেমন `AVG` NULL উপেক্ষা করে।

## কোড উদাহরণ

school ডেটাসেটে শহরভিত্তিক ছাত্রসংখ্যা - প্রতিটি শহর একটি bucket:

```sql dataset=school
SELECT city,
       COUNT(*)    AS students,
       COUNT(email) AS with_email,
       MIN(grade)  AS lowest_grade,
       MAX(grade)  AS highest_grade
FROM students
GROUP BY city
ORDER BY students DESC, city;
```

দোকানের মাসভিত্তিক আয়, বাতিল অর্ডার বাদ দিয়ে, শুধু 3000-এর বেশি আয়ের মাসগুলো:

```sql dataset=shop
SELECT strftime('%Y-%m', o.ordered_at)      AS month,
       COUNT(DISTINCT o.id)                 AS orders,
       SUM(oi.quantity * oi.unit_price)     AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED'
GROUP BY month
HAVING SUM(oi.quantity * oi.unit_price) > 3000
ORDER BY month;
```

কোর্সপ্রতি গড় নম্বর, যা দেখায় কিছু score NULL হলে `COUNT(*)` ও `COUNT(score)` কীভাবে আলাদা হয়:

```sql dataset=school
SELECT c.code,
       COUNT(*)               AS enrolments,
       COUNT(e.score)         AS graded,
       ROUND(AVG(e.score), 1) AS avg_score
FROM courses c
JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.code
ORDER BY avg_score DESC;
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম কুয়েরিতে `GROUP BY city` প্রতি শহরে একটি bucket বানায় (Dhaka, Chattogram, Sylhet...)।
2. `COUNT(*)` bucket-এর সব ছাত্র গোনে; `COUNT(email)` শুধু তাদের গোনে যাদের email NULL নয়, তাই Dhaka-র ক্ষেত্রে column
   দুটি আলাদা হয় - ঢাকার কিছু ছাত্রের email নথিভুক্ত নেই।
3. `MIN(grade)` ও `MAX(grade)` bucket প্রতি কাজ করে, ফলে প্রতি শহরের শ্রেণির পরিসর পাওয়া যায়।
4. আয়ের কুয়েরিতে `JOIN` **প্রতিটি অর্ডার লাইনের** জন্য একটি row দেয়। এ কারণেই অর্ডার সংখ্যা হলো `COUNT(DISTINCT o.id)`:
   `COUNT(*)` লাইন গুনত, আর জানুয়ারিতে অর্ডার দুটি কিন্তু লাইন চারটি।
5. `WHERE o.status <> 'CANCELLED'` group করার *আগেই* বাতিল অর্ডার সরায়, তাই তাদের টাকা কোনো যোগফলে ঢোকে না।
6. `strftime('%Y-%m', ordered_at)` `2025-03-20 12:00:00`-এর মতো timestamp ছেঁটে `2025-03` বানায়। একই মাসের row একই
   bucket-এ পড়ে। Oracle এটি লেখে `TO_CHAR(ordered_at, 'YYYY-MM')`, PostgreSQL লেখে `to_char(ordered_at, 'YYYY-MM')` বা
   `date_trunc('month', ordered_at)`।
7. `HAVING SUM(...) > 3000` প্রতি মাসের আয় জানার **পরে** কম আয়ের মাসগুলো বাদ দেয়।
8. কোর্সের কুয়েরিতে `GROUP BY c.id, c.code` key এবং যে column দেখাই তা দিয়ে group করে। দুটি row-এর দেখানো মান একই হলে
   (যেমন "Arif" নামের দুজন গ্রাহক) id দিয়ে group করা আপনাকে রক্ষা করে।

## আরেকটি উদাহরণ

আগের উদাহরণগুলো প্রত্যেকে একটি জিনিস ধরে group করেছে এবং inner join ব্যবহার করেছে। `shop` ডেটাসেটের এই উদাহরণটি তাদের
বাদ দেওয়া তিনটি পরিস্থিতি ধরে: যে group নীরবে হারিয়ে যেত, **দুটি** column দিয়ে গড়া bucket, আর পাশাপাশি কয়েকটি aggregate
সহ একটি ছোট রিপোর্ট।

```sql dataset=shop
-- 1. Keep the empty group: orders per customer, including customers who never ordered
SELECT c.name,
       COUNT(*)          AS joined_rows,
       COUNT(o.id)       AS orders,
       MAX(o.ordered_at) AS last_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.name;

-- 2. Group by two columns: one bucket per (city, status) pair
SELECT c.city, o.status, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.city, o.status
HAVING COUNT(*) >= 2
ORDER BY c.city, o.status;

-- 3. Several aggregates per bucket: a payment-method report
SELECT method,
       COUNT(*)              AS payments,
       SUM(amount)           AS total,
       ROUND(AVG(amount), 1) AS average,
       MAX(amount)           AS largest
FROM payments
GROUP BY method
ORDER BY total DESC;
```

এখানে নতুন যা আছে:

* কুয়েরি 1 `customers` থেকে `LEFT JOIN` দিয়ে শুরু হয়, তাই যিনি কখনো অর্ডার দেননি সেই Jamil Ahmed-ও একটি bucket পান।
  inner join তাঁকে ফেলে দিত এবং রিপোর্টে 10 জনের বদলে 9 জন গ্রাহক থাকত।
* তাঁর row-টি দেখুন: `joined_rows` হলো `1` কিন্তু `orders` হলো `0`। left join তাঁকে NULL-ভর্তি একটি row দেয়; `COUNT(*)`
  সেই row গোনে, `COUNT(o.id)` NULL বাদ দেয়। `LEFT JOIN`-এর পরে সব সময় ডান পাশের টেবিলের একটি column গুনুন। তাঁর
  `last_order` NULL, কারণ কিছু না থাকার `MAX` হলো NULL। Arif Chowdhury 4টি অর্ডার নিয়ে সবার আগে।
* কুয়েরি 2 group করে `c.city, o.status` দিয়ে: একটি bucket হলো দুই মানের একটি **সমন্বয়**। `HAVING COUNT(*) >= 2` রাখে
  4টি bucket - `Chattogram DELIVERED 2`, `Dhaka CANCELLED 2`, `Dhaka DELIVERED 5` ও `Dhaka PAID 2`।
* কুয়েরি 3 একই bucket-গুলোতে এক পাসে চারটি aggregate চালায়। আগে আসে `CARD`: 5টি payment, মোট `25790.0`, গড় `5158.0`,
  সবচেয়ে বড় `9500.0`। `BKASH`-এও 5টি payment, কিন্তু মোট মাত্র `11870.0`।
* `ORDER BY total DESC` `SELECT` তালিকার একটি alias দিয়ে সাজায় - এটি চলে, কারণ `ORDER BY` মূল্যায়িত হয় `SELECT`-এর পরে
  (ওপরের যৌক্তিক ক্রমটি দেখুন)। একই alias `WHERE`-এ চলত না।

## সাধারণ ভুলগুলো

* **WHERE-এ aggregate।** `WHERE COUNT(*) > 2` একটি এরর ("misuse of aggregate function")। এটি `HAVING`-এ নিন।
* **row ফিল্টারের জন্য HAVING ব্যবহার করা।** `HAVING status <> 'CANCELLED'` হয়তো চলবে, কিন্তু এটা ভুল জায়গা: `WHERE`-এ row
  ফিল্টার করুন যাতে কম ডেটা group করতে হয়। `HAVING` শুধু aggregate-এর ওপর শর্তের জন্য।
* **group করা হয়নি এমন column select করা।** SQLite দিব্যি `SELECT city, AVG(grade) FROM students` চালায় এবং গড়ের পাশে
  যেকোনো একটি row-এর city দেখায়। (শুধু `MIN`/`MAX` থাকলে SQLite-এর একটি বিশেষ নিয়ম মিলে যাওয়া row-টি বেছে নেয়, ফলে
  অভ্যাসটি নিরাপদ মনে হয়।) Oracle দেয় `ORA-00937`/`ORA-00979` এবং PostgreSQL-ও প্রত্যাখ্যান করে। select করা প্রতিটি
  column হয় group করা, নয় aggregate করা হওয়া উচিত।
* **join-এর পরে entity-র বদলে লাইন গোনা।** join row বাড়ায়; `COUNT(DISTINCT key)` ব্যবহার করুন।
* **ভুল করে NULL-কে শূন্য বানানো।** `AVG(COALESCE(score, 0))` নম্বর না দেওয়া কাজের জন্য গড় কমিয়ে দেয়। বদলানোর আগে ঠিক
  করুন NULL মানে কী।
* **খালি group হারানো।** inner join বিক্রি নেই এমন category-র জন্য group তৈরি করতে পারে না। dimension টেবিল থেকে
  `LEFT JOIN` করুন এবং `COALESCE(SUM(...), 0)` দিন।
* **integer division।** PostgreSQL-এ integer-এর ওপর `SUM(a) / COUNT(*)` দশমিক ছেঁটে ফেলে; আগে `100.0` দিয়ে গুণ করুন বা
  cast করুন।

## নিজে চেষ্টা করুন

`school` ডেটাসেটে তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL playground-এ লিখুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **বড় শ্রেণিগুলো।** শ্রেণিপ্রতি ছাত্র গুনুন এবং অন্তত 3 জন ছাত্রের শ্রেণিগুলোই শুধু রাখুন, grade অনুসারে সাজিয়ে।
   *প্রত্যাশিত:* 5টি row (grade 8 থেকে 12); grade 9-এ `4` জন, বাকিগুলোতে `3` জন।
2. **বিভাগভিত্তিক বেতন।** প্রতিটি বিভাগের নাম, শিক্ষক সংখ্যা ও রাউন্ড করা গড় শিক্ষক-বেতন দেখান, সর্বোচ্চ গড় আগে।
   *প্রত্যাশিত:* 5টি row, প্রথমটি `Computing`, 2 জন শিক্ষক ও `58000.0`।
3. **নম্বর দেওয়া হয়েছে কি না।** `enrollments`-এর প্রতিটি `term`-এর জন্য enrolment সংখ্যা, নম্বর দেওয়া সংখ্যা ও 1 দশমিকে
   রাউন্ড করা গড় score দেখান। *প্রত্যাশিত:* `2025-T1 | 47 | 47 | 75.6` এবং `2025-T2 | 12 | 9 | 80.6`।

কোনো সংখ্যা ভুল মনে হলে `GROUP BY` ও aggregate সরিয়ে একটি bucket-এর জন্য `WHERE` দিন এবং কাঁচা row-গুলো দেখুন। হাতে একটি
bucket গুনে দেখা aggregation বাগ খোঁজার সবচেয়ে দ্রুত উপায়।

## ছোট অ্যাসাইনমেন্ট

hr ডেটাসেট ব্যবহার করে প্রতিটি প্রশ্নের জন্য একটি রিপোর্ট লিখুন এবং একটি group-এর ফলাফল হাতে যাচাই করুন:

1. প্রতিটি job title-এর জন্য: কর্মচারী সংখ্যা, সর্বনিম্ন, সর্বোচ্চ ও গড় বেতন (রাউন্ড করা)।
2. শুধু সেই job title যেখানে একাধিক কর্মচারী আছেন।
3. প্রতিটি প্রজেক্টের জন্য: নিযুক্ত মানুষের সংখ্যা ও মোট hours, hours অনুসারে সাজিয়ে।
4. বোনাস: কোন বছরে সবচেয়ে বেশি মানুষ নিয়োগ পেয়েছেন (`strftime('%Y', hire_date)`)।

প্রতিটি কুয়েরির জন্য এক বাক্যে লিখুন কেন প্রতিটি শর্ত `WHERE`-এ বা `HAVING`-এ আছে।

## সারসংক্ষেপ

* aggregate অনেক row-কে একটি মানে নামিয়ে আনে; `GROUP BY` সেটি প্রতি group-এ একবার করে ঘটায়।
* `WHERE` group করার আগে row ফিল্টার করে; `HAVING` aggregation-এর পরে group ফিল্টার করে।
* `COUNT(*)` row গোনে, `COUNT(col)` NULL বাদ দেয়, `COUNT(DISTINCT col)` ভিন্ন মান গোনে।
* aggregate NULL উপেক্ষা করে - NULL-কে শূন্যে বদলানোর আগে ভেবে নিন।
* join row বাড়ায়, তাই distinct key গুনুন এবং দেখানোর column-গুলো `GROUP BY`-তে রাখুন।
* এরপর: **window function**, যা row না গুটিয়েই ranking ও running total হিসাব করে।
