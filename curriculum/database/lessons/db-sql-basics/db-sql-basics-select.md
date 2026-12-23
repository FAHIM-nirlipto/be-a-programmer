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
  - type: output
    question: In the shop dataset, what does this return?
    code: |
      SELECT name FROM customers
      WHERE city <> 'Dhaka'
      ORDER BY joined_on DESC
      LIMIT 1;
    answer: "Jamil Ahmed"
    explanation: Six customers live outside Dhaka. Sorted by joined_on descending, the newest one comes first - Jamil Ahmed from Barishal, who joined on 2025-01-03.
  - type: choice
    question: A product list shows 10 products per page, sorted by name. Which clause returns page 3?
    options:
      - "ORDER BY name LIMIT 3 OFFSET 10"
      - "ORDER BY name LIMIT 10 OFFSET 30"
      - "ORDER BY name LIMIT 10 OFFSET 20"
      - "LIMIT 10 OFFSET 20 (ORDER BY is not needed for paging)"
    answer: 2
    explanation: Page 3 starts after the 20 rows of pages 1 and 2, so skip 20 and return 10. The offset is (page - 1) * page size. Without ORDER BY the pages are not stable - the same product could appear on two pages.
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

## Another worked example

The first examples filtered with simple `AND` conditions. A real shop screen needs three more things: a product
list split into **pages**, a filter that mixes `OR` with `AND`, and a "top 3" sorted by a value that is not stored
in any column. All three use only the clauses you already know.

```sql dataset=shop
-- 1) Page 2 of the catalogue: 5 products per page, cheapest first
SELECT name, price
FROM products
WHERE active = 1
ORDER BY price, name
LIMIT 5 OFFSET 5;

-- 2) Orders that are PAID or SHIPPED and were placed from April 2025 on
SELECT id, customer_id, status, ordered_at
FROM orders
WHERE (status = 'PAID' OR status = 'SHIPPED')
  AND ordered_at >= '2025-04-01'
ORDER BY ordered_at;

-- 3) Where is the most money tied up in stock (outside Books and Stationery)?
SELECT name, stock, price * stock AS stock_value
FROM products
WHERE category_id NOT IN (1, 3)
  AND stock > 0
ORDER BY stock_value DESC, name
LIMIT 3;
```

What is new here:

* **Paging.** `LIMIT 5 OFFSET 5` skips the five cheapest products and returns the next five: Developer T-Shirt
  (550), Python Notebook Guide (720), Learn Java in Steps (850), Wireless Mouse (1200) and Hoodie (1500). The
  second sort column `name` is a *tie-breaker*: if two products cost the same, their order is still fixed, so a
  product can never show up on two pages.
* **Parentheses change the answer.** With the brackets, query 2 returns two orders: 11 (SHIPPED) and 13 (PAID).
  Remove them and `AND` is applied first, so the date filter only limits the SHIPPED orders - order 7, PAID in
  March, slips into the result and you get three rows.
* **ISO text compares like a date.** `ordered_at >= '2025-04-01'` works on the text `2025-05-18 10:50:00`
  because year, month and day are written from biggest to smallest unit.
* **`NOT IN` and sorting by an alias.** `category_id NOT IN (1, 3)` drops Books and Stationery. `stock_value` is
  created in `SELECT`, so it is allowed in `ORDER BY` (which runs later) but would fail in `WHERE`. The result is
  Wireless Mouse (72000.0), Mechanical Keyboard (64800.0), Noise Cancelling Headphones (49000.0).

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

## Try it yourself

Three short drills on the `school` dataset. Write each query in the SQL playground, run it, and compare with the
expected result.

1. **One grade.** List the first names of all students in grade 9, in alphabetical order. *Expected:* 4 rows -
   `Ayesha`, `Farzana`, `Riya`, `Shakib`.
2. **OR inside AND.** Show first name, city and grade of students who live in Sylhet **or** Khulna **and** are in
   grade 9 or higher; highest grade first, then by first name. *Expected:* 4 rows in this order - `Nayeem` (12),
   `Tania` (12), `Karim` (11), `Riya` (9).
3. **Page 2.** Sort all students from youngest to oldest (latest `birth_date` first) and return the **second**
   page when a page holds 3 students. *Expected:* `Fahim`, `Jubayer`, `Nusrat`.

If your result has more rows than expected, read your `WHERE` clause aloud with the words "and" and "or" - a
missing pair of parentheses is the usual reason.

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
