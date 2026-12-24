---
title: "QA র জন্য SQL: স্ক্রিনের পেছনের ডেটা যাচাই"
objectives:
  - অ্যাপ্লিকেশন কী সংরক্ষণ করেছে তা যাচাই করতে SELECT, WHERE, JOIN, GROUP BY ও HAVING ব্যবহার করা।
  - data-quality defect খুঁজে বের করা - NULL, duplicate, orphan এবং ভাঙা business rule।
  - IS NULL, COUNT(column) ও COALESCE দিয়ে NULL সঠিকভাবে সামলানো।
  - পাইথনের sqlite3 ও parameterised query দিয়ে স্বয়ংক্রিয় টেস্ট থেকে ডেটা যাচাই করা।
quiz:
  - question: যেসব শিক্ষার্থীর কোনো email নেই তাদের কোন শর্ত দিয়ে খুঁজে পাওয়া যায়?
    options: ["WHERE email = NULL", "WHERE email IS NULL", "WHERE email = ''", "WHERE NOT email"]
    explanation: NULL এর সাথে = দিয়ে যেকোনো তুলনার ফল unknown (কখনো true নয়)। IS NULL / IS NOT NULL ব্যবহার করুন।
  - question: enrollments টেবিলে 10টি row আছে; 3টিতে score NULL। SELECT COUNT(*), COUNT(score) কী রিটার্ন করবে?
    options: ["10, 10", "10, 7", "7, 7", "3, 10"]
    explanation: COUNT(*) row গোনে; COUNT(column) শুধু non-NULL মান গোনে।
  - question: "পাইথনের sqlite3 এটি চালায়। কী প্রিন্ট হবে?"
    explanation: GROUP BY একই email গুলো একত্র করে; HAVING শুধু একাধিক row ওয়ালা গ্রুপ রাখে - অর্থাৎ duplicate গুলো।
  - question: UI test একজন ব্যবহারকারী register করার পর সরাসরি ডেটাবেসে query করবেন কেন?
    options:
      - "UI কে মোটেও বিশ্বাস করা যায় না"
      - "আসলে কী সংরক্ষিত হলো তা যাচাই করতে - সঠিক মান, default, hash করা password, কোনো duplicate row নেই - যা UI হয়তো দেখায় না"
      - "ক্লিক করার চেয়ে SQL দ্রুত বলে"
      - "production এর ডেটা মুছতে"
    explanation: সত্যের আসল উৎস হলো ডেটাবেস। স্ক্রিনে সাফল্যের বার্তা প্রমাণ করে না যে সঠিক ডেটা সেভ হয়েছে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "\"= NULL\" কোনো row মেলায় না, আর AVG NULL কে উপেক্ষা করে, তাই এটি শুধু 80 আর 40 এর গড় করে।"
  - question: আপনি রিপোর্টে প্রতিটি course চান, যাদের কোনো enrollment নেই তাদেরও। কোন ধরনের query সঠিক?
    options:
      - "courses INNER JOIN enrollments, তারপর COUNT(*)"
      - "courses LEFT JOIN enrollments, তারপর COUNT(enrollments.student_id)"
      - "enrollments LEFT JOIN courses, তারপর COUNT(*)"
      - "courses INNER JOIN enrollments, সাথে WHERE student_id IS NULL"
    explanation: LEFT JOIN মিল না থাকা course ও রাখে, আর ডান দিকের টেবিলের কলাম গুনলে তাদের জন্য 0 আসে। COUNT(*) দিত 1।
exercise:
  prompt: >
    পাইথনের built-in sqlite3 দিয়ে একটি ডেটার নিয়ম যাচাই করুন: প্রতিটি order এর total তার item গুলোর যোগফলের সমান হতে
    হবে। SQL query টি সম্পূর্ণ করুন যাতে যেসব order এর সংরক্ষিত total মেলে না তাদের id ফেরত আসে, তারপর প্রোগ্রাম সেগুলো
    প্রিন্ট করে।
  hint: "JOIN items i ON i.order_id = o.id GROUP BY o.id, o.total HAVING o.total <> SUM(i.qty * i.unit_price) ORDER BY o.id"
---

## কেন এটা গুরুত্বপূর্ণ

স্ক্রিন যা দেখায় আর সিস্টেম যা সেভ করেছে, দুটো সবসময় এক নয়। একটি registration পেজ "Success!" বলেও ফোন নম্বরটি ভুল কলামে
রাখতে পারে, duplicate account বানাতে পারে বা একটি আবশ্যিক ফিল্ড খালি রেখে দিতে পারে। কোনো JOIN row বাদ দিয়ে দিলে
রিপোর্ট ভুল হতে পারে। যে QA ইঞ্জিনিয়ার SQL লিখতে পারেন, তিনি সরাসরি **সত্যের উৎস** যাচাই করেন, test data প্রস্তুত করেন,
data-quality defect খুঁজে পান এবং অনেক ধারালো bug report লেখেন ("order 2 এর total 450, অথচ item গুলোর যোগফল 400")।
বেশিরভাগ QA চাকরির বিবরণে এবং অনেক QA ইন্টারভিউতে SQL থাকে।

## সহজ ব্যাখ্যা

যাচাইয়ের জন্য আপনার যে মূল statement গুলো দরকার, সবই `SELECT`:

```text
 SELECT columns            কী দেখাবেন
 FROM table                row গুলো কোথা থেকে আসবে
 JOIN other ON condition   সম্পর্কিত টেবিল যুক্ত করা
 WHERE condition           row বাছাই (grouping এর আগে)
 GROUP BY columns          প্রতি গ্রুপে ফলাফলের একটি row
 HAVING condition          গ্রুপ বাছাই (grouping এর পরে)
 ORDER BY columns          সাজানো - কখনো default ক্রম ধরে নেবেন না
```

QA র সাধারণ প্রশ্নগুলো সাধারণ কিছু query তে পরিণত হয়:

| QA র প্রশ্ন | SQL প্যাটার্ন |
|---|---|
| রেকর্ডটি কি ঠিকভাবে সেভ হয়েছে? | `SELECT ... WHERE id = ?` |
| আবশ্যিক মান কি নেই? | `WHERE column IS NULL` |
| duplicate আছে? | `GROUP BY key HAVING COUNT(*) > 1` |
| orphan (parent ছাড়া child) আছে? | `LEFT JOIN parent ... WHERE parent.id IS NULL` |
| total গুলো মেলে? | `GROUP BY ... HAVING stored_total <> SUM(...)` |
| কোনো নিয়ম কি মানা হচ্ছে? | `WHERE NOT (rule)` - ফলাফল খালি থাকা উচিত |

**NULL** মানে "অজানা/নেই"। এটি বিশেষ যত্ন চায়: `= NULL` কখনো true হয় না (`IS NULL` ব্যবহার করুন), `COUNT(column)` NULL
বাদ দেয়, `AVG` সেগুলো উপেক্ষা করে, আর `COALESCE(x, 0)` সেগুলোর জায়গায় মান বসায়। অনেক রিপোর্টিং বাগ আসলে NULL এর বাগ।

টেস্টারদের নিরাপত্তার নিয়ম: যাচাই করুন `SELECT` দিয়ে; ডেটা বদলান শুধু test environment এ; আর automation এ সবসময়
**parameterised query** (`?` placeholder) ব্যবহার করুন, কখনো string concatenation নয়।

## বাস্তব জীবনের উপমা

ডেটাবেস যাচাই করা হলো অনলাইন পেমেন্টের পর "Payment successful" পেজে ভরসা না করে ব্যাংক statement দেখার মতো। পেজটি একটি
বার্তা; statement হলো রেকর্ড। সতর্ক হিসাবরক্ষক শুধু একটি একটি লাইন পড়েন না - তিনি দেখেন যোগফল মিলছে কিনা, কোনো লেনদেন
দুবার এসেছে কিনা, আর প্রতিটি transfer এর একজন প্রাপক আছে কিনা। এগুলোই ঠিক উপরের duplicate, orphan আর total যাচাই।

## কোড উদাহরণ

এই query গুলো একাডেমির `school` dataset এর (students, courses, teachers, enrollments) উপর চলে। প্রতিটিতে **Run** চাপুন।

যেসব শিক্ষার্থীর email নেই (অনুপস্থিত ডেটার যাচাই):

```sql dataset=school
SELECT id, first_name, last_name, grade
FROM students
WHERE email IS NULL
ORDER BY id;
```

Duplicate যাচাই - email গুলো unique হলে কোনো row আসা উচিত নয় (NULL গুলো এখানে duplicate হিসেবে গ্রুপ করা হয়নি):

```sql dataset=school
SELECT email, COUNT(*) AS copies
FROM students
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1;
```

Orphan যাচাই - এমন enrollment যা অস্তিত্বহীন শিক্ষার্থী বা course এর দিকে ইশারা করে (খালি থাকা উচিত):

```sql dataset=school
SELECT e.student_id, e.course_id, e.term
FROM enrollments e
LEFT JOIN students s ON s.id = e.student_id
LEFT JOIN courses c  ON c.id = e.course_id
WHERE s.id IS NULL OR c.id IS NULL;
```

প্রতি term এ grade পাওয়া ও না-পাওয়া enrollment - `COUNT(*)` বনাম `COUNT(score)` লক্ষ করুন:

```sql dataset=school
SELECT term,
       COUNT(*)              AS enrollments,
       COUNT(score)          AS graded,
       COUNT(*) - COUNT(score) AS ungraded,
       ROUND(AVG(score), 1)  AS avg_score
FROM enrollments
GROUP BY term
ORDER BY term;
```

Business rule যাচাই - যেসব course এ কোনো শিক্ষক নিযুক্ত নেই:

```sql dataset=school
SELECT c.code, c.title, d.name AS department
FROM courses c
JOIN departments d ON d.id = c.department_id
WHERE c.teacher_id IS NULL;
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম query টি `IS NULL` ব্যবহার করে। বদলে `= NULL` করে আবার চালান: সাতজন শিক্ষার্থীর email না থাকলেও শূন্য row আসবে।
   এই নীরব পার্থক্যের জন্যই NULL handling ইন্টারভিউয়ের চিরকালীন বিষয়।
2. duplicate যাচাই email অনুযায়ী গ্রুপ করে এবং একের বেশি আকারের গ্রুপ রাখে। খালি ফলাফল মানে **pass**।
3. orphan যাচাই `LEFT JOIN` ব্যবহার করে, যাতে শিক্ষার্থী বা course না থাকলেও enrollment টিকে থাকে; তারপর join করা টেবিলে
   `IS NULL` ঠিক সেই ভাঙা সংযোগগুলো খুঁজে পায়। foreign key র orphan ঠেকানোর কথা - এটি সেটি যাচাই করে।
4. per-term রিপোর্টে `COUNT(*)` সব row গোনে আর `COUNT(score)` শুধু grade পাওয়াগুলো; দুটোর পার্থক্যই ungraded সংখ্যা, আর
   `AVG` চুপচাপ NULL গুলো উপেক্ষা করে।
5. শেষ query টি একটি business-rule যাচাই: প্রতিটি course এর কি শিক্ষক আছেন? এটি CS202 ফেরত দেয়, যা আপনি রিপোর্ট করবেন
   (অথবা নিশ্চিত করবেন যে "শিক্ষক এখনও নিযুক্ত হননি" অবস্থাটি প্রত্যাশিত)।

## আরেকটি উদাহরণ

release এর আগে আপনি যাচাইগুলো একটি একটি করে চালিয়ে ফল মনে রাখতে চান না। `UNION ALL` কয়েকটি গণনার query কে সাজিয়ে **একটি
health report** বানায়, প্রতি নিয়মে একটি row। এটি একই `school` dataset এ চলে।

```sql dataset=school
SELECT 'score out of range' AS check_name, COUNT(*) AS violations
FROM enrollments
WHERE NOT (score BETWEEN 0 AND 100)
UNION ALL
SELECT 'ungraded enrollment', COUNT(*)
FROM enrollments
WHERE score IS NULL
UNION ALL
SELECT 'student without email', COUNT(*)
FROM students
WHERE email IS NULL
UNION ALL
SELECT 'course without teacher', COUNT(*)
FROM courses
WHERE teacher_id IS NULL;
```

এখানে নতুন যা আছে:

* `WHERE NOT (rule)` সেই row গুলো বাছে যেগুলো নিয়ম **ভাঙে**, তাই 0 মানে নিয়মটি মানা হচ্ছে।
* `UNION ALL` একই সংখ্যক কলামওয়ালা result set জোড়ে। কলামের নাম আসে প্রথম query থেকে।
* রিপোর্টের row গুলো হলো `score out of range: 0`, `ungraded enrollment: 3`, `student without email: 7` এবং
  `course without teacher: 1`।
* আবার সেই NULL এর ফাঁদ: ungraded row এর জন্য `NOT (NULL BETWEEN 0 AND 100)` হলো unknown, তাই প্রথম যাচাই সেটি গোনে না।
  অনুপস্থিত মানের জন্য আলাদা যাচাই দরকার।

## সাধারণ ভুলগুলো

* **`IS NULL` এর বদলে `= NULL`।** সবসময় খালি ফল দেয়।
* **যাচাইয়ে inner join।** inner JOIN ঠিক সেই orphan row গুলোই লুকিয়ে ফেলে যেগুলো আপনি খুঁজছেন; `LEFT JOIN` ব্যবহার করুন।
* **স্বয়ংক্রিয় যাচাইয়ে ORDER BY না দেওয়া।** row এর ক্রমের নিশ্চয়তা নেই; list তুলনা করা টেস্ট flaky হয়ে যায়।
* **WHERE বনাম HAVING।** aggregate এর শর্ত (`COUNT(*) > 1`) বসবে `HAVING` এ।
* **production এ টেস্ট করা।** সেখানে শুধু অনুমতি নিয়ে read-only query চালান; কখনো `UPDATE` বা `DELETE` নয়।
* **টেস্ট কোডে string জোড়া দিয়ে SQL বানানো।** placeholder ব্যবহার করুন - টেস্ট কোড আপনি যা ভাবেন তার চেয়ে বেশি বার আসল
  কোডে কপি হয়।

## নিজে চেষ্টা করুন

`school` dataset এ তিনটি query।

1. **রেকর্ড খুঁজুন।** `Dhaka` র grade 9 এর শিক্ষার্থীদের id, id অনুযায়ী সাজিয়ে তালিকা করুন।
   *প্রত্যাশিত:* `1` এবং `19`।
2. **গ্রুপ করে বাছুন।** যেসব শহরে 3 জনের বেশি শিক্ষার্থী, সেগুলো সংখ্যাসহ দেখান।
   *প্রত্যাশিত:* একটি row, `Dhaka` ও `7`।
3. **দুর্বল গড় খুঁজুন।** `courses` ও `enrollments` join করে যেসব course এর গড় score 70 এর কম, তাদের code, code অনুযায়ী
   সাজিয়ে দেখান। *প্রত্যাশিত:* `MATH101`, `MATH201`, `SCI202`।

কিছুই ফেরত না দেওয়া যাচাইকে বিশ্বাস করার আগে ইচ্ছা করে ডেটা বা শর্ত ভেঙে নিশ্চিত হন যে সেটি কিছু ফেরত দিতে পারে।

## ছোট অ্যাসাইনমেন্ট

`shop` dataset ব্যবহার করে পাঁচটি data-quality যাচাই লিখুন এবং প্রতিটি পাস করে কিনা লিখে রাখুন: (1) ঋণাত্মক বা শূন্য stock
ওয়ালা active product; (2) কোনো order item ছাড়া order; (3) যেসব payment এর amount তার order এর item total থেকে আলাদা;
(4) duplicate email ওয়ালা customer; (5) `DELIVERED` চিহ্নিত অথচ কোনো payment নেই এমন order। যে যাচাই row ফেরত দেয়, তার
জন্য একটি bug report title লিখুন।

## সারসংক্ষেপ

* সত্যের উৎস যাচাই করুন: শুধু স্ক্রিন নয়, ডেটাবেস।
* `IS NULL`, `COUNT(column)` ও `COALESCE` ভেবেচিন্তে ব্যবহার করুন - NULL অনেক রিপোর্টিং বাগের কারণ।
* যাচাইয়ের প্যাটার্নগুলো শিখুন: অনুপস্থিত মান, duplicate (`GROUP BY ... HAVING`), orphan (`LEFT JOIN ... IS NULL`),
  total এবং business rule।
* খালি ফলাফল সাধারণত মানে যাচাই পাস।
* parameterised query ও স্থির ক্রম দিয়ে যাচাই automate করুন।
