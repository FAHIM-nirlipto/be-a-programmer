---
title: টেবিল ও সম্পর্ক ডিজাইন করা
objectives:
  - ব্যবসার লিখিত বর্ণনা থেকে entity, attribute ও relationship বের করা।
  - one-to-one, one-to-many ও many-to-many সম্পর্ক চিনতে পারা।
  - junction table ও composite key দিয়ে many-to-many সম্পর্ক মডেল করা।
  - surrogate বা natural key এবং যুক্তিসঙ্গত column type বেছে নেওয়া।
quiz:
  - question: একজন ছাত্র অনেক কোর্স নেয় এবং একটি কোর্সে অনেক ছাত্র থাকে। এটি কীভাবে সংরক্ষণ করা হয়?
    options:
      - "students-এ একটি course_ids column, যাতে কমা দিয়ে আলাদা করা তালিকা থাকে"
      - "courses-এ একটি student_id column"
      - "student_id ও course_id সহ enrollments-এর মতো একটি তৃতীয় (junction) টেবিল"
      - "রিলেশনাল ডেটাবেসে এটি সংরক্ষণ করা যায় না"
    explanation: many-to-many সম্পর্কে সব সময় একটি junction table লাগে, যার প্রতিটি row একজন ছাত্রকে একটি কোর্সের সাথে জোড়া দেয়।
  - question: shop ডেটাসেটে customers ও orders-এর মধ্যে সম্পর্কটি কী?
    options: ["one-to-one", "one-to-many", "many-to-many", "কোনো সম্পর্ক নেই"]
    explanation: একজন গ্রাহক অনেক অর্ডার দিতে পারেন, কিন্তু প্রতিটি অর্ডার ঠিক একজন গ্রাহকের (orders.customer_id)।
  - question: school ডেটাসেটে এটি কয়টি row ফেরত দেয়?
    explanation: 4 নম্বর ছাত্রের (Karim) চারটি enrolment row আছে - কোর্স 3, 5, 10 ও 9। junction table-এর প্রতিটি row হলো ছাত্র-কোর্স-টার্মের একটি জোড়া।
  - question: products টেবিলে আগে থেকেই price থাকা সত্ত্বেও order_items কেন unit_price রাখে?
    options:
      - "এটি একটি ভুল - এটি সরিয়ে ফেলা উচিত"
      - "অর্ডারের মুহূর্তের দামটি লিখে রাখার জন্য, যা ক্যাটালগের দাম বদলালেও বদলাবে না"
      - "কারণ SQLite টেবিল join করতে পারে না"
      - "টেবিলটিকে বড় করার জন্য"
    explanation: এটি ইচ্ছাকৃতভাবে রাখা একটি ঐতিহাসিক তথ্য। অর্ডার 3 একটি কিবোর্ডের জন্য 5200 দিয়েছিল, যার দাম এখন 5400। দামটি কপি করা duplication নয়, এটি আলাদা একটি তথ্য।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: composite primary key প্রতিটি (student, course) জোড়াকে unique করে। পুনরাবৃত্ত জোড়া (1, 1) OR IGNORE-এর কারণে বাদ যায়, আর (1, 2) ও (2, 1) আলাদা জোড়া, তাই তিনটি row থাকে।
  - question: "প্রত্যেক ব্যবহারকারীর সর্বোচ্চ একটি profile থাকতে পারে। ডেটাবেস নিজেই কীভাবে এই one-to-one নিয়মটি বাধ্য করে?"
    options:
      - "profiles-এ একটি user_id foreign key, যেটিকে UNIQUE-ও ঘোষণা করা হয়েছে"
      - "profiles-এ একটি user_id foreign key, আর কোনো constraint নেই"
      - "users-এ কমা দিয়ে আলাদা করা profile তালিকা"
      - "শুধু user_id ও profile_id মিলিয়ে composite key সহ একটি junction table"
    explanation: সাধারণ foreign key অনেকগুলো profile-কে একই ব্যবহারকারীর দিকে নির্দেশ করতে দেয়। UNIQUE সেই সম্ভাবনা বন্ধ করে। আর জোড়ার ওপর key দেওয়া junction table-এও একজন ব্যবহারকারীকে একাধিক profile-এর সাথে জোড়া যায়।
exercise:
  prompt: >
    প্রোগ্রামটি লেখক ও বই মডেল করে, কিন্তু একটি বইয়ের একাধিক লেখক এবং একজন লেখকের একাধিক বই থাকতে পারে। অনুপস্থিত
    junction table `book_authors` তৈরি করুন, যার column হবে `book_id` ও `author_id` (দুটিই foreign key, সাথে composite
    primary key), যাতে শেষ কুয়েরিটি `2` প্রিন্ট করে - অর্থাৎ বই 1-এর লেখকের সংখ্যা।
  hint: CREATE TABLE book_authors (book_id INTEGER NOT NULL REFERENCES books(id), author_id ..., PRIMARY KEY (book_id, author_id))
---

## কেন এটা গুরুত্বপূর্ণ

একটি পুরো অ্যাপ্লিকেশন দাঁড়িয়ে থাকে তার schema-র ওপর। কোড এক বিকেলেই refactor করা যায়; কিন্তু তিন বছরের production
ডেটা জমা হয়ে গেছে এমন একটি বাজে ডিজাইনের টেবিল ঠিক করতে মাস লেগে যেতে পারে, কারণ প্রতিটি রিপোর্ট, API ও integration
সেটির ওপর নির্ভরশীল। ভালো ডিজাইনে কুয়েরি হয় ছোট ও স্বতঃস্পষ্ট। বাজে ডিজাইনে প্রতিটি কুয়েরি একটা ধাঁধা হয়ে যায়, আর
ভুল ডেটা চুপিসারে ঢুকে পড়ে।

## সহজ ব্যাখ্যা

রিলেশনাল schema ডিজাইন করা আসলে অনুবাদের কাজ: সাধারণ ভাষায় লেখা ব্যবসার বর্ণনা থেকে টেবিল।

1. **entity খুঁজুন** - যেসব বিশেষ্যের তালিকা ব্যবসাটি রাখে: *customer, product, order, payment*। প্রতিটি entity একটি
   টেবিল হয়।
2. **attribute খুঁজুন** - প্রতিটি entity সম্পর্কে তথ্য: একজন customer-এর *name, email, city* আছে। প্রতিটি একটি type সহ
   column হয় (`INTEGER`, `TEXT`, `REAL`; আর SQLite-এ তারিখ রাখা হয় ISO টেক্সট হিসেবে)।
3. **key বেছে নিন** - দুটি row-কে আলাদা করব কী দিয়ে? সাধারণত **surrogate key** দিয়ে: `id INTEGER PRIMARY KEY`-এর মতো
   একটি অর্থহীন সংখ্যা। **natural key** হলো বাস্তব জগতের কোনো মান, যেমন পণ্যের `sku` বা email; সেটিও `UNIQUE` constraint
   দিয়ে রাখুন, তবে অন্য টেবিলকে তার ওপর নির্ভরশীল করবেন না, কারণ বাস্তবের মান বদলায়।
4. **relationship খুঁজুন** - ক্রিয়াপদগুলো: একজন customer অর্ডার *দেন*। এবার **cardinality** ঠিক করুন:
   * **one-to-many (1:N)** - এক গ্রাহক, অনেক অর্ডার। foreign key বসবে *many* দিকে: `orders.customer_id`।
   * **many-to-many (M:N)** - একটি অর্ডারে অনেক পণ্য থাকে, আবার একটি পণ্য অনেক অর্ডারে থাকে। দুটি foreign key নিয়ে একটি
     **junction table** (`order_items`) বানান, সাধারণত **composite primary key** `(order_id, product_id)` সহ। জোড়াটি
     সম্পর্কিত তথ্যেরও স্বাভাবিক ঠিকানা এই junction table: `quantity`, `unit_price`।
   * **one-to-one (1:1)** - বিরল; যেমন একজন user ও তার user_profile। এমন একটি foreign key ব্যবহার করুন যা `UNIQUE`-ও।
5. **ঐচ্ছিক ও আবশ্যিক চিহ্নিত করুন** - যে তথ্য থাকতেই হবে তার জন্য `NOT NULL`, আর যে তথ্য অজানা থাকতে পারে তার জন্য
   nullable (যেমন কোনো শিক্ষক এখনো নির্ধারিত না হলে `courses.teacher_id`)।

## বাস্তব জীবনের উপমা

একটি বিয়েবাড়ির কথা ভাবুন। অতিথিদের একটি তালিকা, টেবিলগুলোর আরেকটি। প্রত্যেক অতিথি ঠিক একটি টেবিলে বসেন, আর একটি
টেবিলে অনেক অতিথি বসেন - one-to-many, তাই প্রত্যেক অতিথির নামের পাশে টেবিল নম্বরটা লিখে দেন। কিন্তু খাবারের পদ আর
অতিথি many-to-many: প্রত্যেক অতিথি কয়েকটি পদ খান, আর প্রতিটি পদ অনেক অতিথি খান। অতিথির কার্ডের একটি ঘরে আপনি কখনোই
"chicken, rice, dessert" লিখবেন না; ক্যাটারার আলাদা একটি *অর্ডার শিট* রাখেন, যাতে প্রতিটি অতিথি-পদ জোড়ার জন্য পরিমাণ
সহ একটি করে লাইন থাকে। ঐ অর্ডার শিটটিই junction table।

## ছবিতে ব্যাখ্যা

`shop` ডেটাসেটের entity-relationship স্কেচ (`1` ও `N` দিয়ে cardinality বোঝানো হয়েছে):

```text
 categories 1 ----< N products N >----< N orders N >---- 1 customers
                         |                  |
                         +--- order_items --+      (junction: order_id + product_id,
                                                    quantity, unit_price)
                                            orders 1 ----< N payments
```

## কোড উদাহরণ

হাতে-কলমে many-to-many সম্পর্ক: প্রত্যেক ছাত্র কোন কোন কোর্স নেয়? `enrollments` নামের junction table-টি `students` ও
`courses`-কে যুক্ত করে।

```sql dataset=school
SELECT s.first_name, c.code, e.term, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id
WHERE s.id IN (1, 2)
ORDER BY s.first_name, c.code;
```

একেবারে নতুন একটি ছোট schema ডিজাইন করে পরীক্ষা করুন - DDL-ও playground-এ চলে:

```sql dataset=shop
CREATE TABLE suppliers (
    id     INTEGER PRIMARY KEY,
    name   TEXT NOT NULL,
    phone  TEXT UNIQUE
);
CREATE TABLE product_suppliers (
    product_id   INTEGER NOT NULL REFERENCES products(id),
    supplier_id  INTEGER NOT NULL REFERENCES suppliers(id),
    cost_price   REAL NOT NULL CHECK (cost_price >= 0),
    PRIMARY KEY (product_id, supplier_id)
);
INSERT INTO suppliers (id, name, phone) VALUES (1, 'Dhaka Paper Co', '01700000001'), (2, 'TechImport BD', '01700000002');
INSERT INTO product_suppliers VALUES (8, 1, 110.0), (9, 1, 70.0), (4, 2, 800.0), (5, 2, 4100.0);

SELECT p.name AS product, s.name AS supplier, ps.cost_price, p.price - ps.cost_price AS margin
FROM product_suppliers ps
JOIN products p  ON p.id = ps.product_id
JOIN suppliers s ON s.id = ps.supplier_id
ORDER BY margin DESC;
```

## ধাপে ধাপে বিশ্লেষণ

1. `enrollments`-এ কোনো `id` column নেই। এর primary key হলো `(student_id, course_id, term)`: একজন ছাত্র একই কোর্স অন্য
   টার্মে আবার নিতে পারে, কিন্তু একই টার্মে দুবার নয়।
2. প্রথম কুয়েরিটি junction table থেকে শুরু করে দুই পাশে join করে। `JOIN` বিস্তারিত শিখবেন দুটি মডিউল পরে; আপাতত শুধু
   খেয়াল করুন যে junction table-টিই সেতু।
3. দ্বিতীয় উদাহরণে `suppliers` পায় surrogate key `id` এবং `UNIQUE` দিয়ে সুরক্ষিত natural key `phone`।
4. "একটি পণ্য কয়েকজন supplier থেকে আসতে পারে এবং একজন supplier কয়েকটি পণ্য বিক্রি করেন" - এর junction table হলো
   `product_suppliers`। composite primary key একই জোড়া দুবার রাখা আটকায়।
5. `cost_price` বর্ণনা করে *জোড়াটিকে*, শুধু পণ্য বা শুধু supplier-কে নয়, তাই এর জায়গা junction table-এ।
6. `p.price - ps.cost_price AS margin` কুয়েরির সময়ই মানটি হিসাব করে। যে মান হিসাব করে বের করা যায় তা সংরক্ষণ করবেন না।

## আরেকটি উদাহরণ

প্রথম উদাহরণে many-to-many সম্পর্ক ছিল। একটি ছোট লাইব্রেরিতে বাকি দুই ধরনেরও দরকার হয়: প্রত্যেক সদস্যের ঠিক একটি
লাইব্রেরি কার্ড (**one-to-one**), আর একজন সদস্য বহুবার বই ধার নেন (**one-to-many**)। এই প্রোগ্রামটি টেবিলগুলো বানায়,
তারপর নিয়ম ভাঙার চেষ্টা করে দেখায় যে schema নিজেই ভুল ডেটা ফিরিয়ে দেয়।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.execute("CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
db.execute("""CREATE TABLE cards (
    card_no   TEXT PRIMARY KEY,
    member_id INTEGER NOT NULL UNIQUE REFERENCES members(id))""")
db.execute("""CREATE TABLE loans (
    id          INTEGER PRIMARY KEY,
    member_id   INTEGER NOT NULL REFERENCES members(id),
    copy_code   TEXT NOT NULL,
    returned_on TEXT)""")

db.execute("INSERT INTO members VALUES (1, 'Rina'), (2, 'Sumon')")
db.execute("INSERT INTO cards VALUES ('C-100', 1)")
db.execute("INSERT INTO loans (member_id, copy_code) VALUES (1, 'BK7-1'), (1, 'BK9-2')")

attempts = [
    ("second card for Rina", "INSERT INTO cards VALUES ('C-101', 1)"),
    ("loan for member 9", "INSERT INTO loans (member_id, copy_code) VALUES (9, 'BK1-1')"),
    ("delete Rina", "DELETE FROM members WHERE id = 1"),
    ("delete Sumon", "DELETE FROM members WHERE id = 2"),
]
for label, sql in attempts:
    try:
        db.execute(sql)
        print(label, "-> allowed")
    except sqlite3.IntegrityError as e:
        print(label, "-> refused:", e)
```

এখানে নতুন যা আছে:

* `cards.member_id`-এর `UNIQUE` একটি সাধারণ foreign key-কে one-to-one বানিয়ে দেয়। প্রথম যে লাইনটি প্রিন্ট হয়:
  `second card for Rina -> refused: UNIQUE constraint failed: cards.member_id`।
* foreign key দুই দিক থেকেই পাহারা দেয়। যে সদস্য নেই তার নামে ধার নেওয়া প্রত্যাখ্যাত হয়, আবার Rina-র কার্ড ও ধার তাঁকে
  নির্দেশ করছে বলে তাঁকে মুছে ফেলাও যায় না। দুটি ক্ষেত্রেই প্রিন্ট হয় `refused: FOREIGN KEY constraint failed`।
* Sumon-এর কোনো কার্ড বা ধার নেই, তাই কিছুই তাঁর ওপর নির্ভরশীল নয়: শেষ লাইনটি `delete Sumon -> allowed`।
* `returned_on`-এ `NOT NULL` নেই: NULL মানে "বইটি এখনো ফেরত আসেনি"। column-টি ইচ্ছা করেই ঐচ্ছিক।
* SQLite শুধু `PRAGMA foreign_keys = ON` দেওয়ার পরই foreign key যাচাই করে। বেশিরভাগ অন্য ডেটাবেস সিস্টেম সব সময়ই করে।

## সাধারণ ভুলগুলো

* **একটি column-এ কমা দিয়ে আলাদা করা তালিকা** (`tags = 'red,blue'`)। এগুলোতে join, index বা constraint কিছুই দেওয়া
  যায় না। child table বা junction table ব্যবহার করুন।
* **ভুল দিকে foreign key।** one-to-many-তে key যায় *many* দিকে। `customers.order_id` column-এ কখনো একটির বেশি অর্ডার
  রাখা যেত না।
* `phone1, phone2, phone3`-এর মতো **নম্বর দেওয়া column**। যেদিন কারও চারটি নম্বর হবে সেদিনই ডিজাইনটি ভেঙে পড়বে; একটি
  `phones` child table ব্যবহার করুন।
* **বদলে যেতে পারে এমন natural key-কে** (email, ফোন নম্বর) অন্য টেবিলের নির্দেশ করা primary key বানানো।
* `age`-এর মতো **হিসাবযোগ্য মান সংরক্ষণ করা** (`birth_date` থেকে হিসাব করুন), বা এমন অর্ডার-টোটাল রাখা যা তার আইটেমগুলোর
  সাথে অমিল হয়ে যেতে পারে।
* **ভুল type**: দাম `TEXT` হিসেবে, তারিখ নানা ফরম্যাটে। SQLite-এ তারিখ রাখুন ISO-8601 টেক্সট হিসেবে (`2025-03-01`), যাতে
  সঠিকভাবে sort হয়।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন - সম্পর্ক পড়া থেকে শুরু করে ডিজাইন করা পর্যন্ত।

1. **একটি junction table পড়ুন।** `shop` ডেটাসেট ব্যবহার করে অর্ডার 8-এর `order_items`-এর সব row select করুন।
   *প্রত্যাশিত:* `3`টি row, পণ্য 2, 3 ও 9-এর জন্য।
2. **একটি বানান।** `shop` ডেটাসেটে composite primary key সহ `tags` ও `product_tags` তৈরি করুন, দুটি tag যোগ করুন, দুটিই
   পণ্য 8-কে দিন, তারপর একই জোড়ার একটি আবার insert করুন। *প্রত্যাশিত:* শেষ স্টেটমেন্টটি `UNIQUE constraint failed` এরর
   দিয়ে ব্যর্থ হবে।
3. **কাগজে ডিজাইন করুন।** একটি সিনেমা হল বিভিন্ন সময়ে বিভিন্ন হলে মুভি দেখায় এবং নম্বর দেওয়া সিটের টিকিট বিক্রি করে।
   *প্রত্যাশিত:* চারটি টেবিল (`movies`, `halls`, `shows`, `tickets`); `shows`-এ দুটি foreign key, আর `tickets`-এ
   `UNIQUE (show_id, seat_no)`, যাতে একটি সিট দুবার বিক্রি না হয়।

প্রতিটি সম্পর্ক দুই দিক থেকেই মুখে বলুন ("একটি হলে অনেক show, একটি show একটি হলে")। বাক্যটিই বলে দেবে foreign key কোথায়
বসবে।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট ক্লিনিক ডেটাবেস চায়। ডাক্তারদের নাম ও speciality আছে। রোগীদের নাম, ফোন ও জন্মতারিখ আছে। একজন রোগী নির্দিষ্ট
তারিখ ও সময়ে একজন ডাক্তারের appointment নেন; একটি appointment থেকে কয়েকটি prescription হতে পারে, প্রতিটি একটি ওষুধ ও
তার dose-এর জন্য। ওষুধের নাম ও stock সংখ্যা আছে।

entity-গুলো, তাদের key এবং cardinality সহ প্রতিটি সম্পর্ক লিখে ফেলুন। তারপর `CREATE TABLE` স্টেটমেন্টগুলো লিখে
playground-এ (যেকোনো ডেটাসেটে) রান করুন, প্রতি টেবিলে দুটি করে row insert করুন এবং কুয়েরি করে ফেরত আনুন।

## সারসংক্ষেপ

* entity হয় টেবিল, attribute হয় column, relationship হয় foreign key।
* one-to-many: many দিকে foreign key। many-to-many: composite key সহ একটি junction table।
* surrogate primary key-কে অগ্রাধিকার দিন; natural key-গুলো unique রাখুন।
* সম্পর্ক সম্পর্কিত তথ্য (পরিমাণ, নম্বর, সেই সময়ের দাম) থাকে junction table-এ।
* এরপর আপনি SQL `SELECT` দিয়ে এই টেবিলগুলোতে কুয়েরি করবেন।
