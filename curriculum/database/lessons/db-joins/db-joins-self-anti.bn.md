---
title: Self Join এবং Anti-Join
objectives:
  - কর্মচারী -> ম্যানেজারের মতো hierarchy অনুসরণ করতে একটি টেবিলকে তার নিজের সাথে join করা।
  - LEFT JOIN ... IS NULL ও NOT EXISTS দিয়ে যেসব row-এর কোনো মিল নেই সেগুলো খুঁজে বের করা।
  - subquery-তে NULL থাকলে NOT IN কেন কিছুই ফেরত দেয় না তা ব্যাখ্যা করা।
  - ডুপ্লিকেট ছাড়া অন্তত একটি মিল আছে এমন row খুঁজতে semi-join (EXISTS) ব্যবহার করা।
quiz:
  - question: hr ডেটাসেটে এটি কয়টি row ফেরত দেয়?
    explanation: কর্মচারী 17 জন, কিন্তু CEO-র (Zahid) manager_id NULL, তাই inner self join তাঁকে বাদ দেয়।
  - question: hr ডেটাসেটে এটি কোন সংখ্যা ফেরত দেয়?
    explanation: subquery-তে একটি NULL আছে (CEO-র manager_id)। id NOT IN (1, 2, ..., NULL) কখনো সত্যি হয় না - বড়জোর unknown হয় - তাই কোনো row টেকে না। এটাই NOT IN-এর ফাঁদ।
  - question: shop-এর যেসব গ্রাহক কখনো অর্ডার দেননি তাঁদের তালিকা কোন কুয়েরিটি ঠিকভাবে দেয়?
    options:
      - "SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL"
      - "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL"
      - "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status <> 'NEW'"
      - "SELECT c.name FROM customers c, orders o WHERE c.id <> o.customer_id"
    explanation: LEFT JOIN অর্ডারবিহীন গ্রাহকদের o.id NULL সহ রাখে; শুধু সেই row-গুলো রাখলেই anti-join হয়। inner join-এর সংস্করণে o.id কখনো NULL হতে পারে না।
  - question: অন্তত একটি অর্ডার আছে এমন গ্রাহকদের তালিকা করতে JOIN-এর বদলে EXISTS কেন ব্যবহার করবেন?
    options:
      - "দুটি টেবিল তুলনা করার একমাত্র উপায় EXISTS"
      - "JOIN একজন গ্রাহককে প্রতি অর্ডারে একবার করে দেখায়; EXISTS প্রত্যেক গ্রাহককে একবারই ফেরত দেয়"
      - "foreign key-র সাথে JOIN কাজ করে না"
      - "EXISTS ফলাফল sort করে"
    explanation: EXISTS হলো semi-join - এটি শুধু জিজ্ঞেস করে কোনো মিল আছে কি না, তাই কখনো row বাড়ায় না। JOIN করলে DISTINCT লাগত।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: a.id < b.id প্রতিটি জোড়া একবারই রাখে এবং কোনো row-কে তার নিজের সাথে জোড়া দেয় না। তিনটি Dhaka row থেকে আসে (1,2), (1,3) ও (2,3) জোড়া; একমাত্র Sylhet row-টির কোনো সঙ্গী নেই।
  - question: "LEFT JOIN order_items oi ON ... WHERE oi.column IS NULL দিয়ে আপনি কখনো অর্ডার না হওয়া পণ্য খুঁজছেন। কোন column পরীক্ষা করা নিরাপদ?"
    options:
      - "order_items-এর যেকোনো column, NULL রাখা যায় এমন হলেও"
      - "oi.product_id, অর্থাৎ join column, কারণ মিলে যাওয়া row-তে সেখানে কখনো NULL থাকতে পারে না"
      - "products টেবিলের p.id"
      - "order_items-এর একটি ঐচ্ছিক note column"
    explanation: পরীক্ষাটি NULL হওয়া উচিত শুধু তখনই, যখন কোনো মিল ছিল না। মিলে যাওয়া row-তে join column-এ সব সময় মান থাকে। ঐচ্ছিক column মিলে যাওয়া row-তেও NULL হতে পারে, আর p.id কখনোই NULL হয় না।
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি ব্যবসায় এবং প্রায় প্রতিটি SQL ইন্টারভিউয়ে দুটি প্রশ্ন আসে: *"কে কার কাছে রিপোর্ট করে?"* আর *"কী বাদ পড়ে
আছে?"* - যে গ্রাহকেরা কখনো অর্ডার দেননি, যে পণ্য কখনো বিক্রি হয়নি, যে কর্মচারীরা কোনো প্রজেক্টে নেই, যে ছাত্রদের কোনো
enrolment নেই। প্রথমটির জন্য দরকার **self join**, দ্বিতীয়টির জন্য **anti-join**। দ্বিতীয়টি `NOT IN` দিয়ে ভুলভাবে করা
SQL-এর সবচেয়ে কুখ্যাত বাগগুলোর একটি: কুয়েরি চলে, কিছুই ফেরত দেয় না, আর কেউ খেয়ালও করে না।

## সহজ ব্যাখ্যা

**Self join।** `hr` ডেটাসেটে `employees.manager_id` নির্দেশ করে `employees`-এরই আরেকটি row-কে। প্রত্যেক কর্মচারীকে তাঁর
ম্যানেজারের পাশে দেখাতে টেবিলটিকে দুটি আলাদা alias দিয়ে নিজের সাথে join করুন - যেন টেবিলটির দুটি কপি আছে: কর্মচারীর
জন্য `e`, ম্যানেজারের জন্য `m`।

**Semi-join** - "A-র সেই row-গুলো যাদের B-তে *অন্তত একটি* মিল আছে"। লেখা হয় `EXISTS` দিয়ে:

```sql norun
SELECT ... FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

**Anti-join** - "A-র সেই row-গুলো যাদের B-তে *কোনো* মিল *নেই*"। দুটি ভরসাযোগ্য উপায়:

```sql norun
-- 1. LEFT JOIN and keep the rows where the right side is missing
SELECT c.* FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- 2. NOT EXISTS
SELECT c.* FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

তৃতীয় উপায় `WHERE c.id NOT IN (SELECT customer_id FROM orders)` কাজ করে কেবল তখনই, যখন subquery কখনো `NULL` ফেরত দিতে
পারে না। `NULL` এলেই প্রতিটি row-এর জন্য পুরো শর্তটি *unknown* হয়ে যায় এবং ফলাফল খালি আসে। `NOT EXISTS`-কে অগ্রাধিকার
দিন; বেশিরভাগ optimizer-ও এটিকেই দক্ষ anti-join plan-এ পরিণত করে।

## বাস্তব জীবনের উপমা

self join হলো অফিসের ফোন তালিকার মতো, যেখানে প্রতিটি লাইনে লেখা "Rakib - রিপোর্ট করে: extension 4"। "Rakib - রিপোর্ট করে
Nabila-র কাছে" ছাপতে হলে *একই ফোন তালিকাতেই* extension 4 খুঁজতে হয়। একটি তালিকা, দুবার পড়া।

anti-join হলো শিক্ষকের হাজিরা নেওয়া: ক্লাস রেজিস্টার (বাম টেবিল) ধরে ধরে ঘরে যাঁদের দেখতে পান (ডান টেবিল) তাঁদের টিক
দিন। টিক না পড়া নামগুলোই anti-join। আর `NULL` সহ `NOT IN` হলো ঘরে মাস্ক পরা একজন ছাত্রের মতো: শিক্ষক *কারও* অনুপস্থিতি
সম্পর্কে নিশ্চিত হতে পারেন না, তাই কাউকেই চিহ্নিত করেন না - তত্ত্বে সাবধানী, বাস্তবে একেবারে অকেজো।

## ছবিতে ব্যাখ্যা

```text
 employees (e হিসেবে)                     employees (m হিসেবে): যে row-তে m.id = e.manager_id
 +----+---------+------------+
 | id | name    | manager_id |
 +----+---------+------------+
 |  1 | Zahid   |   NULL     |  --->  (কোনো মিল নেই)
 |  2 | Rumana  |     1      |  --->  1  Zahid
 |  4 | Nabila  |     2      |  --->  2  Rumana
 |  7 | Rakib   |     4      |  --->  4  Nabila
 +----+---------+------------+

 NULL সহ NOT IN:       5 NOT IN (1, 2, NULL)
                    =  5<>1 AND 5<>2 AND 5<>NULL
                    =  TRUE AND TRUE AND UNKNOWN  =  UNKNOWN  -> row বাদ
```

## কোড উদাহরণ

```sql dataset=hr
-- Every employee with their manager (the CEO kept via LEFT JOIN)
SELECT e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       COALESCE(m.first_name || ' ' || m.last_name, '(top)') AS manager,
       m.salary AS manager_salary
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY m.id, e.salary DESC;
```

```sql dataset=hr
-- Anti-join: employees not assigned to any project, two equivalent ways
SELECT e.id, e.first_name, e.last_name
FROM employees e
LEFT JOIN assignments a ON a.employee_id = e.id
WHERE a.employee_id IS NULL
ORDER BY e.id;

SELECT e.id, e.first_name, e.last_name
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM assignments a WHERE a.employee_id = e.id)
ORDER BY e.id;
```

```sql dataset=hr
-- The NOT IN trap: "employees who manage nobody"
SELECT COUNT(*) AS not_in_result
FROM employees WHERE id NOT IN (SELECT manager_id FROM employees);

SELECT COUNT(*) AS not_exists_result
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employees x WHERE x.manager_id = e.id);
```

## ধাপে ধাপে বিশ্লেষণ

1. `FROM employees e LEFT JOIN employees m ON m.id = e.manager_id` - একই টেবিল দুটি alias-এ। প্রতিটি কর্মচারী row `e`-র
   জন্য সেই row `m` খোঁজা হয় যার `id` হলো `e.manager_id`।
2. `LEFT JOIN` Zahid-কে রাখে, যাঁর `manager_id` `NULL`; `COALESCE` তাঁর জন্য `(top)` প্রিন্ট করে।
3. `e.salary` ও `m.salary` পাশাপাশি থাকায় আপনি `WHERE`-এ একজন কর্মচারীকে তাঁর ম্যানেজারের সাথে তুলনা করতে পারেন - এটাই
   সেই "ম্যানেজারের চেয়ে বেশি আয় করেন কে" ইন্টারভিউ প্রশ্ন।
4. anti-join কুয়েরি দুটি একই পাঁচজনকে ফেরত দেয়: Zahid, Rumana, Shuvo, Oishee ও Pavel। `LEFT JOIN` সংস্করণটি এমন column
   পরীক্ষা করে যা টেবিলে `NOT NULL` (`a.employee_id`), তাই সেখানে `NULL` মানে কেবল "কোনো মিল নেই"।
5. ফাঁদের কুয়েরিটি **0** ফেরত দেয়, কারণ `SELECT manager_id FROM employees`-এ Zahid-এর `NULL`-ও থাকে। `NOT EXISTS`
   সংস্করণটি ঠিকভাবে **9** জন কর্মচারী ফেরত দেয় যাঁরা কাউকে ম্যানেজ করেন না। `NOT IN`-এর দ্রুত সমাধান হলো subquery-র ভেতরে
   `WHERE manager_id IS NOT NULL` - তবে `NOT EXISTS`-এ এটা মনে রাখার দরকারই পড়ে না।

## আরেকটি উদাহরণ

মার্কেটিং টিম দোকান থেকে দুটি তালিকা চায়: একই শহরের গ্রাহকদের প্রতিটি **জোড়া** (স্থানীয় একটি মিট-আপে আমন্ত্রণের জন্য),
আর যে গ্রাহকেরা **কখনো ডেলিভারি পাননি**। প্রথমটি key নয় এমন column-এর ওপর self join, দ্বিতীয়টি বাড়তি শর্তসহ anti-join।

```sql dataset=shop
-- 1) pairs of customers from the same city, each pair only once
SELECT a.city,
       a.name AS first_customer,
       b.name AS second_customer
FROM customers a
JOIN customers b ON b.city = a.city
                AND a.id < b.id
ORDER BY a.city, a.id, b.id;

-- 2) customers with no DELIVERED order (they may have other orders)
SELECT c.name
FROM customers c
WHERE NOT EXISTS (
    SELECT 1
    FROM orders o
    WHERE o.customer_id = c.id
      AND o.status = 'DELIVERED'
)
ORDER BY c.id;
```

এখানে নতুন যা আছে:

* self join-এর জন্য hierarchy লাগে না। এখানে দুটি কপি মেলানো হয়েছে `city` দিয়ে।
* `a.id < b.id` দুটি কাজ করে: কেউ নিজের সাথে জোড়া হন না, আর "Arif - Chandni" আবার "Chandni - Arif" হয়ে ফিরে আসে না।
  কুয়েরি 1 ফেরত দেয় `7`টি জোড়া: Chattogram-এ একটি এবং ঢাকার চার গ্রাহকের মধ্যে ছয়টি।
* `o.status = 'DELIVERED'` শর্তটি আছে subquery-র **ভেতরে**। এতে প্রশ্নটি "একেবারে কোনো অর্ডার নেই" থেকে বদলে হয় "কোনো
  delivered অর্ডার নেই"।
* কুয়েরি 2 চারটি নাম ফেরত দেয়: `Chandni Akter`, `Dipu Barua`, `Gulshan Ara` ও `Jamil Ahmed`। শুধু Jamil-এর কোনো ধরনের
  অর্ডারই নেই।

## সাধারণ ভুলগুলো

* self join-এ **একই alias দুবার ব্যবহার করা** - ডেটাবেস কপি দুটি আলাদা করতে পারে না।
* **inner self join যা root-কে ফেলে দেয়।** CEO-র কোনো ম্যানেজার নেই; সবার ওপরের জনকে দেখাতে হলে `LEFT JOIN` ব্যবহার করুন।
* **nullable column-এর বিপরীতে `NOT IN`।** নীরবে কিছুই ফেরত দেয় না। `NOT EXISTS` ব্যবহার করুন।
* **anti-join-এ nullable column পরীক্ষা করা।** `LEFT JOIN ... WHERE b.some_optional_col IS NULL` সেই row-গুলোও ফেরত দেয়
  যেগুলোর মিল ছিল কিন্তু ঐ column খালি। join column বা primary key পরীক্ষা করুন।
* **"সম্পর্কহীন" বোঝাতে `<>` লেখা**: `FROM customers c, orders o WHERE c.id <> o.customer_id` প্রত্যেক গ্রাহককে অন্য
  *সব* গ্রাহকের অর্ডারের সাথে জোড়া দেয় - বিশাল, অর্থহীন ফলাফল।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন, এই লেসনের প্রতিটি ধরনের join-এর জন্য একটি।

1. **Self join।** (`hr`) যাঁরা সরাসরি Rumana-র কাছে রিপোর্ট করেন তাঁদের first name তালিকা করুন। *প্রত্যাশিত:* 3টি row -
   Sajid, Nabila ও Imtiaz।
2. **Anti-join।** (`school`) টার্ম `2025-T2`-তে কোনো enrolment নেই এমন কোর্সগুলোর code বের করুন। *প্রত্যাশিত:* 6টি row -
   `MATH101`, `MATH301`, `SCI101`, `SCI201`, `SCI202` ও `LANG102`।
3. **Semi-join।** (`hr`) `EXISTS` ব্যবহার করে সেই বিভাগগুলো দেখান যেখানে অন্তত একজন কর্মচারী 2025 বা তার পরে নিয়োগ
   পেয়েছেন। *প্রত্যাশিত:* 1টি row - `Support`।

অনুশীলন 2-এ row কম এলে দেখুন টার্মের শর্তটি কোথায় রেখেছেন: এর জায়গা `NOT EXISTS`-এর ভেতরে।

## ছোট অ্যাসাইনমেন্ট

1. (`hr`) প্রত্যেক ম্যানেজারের নাম এবং তাঁর কাছে সরাসরি কতজন রিপোর্ট করেন তা দেখান। self join ও `GROUP BY` ব্যবহার করুন
   (দরকার হলে Aggregations মডিউলে আগাম চোখ বুলিয়ে নিন)।
2. (`shop`) `NOT EXISTS` দিয়ে কখনো অর্ডার না হওয়া পণ্যগুলোর তালিকা করুন। তারপর `LEFT JOIN ... IS NULL` দিয়ে আবার লিখুন
   এবং নিশ্চিত হোন দুটিই Desk Organizer ও Plant Pot দেয়।
3. (`school`) `EXISTS` ব্যবহার করে সেই কোর্সগুলো খুঁজুন যেখানে অন্তত একটি নম্বর না দেওয়া enrolment (`score IS NULL`) আছে,
   যাতে প্রতিটি কোর্স একবারই আসে।

## সারসংক্ষেপ

* self join একটি টেবিলের দুটি alias ব্যবহার করে তার ভেতরের সম্পর্ক অনুসরণ করে (কর্মচারী -> ম্যানেজার)।
* Semi-join = `EXISTS`: "অন্তত একটি মিল আছে", কোনো ডুপ্লিকেট নেই।
* Anti-join = `LEFT JOIN ... WHERE key IS NULL` বা `NOT EXISTS`: "কোনো মিল নেই"।
* তালিকায় `NULL` থাকলে `NOT IN` কিছুই ফেরত দেয় না - `NOT EXISTS`-কে অগ্রাধিকার দিন।
* এরপর: subquery - `EXISTS` ও `IN`-এর পেছনের সাধারণ হাতিয়ার।
