---
id: db-execution-plans
title: Reading Execution Plans in SQLite, Oracle and PostgreSQL
module: db-execution-plans
order: 1
difficulty: advanced
minutes: 50
language: sql
prerequisites: [db-query-optimization]
objectives:
  - Read SQLite EXPLAIN QUERY PLAN output - SCAN, SEARCH, covering indexes and temp B-trees.
  - Work out the join order and the access path for each table from a plan.
  - Produce and read an Oracle plan with EXPLAIN PLAN FOR and DBMS_XPLAN.
  - Compare estimated and actual row counts with PostgreSQL EXPLAIN ANALYZE and Oracle DISPLAY_CURSOR.
challenges: [db-execution-plans-ch-read-plan, db-execution-plans-ch-oracle-xplan]
quiz:
  - type: choice
    question: A SQLite plan contains the line USE TEMP B-TREE FOR ORDER BY. What does it tell you?
    options:
      - "The query failed and SQLite retried it"
      - "The rows do not come out of an index in the requested order, so SQLite sorts them in a temporary structure"
      - "A new permanent index was created"
      - "The ORDER BY clause was ignored"
    answer: 1
    explanation: A temp B-tree is an extra sort step. An index whose order matches the ORDER BY can remove it.
  - type: choice
    question: "In a plan for a join, the lines are: SCAN e, then SEARCH d USING INTEGER PRIMARY KEY (rowid=?). How is the join executed?"
    options:
      - "Both tables are scanned completely and the results are merged"
      - "e is the outer loop read row by row; for each row SQLite looks up the matching d row by its primary key"
      - "d is read first, then e"
      - "The tables are joined with a hash join"
    answer: 1
    explanation: SQLite uses nested loops. The first table listed is the outer loop; each later SEARCH is a lookup done once per outer row.
  - type: choice
    question: In Oracle DBMS_XPLAN output a step shows E-Rows = 1 and A-Rows = 250000. What is the most likely cause?
    options:
      - "The query has a syntax error"
      - "The optimiser's estimate is badly wrong, typically because of stale or missing statistics, so it may have chosen a poor plan"
      - "The index is corrupt"
      - "The result was cached"
    answer: 1
    explanation: Estimated rows drive the optimiser's choices. A huge gap between estimate and reality is the first thing to investigate; gathering statistics with DBMS_STATS often fixes it.
  - type: output
    question: In the shop dataset, how many rows does this join return? (a plan never changes the answer - only the work)
    code: |
      SELECT o.id, c.name
      FROM orders o
      JOIN customers c ON c.id = o.customer_id
      WHERE c.city = 'Dhaka';
    answer: "10"
    explanation: The Dhaka customers are Arif (orders 1, 3, 8, 16), Chandni (4, 13), Fuad (7, 14) and Habib (10, 15) - 10 orders. Whatever join order or access path the optimiser picks, the result is the same.
  - type: output
    question: What does this SQLite query return?
    code: |
      SELECT COUNT(*)
      FROM (SELECT 1 AS a UNION ALL SELECT 2 UNION ALL SELECT 3) x
      CROSS JOIN (SELECT 1 AS b UNION ALL SELECT 2) y;
    answer: "6"
    explanation: A nested loop with no join condition visits the inner input (2 rows) once for each of the 3 outer rows, so 3 x 2 = 6 rows. A plan with such a loop on big tables is a warning sign.
  - type: choice
    question: A plan for WHERE customer_id = 7 says SEARCH ... USING INDEX. After you select only columns that are all inside that index, it says USING COVERING INDEX. What changed?
    options:
      - "The database created a second copy of the table"
      - "The query can be answered from the index alone, so the lookup into the table for each row is no longer needed"
      - "The result is now cached in memory forever"
      - "The index was rebuilt"
    answer: 1
    explanation: A normal index search finds the matching entries and then visits the table for the other columns. A covering index already holds every column the query needs.
---

## Why it matters

When a query is slow, guessing is expensive: you add an index, nothing changes, you add another, writes get slower.
The **execution plan** is the database telling you exactly what it decided to do - which table it reads first,
whether it scans or searches, where it sorts. Reading plans is the core skill of performance work, it is required
for the performance-investigation project in this track, and senior interviews often hand you a plan and ask
"what is wrong here?"

## The simple explanation

A plan is a tree of **operations**. Each database names them differently, but the ideas are the same:

| Idea | SQLite | Oracle | PostgreSQL |
|---|---|---|---|
| read every row | `SCAN t` | `TABLE ACCESS FULL` | `Seq Scan` |
| jump via index | `SEARCH t USING INDEX i (col=?)` | `INDEX RANGE SCAN` + `TABLE ACCESS BY INDEX ROWID` | `Index Scan` |
| index has all needed columns | `USING COVERING INDEX` | `INDEX RANGE SCAN` only (no table step) | `Index Only Scan` |
| lookup by primary key | `USING INTEGER PRIMARY KEY (rowid=?)` | `INDEX UNIQUE SCAN` | `Index Scan` on the pkey |
| extra sort | `USE TEMP B-TREE FOR ORDER BY` | `SORT ORDER BY` | `Sort` |
| join | nested loop (order of lines) | `NESTED LOOPS`, `HASH JOIN`, `MERGE JOIN` | `Nested Loop`, `Hash Join`, `Merge Join` |

SQLite always joins with **nested loops**: the first table in the plan is the outer loop and each following line is
done once per outer row. That is why the second table should be a `SEARCH`, not a `SCAN`.

```text
 SCAN e                                  for each row of e (17 rows) ...
 SEARCH d USING INTEGER PRIMARY KEY      ...   look up its d row by id (1 step each)
 USE TEMP B-TREE FOR ORDER BY            then sort the joined rows

    e row 1 --lookup--> d(2)
    e row 2 --lookup--> d(2)        cost ~ rows(e) x log(rows(d)) + sort
    e row 3 --lookup--> d(1)
```

**Estimated vs actual.** `EXPLAIN QUERY PLAN` (SQLite), `EXPLAIN PLAN FOR` (Oracle) and plain `EXPLAIN`
(PostgreSQL) show what the optimiser *expects*, without running the query. `EXPLAIN ANALYZE` (PostgreSQL) and
`DBMS_XPLAN.DISPLAY_CURSOR(..., 'ALLSTATS LAST')` (Oracle) show what *really* happened. Big differences between
estimated and actual rows point to stale statistics or skewed data.

## Real-world analogy

An execution plan is the route your navigation app chose. "SCAN" is driving every street in the district to find a
house; "SEARCH USING INDEX" is driving straight to the address; a temp B-tree is stopping to sort the parcels
before delivering them. Estimated rows are the app's predicted travel time; actual rows are how long the trip took.
When the prediction is wildly off, the map (statistics) is out of date.

## Code example

A join with a sort, then the same query after adding an index that matches the filter:

```sql dataset=hr
EXPLAIN QUERY PLAN
SELECT e.first_name, d.name
FROM employees e
JOIN departments d ON d.id = e.department_id
WHERE e.salary > 100000
ORDER BY e.salary DESC;

CREATE INDEX idx_employees_salary ON employees(salary);

EXPLAIN QUERY PLAN
SELECT e.first_name, d.name
FROM employees e
JOIN departments d ON d.id = e.department_id
WHERE e.salary > 100000
ORDER BY e.salary DESC;
```

A grouping that needs a temp B-tree, and a covering index that removes the table access:

```sql dataset=school
EXPLAIN QUERY PLAN
SELECT course_id, COUNT(*) FROM enrollments GROUP BY course_id;

CREATE INDEX idx_enrollments_course_score ON enrollments(course_id, score);

EXPLAIN QUERY PLAN
SELECT course_id, COUNT(*), AVG(score) FROM enrollments GROUP BY course_id;
```

Oracle 19c / 23ai - produce and display a plan (practise on Oracle Database Free):

```sql norun
EXPLAIN PLAN FOR
SELECT e.first_name, d.department_name
FROM   employees e JOIN departments d ON d.department_id = e.department_id
WHERE  e.salary > 10000;

SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY(format => 'TYPICAL'));
```

Typical output (abridged):

```text
--------------------------------------------------------------------------------------------
| Id | Operation                     | Name              | Rows | Bytes | Cost (%CPU)|
--------------------------------------------------------------------------------------------
|  0 | SELECT STATEMENT              |                   |   15 |   570 |     5  (0) |
|  1 |  NESTED LOOPS                 |                   |   15 |   570 |     5  (0) |
|  2 |   NESTED LOOPS                |                   |   15 |   570 |     5  (0) |
|* 3 |    TABLE ACCESS FULL          | EMPLOYEES         |   15 |   345 |     3  (0) |
|* 4 |    INDEX UNIQUE SCAN          | DEPT_ID_PK        |    1 |       |     0  (0) |
|  5 |   TABLE ACCESS BY INDEX ROWID | DEPARTMENTS       |    1 |    15 |     1  (0) |
--------------------------------------------------------------------------------------------
Predicate Information:
   3 - filter("E"."SALARY">10000)
   4 - access("D"."DEPARTMENT_ID"="E"."DEPARTMENT_ID")
```

PostgreSQL 16 / 17 - `EXPLAIN (ANALYZE, BUFFERS)` runs the query and adds actual numbers:

```text
Hash Join  (cost=1.14..2.43 rows=6 width=64) (actual time=0.031..0.036 rows=8 loops=1)
  Hash Cond: (e.department_id = d.id)
  ->  Seq Scan on employees e  (cost=0.00..1.21 rows=6 width=40) (actual time=0.008..0.010 rows=8 loops=1)
        Filter: (salary > 100000)
        Rows Removed by Filter: 9
  ->  Hash  (cost=1.06..1.06 rows=6 width=32) (actual time=0.012..0.012 rows=6 loops=1)
        ->  Seq Scan on departments d  (cost=0.00..1.06 rows=6 width=32) (actual time=0.004..0.006 rows=6 loops=1)
  Buffers: shared hit=2
Planning Time: 0.120 ms
Execution Time: 0.060 ms
```

## Step-by-step walkthrough

1. The first hr plan scans `employees` (outer loop), looks up each department by its integer primary key, and adds
   `USE TEMP B-TREE FOR ORDER BY` because nothing delivers rows in salary order.
2. After `CREATE INDEX idx_employees_salary`, SQLite can `SEARCH e USING INDEX idx_employees_salary (salary>?)`.
   Walking that index backwards also returns rows already sorted by salary, so the temp B-tree for `ORDER BY`
   disappears - one index fixed both the filter and the sort.
3. In the school example, grouping by `course_id` without a suitable index needs a temp B-tree to bring equal
   course ids together. The composite index on `(course_id, score)` is already sorted by course and contains the
   score, so SQLite reports a `COVERING INDEX` and no temp B-tree.
4. Read an Oracle plan from the **most indented** operation outwards: step 3 (full scan of EMPLOYEES with a
   filter) drives the loop; step 4 probes the department primary key; step 5 fetches the department row. The
   asterisk marks steps with predicates, listed under *Predicate Information* - `access` means used to navigate an
   index, `filter` means checked after reading.
5. `Cost` is the optimiser's internal estimate, useful only to compare plans of the same query - not seconds.
6. In PostgreSQL compare `rows=6` (estimate) with `actual ... rows=8`. Close enough here; a factor of 100 would be
   a red flag. `Rows Removed by Filter` shows wasted reads, `Buffers: shared hit` shows pages read from cache.

## Another worked example

The first example had a join. This one has a single table and a very common page: "show this customer's orders,
oldest first". We read three plans for it, and each one removes a little more work.

```sql dataset=shop
-- 1. no useful index: read every order, then sort
EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;

CREATE INDEX ix_orders_cust_date ON orders(customer_id, ordered_at);

-- 2. one index for the filter AND the order
EXPLAIN QUERY PLAN
SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;

-- 3. ask only for what the index already holds
EXPLAIN QUERY PLAN
SELECT id, ordered_at FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;

SELECT id, ordered_at, status FROM orders
WHERE customer_id = 1 ORDER BY ordered_at;
```

What is new here:

* The first plan has two lines, `SCAN orders` and `USE TEMP B-TREE FOR ORDER BY`: all 16 orders are read and the
  matching ones are sorted afterwards.
* In the composite index the equality column comes first and the sort column second. Inside `customer_id = 1` the
  entries are already in date order, so the second plan is one line, `SEARCH orders USING INDEX
  ix_orders_cust_date (customer_id=?)`, with no sort.
* The third plan says `USING COVERING INDEX`, because `id` (the rowid) and `ordered_at` are both inside the index
  and `status` is no longer requested.
* The final query returns 4 rows, orders 1, 3, 8 and 16, in date order. The plan changed three times; the answer
  never did.

## Common mistakes

* **Reading the plan top to bottom like a script.** In Oracle and PostgreSQL the innermost (most indented) step runs
  first; in SQLite the order of lines is the loop nesting order.
* **Treating cost as time.** Costs are estimates in arbitrary units.
* **Ignoring estimated vs actual rows.** Wrong estimates explain most bad plans; refresh statistics
  (`ANALYZE` in SQLite/PostgreSQL, `DBMS_STATS.GATHER_TABLE_STATS` in Oracle).
* **Concluding from tiny tables.** On 17 rows a full scan is the *correct* choice; the optimiser is not broken.
* **Running `EXPLAIN ANALYZE` on an `UPDATE` in production.** It really executes; wrap it in `BEGIN ... ROLLBACK`.
* **Expecting identical plan text across versions.** SQLite's wording changes between releases; read the ideas,
  not exact strings.

## Try it yourself

Three short drills. Predict the plan first, then run `EXPLAIN QUERY PLAN` and compare.

1. **Primary key.** On `shop`, explain `SELECT * FROM customers WHERE id = 3`. *Expected:* one line containing
   `SEARCH customers USING INTEGER PRIMARY KEY`.
2. **Unique column.** On `shop`, explain a search of `customers` by `email`. You created no index. *Expected:* a
   `SEARCH` that uses `sqlite_autoindex_customers_1`, the index SQLite built for the `UNIQUE` constraint.
3. **Remove a sort.** On `shop`, explain `SELECT id FROM orders ORDER BY status`, then add one index so the sort
   disappears. *Expected:* before, the plan has `USE TEMP B-TREE FOR ORDER BY`; after, it does not.

If your prediction was wrong, write down which index or constraint you did not think of.

## Mini assignment

Take the shop query "every order line with product name and customer name for orders in 2025-05 or later". Capture
its `EXPLAIN QUERY PLAN`, list each table's access method and the loop order, then add one or two indexes and
capture the plan again. Write a five-line before/after note in the format you will use for the performance
investigation project: query, problem, change, new plan, trade-off.

## Summary

* A plan shows access paths (scan, search, covering), join order and extra sorts.
* SQLite: `SCAN` vs `SEARCH`, `COVERING INDEX`, `USE TEMP B-TREE`, nested loops in line order.
* Oracle: `EXPLAIN PLAN FOR` + `DBMS_XPLAN.DISPLAY`; actual rows via `DISPLAY_CURSOR` with `ALLSTATS LAST`.
* PostgreSQL: `EXPLAIN (ANALYZE, BUFFERS)` shows estimated and actual rows and time.
* Large gaps between estimated and actual rows usually mean stale statistics.
* Next: the **Oracle** stage, starting with Oracle-specific SQL.
