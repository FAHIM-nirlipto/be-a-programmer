---
title: "3NF পর্যন্ত normalization, index এবং migration"
objectives:
  - চওড়া ও পুনরাবৃত্তিতে ভরা টেবিলে insert, update ও delete anomaly চিনতে পারা।
  - একটি টেবিলকে ধাপে ধাপে first, second ও third normal form এ normalize করা।
  - আপনার API আসলে যে কুয়েরি গুলো চালায় সেগুলোর জন্য index যোগ করা এবং EXPLAIN QUERY PLAN দিয়ে যাচাই করা।
  - versioned migration (Flyway বা Django migration) দিয়ে চালু ডেটাবেসের schema নিরাপদে বদলানো।
quiz:
  - question: "order_lines(order_id, product_id, quantity, product_name) টেবিলের key হলো (order_id, product_id)। product_name কোন normal form ভাঙে?"
    options: ["1NF", "2NF - এটি composite key এর শুধু একটি অংশের উপর নির্ভর করে", "শুধু 3NF", "কোনোটিই না, ঠিকই আছে"]
    explanation: product_name শুধু product_id এর উপর নির্ভর করে, পুরো key এর উপর নয়। এই আংশিক নির্ভরতাই 2NF লঙ্ঘন - এটিকে products টেবিলে সরিয়ে নিন।
  - question: shop এর order_items টেবিলে unit_price রাখা আছে, যদিও products এও price আছে। এটি কি normalization এর ভুল?
    options:
      - "হ্যাঁ - ডুপ্লিকেট কলাম সবসময় মুছে ফেলতে হয়"
      - "না - unit_price আলাদা একটি তথ্য: অর্ডার দেওয়ার মুহূর্তের দাম, ক্যাটালগের দাম বদলালেও যা বদলানো চলবে না"
      - "হ্যাঁ - এটি 1NF ভাঙে"
      - "না - দামের ক্ষেত্রে normalization খাটে না"
    explanation: normalization একই তথ্যের কপি সরায়। পুরোনো দাম অর্ডার লাইনের নিজস্ব একটি তথ্য। এটিকে কপি ধরলে দাম বদলালেই পুরোনো ইনভয়েসগুলো নতুন করে লেখা হয়ে যেত।
  - question: আপনার API মিনিটে হাজার হাজার বার `SELECT * FROM orders WHERE customer_id = ?` চালায় এবং টেবিলে কোটি কোটি না হলেও লক্ষ লক্ষ row আছে। কোনটি সবচেয়ে বেশি সাহায্য করবে?
    options:
      - "orders(customer_id) এর উপর একটি index"
      - "orders এর প্রতিটি কলামে index"
      - "foreign key সরিয়ে ফেলা"
      - "SELECT এর বদলে SELECT DISTINCT"
    explanation: যে কলামে filter করা হচ্ছে সেটিতে index দিলে পুরো টেবিল স্ক্যানের বদলে দ্রুত lookup হয়। সব কলামে index দিলে সামান্য লাভের বিনিময়ে প্রতিটি INSERT ও UPDATE ধীর হয়ে যায়।
  - question: V3__add_phone.sql নামের একটি migration ফাইল production এ আগেই চলে গেছে। আপনি তাতে একটি typo দেখলেন। কী করা উচিত?
    options:
      - "V3 এডিট করে আবার deploy করা"
      - "repository থেকে V3 মুছে ফেলা"
      - "সমস্যাটি ঠিক করে এমন একটি নতুন migration V4 লেখা"
      - "শুধু production এ হাতে ঠিক করা SQL চালানো"
    explanation: প্রয়োগ হয়ে যাওয়া migration হলো ইতিহাস। Flyway checksum যাচাই করে এডিট করা ফাইল প্রত্যাখ্যান করে; Django সেটি আর কখনো চালাবেই না। সবসময় নতুন migration দিয়ে সামনের দিকে ঠিক করুন, যাতে সব environment একই অবস্থায় থাকে।
  - question: দ্বিতীয় স্টেটমেন্টের query plan এর detail কলামে কী লেখা থাকবে? (ধরে নিন shop dataset, যেখানে orders.customer_id তে এখনো কোনো index নেই।)
    explanation: SEARCH ... USING INDEX মানে SQLite সরাসরি মিলে যাওয়া entry গুলোতে চলে যায়। index না থাকলে plan এ লেখা থাকত SCAN orders - প্রতিটি row পড়া হয়। (শুধু id সিলেক্ট করলে SQLite এমনকি COVERING INDEX লিখত, কারণ কুয়েরির যা দরকার তার সবটাই index এ আছে।)
  - question: একটি চওড়া export কে SELECT DISTINCT দিয়ে ভাগ করা হলো। এটি কী প্রিন্ট করে?
    explanation: রসিদ 3টি, কিন্তু আলাদা (phone, name) জোড়া মাত্র 2টি। DISTINCT প্রতিটি student এর তথ্য একবারই রাখে।
  - question: deploy চলাকালীন অ্যাপের পুরোনো ভার্সন তখনও চলছে, আর আপনাকে `customers.name` কলামের নাম বদলে `full_name` করতে হবে। কোন পদ্ধতি নিরাপদ?
    options:
      - "একটি migration এ কলামের নাম বদলে সাথে সাথে নতুন কোড deploy করা"
      - "full_name যোগ করা, দুই কলামেই লেখা ও backfill করা, তারপর পড়া সরিয়ে আনা এবং পরের কোনো release এ name ফেলে দেওয়া"
      - "একেবারে প্রথম migration ফাইলটি এডিট করা, যেন কলামের নাম শুরু থেকেই full_name ছিল"
      - "আগে name ফেলে দিয়ে তারপর full_name যোগ করা"
    explanation: expand and contract পদ্ধতিতে প্রতিটি মুহূর্তে পুরোনো ও নতুন দুই কোডই কাজ করে। সরাসরি rename বা drop করলে যে ভার্সন পুরোনো কলামের নাম ব্যবহার করছে সেটি ভেঙে যায়।
exercise:
  prompt: >
    নিচের migration runner প্রতিবার চালু হওয়ার সময় সব migration আবার চালায়, তাই দ্বিতীয়বার চালু হতেই ক্র্যাশ করে।
    এমনভাবে ঠিক করুন যাতে শুধু সেই migration গুলোই প্রয়োগ হয় যাদের version এখনো `schema_version` এ লেখা নেই, ছোট
    থেকে বড় ক্রমে; প্রতিটি প্রয়োগের পর version টি insert করবে এবং `applied <version>` প্রিন্ট করবে। বাকি কিছু না
    থাকলে `up to date` প্রিন্ট করবে।
  hint: "আগে প্রয়োগ হওয়া version গুলো একটি set এ পড়ে নিন: {row[0] for row in db.execute('SELECT version FROM schema_version')}। sorted(MIGRATIONS) এর উপর লুপ চালান, জানা version বাদ দিন, আর db.execute(sql) এর পর INSERT INTO schema_version VALUES (?) চালান।"
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে আপনি টেবিল আর সম্পর্ক পেয়েছেন। এই লেসন সেগুলোকে সময়ের সাথে সুস্থ রাখে। **Normalization** একই তথ্য দুই
জায়গায় রাখা বন্ধ করে, আর এটাই "প্রতিটি ইনভয়েসে গ্রাহকের ঠিকানা আলাদা" ধরনের বাগের মূল কারণ। আসল ডেটা আসার পর আপনার
লিস্ট endpoint 5 ms এ উত্তর দেবে নাকি 5 সেকেন্ডে, তা ঠিক করে **index**। **Migration** দিয়ে আপনি চালু production
ডেটাবেসের schema বদলাতে পারেন ডেটা না হারিয়ে, এবং আপনার ল্যাপটপ, টেস্ট সার্ভার ও production এর মধ্যে অমিল তৈরি না
করে। এই তিনটি বিষয়ই code review তে এবং প্রায় প্রতিটি backend ইন্টারভিউতে আসে।

## সহজ ব্যাখ্যা

### Anomaly: পুনরাবৃত্তি কেন কষ্ট দেয়

একটি চওড়া টেবিল কল্পনা করুন যেখানে প্রতিটি অর্ডার লাইনে গ্রাহকের নাম, ইমেইল ও শহর বারবার লেখা। তিনটি সমস্যা দেখা দেয়:

* **Update anomaly** - গ্রাহক শহর বদলালেন; আপনাকে 40টি row আপডেট করতে হবে এবং একটি বাদ পড়বেই।
* **Insert anomaly** - নতুন গ্রাহক কিছু অর্ডার না করা পর্যন্ত তাঁকে রাখাই যায় না।
* **Delete anomaly** - তাঁর একমাত্র অর্ডারটি মুছলে গ্রাহকটিই পুরোপুরি হারিয়ে যান।

### সহজ ভাষায় normal form

* **1NF - প্রতি ঘরে একটি মান।** `"gift,sale"` এর মতো লিস্ট নয়, `phone1, phone2, phone3` এর মতো কলামও নয়। প্রতিটি row
  একটি key দিয়ে চেনা যায়।
* **2NF - প্রতিটি কলাম পুরো key এর উপর নির্ভর করবে।** এটি শুধু composite key এর ক্ষেত্রে প্রাসঙ্গিক।
  `order_lines(order_id, product_id, quantity, product_name)` এ `product_name` নির্ভর করে শুধু `product_id` এর উপর, তাই
  এটি `products` এ চলে যায়।
* **3NF - কোনো কলাম অন্য কোনো non-key কলামের উপর নির্ভর করবে না।** `employees(id, department_id, department_location)`
  এ location নির্ভর করে department এর উপর, employee এর উপর নয়। এটিকে `departments` এ সরিয়ে নিন।

মনে রাখার একটি জনপ্রিয় সূত্র: প্রতিটি কলামকে নির্ভর করতে হবে *key এর উপর, পুরো key এর উপর, এবং key ছাড়া আর কিছুর উপর
নয়*।

normalization **একই তথ্যের** কপি সরায়। দেখতে ডুপ্লিকেট মনে হওয়া একটি মান আসলে আলাদা তথ্য হতে পারে: `shop` dataset
ইচ্ছা করেই `products.price` এর পাশাপাশি `order_items.unit_price` রাখে, কারণ ইনভয়েসে গ্রাহক আসলে যে দাম দিয়েছিলেন
সেটাই থাকতে হবে। ইচ্ছাকৃত **denormalization** (cache করা একটি total, একটি reporting টেবিল) ঠিক আছে, যদি আপনি স্পষ্ট
করে বলতে পারেন কেন করছেন এবং কীভাবে তা sync থাকবে।

### Index

**index** হলো এক বা একাধিক কলামের উপর সাজানো একটি lookup কাঠামো (B-tree), বইয়ের পেছনের index এর মতো। primary key এবং
`UNIQUE` কলামে আপনা-আপনি index হয়। **foreign key কলামে কিন্তু হয় না**, SQLite বা PostgreSQL এ (MySQL এর InnoDB অবশ্য
বানায়), তাই আপনার API যে কলামগুলোতে filter, join বা sort করে সেগুলোতে index যোগ করুন। প্রতিটি index ডিস্কে জায়গা নেয়
এবং লেখাকে সামান্য ধীর করে, তাই "যদি লাগে" ভেবে নয়, আসল কুয়েরির জন্য index করুন।

### Migration

**migration** হলো version দেওয়া ও commit করা একটি script, যা schema কে এক ধাপ সামনে নেয়: `V1__create_tables.sql`,
`V2__add_phone.sql`। একটি টুল history টেবিলে লিখে রাখে কোন কোন version চলেছে এবং চালু হওয়া বা deploy এর সময় শুধু
নতুনগুলো প্রয়োগ করে। Spring Boot প্রজেক্ট সাধারণত **Flyway** বা **Liquibase** ব্যবহার করে; Django মডেলের পরিবর্তন থেকে
`makemigrations` দিয়ে migration বানায় এবং `migrate` দিয়ে প্রয়োগ করে, আর হিসাব রাখে `django_migrations` এ।

## বাস্তব জীবনের উপমা

normalized ডেটাবেস হলো ফোনের contact list এর মতো। বন্ধুর নম্বরটি একবারই রাখা আছে, আর প্রতিটি chat, call log ও photo tag
সেই contact এর দিকে ইশারা করে। নম্বরটি একবার বদলালেই সব ঠিক। denormalized ডিজাইন হলো প্রতিটি ছবির উপর হাতে নম্বর লিখে
রাখা - পড়তে দ্রুত, ঠিক রাখতে কষ্ট। index হলো contact list এর পাশের বর্ণমালার ফালি। আর migration হলো একটি ভবনের
সংস্কারের খাতা: প্রতিটি পরিবর্তনে নম্বর দেওয়া, একবারই করা হয়, ক্রম মেনে, এবং কখনো গোপনে নতুন করে লেখা হয় না।

## কোড উদাহরণ

আগে সমস্যাটি দেখুন। এটি shop এর টেবিলগুলো আবার জোড়া দিয়ে গ্রাহক 1 এর জন্য একটি "spreadsheet export" বানায়:

```sql dataset=shop
SELECT o.id AS order_id, c.name AS customer, c.email, c.city,
       p.sku, p.name AS product, cat.name AS category, oi.quantity, oi.unit_price
FROM order_items oi
JOIN orders o     ON o.id = oi.order_id
JOIN customers c  ON c.id = o.customer_id
JOIN products p   ON p.id = oi.product_id
JOIN categories cat ON cat.id = p.category_id
WHERE c.id = 1
ORDER BY o.id, p.sku;
```

প্রতিটি লাইনে Arif এর নাম, ইমেইল ও শহর বারবার আসছে। এই চওড়া আকৃতিটাই যদি সংরক্ষিত টেবিল হতো, তাহলে তাঁর শহর বদলাতে
অনেকগুলো row আপডেট করতে হতো। normalized টেবিলে কাজটি একটি `UPDATE customers ... WHERE id = 1` মাত্র।

এবার একটি index। আগে ও পরে query plan তুলনা করুন:

```sql dataset=shop
EXPLAIN QUERY PLAN SELECT id, status FROM orders WHERE customer_id = 1;
CREATE INDEX idx_orders_customer ON orders(customer_id);
EXPLAIN QUERY PLAN SELECT id, status FROM orders WHERE customer_id = 1;
```

শেষে একটি migration। বাস্তব প্রজেক্টে এটি commit করা একটি ফাইল, যেমন
`src/main/resources/db/migration/V7__add_student_phone.sql` (Flyway) অথবা Django র তৈরি করা migration:

```sql dataset=school
ALTER TABLE students ADD COLUMN phone TEXT;
CREATE UNIQUE INDEX ux_students_phone ON students(phone);
UPDATE students SET phone = '+8801700000001' WHERE id = 1;
SELECT id, first_name, phone FROM students WHERE id <= 3;
```

```python norun
# The same change in Django: edit the model, then run
#   python manage.py makemigrations students
#   python manage.py migrate
class Student(models.Model):
    first_name = models.CharField(max_length=50)
    phone = models.CharField(max_length=20, null=True, blank=True, unique=True)   # new field
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম কুয়েরি join দিয়ে চওড়া আকৃতিটি আবার গড়ে তোলে। গ্রাহক ও category র মানগুলো বারবার আসতে দেখলেই বোঝা যায় কোন
   তথ্যের নিজস্ব টেবিল দরকার - normalize করার পদ্ধতিই এটা: এমন প্রতিটি কলাম-গুচ্ছ খুঁজুন যা row র key ছাড়া অন্য কিছুর
   উপর নির্ভর করে, এবং তাকে নিজস্ব key সহ একটি টেবিল দিন।
2. প্রথম `EXPLAIN QUERY PLAN` জানায় `SCAN orders`: SQLite প্রতিটি row পড়ে। `CREATE INDEX` এর পর জানায়
   `SEARCH orders USING INDEX idx_orders_customer (customer_id=?)`। 16টি row তে আপনি টের পাবেন না; 1 কোটি 60 লক্ষ row
   তে ঠিকই পাবেন।
3. migration টি একটি nullable কলাম যোগ করে, তাই আগের row গুলো বৈধ থাকে, তারপর একটি unique index যোগ করে। একাধিক `NULL`
   ফোন `UNIQUE` ভাঙে না, কারণ NULL মানে "অজানা", কোনো মান নয়।
4. বড় একটি বিদ্যমান টেবিলে `NOT NULL` কলাম সাধারণত ধাপে ধাপে যোগ করা হয়: প্রথমে nullable হিসেবে যোগ, তারপর মান
   backfill, তারপর পরের একটি migration এ constraint যোগ। কলামের নাম বদলানোও একই *expand and contract* ধাঁচে হয়: নতুন
   কলাম যোগ করুন, দুটোতেই লিখুন, পড়া নতুনটিতে সরান, তারপর পুরোনোটি ফেলে দিন - যাতে deploy চলাকালীন অ্যাপের পুরোনো ও
   নতুন ভার্সন পাশাপাশি চলতে পারে।

## আরেকটি উদাহরণ

কোড উদাহরণটি পুনরাবৃত্তি শুধু *দেখিয়েছে*। এবার একটি চওড়া টেবিল সত্যিই **normalize** করা যাক: একটি কোচিং সেন্টারের রসিদ
export ভাগ হয়ে দুটি টেবিল হবে, আর ডেটা সরানো হবে `INSERT ... SELECT` দিয়ে।

```sql dataset=school
CREATE TABLE receipt_export (receipt_no INTEGER, student_phone TEXT, student_name TEXT, month TEXT, fee INTEGER);
INSERT INTO receipt_export VALUES
 (101, '01711000001', 'Rafi Islam', '2025-01', 1500),
 (102, '01811000002', 'Mita Das',   '2025-01', 1200),
 (103, '01711000001', 'Rafi Islam', '2025-02', 1500);

CREATE TABLE pupils (
    id    INTEGER PRIMARY KEY,
    phone TEXT NOT NULL UNIQUE,
    name  TEXT NOT NULL
);
CREATE TABLE receipts (
    receipt_no INTEGER PRIMARY KEY,
    pupil_id   INTEGER NOT NULL REFERENCES pupils(id),
    month      TEXT NOT NULL,
    fee        INTEGER NOT NULL CHECK (fee > 0),
    UNIQUE (pupil_id, month)
);

INSERT INTO pupils (phone, name)
SELECT DISTINCT student_phone, student_name FROM receipt_export ORDER BY student_phone;

INSERT INTO receipts (receipt_no, pupil_id, month, fee)
SELECT e.receipt_no, p.id, e.month, e.fee
FROM receipt_export e
JOIN pupils p ON p.phone = e.student_phone;

UPDATE pupils SET name = 'Rafiul Islam' WHERE phone = '01711000001';

SELECT r.receipt_no, p.name, r.month, r.fee
FROM receipts r
JOIN pupils p ON p.id = r.pupil_id
ORDER BY r.receipt_no;
```

এখানে নতুন যা আছে:

* `SELECT DISTINCT` আগে parent টেবিল বানায়, তাই প্রতিটি student একবারই থাকে; এরপর child row গুলো লোড হয় পুরোনো
  শনাক্তকারী কলামে (`phone`) আবার join করে।
* একটি মাত্র `UPDATE` নাম সংশোধন করে, এবং Rafi র **দুটি** রসিদেই (101 ও 103) এখন `Rafiul Islam` দেখায়। update anomaly
  উধাও।
* `UNIQUE (pupil_id, month)` হলো schema তে লেখা একটি business rule: প্রতি student এর প্রতি মাসে একটি রসিদ।
* ফলাফলে তিনটি row: `101 | Rafiul Islam | 2025-01 | 1500`, `102 | Mita Das | 2025-01 | 1200` এবং
  `103 | Rafiul Islam | 2025-02 | 1500`।
* বাস্তবের ডেটা আরও এলোমেলো: একই ফোনে নামের দুই রকম বানান থাকলে `pupils.phone UNIQUE` লোডটি প্রত্যাখ্যান করত, তাই আগে
  ডেটা পরিষ্কার করতে হয়।

## সাধারণ ভুলগুলো

* **সাধারণ মানকে অতিরিক্ত normalize করা**, যেমন দুই-মানের একটি status এর জন্য আলাদা টেবিল। একটি `CHECK` constraint ই
  যথেষ্ট।
* **দেখতে পুনরাবৃত্ত প্রতিটি মানকে ডুপ্লিকেট ভাবা** - ইনভয়েসের পুরোনো দাম ও তখনকার ঠিকানা আসল তথ্য।
* প্রতিটি লিস্ট endpoint যে **foreign key তে filter করে তাতে index না দেওয়া**, অথবা "নিরাপদ থাকতে" প্রতিটি কলামে index।
* **কম কাজের index**, যেমন শুধু একটি yes/no কলামে index; ডেটাবেস প্রায়ই এগুলো উপেক্ষা করে।
* সার্ভারে **হাতে schema বদলানো**। পরের environment এ পরিবর্তনটি থাকবে না। সবকিছু migration দিয়ে যাবে।
* **আগেই চলে যাওয়া migration এডিট করা।** নতুন একটি দিয়ে সামনের দিকে ঠিক করুন।
* **পরিকল্পনা ছাড়া ধ্বংসাত্মক migration** - বর্তমানে deploy করা কোড যে কলাম এখনো পড়ছে তা drop বা rename করা।

## নিজে চেষ্টা করুন

এডিটরে `school` dataset ব্যবহার করুন।

1. **plan পড়ুন।** `EXPLAIN QUERY PLAN SELECT * FROM enrollments WHERE course_id = 1;` চালান। *প্রত্যাশিত:* detail কলামে
   লেখা `SCAN enrollments`, কারণ `course_id` primary key র প্রথম কলাম নয়।
2. **index যোগ করুন।** `enrollments(course_id)` এর উপর `idx_enrollments_course` বানিয়ে একই রানে আবার plan চালান।
   *প্রত্যাশিত:* `SEARCH enrollments USING INDEX idx_enrollments_course (course_id=?)`।
3. **লঙ্ঘনটি খুঁজুন।** `courses_wide(course_id, title, teacher_id, teacher_email)` টেবিলের key `course_id`। এটি কোন
   normal form ভাঙে তার নাম বলুন এবং ঠিক করার দুটি টেবিল লিখুন। *প্রত্যাশিত:* 3NF, কারণ `teacher_email` নির্ভর করে
   `teacher_id` এর উপর; সমাধান `courses(id, title, teacher_id)` এবং `teachers(id, email)`।

কোনো index যোগ করার আগে লিখে ফেলুন সেটি কোন কুয়েরির কাজে লাগবে। একটি কুয়েরির নামও বলতে না পারলে সম্ভবত সেটি দরকার নেই।

## ছোট অ্যাসাইনমেন্ট

একটি কোচিং সেন্টারের এই export টি নিন: `(receipt_no, student_name, student_phone, guardian_name, batch_code,
batch_teacher, batch_room, month, fee_paid)`। এর একটি করে update, insert ও delete anomaly লিখুন। এটিকে 3NF এ normalize
করুন এবং key সহ `CREATE TABLE` স্টেটমেন্টগুলো লিখুন। তারপর সেন্টার সবচেয়ে বেশি যে দুটি কুয়েরি চালায় ("একজন student এর
সব রসিদ", "batch X এ এ মাসে কে ফি দেয়নি") সেগুলো লিখুন এবং ঠিক করুন কোন কোন index দরকার। শেষে migration V2 লিখুন যা
একটি ঐচ্ছিক `guardian_phone` কলাম যোগ করে।

## সারসংক্ষেপ

* পুনরাবৃত্তি থেকে update, insert ও delete anomaly হয়।
* 1NF: প্রতি ঘরে একটি মান। 2NF: পুরো key র উপর নির্ভরতা। 3NF: key ছাড়া আর কিছুর উপর নির্ভরতা নয়।
* একই তথ্যের কপি normalize করুন; অর্ডারের সময়কার দামের মতো ইচ্ছাকৃত snapshot রেখে দিন।
* আপনার আসল কুয়েরি যে কলামে filter, join ও sort করে সেগুলোতে index দিন; query plan দিয়ে যাচাই করুন।
* schema বদলান শুধু versioned migration দিয়ে, সামনের দিকে ঠিক করুন, আর ঝুঁকিপূর্ণ পরিবর্তনে expand-and-contract ব্যবহার করুন।
