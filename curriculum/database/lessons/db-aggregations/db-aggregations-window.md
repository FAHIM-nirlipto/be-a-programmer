---
id: db-aggregations-window
title: Window Functions - Rankings, Running Totals and LAG
module: db-aggregations
order: 2
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-aggregations-group-by]
objectives:
  - Explain how a window function differs from GROUP BY.
  - Number and rank rows with ROW_NUMBER, RANK and DENSE_RANK, inside groups with PARTITION BY.
  - Compute running totals and group totals next to each row with SUM() OVER.
  - Compare a row with the previous one using LAG.
challenges: [db-aggregations-ch-rank-salaries, db-aggregations-ch-running-revenue]
quiz:
  - type: output
    question: Salaries 500, 400, 400, 300 are ranked with RANK() OVER (ORDER BY salary DESC). What ranks do they get? (space-separated)
    code: |
      SELECT RANK() OVER (ORDER BY salary DESC)
      FROM (SELECT 500 AS salary UNION ALL SELECT 400
            UNION ALL SELECT 400 UNION ALL SELECT 300);
    answer: "1 2 2 4"
    explanation: RANK gives ties the same number and then skips, so after two people at rank 2 the next one is 4. DENSE_RANK would give 1 2 2 3, ROW_NUMBER 1 2 3 4.
  - type: choice
    question: What is the main difference between GROUP BY department_id and PARTITION BY department_id?
    options:
      - "There is none; they are synonyms"
      - "GROUP BY collapses each department into one row; PARTITION BY keeps every row and computes the value per department"
      - "PARTITION BY is faster because it never sorts"
      - "PARTITION BY can only be used with ROW_NUMBER"
    answer: 1
    explanation: A window function adds a column to every row. The partition only decides which rows the calculation looks at.
  - type: output
    question: In the hr dataset, what does this return for Sajid? (just the number)
    code: |
      SELECT first_name,
             LAG(salary) OVER (ORDER BY salary DESC) AS prev_salary
      FROM employees
      ORDER BY salary DESC
      LIMIT 3;
    answer: "280000"
    explanation: Ordered by salary descending the rows are Zahid 450000, Rumana 280000, Sajid 210000. LAG reads the previous row in the window, so Sajid sees Rumana's 280000. Zahid gets NULL because there is no row before him.
  - type: choice
    question: Why can you not write WHERE ROW_NUMBER() OVER (...) = 1 directly?
    options:
      - "ROW_NUMBER only works in Oracle"
      - "Window functions are computed after WHERE (in the SELECT step), so you filter on them in an outer query or CTE"
      - "ROW_NUMBER always returns NULL in WHERE"
      - "You can; it works everywhere"
    answer: 1
    explanation: Window functions run after WHERE, GROUP BY and HAVING. Wrap the query in a CTE and filter on the alias outside. (Some databases add a QUALIFY clause, but SQLite, PostgreSQL and Oracle do not.)
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE s (day INTEGER, amount INTEGER)")
      db.execute("INSERT INTO s VALUES (1, 10), (2, 20), (2, 30), (3, 40)")
      rows = db.execute("SELECT SUM(amount) OVER (ORDER BY day) FROM s ORDER BY day").fetchall()
      print([r[0] for r in rows])
    answer: "[10, 60, 60, 100]"
    explanation: With ORDER BY and no explicit frame, rows that have the same ORDER BY value are peers. Both day 2 rows include each other, so both show 60.
  - type: choice
    question: "What does AVG(amount) OVER (ORDER BY paid_at ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) return on the very first row?"
    options:
      - "NULL, because there are not yet three rows"
      - "The amount of the first row, because the frame holds only the rows that exist"
      - "The average of the whole table"
      - "An error"
    answer: 1
    explanation: A frame is cut off at the edge of the partition. The first row has nothing before it, so the average is taken over that one row only.
---

## Why it matters

`GROUP BY` answers "how much per department?", but it throws the individual rows away. Many real questions need
**both** the row and a number about its group: "show every employee *and* their rank inside the department",
"show every order *and* the revenue so far this year", "show each month *and* how much it grew compared with the
previous month". Before window functions people solved these with slow self-joins and correlated sub-queries.
Today they are one line, and interviewers love them - "top N per group" and "running total" appear in almost
every SQL interview.

SQLite supports window functions since version 3.25 (2018); Oracle and PostgreSQL have had them for much longer.
The syntax below is the same in all three.

## The simple explanation

A window function looks like an aggregate followed by `OVER (...)`:

```sql norun
function(...) OVER (PARTITION BY <groups> ORDER BY <order> [frame])
```

* `PARTITION BY` splits the rows into groups, but **does not collapse them**. Leave it out and the whole result
  is one partition.
* `ORDER BY` inside `OVER` decides the order the function walks through each partition.
* The function returns a value **for every row**.

The most useful ones:

| Function | What it gives each row |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3... - unique, ties broken arbitrarily |
| `RANK()` | ties share a rank, then a gap (1, 2, 2, 4) |
| `DENSE_RANK()` | ties share a rank, no gap (1, 2, 2, 3) |
| `SUM(x) OVER (ORDER BY ...)` | running total up to this row |
| `SUM(x) OVER (PARTITION BY g)` | total of the whole group, repeated on each row |
| `LAG(x)` / `LEAD(x)` | value of the previous / next row |

```text
 GROUP BY department                 PARTITION BY department
 +------------+-------+              +------------+--------+-------+------+
 | Data       | 2     |              | Data       | Arnob  | 190k  | 1    |
 | QA         | 2     |              | Data       | Lubna  | 140k  | 2    |
 +------------+-------+              | QA         | Imtiaz | 120k  | 1    |
   rows collapsed                    | QA         | Kaniz  |  78k  | 2    |
                                     +------------+--------+-------+------+
                                       every row kept, rank added
```

## Real-world analogy

Think of a school sports day. `GROUP BY house` is the final scoreboard: one line per house with total points.
A window function is the race sheet where every runner keeps their own line, and next to their name someone
writes "3rd in the Blue house" (`RANK() OVER (PARTITION BY house ...)`), "points of the Blue house so far"
(running `SUM`) and "1.2 seconds slower than the runner before" (`LAG`). Nobody's line disappears.

## Code example

Rank employees inside each department, show the department total, and the gap to the next better-paid colleague:

```sql dataset=hr
SELECT d.name AS department,
       e.first_name,
       e.salary,
       DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS dept_rank,
       SUM(e.salary) OVER (PARTITION BY e.department_id)                      AS dept_payroll,
       LAG(e.salary) OVER (PARTITION BY e.department_id ORDER BY e.salary DESC)
           - e.salary                                                         AS gap_to_previous
FROM employees e
JOIN departments d ON d.id = e.department_id
ORDER BY department, dept_rank;
```

Top-1 per group: the best score in every course (ties keep all winners because we use `RANK`):

```sql dataset=school
WITH ranked AS (
    SELECT c.code,
           s.first_name,
           e.score,
           RANK() OVER (PARTITION BY e.course_id ORDER BY e.score DESC) AS rnk
    FROM enrollments e
    JOIN courses c  ON c.id = e.course_id
    JOIN students s ON s.id = e.student_id
    WHERE e.score IS NOT NULL
)
SELECT code, first_name, score
FROM ranked
WHERE rnk = 1
ORDER BY code;
```

Running total of payments over time:

```sql dataset=shop
SELECT paid_at,
       amount,
       SUM(amount) OVER (ORDER BY paid_at) AS received_so_far
FROM payments
ORDER BY paid_at;
```

## Step-by-step walkthrough

1. `PARTITION BY e.department_id` makes each department its own window. The ranking restarts at 1 in every
   department.
2. `ORDER BY e.salary DESC` inside `OVER` defines "best" as highest salary. It is independent of the final
   `ORDER BY` at the end of the query, which only sorts the output.
3. `SUM(e.salary) OVER (PARTITION BY e.department_id)` has no `ORDER BY`, so the frame is the whole partition and
   every Engineering row shows the same Engineering total.
4. `LAG(e.salary)` reads the salary of the previous row in the same partition and order. For the first person in
   a department there is no previous row, so the result is NULL and the subtraction stays NULL.
5. In the second query the window function cannot be filtered in `WHERE` of the same `SELECT`, because it is
   computed later. So the ranking goes into a CTE (`WITH ranked AS ...`) and the outer query keeps `rnk = 1`.
6. In the third query `SUM(amount) OVER (ORDER BY paid_at)` uses the default frame "from the first row up to the
   current row", which is exactly a running total. If two rows had the same `paid_at`, they would be *peers* and
   both show the combined total; add a unique column (such as `id`) to the window's `ORDER BY` to avoid that.

## Another worked example

The finance team wants a cash-flow view of the shop: for every payment, who paid, a **moving average** that
smooths out spikes, the amount that came next, and how large the payment is compared with all money received.

```sql dataset=shop
-- A small cash-flow report over all payments
SELECT p.paid_at,
       c.name AS customer,
       p.amount,
       ROUND(AVG(p.amount) OVER (
           ORDER BY p.paid_at
           ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ), 1) AS avg_last_3,
       LEAD(p.amount) OVER (ORDER BY p.paid_at)           AS next_amount,
       ROUND(100.0 * p.amount / SUM(p.amount) OVER (), 1) AS percent_of_all,
       COUNT(*) OVER (PARTITION BY c.id)                  AS payments_by_customer
FROM payments p
JOIN orders o    ON o.id = p.order_id
JOIN customers c ON c.id = o.customer_id
ORDER BY p.paid_at;
```

What is new here:

* `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` is an explicit **frame**: the current row and the two before it. The
  first three `avg_last_3` values are `1340.0`, `1390.0` and `2660.0` - at the start the frame simply holds fewer
  rows.
* `LEAD` looks forward where `LAG` looks back. The last payment (`4300.0` by Fuad Hasan) has nothing after it, so
  its `next_amount` is NULL.
* `SUM(p.amount) OVER ()` has an empty window: it is the total of the whole result, `41100.0`, on every row. The
  largest payment, `9500.0`, is `23.1` percent of it.
* `COUNT(*) OVER (PARTITION BY c.id)` puts a group count next to each row: Arif Chowdhury shows `3` on each of
  his three payments, and the report still has all `12` rows.

## Common mistakes

* **Filtering on a window function in WHERE.** Use a CTE or sub-query and filter outside.
* **Choosing the wrong ranking function.** `ROW_NUMBER` hides ties (one of two equal salaries randomly becomes
  #2). Use `RANK` or `DENSE_RANK` when ties should be treated fairly, `ROW_NUMBER` when you need exactly one row
  per group (for example deduplication).
* **Non-unique ORDER BY in a running total.** Peers share the same running value; add a tiebreaker column.
* **Forgetting PARTITION BY.** Without it you rank the whole company, not each department.
* **Mixing GROUP BY and windows without thinking.** It works - `SUM(SUM(x)) OVER ()` sums group totals - but the
  window runs *after* grouping, on the grouped rows.
* **Expecting `LAG` to look at the table order.** It follows the window's `ORDER BY`, nothing else.

## Try it yourself

Three drills on the `school` dataset.

1. **Number the rows.** Number the teachers 1, 2, 3... from the longest serving to the newest (`hired_on`).
   *Expected:* 8 rows; number 1 is `Arif Hossain`, number 8 is `Farhana Yasmin`.
2. **Rank inside a group.** Rank the teachers by salary inside each department. *Expected:* 8 rows; in department
   4 `Imran Kabir` has rank `1` and `Farhana Yasmin` rank `2`.
3. **Running total.** Show every course ordered by `id` with a running total of `credits`. *Expected:* 12 rows;
   the last running total is `36`.

Check one partition by hand on paper. If your numbers differ, look first at the `ORDER BY` inside `OVER`.

## Mini assignment

With the shop dataset:

1. Number each customer's orders 1, 2, 3... in date order (`ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY
   ordered_at)`), then keep only each customer's **first** order.
2. For each payment show the method's total next to it and the payment's percentage of that total.
3. Build monthly revenue with `GROUP BY` in a CTE, then use `LAG` to show the change from the previous month.

## Summary

* Window functions add a computed column to every row without collapsing rows.
* `PARTITION BY` = per group, `ORDER BY` inside `OVER` = order of calculation.
* `ROW_NUMBER`, `RANK`, `DENSE_RANK` differ only in how they treat ties.
* `SUM() OVER (ORDER BY ...)` is a running total; `SUM() OVER (PARTITION BY ...)` repeats the group total.
* `LAG` / `LEAD` compare a row with its neighbours.
* Filter on window results in an outer query or CTE. Next: making sure the data itself is valid - **constraints**.
