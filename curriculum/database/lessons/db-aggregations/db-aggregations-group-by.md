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
