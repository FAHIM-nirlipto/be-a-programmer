---
id: db-joins-self-anti
title: Self Joins and Anti-Joins
module: db-joins
order: 2
difficulty: intermediate
minutes: 40
language: sql
prerequisites: [db-joins-inner-outer]
objectives:
  - Join a table to itself to follow a hierarchy such as employee -> manager.
  - Find rows that have no match using LEFT JOIN ... IS NULL and NOT EXISTS.
  - Explain why NOT IN returns nothing when the subquery contains a NULL.
  - Use semi-joins (EXISTS) to find rows that have at least one match without duplicates.
challenges: [db-joins-ch-earn-more-than-manager, db-joins-ch-customers-without-orders, db-joins-ch-unassigned-employees]
quiz:
  - type: output
    question: In the hr dataset, how many rows does this return?
    code: |
      SELECT e.first_name, m.first_name
      FROM employees e
      JOIN employees m ON m.id = e.manager_id;
    answer: "16"
    explanation: 17 employees, but the CEO (Zahid) has manager_id NULL, so the inner self join drops him.
  - type: output
    question: In the hr dataset, what number does this return?
    code: |
      SELECT COUNT(*) FROM employees
      WHERE id NOT IN (SELECT manager_id FROM employees);
    answer: "0"
    explanation: The subquery contains a NULL (the CEO's manager_id). id NOT IN (1, 2, ..., NULL) is never true - at best unknown - so no row qualifies. This is the NOT IN trap.
  - type: choice
    question: Which query correctly lists shop customers who have never placed an order?
    options:
      - "SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL"
      - "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL"
      - "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status <> 'NEW'"
      - "SELECT c.name FROM customers c, orders o WHERE c.id <> o.customer_id"
    answer: 1
    explanation: The LEFT JOIN keeps customers without orders with o.id NULL; keeping only those rows is the anti-join. The inner join version can never produce a NULL o.id.
  - type: choice
    question: Why use EXISTS instead of JOIN to list customers who have at least one order?
    options:
      - "EXISTS is the only way to compare two tables"
      - "A JOIN repeats a customer once per order; EXISTS returns each customer once"
      - "JOIN does not work with foreign keys"
      - "EXISTS sorts the result"
    answer: 1
    explanation: EXISTS is a semi-join - it only asks whether a match exists, so it never multiplies rows. A JOIN would need DISTINCT.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE p (id INTEGER PRIMARY KEY, city TEXT)")
      db.execute("INSERT INTO p (city) VALUES ('Dhaka'), ('Dhaka'), ('Dhaka'), ('Sylhet')")
      sql = "SELECT COUNT(*) FROM p a JOIN p b ON b.city = a.city AND a.id < b.id"
      print(db.execute(sql).fetchone()[0])
    answer: "3"
    explanation: a.id < b.id keeps each pair once and never pairs a row with itself. Three Dhaka rows give the pairs (1,2), (1,3) and (2,3); the single Sylhet row has no partner.
  - type: choice
    question: "You find products that were never ordered with LEFT JOIN order_items oi ON ... WHERE oi.column IS NULL. Which column is safe to test?"
    options:
      - "Any column of order_items, even one that allows NULL"
      - "oi.product_id, the join column, because a matched row can never have NULL there"
      - "p.id from the products table"
      - "An optional note column of order_items"
    answer: 1
    explanation: The test must be NULL only when there was no match. A matched row always has a value in the join column. An optional column could be NULL on a matched row, and p.id is never NULL at all.
---

## Why it matters

Two questions come up in almost every business and almost every SQL interview: *"who reports to whom?"* and
*"what is missing?"* - customers who never ordered, products never sold, employees not on any project, students
without enrolments. The first needs a **self join**, the second an **anti-join**. Getting the second one wrong
with `NOT IN` is one of the most famous SQL bugs: the query runs, returns nothing, and nobody notices.

## The simple explanation

**Self join.** In the `hr` dataset, `employees.manager_id` points to another row of `employees`. To show each
employee next to their manager, join the table to itself using two different aliases - as if there were two
copies of the table: `e` for the employee and `m` for the manager.

**Semi-join** - "rows of A that have *at least one* match in B". Written with `EXISTS`:

```sql norun
SELECT ... FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

**Anti-join** - "rows of A that have *no* match in B". Two reliable ways:

```sql norun
-- 1. LEFT JOIN and keep the rows where the right side is missing
SELECT c.* FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- 2. NOT EXISTS
SELECT c.* FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

A third way, `WHERE c.id NOT IN (SELECT customer_id FROM orders)`, works only if the subquery can never return
`NULL`. The moment it does, the whole condition becomes *unknown* for every row and the result is empty. Prefer
`NOT EXISTS`; it is also what most optimizers turn into an efficient anti-join plan.

## Real-world analogy

A self join is like an office phone list where each line says "Rakib - reports to: extension 4". To print
"Rakib - reports to Nabila" you look up extension 4 *in the same phone list*. One list, read twice.

An anti-join is a teacher taking attendance: go through the class register (left table) and tick everyone you can
see in the room (right table). The unticked names are the anti-join. `NOT IN` with a `NULL` is like a student in
the room wearing a mask: the teacher cannot be sure about *anyone* being absent, so she marks nobody - technically
cautious, practically useless.

## Visual explanation

```text
 employees (as e)                        employees (as m): the row where m.id = e.manager_id
 +----+---------+------------+
 | id | name    | manager_id |
 +----+---------+------------+
 |  1 | Zahid   |   NULL     |  --->  (no match)
 |  2 | Rumana  |     1      |  --->  1  Zahid
 |  4 | Nabila  |     2      |  --->  2  Rumana
 |  7 | Rakib   |     4      |  --->  4  Nabila
 +----+---------+------------+

 NOT IN with a NULL:   5 NOT IN (1, 2, NULL)
                    =  5<>1 AND 5<>2 AND 5<>NULL
                    =  TRUE AND TRUE AND UNKNOWN  =  UNKNOWN  -> row dropped
```

## Code example

```sql dataset=hr
-- Every employee with their manager (the CEO kept via LEFT JOIN)
SELECT e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       COALESCE(m.first_name || ' ' || m.last_name, '(top)') AS manager,
       m.salary AS manager_salary
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY m.id, e.salary DESC;
```

```sql dataset=hr
-- Anti-join: employees not assigned to any project, two equivalent ways
SELECT e.id, e.first_name, e.last_name
FROM employees e
LEFT JOIN assignments a ON a.employee_id = e.id
WHERE a.employee_id IS NULL
ORDER BY e.id;

SELECT e.id, e.first_name, e.last_name
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM assignments a WHERE a.employee_id = e.id)
ORDER BY e.id;
```

```sql dataset=hr
-- The NOT IN trap: "employees who manage nobody"
SELECT COUNT(*) AS not_in_result
FROM employees WHERE id NOT IN (SELECT manager_id FROM employees);

SELECT COUNT(*) AS not_exists_result
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employees x WHERE x.manager_id = e.id);
```

## Step-by-step walkthrough

1. `FROM employees e LEFT JOIN employees m ON m.id = e.manager_id` - the same table under two aliases. For each
   employee row `e`, find the row `m` whose `id` equals `e.manager_id`.
2. `LEFT JOIN` keeps Zahid, whose `manager_id` is `NULL`; `COALESCE` prints `(top)` for him.
3. With `e.salary` and `m.salary` side by side you can compare an employee with their manager in a `WHERE` - that
   is exactly the "earns more than their manager" interview question.
4. The anti-join queries return the same five people: Zahid, Rumana, Shuvo, Oishee and Pavel. The `LEFT JOIN`
   version tests a column that is `NOT NULL` in the table (`a.employee_id`), so a `NULL` there can only mean
   "no match".
5. The trap query returns **0** because `SELECT manager_id FROM employees` includes Zahid's `NULL`. The
   `NOT EXISTS` version correctly returns **9** employees who manage nobody. The quick fix for `NOT IN` is
   `WHERE manager_id IS NOT NULL` inside the subquery - but `NOT EXISTS` never needs remembering.

## Another worked example

Marketing wants two lists from the shop: every **pair** of customers who live in the same city (for a local
meet-up invitation), and the customers who have **never received a delivery**. The first is a self join on a
non-key column, the second an anti-join with an extra condition.

```sql dataset=shop
-- 1) pairs of customers from the same city, each pair only once
SELECT a.city,
       a.name AS first_customer,
       b.name AS second_customer
FROM customers a
JOIN customers b ON b.city = a.city
                AND a.id < b.id
ORDER BY a.city, a.id, b.id;

-- 2) customers with no DELIVERED order (they may have other orders)
SELECT c.name
FROM customers c
WHERE NOT EXISTS (
    SELECT 1
    FROM orders o
    WHERE o.customer_id = c.id
      AND o.status = 'DELIVERED'
)
ORDER BY c.id;
```

What is new here:

* A self join does not need a hierarchy. Here the two copies are matched on `city`.
* `a.id < b.id` does two jobs: nobody is paired with themselves, and "Arif - Chandni" does not come back a second
  time as "Chandni - Arif". Query 1 returns `7` pairs: one in Chattogram and six among the four Dhaka customers.
* The condition `o.status = 'DELIVERED'` sits **inside** the subquery. It changes the question from "no order at
  all" to "no delivered order".
* Query 2 returns four names: `Chandni Akter`, `Dipu Barua`, `Gulshan Ara` and `Jamil Ahmed`. Only Jamil has no
  order of any kind.

## Common mistakes

* **Using the same alias twice** in a self join - the database cannot tell the two copies apart.
* **Inner self join that drops the root.** The CEO has no manager; use `LEFT JOIN` if the top must appear.
* **`NOT IN` against a nullable column.** Silently returns nothing. Use `NOT EXISTS`.
* **Testing a nullable column in the anti-join.** `LEFT JOIN ... WHERE b.some_optional_col IS NULL` also returns
  rows that matched but have that column empty. Test the join column or the primary key.
* **Writing `<>` to mean "not related"**: `FROM customers c, orders o WHERE c.id <> o.customer_id` pairs every
  customer with every *other* customer's orders - a huge, meaningless result.

## Try it yourself

Three drills, one for each kind of join in this lesson.

1. **Self join.** (`hr`) List the first names of the people who report directly to Rumana. *Expected:* 3 rows -
   Sajid, Nabila and Imtiaz.
2. **Anti-join.** (`school`) Find the codes of the courses that have no enrolment in term `2025-T2`.
   *Expected:* 6 rows - `MATH101`, `MATH301`, `SCI101`, `SCI201`, `SCI202` and `LANG102`.
3. **Semi-join.** (`hr`) Show the departments that have at least one employee hired in 2025 or later, using
   `EXISTS`. *Expected:* 1 row - `Support`.

If drill 2 gives too few rows, check where you put the term condition: it belongs inside the `NOT EXISTS`.

## Mini assignment

1. (`hr`) For each manager, show their name and how many direct reports they have. Use a self join plus
   `GROUP BY` (peek ahead to the Aggregations module if needed).
2. (`shop`) List products that have never been ordered, using `NOT EXISTS`. Then rewrite it with
   `LEFT JOIN ... IS NULL` and confirm both give the Desk Organizer and the Plant Pot.
3. (`school`) Find courses that have at least one ungraded enrolment (`score IS NULL`) using `EXISTS`, so each
   course appears once.

## Summary

* A self join uses two aliases of one table to follow a relationship inside it (employee -> manager).
* Semi-join = `EXISTS`: "has at least one match", no duplicates.
* Anti-join = `LEFT JOIN ... WHERE key IS NULL` or `NOT EXISTS`: "has no match".
* `NOT IN` returns nothing if the list contains `NULL` - prefer `NOT EXISTS`.
* Next: subqueries, the general tool behind `EXISTS` and `IN`.
