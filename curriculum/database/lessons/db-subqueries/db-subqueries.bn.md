---
title: Subquery এবং Common Table Expression
objectives:
  - গড়ের মতো হিসাব করা কোনো মানের সাথে row তুলনা করতে scalar subquery ব্যবহার করা।
  - অন্য টেবিলের ভিত্তিতে ফিল্টার করতে IN, EXISTS ও NOT EXISTS subquery ব্যবহার করা।
  - correlated subquery লেখা এবং সেটি কীভাবে evaluate হয় তা ব্যাখ্যা করা।
  - WITH (common table expression) দিয়ে জটিল কুয়েরিকে সহজপাঠ্য ধাপে ভাগ করা।
quiz:
  - question: hr ডেটাসেটে এটি কী রিটার্ন করে?
    explanation: ভেতরের কুয়েরি সবচেয়ে বেশি salary রিটার্ন করে (450000, CEO-র)। বাইরের কুয়েরি তার চেয়ে কম salary-গুলোর মধ্যে সর্বোচ্চটি নেয় - অর্থাৎ দ্বিতীয় সর্বোচ্চ, 280000।
  - question: hr ডেটাসেটে এটি কয়টি row রিটার্ন করে?
    explanation: গড় salary প্রায় 135765। Zahid, Rumana, Sajid, Nabila, Arnob ও Lubna এর চেয়ে বেশি আয় করেন।
  - question: একটি subquery কখন correlated হয়?
    options:
      - "যখন এটি একাধিক column রিটার্ন করে"
      - "যখন এটি বাইরের কুয়েরির কোনো column ব্যবহার করে, ফলে বাইরের প্রতিটি row-এর জন্য এর ফলাফল আলাদা হতে পারে"
      - "যখন এটি WITH-এর ভেতরে লেখা হয়"
      - "যখন এটি কোনো aggregate ফাংশন ব্যবহার করে"
    explanation: correlated subquery বাইরের row-এর উল্লেখ করে (যেমন e2.department_id = e.department_id) এবং যুক্তির দিক থেকে বাইরের প্রতিটি row-এর জন্য নতুন করে evaluate হয়।
  - question: PostgreSQL বা Oracle-এ WHERE salary = (SELECT salary FROM employees WHERE department_id = 2) লিখলে কোন error পাবেন?
    options:
      - "কোনো error নয় - এটি সবখানেই কাজ করে"
      - "'subquery returns more than one row' ধরনের error, কারণ = একটিমাত্র মান আশা করে"
      - "Division by zero"
      - "foreign key violation"
    explanation: Department 2-এ অনেক employee আছেন। তালিকার জন্য IN ব্যবহার করুন। SQLite এখানে fail না করে চুপচাপ প্রথম row-টি নিয়ে নেয়, ফলে বাগটি লুকিয়ে থাকে - এর উপর ভরসা না করার এটি আরেকটি কারণ।
  - question: shop ডেটাসেটে এটি কী রিটার্ন করে?
    explanation: NOT EXISTS একজন customer-কে শুধু তখনই রাখে যখন ভেতরের কুয়েরি তাঁর কোনো order খুঁজে পায় না। দশজন customer-এর নয়জনেরই অন্তত একটি order আছে; শুধু Jamil Ahmed (id 10)-এর একটিও নেই।
  - question: "hr ডেটাসেটে id 99 নিয়ে কোনো employee নেই। `SELECT COUNT(*) FROM employees WHERE salary > (SELECT salary FROM employees WHERE id = 99)` কী রিটার্ন করে?"
    options:
      - "17, কারণ খালি subquery-কে 0 ধরা হয়"
      - "একটি error, কারণ subquery কিছুই খুঁজে পায়নি"
      - "0, কারণ কোনো row না পাওয়া scalar subquery NULL দেয় এবং salary > NULL কখনোই সত্য হয় না"
      - "1, কারণ COUNT(*) সবসময় একটি row রিটার্ন করে"
    explanation: যে scalar subquery কোনো row পায় না সেটি NULL দেয় - 0 নয়, error-ও নয়। যেকোনো কিছুকে NULL-এর সাথে তুলনা করলে ফল হয় unknown, তাই WHERE প্রতিটি row বাদ দেয় এবং COUNT(*) জানায় 0।
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তব প্রশ্নগুলো স্তরে স্তরে সাজানো থাকে: "যেসব employee *গড়ের* চেয়ে বেশি আয় করেন", "যেসব product *কখনোই* order
হয়নি", "*প্রতিটি* course-এর *সেরা* শিক্ষার্থী"। এর প্রতিটিতেই এমন একটি মান বা তালিকা লাগে যা আগে হিসাব করে নিতে
হয়। **subquery** - অর্থাৎ কুয়েরির ভেতরে কুয়েরি - আপনাকে পুরো ব্যাপারটি একটিমাত্র statement-এ লিখতে দেয়, যাকে
ডেটাবেস সামগ্রিকভাবে optimise করতে পারে। তা না হলে আপনাকে কয়েকটি আলাদা কুয়েরি চালিয়ে অ্যাপ্লিকেশনের কোডে ফলাফলগুলো
জোড়া লাগাতে হতো।

## সহজ ব্যাখ্যা

subquery হলো বন্ধনীর ভেতরে লেখা একটি `SELECT`, যা এমন জায়গায় বসে যেখানে একটি মান, একটি তালিকা বা একটি টেবিল
প্রত্যাশিত।

| ধরন | যা রিটার্ন করে | যার সাথে ব্যবহার হয় | উদাহরণ |
|---|---|---|---|
| scalar | একটি মান | `=`, `>`, `SELECT`-এর ভেতরে | `salary > (SELECT AVG(salary) FROM employees)` |
| list | একটি column, অনেক row | `IN`, `NOT IN` | `id IN (SELECT product_id FROM order_items)` |
| existence | true/false | `EXISTS`, `NOT EXISTS` | `EXISTS (SELECT 1 FROM orders o WHERE ...)` |
| table (derived table) | row ও column | `FROM (...) AS t` | `FROM (SELECT ... GROUP BY ...) t` |

একটি subquery তখন **correlated** হয় যখন সেটি বাইরের কুয়েরির বর্তমান row-এর উল্লেখ করে। ধারণাগতভাবে এটি বাইরের
প্রতিটি row-এর জন্য একবার করে চলে: "*এই* employee-র ক্ষেত্রে, *তাঁর* department-এর গড় salary কত?"। optimizer প্রায়ই
একে join-এ রূপান্তর করে নেয়, কিন্তু অর্থটা থাকে "প্রতি row-এর জন্য"।

**common table expression (CTE)** `WITH` দিয়ে একটি subquery-কে শুরুতেই একটি নাম দিয়ে রাখে, ফলে মূল কুয়েরিটি গল্পের
মতো পড়া যায়:

```sql norun
WITH dept_avg AS (
    SELECT department_id, AVG(salary) AS avg_salary
    FROM employees GROUP BY department_id
)
SELECT ... FROM employees e JOIN dept_avg d ON d.department_id = e.department_id;
```

CTE কাজ করে SQLite, PostgreSQL, Oracle, SQL Server এবং MySQL 8+ এ। `WITH RECURSIVE` দিয়ে এমনকি একটি hierarchy-ও
পার হওয়া যায়, যেমন ম্যানেজমেন্টের chain।

## বাস্তব জীবনের উপমা

subquery হলো আসল প্রশ্নের উত্তর দেওয়ার আগে একটি sticky note-এ করে নেওয়া ছোট্ট হিসাব। আপনার ম্যানেজার জিজ্ঞেস
করলেন: "এই মাসে কোন কোন salesperson টিমের গড়কে ছাড়িয়ে গেছেন?" আপনি প্রথমে একটি sticky note-এ গড়টা বের করেন
(scalar subquery), তারপর তালিকা ধরে নামতে নামতে প্রত্যেককে তার সাথে তুলনা করেন। তিনি যদি জিজ্ঞেস করেন "কে *নিজের
ব্রাঞ্চের* গড়কে ছাড়িয়ে গেছেন?", তখন প্রতিটি ব্রাঞ্চের জন্য আলাদা sticky note লাগবে - এটাই correlated subquery। আর
CTE হলো sticky note-গুলোকে পাতার উপরে গুছিয়ে লিখে প্রতিটির একটি শিরোনাম দিয়ে দেওয়া।

## ছবিতে ব্যাখ্যা

```text
 Scalar (runs once):
   SELECT ... WHERE salary > ( SELECT AVG(salary) ... )
                               \_________ 135764.7 __/

 Correlated (logically once per outer row):
   for each employee e:
       avg_of_e_dept = SELECT AVG(salary) FROM employees x
                       WHERE x.department_id = e.department_id
       keep e if e.salary > avg_of_e_dept

 CTE pipeline:
   WITH step1 AS (...),            -- name an intermediate result
        step2 AS (... FROM step1)  -- build on it
   SELECT ... FROM step2;          -- final answer
```

## কোড উদাহরণ

```sql dataset=hr
-- 1. Scalar subquery: who earns more than the company average?
SELECT first_name, last_name, salary,
       (SELECT ROUND(AVG(salary)) FROM employees) AS company_avg
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;

-- 2. Correlated subquery: who earns more than the average of their OWN department?
SELECT e.first_name, e.department_id, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(x.salary)
                  FROM employees x
                  WHERE x.department_id = e.department_id)
ORDER BY e.department_id, e.salary DESC;
```

```sql dataset=shop
-- 3. List subquery + NOT EXISTS: products never ordered
SELECT id, name, stock
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id);

-- 4. CTE: revenue per customer, then keep customers above the average customer
WITH customer_revenue AS (
    SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status <> 'CANCELLED'
    GROUP BY o.customer_id
)
SELECT c.name, cr.revenue
FROM customer_revenue cr
JOIN customers c ON c.id = cr.customer_id
WHERE cr.revenue > (SELECT AVG(revenue) FROM customer_revenue)
ORDER BY cr.revenue DESC;
```

## ধাপে ধাপে বিশ্লেষণ

1. কুয়েরি 1 একই scalar subquery দুবার ব্যবহার করে: একবার `SELECT`-এ গড়টি দেখানোর জন্য, আরেকবার `WHERE`-এ ফিল্টার
   করার জন্য। প্রতিবারই এটি ঠিক একটি মান রিটার্ন করে।
2. কুয়েরি 2 correlated: `x.department_id = e.department_id` ভেতরের কুয়েরিকে বাইরের row-এর সাথে বেঁধে দেয়। Sajid-এর
   (department 2) ক্ষেত্রে এটি department 2-এর গড় বের করে; Arnob-এর (department 4) ক্ষেত্রে department 4-এর। Pavel-এর
   কোনো department নেই, তাই `x.department_id = NULL` কিছুর সাথেই মেলে না, গড় হয় `NULL`, এবং তিনি তালিকায় আসেন না।
3. কুয়েরি 3 হলো আগের লেসনের anti-join, এবার subquery হিসেবে লেখা। এটি Desk Organizer এবং Plant Pot রিটার্ন করে।
4. কুয়েরি 4 একটি মধ্যবর্তী ফলাফলকে `customer_revenue` নাম দেয় এবং তারপর সেটি দুবার ব্যবহার করে: একবার `FROM`-এ,
   আরেকবার আরেকটি scalar subquery-র ভেতরে। CTE না থাকলে পুরো aggregation-টি আপনাকে দুবার কপি করতে হতো।
5. বাতিল (cancelled) order-গুলো CTE-র ভেতরেই বাদ দেওয়া হয়েছে, তাই পরের প্রতিটি ধাপ আপনাআপনি পরিষ্কার ডেটা পায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা row-গুলোকে একটি গড়ের সাথে তুলনা করেছি। এবার `school` ডেটাসেটে সেই তিনটি রূপ দেখা যাক যা সেখানে
ব্যবহার হয়নি: `IN`-এর জন্য **তালিকা** রিটার্ন করা subquery, `FROM`-এ **টেবিল** হিসেবে ব্যবহৃত subquery, এবং দুটি CTE
যেখানে দ্বিতীয়টি প্রথমটির উপর দাঁড়িয়ে আছে।

```sql dataset=school
-- 1. IN with a list subquery: students who took at least one Computing course
SELECT first_name, last_name, grade
FROM students
WHERE id IN (SELECT e.student_id
             FROM enrollments e
             JOIN courses c ON c.id = e.course_id
             WHERE c.department_id = 4)
  AND grade >= 11
ORDER BY grade DESC, first_name;

-- 2. Derived table: a subquery in FROM, then a filter on its computed columns
SELECT t.student_id, t.courses_taken, t.best_score
FROM (SELECT student_id, COUNT(*) AS courses_taken, MAX(score) AS best_score
      FROM enrollments
      GROUP BY student_id) AS t
WHERE t.courses_taken >= 4
ORDER BY t.best_score DESC;

-- 3. Two chained CTEs: average per course, then the courses below the average of those averages
WITH course_avg AS (
    SELECT course_id, AVG(score) AS avg_score
    FROM enrollments
    WHERE score IS NOT NULL
    GROUP BY course_id
),
overall AS (
    SELECT AVG(avg_score) AS avg_of_avgs FROM course_avg
)
SELECT c.code, ROUND(ca.avg_score, 1) AS avg_score
FROM course_avg ca
JOIN courses c ON c.id = ca.course_id
WHERE ca.avg_score < (SELECT avg_of_avgs FROM overall)
ORDER BY ca.avg_score;
```

এখানে নতুন যা আছে:

* কুয়েরি 1 একটি **list subquery** ব্যবহার করে। ভেতরের কুয়েরি (যার নিজস্ব join আছে) department 4-এর কোনো course
  নিয়েছেন এমন সবার id রিটার্ন করে, আর `IN` সেই শিক্ষার্থীদের রাখে যাঁদের id ওই তালিকায় আছে। যে শিক্ষার্থী দুটি
  Computing course নিয়েছেন তিনিও একবারই আসেন, কারণ `IN` শুধু জিজ্ঞেস করে "এটি কি তালিকায় আছে?" - সাধারণ join হলে
  তিনি বারবার আসতেন। `grade >= 11` সহ এটি 6 জন শিক্ষার্থী রিটার্ন করে, প্রথমে Nayeem Chowdhury।
* কুয়েরি 2 subquery-টিকে `FROM`-এ বসায় - এটি `t` নামের একটি **derived table**। এরপর বাইরের কুয়েরি সাধারণ `WHERE`
  দিয়েই `courses_taken`-এর উপর ফিল্টার করতে পারে, কারণ বাইরের কুয়েরির কাছে এটি নিছক একটি column। এটি চারটি enrolment
  আছে এমন 5 জন শিক্ষার্থীকে রিটার্ন করে: id 9, 1, 4, 5, 2 এবং তাঁদের সেরা score 97, 95, 93, 81, 74।
* কুয়েরি 3 **দুটি CTE-কে পরপর জোড়া দেয়**: `overall` পড়ে `course_avg` থেকে, যা ঠিক এক লাইন আগেই define করা হয়েছে।
  একটি CTE তার উপরের সব CTE ব্যবহার করতে পারে, তাই প্রতিটি ধাপ ছোট থাকে।
* `overall`-এ ঠিক একটি row ও একটি column আছে, তাই `(SELECT avg_of_avgs FROM overall)` একটি scalar subquery। ছয়টি
  course-এর গড় সব course-গড়ের গড়ের নিচে পড়ে; সবচেয়ে দুর্বলটি `MATH201`, যার গড় `65.5`।
* `WHERE score IS NOT NULL` একবারই লেখা হয়েছে, প্রথম CTE-র ভেতরে - এর উপর যা কিছু তৈরি হয়েছে সবই সেই পরিষ্কার ডেটা
  উত্তরাধিকারসূত্রে পায়।

## সাধারণ ভুলগুলো

* **যে subquery একাধিক row রিটার্ন করে তার সাথে `=` ব্যবহার করা।** `IN` ব্যবহার করুন, অথবা নিশ্চিত করুন যে subquery
  একটিই row রিটার্ন করে (একটি aggregate, অথবা কোনো unique key-র উপর `WHERE`)। SQLite কোনো অভিযোগ করবে না - সে স্রেফ
  প্রথম row-টি নিয়ে নেয়।
* **যেখানে `NULL` থাকতে পারে সেখানে `NOT IN`** - আগের লেসনে আলোচনা হয়েছে; `NOT EXISTS` ব্যবহার করুন।
* **ভুল alias-এর সাথে correlate করা।** `WHERE x.department_id = x.department_id` সবসময় সত্য (NULL নয় এমন মানের
  ক্ষেত্রে), ফলে আপনি department-এর গড়ের বদলে পুরো কোম্পানির গড় পান।
* **তিন স্তর গভীর nested subquery।** CTE দিয়ে নতুন করে লিখুন, যাতে প্রতিটি ধাপের একটি নাম থাকে।
* **ধরে নেওয়া যে CTE সবসময় cache হয়।** PostgreSQL 12+ এবং Oracle একে মূল কুয়েরির ভেতরে inline করে ফেলতে পারে; CTE-র
  প্রথম উদ্দেশ্য সহজপাঠ্যতা, performance তার পরে।

## নিজে চেষ্টা করুন

`shop` ডেটাসেটের উপর তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL playground-এ লিখুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে
দেখুন।

1. **সবচেয়ে দামি product।** `MAX(price)` সহ একটি scalar subquery ব্যবহার করে সেই product-এর নাম দেখান যার দাম
   সর্বোচ্চ দামের সমান। *প্রত্যাশিত:* একটি row, `Noise Cancelling Headphones`।
2. **নিজের category-র গড়ের উপরে।** যেসব product-এর দাম *তার নিজের* category-র গড় দামের চেয়ে বেশি, তাদের নাম ও দাম
   নাম অনুযায়ী সাজিয়ে দেখান (একটি correlated subquery)। *প্রত্যাশিত:* 7টি row, প্রথমটি `Desk Lamp`।
3. **বড় order।** `order_total` নামে একটি CTE লিখুন যাতে `order_items`-এর প্রতিটি order-এর মোট অঙ্ক
   (`SUM(quantity * unit_price)`) থাকে, তারপর যেসব order-এর মোট অঙ্ক গড় order-মোটের চেয়ে বেশি সেগুলো বড় থেকে ছোট
   ক্রমে দেখান। *প্রত্যাশিত:* 5টি row - order 4, 10, 12, 3, 14, প্রথমটির মোট `9800.0`।

ফলাফল না মিললে আগে ভেতরের কুয়েরিটি আলাদা করে চালান। যে subquery আপনি নিজের চোখে দেখেননি, তার ফলাফল আপনি আসলে
অনুমান করছেন।

## ছোট অ্যাসাইনমেন্ট

1. (`school`) যেসব শিক্ষার্থীর গড় score সব graded enrolment-এর গড় score-এর চেয়ে বেশি, তাঁদের তালিকা করুন।
   শিক্ষার্থীপ্রতি গড়ের জন্য একটি CTE ব্যবহার করুন।
2. (`school`) প্রতিটি course-এর জন্য সেই course-এ সর্বোচ্চ score পাওয়া শিক্ষার্থীকে একটি correlated subquery দিয়ে
   দেখান (`e.score = (SELECT MAX(score) FROM enrollments x WHERE x.course_id = e.course_id)`)। tie হলে কী
   ঘটে?
3. (`hr`) যেসব department-এর মোট salary গড় department-মোটের চেয়ে বেশি, সেগুলো খুঁজে বের করুন।

## সারসংক্ষেপ

* subquery রিটার্ন করে একটি মান (scalar), একটি তালিকা (`IN`), "একটিও আছে কি?" প্রশ্নের উত্তর (`EXISTS`), অথবা একটি
  টেবিল।
* correlated subquery বাইরের row-এর উল্লেখ করে এবং যুক্তির দিক থেকে প্রতি row-এর জন্য evaluate হয়।
* `WITH` (CTE) মধ্যবর্তী ফলাফলগুলোর নাম দেয় এবং জটিল কুয়েরিকে সহজপাঠ্য রাখে।
* একাধিক row রিটার্ন করা subquery-র সাথে কখনো `=` দিয়ে তুলনা করবেন না, আর `NULL` থাকলে `NOT IN` এড়িয়ে চলুন।
* এরপর: `GROUP BY` ও `HAVING` দিয়ে aggregation।
