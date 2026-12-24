---
id: db-views-ctes
title: Views and Common Table Expressions
module: db-views-ctes
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-subqueries]
objectives:
  - Create a view, query it like a table, and say what is stored and what is not.
  - Decide between a view, a CTE, a derived table and a materialised view.
  - Read and write a recursive CTE with an anchor part and a recursive part.
  - Walk a hierarchy downwards and upwards, and make sure that the recursion ends.
challenges: [db-views-ctes-ch-team-tree, db-views-ctes-ch-read-the-loop]
quiz:
  - type: choice
    question: What does the database store when you run `CREATE VIEW paid_orders AS SELECT ...`?
    options:
      - "A copy of the rows, refreshed every night"
      - "The text of the query; the rows are read from the tables each time you use the view"
      - "A copy of the rows that is updated by a trigger"
      - "Nothing; the view disappears at the end of the query"
    answer: 1
    explanation: An ordinary view is a saved query with a name. That is why it always shows current data. The database keeps rows only for a materialised view.
  - type: choice
    question: Two reports and one mobile screen need the same definition of "revenue per order". Where should it live?
    options:
      - "In a CTE that is copied into all three queries"
      - "In a view, so that the rule is written once"
      - "In the application code of the mobile screen"
      - "In a temporary table created by the first report"
    answer: 1
    explanation: A CTE lives only inside its own statement. A view can be used by everyone, and if the rule changes, it changes in one place.
  - type: choice
    question: "What is the job of the first SELECT in a recursive CTE, the one before UNION ALL?"
    options:
      - "It delivers the starting rows and runs exactly once"
      - "It decides when the recursion stops"
      - "It runs once for every level"
      - "It sorts the final result"
    answer: 0
    explanation: This is the anchor. The second SELECT then runs again and again on the rows found in the previous round.
  - type: choice
    question: "How many rows does this return? `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 2 FROM n WHERE x < 7) SELECT x FROM n;`"
    options:
      - "3 rows - 1, 3, 5"
      - "4 rows - 1, 3, 5, 7"
      - "5 rows - 1, 3, 5, 7, 9"
      - "7 rows - 1 to 7"
    answer: 1
    explanation: The condition is tested on the old value. From 5 we still go on to 7; from 7 there is no next step because 7 < 7 is false.
  - type: choice
    question: A category table contains a mistake - A is the parent of B, and B is the parent of A. What happens in a recursive CTE with UNION ALL and no other protection?
    options:
      - "The database notices the circle and returns an error at once"
      - "It returns A and B once each"
      - "It keeps producing rows until a limit or the memory is reached"
      - "It returns no rows"
    answer: 2
    explanation: UNION ALL keeps every row, so there is always a next round. Limit the depth, remember the visited ids in a path, or use UNION when the rows would really be identical.
  - type: choice
    question: "Why does this fail in most databases? `CREATE VIEW v AS SELECT ...;` and then `UPDATE v SET revenue = 0;` where revenue is `SUM(quantity * unit_price)`"
    options:
      - "Views can never be updated in any database"
      - "One row of the view is made from many table rows, so the database cannot know what to change"
      - "The view must be dropped before an UPDATE"
      - "SUM is only allowed in a CTE"
    answer: 1
    explanation: Many systems allow updates through a simple view of one table. Behind an aggregate there is no single row to change. SQLite views are always read-only.
  - type: choice
    question: A dashboard reads a view over 40 million rows, takes 50 seconds, and may be one hour old. What fits best?
    options:
      - "A second view on top of the first one"
      - "Renaming the view"
      - "A materialised view or summary table that is refreshed every hour"
      - "Replacing the view with the same query as a CTE"
    answer: 2
    explanation: A view or CTE does not make the work smaller, it only gives it a name. Storing the result does, and the price is that the data is slightly old.
---

## Why it matters

In the last lesson you put a query inside a query. That works until the same twelve lines appear in five reports and
somebody corrects a rule in only four of them. The next month two managers bring different revenue figures to one
meeting. Naming a query solves this: a **view** for everybody, a **common table expression** (CTE) for one statement.

There is also a question that no fixed number of joins can answer: "everyone below this manager, however many levels
there are". Categories, comments, folders and parts lists all have this shape. A **recursive** CTE answers it in about
ten lines.

## The simple explanation

A **view** is a saved `SELECT` with a name. You query it like a table, but it holds no rows. Each time you use it, the
database runs the query on the current data.

```sql norun
CREATE VIEW active_products AS
SELECT id, name, price FROM products WHERE active = 1;

SELECT * FROM active_products WHERE price < 500;
DROP VIEW active_products;
```

Views are used for three reasons: one definition for a business rule, a simple face for a complicated join, and
protection. A user can be allowed to read a view without the salary column, but not the table behind it.

How the relatives differ:

| Tool | Lives | Rows stored? | Use it when |
|---|---|---|---|
| derived table `FROM (...) t` | in one place of one query | no | small, used once |
| CTE `WITH t AS (...)` | in one statement | usually no | steps, used twice, recursion |
| view | in the database, for everyone | no | many queries share a rule |
| materialised view | in the database | **yes**, until the next refresh | slow query, slightly old data is fine |

PostgreSQL and Oracle have materialised views. In SQLite you create an ordinary summary table yourself.

A **recursive CTE** has two halves joined by `UNION ALL`:

1. the **anchor** - an ordinary `SELECT` that delivers the first rows;
2. the **recursive part** - a `SELECT` that reads from the CTE itself. It sees only the rows of the previous round.

The database repeats part 2 until a round produces no new rows. All rounds together are the result.

## Real-world analogy

A view is a window in the wall of a storeroom. It shows one shelf, well arranged, and whoever looks through it sees
what is there at this moment. A materialised view is a photograph of that shelf: quick to look at, but from this
morning.

Recursion is how news of a wedding spreads in a big family. You phone your parents (the anchor). Each person who has
just heard the news phones their own children. In every round only the new people make calls, and it ends when nobody
in the last round has anyone left to tell.

## Visual explanation

```text
 WITH RECURSIVE team AS ( anchor  UNION ALL  recursive part )

 round 0  anchor             Rumana
                                |  who has manager_id = Rumana?
 round 1                     Sajid   Nabila   Imtiaz
                                |        |       |
 round 2      Tushar Mehjabin Pavel  Rakib Sharmin  Kaniz
                                |
 round 3                     (no rows)  -> stop

 result = round 0 + round 1 + round 2 = 1 + 3 + 6 = 10 rows
```

## Code example

First a view that fixes one rule: what is an order worth? Then two different questions use it.

```sql dataset=shop
CREATE VIEW order_values AS
SELECT o.id AS order_id, o.customer_id, o.status, o.ordered_at,
       SUM(oi.quantity * oi.unit_price) AS value
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED'
GROUP BY o.id, o.customer_id, o.status, o.ordered_at;

-- the three biggest orders
SELECT v.order_id, c.name, v.value
FROM order_values v
JOIN customers c ON c.id = v.customer_id
ORDER BY v.value DESC
LIMIT 3;

-- the view always shows current data
SELECT value FROM order_values WHERE order_id = 9;
UPDATE order_items SET quantity = 2 WHERE order_id = 9;
SELECT value FROM order_values WHERE order_id = 9;
```

And now everyone who works under Rumana (employee 2), directly or not:

```sql dataset=hr
WITH RECURSIVE team AS (
    SELECT id, first_name, manager_id, 0 AS level, first_name AS path
    FROM employees
    WHERE id = 2

    UNION ALL

    SELECT e.id, e.first_name, e.manager_id, t.level + 1, t.path || ' > ' || e.first_name
    FROM employees e
    JOIN team t ON e.manager_id = t.id
)
SELECT level, first_name, path
FROM team
ORDER BY path;
```

## Step-by-step walkthrough

1. `CREATE VIEW` runs nothing yet. It saves the query under the name `order_values`. Cancelled orders are excluded
   there, so no report can forget the rule.
2. The first question joins the view to `customers` as if it were a table. It returns orders 10, 12 and 3 with the values
   `9500.0`, `6250.0` and `5200.0`.
3. Order 9 is worth `1900.0`. After the `UPDATE` on the table, the same query returns `3800.0`. Nobody refreshed the
   view; there was nothing to refresh.
4. In the second query the anchor selects one row, Rumana, with `level` 0.
5. The recursive part joins `employees` to `team`: "whose manager is in the previous round?" It adds 1 to the level and
   extends the path. The columns must agree with the anchor in number and order.
6. Round 1 finds Sajid, Nabila and Imtiaz. Round 2 finds six people. Round 3 finds nobody, so the recursion ends with 10
   rows.
7. `ORDER BY path` prints each person below their manager, for example `Rumana > Sajid > Tushar`. Without the final
   `ORDER BY`, the order of rows is not guaranteed, in recursive queries as everywhere.

The keyword differs a little between products. SQLite, PostgreSQL and MySQL write `WITH RECURSIVE`; Oracle and SQL Server
write only `WITH`, and Oracle needs the column list after the name. Oracle also has the older `CONNECT BY` syntax.

## Another worked example

A recursive CTE can also produce rows that exist nowhere. A chart of book sales per month needs a zero for the months
without sales, but a `GROUP BY` can only return months that occur in the data.

```sql dataset=shop
WITH RECURSIVE months(month_start) AS (
    SELECT '2025-01-01'
    UNION ALL
    SELECT date(month_start, '+1 month') FROM months WHERE month_start < '2025-08-01'
),
book_sales AS (
    SELECT date(o.ordered_at, 'start of month') AS month_start, SUM(oi.quantity) AS sold
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN products p ON p.id = oi.product_id
    WHERE p.category_id = 1 AND o.status <> 'CANCELLED'
    GROUP BY date(o.ordered_at, 'start of month')
)
SELECT strftime('%Y-%m', m.month_start) AS month, COALESCE(b.sold, 0) AS books
FROM months m
LEFT JOIN book_sales b ON b.month_start = m.month_start
ORDER BY m.month_start;
```

What is new here:

* `months` reads from no table at all. The anchor is one date, and each round adds a month. The `WHERE` in the recursive
  part is the emergency brake: without it the calendar would go on for ever.
* The condition tests the **old** value. From July (`< '2025-08-01'`) it still makes August; from August it stops. That
  gives 8 rows.
* One `WITH` may hold a recursive and an ordinary CTE, separated by a comma. The keyword `RECURSIVE` stands once, at the
  beginning.
* The `LEFT JOIN` starts from the complete calendar, and `COALESCE` turns the missing months into `0`. The result is
  `1, 0, 2, 2, 0, 1, 0, 0` from January to August.

## Common mistakes

* **Believing that a view makes a query faster.** It is the same work under a shorter name. Measure it as you would
  measure the query inside.
* **Views on views on views.** Four levels deep, nobody knows any more which tables are read. Two levels are plenty.
* **`SELECT *` in a view.** When a column is added to the table later, views behave differently from product to product.
  Name the columns.
* **No end condition.** A circle in the data (A is under B, B is under A) or a missing `WHERE` gives endless rows. Add
  `WHERE level < 20` as a safety limit, or refuse ids that are already in the path.
* **Joining the wrong way round.** `e.manager_id = t.id` walks **down** to the team. `e.id = t.manager_id` walks **up** to
  the bosses. If you get a single row, you probably have the wrong direction.
* **Giving a view rights to too much.** A view protects data only if the user has no right to read the table directly.

## Try it yourself

Three short drills. Write each query in the SQL playground and compare with the expected result.

1. **A safe view.** (`hr`) Create a view `staff_public` with id, full name and hire date, but no salary. Then count the rows
   of the view that were hired in 2023 or later. *Expected:* `5`.
2. **Up the ladder.** (`hr`) Start at Tushar (id 5) and walk up to the CEO. Show the first names in order of level.
   *Expected:* `Tushar`, `Sajid`, `Rumana`, `Zahid`.
3. **A times table.** Without any table, produce the numbers 7, 14, 21 ... 70 with a recursive CTE. *Expected:* 10 rows, the
   last one `70`.

If a recursive query seems to hang, stop it, put `LIMIT 20` at the end and look at the first rows.

## Mini assignment

On the `hr` dataset, build a small "management report". First create a view that shows each employee with job title and
department name (use `LEFT JOIN`, because Pavel has no department). Then write a recursive CTE that returns, for **every**
manager, all people below them at any level: start with each employee as their own root and carry `root_id` through the
rounds. Finally count the people and add up the salaries for each root. Check your result for Rumana by hand: 9 people.
Write two sentences on which part you would keep as a view and which only as a CTE.

## Summary

* A view is a named, stored query. It holds no rows and always shows current data.
* A CTE gives a name to a step inside one statement; a materialised view stores the rows and must be refreshed.
* A recursive CTE is an anchor, `UNION ALL`, and a part that reads the previous round.
* `e.manager_id = t.id` goes down a tree, `e.id = t.manager_id` goes up.
* Every recursion needs an end: no more children, a `WHERE` condition or a limit on the level.
* Next: **aggregations**, where `GROUP BY` and `HAVING` get their full explanation.
