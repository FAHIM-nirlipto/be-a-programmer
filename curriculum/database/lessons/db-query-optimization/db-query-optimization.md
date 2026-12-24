---
id: db-query-optimization
title: Query Optimisation - Writing Queries the Database Can Run Fast
module: db-query-optimization
order: 1
difficulty: advanced
minutes: 50
language: sql
prerequisites: [db-normalization]
objectives:
  - Write sargable predicates that let the optimiser use an index.
  - Replace join-plus-DISTINCT with EXISTS and avoid SELECT * where it costs real work.
  - Recognise the N+1 query problem and fix it with a join or an IN list.
  - Paginate with keyset (seek) pagination instead of large OFFSETs.
  - Verify an improvement with SQLite EXPLAIN QUERY PLAN and know the Oracle and PostgreSQL equivalents.
challenges: [db-query-optimization-ch-sargable, db-query-optimization-ch-exists]
quiz:
  - type: choice
    question: An index exists on orders(ordered_at). Which predicate can use it to SEARCH?
    options:
      - "WHERE strftime('%Y-%m', ordered_at) = '2025-03'"
      - "WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01'"
      - "WHERE substr(ordered_at, 1, 7) = '2025-03'"
      - "WHERE ordered_at || '' = '2025-03-01'"
    answer: 1
    explanation: The range compares the bare column, so the B-tree can jump to 2025-03-01 and stop at April. Every other option wraps the column in an expression, which forces a scan.
  - type: choice
    question: A web page lists 50 orders and then runs one extra query per order to load its customer. What is this called?
    options: ["A cartesian product", "The N+1 query problem", "A phantom read", "A covering index"]
    answer: 1
    explanation: One query for the list plus N queries for the details. Fetch the customers with a join or a single WHERE id IN (...) query instead.
  - type: output
    question: In the shop dataset, how many rows does this return?
    code: |
      SELECT id FROM orders
      WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';
    answer: "3"
    explanation: Orders 5, 6 and 7 were placed in March 2025. The half-open range (>= first day, < first day of next month) catches every time of day without needing a function on the column.
  - type: choice
    question: Why is keyset pagination (WHERE id > :last_seen ORDER BY id LIMIT 20) faster than LIMIT 20 OFFSET 100000 on big tables?
    options:
      - "OFFSET is not supported in SQLite"
      - "With OFFSET the database still reads and throws away 100000 rows; keyset pagination jumps straight to the next row through the index"
      - "Keyset pagination caches the whole table"
      - "They are equally fast"
    answer: 1
    explanation: OFFSET cost grows with the page number. Seeking from the last seen key costs the same for page 1 and page 5000.
  - type: output
    question: What does this Python snippet print?
    code: |
      order_customer_ids = [1, 2, 1, 3, 1]

      one_by_one = 1 + len(order_customer_ids)
      batched = 1 + 1
      print(one_by_one, batched, len(set(order_customer_ids)))
    answer: "6 2 3"
    explanation: One query per order costs 1 + 5 = 6 round trips. Loading all customers with one IN list costs 2, and that list only needs the 3 different ids.
  - type: choice
    question: There is an index on employees(salary). Which rewrite of WHERE salary * 12 > 1200000 lets the database SEARCH it?
    options:
      - "WHERE salary * 12 - 1200000 > 0"
      - "WHERE salary > 100000"
      - "WHERE CAST(salary * 12 AS TEXT) > '1200000'"
      - "WHERE abs(salary * 12) > 1200000"
    answer: 1
    explanation: Move the arithmetic to the value side so the column stays bare. The other three still calculate something from the column for every row.
---

## Why it matters

The database's **optimiser** chooses how to run your query - which index, which join order, which algorithm. It is
very clever, but it can only choose among the options your SQL leaves open. A single function call around an
indexed column, an unnecessary `DISTINCT`, or a loop in application code that sends a thousand tiny queries can
make the difference between 5 milliseconds and 5 seconds. Performance work starts with **writing queries the
optimiser can help with**, and proving each change with a plan.

## The simple explanation

Five habits cover most real-world wins:

1. **Sargable predicates** ("Search ARGument ABLE"). Compare the bare column with a value:
   `hire_date >= '2022-01-01'`, not `strftime('%Y', hire_date) = '2022'`. A function on the column hides it from
   the index.
2. **Ask for existence with EXISTS.** "Customers with at least one order" is a semi-join; a join plus `DISTINCT`
   first multiplies rows and then sorts them away.
3. **Select only the columns you need.** `SELECT *` drags every column over the network and prevents covering
   indexes.
4. **Avoid N+1.** One query that returns 50 rows plus 50 follow-up queries is 51 round trips. Use one join or one
   `IN (...)` query.
5. **Paginate by key, not by OFFSET.** `WHERE id > :last_id ORDER BY id LIMIT 20` costs the same on every page.

```text
  Non-sargable                           Sargable
  strftime('%Y-%m', ordered_at)='2025-03'   ordered_at >= '2025-03-01'
                                            AND ordered_at <  '2025-04-01'
  every row: compute, compare               B-tree: jump to 2025-03-01,
  [x][x][x][x][x][x][x][x][x][x]            read until 2025-04-01, stop
   SCAN (reads all)                         [ ][ ][ ][x][x][x][ ][ ][ ]
                                             SEARCH (reads 3)
```

## Real-world analogy

A librarian keeps cards sorted by publication date. Asking "books published between 1 March and 31 March" lets her
pull one neat block of cards. Asking "books whose publication month, written in Roman numerals, is III" forces her
to take out every card, convert the date and check it - same answer, a hundred times the work. Your SQL is the
question; a sargable predicate is the version the librarian can answer from her sorted drawer.

## Code example

Non-sargable versus sargable on the same index - compare the two plans:

```sql dataset=shop
CREATE INDEX idx_orders_ordered_at ON orders(ordered_at);

EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE strftime('%Y-%m', ordered_at) = '2025-03';

EXPLAIN QUERY PLAN
SELECT id FROM orders
WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';

SELECT id, ordered_at FROM orders
WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';
```

Existence: join plus DISTINCT versus EXISTS (same result, less work on large tables):

```sql dataset=shop
SELECT DISTINCT c.name
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'DELIVERED';

SELECT c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customer_id = c.id AND o.status = 'DELIVERED');
```

Keyset pagination - page 2 of employees, 5 per page, after the last id seen on page 1:

```sql dataset=hr
SELECT id, first_name, last_name
FROM employees
WHERE id > 5          -- last id of the previous page
ORDER BY id
LIMIT 5;
```

How the same check looks elsewhere (not runnable here):

```sql norun
-- Oracle 19c / 23ai
EXPLAIN PLAN FOR
  SELECT id FROM orders WHERE ordered_at >= DATE '2025-03-01' AND ordered_at < DATE '2025-04-01';
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);
-- after really running the query, with actual row counts:
SELECT /*+ GATHER_PLAN_STATISTICS */ id FROM orders WHERE ...;
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST'));

-- PostgreSQL 16 / 17: runs the query and shows estimated AND actual rows and time
EXPLAIN (ANALYZE, BUFFERS)
  SELECT id FROM orders WHERE ordered_at >= '2025-03-01' AND ordered_at < '2025-04-01';
```

## Step-by-step walkthrough

1. The index on `ordered_at` stores every order date in sorted order.
2. The first plan shows a **scan** (here of the small index, because it covers `id`): SQLite must compute
   `strftime` for every entry before it can compare.
3. The second plan shows `SEARCH ... (ordered_at>? AND ordered_at<?)`: SQLite jumps to the first March value and
   stops after the last. On a million-row table that is the difference between reading a million entries and a few
   dozen.
4. The half-open range `>= '2025-03-01' AND < '2025-04-01'` is safer than `BETWEEN '2025-03-01' AND '2025-03-31'`,
   which would miss `2025-03-31 18:00:00` because that text is greater than `'2025-03-31'`.
5. Both existence queries return the same six names. `EXISTS` stops at the first delivered order per customer;
   the `DISTINCT` version builds every pair first and then de-duplicates.
6. The keyset query uses the primary key to start right after id 5. The application remembers the last id of
   each page instead of a page number.
7. Oracle's `DBMS_XPLAN.DISPLAY` shows the **estimated** plan; `DISPLAY_CURSOR` with `ALLSTATS LAST` shows what
   really happened. PostgreSQL's `EXPLAIN ANALYZE` executes the statement, so wrap data-changing statements in a
   transaction you roll back.

## Another worked example

The first example fixed one slow predicate. This one fixes a slow *program*: a page that shows each March order
with its customer's name. The first version sends one query per order (N+1); the second sends a single join. We let
SQLite count the statements, so you can see the difference instead of guessing it.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_at TEXT);
    INSERT INTO customers VALUES (1, 'Arif'), (2, 'Bristy'), (3, 'Chandni');
    INSERT INTO orders VALUES (1, 1, '2025-03-01'), (2, 2, '2025-03-02'),
                              (3, 1, '2025-03-05'), (4, 3, '2025-03-09');
""")
log = []
db.set_trace_callback(log.append)          # called once for every SQL statement

# N+1: one query for the list, then one more for every row
slow = []
for order_id, cid in db.execute("SELECT id, customer_id FROM orders ORDER BY id").fetchall():
    name = db.execute("SELECT name FROM customers WHERE id = ?", (cid,)).fetchone()[0]
    slow.append((order_id, name))
print("N+1 version :", len(log), "queries")

log.clear()
fast = db.execute("""SELECT o.id, c.name FROM orders o
                     JOIN customers c ON c.id = o.customer_id ORDER BY o.id""").fetchall()
print("join version:", len(log), "queries")
print("same result :", slow == fast)
```

What is new here:

* `set_trace_callback` records every statement the program sends. Counting queries is often a faster way to find a
  problem than timing them.
* The loop looks harmless, but its cost grows with the data: 4 orders mean 5 queries, 4,000 orders mean 4,001.
* Each single query is fast and uses the primary key, so no slow-query log would show it. The cost is the number of
  round trips to the database server.
* The join returns exactly the same pairs in one statement. The output is `N+1 version : 5 queries`,
  `join version: 1 queries` and `same result : True`.

## Common mistakes

* **Optimising without measuring.** Capture the plan and the timing first, change one thing, measure again.
* **Functions and calculations on indexed columns** (`upper(email) = ...`, `salary * 12 > ...`). Move the
  calculation to the value side (`salary > 100000 / 12`) or create an expression index.
* **Implicit type conversion.** In Oracle comparing a `VARCHAR2` column with a number converts the column and
  disables its index.
* **`OR` across different columns** can prevent index use; sometimes `UNION ALL` of two sargable queries is faster.
* **Leading wildcard `LIKE '%term'`** - consider full-text search instead.
* **N+1 hidden in an ORM.** Lazy loading in Hibernate or Django fires one query per row; use fetch joins,
  `select_related` or `prefetch_related`.
* **Trusting tiny test data.** With 16 rows every plan is fast. Test with realistic volumes.

## Try it yourself

Three short drills on the `hr` dataset. Write each query in the SQL Playground, run it, and compare.

1. **Sargable count.** Count the employees hired on or after 1 January 2023 without using any function on
   `hire_date`. *Expected:* `5`.
2. **EXISTS.** List the names of departments that have at least one employee earning more than 150000, ordered by
   name. *Expected:* `Data`, `Engineering`, `Executive`.
3. **Next page.** Using keyset pagination, show the 3 employees (id and first name) that come after id 10.
   *Expected:* `11 Arnob`, `12 Lubna`, `13 Shuvo`.

After each drill, put `EXPLAIN QUERY PLAN` in front of your query and say in one sentence why it says `SCAN` or
`SEARCH`.

## Mini assignment

On the hr dataset write the query "employees hired in 2022" twice: once with `strftime('%Y', hire_date) = '2022'`
and once with a sargable range. Create an index on `hire_date`, compare both plans with `EXPLAIN QUERY PLAN`, and
write three sentences explaining the difference. Then rewrite "departments that have at least one employee earning
over 150000" with `EXISTS`.

## Summary

* Help the optimiser: compare bare columns (sargable), ask for existence with `EXISTS`, select only needed columns.
* Fix N+1 with joins or `IN` lists, and paginate with keys instead of large offsets.
* Prove every change with a plan: `EXPLAIN QUERY PLAN` (SQLite), `EXPLAIN PLAN` + `DBMS_XPLAN` (Oracle),
  `EXPLAIN ANALYZE` (PostgreSQL).
* Next: **execution plans** in depth - reading every line of what the optimiser chose.
