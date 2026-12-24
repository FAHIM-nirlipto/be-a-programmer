---
title: "Trigger"
objectives:
  - OLD ও NEW মান ব্যবহার করে BEFORE ও AFTER row trigger লেখা।
  - SQLite এ trigger দিয়ে audit trail ও validation নিয়ম তৈরি করা।
  - Oracle এর row বনাম statement trigger, mutating-table error ও compound trigger ব্যাখ্যা করা।
  - কখন trigger ভুল হাতিয়ার তা ঠিক করতে পারা।
quiz:
  - question: UPDATE trigger এ OLD.salary কী?
    options: ["update এর পরের মান", "update এর আগের মান", "গড় বেতন", "সবসময় NULL"]
    explanation: OLD রাখে row টি যেমন ছিল, NEW রাখে row টি যেমন হবে (বা AFTER trigger এ যেমন হয়েছে)। Oracle body তে এগুলো লেখে :OLD ও :NEW।
  - question: অবৈধ row লেখা হওয়ার আগেই প্রত্যাখ্যান করার সঠিক trigger timing কোনটি?
    options: ["AFTER", "BEFORE", "টেবিলে INSTEAD OF", "যেকোনোটি, কিছু যায় আসে না"]
    explanation: BEFORE trigger পরিবর্তন প্রয়োগের আগে চলে, তাই এটি থামাতে পারে (SQLite এ RAISE(ABORT), Oracle এ RAISE_APPLICATION_ERROR) অথবা Oracle এ NEW মান বদলাতে পারে।
  - question: |
      একটি AFTER UPDATE ... FOR EACH ROW trigger প্রতি update এ একটি audit row insert করে। hr ডেটাসেটে এই statement এর পর কয়টি audit row থাকবে?
    explanation: Department 3 (Quality Assurance) তে দুজন employee, তাই row-level trigger দুবার চলে।
  - question: Oracle এর ORA-04091 "table is mutating" error কেন হয়?
    options:
      - "row-level trigger সেই টেবিলটিই পড়ে বা বদলায় যেটি তাকে চালু করেছে"
      - "trigger এ syntax error আছে"
      - "টেবিলে primary key নেই"
      - "দুটি session একই row update করছে"
    explanation: row-level trigger চলাকালে টেবিল পরিবর্তনের মাঝখানে থাকে, তাই অসঙ্গত ফলাফল এড়াতে Oracle সেটি পড়তে দেয় না। সাধারণ সমাধান compound trigger বা statement-level trigger।
  - question: |
      WHEN NEW.salary <> OLD.salary সহ একটি AFTER UPDATE OF salary row trigger একটি log row লেখে। hr ডেটাসেটে এই দুটি statement মোট কয়টি log row তৈরি করে?
    explanation: প্রথম statement দুটি row ছোঁয় কিন্তু কোনো মান বদলায় না, তাই দুটোর জন্যই WHEN শর্ত মিথ্যা। কেবল দ্বিতীয় statement একটি row লগ করে।
  - question: "আপনার নিয়ম: price কখনো ঋণাত্মক হতে পারবে না। এটি প্রয়োগের সেরা উপায় কী?"
    options:
      - "কলামে একটি CHECK constraint"
      - "খারাপ row মুছে ফেলে এমন AFTER trigger"
      - "শুধু frontend এ একটি নিয়ম"
      - "রাতের একটি job যা ঋণাত্মক দাম ঠিক করে"
    explanation: constraint হলো declarative, schema তে দৃশ্যমান, সস্তা এবং ভুলে যাওয়ার উপায় নেই। যে নিয়ম constraint প্রকাশ করতে পারে না কেবল তার জন্য trigger ব্যবহার করুন।
exercise:
  prompt: >
    `products` এর উপর `trg_no_negative_stock` নামে একটি BEFORE UPDATE trigger যোগ করুন, যা NEW.stock < 0 হলে
    `stock cannot go negative` বার্তা দিয়ে abort করবে। প্রোগ্রামটিকে তখন প্রিন্ট করতে হবে
    `blocked: stock cannot go negative` এবং তারপর `stock 3`।
  hint: "CREATE TRIGGER ... BEFORE UPDATE OF stock ON products FOR EACH ROW WHEN NEW.stock < 0 BEGIN SELECT RAISE(ABORT, '...'); END"
---

## কেন এটা গুরুত্বপূর্ণ

কিছু নিয়ম মানতেই হবে, যে প্রোগ্রামই ডেটা ছুঁক না কেন: "প্রতিটি বেতন পরিবর্তন লগ হবে", "stock কখনো ঋণাত্মক হবে না",
"`updated_at` কলাম সবসময় হালনাগাদ থাকবে"। প্রতিটি অ্যাপ্লিকেশন, script ও DBA নিয়মটি মনে রাখবে - এই ভরসায় থাকলে একদিন কেউ
না কেউ ভুলবেই। **trigger** হলো সেই কোড যা টেবিল বদলালে ডেটাবেস নিজে থেকেই চালায়, তাই নিয়মটি এক জায়গায় প্রয়োগ হয়।
trigger আবার বিভ্রান্তিকর বাগ ও ধীর bulk load এর জন্যও কুখ্যাত, তাই একজন পেশাদার এটি লিখতেও জানেন, আবার কখন "না" বলতে হয়
তাও জানেন।

## সহজ ব্যাখ্যা

trigger মানে "**টেবিলে** অমুক **ঘটনা** ঘটলে, অমুক **সময়ে**, **এই কোডটি** চালাও":

* **ঘটনা (event)**: `INSERT`, `UPDATE` (চাইলে `UPDATE OF column`), অথবা `DELETE`।
* **সময় (timing)**: পরিবর্তনের `BEFORE` (আটকাতে পারে) অথবা `AFTER` (ফলাফল দেখতে পায়)। view এর জন্য আছে `INSTEAD OF`।
* **স্তর (level)**: `FOR EACH ROW` প্রতিটি আক্রান্ত row তে একবার চলে। Oracle এ **statement-level** trigger ও আছে, যা যত row-ই
  ছোঁয়া হোক প্রতি statement এ একবার চলে। SQLite শুধু row-level সাপোর্ট করে।
* **OLD / NEW**: row trigger এর ভেতরে `OLD` হলো পরিবর্তনের আগের row, `NEW` পরের row। `INSERT` এ শুধু `NEW`, `DELETE` এ
  শুধু `OLD`।
* **WHEN**: একটি ঐচ্ছিক শর্ত যা ঠিক করে trigger এর body আদৌ চলবে কি না।

## বাস্তব জীবনের উপমা

trigger হলো দোকানের পেছনের দরজার motion sensor। কাউকে ক্যামেরা চালু করার কথা মনে রাখতে হয় না - দরজা খোলা (ঘটনা) নিজেই
রেকর্ডিং শুরু করে (audit row লেখা AFTER trigger)। BEFORE trigger হলো সেই তালা যা দোকানের সময়ের বাইরে খুলতে অস্বীকার করে।
কাজের জিনিস - কিন্তু sensor যদি প্রতিবার পরিচ্ছন্নতাকর্মী ঢুকলেই মালিককে ফোন করে, সব বাতি জ্বালায় আর নতুন মাল order দেয়,
তাহলে ভবনটি বোঝা অসম্ভব হয়ে যায়। অতিরিক্ত trigger এ ঠিক তাই ঘটে।

## ছবিতে ব্যাখ্যা

```text
 UPDATE employees SET salary = salary + 5000 WHERE id IN (7, 8);

           row id=7 এর জন্য                     row id=8 এর জন্য
   +----------------------------+     +----------------------------+
   | BEFORE row trigger         |     | BEFORE row trigger         |
   |   NEW.salary যাচাই           |     |   NEW.salary যাচাই           |
   |   (RAISE করলে সব abort)     |     |                            |
   +-------------+--------------+     +-------------+--------------+
                 v                                  v
           row লেখা হলো                          row লেখা হলো
                 v                                  v
   +----------------------------+     +----------------------------+
   | AFTER row trigger          |     | AFTER row trigger          |
   |   INSERT INTO audit(OLD,NEW)|    |   INSERT INTO audit(OLD,NEW)|
   +----------------------------+     +----------------------------+
   শুধু Oracle: সবার শেষে একটি AFTER STATEMENT trigger একবার চলে
```

## কোড উদাহরণ

`hr` ডেটাসেটে একটি audit trigger ও একটি validation trigger। **Run** চাপুন:

```sql dataset=hr
CREATE TABLE salary_log (
    employee_id INTEGER,
    old_salary  INTEGER,
    new_salary  INTEGER,
    changed_at  TEXT DEFAULT (datetime('now'))
);

-- 1. AFTER trigger: audit every real salary change
CREATE TRIGGER trg_salary_log
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN NEW.salary <> OLD.salary
BEGIN
    INSERT INTO salary_log (employee_id, old_salary, new_salary)
    VALUES (NEW.id, OLD.salary, NEW.salary);
END;

-- 2. BEFORE trigger: salary must stay inside the job's band
CREATE TRIGGER trg_salary_band
BEFORE UPDATE OF salary ON employees
FOR EACH ROW
WHEN NEW.salary > (SELECT max_salary FROM jobs WHERE id = NEW.job_id)
BEGIN
    SELECT RAISE(ABORT, 'salary above the maximum for this job');
END;

UPDATE employees SET salary = salary + 5000 WHERE department_id = 3;

SELECT employee_id, old_salary, new_salary FROM salary_log ORDER BY employee_id;
```

এবার playground এ `UPDATE employees SET salary = 999999 WHERE id = 7;` চেষ্টা করুন: BEFORE trigger
`salary above the maximum for this job` বার্তা দিয়ে পুরো statement abort করে, কিছুই বদলায় না বা লগ হয় না।

Oracle সংস্করণ (19c/23ai) body তে কোলনসহ `:NEW` ও `:OLD` ব্যবহার করে, এবং BEFORE trigger এ `:NEW` বদলাতেও পারে:

```sql norun
CREATE OR REPLACE TRIGGER trg_emp_bi
BEFORE INSERT OR UPDATE ON employees
FOR EACH ROW
BEGIN
    :NEW.email := LOWER(TRIM(:NEW.email));          -- normalise before writing
    IF :NEW.salary <= 0 THEN
        RAISE_APPLICATION_ERROR(-20020, 'Salary must be positive');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_salary_audit
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN (NEW.salary <> OLD.salary)                     -- no colons in the WHEN clause
BEGIN
    INSERT INTO salary_audit (employee_id, old_salary, new_salary, changed_by, changed_at)
    VALUES (:NEW.id, :OLD.salary, :NEW.salary, SYS_CONTEXT('USERENV', 'SESSION_USER'), SYSTIMESTAMP);
END;
/
```

যে row trigger নিজের টেবিলই পড়ে, যেমন "একটি department তার বেতন বাজেট ছাড়াতে পারবে না" যাচাই করতে, সেটি
**ORA-04091: table EMPLOYEES is mutating** দিয়ে ব্যর্থ হয়। প্রচলিত সমাধান হলো **compound trigger**, যা row এর তথ্য জমা করে
এবং statement শেষে একবার যাচাই করে:

```sql norun
CREATE OR REPLACE TRIGGER trg_dept_budget
FOR UPDATE OF salary ON employees
COMPOUND TRIGGER
    TYPE t_ids IS TABLE OF employees.department_id%TYPE;
    g_depts t_ids := t_ids();

    AFTER EACH ROW IS
    BEGIN
        g_depts.EXTEND; g_depts(g_depts.LAST) := :NEW.department_id;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
        v_total NUMBER;
    BEGIN
        FOR i IN 1 .. g_depts.COUNT LOOP
            SELECT SUM(salary) INTO v_total FROM employees WHERE department_id = g_depts(i);
            IF v_total > 2000000 THEN
                RAISE_APPLICATION_ERROR(-20021, 'Department ' || g_depts(i) || ' over budget');
            END IF;
        END LOOP;
    END AFTER STATEMENT;
END trg_dept_budget;
/
```

Oracle সংস্করণগুলো Oracle Database Free তে অনুশীলন করুন (Docker image `container-registry.oracle.com/database/free` বা
`gvenzl/oracle-free`, SQLcl বা SQL Developer দিয়ে সংযোগ করে)।

## ধাপে ধাপে বিশ্লেষণ

1. `salary_log` এর `changed_at` কলামে default আছে, তাই trigger কে সেটি পূরণ করতে হয় না।
2. `AFTER UPDATE OF salary` শুধু সেসব update এ চলে যা `salary` কলাম set করে, কেউ email বদলালে নয়।
3. `WHEN NEW.salary <> OLD.salary` অকাজের (no-op) update বাদ দেয়, ফলে log অর্থবহ থাকে।
4. BEFORE trigger একটি sub-query দিয়ে চাকরির `max_salary` খোঁজে। SQLite এ এটি চলে; Oracle এ `jobs` পড়াও ঠিক আছে, কিন্তু
   `employees` নিজেকে পড়লে সেটি হতো mutating-table এর ঘটনা।
5. `RAISE(ABORT, msg)` চলতি statement বাতিল করে এবং এর মধ্যে বদলে ফেলা row গুলোও ফিরিয়ে দেয়, একই statement এর আগের
   trigger run এ বদলানো row সহ।
6. department 3 এর update দুটি row ছোঁয়, তাই AFTER trigger দুবার চলে এবং শেষ `SELECT` দুটি log row দেখায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে পরিবর্তন লগ হয়েছিল আর খারাপ মান statement abort করে আটকানো হয়েছিল। এবারেরটি row কে **মুছে ফেলা** থেকে রক্ষা
করে, এবং করে নীরবে: `RAISE(IGNORE)` কেবল সুরক্ষিত row টি বাদ দেয় আর statement এর বাকিটা চলতে দেয়। এটি দামের ইতিহাসও রাখে।

```sql dataset=shop
CREATE TABLE price_history (product_id INTEGER, old_price REAL, new_price REAL);

CREATE TRIGGER trg_price_history
AFTER UPDATE OF price ON products
FOR EACH ROW
WHEN NEW.price <> OLD.price
BEGIN
    INSERT INTO price_history VALUES (OLD.id, OLD.price, NEW.price);
END;

CREATE TRIGGER trg_keep_delivered
BEFORE DELETE ON orders
FOR EACH ROW
WHEN OLD.status = 'DELIVERED'
BEGIN
    SELECT RAISE(IGNORE);
END;

UPDATE products SET price = price + 50 WHERE category_id = 1;

-- clear the items and payments first, then try to delete customer 1's orders
DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 1 AND status <> 'DELIVERED');
DELETE FROM payments    WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 1 AND status <> 'DELIVERED');
DELETE FROM orders WHERE customer_id = 1;

SELECT * FROM price_history ORDER BY product_id;
SELECT id, status FROM orders WHERE customer_id = 1 ORDER BY id;
```

এখানে নতুন যা আছে:

* `DELETE` trigger এ শুধু `OLD` থাকে; কোনো নতুন row নেই।
* `RAISE(IGNORE)` কোনো error ছাড়াই এই একটি row এর পরিবর্তন বাদ দেয়। `RAISE(ABORT, ...)` হলে পুরো statement ফিরে যেত।
* দামের ইতিহাসে 3টি row, প্রতি বইয়ের একটি: `850 -> 900`, `720 -> 770` এবং `450 -> 500`।
* Customer 1 এর order ছিল 1, 3, 8 ও 16। শুধু order 16 (`NEW`) মোছে; 1, 3 ও 8 থেকে যায় কারণ সেগুলো delivered।
* নীরবে বাদ দিলে `DELETE` চালানো ব্যক্তি অবাক হতে পারেন। caller এর জানা দরকার হলে স্পষ্ট বার্তাসহ `ABORT` ব্যবহার করুন।

## সাধারণ ভুলগুলো

* **trigger এ ব্যবসায়িক workflow।** trigger থেকে email পাঠানো, অন্য সিস্টেম ডাকা বা পাঁচটি টেবিলে cascading update ভূতুড়ে আচরণ
  তৈরি করে: একটি সাধারণ `UPDATE` এমন কাজ করে যা কোডে কেউ দেখতে পায় না। trigger রাখুন auditing, derived কলাম ও সরল
  invariant এর জন্য।
* **যেখানে constraint চলে সেখানে trigger।** `CHECK (stock >= 0)` সরল, দ্রুত এবং schema তে দৃশ্যমান।
* **bulk load ভুলে যাওয়া।** দশ লাখ row এর load এ row trigger দশ লাখ বার চলে। Oracle DBA রা নিয়ন্ত্রিত migration এ প্রায়ই
  trigger বন্ধ করেন (`ALTER TRIGGER ... DISABLE`) - এবং আবার চালু করতে মনে রাখতেই হয়।
* row trigger থেকে নিজের টেবিল query করে Oracle এ **mutating-table error।** compound trigger ব্যবহার করুন।
* **Recursion।** নিজের টেবিল update করা trigger নিজেকেই আবার চালাতে পারে। SQLite default এ recursive trigger বন্ধ রাখে;
  Oracle গভীরতা সীমিত করে, তবুও এটি খারাপ design এর লক্ষণ।
* **Oracle এর WHEN অংশে `:NEW` লেখা** - WHEN অংশে কোলন ছাড়া `NEW` লিখতে হয়।

## নিজে চেষ্টা করুন

`hr` ডেটাসেটে SQL Playground এ তিনটি ছোট অনুশীলন।

1. **নতুন সংযোজন লগ করুন।** একটি টেবিল `hire_log(name TEXT)` এবং `departments` এর উপর একটি AFTER INSERT trigger তৈরি করুন
   যা নতুন নাম রাখে। `(7, 'Legal', 'Dhaka')` department টি insert করুন। *প্রত্যাশিত:* একটি row, `Legal`।
2. **delete আটকান।** `employees` এর উপর এমন BEFORE DELETE trigger যোগ করুন যা `OLD.manager_id IS NULL` হলে
   `CEO cannot be deleted` দিয়ে abort করে। id 1 মুছতে চেষ্টা করুন। *প্রত্যাশিত:* error বার্তা, এবং 17 জন employee থেকে যান।
3. **কতবার চলল গুনুন।** প্রতি update এ একটি row লেখে এমন AFTER UPDATE trigger রেখে department 2 এর সবার বেতন 1 করে বাড়ান।
   *প্রত্যাশিত:* `7`টি log row।

পরে trigger গুলো drop করে দিন; ভুলে থেকে যাওয়া trigger হলো "এটা কেন হলো?" প্রশ্নের চিরাচরিত উৎস।

## ছোট অ্যাসাইনমেন্ট

`shop` ডেটাসেটে দুটি SQLite trigger লিখুন: (1) `order_items` এর উপর AFTER INSERT trigger যা order করা পরিমাণ অনুযায়ী
`products.stock` কমায়, এবং (2) `order_items` এর উপর BEFORE INSERT trigger যা product এর stock পরিমাণের চেয়ে কম হলে abort করে।
একটি বৈধ ও একটি অবৈধ order line insert করে আগে ও পরে stock দেখান। তারপর একটি অনুচ্ছেদ লিখুন: এই logic কি trigger এ রাখতেন,
না অ্যাপ্লিকেশনে (বা একটি stored procedure এ) সরাতেন? কেন?

## সারসংক্ষেপ

* INSERT, UPDATE বা DELETE এ trigger নিজে থেকে চলে, পরিবর্তনের BEFORE বা AFTER এ, সাধারণত FOR EACH ROW।
* `OLD` ও `NEW` (Oracle: `:OLD`, `:NEW`) দেয় আগের ও পরের row।
* audit trail ও সরল invariant এর জন্য চমৎকার; ব্যবসায়িক workflow এর জন্য খারাপ।
* Oracle যোগ করে statement-level ও compound trigger; row trigger এ নিজের টেবিল পড়লে ORA-04091 ওঠে।
* constraint দিয়ে নিয়মটি প্রকাশ করা গেলে সেটিই বেছে নিন।
* এরপর: এই সব ডেটাকে হারানো থেকে রক্ষা - backup ও recovery।
