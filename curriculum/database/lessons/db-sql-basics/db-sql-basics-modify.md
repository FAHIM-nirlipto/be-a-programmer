---
id: db-sql-basics-modify
title: "Changing Data: INSERT, UPDATE and DELETE"
module: db-sql-basics
order: 2
difficulty: beginner
minutes: 35
language: sql
prerequisites: [db-sql-basics-select]
objectives:
  - Add rows with INSERT, listing columns explicitly.
  - Change rows safely with UPDATE ... WHERE and check the result.
  - Remove rows with DELETE and understand why foreign keys may refuse it.
  - Use RETURNING (SQLite 3.35+, PostgreSQL; Oracle uses RETURNING INTO) to see what changed.
challenges: [db-sql-basics-ch-raise-prices]
quiz:
  - type: choice
    question: What does UPDATE products SET price = 0; do?
    options:
      - "Nothing, because there is no WHERE"
      - "Sets the price of the first product only"
      - "Sets the price of every product to 0"
      - "Raises a syntax error"
    answer: 2
    explanation: Without WHERE an UPDATE (or DELETE) touches every row in the table. Always write and test the WHERE first.
  - type: output
    question: In the shop dataset, what is printed in the last result?
    code: |
      UPDATE products SET stock = stock + 10 WHERE stock = 0;
      SELECT COUNT(*) FROM products WHERE stock = 10;
    answer: "3"
    explanation: Three products had stock 0 (SQL Pocket Reference, Desk Organizer, Plant Pot). After the update each has 10, and no other product had exactly 10 before.
  - type: choice
    question: In the school dataset (foreign keys ON), what happens with DELETE FROM departments WHERE id = 4;?
    options:
      - "Department 4 and all its teachers are deleted"
      - "It fails with a FOREIGN KEY constraint error because teachers and courses still reference it"
      - "Department 4 is deleted and the teachers keep department_id = 4"
      - "It deletes all departments"
    answer: 1
    explanation: The teachers and courses rows point to department 4 and the foreign keys have no ON DELETE action, so the database refuses to leave orphans.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, n INTEGER)")
      db.execute("INSERT INTO t (n) VALUES (5), (15), (25)")
      cur = db.execute("DELETE FROM t WHERE n > 10")
      print(cur.rowcount)
    answer: "2"
    explanation: rowcount reports how many rows the DELETE removed - the rows with 15 and 25.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (a INTEGER, b INTEGER)")
      db.execute("INSERT INTO t VALUES (1, 2)")
      db.execute("UPDATE t SET a = b, b = a")
      print(db.execute("SELECT a, b FROM t").fetchone())
    answer: "(2, 1)"
    explanation: Every expression on the right of SET reads the old values of the row, so the two columns are swapped. It does not run like two Python assignments one after the other.
  - type: choice
    question: A shop stops selling a product that appears in old orders. What is usually the best change?
    options:
      - "DELETE the product and all order_items that mention it"
      - "Keep the row and mark it as not for sale, for example with UPDATE products SET active = 0"
      - "Change its primary key to a negative number"
      - "Turn foreign keys off and then delete the product"
    answer: 1
    explanation: Old orders still need to say what was bought. Marking the row inactive (a soft delete) keeps history correct, while deleting it would be refused by the foreign key or would destroy past records.
exercise:
  prompt: >
    A shop gives a 10% discount on every product in category 3 (Stationery). The program applies the discount to
    the wrong rows and prints the wrong total. Fix the UPDATE so only category 3 is changed and the program prints
    `top: 200.0` on the first line and `pens: 108.0` on the second.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category_id INTEGER, price REAL)")
    db.execute("INSERT INTO products VALUES (1, 'T-shirt', 4, 200.0), (2, 'Pens', 3, 120.0), (3, 'Notebook', 3, 180.0)")

    db.execute("UPDATE products SET price = price * 0.9")

    print("top:", db.execute("SELECT price FROM products WHERE id = 1").fetchone()[0])
    print("pens:", db.execute("SELECT price FROM products WHERE id = 2").fetchone()[0])
  expectedOutput: |
    top: 200.0
    pens: 108.0
  hint: The UPDATE has no WHERE clause, so it changes every row. Add one that targets category_id 3.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category_id INTEGER, price REAL)")
    db.execute("INSERT INTO products VALUES (1, 'T-shirt', 4, 200.0), (2, 'Pens', 3, 120.0), (3, 'Notebook', 3, 180.0)")

    db.execute("UPDATE products SET price = price * 0.9 WHERE category_id = 3")

    print("top:", db.execute("SELECT price FROM products WHERE id = 1").fetchone()[0])
    print("pens:", db.execute("SELECT price FROM products WHERE id = 2").fetchone()[0])
---

## Why it matters

Reading data cannot hurt anyone. Changing it can. A single `UPDATE` without a `WHERE` clause has emptied real
bank accounts, reset every customer's password and marked every order as shipped. Professionals treat `INSERT`,
`UPDATE` and `DELETE` - together called **DML** (data manipulation language) - with a simple discipline: look
before you change, change exactly what you meant, and check what you changed.

## The simple explanation

**INSERT** adds new rows:

```sql norun
INSERT INTO table (col1, col2) VALUES (v1, v2), (v3, v4);
INSERT INTO archive_table (col1, col2) SELECT col1, col2 FROM table WHERE ...;
```

Always list the columns. Then your statement keeps working when someone adds a new column, and you never put a
value in the wrong place by accident. Columns you leave out get their `DEFAULT` value, or `NULL`, or - for an
`INTEGER PRIMARY KEY` in SQLite - the next free number.

**UPDATE** changes existing rows:

```sql norun
UPDATE table SET col1 = new_value, col2 = col2 + 1 WHERE condition;
```

The right-hand side can use the *old* values of the row, so `stock = stock - 1` works.

**DELETE** removes rows:

```sql norun
DELETE FROM table WHERE condition;
```

Both `UPDATE` and `DELETE` affect **every row** the `WHERE` matches - and every row in the table if there is no
`WHERE`.

**RETURNING** (SQLite 3.35+, PostgreSQL, MariaDB) makes a DML statement give back the rows it touched, which is
handy for getting a generated id. Oracle has `RETURNING ... INTO` inside PL/SQL, and Oracle 23ai also supports
`RETURNING` with new and old values.

Foreign keys protect you here: you cannot insert an order for a customer that does not exist, and you cannot
delete a customer who still has orders (unless the key was declared with `ON DELETE CASCADE` or `SET NULL`).

## Real-world analogy

Editing a database is like editing the official register at a land office. A careful clerk first *finds* the
exact entries (SELECT), checks the count ("I am about to change 3 entries, correct?"), then makes the change, then
re-reads the entries. A careless clerk writes "owner = Rahim" without saying which plot - and now Rahim owns the
whole district.

## Visual explanation

The safe workflow for every UPDATE or DELETE:

```text
 1. SELECT * FROM products WHERE category_id = 3;     -> see the 3 rows
 2. BEGIN;                                             -> start a transaction
 3. UPDATE products SET ... WHERE category_id = 3;     -> "3 rows affected"  (matches step 1?)
 4. SELECT ... to verify                               -> looks right?
 5. COMMIT;  or  ROLLBACK;                             -> keep it or undo it
```

You will learn transactions properly in their own module; for now remember that step 1 and step 3 must agree.

## Code example

Each Run starts from a fresh copy of the dataset, so experiment freely.

```sql dataset=shop
-- 1. A new customer signs up; RETURNING shows the generated id
INSERT INTO customers (name, email, city, joined_on)
VALUES ('Kamal Hossain', 'kamal@example.org', 'Rangpur', '2025-09-01')
RETURNING id, name;

-- 2. Restock every product that ran out
SELECT id, name, stock FROM products WHERE stock = 0;
UPDATE products SET stock = 25 WHERE stock = 0 AND active = 1;
SELECT id, name, stock FROM products WHERE id IN (3, 10, 15);

-- 3. Remove the payment rows for cancelled orders (there are none - DELETE affects 0 rows)
DELETE FROM payments
WHERE order_id IN (SELECT id FROM orders WHERE status = 'CANCELLED');
SELECT COUNT(*) AS payments_left FROM payments;
```

Watch a foreign key refuse an orphan. Paste this into the playground with the `school` dataset (it is marked as
not runnable here because it fails on purpose):

```sql norun
-- Student 99 does not exist, so this INSERT is rejected
INSERT INTO enrollments (student_id, course_id, term, score) VALUES (99, 1, '2025-T2', 70);
-- SQL error: FOREIGN KEY constraint failed
```

## Step-by-step walkthrough

1. The `INSERT` lists four columns; `id` is omitted, so SQLite assigns 11. `RETURNING id, name` hands those
   values back like a `SELECT` would.
2. The first `SELECT` shows three products with stock 0. The `UPDATE` adds `AND active = 1`, so the inactive
   Desk Organizer (id 10) keeps stock 0 - the final `SELECT` proves it.
3. The `DELETE` uses a subquery to find cancelled orders. Neither cancelled order (4 and 15) has a payment, so 0
   rows are deleted and 12 payments remain. "0 rows affected" is a perfectly valid outcome.
4. In the school example the playground turns foreign keys on (`PRAGMA foreign_keys = ON`). Note that SQLite has
   them **off** by default for backwards compatibility - always switch them on in your own apps. Oracle and
   PostgreSQL always enforce them.

## Another worked example

The shop wants cancelled orders out of the live tables, but the accountant says nothing may be lost. So we **copy
first, then delete**, children before parents. We also retire a product without deleting it.

```sql dataset=shop
-- 1. make an archive table and copy the cancelled orders into it
CREATE TABLE archived_orders (
    id           INTEGER PRIMARY KEY,
    customer_id  INTEGER NOT NULL,
    ordered_at   TEXT NOT NULL
);
INSERT INTO archived_orders (id, customer_id, ordered_at)
SELECT id, customer_id, ordered_at FROM orders WHERE status = 'CANCELLED';

-- 2. delete the children first, then the parents
DELETE FROM order_items
WHERE order_id IN (SELECT id FROM archived_orders)
RETURNING order_id, product_id;

DELETE FROM orders
WHERE id IN (SELECT id FROM archived_orders);

-- 3. retire a product instead of deleting it (a "soft delete")
UPDATE products SET active = 0 WHERE id = 3
RETURNING name, stock, active;

SELECT (SELECT COUNT(*) FROM orders)          AS live_orders,
       (SELECT COUNT(*) FROM archived_orders) AS archived,
       (SELECT COUNT(*) FROM order_items)     AS items_left;
```

What is new here:

* `INSERT INTO ... SELECT` copies as many rows as the `SELECT` finds, with no `VALUES` list. Here it copies orders
  4 and 15.
* The order of the two `DELETE` statements matters. `order_items` points to `orders`, so deleting the orders first
  would fail with `FOREIGN KEY constraint failed`. The first delete returns the pairs `4, 7` and `15, 12`.
* The soft delete changes one column and keeps the row, so old orders can still show the product name. It returns
  `SQL Pocket Reference`, `0`, `0`.
* The final line returns `14`, `2`, `24`: 14 live orders, 2 archived ones and 24 order items.
* In a real system you would wrap all of these statements in one transaction, so that they succeed or fail together.

## Common mistakes

* **No WHERE clause.** Write the `WHERE` first, run it as a `SELECT`, then turn it into `UPDATE`/`DELETE`.
* **Omitting the column list in INSERT.** `INSERT INTO customers VALUES (...)` silently breaks when the table
  changes.
* **Updating a key column.** Changing a primary key that other tables reference either fails or creates orphans.
  Keys should never change - that is why we use surrogate keys.
* **Deleting a parent before its children.** Delete (or re-assign) `order_items` before `orders`, and orders
  before customers - or design the key with `ON DELETE CASCADE` on purpose.
* **Forgetting SQLite's foreign keys are off by default** in your own Python/Java code - run
  `PRAGMA foreign_keys = ON` on every connection.
* **Using DELETE to empty a huge table** in Oracle/PostgreSQL when `TRUNCATE TABLE` would be instant (but
  `TRUNCATE` cannot be filtered and in Oracle cannot be rolled back).

## Try it yourself

Three drills on the `shop` dataset. Every Run starts from fresh data.

1. **Add a row.** Insert a category named `'Toys'` and use `RETURNING id, name`. *Expected:* `6`, `Toys`.
2. **Change a group.** Add 50 taka to the price of every product in category 1, after first looking at those rows
   with a `SELECT`. *Expected:* 3 rows changed; products 1, 2 and 3 now cost `900`, `770` and `500`.
3. **Meet the foreign key.** Delete customer 10, count the customers, then try to delete customer 1.
   *Expected:* the count is `9` after the first delete, and the second delete fails with
   `FOREIGN KEY constraint failed`.

Say the number of rows you expect to change *before* you press Run. A surprise is your warning signal.

## Mini assignment

In the `hr` dataset:

1. Insert a new job `'DevOps Engineer'` with salary range 100000-200000.
2. Hire a new employee into that job in department 2, managed by employee 2. Use `RETURNING` to see the id.
3. Give every employee in department 6 (Support) a 7% raise, rounded to a whole number. Check with a `SELECT`
   before and after.
4. Try to delete department 2. Read the error and explain in one sentence why it happened.

## Summary

* `INSERT INTO t (cols) VALUES (...)` - always list the columns.
* `UPDATE t SET ... WHERE ...` and `DELETE FROM t WHERE ...` affect every matching row - all rows without `WHERE`.
* Look first with `SELECT`, compare the "rows affected" number, verify afterwards.
* Foreign keys block orphans; SQLite needs `PRAGMA foreign_keys = ON`.
* Next you will combine tables with joins.
