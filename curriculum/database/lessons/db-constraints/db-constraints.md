---
id: db-constraints
title: Constraints - Rules the Database Enforces for You
module: db-constraints
order: 1
difficulty: intermediate
minutes: 40
language: sql
prerequisites: [db-aggregations-window]
objectives:
  - Use PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK and DEFAULT to protect data.
  - Switch on foreign keys in SQLite and explain why they are off by default.
  - Read constraint-violation errors and find the offending row.
  - Check existing data before adding a new constraint.
challenges: [db-constraints-ch-price-drift, db-constraints-ch-missing-emails, db-constraints-ch-import-mission]
quiz:
  - type: choice
    question: In SQLite, a table declares `customer_id INTEGER REFERENCES customers(id)`, but inserting an order for customer 999 succeeds. Why?
    options:
      - "SQLite ignores REFERENCES clauses completely"
      - "Foreign key enforcement is off by default in SQLite and must be enabled per connection with PRAGMA foreign_keys = ON"
      - "Customer 999 is created automatically"
      - "INTEGER columns cannot be foreign keys"
    answer: 1
    explanation: For backwards compatibility SQLite only enforces foreign keys after PRAGMA foreign_keys = ON on each connection. Oracle and PostgreSQL always enforce them.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (email TEXT UNIQUE)")
      for e in ["a@x.org", None, None, "a@x.org"]:
          try:
              db.execute("INSERT INTO t VALUES (?)", (e,))
          except sqlite3.IntegrityError:
              print("rejected")
      print(db.execute("SELECT COUNT(*) FROM t").fetchone()[0])
    answer: |
      rejected
      3
    explanation: UNIQUE allows several NULLs (NULL is not equal to NULL) in SQLite, PostgreSQL and Oracle, so both None rows are accepted. Only the second a@x.org is rejected.
  - type: choice
    question: You want to add CHECK (stock >= 0) to a table that already contains a row with stock = -3. What happens in Oracle or PostgreSQL?
    options:
      - "The constraint is added and the bad row is fixed to 0"
      - "The constraint is added and the bad row is deleted"
      - "ALTER TABLE fails because existing data violates the constraint"
      - "The constraint is added but only checked on Sundays"
    answer: 2
    explanation: A new constraint is validated against existing rows by default (Oracle ENABLE VALIDATE). Query for violators first and clean them, or knowingly use NOVALIDATE / NOT VALID.
  - type: choice
    question: Which column is the best candidate for DEFAULT?
    options:
      - "customers.email"
      - "orders.status with the value 'NEW'"
      - "products.id"
      - "order_items.quantity with the value 0"
    answer: 1
    explanation: Every new order starts as NEW, so a default saves every INSERT from repeating it. An email has no sensible default, ids come from the key mechanism, and a quantity of 0 would break CHECK (quantity > 0).
---

## Why it matters

Application code has bugs, imports contain garbage, and somebody will one day run an `UPDATE` by hand at 2 a.m.
If the only thing that stops an order from pointing at a non-existent customer is a Java `if` statement, the bad
row *will* get in - through a script, another service, or a future developer who did not know the rule.

**Constraints** move rules into the database itself. They are checked on every insert and update, from every
program, forever. A violation does not corrupt data; it raises an error. This is why database professionals say
"the schema is the last line of defence", and why reviewers ask about constraints in every schema design.

## The simple explanation

| Constraint | Rule | Example from the datasets |
|---|---|---|
| `PRIMARY KEY` | identifies a row; unique and not null | `students.id`, `(student_id, course_id, term)` |
| `FOREIGN KEY` / `REFERENCES` | value must exist in the parent table | `orders.customer_id -> customers.id` |
| `UNIQUE` | no two rows share the value (NULLs allowed) | `products.sku`, `customers.email` |
| `NOT NULL` | a value is required | `students.first_name` |
| `CHECK` | any true/false condition on the row | `score BETWEEN 0 AND 100` |
| `DEFAULT` | value used when INSERT does not give one | `products.active DEFAULT 1` |

`DEFAULT` is not really a rule - it never rejects anything - but it is declared the same way and saves errors.

In SQLite you must enable foreign keys **on every connection**: `PRAGMA foreign_keys = ON;`. The playground does it
for you. Oracle and PostgreSQL always enforce them.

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

## Real-world analogy

A constraint is the turnstile at a metro station. The ticket inspector (your application) can be busy, sick or
fooled, but the turnstile checks every single passenger, does not get tired, and treats the CEO the same as everyone
else. It cannot tell whether your journey is sensible - that is still the inspector's job - but nobody passes
without a valid ticket.

## Code example

See the constraints of the shop dataset fire. Each statement below is rejected (run them one at a time by
deleting the others, or read the first error):

```sql dataset=shop norun
INSERT INTO orders (id, customer_id, ordered_at, status) VALUES (100, 42, '2025-09-01 10:00:00', 'NEW');   -- FOREIGN KEY
INSERT INTO products (sku, name, category_id, price, stock) VALUES ('BK-001', 'Copy', 1, 10, 1);          -- UNIQUE sku
INSERT INTO products (sku, name, category_id, price, stock) VALUES ('BK-099', 'Bad', 1, -5, 1);            -- CHECK price
UPDATE orders SET status = 'LOST' WHERE id = 1;                                                            -- CHECK status
DELETE FROM customers WHERE id = 1;                                                                        -- FK from orders
```

A runnable Python version that catches each error and prints the database's message:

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

## Step-by-step walkthrough

1. `PRAGMA foreign_keys = ON` switches on foreign-key checking for this connection. Without it, "missing parent"
   and "delete parent" would both be accepted silently.
2. The first insert is accepted. It does not give a `status`, so `DEFAULT 'NEW'` fills it in - visible in the
   final `SELECT`.
3. "missing parent" fails with `FOREIGN KEY constraint failed`: there is no customer 7.
4. "duplicate email" fails with `UNIQUE constraint failed: customers.email` - the message even names the column.
5. "null email" fails the `NOT NULL` constraint.
6. "bad status" and "negative total" fail their `CHECK` conditions. SQLite names the failing check in the message.
7. "delete parent" fails because an order still references customer 1. To allow it you would declare
   `ON DELETE CASCADE` (delete the orders too - dangerous for financial data) or `ON DELETE SET NULL`.
8. Each failed statement is rolled back on its own; the accepted row stays. Constraints protect each statement,
   transactions (next lessons) protect groups of statements.

## Common mistakes

* **Forgetting `PRAGMA foreign_keys = ON` in SQLite.** Your tests pass with orphan rows and production breaks.
* **Validating only in the application.** Keep the UI check for friendly messages, but also declare the
  constraint so no other path can bypass it.
* **Catching and ignoring `IntegrityError`.** The error is information. Swallowing it loses data silently.
* **Inserting children before parents.** Load parent tables first, or the foreign key rejects the child.
* **Expecting UNIQUE to block several NULLs.** It does not. Add `NOT NULL` when the value is required.
* **Adding a constraint without checking existing data.** Query for violators first (`WHERE email IS NULL`,
  `GROUP BY sku HAVING COUNT(*) > 1`).
* **Encoding business rules that are not true.** A `CHECK` that a price never changes would reject legitimate
  history. Confirm the rule with the business before enforcing it.

Oracle names constraints for you (`SYS_C0012345`), which makes error messages cryptic. Name them yourself:
`CONSTRAINT orders_status_ck CHECK (status IN (...))`.

## Mini assignment

Design a `library` schema with `members`, `books` and `loans` and give it at least one constraint of every kind:
a member's email is unique and required, a book's `copies` cannot be negative, a loan must reference an existing
member and book, `returned_on` must be after `borrowed_on` when it is not NULL, and `loaned_on` defaults to today
(`DEFAULT (date('now'))`). Write five `INSERT` statements that each break a different rule and record the exact
error message for each.

## Summary

* Constraints are rules checked by the database on every write, from every program.
* `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL` and `CHECK` reject bad data; `DEFAULT` fills in missing values.
* SQLite needs `PRAGMA foreign_keys = ON` per connection; Oracle and PostgreSQL always enforce foreign keys.
* Read violation messages carefully - they name the constraint or column.
* Check existing data before adding a constraint, and insert parents before children.
* Next: **indexes**, the structures that make lookups - including constraint checks - fast.
