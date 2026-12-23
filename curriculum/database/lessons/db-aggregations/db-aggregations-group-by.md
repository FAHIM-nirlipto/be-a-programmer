---
id: db-aggregations-group-by
title: GROUP BY, HAVING and Aggregate Functions
module: db-aggregations
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-subqueries]
objectives:
  - Summarise many rows into one with COUNT, SUM, AVG, MIN and MAX.
  - Build groups with GROUP BY, including groups computed from dates such as months.
  - Explain the difference between WHERE and HAVING and use each in the right place.
  - Predict how aggregates treat NULL, and choose between COUNT(*), COUNT(column) and COUNT(DISTINCT column).
challenges: [db-aggregations-ch-top-customers-revenue, db-aggregations-ch-monthly-sales, db-aggregations-ch-department-headcount, db-aggregations-ch-course-average, db-aggregations-ch-category-sales, db-aggregations-ch-payment-methods]
quiz:
  - type: output
    question: In the school dataset, what does this return? (write the three numbers separated by spaces)
    code: |
      SELECT COUNT(*), COUNT(score), COUNT(DISTINCT student_id)
      FROM enrollments;
    answer: "59 56 20"
    explanation: There are 59 enrolment rows. Three of them have a NULL score, so COUNT(score) is 56. Every one of the 20 students has at least one enrolment, so COUNT(DISTINCT student_id) is 20.
  - type: choice
    question: Why does `SELECT city, COUNT(*) FROM students WHERE COUNT(*) > 2 GROUP BY city;` fail?
    options:
      - "COUNT(*) cannot be used together with GROUP BY"
      - "WHERE runs before the groups exist, so aggregates are not allowed there; the condition belongs in HAVING"
      - "city must be wrapped in an aggregate function"
      - "GROUP BY must come before WHERE"
    answer: 1
    explanation: The logical order is FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. WHERE filters single rows; HAVING filters whole groups after they are built.
  - type: output
    question: In the hr dataset, how many rows does this return?
    code: |
      SELECT department_id, COUNT(*)
      FROM employees
      GROUP BY department_id
      HAVING COUNT(*) >= 2;
    answer: "5"
    explanation: "Seven groups exist: departments 1-6 plus a NULL group for Pavel, who has no department. Department 1 (only the CEO) and the NULL group have a single employee, so 5 groups remain."
  - type: choice
    question: "The scores 80, NULL and 60 are averaged with AVG(score). What is the result?"
    options: ["46.67", "70", "NULL", "An error"]
    answer: 1
    explanation: Aggregate functions skip NULL values, so AVG averages only 80 and 60. Use COALESCE(score, 0) only if 'not graded' really should count as zero.
  - type: choice
    question: Which query lists each customer's number of orders correctly in SQLite, PostgreSQL and Oracle?
    options:
      - "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id"
      - "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name"
      - "SELECT c.name, c.email, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id"
      - "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY o.id"
    answer: 1
    explanation: Every non-aggregated column in SELECT must appear in GROUP BY in Oracle (and in PostgreSQL unless it depends on the primary key). Option C works in SQLite and PostgreSQL but Oracle rejects it with ORA-00979.
  - type: output
    question: In the shop dataset, what does this return? (write the two values separated by a space)
    code: |
      SELECT status, COUNT(*)
      FROM orders
      GROUP BY status
      ORDER BY COUNT(*) DESC
      LIMIT 1;
    answer: "DELIVERED 8"
    explanation: GROUP BY status builds five buckets. DELIVERED holds 8 of the 16 orders and every other status holds 2, so after sorting by the count the first row is DELIVERED with 8.
  - type: choice
    question: "Jamil Ahmed has no orders. In `SELECT c.name, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name`, which number is shown next to his name?"
    options:
      - "0, because he has no orders"
      - "1, because the LEFT JOIN keeps one row for him (with NULLs for the order) and COUNT(*) counts rows"
      - "NULL, because aggregates ignore NULL"
      - "He does not appear in the result at all"
    answer: 1
    explanation: A LEFT JOIN keeps the customer as a single row whose order columns are NULL. COUNT(*) counts that row, so it reports 1. COUNT(o.id) skips the NULL and gives the true answer, 0.
---

## Why it matters

Managers rarely ask for rows. They ask for **numbers**: revenue per month, students per city, average salary per
department, the three best customers. A table with a million order lines is useless to them until somebody
condenses it into a ten-line report. That somebody is you, and the tool is **aggregation**.

Aggregation is also where many silent bugs live. A report that counts order lines instead of orders, or treats
"not graded yet" as zero, still runs without errors - it just tells the business something false. Learning the
rules properly here is worth more than any advanced trick.

## The simple explanation

An **aggregate function** turns many values into one:

| Function | Returns |
|---|---|
| `COUNT(*)` | number of rows |
| `COUNT(col)` | number of rows where `col` is **not** NULL |
| `COUNT(DISTINCT col)` | number of different non-NULL values |
| `SUM(col)`, `AVG(col)` | total and average (NULLs skipped) |
| `MIN(col)`, `MAX(col)` | smallest and largest value |

Without `GROUP BY` the whole table is one group, so you get exactly one row back. With `GROUP BY city` the
database first sorts the rows into buckets - one per city - and then runs the aggregates once **per bucket**.

`HAVING` is a filter for buckets. `WHERE` is a filter for rows. The order in which a query is *logically*
evaluated explains why both exist:

```text
 FROM / JOIN   -> pick the rows
 WHERE         -> throw away single rows          (no groups yet!)
 GROUP BY      -> sort the remaining rows into buckets
 HAVING        -> throw away whole buckets         (aggregates allowed)
 SELECT        -> compute the output columns
 ORDER BY      -> sort the result
 LIMIT         -> keep the first N
```

## Real-world analogy

Picture a teacher with a pile of exam papers. Asking "how many papers are there?" is `COUNT(*)` on the whole pile.
Sorting the pile into stacks by class is `GROUP BY class`. Counting each stack and writing the number on a sticky
note is `COUNT(*)` per group. Removing the papers that were left blank *before* sorting is `WHERE`. Ignoring every
stack that has fewer than five papers *after* counting is `HAVING`. And a paper with no mark on it yet does not
lower the class average - you simply leave it out, exactly like `AVG` ignores NULL.

## Code example

Students per city in the school dataset - every city is a bucket:

```sql dataset=school
SELECT city,
       COUNT(*)    AS students,
       COUNT(email) AS with_email,
       MIN(grade)  AS lowest_grade,
       MAX(grade)  AS highest_grade
FROM students
GROUP BY city
ORDER BY students DESC, city;
```

Revenue per month in the shop, excluding cancelled orders, keeping only months above 3000:

```sql dataset=shop
SELECT strftime('%Y-%m', o.ordered_at)      AS month,
       COUNT(DISTINCT o.id)                 AS orders,
       SUM(oi.quantity * oi.unit_price)     AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED'
GROUP BY month
HAVING SUM(oi.quantity * oi.unit_price) > 3000
ORDER BY month;
```

Average graded score per course, showing how `COUNT(*)` and `COUNT(score)` differ when some scores are NULL:

```sql dataset=school
SELECT c.code,
       COUNT(*)               AS enrolments,
       COUNT(e.score)         AS graded,
       ROUND(AVG(e.score), 1) AS avg_score
FROM courses c
JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.code
ORDER BY avg_score DESC;
```

## Step-by-step walkthrough

1. In the first query `GROUP BY city` creates one bucket per city (Dhaka, Chattogram, Sylhet...).
2. `COUNT(*)` counts all students in the bucket; `COUNT(email)` counts only those whose email is not NULL, so the
   two columns differ for Dhaka - some Dhaka students have no email on file.
3. `MIN(grade)` and `MAX(grade)` work per bucket, giving the grade range of each city.
4. In the revenue query the `JOIN` produces one row **per order line**. That is why the number of orders is
   `COUNT(DISTINCT o.id)`: `COUNT(*)` would count lines, and January has two orders but four lines.
5. `WHERE o.status <> 'CANCELLED'` removes cancelled orders *before* grouping, so their money never enters a sum.
6. `strftime('%Y-%m', ordered_at)` cuts a timestamp such as `2025-03-20 12:00:00` down to `2025-03`. Rows with the
   same month land in the same bucket. Oracle writes this as `TO_CHAR(ordered_at, 'YYYY-MM')`, PostgreSQL as
   `to_char(ordered_at, 'YYYY-MM')` or `date_trunc('month', ordered_at)`.
7. `HAVING SUM(...) > 3000` removes the quiet months **after** each month's revenue is known.
8. In the course query, `GROUP BY c.id, c.code` groups by the key and the column we display. Grouping by the id
   protects you when two rows share a display value, such as two customers called "Arif".

## Another worked example

The first examples each grouped by one thing and used inner joins. This one, on the `shop` dataset, covers three
situations they left out: a group that would silently disappear, a bucket made of **two** columns, and a small
report with several aggregates side by side.

```sql dataset=shop
-- 1. Keep the empty group: orders per customer, including customers who never ordered
SELECT c.name,
       COUNT(*)          AS joined_rows,
       COUNT(o.id)       AS orders,
       MAX(o.ordered_at) AS last_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.name;

-- 2. Group by two columns: one bucket per (city, status) pair
SELECT c.city, o.status, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.city, o.status
HAVING COUNT(*) >= 2
ORDER BY c.city, o.status;

-- 3. Several aggregates per bucket: a payment-method report
SELECT method,
       COUNT(*)              AS payments,
       SUM(amount)           AS total,
       ROUND(AVG(amount), 1) AS average,
       MAX(amount)           AS largest
FROM payments
GROUP BY method
ORDER BY total DESC;
```

What is new here:

* Query 1 starts from `customers` with a `LEFT JOIN`, so Jamil Ahmed - who never ordered - still gets a bucket.
  An inner join would have dropped him and the report would list 9 customers instead of 10.
* Look at his row: `joined_rows` is `1` but `orders` is `0`. The left join gives him one row full of NULLs;
  `COUNT(*)` counts that row, `COUNT(o.id)` skips the NULL. After a `LEFT JOIN`, always count a column of the
  right-hand table. His `last_order` is NULL, because `MAX` of nothing is NULL. Arif Chowdhury leads with 4 orders.
* Query 2 groups by `c.city, o.status`: a bucket is one **combination** of the two values. `HAVING COUNT(*) >= 2`
  leaves 4 buckets - `Chattogram DELIVERED 2`, `Dhaka CANCELLED 2`, `Dhaka DELIVERED 5` and `Dhaka PAID 2`.
* Query 3 runs four aggregates over the same buckets in one pass. `CARD` comes first: 5 payments, total
  `25790.0`, average `5158.0`, largest `9500.0`. `BKASH` also has 5 payments but a total of only `11870.0`.
* `ORDER BY total DESC` sorts by an alias from the `SELECT` list - allowed, because `ORDER BY` is evaluated after
  `SELECT` (look at the logical order above). The same alias would not be allowed in `WHERE`.

## Common mistakes

* **Aggregates in WHERE.** `WHERE COUNT(*) > 2` is an error ("misuse of aggregate function"). Move it to `HAVING`.
* **Using HAVING for row filters.** `HAVING status <> 'CANCELLED'` may run, but it is the wrong place: filter rows
  in `WHERE` so less data is grouped. Use `HAVING` only for conditions on aggregates.
* **Selecting columns that are not grouped.** SQLite happily runs `SELECT city, AVG(grade) FROM students` and
  shows the city of an arbitrary row next to the average. (With `MIN`/`MAX` alone SQLite has a special rule that
  picks the matching row, which makes the habit look safe.) Oracle raises `ORA-00937`/`ORA-00979` and PostgreSQL
  refuses too. Every selected column should be grouped or aggregated.
* **Counting lines instead of entities after a join.** Joins multiply rows; use `COUNT(DISTINCT key)`.
* **Turning NULL into zero by accident.** `AVG(COALESCE(score, 0))` lowers averages for ungraded work. Decide what
  NULL means before you replace it.
* **Losing empty groups.** An inner join cannot produce a group for a category with no sales. Use a `LEFT JOIN`
  from the dimension table and `COALESCE(SUM(...), 0)`.
* **Integer division.** In PostgreSQL `SUM(a) / COUNT(*)` on integers truncates; multiply by `100.0` or cast first.

## Try it yourself

Three short drills on the `school` dataset. Write each query in the SQL playground and compare with the expected
result.

1. **Big grades.** Count the students per grade and keep only the grades with at least 3 students, ordered by
   grade. *Expected:* 5 rows (grades 8 to 12); grade 9 has `4` students, the others `3`.
2. **Salary per department.** For every department show its name, the number of teachers and the rounded average
   teacher salary, highest average first. *Expected:* 5 rows, the first one `Computing` with 2 teachers and
   `58000.0`.
3. **Graded or not.** For each `term` in `enrollments` show the number of enrolments, the number of graded ones
   and the average score rounded to 1 decimal. *Expected:* `2025-T1 | 47 | 47 | 75.6` and
   `2025-T2 | 12 | 9 | 80.6`.

If a number looks wrong, remove the `GROUP BY` and the aggregates, add a `WHERE` for one bucket and look at the
raw rows. Counting one bucket by hand is the fastest way to find an aggregation bug.

## Mini assignment

Using the hr dataset, write one report per question and check each result by hand for one group:

1. For every job title: number of employees, lowest, highest and average salary (rounded).
2. Only job titles with more than one employee.
3. For every project: number of people assigned and total hours, sorted by hours.
4. Bonus: the year in which most people were hired (`strftime('%Y', hire_date)`).

For each query, write one sentence explaining why each condition is in `WHERE` or in `HAVING`.

## Summary

* Aggregates collapse many rows into one value; `GROUP BY` makes that happen once per group.
* `WHERE` filters rows before grouping; `HAVING` filters groups after aggregation.
* `COUNT(*)` counts rows, `COUNT(col)` skips NULLs, `COUNT(DISTINCT col)` counts different values.
* Aggregates ignore NULL - be deliberate before replacing NULL with zero.
* Joins multiply rows, so count distinct keys and keep display columns in `GROUP BY`.
* Next: **window functions**, which compute rankings and running totals without collapsing the rows.
