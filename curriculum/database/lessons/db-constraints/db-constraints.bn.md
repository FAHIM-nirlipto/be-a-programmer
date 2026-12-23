---
title: "Constraint - যে নিয়মগুলো ডেটাবেস নিজেই আপনার হয়ে মানিয়ে নেয়"
objectives:
  - ডেটা রক্ষা করতে PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK এবং DEFAULT ব্যবহার করা।
  - SQLite-এ foreign key চালু করা এবং কেন এটি ডিফল্টভাবে বন্ধ থাকে তা ব্যাখ্যা করা।
  - constraint ভঙ্গের error পড়ে দোষী row খুঁজে বের করা।
  - নতুন constraint যোগ করার আগে বিদ্যমান ডেটা যাচাই করা।
quiz:
  - question: "SQLite-এ একটি টেবিলে `customer_id INTEGER REFERENCES customers(id)` ঘোষণা করা আছে, অথচ customer 999 এর জন্য একটি order insert করলে সেটি সফল হয়। কেন?"
    options:
      - "SQLite REFERENCES clause পুরোপুরি উপেক্ষা করে"
      - "SQLite-এ foreign key enforcement ডিফল্টভাবে বন্ধ থাকে এবং প্রতিটি connection-এ PRAGMA foreign_keys = ON দিয়ে চালু করতে হয়"
      - "Customer 999 স্বয়ংক্রিয়ভাবে তৈরি হয়ে যায়"
      - "INTEGER কলাম foreign key হতে পারে না"
    explanation: পুরোনো ডেটাবেসের সাথে সামঞ্জস্য রাখতে SQLite শুধু তখনই foreign key মানায়, যখন প্রতিটি connection-এ PRAGMA foreign_keys = ON চালানো হয়। Oracle ও PostgreSQL সবসময়ই এগুলো মানায়।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: SQLite, PostgreSQL এবং Oracle-এ UNIQUE একাধিক NULL রাখতে দেয় (NULL কখনো NULL এর সমান নয়), তাই None থাকা দুটি row-ই গৃহীত হয়। শুধু দ্বিতীয় a@x.org প্রত্যাখ্যাত হয়।
  - question: যে টেবিলে আগে থেকেই stock = -3 থাকা একটি row আছে, সেখানে আপনি CHECK (stock >= 0) যোগ করতে চান। Oracle বা PostgreSQL-এ কী ঘটবে?
    options:
      - "constraint যোগ হবে এবং খারাপ row-টি ঠিক করে 0 করে দেওয়া হবে"
      - "constraint যোগ হবে এবং খারাপ row-টি মুছে ফেলা হবে"
      - "ALTER TABLE ব্যর্থ হবে, কারণ বিদ্যমান ডেটা constraint ভঙ্গ করছে"
      - "constraint যোগ হবে, তবে শুধু রবিবারে যাচাই করা হবে"
    explanation: নতুন constraint ডিফল্টভাবে বিদ্যমান row-গুলোর বিপরীতেও যাচাই করা হয় (Oracle-এ ENABLE VALIDATE)। আগে কুয়েরি করে নিয়ম ভঙ্গকারী row খুঁজে পরিষ্কার করুন, অথবা জেনেবুঝে NOVALIDATE / NOT VALID ব্যবহার করুন।
  - question: DEFAULT এর জন্য কোন কলামটি সবচেয়ে উপযুক্ত?
    options:
      - "customers.email"
      - "orders.status, মান 'NEW'"
      - "products.id"
      - "order_items.quantity, মান 0"
    explanation: প্রতিটি নতুন order শুরু হয় NEW অবস্থায়, তাই default থাকলে প্রতিটি INSERT-এ এটি বারবার লিখতে হয় না। email এর কোনো যুক্তিসঙ্গত default নেই, id আসে key তৈরির ব্যবস্থা থেকে, আর quantity 0 হলে CHECK (quantity > 0) ভেঙে যেত।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: INSERT-এ stock দেওয়া হয়নি, তাই DEFAULT 0 সেটি পূরণ করে। UPDATE এটিকে -5 করে ফেলত, যা CHECK (stock >= 0) ভঙ্গ করে; তাই statement-টি প্রত্যাখ্যাত হয় এবং row-তে আগের মান 0-ই থেকে যায়।
  - question: "`enrollments.student_id` ঘোষণা করা আছে `REFERENCES students(id) ON DELETE CASCADE` হিসেবে। তিনটি enrollment আছে এমন একজন student মুছে ফেললে কী হয়?"
    options:
      - "DELETE প্রত্যাখ্যাত হয়, কারণ child row এখনো আছে"
      - "student মুছে যায় এবং তিনটি enrollment অভিভাবকহীন (orphan) হয়ে থেকে যায়"
      - "ওই একটি statement-এই student এবং তিনটি enrollment row সবই মুছে যায়"
      - "student মুছে যায় এবং তিনটি enrollment-এ student_id NULL হয়ে যায়"
    explanation: ON DELETE CASCADE ডেটাবেসকে বলে parent এর সাথে child row-গুলোও মুছে ফেলতে। কোনো ON DELETE clause না থাকলে delete প্রত্যাখ্যাত হয়, আর ON DELETE SET NULL হলে row-গুলো NULL reference নিয়ে থেকে যেত। foreign key চালু থাকা অবস্থায় orphan row কখনোই থাকতে পারে না।
---

## কেন এটা গুরুত্বপূর্ণ

অ্যাপ্লিকেশন কোডে বাগ থাকে, import করা ডেটায় আবর্জনা থাকে, আর কেউ না কেউ একদিন রাত ২টায় হাতে একটি `UPDATE` চালাবেই।
একটি order যেন অস্তিত্বহীন customer এর দিকে নির্দেশ না করে - এটা ঠেকানোর একমাত্র ব্যবস্থা যদি হয় জাভার একটি `if`
statement, তাহলে খারাপ row-টি ঢুকবে*ই* - কোনো স্ক্রিপ্ট দিয়ে, অন্য কোনো সার্ভিস দিয়ে, কিংবা ভবিষ্যতের এমন কোনো ডেভেলপারের
হাত দিয়ে যিনি নিয়মটি জানতেন না।

**Constraint** নিয়মগুলোকে খোদ ডেটাবেসের ভেতরে নিয়ে যায়। প্রতিটি insert ও update-এ, প্রতিটি প্রোগ্রাম থেকে, চিরকাল এগুলো
যাচাই করা হয়। নিয়ম ভাঙলে ডেটা নষ্ট হয় না; একটি error ওঠে। এ কারণেই ডেটাবেস পেশাদাররা বলেন "schema হলো প্রতিরক্ষার শেষ
লাইন", আর এ কারণেই reviewer-রা প্রতিটি schema ডিজাইনে constraint নিয়ে প্রশ্ন করেন।

## সহজ ব্যাখ্যা

| Constraint | নিয়ম | ডেটাসেট থেকে উদাহরণ |
|---|---|---|
| `PRIMARY KEY` | একটি row-কে চিহ্নিত করে; unique এবং not null | `students.id`, `(student_id, course_id, term)` |
| `FOREIGN KEY` / `REFERENCES` | মানটি parent টেবিলে থাকতেই হবে | `orders.customer_id -> customers.id` |
| `UNIQUE` | দুটি row-তে একই মান থাকতে পারবে না (NULL চলবে) | `products.sku`, `customers.email` |
| `NOT NULL` | একটি মান থাকা বাধ্যতামূলক | `students.first_name` |
| `CHECK` | row এর উপর যেকোনো সত্য/মিথ্যা শর্ত | `score BETWEEN 0 AND 100` |
| `DEFAULT` | INSERT কোনো মান না দিলে যে মান বসে | `products.active DEFAULT 1` |

`DEFAULT` আসলে কোনো নিয়ম নয় - এটি কখনো কিছু প্রত্যাখ্যান করে না - কিন্তু একই ভাবে ঘোষণা করা হয় এবং ভুল কমায়।

SQLite-এ আপনাকে **প্রতিটি connection-এ** foreign key চালু করতে হবে: `PRAGMA foreign_keys = ON;`। Playground আপনার
হয়ে এটি করে দেয়। Oracle ও PostgreSQL সবসময়ই এগুলো মানায়।

```text
  customers (parent)               orders (child)
  +----+---------------+           +----+-------------+
  | id | name          |  <------  | id | customer_id |   customer_id must exist
  +----+---------------+           +----+-------------+   in customers.id
  | 1  | Arif          |           | 1  | 1           |   OK
  | 2  | Bristy        |           | 99 | 42          |   REJECTED: no customer 42
  +----+---------------+           +----+-------------+
  DELETE customer 1 while order 1 exists -> REJECTED (unless ON DELETE CASCADE)
```

## বাস্তব জীবনের উপমা

Constraint হলো মেট্রো স্টেশনের টার্নস্টাইল গেট। টিকিট পরীক্ষক (আপনার অ্যাপ্লিকেশন) ব্যস্ত থাকতে পারেন, অসুস্থ হতে পারেন,
কেউ তাঁকে ফাঁকি দিতেও পারে; কিন্তু গেটটি প্রত্যেক যাত্রীকে যাচাই করে, ক্লান্ত হয় না, আর কোম্পানির CEO-কেও বাকি সবার মতোই
দেখে। আপনার যাত্রাটা যুক্তিসঙ্গত কি না তা সে বলতে পারে না - সেটা এখনো পরীক্ষকেরই কাজ - কিন্তু বৈধ টিকিট ছাড়া কেউ পার হতে
পারে না।

## কোড উদাহরণ

shop ডেটাসেটের constraint-গুলো কীভাবে কাজ করে দেখুন। নিচের প্রতিটি statement প্রত্যাখ্যাত হয় (বাকিগুলো মুছে একটি একটি করে
রান করুন, অথবা প্রথম error-টি পড়ুন):

```sql dataset=shop norun
INSERT INTO orders (id, customer_id, ordered_at, status) VALUES (100, 42, '2025-09-01 10:00:00', 'NEW');   -- FOREIGN KEY
INSERT INTO products (sku, name, category_id, price, stock) VALUES ('BK-001', 'Copy', 1, 10, 1);          -- UNIQUE sku
INSERT INTO products (sku, name, category_id, price, stock) VALUES ('BK-099', 'Bad', 1, -5, 1);            -- CHECK price
UPDATE orders SET status = 'LOST' WHERE id = 1;                                                            -- CHECK status
DELETE FROM customers WHERE id = 1;                                                                        -- FK from orders
```

রান করা যায় এমন একটি পাইথন সংস্করণ, যা প্রতিটি error ধরে ডেটাবেসের বার্তাটি প্রিন্ট করে:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE customers (
    id     INTEGER PRIMARY KEY,
    email  TEXT NOT NULL UNIQUE
);
CREATE TABLE orders (
    id           INTEGER PRIMARY KEY,
    customer_id  INTEGER NOT NULL REFERENCES customers(id),
    status       TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'PAID', 'CANCELLED')),
    total        INTEGER NOT NULL CHECK (total > 0)
);
INSERT INTO customers (id, email) VALUES (1, 'arif@example.org');
""")

attempts = [
    ("ok",              "INSERT INTO orders (customer_id, total) VALUES (1, 500)"),
    ("missing parent",  "INSERT INTO orders (customer_id, total) VALUES (7, 500)"),
    ("duplicate email", "INSERT INTO customers (email) VALUES ('arif@example.org')"),
    ("null email",      "INSERT INTO customers (email) VALUES (NULL)"),
    ("bad status",      "INSERT INTO orders (customer_id, status, total) VALUES (1, 'LOST', 10)"),
    ("negative total",  "INSERT INTO orders (customer_id, total) VALUES (1, -1)"),
    ("delete parent",   "DELETE FROM customers WHERE id = 1"),
]
for label, sql in attempts:
    try:
        db.execute(sql)
        print(f"{label:16} accepted")
    except sqlite3.IntegrityError as e:
        print(f"{label:16} rejected: {e}")

print(db.execute("SELECT id, customer_id, status, total FROM orders").fetchall())
```

## ধাপে ধাপে বিশ্লেষণ

1. `PRAGMA foreign_keys = ON` এই connection এর জন্য foreign key যাচাই চালু করে। এটি না থাকলে "missing parent" এবং
   "delete parent" দুটোই নীরবে গৃহীত হয়ে যেত।
2. প্রথম insert গৃহীত হয়। এতে `status` দেওয়া হয়নি, তাই `DEFAULT 'NEW'` সেটি পূরণ করে দেয় - শেষের `SELECT`-এ তা
   দেখা যায়।
3. "missing parent" ব্যর্থ হয় `FOREIGN KEY constraint failed` দিয়ে: customer 7 বলে কেউ নেই।
4. "duplicate email" ব্যর্থ হয় `UNIQUE constraint failed: customers.email` দিয়ে - বার্তাটি এমনকি কলামের নামও বলে দেয়।
5. "null email" `NOT NULL` constraint-এ আটকে যায়।
6. "bad status" এবং "negative total" তাদের `CHECK` শর্তে ব্যর্থ হয়। কোন check ব্যর্থ হয়েছে SQLite তা বার্তায় বলে দেয়।
7. "delete parent" ব্যর্থ হয়, কারণ একটি order এখনো customer 1-কে reference করছে। এটি হতে দিতে চাইলে আপনাকে
   `ON DELETE CASCADE` (order-গুলোও মুছে ফেলো - আর্থিক ডেটার জন্য বিপজ্জনক) অথবা `ON DELETE SET NULL` ঘোষণা করতে হতো।
8. প্রতিটি ব্যর্থ statement আলাদাভাবে rollback হয়; গৃহীত row-টি থেকে যায়। Constraint প্রতিটি statement-কে রক্ষা করে,
   আর transaction (পরের লেসনগুলো) রক্ষা করে statement এর গুচ্ছকে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছিল এক কলামের key এবং foreign key এর ডিফল্ট আচরণ। কোর্সে ভর্তির (enrollment) টেবিলে আরও দুটি ধারণা লাগে:
একটি **composite primary key** (একজন student একটি কোর্স একবারই নিতে পারবে) এবং parent মুছে ফেললে child row-গুলোর কী
হবে সেই সিদ্ধান্ত।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE courses  (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE students (id INTEGER PRIMARY KEY, name  TEXT NOT NULL);
CREATE TABLE enrollments (
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id  INTEGER NOT NULL REFERENCES courses(id),
    score      INTEGER CHECK (score BETWEEN 0 AND 100),
    PRIMARY KEY (student_id, course_id)
);
INSERT INTO courses  VALUES (1, 'SQL'), (2, 'Java');
INSERT INTO students VALUES (1, 'Arif'), (2, 'Bristy');
INSERT INTO enrollments VALUES (1, 1, 80), (1, 2, NULL), (2, 1, 95);
""")

def attempt(label, sql):
    try:
        db.execute(sql)
        print(f"{label:16} accepted")
    except sqlite3.IntegrityError as e:
        print(f"{label:16} rejected: {e}")

attempt("same pair again", "INSERT INTO enrollments VALUES (1, 1, 60)")
attempt("score 120",       "UPDATE enrollments SET score = 120 WHERE student_id = 2")
attempt("delete course",   "DELETE FROM courses WHERE id = 1")
attempt("delete student",  "DELETE FROM students WHERE id = 1")
print(db.execute("SELECT student_id, course_id, score FROM enrollments").fetchall())
```

এখানে নতুন যা আছে:

* `PRIMARY KEY (student_id, course_id)` হলো দুই কলাম মিলিয়ে তৈরি একটি key। student 1 অনেকবার আসতে পারে, course 1-ও
  অনেকবার আসতে পারে, কিন্তু `(1, 1)` **জোড়াটি** আসতে পারে মাত্র একবার: "same pair again" প্রত্যাখ্যাত হয়
  `UNIQUE constraint failed: enrollments.student_id, enrollments.course_id` দিয়ে।
* `score`-এ `CHECK` থাকা সত্ত্বেও `(1, 2, NULL)` row-টি গৃহীত হয়েছে। একটি check কোনো row-কে শুধু তখনই প্রত্যাখ্যান করে
  যখন শর্তটি **false** হয়; NULL থাকলে ফলাফল হয় "unknown", আর unknown পার পেয়ে যায়। 120 স্কোর স্পষ্টতই false, তাই
  "score 120" প্রত্যাখ্যাত হয় `CHECK constraint failed: score BETWEEN 0 AND 100` দিয়ে।
* `course_id`-তে কোনো `ON DELETE` clause নেই, তাই ডিফল্ট আচরণই খাটে: enrollment-গুলো যতক্ষণ কোর্সটির দিকে নির্দেশ করছে,
  "delete course" প্রত্যাখ্যাত হয় `FOREIGN KEY constraint failed` দিয়ে।
* `student_id`-তে লেখা আছে `ON DELETE CASCADE`, তাই "delete student" গৃহীত হয় এবং ডেটাবেস একই statement-এ Arif এর
  দুটি enrollment-ই মুছে ফেলে। শেষ লাইনটি প্রিন্ট করে `[(2, 1, 95)]` - শুধু Bristy এর row-টি বাকি থাকে।
* প্রতিটি সম্পর্কের জন্য আলাদা করে সিদ্ধান্ত নিন: parent ছাড়া child এর কোনো অর্থ না থাকলে cascade করুন (একটি draft এর
  লাইনগুলো, মুছে ফেলা টেস্ট student এর enrollment), আর child যদি এমন রেকর্ড হয় যা রেখে দিতেই হবে (order, payment),
  তাহলে প্রত্যাখ্যান করুন।

## সাধারণ ভুলগুলো

* **SQLite-এ `PRAGMA foreign_keys = ON` দিতে ভুলে যাওয়া।** orphan row থাকা সত্ত্বেও আপনার টেস্ট পাস করে, আর production
  ভেঙে পড়ে।
* **শুধু অ্যাপ্লিকেশনে যাচাই করা।** ব্যবহারকারীকে সুন্দর বার্তা দেখাতে UI-এর যাচাই রাখুন, তবে constraint-ও ঘোষণা করুন যাতে অন্য
  কোনো পথ দিয়ে এটি এড়ানো না যায়।
* **`IntegrityError` ধরে উপেক্ষা করা।** error-টি একটি তথ্য। গিলে ফেললে ডেটা নীরবে হারিয়ে যায়।
* **parent এর আগে child insert করা।** আগে parent টেবিল লোড করুন, নইলে foreign key child-কে প্রত্যাখ্যান করবে।
* **UNIQUE একাধিক NULL আটকাবে বলে আশা করা।** আটকায় না। মানটি বাধ্যতামূলক হলে `NOT NULL` যোগ করুন।
* **বিদ্যমান ডেটা যাচাই না করে constraint যোগ করা।** আগে কুয়েরি করে নিয়ম ভঙ্গকারীদের খুঁজুন (`WHERE email IS NULL`,
  `GROUP BY sku HAVING COUNT(*) > 1`)।
* **এমন ব্যবসায়িক নিয়ম বসানো যা আসলে সত্য নয়।** দাম কখনো বদলায় না - এমন একটি `CHECK` বৈধ ইতিহাসকেও প্রত্যাখ্যান করবে।
  নিয়ম চাপানোর আগে ব্যবসার লোকজনের সাথে তা নিশ্চিত করে নিন।

Oracle নিজে থেকেই constraint এর নাম দেয় (`SYS_C0012345`), ফলে error বার্তা দুর্বোধ্য হয়ে যায়। নাম নিজেই দিন:
`CONSTRAINT orders_status_ck CHECK (status IN (...))`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Playground-এ পাইথনের `sqlite3` মডিউল এবং একটি in-memory ডেটাবেস
(`sqlite3.connect(":memory:")`) দিয়ে এগুলো করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **টার্নস্টাইল বন্ধ করে দিন।** কোড উদাহরণের পাইথন প্রোগ্রামটি কপি করুন এবং `PRAGMA foreign_keys = ON` থাকা লাইনটি
   মুছে ফেলুন। আবার রান করুন। *প্রত্যাশিত:* "missing parent" এবং "delete parent" এবার `accepted`, বাকি চারটি
   প্রত্যাখ্যান আগের মতোই থাকে, আর শেষের লিস্টে দুটি order থাকে - তার একটি customer 7 এর, যার কোনো অস্তিত্বই নেই।
2. **এক আসন, এক বুকিং।** `bookings (show_id TEXT NOT NULL, seat TEXT NOT NULL, UNIQUE (show_id, seat))` তৈরি করুন
   এবং `sqlite3.IntegrityError` ধরে এই ক্রমে insert করুন: `('S1','A1')`, `('S1','A2')`, `('S2','A1')` এবং
   `('S1','A1')`। *প্রত্যাশিত:* প্রথম তিনটি গৃহীত হয়, চতুর্থটি ব্যর্থ হয়
   `UNIQUE constraint failed: bookings.show_id, bookings.seat` দিয়ে।
3. **আগে নিয়ম ভঙ্গকারীদের খুঁজুন।** `products (id INTEGER PRIMARY KEY, sku TEXT)` তৈরি করে এই sku-গুলো insert করুন:
   `A-1`, `B-2`, `A-1`, `C-3`, `B-2`, `A-1`। কেউ `UNIQUE (sku)` যোগ করার আগে এমন একটি কুয়েরি লিখুন যা একাধিকবার আসা
   প্রতিটি sku-কে তার সংখ্যাসহ দেখায়, sku অনুযায়ী সাজিয়ে। *প্রত্যাশিত:* `[('A-1', 3), ('B-2', 2)]`।

কোনো ফলাফল দেখে অবাক হলে exception এর বার্তাটি প্রিন্ট করুন - কোন constraint বা কোন কলাম আপনাকে আটকেছে, ডেটাবেস প্রায়
সবসময়ই তার নাম বলে দেয়।

## ছোট অ্যাসাইনমেন্ট

`members`, `books` এবং `loans` নিয়ে একটি `library` schema ডিজাইন করুন এবং তাতে প্রতিটি ধরনের অন্তত একটি করে constraint
দিন: member এর email unique ও বাধ্যতামূলক, বইয়ের `copies` ঋণাত্মক হতে পারবে না, একটি loan-কে অবশ্যই বিদ্যমান member ও
book reference করতে হবে, `returned_on` NULL না হলে সেটি `borrowed_on` এর পরে হতে হবে, এবং `loaned_on` এর default হবে
আজকের তারিখ (`DEFAULT (date('now'))`)। পাঁচটি `INSERT` statement লিখুন যার প্রতিটি আলাদা একটি নিয়ম ভাঙে, এবং প্রতিটির
হুবহু error বার্তাটি লিখে রাখুন।

## সারসংক্ষেপ

* Constraint হলো এমন নিয়ম যা ডেটাবেস প্রতিটি write-এ, প্রতিটি প্রোগ্রাম থেকে যাচাই করে।
* `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL` এবং `CHECK` খারাপ ডেটা প্রত্যাখ্যান করে; `DEFAULT` না-দেওয়া মান পূরণ করে।
* SQLite-এ প্রতিটি connection-এ `PRAGMA foreign_keys = ON` লাগে; Oracle ও PostgreSQL সবসময়ই foreign key মানায়।
* নিয়ম ভঙ্গের বার্তা মনোযোগ দিয়ে পড়ুন - সেখানে constraint বা কলামের নাম থাকে।
* constraint যোগ করার আগে বিদ্যমান ডেটা যাচাই করুন, আর child এর আগে parent insert করুন।
* এরপর: **index**, সেই কাঠামো যা খোঁজাখুঁজিকে - constraint যাচাইসহ - দ্রুত করে।
