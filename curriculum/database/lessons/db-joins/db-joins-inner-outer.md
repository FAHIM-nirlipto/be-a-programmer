---
id: db-joins-inner-outer
title: "Combining Tables: INNER and OUTER Joins"
module: db-joins
order: 1
difficulty: beginner
minutes: 40
language: sql
prerequisites: [db-sql-basics-modify]
objectives:
  - Explain what a join does in terms of matching rows.
  - Write INNER JOIN queries across two and three tables with table aliases.
  - Use LEFT JOIN to keep rows that have no match, and recognise the NULLs it produces.
  - Avoid the classic mistakes of a missing ON condition and filtering away an outer join.
challenges: [db-joins-ch-course-teachers, db-joins-ch-order-totals]
quiz:
  - type: output
    question: In the school dataset, what number does this return?
    code: |
      SELECT COUNT(*)
      FROM courses c
      JOIN teachers t ON t.id = c.teacher_id;
    answer: "11"
    explanation: There are 12 courses but CS202 Web Development has teacher_id NULL. An inner join drops rows without a match, so 11 remain.
  - type: output
    question: In the school dataset, what number does this return?
    code: |
      SELECT COUNT(*)
      FROM courses c
      LEFT JOIN teachers t ON t.id = c.teacher_id;
    answer: "12"
    explanation: LEFT JOIN keeps every row of the left table (courses). CS202 appears once with NULLs in the teacher columns.
  - type: choice
    question: You wrote LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = 'PAID'. Customers without orders vanished. Why?
    options:
      - "LEFT JOIN never keeps unmatched rows in SQLite"
      - "For unmatched customers o.status is NULL, and the WHERE condition NULL = 'PAID' is not true, so they are filtered out"
      - "The ON condition is wrong"
      - "You need RIGHT JOIN instead"
    answer: 1
    explanation: A WHERE condition on the right table turns a LEFT JOIN back into an inner join. Move the condition into the ON clause to keep unmatched rows.
  - type: choice
    question: What happens if you write FROM students, courses with no join condition?
    options:
      - "An error"
      - "Only matching rows"
      - "Every student paired with every course - a Cartesian product of 20 x 12 = 240 rows"
      - "An empty result"
    answer: 2
    explanation: Without a condition every row is combined with every row (a CROSS JOIN). This is rarely what you want.
---

## Why it matters

Good relational design splits data into several tables: customers in one, orders in another, products in a
third. That is great for correctness, but people want to read *one* report: "Arif Chowdhury ordered a Wireless
Mouse on 2 April". **Joins** put the pieces back together. They are the most-used SQL feature after `SELECT`
itself and the most common topic in SQL interviews - and the most common source of silently wrong numbers.

## The simple explanation

A join looks at rows from two tables and combines the pairs that satisfy a condition, usually "this foreign key
equals that primary key".

* **INNER JOIN** (or just `JOIN`) - keep only pairs that match. Rows with no partner disappear.
* **LEFT (OUTER) JOIN** - keep *every* row of the left table. Where there is no partner, the right table's columns
  are filled with `NULL`.
* **RIGHT JOIN** - the mirror image (SQLite supports it since 3.39; most people just swap the tables and use LEFT).
* **FULL OUTER JOIN** - keep unmatched rows from both sides (SQLite 3.39+, PostgreSQL, Oracle).
* **CROSS JOIN** - every row with every row, no condition.

Table **aliases** keep joins readable: `FROM courses c JOIN teachers t ON t.id = c.teacher_id`. After that you
write `c.title` and `t.full_name`. When two tables both have a column called `id` or `name`, the alias is
compulsory.

## Real-world analogy

A school has a list of courses and a list of teachers. To print a timetable you pair every course with its
teacher by matching the teacher number on the course sheet with the number on the teacher's card.

* The **inner join** timetable only lists courses that already have a teacher. Web Development, still waiting for
  a teacher, is missing - which is dangerous if the principal uses it to count courses.
* The **left join** timetable lists every course; Web Development shows an empty teacher box. The principal
  immediately sees the gap.

## Visual explanation

```text
 courses (left)                   teachers (right)
 +----+---------+------------+    +----+----------------+
 | id | code    | teacher_id |    | id | full_name      |
 +----+---------+------------+    +----+----------------+
 |  9 | CS101   |     6      |--->|  6 | Imran Kabir    |
 | 10 | CS201   |     7      |--->|  7 | Farhana Yasmin |
 | 11 | CS202   |   NULL     |    +----+----------------+
 +----+---------+------------+

 INNER JOIN:  CS101-Imran, CS201-Farhana              (CS202 dropped)
 LEFT JOIN:   CS101-Imran, CS201-Farhana, CS202-NULL  (CS202 kept)

        INNER            LEFT
      (  [##]  )      [####]##)
      A   AB   B      A   AB   B
```

## Code example

```sql dataset=school
-- Every course with its department and (if any) its teacher
SELECT c.code,
       c.title,
       d.name                        AS department,
       COALESCE(t.full_name, '(unassigned)') AS teacher
FROM courses c
JOIN departments d    ON d.id = c.department_id
LEFT JOIN teachers t  ON t.id = c.teacher_id
ORDER BY d.name, c.code;
```

```sql dataset=shop
-- Order lines with the customer and product names, for delivered orders
SELECT o.id AS order_id,
       cu.name AS customer,
       p.name AS product,
       oi.quantity,
       oi.unit_price,
       oi.quantity * oi.unit_price AS line_total
FROM orders o
JOIN customers   cu ON cu.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
JOIN products    p  ON p.id = oi.product_id
WHERE o.status = 'DELIVERED'
ORDER BY o.id, p.name;
```

```sql dataset=shop
-- Every order and its payment, if there is one
SELECT o.id, o.status, pay.method, pay.amount
FROM orders o
LEFT JOIN payments pay ON pay.order_id = o.id
ORDER BY o.id;
```

## Step-by-step walkthrough

1. In the first query, `JOIN departments d` is an inner join - safe, because `department_id` is `NOT NULL` and
   every course has a department.
2. `LEFT JOIN teachers t` keeps CS202 even though its `teacher_id` is `NULL`.
3. `COALESCE(t.full_name, '(unassigned)')` returns the first non-NULL argument, turning the missing teacher into
   readable text. Oracle also has `NVL`.
4. The second query chains four tables. Read it as a path: order -> its customer, order -> its lines,
   line -> its product. Each `ON` follows one foreign key.
5. `oi.unit_price` is used, not `p.price`, because the order must show the price the customer actually paid.
6. The third query shows `NULL` method and amount for orders 4, 9, 15 and 16 - cancelled or brand new orders that
   were never paid. An inner join would have hidden them.

## Common mistakes

* **Forgetting the ON condition** (or joining on the wrong columns). You get a Cartesian product or nonsense pairs.
  Always join a foreign key to the primary key it references.
* **Filtering the outer table in WHERE.** `LEFT JOIN payments p ... WHERE p.method = 'CARD'` removes the unmatched
  rows again. Put the filter in `ON` if you want to keep them: `LEFT JOIN payments p ON p.order_id = o.id AND
  p.method = 'CARD'`.
* **Counting after a one-to-many join.** Joining orders to order_items repeats each order once per line, so
  `COUNT(*)` counts lines, not orders. Use `COUNT(DISTINCT o.id)` - more in the Aggregations module.
* **Ambiguous column names.** `SELECT id FROM orders JOIN payments ...` fails because both tables have `id`.
* **Choosing INNER when the business question says "all".** "List *all* courses and their teachers" means LEFT.

## Mini assignment

In the `hr` dataset:

1. List every employee with their job title and department name. Use LEFT JOIN for the department so Pavel Mia
   (no department) still appears.
2. List every project with the names of the people assigned and their role, ordered by project and hours
   descending.
3. Count how many rows you get from `employees JOIN assignments` and explain why it is more than the number of
   assigned employees.

## Summary

* A join pairs rows from two tables using a condition - usually foreign key = primary key.
* INNER keeps only matches; LEFT keeps every left row and fills the gaps with `NULL`.
* Use aliases, join one foreign key at a time, and use `COALESCE` to present missing values.
* Conditions on the right table of a LEFT JOIN belong in `ON`, not `WHERE`.
* Next: self joins and anti-joins - joining a table to itself and finding rows with *no* match.
