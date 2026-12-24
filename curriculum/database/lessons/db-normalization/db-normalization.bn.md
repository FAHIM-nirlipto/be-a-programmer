---
title: Normalisation - 1NF, 2NF, 3NF ও BCNF
objectives:
  - বাজে ডিজাইনের টেবিলে insert, update ও delete anomaly চিনতে পারা।
  - ধাপে ধাপে first, second ও third normal form প্রয়োগ করা এবং BCNF কী যোগ করে তা জানা।
  - কোন column কোন টেবিলে থাকবে তা ঠিক করতে functional dependency ব্যবহার করা।
  - ইচ্ছাকৃত denormalisation কখন যুক্তিযুক্ত তা ঠিক করা।
quiz:
  - question: একটি টেবিলে phone_numbers নামের column-এ আছে '01711..., 01812...'। এটি কোন normal form ভাঙে?
    options: ["1NF", "2NF", "3NF", "BCNF"]
    explanation: 1NF চায় atomic মান - প্রতি cell-এ একটি মান। একাধিক ফোন নম্বরের জায়গা আলাদা টেবিল, প্রতি নম্বরে একটি row।
  - question: "enrollments(student_id, course_id, term, score, course_title)-এর key হলো (student_id, course_id, term)। course_title কেন সমস্যা?"
    options:
      - "title-এ স্পেস থাকে বলে এটি 1NF ভাঙে"
      - "এটি শুধু course_id-র ওপর নির্ভর করে, যা key-র একটি অংশ - এটি partial dependency, যা 2NF ভাঙে"
      - "এটি transitive dependency, যা শুধু BCNF ভাঙে"
      - "কোনো সমস্যা নেই; title কখনো বদলায় না"
    explanation: course_title নির্ধারিত হয় একা course_id দিয়ে। প্রতি enrolment-এ এটি রাখলে পুনরাবৃত্তি হয় এবং update anomaly-র ঝুঁকি থাকে। এর জায়গা courses-এ।
  - question: "employees(id, name, department_id, department_location)। কোন normal form ভাঙা হয়েছে?"
    options: ["1NF", "2NF", "3NF", "কোনোটি নয়"]
    explanation: id -> department_id -> department_location হলো transitive dependency। location নির্ভর করে বিভাগের ওপর, সরাসরি কর্মচারীর ওপর নয়, তাই এর জায়গা departments-এ।
  - question: school ডেটাসেটে courses-এ teacher_id-র কয়টি ভিন্ন মান আছে (NULL বাদে)?
    explanation: 8 জন শিক্ষকের সবাই অন্তত একটি কোর্স পড়ান, আর Nasrin, Maya ও Sadia পড়ান দুটি করে। একটি flat spreadsheet-এ প্রতিটি কোর্স row-তে শিক্ষকের নাম একবার করে লিখতে হতো; normalised ডিজাইনে তা teachers-এ একবারই থাকে।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: Math-এর শিক্ষক প্রতিটি ছাত্রের জন্য একবার করে রাখা। শুধু একটি কপি update করলে টেবিল বলতে থাকে Math-এর দুজন শিক্ষক - একটি update anomaly। normalised ডিজাইনে শিক্ষক courses টেবিলে একবারই থাকেন।
  - question: "একটিমাত্র টেবিল (student, course, teacher) রাখে। Physics-এর একমাত্র ছাত্রটি চলে গেল, row-টি মুছে ফেলা হলো, আর এখন কেউ জানে না Physics কে পড়ান। একে কী বলে?"
    options:
      - "delete anomaly"
      - "deadlock"
      - "phantom read"
      - "dirty read"
    explanation: একটি তথ্য (enrolment) মুছতে গিয়ে আরেকটি তথ্য (কোর্সটি কে পড়ান) নষ্ট হলো, কারণ দুটিই একই row-তে ছিল। আলাদা টেবিল এই সমস্যা দূর করে।
---

## কেন এটা গুরুত্বপূর্ণ

বাজে টেবিল ডিজাইন প্রথম দিনেই ব্যর্থ হয় না। ধীরে ধীরে হয়: একজন গ্রাহকের ঠিকানা এক row-তে বদলানো হলো কিন্তু আরও তিনটিতে নয়,
কোনো পণ্য যোগ করা যায় না কারণ তার এখনো অর্ডার নেই, কোনো কোর্সের শেষ enrolment মুছলে কে পড়ান তার একমাত্র রেকর্ডটিও মুছে যায়।
এই **anomaly**-গুলো এমন রিপোর্ট বানায় যা একে অন্যের সাথে মেলে না, আর ডেটা একবার অসামঞ্জস্যপূর্ণ হয়ে গেলে কোন কপিটি সত্যি তা
কেউ জানে না।

**Normalisation** হলো কয়েকটি সহজ পরীক্ষা, যা প্রতিটি তথ্য **ঠিক একবার** রেখে এই ঝুঁকিগুলো দূর করে। এই একাডেমির school, shop ও
hr ডেটাসেট এভাবেই ডিজাইন করা, এবং schema review করতে গিয়ে reviewer প্রথমে যা যা দেখেন তার মধ্যে এটি অন্যতম।

## সহজ ব্যাখ্যা

ডেটাবেস আসার আগে স্কুলের অফিস যে spreadsheet ব্যবহার করত সেখান থেকে শুরু করা যাক:

```text
 student      | city  | courses                 | teacher         | teacher_dept
 -------------+-------+-------------------------+-----------------+-------------
 Ayesha Khan  | Dhaka | MATH101, SCI101         | Nasrin, Maya    | Maths, Sci.
 Rahim Uddin  | Ctg   | MATH201                 | Rafiq Islam     | Mathematics
```

**Functional dependency**: "A নির্ধারণ করে B" (A -> B), যদি A জানলে ঠিক একটি B জানা যায়। `course_id -> title`,
`teacher_id -> department_id`, `student_id -> city`।

**1NF - atomic মান, কোনো repeating group নয়।** প্রতি cell-এ একটি মান, প্রতি row-তে একটি তথ্য। ওপরের `courses` cell-এ একটি তালিকা
আছে, তাই ভাগ করুন: প্রতি ছাত্র-কোর্সে একটি করে row।

**2NF - কোনো partial dependency নয়।** যে টেবিলের key কয়েকটি column মিলে, সেখানে প্রতিটি non-key column-কে **পুরো** key-র ওপর
নির্ভর করতে হবে। `(student_id, course_id) -> score, title`-এ title শুধু `course_id`-র ওপর নির্ভর করে, তাই এটি যায় একটি
`courses` টেবিলে।

**3NF - কোনো transitive dependency নয়।** non-key column নির্ভর করে key-র ওপর, পুরো key-র ওপর **এবং key ছাড়া আর কিছুর ওপর নয়**।
`course_id -> teacher_id -> teacher_dept`: বিভাগটি নির্ভর করে শিক্ষকের ওপর, কোর্সের ওপর নয়, তাই এটি থাকে `teachers`-এ।

**BCNF** 3NF-কে আরও কড়া করে: প্রতিটি determinant (তীরের বাঁ পাশের যেকোনো কিছু) candidate key হতে হবে। 3NF মানে কিন্তু BCNF ভাঙে এমন
টেবিল বিরল - সাধারণত সেগুলোর দুটি overlapping composite candidate key থাকে।

ফলাফলটি ঠিক school schema:

```text
 departments(id, name)
 teachers(id, full_name, department_id -> departments, ...)
 students(id, first_name, last_name, city, ...)
 courses(id, code, title, department_id -> departments, teacher_id -> teachers)
 enrollments(student_id -> students, course_id -> courses, term, score)
             PRIMARY KEY (student_id, course_id, term)
```

## বাস্তব জীবনের উপমা

একটি পরিবার দাদির ফোন নম্বর পাঁচটি ঘরে পাঁচটি স্টিকি নোটে লিখে রেখেছে। তিনি নম্বর বদলালে কেউ তিনটি নোট হালনাগাদ করেন, দুটি ভুলে
যান - আর এখন পরিবারে দুটি "আসল" নম্বর। normalised সমাধান হলো ফোনের পাশে একটি ঠিকানা-খাতা, আর বাকি সব ঘরে শুধু লেখা "ঠিকানা-খাতা
দেখুন"। ঐ নির্দেশটাই foreign key; আর খাতাটি সেই টেবিল যেখানে তথ্যটি একবারই থাকে।

## কোড উদাহরণ

normalised টেবিলগুলো থেকে join দিয়ে সব সময় আসল spreadsheet-টি আবার গড়া যায় - কিছুই হারায়নি:

```sql dataset=school
SELECT s.first_name || ' ' || s.last_name AS student,
       s.city,
       c.code,
       t.full_name AS teacher,
       d.name      AS teacher_dept
FROM enrollments e
JOIN students s     ON s.id = e.student_id
JOIN courses c      ON c.id = e.course_id
LEFT JOIN teachers t ON t.id = c.teacher_id
LEFT JOIN departments d ON d.id = t.department_id
WHERE s.id IN (1, 2)
ORDER BY student, c.code;
```

আর update anomaly উধাও: একজন শিক্ষকের নাম বদলানো মানে একটি row, এবং প্রতিটি রিপোর্ট সঙ্গে সঙ্গে তা দেখে।

```sql dataset=school
UPDATE teachers SET full_name = 'Dr. Maya Chowdhury' WHERE id = 3;

SELECT c.code, c.title, t.full_name
FROM courses c
JOIN teachers t ON t.id = c.teacher_id
WHERE t.id = 3;
```

## ধাপে ধাপে বিশ্লেষণ

1. spreadsheet-এ cell-এর ভেতর তালিকা ছিল (1NF ভাঙে) এবং শিক্ষক ও বিভাগের নাম পুনরাবৃত্ত হতো (2NF ও 3NF ভাঙে)।
2. তালিকাটি প্রতি enrolment-এ একটি করে row-তে ভাগ করলে 1NF হয়। natural key দাঁড়ায় `(student, course, term)`।
3. যা শুধু ছাত্রের ওপর নির্ভর করে (নাম, শহর) তা যায় `students`-এ; যা শুধু কোর্সের ওপর নির্ভর করে (title, credits) তা যায়
   `courses`-এ। এটাই 2NF: `enrollments`-এ থাকে শুধু `score`, যার জন্য পুরো key লাগে।
4. শিক্ষকের বিভাগ নির্ভর করত শিক্ষকের ওপর, কোর্সের ওপর নয়, তাই এটি যায় `teachers`-এ - 3NF।
5. প্রথম কুয়েরি পাঁচটি টেবিল join করে Ayesha ও Rahim-এর spreadsheet row-গুলো আবার বানায়। প্রতিটি মান আসে ঠিক এক জায়গা থেকে।
6. দ্বিতীয় স্ক্রিপ্টটি শিক্ষকের একটি row update করে। Maya-র পড়ানো দুটি কোর্সই নতুন নাম দেখায় - কোনো কপি বাদ পড়েনি, কারণ কোনো
   কপিই নেই।

## আরেকটি উদাহরণ

স্কুলের ক্যান্টিন প্রতিটি অর্ডার একটি শিটে লিখে রাখে। এবার decomposition-টি করি **SQL দিয়ে**: শিটটি লোড করুন, dependency-গুলো পড়ে
নিন, `SELECT DISTINCT` দিয়ে চারটি টেবিলে ভাগ করুন, তারপর আবার গড়ে প্রমাণ করুন যে কিছু হারায়নি।

dependency-গুলো হলো `order_no -> ordered_on, phone`, `phone -> customer name`, `item -> price` এবং `(order_no, item) -> qty`।

```sql dataset=school
CREATE TABLE order_sheet (
    order_no INTEGER, ordered_on TEXT, phone TEXT, customer TEXT,
    item TEXT, price INTEGER, qty INTEGER,
    PRIMARY KEY (order_no, item)
);
INSERT INTO order_sheet VALUES
 (1, '2025-05-01', '0171', 'Rina', 'Tea',     10, 2),
 (1, '2025-05-01', '0171', 'Rina', 'Singara', 15, 4),
 (2, '2025-05-02', '0182', 'Sami', 'Tea',     10, 1),
 (3, '2025-05-03', '0171', 'Rina', 'Tea',     10, 3);

CREATE TABLE c_customers AS SELECT DISTINCT phone, customer AS name FROM order_sheet;
CREATE TABLE c_items     AS SELECT DISTINCT item, price FROM order_sheet;
CREATE TABLE c_orders    AS SELECT DISTINCT order_no, ordered_on, phone FROM order_sheet;
CREATE TABLE c_lines     AS SELECT order_no, item, qty FROM order_sheet;

SELECT o.order_no, c.name, l.item, i.price, l.qty
FROM c_lines l
JOIN c_orders o    ON o.order_no = l.order_no
JOIN c_customers c ON c.phone = o.phone
JOIN c_items i     ON i.item = l.item
ORDER BY o.order_no, l.item;
```

এখানে নতুন যা আছে:

* প্রতিটি তীরের বাঁ পাশ একটি টেবিলের key হয়েছে: গ্রাহকের জন্য `phone`, item-এর জন্য `item`, অর্ডারের জন্য `order_no`, আর লাইনের
  জন্য `(order_no, item)`।
* `customer` `order_no`-র ওপর নির্ভর করত শুধু `phone`-এর **মাধ্যমে** - একটি transitive dependency, তাই সেটি পেল নিজের টেবিল।
* join-টি মূল শিটের একই `4`টি row ফেরত দেয়। যে ভাগ করা টেবিল কোনো row না হারিয়ে বা নতুন না বানিয়ে আবার join করা যায় তাকে বলে
  **lossless**।
* "Tea-র দাম 10" এখন তিনবারের বদলে একবার রাখা। ক্যান্টিনকে প্রতি অর্ডারের সময়ের দাম মনে রাখতে হলে `c_lines`-এও একটি
  `unit_price` column লাগবে।
* `CREATE TABLE ... AS SELECT` ডেটা কপি করে, কিন্তু key বা constraint **নয়**। আসল migration-এ আগে key-সহ `CREATE TABLE` লিখবেন,
  তারপর `INSERT INTO ... SELECT DISTINCT` ব্যবহার করবেন।

## কখন denormalise করবেন

normalised ডিজাইন **transactional** সিস্টেমের (OLTP) জন্য ঠিক, যেখানে ডেটা অবিরাম বদলায়। **reporting**-এর জন্য (data warehouse,
dashboard) টিমগুলো ইচ্ছা করেই বাড়তি ডেটা রাখে - star schema, summary table, অ্যাপ্লিকেশন বা trigger দিয়ে হালনাগাদ রাখা
`order_total` column - কারণ সেখানে লেখার চেয়ে পড়া অনেক অনেক বেশি। denormalise করুন কেবল পড়ার সত্যিকারের সমস্যা মেপে দেখার পর,
এবং কপিগুলো কে সামঞ্জস্যপূর্ণ রাখবে তা নথিভুক্ত করুন।

খেয়াল করুন, shop-এর `order_items.unit_price` দেখতে `products.price`-এর ডুপ্লিকেট হলেও তা নয়: এটি **অর্ডারের সময়ের** দাম রাখে, যা
আলাদা একটি তথ্য।

## সাধারণ ভুলগুলো

* **column-এ তালিকা রাখা** (কমা দিয়ে আলাদা id, foreign key-র JSON array)। এগুলো ঠিকভাবে join বা constrain করা যায় না।
* "একটা join বাঁচাতে" **বর্ণনামূলক column child টেবিলে কপি করা।** key-র ওপর join সস্তা; অসামঞ্জস্যপূর্ণ ডেটা দামি।
* **অতিরিক্ত normalise করা।** একজনের first name ও last name আলাদা টেবিলে নেওয়া normalisation নয় - এতে শুধু join বাড়ে।
* **"একই মান" আর "একই তথ্য" গুলিয়ে ফেলা।** ঐতিহাসিক দাম, invoice-এ ঠিকানার snapshot আর audit ডেটা আবার রাখা বৈধ।
* **sync-এর পরিকল্পনা ছাড়া denormalise করা।** প্রতিটি কপির একজন দায়িত্বশীল ও সঠিক থাকার একটি উপায় দরকার।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন - সমস্যা চেনা থেকে কুয়েরি দিয়ে dependency পরীক্ষা পর্যন্ত।

1. **কোন form ভাঙা তা বলুন।** `marks(student_id, subject, marks, student_name)`-এর key `(student_id, subject)`। *প্রত্যাশিত:* এটি 2NF
   ভাঙে, কারণ `student_name` একা `student_id`-র ওপর নির্ভর করে; এটিকে একটি `students` টেবিলে সরান।
2. **টেবিল ভাগ করুন।** `books(id, title, publisher_id, publisher_city)`-এর key `id`। *প্রত্যাশিত:* এটি 3NF ভাঙে; ফলাফল
   `books(id, title, publisher_id)` এবং `publishers(id, city)`।
3. **একটি dependency পরীক্ষা করুন।** `shop` ডেটাসেটে `order_items`-এ `product_id -> unit_price` কি খাটে? `product_id` দিয়ে group
   করুন এবং একাধিক ভিন্ন `unit_price` আছে এমন group রাখুন। *প্রত্যাশিত:* 3টি row, পণ্য 1, 5 ও 7-এর জন্য - অর্থাৎ dependency-টি
   খাটে না, এবং `unit_price` যথার্থই `order_items`-এ থাকে।

dependency হলো ব্যবসার একটি নিয়ম, শুধু আজকের ডেটা সম্পর্কে কোনো কথা নয়: কুয়েরি এটিকে ভুল প্রমাণ করতে পারে, কিন্তু নিশ্চিত করতে
পারে কেবল ব্যবসা।

## ছোট অ্যাসাইনমেন্ট

একটি জিম সব কিছু এক শিটে রাখে: `member_name, member_phone, plan_name, plan_price, trainer_name, trainer_phone, session_date,
session_room`। যে functional dependency-গুলো দেখতে পান লিখুন, শিটটিকে primary ও foreign key-সহ 3NF টেবিলে ভাগ করুন,
`CREATE TABLE` স্টেটমেন্টগুলো লিখুন, এবং শেষে join-সহ এমন `SELECT` লিখুন যা মূল শিটটি আবার বানায়।

## সারসংক্ষেপ

* Normalisation প্রতিটি তথ্য একবার রেখে insert, update ও delete anomaly এড়ায়।
* 1NF: atomic মান। 2NF: composite key-র অংশবিশেষের ওপর নির্ভরতা নেই। 3NF: অন্য non-key column-এর মাধ্যমে নির্ভরতা নেই। BCNF:
  প্রতিটি determinant একটি candidate key।
* রিপোর্টের দরকার হলে join দিয়ে flat চিত্রটি আবার গড়া যায়।
* পড়া-প্রধান reporting-এর জন্য ভেবেচিন্তে denormalise করুন, দুর্ঘটনাবশত কখনো নয়।
* এরপর: **query optimisation** - ভালো ডিজাইনের কুয়েরিগুলোকে দ্রুত করা।
