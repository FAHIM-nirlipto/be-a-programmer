---
id: db-indexes
title: Indexes - How Databases Find Rows Fast
module: db-indexes
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-constraints]
objectives:
  - Explain what a B-tree index is and why it turns a full scan into a quick search.
  - Create an index and prove with EXPLAIN QUERY PLAN that the query uses it.
  - Choose the column order of a composite index using the leftmost-prefix rule.
  - Recognise covering indexes and the cost indexes add to writes and storage.
challenges: [db-indexes-ch-index-list, db-indexes-ch-composite-order]
quiz:
  - type: choice
    question: In an EXPLAIN QUERY PLAN result, what is the difference between SCAN employees and SEARCH employees USING INDEX ...?
    options:
      - "SCAN reads every row of the table; SEARCH jumps straight to the matching rows through an index"
      - "SCAN is always faster than SEARCH"
      - "SEARCH means the query returned no rows"
      - "There is no difference; they are two names for the same operation"
    answer: 0
    explanation: A scan visits the whole table. A search uses an index (or the primary key) to visit only the rows that can match.
  - type: choice
    question: "An index exists on orders(customer_id, ordered_at). Which WHERE clause can NOT use it to search?"
    options:
      - "WHERE customer_id = 3"
      - "WHERE customer_id = 3 AND ordered_at >= '2025-06-01'"
      - "WHERE ordered_at >= '2025-06-01'"
      - "WHERE customer_id IN (1, 2)"
    answer: 2
    explanation: A composite index is sorted by its first column first, like a phone book sorted by surname then first name. Without a condition on the leftmost column the database cannot jump into it.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, email TEXT UNIQUE, city TEXT)")
      db.execute("CREATE INDEX idx_t_city ON t(city)")
      names = [r[0] for r in db.execute(
          "SELECT name FROM sqlite_master WHERE type = 'index' ORDER BY name")]
      print(len(names))
    answer: "2"
    explanation: The UNIQUE constraint creates an automatic index (sqlite_autoindex_t_1) and we created idx_t_city. INTEGER PRIMARY KEY is the rowid itself and needs no separate index.
  - type: choice
    question: Why not simply index every column?
    options:
      - "SQLite allows only one index per table"
      - "Every index must be updated on each INSERT, UPDATE and DELETE and uses disk and memory, so useless indexes slow writes"
      - "Indexes make SELECT queries slower"
      - "Indexes are deleted automatically after a day"
    answer: 1
    explanation: Indexes are copies of data kept in sorted order. They speed up reads that use them and cost time and space on every write.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, a TEXT, b TEXT)")
      db.execute("CREATE INDEX idx_t_a ON t(a)")
      for sql in ["SELECT id FROM t WHERE a = 'x'", "SELECT b FROM t WHERE a = 'x'"]:
          plan = db.execute("EXPLAIN QUERY PLAN " + sql).fetchone()[3]
          print("COVERING" in plan)
    answer: |-
      True
      False
    explanation: The index holds column a and the rowid (id), so the first query is answered from the index alone. The second also needs b, which is only in the table, so the index is used but it is not covering.
  - type: choice
    question: "A screen runs WHERE customer_id = 1 ORDER BY ordered_at DESC. Why can an index on (customer_id, ordered_at) help with the ORDER BY too?"
    options:
      - "Indexes always sort every result, whatever the columns"
      - "Within one customer_id the index entries are already in ordered_at order, so no separate sort is needed"
      - "ORDER BY is ignored when an index exists"
      - "The index changes the order of the rows in the table"
    answer: 1
    explanation: A composite index is sorted by customer_id and then by ordered_at. After jumping to one customer, the database can read the entries backwards to get newest first without sorting.
---

## Why it matters

On ten rows every query is fast. On ten million rows the same query can take a second, or a minute, depending on
one thing: whether the database has to read **every row** or can **jump** to the right ones. Indexes are the
single most powerful performance tool a developer has, and missing or wrong indexes are behind most "the app got
slow" tickets. You also need to know their price, because every index slows down writes.

## The simple explanation

Without an index, finding `last_name = 'Roy'` means reading the table from the first row to the last - a **full
table scan**. An **index** is a separate, sorted structure that stores the indexed column(s) plus a pointer
(the rowid in SQLite, ROWID in Oracle, ctid in PostgreSQL) to the full row. Because it is sorted, the database can
use a **B-tree** to find a value in a handful of steps, even among millions of entries.

```text
                         B-tree index on last_name
                        +----------------------+
                        |   [ Hossain | Paul ]  |          root: 1 page
                        +----------------------+
               /                  |                 \
   +-----------------+  +------------------+  +-----------------+
   | Ahmed Ara Das   |  | Islam Kabir Karim |  | Rahman Roy ...  |   leaves: sorted keys
   | Fatema Hasan    |  | Mia Nahar         |  | Sarker Uddin    |   + rowid pointers
   +-----------------+  +------------------+  +-----------------+
                                                     |
                                                     v  rowid 5
                                           employees table row: Tushar Roy ...
```

With a million rows a B-tree is only 3-4 levels deep, so a lookup touches a few pages instead of all of them.

Important vocabulary:

* **Composite index** - an index on several columns, sorted by the first, then the second, and so on.
* **Leftmost prefix** - a composite index on `(a, b, c)` helps conditions on `a`, on `a, b`, or on `a, b, c`,
  but not on `b` alone.
* **Covering index** - an index that contains every column the query needs, so the table itself is never read.
* **Selectivity** - how few rows a value matches. Indexing `gender` (two values) rarely helps; indexing `email`
  (unique) always does.

## Real-world analogy

A textbook's index at the back lists topics alphabetically with page numbers. To find "normalisation" you do not
read all 600 pages - you open the index, find the word in seconds, and jump to page 312. That is a SEARCH. Reading
the whole book is a SCAN. A composite index is a phone book sorted by surname, then first name: easy to find "Roy,
Tushar", hopeless for "everyone called Tushar". And every time the publisher adds a chapter, the index at the back
must be updated too - that is the write cost.

## Code example

Before and after: the same query, first without an index, then with one.

```sql dataset=hr
EXPLAIN QUERY PLAN
SELECT first_name, salary FROM employees WHERE last_name = 'Roy';

CREATE INDEX idx_employees_last_name ON employees(last_name);

EXPLAIN QUERY PLAN
SELECT first_name, salary FROM employees WHERE last_name = 'Roy';

SELECT first_name, salary FROM employees WHERE last_name = 'Roy';
```

A composite index and the leftmost-prefix rule, plus a covering index:

```sql dataset=shop
CREATE INDEX idx_orders_customer_date ON orders(customer_id, ordered_at);

-- uses the index: condition on the first column
EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE customer_id = 1 AND ordered_at >= '2025-03-01';

-- cannot search the index: the first column is missing
EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE ordered_at >= '2025-03-01';
```

## Step-by-step walkthrough

1. The first plan says `SCAN employees`: SQLite reads every row and tests `last_name = 'Roy'` on each.
2. `CREATE INDEX idx_employees_last_name ON employees(last_name)` builds a sorted B-tree of last names with
   rowids. Name indexes `idx_<table>_<columns>` so their purpose is obvious.
3. The second plan says `SEARCH employees USING INDEX idx_employees_last_name (last_name=?)`: SQLite walks the
   tree to "Roy" and fetches only the matching rows. The `?` means "a value", not a bind variable you wrote.
4. The result itself is identical. Indexes never change *what* a query returns, only *how fast*.
5. In the shop example the composite index is sorted by `customer_id`, then `ordered_at`. The first query
   constrains both, so the plan shows a `SEARCH ... (customer_id=? AND ordered_at>?)`. The index even contains
   the rowid (`id`), so SQLite reports a **covering index** - it never touches the table.
6. The second query has no condition on `customer_id`. SQLite cannot jump into the index; it scans (it may scan
   the smaller index instead of the table, which is still a scan).
7. Primary keys and `UNIQUE` constraints are indexed automatically. **Foreign keys are not** - in SQLite, Oracle
   and PostgreSQL you create those indexes yourself.

Oracle and PostgreSQL use the same idea: `CREATE INDEX emp_last_name_ix ON employees(last_name);` and their plans
show `INDEX RANGE SCAN` (Oracle) or `Index Scan using ...` (PostgreSQL) instead of SQLite's `SEARCH`.

## Another worked example

A shop has two slow screens. The first shows one customer's order history, **newest first**. The second searches
a customer by name, **ignoring capital letters**. Both can be fixed, but not with a plain single-column index.

```sql dataset=shop
-- Screen 1: filter AND sort
EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at DESC;

CREATE INDEX idx_orders_customer_date ON orders(customer_id, ordered_at);

EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at DESC;

-- Screen 2: a function on the column needs an index on the same expression
EXPLAIN QUERY PLAN
SELECT id, name FROM customers WHERE lower(name) = 'eva rahman';

CREATE INDEX idx_customers_lower_name ON customers(lower(name));

EXPLAIN QUERY PLAN
SELECT id, name FROM customers WHERE lower(name) = 'eva rahman';

SELECT id, name FROM customers WHERE lower(name) = 'eva rahman';
```

What is new here:

* The first plan has two steps: `SCAN orders` and `USE TEMP B-TREE FOR ORDER BY`, which means "I read
  everything, then I sorted it myself".
* After creating the composite index the plan is a single `SEARCH orders USING INDEX idx_orders_customer_date`.
  The sort step has disappeared, because the index already keeps one customer's orders in date order.
* `lower(name) = ...` starts as `SCAN customers`. An **expression index** stores the result of `lower(name)`, so
  the plan becomes a `SEARCH`. The query must use the same expression as the index.
* The last query returns `5`, `Eva Rahman` - with or without the index, the answer is the same.

## Common mistakes

* **Indexing without measuring.** Look at the plan of the slow query first; add the index that changes it.
* **Wrong column order in composite indexes.** Put the columns used with `=` first, the range column
  (`>=`, `BETWEEN`) last.
* **Wrapping the indexed column in a function.** `WHERE upper(last_name) = 'ROY'` cannot use an index on
  `last_name`. Compare the raw column, or create an expression / function-based index.
* **Leading wildcards.** `LIKE '%son'` cannot search a B-tree; `LIKE 'Ro%'` can in principle (SQLite needs
  case-sensitive LIKE or a `COLLATE NOCASE` index to do it).
* **Forgetting foreign-key indexes.** Joins and parent deletes become full scans of the child table.
* **Too many indexes on write-heavy tables.** Every insert updates every index. Drop indexes nobody uses.
* **Indexing low-selectivity columns.** An index on `status` with five values rarely beats a scan.

## Try it yourself

Three drills on the `hr` dataset. Put `EXPLAIN QUERY PLAN` in front of each query.

1. **From SCAN to SEARCH.** Look at the plan for `SELECT * FROM employees WHERE department_id = 2`, create an
   index on `department_id`, and look again. *Expected:* first `SCAN employees`, then
   `SEARCH employees USING INDEX` with your index name.
2. **An index you already have.** Check the plan for `WHERE email = 'tushar@corp.example'` without creating
   anything. *Expected:* a `SEARCH` using `sqlite_autoindex_employees_1`, the index behind `UNIQUE`.
3. **The leftmost prefix.** Compare `SELECT * FROM assignments WHERE employee_id = 5` with `WHERE project_id = 2`,
   then fix the slow one. *Expected:* the first is a `SEARCH` thanks to the primary key; the second is a `SCAN`
   until you create an index on `project_id`.

Always read the plan before and after. An index that does not change the plan is only extra cost.

## Mini assignment

On the school dataset, run `EXPLAIN QUERY PLAN` for "all enrolments of course 9"
(`SELECT * FROM enrollments WHERE course_id = 9`). Note the plan. Create the index you think helps, run the plan
again, and write down the change. Then try `WHERE student_id = 4` - why is it already a SEARCH without your new
index? (Hint: look at the table's primary key.)

## Summary

* An index is a sorted copy of some columns with pointers to rows, stored as a B-tree.
* `EXPLAIN QUERY PLAN` shows `SCAN` (every row) or `SEARCH ... USING INDEX` (jump to matches).
* Composite indexes follow the leftmost-prefix rule; covering indexes avoid reading the table.
* Primary keys and UNIQUE are indexed automatically, foreign keys are not.
* Indexes speed up reads and slow down writes - add them deliberately.
* Next: **transactions**, which keep several changes consistent even when things fail.
