---
title: SQL চিট শিট
summary: এক পাতায় SQL - SELECT থেকে window function, CTE, upsert, constraint, index, transaction, EXPLAIN QUERY PLAN এবং সাধারণ ফাঁদগুলো (SQLite dialect, অন্যান্য ডেটাবেসের জন্য নোটসহ)।
---

# SQL চিট শিট

উদাহরণগুলো SQLite dialect এ লেখা, academy র playground এটিই চালায় (dataset `school`, `shop`, `hr`)।
যেখানে PostgreSQL (PG) বা Oracle আলাদা, সেই লাইনে তা বলা আছে।

## 1. SELECT কীভাবে লেখা হয় আর কীভাবে চলে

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

এই ক্রম থেকেই কয়েকটি নিয়মের ব্যাখ্যা পাওয়া যায়। `WHERE` এ aggregate ব্যবহার করা যায় না, এবং স্ট্যান্ডার্ড SQL এ এটি
`SELECT` এর alias ও ব্যবহার করতে পারে না। `ORDER BY` alias ব্যবহার করতে পারে। window function `WHERE` এ বসতে পারে না,
তাই এর ফলাফলের উপর ফিল্টার করতে হলে কুয়েরিটিকে একটি sub-query র ভেতরে মুড়িয়ে নিতে হয়।

## 2. ফিল্টার করা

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

| এক্সপ্রেশন | অর্থ |
|---|---|
| `COALESCE(a, b, c)` | প্রথম যে আর্গুমেন্টটি NULL নয় (Oracle এ `NVL` ও আছে) |
| `CASE WHEN x > 0 THEN 'pos' ELSE 'neg' END` | SQL এর ভেতরে if/else |
| `a \|\| b` | স্ট্রিং জোড়া লাগানো (SQLite, PG, Oracle) |
| `CAST(x AS INTEGER)` | টাইপ রূপান্তর |
| `DISTINCT` | ফলাফল থেকে ডুপ্লিকেট সারি বাদ দেয় |

## 3. Join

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

LEFT JOIN এর ডান পাশের টেবিলের উপর `WHERE` শর্ত দিলে সেটি আবার inner join হয়ে যায়। এই ধরনের শর্ত বরং `ON` clause এর
ভেতরে রাখুন।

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

* `SELECT` এর প্রতিটি কলাম হয় `GROUP BY` তে থাকতে হবে, নয়তো aggregate করা থাকতে হবে। SQLite আপনাকে এই নিয়ম ভাঙতে দেয়
  এবং চুপচাপ যেকোনো একটি সারির মান রিটার্ন করে। Oracle ও PG কুয়েরিটি বাতিল করে দেয়।
* SQLite এর `group_concat(name, ', ')` = PG এর `string_agg(name, ', ')` = Oracle এর `LISTAGG(name, ', ') WITHIN GROUP (ORDER BY name)`।

## 5. Window function (SQLite 3.25+)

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

প্রতি গ্রুপে Top-N: একটি sub-query বা CTE তে `ROW_NUMBER() ... AS rn` হিসাব করুন, তারপর তার বাইরে `WHERE rn <= 3` দিয়ে
ফিল্টার করুন।

## 6. Sub-query এবং CTE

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

`UNION` ডুপ্লিকেট বাদ দেয় আর `UNION ALL` সেগুলো রেখে দেয়, ফলে এটি দ্রুততর। `INTERSECT` ও `EXCEPT` SQLite এবং PG তে
কাজ করে। Oracle ব্যবহার করে `MINUS`, আর 21c+ এ `EXCEPT` ও চলে।

## 7. ডেটা পরিবর্তন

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

Oracle upsert করে `MERGE INTO t USING src ON (...) WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...` দিয়ে।

## 8. টেবিল এবং constraint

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

## 9. Index

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);           -- index foreign keys
CREATE INDEX idx_orders_cust_date ON orders(customer_id, ordered_at);  -- equality first, range last
CREATE UNIQUE INDEX ux_customers_email ON customers(lower(email)); -- expression index
CREATE INDEX idx_open ON orders(customer_id) WHERE status = 'NEW'; -- partial index (SQLite, PG)
DROP INDEX idx_orders_customer;
```

* Leftmost prefix নিয়ম: `(a, b)` এর উপর index থাকলে তা `a = ?` এবং `a = ? AND b > ?` এ সাহায্য করে, কিন্তু শুধু `b = ?` এ নয়।
* কলামটিকে কোনো ফাংশনের ভেতরে মুড়ে দিলে index ব্যবহার করা যায় না, যেমন `WHERE substr(d,1,4) = '2025'`। এর বদলে একটি
  range লিখুন: `d >= '2025-01-01' AND d < '2026-01-01'`।
* `LIKE '%x'` এর মতো শুরুতে wildcard থাকলে B-tree index ব্যবহার করা যায় না। full-text search ব্যবহার করুন (SQLite এ FTS5,
  PG তে GIN index, Oracle Text)।
* প্রতিটি index INSERT, UPDATE ও DELETE কে একটু করে ধীর করে।

## 10. Transaction

```sql
BEGIN;                                     -- Oracle: a transaction starts implicitly
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;                                    -- or ROLLBACK;
SAVEPOINT before_fees;  ...  ROLLBACK TO before_fees;
```

ACID মানে Atomicity, Consistency, Isolation এবং Durability। Oracle ও PG তে ডিফল্ট isolation level হলো READ COMMITTED।
SQLite এর transaction serializable, কারণ এতে একবারে একজনই write করতে পারে। Oracle এ প্রতিটি DDL statement (`CREATE`,
`ALTER`, `DROP`) চলমান transaction টি **commit** করে ফেলে। PG ও SQLite transaction এর ভেতরে DDL চালিয়ে তা rollback করতে পারে।

## 11. Execution plan

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;
```

| প্ল্যানের লেখা (SQLite) | অর্থ |
|---|---|
| `SCAN orders` | পুরো টেবিল পড়ে |
| `SEARCH orders USING INDEX idx_x (customer_id=?)` | index lookup |
| `SEARCH t USING INTEGER PRIMARY KEY (rowid=?)` | সরাসরি rowid lookup |
| `USING COVERING INDEX` | শুধু index থেকেই উত্তর পাওয়া গেছে |
| `USE TEMP B-TREE FOR ORDER BY` | sort করার বাড়তি ধাপ |
| `CORRELATED SCALAR SUBQUERY` | প্রতিটি সারির জন্য sub-query আবার চলে |

অন্যান্য ডেটাবেসে plan দেখতে:

* **Oracle**: `EXPLAIN PLAN FOR ...;` তারপর `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);`। যে plan টি সত্যিই চলেছে সেটি
  দেখতে: `DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST')`।
* **PG**: `EXPLAIN (ANALYZE, BUFFERS) ...` কুয়েরিটি চালায় এবং আসল সারির সংখ্যা ও সময় দেখায়।

## 12. ফাঁদের চেকলিস্ট

* `= NULL` কখনো true হয় না। `IS NULL` ব্যবহার করুন।
* sub-query থেকে একটি NULL এলেই `NOT IN (sub-query)` কিছুই রিটার্ন করে না। `NOT EXISTS` ব্যবহার করা ভালো।
* `COUNT(*)` সারি গোনে, কিন্তু `COUNT(col)` NULL গুলো বাদ দেয়। `AVG` NULL উপেক্ষা করে, যা সেগুলোকে শূন্য ধরা থেকে আলাদা।
* one-to-many টেবিল join করলে সারি গুণিতক হারে বাড়ে। `SUM` ও `COUNT(DISTINCT ...)` সাবধানে ব্যবহার করুন।
* `WHERE` ছাড়া `UPDATE` বা `DELETE` প্রতিটি সারি বদলে দেয়।
* পূর্ণসংখ্যার ভাগ: SQLite ও PG তে `7 / 2` হয় `3`। লিখুন `7 * 1.0 / 2`। (Oracle এর `NUMBER` ভাগে `3.5` আসে।)
* ব্যবহারকারীর ইনপুট জোড়া লাগিয়ে কখনো SQL বানাবেন না। `?` বা `:name` parameter ব্যবহার করুন।
* অনন্য tie-breaker ছাড়া `ORDER BY` এর ক্রম স্থির থাকে না, তাই pagination এ কিছু সারি বারবার আসতে বা বাদ পড়তে পারে।
