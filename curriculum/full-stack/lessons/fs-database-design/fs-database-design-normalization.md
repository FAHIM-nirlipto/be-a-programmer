---
id: fs-database-design-normalization
title: "Normalization to 3NF, Indexes and Migrations"
module: fs-database-design
order: 2
difficulty: intermediate
minutes: 50
language: sql
prerequisites: [fs-database-design]
objectives:
  - Recognise insert, update and delete anomalies in a wide, repetitive table.
  - Normalize a table step by step to first, second and third normal form.
  - Add indexes for the queries your API really runs and check them with EXPLAIN QUERY PLAN.
  - Change a live schema safely with versioned migrations (Flyway or Django migrations).
challenges: [fs-database-design-ch-normalize-orders, fs-database-design-ch-spot-the-violation]
quiz:
  - type: choice
    question: "A table order_lines(order_id, product_id, quantity, product_name) has the key (order_id, product_id). Which normal form does product_name break?"
    options: ["1NF", "2NF - it depends on only part of the composite key", "3NF only", "None, it is fine"]
    answer: 1
    explanation: product_name depends on product_id alone, not on the whole key. That partial dependency is a 2NF violation - move it to products.
  - type: choice
    question: The shop's order_items table stores unit_price even though products also has price. Is that a normalization mistake?
    options:
      - "Yes - always remove duplicated columns"
      - "No - unit_price is a different fact: the price at the moment of the order, which must not change when the catalogue price changes"
      - "Yes - it breaks 1NF"
      - "No - normalization does not apply to prices"
    answer: 1
    explanation: Normalization removes copies of the SAME fact. A historical price is its own fact about the order line. Treating it as a copy would rewrite old invoices whenever a price changes.
  - type: choice
    question: Your API runs `SELECT * FROM orders WHERE customer_id = ?` thousands of times a minute and the table has millions of rows. What helps most?
    options:
      - "An index on orders(customer_id)"
      - "An index on every column of orders"
      - "Removing the foreign key"
      - "SELECT DISTINCT instead of SELECT"
    answer: 0
    explanation: An index on the filtered column turns a full table scan into a quick lookup. Indexing every column slows down every INSERT and UPDATE for little gain.
  - type: choice
    question: A migration file V3__add_phone.sql has already run in production. You notice a typo in it. What should you do?
    options:
      - "Edit V3 and redeploy"
      - "Delete V3 from the repository"
      - "Write a new migration V4 that fixes the problem"
      - "Run the corrected SQL by hand on production only"
    answer: 2
    explanation: Applied migrations are history. Flyway checks checksums and refuses edited files; Django would never re-run it. Always fix forward with a new migration so every environment ends up identical.
  - type: output
    question: What does the detail column of the query plan say for the second statement? (Assume the shop dataset, where orders.customer_id has no index yet.)
    code: |
      CREATE INDEX idx_orders_customer ON orders(customer_id);
      EXPLAIN QUERY PLAN SELECT id, status FROM orders WHERE customer_id = 1;
    answer: "SEARCH orders USING INDEX idx_orders_customer (customer_id=?)"
    explanation: SEARCH ... USING INDEX means SQLite jumps straight to the matching entries. Without the index the plan says SCAN orders - every row is read. (If you selected only id, SQLite would even say COVERING INDEX, because the index alone holds everything the query needs.)
  - type: output
    question: A wide export is split with SELECT DISTINCT. What does this print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE export (receipt INTEGER, phone TEXT, name TEXT)")
      db.executemany("INSERT INTO export VALUES (?, ?, ?)",
                     [(1, "0171", "Rafi"), (2, "0181", "Mita"), (3, "0171", "Rafi")])
      db.execute("CREATE TABLE students AS SELECT DISTINCT phone, name FROM export")
      print(db.execute("SELECT COUNT(*) FROM export").fetchone()[0],
            db.execute("SELECT COUNT(*) FROM students").fetchone()[0])
    answer: "3 2"
    explanation: There are 3 receipts but only 2 different (phone, name) pairs. DISTINCT stores each student fact once.
  - type: choice
    question: You must rename the column `customers.name` to `full_name` while the old version of the app is still running during the deploy. Which approach is safe?
    options:
      - "Rename the column in one migration and deploy the new code right after"
      - "Add full_name, write to both columns and backfill, switch reads, and drop name in a later release"
      - "Edit the very first migration file so the column was always called full_name"
      - "Drop name first, then add full_name"
    answer: 1
    explanation: Expand and contract keeps both old and new code working at every moment. A direct rename or drop breaks the version that still uses the old column name.
exercise:
  prompt: >
    The migration runner below re-runs every migration on every start, so the second start crashes. Make it apply
    only migrations whose version is not yet recorded in `schema_version`, in ascending order, inserting each version
    after applying it and printing `applied <version>`. If nothing is pending print `up to date`.
  language: python
  starter: |
    import sqlite3

    MIGRATIONS = [
        (1, "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL)"),
        (2, "ALTER TABLE customers ADD COLUMN email TEXT"),
        (3, "CREATE UNIQUE INDEX ux_customers_email ON customers(email)"),
    ]


    def migrate(db):
        db.execute("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY)")
        # TODO: skip versions already in schema_version and record new ones
        for version, sql in MIGRATIONS:
            db.execute(sql)
            print("applied", version)


    db = sqlite3.connect(":memory:")
    migrate(db)
    print("-- app restarted --")
    migrate(db)
    print("columns:", [row[1] for row in db.execute("PRAGMA table_info(customers)")])
  expectedOutput: |
    applied 1
    applied 2
    applied 3
    -- app restarted --
    up to date
    columns: ['id', 'name', 'email']
  hint: "Read the applied versions into a set first: {row[0] for row in db.execute('SELECT version FROM schema_version')}. Loop over sorted(MIGRATIONS), skip known versions, and after db.execute(sql) run INSERT INTO schema_version VALUES (?)."
  solution: |
    import sqlite3

    MIGRATIONS = [
        (1, "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL)"),
        (2, "ALTER TABLE customers ADD COLUMN email TEXT"),
        (3, "CREATE UNIQUE INDEX ux_customers_email ON customers(email)"),
    ]


    def migrate(db):
        db.execute("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY)")
        applied = {row[0] for row in db.execute("SELECT version FROM schema_version")}
        pending = [(v, sql) for v, sql in sorted(MIGRATIONS) if v not in applied]
        if not pending:
            print("up to date")
            return
        for version, sql in pending:
            db.execute(sql)
            db.execute("INSERT INTO schema_version (version) VALUES (?)", (version,))
            db.commit()
            print("applied", version)


    db = sqlite3.connect(":memory:")
    migrate(db)
    print("-- app restarted --")
    migrate(db)
    print("columns:", [row[1] for row in db.execute("PRAGMA table_info(customers)")])
---

## Why it matters

The previous lesson gave you tables and relationships. This one keeps them healthy over time. **Normalization**
stops the same fact from being stored twice, which is the root of "the customer's address is different on every
invoice" bugs. **Indexes** decide whether your list endpoint answers in 5 ms or 5 seconds once real data arrives.
**Migrations** let you change the schema of a running production database without losing data or drifting between
your laptop, the test server and production. All three come up in code reviews and in almost every backend
interview.

## The simple explanation

### Anomalies: why repetition hurts

Imagine one wide table where every order line repeats the customer's name, email and city. Three problems appear:

* **Update anomaly** - the customer moves city; you must update 40 rows and you will miss one.
* **Insert anomaly** - you cannot store a new customer until they order something.
* **Delete anomaly** - delete their only order and you lose the customer completely.

### The normal forms, in plain words

* **1NF - one value per cell.** No lists like `"gift,sale"`, no columns `phone1, phone2, phone3`. Each row is
  identified by a key.
* **2NF - every column depends on the whole key.** Only matters with a composite key. In
  `order_lines(order_id, product_id, quantity, product_name)`, `product_name` depends only on `product_id`, so it moves
  to `products`.
* **3NF - no column depends on another non-key column.** In `employees(id, department_id, department_location)`,
  the location depends on the department, not on the employee. Move it to `departments`.

A popular memory aid: every column must depend on *the key, the whole key, and nothing but the key*.

Normalization removes copies of the **same fact**. A value that looks duplicated can be a different fact: the
`shop` dataset stores `order_items.unit_price` next to `products.price` on purpose, because an invoice must keep the
price the customer actually paid. Deliberate **denormalization** (a cached total, a reporting table) is fine when
you can say exactly why and how it is kept in sync.

### Indexes

An **index** is a sorted lookup structure (a B-tree) on one or more columns, like the index at the back of a book.
Primary keys and `UNIQUE` columns are indexed automatically. **Foreign key columns are not** in SQLite or
PostgreSQL (MySQL's InnoDB does create one), so add indexes for the columns your API filters, joins or sorts by.
Each index costs disk space and slows down writes a little, so index for real queries, not "just in case".

### Migrations

A **migration** is a versioned, committed script that moves the schema one step forward: `V1__create_tables.sql`,
`V2__add_phone.sql`. A tool records which versions ran in a history table and applies only the new ones at startup or
deploy time. Spring Boot projects typically use **Flyway** or **Liquibase**; Django generates migrations from model
changes with `makemigrations` and applies them with `migrate`, tracking them in `django_migrations`.

## Real-world analogy

A normalized database is like a phone's contact list. Your friend's number is stored once, and every chat, call log
and photo tag points at the contact. Change the number once and everything is correct. A denormalized design is
writing the number by hand on every photo - fast to read, painful to keep right. An index is the alphabet strip on
the side of the contact list. And migrations are the renovation log of a building: each change is numbered, done
once, in order, and never secretly rewritten.

## Code example

First, see the problem. This joins the shop's tables back into one "spreadsheet export" for customer 1:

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

Arif's name, email and city repeat on every line. If that wide shape were the stored table, changing his city would
mean updating many rows. In the normalized tables it is one `UPDATE customers ... WHERE id = 1`.

Next, an index. Compare the query plan before and after:

```sql dataset=shop
EXPLAIN QUERY PLAN SELECT id, status FROM orders WHERE customer_id = 1;
CREATE INDEX idx_orders_customer ON orders(customer_id);
EXPLAIN QUERY PLAN SELECT id, status FROM orders WHERE customer_id = 1;
```

Finally, a migration. In a real project this is a committed file such as
`src/main/resources/db/migration/V7__add_student_phone.sql` (Flyway) or a generated Django migration:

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

## Step-by-step walkthrough

1. The first query rebuilds the wide shape with joins. Seeing the repeated customer and category values tells you
   which facts belong in their own tables - this is how you normalize: find each group of columns that depends on
   something other than the row's key, and give it a table with its own key.
2. The first `EXPLAIN QUERY PLAN` reports `SCAN orders`: SQLite reads every row. After `CREATE INDEX` it reports
   `SEARCH orders USING INDEX idx_orders_customer (customer_id=?)`. On 16 rows you will not notice; on 16 million you
   will.
3. The migration adds a nullable column, so existing rows stay valid, then adds a unique index. Several `NULL`
   phones do not violate `UNIQUE`, because NULL means "unknown", not a value.
4. Adding a `NOT NULL` column to a big existing table is usually done in steps: add it nullable, backfill the
   values, then add the constraint in a later migration. Renames follow the same *expand and contract* pattern:
   add the new column, write to both, switch reads, then drop the old one - so the old and new app versions can run
   side by side during a deploy.

## Another worked example

The code example only *showed* the repetition. Now let us actually **normalize** a wide table: a tuition centre's
receipt export becomes two tables, and the data is moved with `INSERT ... SELECT`.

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

What is new here:

* `SELECT DISTINCT` builds the parent table first, so each student is stored once; the child rows are then loaded by
  joining back on the old identifying column (`phone`).
* A single `UPDATE` corrects the name, and **both** of Rafi's receipts (101 and 103) now show `Rafiul Islam`. That
  is the update anomaly gone.
* `UNIQUE (pupil_id, month)` is a business rule in the schema: one receipt per student per month.
* The result has three rows: `101 | Rafiul Islam | 2025-01 | 1500`, `102 | Mita Das | 2025-01 | 1200` and
  `103 | Rafiul Islam | 2025-02 | 1500`.
* Real data is messier: if one phone appeared with two spellings of a name, `pupils.phone UNIQUE` would reject the
  load, so you clean the data first.

## Common mistakes

* **Over-normalizing simple values**, such as a separate table for a two-value status. A `CHECK` constraint is
  enough.
* **Treating every repeated-looking value as duplication** - historical prices and snapshot addresses on an invoice
  are real facts.
* **No index on foreign keys** that every list endpoint filters by, or an index on every column "to be safe".
* **Low-value indexes**, like a lone index on a yes/no column; the database often ignores them.
* **Changing the schema by hand** on a server. The next environment will not have the change. Everything goes
  through migrations.
* **Editing a migration that already ran.** Fix forward with a new one.
* **Destructive migrations without a plan** - dropping or renaming a column the currently deployed code still reads.

## Try it yourself

Use the `school` dataset in the editor.

1. **Read a plan.** Run `EXPLAIN QUERY PLAN SELECT * FROM enrollments WHERE course_id = 1;`. *Expected:* the detail
   column says `SCAN enrollments`, because `course_id` is not the first column of the primary key.
2. **Add the index.** Create `idx_enrollments_course` on `enrollments(course_id)` and run the plan again in the same
   run. *Expected:* `SEARCH enrollments USING INDEX idx_enrollments_course (course_id=?)`.
3. **Find the violation.** A table `courses_wide(course_id, title, teacher_id, teacher_email)` has the key
   `course_id`. Name the normal form it breaks and write the two tables that fix it. *Expected:* 3NF, because
   `teacher_email` depends on `teacher_id`; the fix is `courses(id, title, teacher_id)` and `teachers(id, email)`.

Before adding any index, write down the query it serves. If you cannot name one, you probably do not need it.

## Mini assignment

Take this export from a tuition centre: `(receipt_no, student_name, student_phone, guardian_name, batch_code,
batch_teacher, batch_room, month, fee_paid)`. List one update, insert and delete anomaly it has. Normalize it to 3NF
and write the `CREATE TABLE` statements with keys. Then write the two queries the centre runs most often ("all
receipts of one student", "who has not paid this month in batch X") and decide which indexes they need. Finally,
write migration V2 that adds an optional `guardian_phone` column.

## Summary

* Repetition causes update, insert and delete anomalies.
* 1NF: one value per cell. 2NF: depend on the whole key. 3NF: depend on nothing but the key.
* Normalize copies of the same fact; keep deliberate snapshots such as the price at order time.
* Index the columns your real queries filter, join and sort by; verify with the query plan.
* Change schemas only through versioned migrations, fix forward, and use expand-and-contract for risky changes.
