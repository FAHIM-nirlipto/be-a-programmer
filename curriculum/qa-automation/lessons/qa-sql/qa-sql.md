---
id: qa-sql
title: "SQL for QA: Verifying Data Behind the Screen"
module: qa-sql
order: 1
difficulty: intermediate
minutes: 50
language: sql
prerequisites: [qa-api-testing]
objectives:
  - Use SELECT, WHERE, JOIN, GROUP BY and HAVING to verify what the application stored.
  - Find data-quality defects - NULLs, duplicates, orphans and broken business rules.
  - Handle NULL correctly with IS NULL, COUNT(column) and COALESCE.
  - Check data from automated tests with Python's sqlite3 and parameterised queries.
challenges: [qa-sql-ch-missing-emails, qa-sql-ch-ungraded-by-term]
projects: [qa-api-test-suite, qa-regression-suite]
quiz:
  - type: choice
    question: Which condition finds students with no email on file?
    options: ["WHERE email = NULL", "WHERE email IS NULL", "WHERE email = ''", "WHERE NOT email"]
    answer: 1
    explanation: Any comparison with NULL using = is unknown (never true). Use IS NULL / IS NOT NULL.
  - type: choice
    question: An enrollments table has 10 rows; 3 have score NULL. What does SELECT COUNT(*), COUNT(score) return?
    options: ["10, 10", "10, 7", "7, 7", "3, 10"]
    answer: 1
    explanation: COUNT(*) counts rows; COUNT(column) counts non-NULL values only.
  - type: output
    question: "Python's sqlite3 runs this. What does it print?"
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE users (email TEXT)")
      db.executemany("INSERT INTO users VALUES (?)", [("a@x.org",), ("b@x.org",), ("a@x.org",)])
      print(db.execute("SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1").fetchall())
    answer: "[('a@x.org', 2)]"
    explanation: GROUP BY collects equal emails; HAVING keeps only groups with more than one row - the duplicates.
    language: python
  - type: choice
    question: After a UI test registers a user, why query the database directly?
    options:
      - "The UI cannot be trusted at all"
      - "To verify what was really stored - correct values, defaults, hashed password, no duplicate rows - which the UI may not show"
      - "Because SQL is faster than clicking"
      - "To delete production data"
    answer: 1
    explanation: The database is the source of truth. A success message on screen does not prove the right data was saved.
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (score INTEGER)")
      db.executemany("INSERT INTO t VALUES (?)", [(80,), (None,), (40,)])
      print(db.execute("SELECT COUNT(*) FROM t WHERE score = NULL").fetchone()[0],
            db.execute("SELECT AVG(score) FROM t").fetchone()[0])
    answer: "0 60.0"
    explanation: "\"= NULL\" matches no row, and AVG ignores the NULL, so it averages only 80 and 40."
    language: python
  - type: choice
    question: You want every course in a report, including courses with no enrollments. Which query shape is correct?
    options:
      - "courses INNER JOIN enrollments, then COUNT(*)"
      - "courses LEFT JOIN enrollments, then COUNT(enrollments.student_id)"
      - "enrollments LEFT JOIN courses, then COUNT(*)"
      - "courses INNER JOIN enrollments with WHERE student_id IS NULL"
    answer: 1
    explanation: LEFT JOIN keeps courses without a match, and counting a column of the right-hand table gives 0 for them. COUNT(*) would give 1.
exercise:
  prompt: >
    Use Python's built-in sqlite3 to check a data rule: every order total must equal the sum of its items. Complete the
    SQL query so it returns the ids of orders whose stored total does not match, then the program prints them.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.executescript("""
    CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER);
    CREATE TABLE items (order_id INTEGER, qty INTEGER, unit_price INTEGER);
    INSERT INTO orders VALUES (1, 300), (2, 450), (3, 100);
    INSERT INTO items VALUES (1, 2, 150), (2, 1, 200), (2, 2, 100), (3, 1, 100);
    """)

    query = """
    SELECT o.id FROM orders o
    -- TODO: join items, group by order, keep orders whose total differs from SUM(qty * unit_price)
    """
    print([row[0] for row in db.execute(query)])
  expectedOutput: "[2]"
  hint: "JOIN items i ON i.order_id = o.id GROUP BY o.id, o.total HAVING o.total <> SUM(i.qty * i.unit_price) ORDER BY o.id"
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.executescript("""
    CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER);
    CREATE TABLE items (order_id INTEGER, qty INTEGER, unit_price INTEGER);
    INSERT INTO orders VALUES (1, 300), (2, 450), (3, 100);
    INSERT INTO items VALUES (1, 2, 150), (2, 1, 200), (2, 2, 100), (3, 1, 100);
    """)

    query = """
    SELECT o.id FROM orders o
    JOIN items i ON i.order_id = o.id
    GROUP BY o.id, o.total
    HAVING o.total <> SUM(i.qty * i.unit_price)
    ORDER BY o.id
    """
    print([row[0] for row in db.execute(query)])
---

## Why it matters

What the screen shows is not always what the system stored. A registration page can say "Success!" while saving the
phone number in the wrong column, creating a duplicate account or leaving a required field empty. Reports can be wrong
because a JOIN drops rows. QA engineers who can write SQL verify the **source of truth** directly, prepare test data,
find data-quality defects, and write much sharper bug reports ("order 2 has total 450 but its items sum to 400").
SQL appears in most QA job descriptions and in many QA interviews.

## The simple explanation

The core statements you need for verification are all `SELECT`s:

```text
 SELECT columns            what to show
 FROM table                where the rows come from
 JOIN other ON condition   combine related tables
 WHERE condition           filter rows (before grouping)
 GROUP BY columns          one result row per group
 HAVING condition          filter groups (after grouping)
 ORDER BY columns          sort - never assume a default order
```

Typical QA questions turn into typical queries:

| QA question | SQL pattern |
|---|---|
| Was the record saved correctly? | `SELECT ... WHERE id = ?` |
| Are required values missing? | `WHERE column IS NULL` |
| Are there duplicates? | `GROUP BY key HAVING COUNT(*) > 1` |
| Are there orphans (children without parents)? | `LEFT JOIN parent ... WHERE parent.id IS NULL` |
| Do totals add up? | `GROUP BY ... HAVING stored_total <> SUM(...)` |
| Does a rule hold? | `WHERE NOT (rule)` - the result should be empty |

**NULL** means "unknown/missing". It needs special care: `= NULL` is never true (use `IS NULL`), `COUNT(column)` skips
NULLs, `AVG` ignores them, and `COALESCE(x, 0)` replaces them. Many reporting bugs are NULL bugs.

Safety rules for testers: verify with `SELECT`; change data only in test environments; and in automation always use
**parameterised queries** (`?` placeholders), never string concatenation.

## Real-world analogy

Checking the database is like checking the bank statement after an online payment instead of trusting the "Payment
successful" page. The page is a message; the statement is the record. A careful accountant does not just read
individual lines - they also check that the sums match, that no transaction appears twice, and that every transfer has
a matching receiver. Those are exactly the duplicate, orphan and total checks above.

## Code example

These queries run against the academy's `school` dataset (students, courses, teachers, enrollments). Press **Run** on
each one.

Students with no email on file (a missing-data check):

```sql dataset=school
SELECT id, first_name, last_name, grade
FROM students
WHERE email IS NULL
ORDER BY id;
```

Duplicate check - should return no rows if emails are unique (NULLs are not grouped as duplicates here):

```sql dataset=school
SELECT email, COUNT(*) AS copies
FROM students
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1;
```

Orphan check - enrollments that point to a student or course that does not exist (should be empty):

```sql dataset=school
SELECT e.student_id, e.course_id, e.term
FROM enrollments e
LEFT JOIN students s ON s.id = e.student_id
LEFT JOIN courses c  ON c.id = e.course_id
WHERE s.id IS NULL OR c.id IS NULL;
```

Graded versus ungraded enrollments per term - note `COUNT(*)` vs `COUNT(score)`:

```sql dataset=school
SELECT term,
       COUNT(*)              AS enrollments,
       COUNT(score)          AS graded,
       COUNT(*) - COUNT(score) AS ungraded,
       ROUND(AVG(score), 1)  AS avg_score
FROM enrollments
GROUP BY term
ORDER BY term;
```

Business rule check - courses with no teacher assigned:

```sql dataset=school
SELECT c.code, c.title, d.name AS department
FROM courses c
JOIN departments d ON d.id = c.department_id
WHERE c.teacher_id IS NULL;
```

## Step-by-step walkthrough

1. The first query uses `IS NULL`. Change it to `= NULL` and run it again: zero rows, even though seven students have no
   email. That silent difference is why NULL handling is a classic interview topic.
2. The duplicate check groups by email and keeps groups larger than one. An empty result is a **pass**.
3. The orphan check uses `LEFT JOIN` so enrollments survive even when the student or course is missing; then
   `IS NULL` on the joined table finds exactly those broken links. Foreign keys should prevent orphans - this verifies it.
4. The per-term report shows `COUNT(*)` counting all rows and `COUNT(score)` only graded ones; their difference is the
   ungraded count, and `AVG` silently ignores the NULLs.
5. The last query is a business-rule check: does every course have a teacher? It returns CS202, which you would report
   (or confirm it is an expected "teacher not yet assigned" state).

## Another worked example

Before a release you do not want to run checks one by one and remember the results. `UNION ALL` stacks several counting
queries into **one health report**, with one row per rule. It runs on the same `school` dataset.

```sql dataset=school
SELECT 'score out of range' AS check_name, COUNT(*) AS violations
FROM enrollments
WHERE NOT (score BETWEEN 0 AND 100)
UNION ALL
SELECT 'ungraded enrollment', COUNT(*)
FROM enrollments
WHERE score IS NULL
UNION ALL
SELECT 'student without email', COUNT(*)
FROM students
WHERE email IS NULL
UNION ALL
SELECT 'course without teacher', COUNT(*)
FROM courses
WHERE teacher_id IS NULL;
```

What is new here:

* `WHERE NOT (rule)` selects the rows that **break** a rule, so 0 means the rule holds.
* `UNION ALL` joins result sets that have the same number of columns. The column names come from the first query.
* The report rows are `score out of range: 0`, `ungraded enrollment: 3`, `student without email: 7` and
  `course without teacher: 1`.
* The NULL trap again: for an ungraded row, `NOT (NULL BETWEEN 0 AND 100)` is unknown, so the first check does not
  count it. Missing values need their own check.

## Common mistakes

* **`= NULL` instead of `IS NULL`.** Always returns nothing.
* **Inner joins in checks.** An inner JOIN hides exactly the orphan rows you are looking for; use `LEFT JOIN`.
* **No ORDER BY in automated checks.** Row order is not guaranteed; tests comparing lists become flaky.
* **WHERE vs HAVING.** Conditions on aggregates (`COUNT(*) > 1`) belong in `HAVING`.
* **Testing on production.** Run read-only queries there only with permission; never `UPDATE` or `DELETE`.
* **String-built SQL in test code.** Use placeholders - test code gets copied into real code more often than you think.

## Try it yourself

Three queries on the `school` dataset.

1. **Find the records.** List the ids of students from `Dhaka` in grade 9, ordered by id.
   *Expected:* `1` and `19`.
2. **Group and filter.** Show each city that has more than 3 students, with the count.
   *Expected:* one row, `Dhaka` with `7`.
3. **Find weak averages.** Join `courses` and `enrollments` and list the course codes whose average score is below 70,
   ordered by code. *Expected:* `MATH101`, `MATH201`, `SCI202`.

Before you trust a check that returns nothing, break it on purpose and make sure it can return something.

## Mini assignment

Using the `shop` dataset, write five data-quality checks and record whether each passes: (1) active products with
negative or zero stock; (2) orders with no order items; (3) payments whose amount differs from their order's item total;
(4) customers with duplicate emails; (5) orders marked `DELIVERED` with no payment. For any check that returns rows,
write a bug report title for it.

## Summary

* Verify the source of truth: the database, not only the screen.
* Use `IS NULL`, `COUNT(column)` and `COALESCE` deliberately - NULLs cause many reporting bugs.
* Learn the check patterns: missing values, duplicates (`GROUP BY ... HAVING`), orphans (`LEFT JOIN ... IS NULL`),
  totals and business rules.
* An empty result usually means the check passed.
* Automate checks with parameterised queries and stable ordering.
