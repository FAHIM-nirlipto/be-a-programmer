---
id: db-sql-basics-select
title: "Reading Data: SELECT, WHERE and ORDER BY"
module: db-sql-basics
order: 1
difficulty: beginner
minutes: 40
language: sql
prerequisites: [db-relational-design]
objectives:
  - Choose columns with SELECT, rename them with AS and compute new ones.
  - Filter rows with WHERE using comparison, AND/OR, IN, BETWEEN and LIKE.
  - Handle missing values correctly with IS NULL and IS NOT NULL.
  - Sort with ORDER BY, remove duplicates with DISTINCT and page with LIMIT/OFFSET.
challenges: [db-sql-basics-ch-dhaka-students, db-sql-basics-ch-out-of-stock, db-sql-basics-ch-recent-hires]
quiz:
  - type: output
    question: In the school dataset, what number does this return?
    code: |
      SELECT COUNT(*) FROM students WHERE city = 'Dhaka';
    answer: "7"
    explanation: Students 1, 3, 7, 8, 12, 15 and 19 live in Dhaka.
  - type: choice
    question: Which WHERE clause finds students who have no email on file?
    options: ["WHERE email = NULL", "WHERE email = ''", "WHERE email IS NULL", "WHERE NOT email"]
    answer: 2
    explanation: NULL means unknown, and any comparison with = NULL is itself unknown, so it never matches. Use IS NULL.
  - type: output
    question: In the shop dataset, what does this return?
    code: |
      SELECT name FROM products
      WHERE price BETWEEN 1000 AND 2000
      ORDER BY price DESC
      LIMIT 1;
    answer: "Desk Lamp"
    explanation: Products priced 1000-2000 are the mouse (1200), hoodie (1500) and desk lamp (1900). Sorted descending, the first one is Desk Lamp.
  - type: choice
    question: What does WHERE status = 'PAID' OR status = 'SHIPPED' AND customer_id = 1 really mean?
    options:
      - "(PAID or SHIPPED) and customer 1"
      - "PAID (any customer) or (SHIPPED and customer 1)"
      - "It is a syntax error"
      - "Only orders that are both PAID and SHIPPED"
    answer: 1
    explanation: AND binds tighter than OR. Add parentheses whenever you mix them - WHERE (status = 'PAID' OR status = 'SHIPPED') AND customer_id = 1.
  - type: output
    question: In the school dataset, how many rows does this return?
    code: |
      SELECT DISTINCT city FROM students;
    answer: "7"
    explanation: "The cities are Dhaka, Chattogram, Sylhet, Khulna, Rajshahi, Barishal and Rangpur - seven distinct values."
---

## Why it matters

Most of the SQL you will write in your career is `SELECT`. Every product listing, every dashboard tile, every
"search orders" screen and every report is a query that picks the right rows and columns and puts them in the
right order. Doing this well in the database - instead of loading every row into Java or Python and filtering
there - is the difference between an API that answers in 5 ms and one that falls over with a million rows.

## The simple explanation

A `SELECT` statement is a sentence with fixed parts. Only `SELECT` is required; the rest are optional but must
appear in this order:

```sql norun
SELECT   columns or expressions      -- what to show
FROM     table                       -- where to look
WHERE    condition                   -- which rows to keep
ORDER BY column [ASC|DESC]           -- how to sort
LIMIT    n OFFSET m;                 -- how many to return
```

The building blocks:

* `SELECT *` returns every column - fine for exploring, bad in application code (it breaks when columns change).
* `SELECT price * 1.15 AS price_with_vat` computes a new column; `AS` gives it a name (an alias).
* `WHERE` keeps rows where the condition is true: `=`, `<>` (or `!=`), `<`, `<=`, `>`, `>=`.
* Combine conditions with `AND`, `OR`, `NOT`. Use parentheses when mixing them.
* `IN ('Dhaka', 'Sylhet')` is a short way to write several `OR`s.
* `BETWEEN 10 AND 20` includes both ends.
* `LIKE 'S%'` matches text patterns: `%` = any number of characters, `_` = exactly one. In SQLite `LIKE` ignores
  case for ASCII letters; in PostgreSQL and Oracle it does not.
* `IS NULL` / `IS NOT NULL` test for missing values.
* `DISTINCT` removes duplicate result rows.
* `ORDER BY a DESC, b` sorts by `a` descending, then by `b` for ties.
* `LIMIT 5 OFFSET 10` skips 10 rows and returns the next 5 (Oracle and the SQL standard write
  `OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY`).

## Real-world analogy

Imagine asking a librarian for help. "Show me the **title and author** (SELECT) of books **in the library**
(FROM) **published after 2015 about databases** (WHERE), **newest first** (ORDER BY), **just the first ten**
(LIMIT)." You never tell the librarian which shelf to walk to first - you describe the result. SQL works the same
way, and the database's *query optimizer* is the librarian deciding the route.

## Visual explanation

The order you **write** a query is not the order the database **evaluates** it:

```text
 written:    SELECT -> FROM -> WHERE -> ORDER BY -> LIMIT
 evaluated:  FROM -> WHERE -> SELECT -> DISTINCT -> ORDER BY -> LIMIT

 FROM students            20 rows
   WHERE grade >= 11       8 rows survive
     SELECT name, grade    keep 2 columns
       ORDER BY grade DESC sort them
         LIMIT 3           3 rows returned
```

That is why a column alias made in `SELECT` cannot be used in `WHERE` (it does not exist yet), but can be used in
`ORDER BY`.

## Code example

```sql dataset=school
-- Senior students (grade 11 or 12) outside Dhaka, oldest first
SELECT first_name || ' ' || last_name AS student,
       city,
       grade,
       birth_date
FROM students
WHERE grade IN (11, 12)
  AND city <> 'Dhaka'
ORDER BY birth_date;
```

```sql dataset=shop
-- Active products under 1000 taka whose name contains "Note", plus a price with 15% VAT
SELECT sku, name, price, ROUND(price * 1.15, 2) AS price_with_vat
FROM products
WHERE active = 1
  AND price < 1000
  AND name LIKE '%note%'
ORDER BY price DESC;
```

```sql dataset=school
-- Who has no email on file? And which cities do our students come from?
SELECT first_name, last_name FROM students WHERE email IS NULL ORDER BY last_name;
SELECT DISTINCT city FROM students ORDER BY city;
```

## Step-by-step walkthrough

1. `first_name || ' ' || last_name` joins text with the `||` operator (standard SQL; also Oracle and PostgreSQL.
   SQL Server uses `+`, MySQL uses `CONCAT`). The alias `student` names the new column.
2. `WHERE grade IN (11, 12) AND city <> 'Dhaka'` keeps rows where *both* conditions are true.
3. `ORDER BY birth_date` works because dates are ISO text (`2007-03-22`), which sorts the same way as the dates
   themselves.
4. In the shop query `ROUND(price * 1.15, 2)` is calculated for every surviving row.
5. `name LIKE '%note%'` finds "Python Notebook Guide" and "Dotted Notebook A5" - SQLite's `LIKE` is
   case-insensitive for ASCII, so `note` matches `Note`.
6. The third example has two statements. The playground shows a table for each one.
7. `DISTINCT` applies to the whole result row; `SELECT DISTINCT city, grade` would return each *pair* once.

## Common mistakes

* **`= NULL`.** It never matches anything. Use `IS NULL`. The same trap applies to `<> NULL`.
* **Mixing AND and OR without parentheses.** `AND` is evaluated first; add brackets and the bug disappears.
* **Using a SELECT alias in WHERE.** `WHERE price_with_vat < 500` fails because `WHERE` runs before `SELECT`.
  Repeat the expression or use a subquery.
* **Expecting order without ORDER BY.** Without it the order is an accident of the storage engine.
* **LIMIT without ORDER BY.** "The top 5" means nothing unless you said what *top* means.
* **Quotes.** Text values use single quotes `'Dhaka'`. Double quotes are for identifiers (column names) in standard
  SQL; SQLite tolerates `"Dhaka"` as text for historic reasons, but Oracle and PostgreSQL will reject it.
* **Case of data.** `WHERE city = 'dhaka'` returns nothing because the stored value is `Dhaka`.

## Mini assignment

Using the `hr` dataset, write one query for each question and check the answers make sense:

1. All employees hired in 2023 or later, newest first (`hire_date >= '2023-01-01'`).
2. Employees whose last name starts with `R`, showing full name and email.
3. Employees with no department (`department_id IS NULL`).
4. The three highest salaries, showing name and salary.
5. Projects that are still running (`end_date IS NULL`), biggest budget first.

## Summary

* `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT` - written in that order, evaluated FROM-WHERE-SELECT-ORDER.
* Filter with comparisons, `AND`/`OR`/`NOT`, `IN`, `BETWEEN`, `LIKE`; test missing values with `IS NULL`.
* `DISTINCT` removes duplicates; `ORDER BY` is the only way to guarantee order.
* Next you will change data with `INSERT`, `UPDATE` and `DELETE`.
