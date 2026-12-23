---
id: db-subqueries
title: Subqueries and Common Table Expressions
module: db-subqueries
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-joins-self-anti]
objectives:
  - Use scalar subqueries to compare rows with a computed value such as an average.
  - Use IN, EXISTS and NOT EXISTS subqueries to filter by another table.
  - Write correlated subqueries and explain how they are evaluated.
  - Break a complex query into readable steps with WITH (common table expressions).
challenges: [db-subqueries-ch-above-average-salary, db-subqueries-ch-second-highest-salary, db-subqueries-ch-products-never-ordered, db-subqueries-ch-top-scorer-per-course]
quiz:
  - type: output
    question: In the hr dataset, what does this return?
    code: |
      SELECT MAX(salary) FROM employees
      WHERE salary < (SELECT MAX(salary) FROM employees);
    answer: "280000"
    explanation: The inner query returns the top salary (450000, the CEO). The outer query takes the highest salary below it - the second highest, 280000.
  - type: output
    question: In the hr dataset, how many rows does this return?
    code: |
      SELECT first_name FROM employees
      WHERE salary > (SELECT AVG(salary) FROM employees);
    answer: "6"
    explanation: The average salary is about 135765. Zahid, Rumana, Sajid, Nabila, Arnob and Lubna earn more.
  - type: choice
    question: What makes a subquery correlated?
    options:
      - "It returns more than one column"
      - "It refers to a column of the outer query, so its result can differ for each outer row"
      - "It is written inside WITH"
      - "It uses an aggregate function"
    answer: 1
    explanation: A correlated subquery mentions the outer row (for example e2.department_id = e.department_id) and is logically re-evaluated per outer row.
  - type: choice
    question: Which error do you get from WHERE salary = (SELECT salary FROM employees WHERE department_id = 2) in PostgreSQL or Oracle?
    options:
      - "None - it works everywhere"
      - "A 'subquery returns more than one row' error, because = expects a single value"
      - "Division by zero"
      - "A foreign key violation"
    answer: 1
    explanation: Department 2 has many employees. Use IN for a list. SQLite quietly uses the first row instead of failing, which hides the bug - another reason not to rely on it.
  - type: output
    question: In the shop dataset, what does this return?
    code: |
      SELECT COUNT(*) FROM customers c
      WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
    answer: "1"
    explanation: NOT EXISTS keeps a customer only when the inner query finds no order for that customer. Nine of the ten customers have at least one order; only Jamil Ahmed (id 10) has none.
  - type: choice
    question: "In the hr dataset no employee has id 99. What does `SELECT COUNT(*) FROM employees WHERE salary > (SELECT salary FROM employees WHERE id = 99)` return?"
    options:
      - "17, because an empty subquery counts as 0"
      - "An error, because the subquery found nothing"
      - "0, because a scalar subquery with no rows gives NULL and salary > NULL is never true"
      - "1, because COUNT(*) always returns one row"
    answer: 2
    explanation: A scalar subquery that finds no row yields NULL, not 0 and not an error. Comparing anything with NULL gives unknown, so WHERE rejects every row and COUNT(*) reports 0.
---

## Why it matters

Real questions are layered: "employees who earn more than the *average*", "products that were *never* ordered",
"the *best* student in *each* course". Each one needs a value or a list that you first have to compute. A
**subquery** - a query inside a query - lets you write that in one statement the database can optimise as a
whole, instead of running several queries and gluing the results together in application code.

## The simple explanation

A subquery is a `SELECT` in brackets used where a value, a list or a table is expected.

| Kind | Returns | Used with | Example |
|---|---|---|---|
| scalar | one value | `=`, `>`, in `SELECT` | `salary > (SELECT AVG(salary) FROM employees)` |
| list | one column, many rows | `IN`, `NOT IN` | `id IN (SELECT product_id FROM order_items)` |
| existence | true/false | `EXISTS`, `NOT EXISTS` | `EXISTS (SELECT 1 FROM orders o WHERE ...)` |
| table (derived table) | rows and columns | `FROM (...) AS t` | `FROM (SELECT ... GROUP BY ...) t` |

A subquery is **correlated** when it refers to the outer query's current row. Conceptually it runs once per outer
row: "for *this* employee, what is the average salary of *their* department?". Optimizers often rewrite it into a
join, but the meaning is "per row".

A **common table expression (CTE)** names a subquery up front with `WITH`, so the main query reads like a story:

```sql norun
WITH dept_avg AS (
    SELECT department_id, AVG(salary) AS avg_salary
    FROM employees GROUP BY department_id
)
SELECT ... FROM employees e JOIN dept_avg d ON d.department_id = e.department_id;
```

CTEs work in SQLite, PostgreSQL, Oracle, SQL Server and MySQL 8+. `WITH RECURSIVE` can even walk a hierarchy such
as the management chain.

## Real-world analogy

A subquery is the small calculation you do on a sticky note before answering the real question. Your manager
asks: "Which salespeople beat the team average this month?" You first work out the average on a sticky note
(scalar subquery), then go down the list comparing each person to it. If she asks "who beat *their own branch's*
average?", you need a different sticky note for each branch - that is a correlated subquery. A CTE is writing the
sticky notes neatly at the top of the page and giving each one a title.

## Visual explanation

```text
 Scalar (runs once):
   SELECT ... WHERE salary > ( SELECT AVG(salary) ... )
                               \_________ 135764.7 __/

 Correlated (logically once per outer row):
   for each employee e:
       avg_of_e_dept = SELECT AVG(salary) FROM employees x
                       WHERE x.department_id = e.department_id
       keep e if e.salary > avg_of_e_dept

 CTE pipeline:
   WITH step1 AS (...),            -- name an intermediate result
        step2 AS (... FROM step1)  -- build on it
   SELECT ... FROM step2;          -- final answer
```

## Code example

```sql dataset=hr
-- 1. Scalar subquery: who earns more than the company average?
SELECT first_name, last_name, salary,
       (SELECT ROUND(AVG(salary)) FROM employees) AS company_avg
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;

-- 2. Correlated subquery: who earns more than the average of their OWN department?
SELECT e.first_name, e.department_id, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(x.salary)
                  FROM employees x
                  WHERE x.department_id = e.department_id)
ORDER BY e.department_id, e.salary DESC;
```

```sql dataset=shop
-- 3. List subquery + NOT EXISTS: products never ordered
SELECT id, name, stock
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id);

-- 4. CTE: revenue per customer, then keep customers above the average customer
WITH customer_revenue AS (
    SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status <> 'CANCELLED'
    GROUP BY o.customer_id
)
SELECT c.name, cr.revenue
FROM customer_revenue cr
JOIN customers c ON c.id = cr.customer_id
WHERE cr.revenue > (SELECT AVG(revenue) FROM customer_revenue)
ORDER BY cr.revenue DESC;
```

## Step-by-step walkthrough

1. Query 1 uses the same scalar subquery twice: once in `SELECT` to display the average and once in `WHERE` to
   filter. Each returns exactly one value.
2. Query 2 is correlated: `x.department_id = e.department_id` ties the inner query to the outer row. For Sajid
   (department 2) it averages department 2; for Arnob (department 4) it averages department 4. Pavel has no
   department, so `x.department_id = NULL` matches nothing, the average is `NULL`, and he is not listed.
3. Query 3 is the anti-join from the previous lesson written as a subquery. It returns the Desk Organizer and the
   Plant Pot.
4. Query 4 names an intermediate result `customer_revenue` and then uses it twice: once in `FROM` and once inside
   another scalar subquery. Without the CTE you would have to copy the whole aggregation twice.
5. Cancelled orders are excluded inside the CTE, so every later step automatically sees clean data.

## Another worked example

The first example compared rows with an average. This one, on the `school` dataset, shows the three shapes it
did not use: a subquery that returns a **list** for `IN`, a subquery used as a **table** in `FROM`, and two CTEs
where the second one builds on the first.

```sql dataset=school
-- 1. IN with a list subquery: students who took at least one Computing course
SELECT first_name, last_name, grade
FROM students
WHERE id IN (SELECT e.student_id
             FROM enrollments e
             JOIN courses c ON c.id = e.course_id
             WHERE c.department_id = 4)
  AND grade >= 11
ORDER BY grade DESC, first_name;

-- 2. Derived table: a subquery in FROM, then a filter on its computed columns
SELECT t.student_id, t.courses_taken, t.best_score
FROM (SELECT student_id, COUNT(*) AS courses_taken, MAX(score) AS best_score
      FROM enrollments
      GROUP BY student_id) AS t
WHERE t.courses_taken >= 4
ORDER BY t.best_score DESC;

-- 3. Two chained CTEs: average per course, then the courses below the average of those averages
WITH course_avg AS (
    SELECT course_id, AVG(score) AS avg_score
    FROM enrollments
    WHERE score IS NOT NULL
    GROUP BY course_id
),
overall AS (
    SELECT AVG(avg_score) AS avg_of_avgs FROM course_avg
)
SELECT c.code, ROUND(ca.avg_score, 1) AS avg_score
FROM course_avg ca
JOIN courses c ON c.id = ca.course_id
WHERE ca.avg_score < (SELECT avg_of_avgs FROM overall)
ORDER BY ca.avg_score;
```

What is new here:

* Query 1 uses a **list subquery**. The inner query (with its own join) returns the ids of everyone who took a
  course of department 4, and `IN` keeps the students whose id is in that list. A student who took two Computing
  courses still appears once, because `IN` only asks "is it in the list?" - a plain join would have repeated them.
  With `grade >= 11` it returns 6 students, Nayeem Chowdhury first.
* Query 2 puts the subquery in `FROM` - a **derived table** called `t`. The outer query can then filter on
  `courses_taken` with an ordinary `WHERE`, because for the outer query it is just a column. It returns the 5
  students with four enrolments: ids 9, 1, 4, 5, 2 with best scores 97, 95, 93, 81, 74.
* Query 3 **chains two CTEs**: `overall` reads from `course_avg`, which was defined one line earlier. A CTE can
  use every CTE above it, so each step stays small.
* `overall` has exactly one row and one column, so `(SELECT avg_of_avgs FROM overall)` is a scalar subquery.
  Six courses fall below the average of the course averages; the weakest is `MATH201` with `65.5`.
* `WHERE score IS NOT NULL` is written once, inside the first CTE - everything built on top of it inherits the
  clean data.

## Common mistakes

* **Using `=` with a subquery that returns several rows.** Use `IN`, or make sure the subquery returns one row
  (an aggregate, or a `WHERE` on a unique key). SQLite will not complain - it just takes the first row.
* **`NOT IN` with possible `NULL`s** - covered last lesson; use `NOT EXISTS`.
* **Correlating on the wrong alias.** `WHERE x.department_id = x.department_id` is always true (for non-NULL
  values), so you get the company average instead of the department average.
* **Deeply nested subqueries** three levels down. Rewrite with a CTE so each step has a name.
* **Assuming a CTE is always cached.** PostgreSQL 12+ and Oracle may inline it into the main query; it is about
  readability first, performance second.

## Try it yourself

Three short drills on the `shop` dataset. Write each query in the SQL playground and compare with the expected
result.

1. **Most expensive product.** Show the name of the product whose price equals the highest price, using a scalar
   subquery with `MAX(price)`. *Expected:* one row, `Noise Cancelling Headphones`.
2. **Above their own category.** List the name and price of every product that costs more than the average price
   of *its own* category (a correlated subquery), ordered by name. *Expected:* 7 rows, the first one `Desk Lamp`.
3. **Big orders.** Write a CTE `order_total` with the total (`SUM(quantity * unit_price)`) of every order in
   `order_items`, then list the orders whose total is above the average order total, highest first.
   *Expected:* 5 rows - orders 4, 10, 12, 3, 14, the first with a total of `9800.0`.

If a result differs, run the inner query on its own first. A subquery you have not looked at is a subquery you
are guessing about.

## Mini assignment

1. (`school`) List students whose average score is higher than the average score of all graded enrolments. Use a
   CTE for per-student averages.
2. (`school`) For each course, show the student with the highest score in that course using a correlated
   subquery (`e.score = (SELECT MAX(score) FROM enrollments x WHERE x.course_id = e.course_id)`). What happens
   with ties?
3. (`hr`) Find the departments whose total salary is above the average department total.

## Summary

* Subqueries return a value (scalar), a list (`IN`), an answer to "is there any?" (`EXISTS`), or a table.
* Correlated subqueries refer to the outer row and are logically evaluated per row.
* `WITH` (CTEs) names intermediate results and keeps complex queries readable.
* Never compare with `=` to a multi-row subquery, and avoid `NOT IN` with `NULL`s.
* Next: aggregations with `GROUP BY` and `HAVING`.
