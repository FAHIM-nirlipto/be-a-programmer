---
title: Window Function - Ranking, Running Total ও LAG
objectives:
  - window function কীভাবে GROUP BY থেকে আলাদা তা ব্যাখ্যা করা।
  - ROW_NUMBER, RANK ও DENSE_RANK দিয়ে row-কে নম্বর ও rank দেওয়া, PARTITION BY দিয়ে group-এর ভেতরেও।
  - SUM() OVER দিয়ে প্রতিটি row-এর পাশে running total ও group total হিসাব করা।
  - LAG দিয়ে একটি row-কে আগেরটির সাথে তুলনা করা।
quiz:
  - question: 500, 400, 400, 300 বেতনগুলো RANK() OVER (ORDER BY salary DESC) দিয়ে rank করা হলো। কোন কোন rank পাবে? (স্পেস দিয়ে আলাদা করে)
    explanation: RANK সমান মানকে একই নম্বর দেয় এবং তারপর লাফ দেয়, তাই দুজন rank 2 পাওয়ার পর পরেরজন পান 4। DENSE_RANK দিত 1 2 2 3, আর ROW_NUMBER দিত 1 2 3 4।
  - question: GROUP BY department_id আর PARTITION BY department_id-এর মূল পার্থক্য কী?
    options:
      - "কোনো পার্থক্য নেই; দুটি সমার্থক"
      - "GROUP BY প্রতিটি বিভাগকে একটি row-তে গুটিয়ে আনে; PARTITION BY প্রতিটি row রেখে বিভাগভিত্তিক মান হিসাব করে"
      - "PARTITION BY দ্রুততর, কারণ এটি কখনো sort করে না"
      - "PARTITION BY শুধু ROW_NUMBER-এর সাথে ব্যবহার করা যায়"
    explanation: window function প্রতিটি row-তে একটি column যোগ করে। partition শুধু ঠিক করে হিসাবটি কোন row-গুলো দেখবে।
  - question: hr ডেটাসেটে Sajid-এর জন্য এটি কী ফেরত দেয়? (শুধু সংখ্যাটি)
    explanation: বেতন বড় থেকে ছোট ক্রমে সাজালে row-গুলো হলো Zahid 450000, Rumana 280000, Sajid 210000। LAG window-র আগের row পড়ে, তাই Sajid দেখেন Rumana-র 280000। Zahid পান NULL, কারণ তাঁর আগে কোনো row নেই।
  - question: সরাসরি WHERE ROW_NUMBER() OVER (...) = 1 লেখা যায় না কেন?
    options:
      - "ROW_NUMBER শুধু Oracle-এ কাজ করে"
      - "window function হিসাব হয় WHERE-এর পরে (SELECT ধাপে), তাই বাইরের কুয়েরি বা CTE-তে ফিল্টার করতে হয়"
      - "WHERE-এ ROW_NUMBER সব সময় NULL ফেরত দেয়"
      - "লেখা যায়; এটি সবখানে চলে"
    explanation: window function চলে WHERE, GROUP BY ও HAVING-এর পরে। কুয়েরিটিকে একটি CTE-তে মুড়ে বাইরে alias-এর ওপর ফিল্টার করুন। (কিছু ডেটাবেসে QUALIFY clause আছে, কিন্তু SQLite, PostgreSQL ও Oracle-এ নেই।)
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: ORDER BY আছে কিন্তু স্পষ্ট কোনো frame নেই, তাই যেসব row-এর ORDER BY মান একই তারা peer। day 2-এর দুটি row একে অপরকে অন্তর্ভুক্ত করে, তাই দুটিই 60 দেখায়।
  - question: "একেবারে প্রথম row-তে AVG(amount) OVER (ORDER BY paid_at ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) কী ফেরত দেয়?"
    options:
      - "NULL, কারণ এখনো তিনটি row হয়নি"
      - "প্রথম row-এর amount, কারণ frame-এ শুধু যে row-গুলো আছে সেগুলোই থাকে"
      - "পুরো টেবিলের গড়"
      - "একটি এরর"
    explanation: partition-এর কিনারায় frame কাটা পড়ে। প্রথম row-এর আগে কিছু নেই, তাই গড় নেওয়া হয় শুধু সেই একটি row-এর ওপর।
---

## কেন এটা গুরুত্বপূর্ণ

`GROUP BY` উত্তর দেয় "বিভাগপ্রতি কত?", কিন্তু একেকটি row ফেলে দেয়। বাস্তবের অনেক প্রশ্নে **দুটোই** দরকার - row এবং তার
group সম্পর্কিত একটি সংখ্যা: "প্রত্যেক কর্মচারীকে দেখান *এবং* বিভাগের ভেতরে তাঁর rank", "প্রতিটি অর্ডার দেখান *এবং* এ বছর
এ পর্যন্ত মোট আয়", "প্রতিটি মাস দেখান *এবং* আগের মাসের তুলনায় কত বাড়ল"। window function আসার আগে মানুষ এগুলো ধীরগতির
self-join ও correlated sub-query দিয়ে সমাধান করত। আজ এগুলো এক লাইনের কাজ, আর ইন্টারভিউয়াররা এগুলো ভালোবাসেন - "প্রতি
group-এ top N" এবং "running total" প্রায় প্রতিটি SQL ইন্টারভিউয়ে আসে।

SQLite window function সমর্থন করে 3.25 (2018) সংস্করণ থেকে; Oracle ও PostgreSQL-এ আছে আরও বহু আগে থেকে। নিচের syntax
তিনটিতেই একই।

## সহজ ব্যাখ্যা

window function দেখতে একটি aggregate-এর পরে `OVER (...)`-এর মতো:

```sql norun
function(...) OVER (PARTITION BY <groups> ORDER BY <order> [frame])
```

* `PARTITION BY` row-গুলোকে group-এ ভাগ করে, কিন্তু **গুটিয়ে ফেলে না**। না দিলে পুরো ফলাফলই একটি partition।
* `OVER`-এর ভেতরের `ORDER BY` ঠিক করে ফাংশনটি প্রতিটি partition কোন ক্রমে পার হবে।
* ফাংশনটি **প্রতিটি row-এর জন্য** একটি মান ফেরত দেয়।

সবচেয়ে কাজের ফাংশনগুলো:

| ফাংশন | প্রতিটি row-কে যা দেয় |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3... - unique, সমান মানের ক্রম যেকোনোভাবে ঠিক হয় |
| `RANK()` | সমান মান একই rank পায়, তারপর ফাঁক (1, 2, 2, 4) |
| `DENSE_RANK()` | সমান মান একই rank পায়, ফাঁক নেই (1, 2, 2, 3) |
| `SUM(x) OVER (ORDER BY ...)` | এই row পর্যন্ত running total |
| `SUM(x) OVER (PARTITION BY g)` | পুরো group-এর মোট, প্রতিটি row-তে পুনরাবৃত্ত |
| `LAG(x)` / `LEAD(x)` | আগের / পরের row-এর মান |

```text
 GROUP BY department                 PARTITION BY department
 +------------+-------+              +------------+--------+-------+------+
 | Data       | 2     |              | Data       | Arnob  | 190k  | 1    |
 | QA         | 2     |              | Data       | Lubna  | 140k  | 2    |
 +------------+-------+              | QA         | Imtiaz | 120k  | 1    |
   row গুটিয়ে গেছে                      | QA         | Kaniz  |  78k  | 2    |
                                     +------------+--------+-------+------+
                                       সব row রইল, সাথে rank যোগ হলো
```

## বাস্তব জীবনের উপমা

স্কুলের ক্রীড়া দিবসের কথা ভাবুন। `GROUP BY house` হলো চূড়ান্ত স্কোরবোর্ড: প্রতি house-এর মোট পয়েন্ট নিয়ে একটি করে
লাইন। window function হলো দৌড়ের সেই শিট যেখানে প্রত্যেক দৌড়বিদের নিজের লাইন থাকে, আর তার নামের পাশে কেউ লিখে দেন "Blue
house-এ 3য়" (`RANK() OVER (PARTITION BY house ...)`), "Blue house-এর এ পর্যন্ত পয়েন্ট" (running `SUM`) এবং "আগের
দৌড়বিদের চেয়ে 1.2 সেকেন্ড ধীর" (`LAG`)। কারও লাইন হারিয়ে যায় না।

## কোড উদাহরণ

প্রতি বিভাগের ভেতরে কর্মচারীদের rank করুন, বিভাগের মোট বেতন ও পরবর্তী বেশি বেতনের সহকর্মীর সাথে ব্যবধান দেখান:

```sql dataset=hr
SELECT d.name AS department,
       e.first_name,
       e.salary,
       DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS dept_rank,
       SUM(e.salary) OVER (PARTITION BY e.department_id)                      AS dept_payroll,
       LAG(e.salary) OVER (PARTITION BY e.department_id ORDER BY e.salary DESC)
           - e.salary                                                         AS gap_to_previous
FROM employees e
JOIN departments d ON d.id = e.department_id
ORDER BY department, dept_rank;
```

প্রতি group-এ Top-1: প্রতিটি কোর্সের সেরা নম্বর (`RANK` ব্যবহার করায় সমান হলে সব বিজয়ী থাকেন):

```sql dataset=school
WITH ranked AS (
    SELECT c.code,
           s.first_name,
           e.score,
           RANK() OVER (PARTITION BY e.course_id ORDER BY e.score DESC) AS rnk
    FROM enrollments e
    JOIN courses c  ON c.id = e.course_id
    JOIN students s ON s.id = e.student_id
    WHERE e.score IS NOT NULL
)
SELECT code, first_name, score
FROM ranked
WHERE rnk = 1
ORDER BY code;
```

সময়ের সাথে payment-এর running total:

```sql dataset=shop
SELECT paid_at,
       amount,
       SUM(amount) OVER (ORDER BY paid_at) AS received_so_far
FROM payments
ORDER BY paid_at;
```

## ধাপে ধাপে বিশ্লেষণ

1. `PARTITION BY e.department_id` প্রতিটি বিভাগকে আলাদা window বানায়। প্রতি বিভাগে ranking আবার 1 থেকে শুরু হয়।
2. `OVER`-এর ভেতরের `ORDER BY e.salary DESC` "সেরা" বলতে সর্বোচ্চ বেতন বোঝায়। এটি কুয়েরির শেষের `ORDER BY` থেকে স্বাধীন,
   যা শুধু আউটপুট সাজায়।
3. `SUM(e.salary) OVER (PARTITION BY e.department_id)`-এ কোনো `ORDER BY` নেই, তাই frame হলো পুরো partition, আর
   Engineering-এর প্রতিটি row একই মোট দেখায়।
4. `LAG(e.salary)` একই partition ও ক্রমের আগের row-এর বেতন পড়ে। বিভাগের প্রথম জনের আগে কোনো row নেই, তাই ফলাফল NULL এবং
   বিয়োগফলও NULL থাকে।
5. দ্বিতীয় কুয়েরিতে window function-কে একই `SELECT`-এর `WHERE`-এ ফিল্টার করা যায় না, কারণ এটি পরে হিসাব হয়। তাই ranking
   যায় একটি CTE-তে (`WITH ranked AS ...`) এবং বাইরের কুয়েরি রাখে `rnk = 1`।
6. তৃতীয় কুয়েরিতে `SUM(amount) OVER (ORDER BY paid_at)` ডিফল্ট frame ব্যবহার করে - "প্রথম row থেকে বর্তমান row পর্যন্ত", যা
   ঠিক running total। দুটি row-এর `paid_at` একই হলে তারা *peer* হতো এবং দুটিই সম্মিলিত মোট দেখাত; এটি এড়াতে window-র
   `ORDER BY`-তে একটি unique column (যেমন `id`) যোগ করুন।

## আরেকটি উদাহরণ

ফাইন্যান্স টিম দোকানের cash flow-এর একটি চিত্র চায়: প্রতিটি payment কে দিলেন, হঠাৎ ওঠানামা মসৃণ করা একটি **moving
average**, এরপর কত এল, আর মোট আদায়ের তুলনায় payment-টি কত বড়।

```sql dataset=shop
-- A small cash-flow report over all payments
SELECT p.paid_at,
       c.name AS customer,
       p.amount,
       ROUND(AVG(p.amount) OVER (
           ORDER BY p.paid_at
           ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ), 1) AS avg_last_3,
       LEAD(p.amount) OVER (ORDER BY p.paid_at)           AS next_amount,
       ROUND(100.0 * p.amount / SUM(p.amount) OVER (), 1) AS percent_of_all,
       COUNT(*) OVER (PARTITION BY c.id)                  AS payments_by_customer
FROM payments p
JOIN orders o    ON o.id = p.order_id
JOIN customers c ON c.id = o.customer_id
ORDER BY p.paid_at;
```

এখানে নতুন যা আছে:

* `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` একটি স্পষ্ট **frame**: বর্তমান row ও তার আগের দুটি। প্রথম তিনটি `avg_last_3`
  মান হলো `1340.0`, `1390.0` ও `2660.0` - শুরুতে frame-এ স্বাভাবিকভাবেই কম row থাকে।
* `LAG` যেখানে পেছনে তাকায়, `LEAD` সেখানে সামনে তাকায়। শেষ payment-টির (Fuad Hasan-এর `4300.0`) পরে কিছু নেই, তাই তার
  `next_amount` NULL।
* `SUM(p.amount) OVER ()`-এর window খালি: এটি পুরো ফলাফলের মোট `41100.0`, প্রতিটি row-তে। সবচেয়ে বড় payment `9500.0` তার
  `23.1` শতাংশ।
* `COUNT(*) OVER (PARTITION BY c.id)` প্রতিটি row-এর পাশে group-এর সংখ্যা বসায়: Arif Chowdhury তাঁর তিনটি payment-এর
  প্রতিটিতে `3` দেখান, আর রিপোর্টে তখনো `12`টি row-ই থাকে।

## সাধারণ ভুলগুলো

* **WHERE-এ window function ফিল্টার করা।** CTE বা sub-query ব্যবহার করে বাইরে ফিল্টার করুন।
* **ভুল ranking ফাংশন বেছে নেওয়া।** `ROW_NUMBER` সমতা লুকিয়ে ফেলে (সমান দুই বেতনের একটি যেকোনোভাবে #2 হয়ে যায়)। সমান
  মানকে ন্যায্যভাবে দেখতে হলে `RANK` বা `DENSE_RANK`, আর প্রতি group-এ ঠিক একটি row দরকার হলে `ROW_NUMBER` (যেমন
  deduplication-এ)।
* **running total-এ unique নয় এমন ORDER BY।** peer-রা একই running মান পায়; একটি tiebreaker column যোগ করুন।
* **PARTITION BY ভুলে যাওয়া।** তা না দিলে প্রতিটি বিভাগ নয়, পুরো কোম্পানি rank হয়।
* **না ভেবে GROUP BY ও window মেশানো।** এটি চলে - `SUM(SUM(x)) OVER ()` group-এর মোটগুলো যোগ করে - কিন্তু window চলে
  group করার *পরে*, group করা row-গুলোর ওপর।
* **`LAG` টেবিলের ক্রম দেখবে বলে আশা করা।** এটি শুধু window-র `ORDER BY` অনুসরণ করে, আর কিছুই নয়।

## নিজে চেষ্টা করুন

`school` ডেটাসেটে তিনটি অনুশীলন।

1. **row-এ নম্বর দিন।** সবচেয়ে পুরোনো থেকে নতুন শিক্ষক পর্যন্ত (`hired_on`) 1, 2, 3... নম্বর দিন। *প্রত্যাশিত:* 8টি row;
   1 নম্বর `Arif Hossain`, 8 নম্বর `Farhana Yasmin`।
2. **group-এর ভেতরে rank দিন।** প্রতি বিভাগের ভেতরে শিক্ষকদের বেতন অনুসারে rank করুন। *প্রত্যাশিত:* 8টি row; বিভাগ 4-এ
   `Imran Kabir`-এর rank `1` এবং `Farhana Yasmin`-এর `2`।
3. **Running total।** প্রতিটি কোর্স `id` অনুসারে `credits`-এর running total সহ দেখান। *প্রত্যাশিত:* 12টি row; শেষ running
   total `36`।

একটি partition কাগজে হাতে মিলিয়ে দেখুন। সংখ্যা না মিললে আগে `OVER`-এর ভেতরের `ORDER BY` দেখুন।

## ছোট অ্যাসাইনমেন্ট

shop ডেটাসেট নিয়ে:

1. প্রত্যেক গ্রাহকের অর্ডারগুলোকে তারিখের ক্রমে 1, 2, 3... নম্বর দিন (`ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY
   ordered_at)`), তারপর প্রত্যেক গ্রাহকের **প্রথম** অর্ডারটি শুধু রাখুন।
2. প্রতিটি payment-এর পাশে তার method-এর মোট এবং সেই মোটের কত শতাংশ এই payment তা দেখান।
3. একটি CTE-তে `GROUP BY` দিয়ে মাসভিত্তিক আয় বের করুন, তারপর `LAG` দিয়ে আগের মাস থেকে পরিবর্তন দেখান।

## সারসংক্ষেপ

* window function row না গুটিয়েই প্রতিটি row-তে একটি হিসাব করা column যোগ করে।
* `PARTITION BY` = group অনুসারে, `OVER`-এর ভেতরের `ORDER BY` = হিসাবের ক্রম।
* `ROW_NUMBER`, `RANK`, `DENSE_RANK` আলাদা শুধু সমান মান সামলানোর ধরনে।
* `SUM() OVER (ORDER BY ...)` হলো running total; `SUM() OVER (PARTITION BY ...)` group-এর মোট পুনরাবৃত্তি করে।
* `LAG` / `LEAD` একটি row-কে তার প্রতিবেশীর সাথে তুলনা করে।
* window-র ফলাফল ফিল্টার করুন বাইরের কুয়েরি বা CTE-তে। এরপর: ডেটা নিজেই যেন বৈধ থাকে তা নিশ্চিত করা - **constraint**।
