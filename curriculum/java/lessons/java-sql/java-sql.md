---
id: java-sql
title: SQL for Java Developers
module: java-sql
order: 1
difficulty: intermediate
minutes: 55
language: sql
prerequisites: [java-jdbc]
objectives:
  - Write SELECT queries with WHERE, ORDER BY and LIMIT.
  - Combine tables with INNER JOIN and LEFT JOIN.
  - Summarise data with GROUP BY, aggregate functions and HAVING.
  - Handle NULL correctly and think about how query results map to Java objects.
challenges: [java-sql-ch-top-students, java-sql-ch-revenue-by-category, java-sql-ch-dept-headcount]
quiz:
  - type: choice
    question: Which clause filters groups AFTER aggregation?
    options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"]
    answer: 1
    explanation: WHERE filters rows before grouping; HAVING filters the groups produced by GROUP BY.
  - type: choice
    question: "Why does `WHERE email = NULL` return no rows?"
    options:
      - "SQLite does not support NULL"
      - "Any comparison with NULL is unknown, not true; use IS NULL"
      - "email is a TEXT column"
      - "NULL must be written in lower case"
    answer: 1
    explanation: NULL means "unknown". NULL = NULL is unknown too, so the row is not returned. Use IS NULL / IS NOT NULL.
  - type: choice
    question: You want every department, including departments with no employees. Which join?
    options: ["INNER JOIN employees", "LEFT JOIN employees", "CROSS JOIN employees", "No join is possible"]
    answer: 1
    explanation: LEFT JOIN keeps every row of the left table and fills the right side with NULL when there is no match.
  - type: output
    question: "On the school dataset, what does this query return? SELECT COUNT(*) FROM students WHERE email IS NULL;"
    code: |
      SELECT COUNT(*) FROM students WHERE email IS NULL;
    answer: "7"
    explanation: Seven students (ids 3, 6, 8, 11, 14, 17 and 20) have no email on file.
  - type: choice
    question: "Where should a query that pages through 200,000 orders be filtered and limited?"
    options:
      - "Load all rows into a List in Java and use subList"
      - "In SQL with WHERE, ORDER BY and LIMIT/OFFSET (or keyset pagination)"
      - "In the browser with JavaScript"
      - "It does not matter"
    answer: 1
    explanation: The database can use indexes and send only the rows needed. Loading everything into Java wastes memory, CPU and network.
  - type: output
    question: "On the shop dataset, what single number does this query return? SELECT COUNT(*) - COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;"
    code: |
      SELECT COUNT(*) - COUNT(o.id)
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id;
    answer: "1"
    explanation: COUNT(*) counts every joined row, COUNT(o.id) skips rows where the order side is NULL. The difference is the number of customers without any order, here only Jamil Ahmed.
  - type: choice
    question: A report must list every customer with the number of PAID orders, including customers with zero. Where does the condition on the order status belong?
    options:
      - "In WHERE, after the LEFT JOIN"
      - "In the ON clause of the LEFT JOIN"
      - "In ORDER BY"
      - "It cannot be done in one query"
    answer: 1
    explanation: A condition in ON only decides which orders are matched, so unmatched customers stay with NULLs. The same condition in WHERE would remove those rows afterwards.
exercise:
  prompt: >
    Every Java developer eventually re-implements GROUP BY in memory - let us do it on purpose. Each input line is
    `city score`. Print one line per city in alphabetical order as `city=count:average` with the average to one
    decimal place - the same as `SELECT city, COUNT(*), ROUND(AVG(score), 1) FROM ... GROUP BY city ORDER BY city`.
  language: java
  input: "Dhaka 88\nKhulna 72\nDhaka 92\nSylhet 60\nKhulna 81\n"
  starter: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNext()) {
                String city = in.next();
                int score = in.nextInt();
                System.out.println(city + "=1:" + score + ".0");
            }
        }
    }
  expectedOutput: |
    Dhaka=2:90.0
    Khulna=2:76.5
    Sylhet=1:60.0
  hint: "Use a TreeMap<String, List<Integer>> (or two maps for count and sum). Print with String.format(\"%s=%d:%.1f\", ...) after reading everything."
  solution: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            Map<String, int[]> groups = new TreeMap<>();     // city -> {count, sum}
            while (in.hasNext()) {
                String city = in.next();
                int score = in.nextInt();
                int[] g = groups.computeIfAbsent(city, k -> new int[2]);
                g[0]++;
                g[1] += score;
            }
            for (Map.Entry<String, int[]> e : groups.entrySet()) {
                int count = e.getValue()[0];
                double avg = (double) e.getValue()[1] / count;
                System.out.println(String.format("%s=%d:%.1f", e.getKey(), count, avg));
            }
        }
    }
---

## Why it matters

Java developers write SQL every week, even in projects that use JPA: for reports, for performance fixes, for
migrations, for debugging "why does the API return the wrong total?". A query that filters and aggregates in the
database returns 5 rows instead of shipping 500,000 rows to Java to be filtered in a loop. Interviewers for backend
roles nearly always include a SQL question - typically a JOIN with GROUP BY - and you will read the SQL that
Hibernate generates in your logs. Good SQL makes you a better Java developer.

## The simple explanation

A relational database stores data in **tables** of rows and columns. Tables are linked by **keys**: a primary key
(`id`) identifies a row, and a foreign key (`department_id`) points to a row in another table.

The shape of a query, in the order you write it:

```sql norun
SELECT   columns or expressions        -- what to return
FROM     table                          -- where from
JOIN     other_table ON condition       -- combine tables
WHERE    row condition                  -- filter rows
GROUP BY column                         -- make groups
HAVING   group condition                -- filter groups
ORDER BY column [DESC]                  -- sort
LIMIT    n;                             -- keep the first n
```

The database actually evaluates it roughly as FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY ->
LIMIT, which explains why you cannot use a SELECT alias in WHERE.

* **INNER JOIN** keeps only rows with a match on both sides; **LEFT JOIN** keeps every left row and fills missing
  right columns with `NULL`.
* **Aggregates**: `COUNT(*)`, `COUNT(col)` (ignores NULLs), `SUM`, `AVG`, `MIN`, `MAX`.
* **NULL** means "unknown". Test it with `IS NULL`, replace it with `COALESCE(col, default)`.

For a Java developer, each result row usually becomes one object (a record or entity), and each column becomes a
field. Design queries so they return exactly what the screen or API needs.

## Real-world analogy

Tables are registers in a school office: one register of students, one of courses, one of enrolments that just
writes "student 4 took course 10". A JOIN is the clerk laying two registers side by side and matching the numbers.
GROUP BY is sorting the enrolment slips into piles - one pile per course - and HAVING is throwing away piles that
are too small. ORDER BY and LIMIT are "put the piles in order and give me the top three".

## Visual explanation

```text
 students                 enrollments                     courses
 id | first_name          student_id | course_id | score  id | title
 ---+-----------          -----------+-----------+------  ---+----------------
  1 | Ayesha  <---------------   1   |     9  ------------> 9 | Intro to Programming
  4 | Karim   <---------------   4   |    10  ------------>10 | Databases

 GROUP BY course_id:   [9: 95, 58, 88, ...]  -> AVG -> ...
                       [10: 93, 81, 97, ...] -> AVG -> ...
```

## Code example

Filter, sort and limit - the five best scores in `2025-T1` (school dataset):

```sql dataset=school
SELECT s.first_name, s.last_name, c.title, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id
WHERE e.term = '2025-T1' AND e.score IS NOT NULL
ORDER BY e.score DESC, s.last_name
LIMIT 5;
```

Aggregate with GROUP BY and HAVING - courses whose average is at least 80:

```sql dataset=school
SELECT c.code, c.title, COUNT(e.score) AS graded, ROUND(AVG(e.score), 1) AS avg_score
FROM courses c
JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id, c.code, c.title
HAVING AVG(e.score) >= 80
ORDER BY avg_score DESC;
```

LEFT JOIN and NULL - every course with its teacher, even the course without one:

```sql dataset=school
SELECT c.code, c.title, COALESCE(t.full_name, '(no teacher yet)') AS teacher
FROM courses c
LEFT JOIN teachers t ON t.id = c.teacher_id
ORDER BY c.code;
```

A subquery - employees who earn more than the company average (hr dataset):

```sql dataset=hr
SELECT first_name, last_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
```

Revenue per order status in the shop - the kind of query a dashboard endpoint runs:

```sql dataset=shop
SELECT o.status, COUNT(DISTINCT o.id) AS orders, SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.status
ORDER BY revenue DESC;
```

## Step-by-step walkthrough

1. The first query joins three tables using their keys. Aliases (`e`, `s`, `c`) keep it short. `WHERE` removes
   other terms and ungraded rows *before* sorting; `ORDER BY score DESC` puts the best first and `LIMIT 5` keeps
   five.
2. The second query groups enrolments by course. `COUNT(e.score)` counts only graded rows because `COUNT(col)` skips
   NULL. `HAVING AVG(e.score) >= 80` is evaluated per group - you could not put it in WHERE.
3. The third query uses `LEFT JOIN` so `CS202 Web Development`, which has `teacher_id = NULL`, still appears;
   `COALESCE` replaces the missing name with a readable label.
4. The subquery computes one number (the average salary) and the outer query compares every employee against it.
5. The last query multiplies quantity by the *price at order time* (`unit_price`), which is why order systems store
   it on the order line instead of reading the current product price.
6. In Java, each of these rows maps naturally to a record, e.g. `record CourseAverage(String code, String title,
   int graded, double avgScore)`, filled from a `ResultSet` or by Spring's `JdbcClient`.

## Another worked example

The earlier examples counted and averaged rows that exist. A manager's report is harsher: **revenue per city,
ignoring cancelled orders, and do not drop a city that has bought nothing**.

```sql dataset=shop
SELECT c.city,
       COUNT(DISTINCT c.id) AS customers,
       COUNT(DISTINCT o.id) AS orders,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS revenue
FROM customers c
LEFT JOIN orders o
       ON o.customer_id = c.id
      AND o.status <> 'CANCELLED'
LEFT JOIN order_items oi
       ON oi.order_id = o.id
GROUP BY c.city
ORDER BY revenue DESC, c.city;
```

What is new here:

* The status condition sits in the `ON` clause. Moving it to `WHERE` would silently remove Barishal, because its
  only customer has no order and `NULL <> 'CANCELLED'` is not true.
* Two `LEFT JOIN`s in a chain keep the customer row even when there is no order and therefore no item.
* Joining items repeats each order once per item, so the orders are counted with `COUNT(DISTINCT o.id)`.
* `SUM` over no rows gives `NULL`, not zero; `COALESCE(..., 0)` turns it into a number the Java code can read safely.
* The result has six rows: Dhaka (4 customers, 8 orders, 29060) comes first and Barishal (1 customer, 0 orders, 0)
  comes last.

## Common mistakes

* **`= NULL` instead of `IS NULL`.** It never matches.
* **Selecting a column that is neither grouped nor aggregated.** PostgreSQL rejects it, and so does MySQL in its default
  `ONLY_FULL_GROUP_BY` mode; SQLite silently takes the value from one arbitrary row of the group.
* **Filtering aggregates in WHERE.** `WHERE AVG(score) > 80` is an error; use `HAVING`.
* **Accidentally turning a LEFT JOIN into an INNER JOIN** by filtering the right table in `WHERE`
  (`WHERE t.salary > 0` removes the NULL rows). Put such conditions in the `ON` clause.
* **Doing the database's job in Java.** Loading every row and filtering with streams wastes memory and network.
  Filter, aggregate and paginate in SQL.
* **The N+1 pattern.** One query for the list plus one query per row. Use a JOIN.
* **Missing ORDER BY.** Without it, row order is not guaranteed - even if it "looks sorted" today.

## Try it yourself

Three short drills on the `shop` dataset. Run them in the SQL Playground.

1. **Out of stock.** Count the products whose `stock` is `0`. *Expected:* `3`.
2. **Busy cities.** List the cities that have more than one customer, with the count, largest first.
   *Expected:* two rows, `Dhaka 4` and `Chattogram 2`.
3. **Never ordered.** Use a `LEFT JOIN` and `IS NULL` to find the customers with no order at all.
   *Expected:* one row, `Jamil Ahmed`.

When a total looks too big, remove `GROUP BY` and the aggregate, and look at the joined rows: duplicates show up
immediately.

## Mini assignment

On the `shop` dataset write queries that answer: (1) the ten most expensive active products with their category
name; (2) customers who have never placed an order (LEFT JOIN + `IS NULL`); (3) total quantity sold per product,
only for products sold more than twice (`HAVING`); (4) the average payment amount per payment method, rounded to
two decimals. For each query, write the Java `record` you would map one row into.

## Summary

* `SELECT ... FROM ... JOIN ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT` - and know the evaluation
  order.
* INNER JOIN keeps matches; LEFT JOIN keeps all left rows with NULLs for missing matches.
* Aggregates summarise groups; HAVING filters groups; `IS NULL` and `COALESCE` handle unknowns.
* Let the database filter and aggregate; map each result row to a Java record.
* Next: **database transactions** - making several statements succeed or fail together.
