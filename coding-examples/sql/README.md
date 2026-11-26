# SQL practice with the Be A Programmer datasets

Three small, original datasets live in [`datasets/sql/`](../../datasets/sql):

| Dataset | Tables | Good for practising |
|---|---|---|
| `school.sql` | departments, teachers, students, courses, enrollments | filtering, joins, `NULL`s, grouping, ranking |
| `shop.sql` | categories, products, customers, orders, order_items, payments | money totals, `LEFT JOIN` gaps, dates, data-quality checks |
| `hr.sql` | departments, jobs, employees (self-referencing `manager_id`), projects, assignments | self-joins, recursive CTEs, window functions |

Each file is plain SQL (`CREATE TABLE` + `INSERT`) written for **SQLite**, which is built into
Python and needs no server. Every query below has been run against these files with Python's
`sqlite3` module.

## Option 1: the `sqlite3` command-line shell

Install the shell from <https://sqlite.org/download.html> ("sqlite-tools" for Windows) or your
package manager (`brew install sqlite`, `sudo apt install sqlite3`). From this folder:

```bash
cd coding-examples/sql
sqlite3 school.db < ../../datasets/sql/school.sql   # create a database file from the script
sqlite3 school.db                                   # open it
```

(`*.db` files in this folder are git-ignored, so your experiments stay local.)

Inside the shell:

```text
sqlite> .headers on
sqlite> .mode column
sqlite> .tables
sqlite> .schema students
sqlite> SELECT first_name, grade FROM students LIMIT 3;
sqlite> .quit
```

Prefer a throw-away database? Start `sqlite3` with no file name (an in-memory database) and run
`.read ../../datasets/sql/school.sql`. Changes vanish when you quit, so you can experiment with
`UPDATE` and `DELETE` without fear. To start over with a file database, delete `school.db` and
load the script again (running the script twice fails because the tables already exist).

## Option 2: Python (nothing to install)

The helper in this folder loads a dataset into a fresh in-memory database each time:

```bash
cd coding-examples/sql
python run_query.py school "SELECT city, COUNT(*) AS n FROM students GROUP BY city"
python run_query.py hr                       # interactive prompt; end each query with ;
```

Or do it yourself in a few lines (run from the repository root):

```python
import sqlite3
from pathlib import Path

conn = sqlite3.connect(":memory:")
conn.executescript(Path("datasets/sql/shop.sql").read_text(encoding="utf-8"))
for row in conn.execute("SELECT name, price FROM products WHERE price > ? ORDER BY price", (2000,)):
    print(row)
```

Note the `?` placeholder: always pass values as parameters instead of building SQL strings
with f-strings - that is how you avoid SQL injection.

## How to practise

1. Read the `CREATE TABLE` statements first. Notice which columns can be `NULL` (comments in the
   files tell you what a `NULL` means).
2. **Predict** the result before running a query: how many rows, which comes first?
3. Then change something: a filter, `INNER` vs `LEFT` join, `COUNT(*)` vs `COUNT(column)`.
4. Try writing each query yourself from its description before looking at the solution.

---

## Dataset: school

**S1. Filter and sort** - Dhaka students, highest grade first.
```sql
SELECT first_name, last_name, grade
FROM students
WHERE city = 'Dhaka'
ORDER BY grade DESC, last_name;
```
Teaches `WHERE`, multi-column `ORDER BY`. Expect 7 rows, starting with Omar Faruk (grade 12).

**S2. Finding missing values** - students with no email on file.
```sql
SELECT id, first_name, last_name
FROM students
WHERE email IS NULL;
```
Teaches `IS NULL`. `email = NULL` would return nothing, because `NULL` is never equal to anything. Expect 7 rows.

**S3. Counting per group** - how many students live in each city?
```sql
SELECT city, COUNT(*) AS students
FROM students
GROUP BY city
ORDER BY students DESC, city;
```
Teaches `GROUP BY` with `COUNT(*)`. Dhaka comes first with 7.

**S4. Inner join** - every course with its department name.
```sql
SELECT c.code, c.title, d.name AS department, c.credits
FROM courses AS c
JOIN departments AS d ON d.id = c.department_id
ORDER BY d.name, c.code;
```
Teaches `JOIN ... ON` and table aliases. Expect 12 rows.

**S5. Left join and COALESCE** - courses with their teacher, keeping courses that have none.
```sql
SELECT c.code, c.title, COALESCE(t.full_name, '(no teacher yet)') AS teacher
FROM courses AS c
LEFT JOIN teachers AS t ON t.id = c.teacher_id
ORDER BY c.code;
```
Teaches `LEFT JOIN` vs `JOIN`: with an inner join, CS202 Web Development would disappear.

**S6. Aggregates with HAVING** - average score per course, only courses with at least 4 graded results.
```sql
SELECT c.code, COUNT(e.score) AS graded, ROUND(AVG(e.score), 1) AS avg_score
FROM courses AS c
JOIN enrollments AS e ON e.course_id = c.id
GROUP BY c.id
HAVING COUNT(e.score) >= 4
ORDER BY avg_score DESC;
```
Teaches that `COUNT(column)` and `AVG` skip `NULL`s (ungraded results), and `HAVING` filters groups after `GROUP BY`.

**S7. Subquery with NOT IN** - students who have never taken a Computing course.
```sql
SELECT first_name, last_name
FROM students
WHERE id NOT IN (
    SELECT e.student_id
    FROM enrollments AS e
    JOIN courses AS c ON c.id = e.course_id
    JOIN departments AS d ON d.id = c.department_id
    WHERE d.name = 'Computing'
)
ORDER BY last_name;
```
Teaches subqueries. (Careful: `NOT IN` returns no rows if the subquery yields a `NULL`; `NOT EXISTS` avoids that trap.)

**S8. Common table expression (CTE)** - students whose average score beats the school-wide average.
```sql
WITH student_avg AS (
    SELECT student_id, AVG(score) AS avg_score
    FROM enrollments
    WHERE score IS NOT NULL
    GROUP BY student_id
)
SELECT s.first_name, s.last_name, ROUND(sa.avg_score, 1) AS avg_score
FROM student_avg AS sa
JOIN students AS s ON s.id = sa.student_id
WHERE sa.avg_score > (SELECT AVG(score) FROM enrollments)
ORDER BY sa.avg_score DESC;
```
Teaches `WITH` to name an intermediate result, plus a scalar subquery.

**S9. Window function: top student per course**
```sql
SELECT code, student, score
FROM (
    SELECT c.code,
           s.first_name || ' ' || s.last_name AS student,
           e.score,
           RANK() OVER (PARTITION BY c.id ORDER BY e.score DESC) AS rnk
    FROM enrollments AS e
    JOIN courses AS c ON c.id = e.course_id
    JOIN students AS s ON s.id = e.student_id
    WHERE e.score IS NOT NULL
)
WHERE rnk = 1
ORDER BY code;
```
Teaches `RANK() OVER (PARTITION BY ...)`: ranking restarts for every course. Ties would both get rank 1.

**S10. CASE for buckets** - how many results fall into each letter grade?
```sql
SELECT CASE
           WHEN score IS NULL THEN 'Pending'
           WHEN score >= 80 THEN 'A'
           WHEN score >= 65 THEN 'B'
           WHEN score >= 50 THEN 'C'
           ELSE 'F'
       END AS letter,
       COUNT(*) AS results
FROM enrollments
GROUP BY letter
ORDER BY letter;
```
Teaches `CASE` expressions (checked top to bottom) and grouping by a computed column.

---

## Dataset: shop

**P1. Filter on several conditions** - active, in-stock products under 1000.
```sql
SELECT sku, name, price, stock
FROM products
WHERE active = 1 AND stock > 0 AND price < 1000
ORDER BY price;
```
Teaches combining conditions with `AND`. Expect 6 rows, cheapest first (Gel Pen Pack).

**P2. Join to describe a problem** - out-of-stock products with their category.
```sql
SELECT p.sku, p.name, c.name AS category, p.active
FROM products AS p
JOIN categories AS c ON c.id = p.category_id
WHERE p.stock = 0;
```
Teaches a join used for reporting. Expect 3 rows; one of them is also inactive.

**P3. Order totals** - the value of each order from its line items.
```sql
SELECT order_id,
       SUM(quantity) AS items,
       SUM(quantity * unit_price) AS total
FROM order_items
GROUP BY order_id
ORDER BY total DESC;
```
Teaches arithmetic inside an aggregate. Order 4 (9800) is the biggest - but it was cancelled, see P4.

**P4. Revenue per category** - excluding cancelled orders.
```sql
SELECT c.name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items AS oi
JOIN orders     AS o ON o.id = oi.order_id
JOIN products   AS p ON p.id = oi.product_id
JOIN categories AS c ON c.id = p.category_id
WHERE o.status <> 'CANCELLED'
GROUP BY c.name
ORDER BY revenue DESC;
```
Teaches a four-table join with a filter before grouping. Electronics leads.

**P5. Finding rows with no match** - customers who have never ordered.
```sql
SELECT cu.name, cu.city, cu.joined_on
FROM customers AS cu
LEFT JOIN orders AS o ON o.customer_id = cu.id
WHERE o.id IS NULL;
```
Teaches the anti-join pattern (`LEFT JOIN` + `IS NULL`). Expect 1 row: Jamil Ahmed.

**P6. Unpaid orders**
```sql
SELECT o.id, o.status, o.ordered_at
FROM orders AS o
LEFT JOIN payments AS pay ON pay.order_id = o.id
WHERE pay.id IS NULL
ORDER BY o.id;
```
Same pattern on another question. Expect 4 rows - all `NEW` or `CANCELLED`, which is what a business would expect.

**P7. Data-quality check with a CTE** - do payments match the order totals?
```sql
WITH order_totals AS (
    SELECT order_id, SUM(quantity * unit_price) AS total
    FROM order_items
    GROUP BY order_id
)
SELECT pay.order_id, ot.total, pay.amount, pay.amount - ot.total AS difference
FROM payments AS pay
JOIN order_totals AS ot ON ot.order_id = pay.order_id
WHERE pay.amount <> ot.total;
```
Teaches writing queries that should return **zero rows**. An empty result here means every payment is correct; try `UPDATE payments SET amount = 1000 WHERE id = 1;` and run it again.

**P8. Comparing historic and current prices**
```sql
SELECT oi.order_id, p.name, oi.unit_price AS paid, p.price AS current_price,
       p.price - oi.unit_price AS change
FROM order_items AS oi
JOIN products AS p ON p.id = oi.product_id
WHERE oi.unit_price <> p.price
ORDER BY oi.order_id;
```
Teaches why `order_items` stores `unit_price`: prices change, history must not. Expect 3 rows.

**P9. Grouping by month** - orders and revenue per month (cancelled excluded).
```sql
SELECT strftime('%Y-%m', o.ordered_at) AS month,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders AS o
JOIN order_items AS oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED'
GROUP BY month
ORDER BY month;
```
Teaches date functions (`strftime` is SQLite-specific; other databases use `DATE_TRUNC` or `FORMAT`) and `COUNT(DISTINCT ...)`.

**P10. Window function: rank customers by spend**
```sql
SELECT cu.name,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS spent,
       DENSE_RANK() OVER (ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS spend_rank
FROM customers AS cu
JOIN orders AS o ON o.customer_id = cu.id AND o.status <> 'CANCELLED'
JOIN order_items AS oi ON oi.order_id = o.id
GROUP BY cu.id
ORDER BY spend_rank;
```
Teaches that window functions run *after* `GROUP BY`, so they can rank aggregated values. Also note the extra condition inside the `ON` clause.

---

## Dataset: hr

**H1. Dates as text** - everyone hired since 2022, newest first.
```sql
SELECT first_name, last_name, hire_date
FROM employees
WHERE hire_date >= '2022-01-01'
ORDER BY hire_date DESC;
```
Teaches that ISO dates (`YYYY-MM-DD`) sort and compare correctly as text. Expect 7 rows.

**H2. Two joins, one optional** - employee, job title and department.
```sql
SELECT e.first_name, e.last_name, j.title, COALESCE(d.name, '(unassigned)') AS department
FROM employees AS e
JOIN jobs AS j ON j.id = e.job_id
LEFT JOIN departments AS d ON d.id = e.department_id
ORDER BY department, e.last_name;
```
Teaches mixing `JOIN` and `LEFT JOIN`: Pavel Mia has no department yet and must not vanish.

**H3. Self-join** - each employee next to their manager.
```sql
SELECT e.first_name || ' ' || e.last_name AS employee,
       COALESCE(m.first_name || ' ' || m.last_name, '(none - CEO)') AS manager
FROM employees AS e
LEFT JOIN employees AS m ON m.id = e.manager_id
ORDER BY e.id;
```
Teaches joining a table to itself with two aliases. Expect 17 rows.

**H4. Group, aggregate, filter groups** - departments with at least two people.
```sql
SELECT d.name, COUNT(*) AS headcount, ROUND(AVG(e.salary)) AS avg_salary, MAX(e.salary) AS top_salary
FROM employees AS e
JOIN departments AS d ON d.id = e.department_id
GROUP BY d.name
HAVING COUNT(*) >= 2
ORDER BY headcount DESC;
```
Teaches `HAVING`. Engineering has 7 people; Executive (1 person) is filtered out.

**H5. Expressions across tables** - where does each salary sit inside its job's band?
```sql
SELECT e.first_name, j.title, e.salary, j.min_salary, j.max_salary,
       ROUND(100.0 * (e.salary - j.min_salary) / (j.max_salary - j.min_salary), 1) AS pct_of_band
FROM employees AS e
JOIN jobs AS j ON j.id = e.job_id
ORDER BY pct_of_band DESC;
```
Teaches calculated columns. `100.0` (not `100`) forces decimal division - integer division would round everything down.

**H6. Running projects** - team size and hours booked.
```sql
SELECT p.name, p.start_date, COUNT(a.employee_id) AS team_size, COALESCE(SUM(a.hours), 0) AS hours
FROM projects AS p
LEFT JOIN assignments AS a ON a.project_id = p.id
WHERE p.end_date IS NULL
GROUP BY p.id
ORDER BY hours DESC;
```
Teaches `NULL` meaning "still running" and a `LEFT JOIN` so a project with no assignments would still appear with 0. Expect 3 projects.

**H7. NOT EXISTS** - employees not assigned to any project.
```sql
SELECT e.first_name, e.last_name
FROM employees AS e
WHERE NOT EXISTS (
    SELECT 1 FROM assignments AS a WHERE a.employee_id = e.id
)
ORDER BY e.id;
```
Teaches a correlated subquery (it refers to `e` from the outer query). Expect 5 rows.

**H8. Managers and their teams** - number of direct reports.
```sql
SELECT m.first_name || ' ' || m.last_name AS manager, COUNT(e.id) AS direct_reports
FROM employees AS e
JOIN employees AS m ON m.id = e.manager_id
GROUP BY m.id
ORDER BY direct_reports DESC, manager;
```
Teaches grouping on the "other side" of a self-join. Zahid Hasan, the CEO, has the most direct reports (4).

**H9. Recursive CTE** - the whole reporting tree under Rumana Kabir, with depth.
```sql
WITH RECURSIVE org(id, name, depth) AS (
    SELECT id, first_name || ' ' || last_name, 0
    FROM employees
    WHERE id = 2                       -- start here (the anchor)
    UNION ALL
    SELECT e.id, e.first_name || ' ' || e.last_name, org.depth + 1
    FROM employees AS e
    JOIN org ON e.manager_id = org.id  -- then repeatedly add direct reports
)
SELECT substr('            ', 1, depth * 2) || name AS org_chart, depth
FROM org
ORDER BY depth, name;
```
Teaches `WITH RECURSIVE` for tree-shaped data: an anchor row plus a step that runs until no new rows appear. Expect 10 rows.

**H10. Window functions without collapsing rows** - each salary against its department.
```sql
SELECT d.name AS department,
       e.first_name,
       e.salary,
       RANK() OVER (PARTITION BY d.id ORDER BY e.salary DESC) AS rank_in_dept,
       e.salary - ROUND(AVG(e.salary) OVER (PARTITION BY d.id)) AS vs_dept_avg
FROM employees AS e
JOIN departments AS d ON d.id = e.department_id
ORDER BY d.name, rank_in_dept;
```
Teaches the key difference from `GROUP BY`: window functions add a value to every row instead of collapsing rows into one per group.

---

## Next steps

- Rewrite S7 with `NOT EXISTS` and H7 with `LEFT JOIN ... IS NULL`; confirm the results match.
- Prefix any query with `EXPLAIN QUERY PLAN` and look for `SCAN` vs `SEARCH ... USING INDEX`.
  Then try `CREATE INDEX idx_enrollments_course ON enrollments(course_id);` and compare.
- Write your own questions for each dataset and swap them with a friend.
