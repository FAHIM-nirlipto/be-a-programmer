---
id: sql-cheatsheet
title: SQL Cheat Sheet
category: cheatsheet
tracks: [database, python, java, django, full-stack]
languages: [sql]
summary: SQL on one page, from SELECT to window functions, CTEs, upserts, constraints, indexes, transactions, EXPLAIN QUERY PLAN and common pitfalls (SQLite dialect, with notes for other databases).
---

# SQL Cheat Sheet

The examples use the SQLite dialect, which is what the academy playground runs (datasets `school`, `shop`, `hr`).
Where PostgreSQL (PG) or Oracle differ, the line says so.

## 1. How a SELECT is written and how it runs

```text
 Written order               Logical execution order
 -------------               -----------------------
 SELECT   columns            1. FROM / JOIN    build the row set
 FROM     tables             2. WHERE          filter rows
 JOIN ... ON ...             3. GROUP BY       form groups
 WHERE    row filter         4. HAVING         filter groups
 GROUP BY keys               5. SELECT         compute columns, aliases, window functions
 HAVING   group filter       6. DISTINCT
 ORDER BY sort               7. ORDER BY       (can use aliases)
 LIMIT    n OFFSET m         8. LIMIT / OFFSET
```

This order explains several rules. `WHERE` cannot use an aggregate, and it cannot use a `SELECT` alias in
standard SQL. `ORDER BY` can use aliases. A window function cannot appear in `WHERE`, so you wrap the query in a
sub-query to filter on it.

## 2. Filtering

```sql
SELECT first_name, grade FROM students
WHERE city = 'Dhaka'                      -- text in single quotes
  AND grade BETWEEN 9 AND 12              -- inclusive on both ends
  AND last_name LIKE 'R%'                 -- % any characters, _ exactly one
  AND email IS NOT NULL                   -- never write = NULL
  AND city IN ('Dhaka', 'Sylhet')
ORDER BY grade DESC, last_name            -- add a tie-breaker for a stable order
LIMIT 10 OFFSET 20;                       -- Oracle/PG: OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY
```

| Expression | Meaning |
|---|---|
| `COALESCE(a, b, c)` | the first non-NULL argument (Oracle also has `NVL`) |
| `CASE WHEN x > 0 THEN 'pos' ELSE 'neg' END` | if/else inside SQL |
| `a \|\| b` | string concatenation (SQLite, PG, Oracle) |
| `CAST(x AS INTEGER)` | type conversion |
| `DISTINCT` | removes duplicate result rows |

## 3. Joins

```text
 A INNER JOIN B      A LEFT JOIN B        A FULL JOIN B        anti-join (A without B)
   (A n B)            all A + matches      all A + all B        LEFT JOIN ... WHERE b.key IS NULL
   [ A(##)B ]         [##A##)B ]           [##A##B##]           or NOT EXISTS (...)
```

```sql
-- inner: only matching pairs
SELECT c.title, t.full_name FROM courses c JOIN teachers t ON t.id = c.teacher_id;
-- left: every course, teacher NULL when missing
SELECT c.title, t.full_name FROM courses c LEFT JOIN teachers t ON t.id = c.teacher_id;
-- self join: employee next to manager
SELECT e.first_name, m.first_name AS manager
FROM employees e LEFT JOIN employees m ON m.id = e.manager_id;
-- anti-join
SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

A `WHERE` condition on the right-hand table of a LEFT JOIN turns it back into an inner join. Put that kind of
condition inside the `ON` clause instead.

## 4. Aggregation

```sql
SELECT department_id,
       COUNT(*)          AS rows_in_group,     -- counts rows
       COUNT(manager_id) AS with_manager,      -- counts non-NULL values only
       SUM(salary), AVG(salary), MIN(hire_date), MAX(salary),
       COUNT(DISTINCT job_id) AS jobs
FROM employees
WHERE salary > 0                 -- row filter (before grouping)
GROUP BY department_id
HAVING COUNT(*) >= 2             -- group filter (after grouping)
ORDER BY SUM(salary) DESC;
```

* Every column in `SELECT` must either appear in `GROUP BY` or be aggregated. SQLite lets you break this rule and
  silently returns an arbitrary row's value. Oracle and PG reject the query.
* `group_concat(name, ', ')` in SQLite = `string_agg(name, ', ')` in PG = `LISTAGG(name, ', ') WITHIN GROUP (ORDER BY name)` in Oracle.

## 5. Window functions (SQLite 3.25+)

```sql
SELECT first_name, department_id, salary,
       ROW_NUMBER() OVER w                    AS rn,         -- 1,2,3 (no ties)
       RANK()       OVER w                    AS rnk,        -- 1,1,3
       DENSE_RANK() OVER w                    AS drnk,       -- 1,1,2
       AVG(salary)  OVER (PARTITION BY department_id) AS dept_avg,
       SUM(salary)  OVER (ORDER BY hire_date, id)     AS running_total,
       LAG(salary)  OVER (ORDER BY hire_date, id)     AS previous_salary
FROM employees
WINDOW w AS (PARTITION BY department_id ORDER BY salary DESC);
```

Top-N per group: compute `ROW_NUMBER() ... AS rn` in a sub-query or CTE, then filter with `WHERE rn <= 3` outside it.

## 6. Sub-queries and CTEs

```sql
-- scalar sub-query
SELECT name, price - (SELECT AVG(price) FROM products) AS diff_from_avg FROM products;
-- correlated sub-query (re-evaluated for every outer row)
SELECT * FROM employees e
WHERE salary > (SELECT AVG(salary) FROM employees x WHERE x.department_id = e.department_id);
-- CTE: a named step
WITH totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total FROM order_items GROUP BY order_id
)
SELECT AVG(total) FROM totals;
-- recursive CTE: management chain above employee 8
WITH RECURSIVE chain(id, first_name, manager_id, depth) AS (
  SELECT id, first_name, manager_id, 0 FROM employees WHERE id = 8
  UNION ALL
  SELECT e.id, e.first_name, e.manager_id, c.depth + 1
  FROM employees e JOIN chain c ON e.id = c.manager_id
)
SELECT * FROM chain;              -- Oracle: also CONNECT BY PRIOR
```

`UNION` removes duplicates and `UNION ALL` keeps them, which makes it faster. `INTERSECT` and `EXCEPT` work in
SQLite and PG. Oracle uses `MINUS`, and 21c+ also accepts `EXCEPT`.

## 7. Changing data

```sql
INSERT INTO categories (id, name) VALUES (6, 'Toys');
INSERT INTO archive_orders SELECT * FROM orders WHERE ordered_at < '2025-01-01';
UPDATE products SET price = price * 1.10 WHERE category_id = 1;     -- run the WHERE as a SELECT first!
DELETE FROM orders WHERE status = 'CANCELLED';
-- upsert (SQLite 3.24+, PG 9.5+)
INSERT INTO products (sku, name, category_id, price, stock) VALUES ('BK-009', 'New', 1, 100, 5)
ON CONFLICT (sku) DO UPDATE SET stock = stock + excluded.stock;
-- RETURNING (SQLite 3.35+, PG; Oracle uses RETURNING ... INTO in PL/SQL)
UPDATE products SET stock = stock - 1 WHERE id = 4 RETURNING id, stock;
```

Oracle upserts with `MERGE INTO t USING src ON (...) WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...`.

## 8. Tables and constraints

```sql
CREATE TABLE orders (
  id           INTEGER PRIMARY KEY,                      -- SQLite rowid alias; PG/Oracle: GENERATED ... AS IDENTITY
  customer_id  INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  status       TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW','PAID','CANCELLED')),
  code         TEXT UNIQUE,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
PRAGMA foreign_keys = ON;            -- SQLite: FK checks are OFF per connection by default
ALTER TABLE orders ADD COLUMN note TEXT;
CREATE VIEW v_open_orders AS SELECT * FROM orders WHERE status = 'NEW';
DROP TABLE IF EXISTS tmp;
```

## 9. Indexes

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);           -- index foreign keys
CREATE INDEX idx_orders_cust_date ON orders(customer_id, ordered_at);  -- equality first, range last
CREATE UNIQUE INDEX ux_customers_email ON customers(lower(email)); -- expression index
CREATE INDEX idx_open ON orders(customer_id) WHERE status = 'NEW'; -- partial index (SQLite, PG)
DROP INDEX idx_orders_customer;
```

* Leftmost prefix rule: an index on `(a, b)` helps `a = ?` and `a = ? AND b > ?`, but not `b = ?` alone.
* An index cannot be used when you wrap the column in a function, as in `WHERE substr(d,1,4) = '2025'`. Write a
  range instead: `d >= '2025-01-01' AND d < '2026-01-01'`.
* A leading wildcard such as `LIKE '%x'` cannot use a B-tree index. Use full-text search (FTS5 in SQLite, a GIN
  index in PG, Oracle Text).
* Every index makes INSERT, UPDATE and DELETE a little slower.

## 10. Transactions

```sql
BEGIN;                                     -- Oracle: a transaction starts implicitly
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;                                    -- or ROLLBACK;
SAVEPOINT before_fees;  ...  ROLLBACK TO before_fees;
```

ACID stands for Atomicity, Consistency, Isolation and Durability. The default isolation level is READ COMMITTED in
Oracle and PG. SQLite transactions are serializable because there is a single writer. In Oracle, every DDL
statement (`CREATE`, `ALTER`, `DROP`) **commits** the current transaction. PG and SQLite can run DDL inside a
transaction and roll it back.

## 11. Execution plans

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;
```

| Plan text (SQLite) | Meaning |
|---|---|
| `SCAN orders` | reads the whole table |
| `SEARCH orders USING INDEX idx_x (customer_id=?)` | index lookup |
| `SEARCH t USING INTEGER PRIMARY KEY (rowid=?)` | direct rowid lookup |
| `USING COVERING INDEX` | answered from the index alone |
| `USE TEMP B-TREE FOR ORDER BY` | extra sort step |
| `CORRELATED SCALAR SUBQUERY` | sub-query re-run per row |

To see a plan in other databases:

* **Oracle**: `EXPLAIN PLAN FOR ...;` then `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);`. For the plan that actually
  ran: `DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST')`.
* **PG**: `EXPLAIN (ANALYZE, BUFFERS) ...` runs the query and shows actual rows and times.

## 12. Pitfalls checklist

* `= NULL` is never true. Use `IS NULL`.
* `NOT IN (sub-query)` returns nothing if the sub-query yields a NULL. Prefer `NOT EXISTS`.
* `COUNT(*)` counts rows, but `COUNT(col)` skips NULLs. `AVG` ignores NULLs, which is not the same as treating them as zero.
* Joining one-to-many tables multiplies rows. Use `SUM` and `COUNT(DISTINCT ...)` with care.
* `UPDATE` or `DELETE` without `WHERE` changes every row.
* Integer division: `7 / 2` is `3` in SQLite and PG. Write `7 * 1.0 / 2`. (Oracle `NUMBER` division gives `3.5`.)
* Never build SQL by concatenating user input. Use `?` or `:name` parameters.
* `ORDER BY` without a unique tie-breaker gives an unstable order, so pagination can repeat or skip rows.
