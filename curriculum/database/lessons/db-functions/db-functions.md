---
id: db-functions
title: Built-in and User-Defined Functions
module: db-functions
order: 1
difficulty: intermediate
minutes: 40
language: sql
prerequisites: [db-procedures]
objectives:
  - Use common string, numeric and date functions in SQLite and name their Oracle equivalents.
  - Write a PL/SQL function, call it from SQL and know when to mark it DETERMINISTIC.
  - Explain why wrapping an indexed column in a function in WHERE disables the index, and fix it.
  - Create a function-based index in Oracle and an expression index in SQLite.
challenges: [db-functions-ch-tenure-years, db-functions-ch-deterministic]
quiz:
  - type: output
    question: What does this SQLite query return?
    code: |
      SELECT upper(substr('database', 1, 4)) || '-' || length('oracle');
    answer: "DATA-6"
    explanation: substr takes 4 characters starting at position 1 ('data'), upper makes it 'DATA', length('oracle') is 6.
  - type: choice
    question: What is the main difference between a procedure and a function in PL/SQL?
    options:
      - "A function must RETURN a value and can be called inside a SQL expression; a procedure is called as a statement"
      - "Functions cannot have parameters"
      - "Procedures are faster"
      - "Functions cannot read tables"
    answer: 0
    explanation: A function returns exactly one value through RETURN, which is why it can appear in SELECT or WHERE.
  - type: choice
    question: There is an index on employees(email). Which WHERE clause can use it directly?
    options:
      - "WHERE lower(email) = 'rina@corp.example'"
      - "WHERE email = 'rina@corp.example'"
      - "WHERE substr(email, 1, 4) = 'rina'"
      - "WHERE email || '' = 'rina@corp.example'"
    answer: 1
    explanation: The index stores raw email values. Any function or expression around the column hides those values, unless you create a matching function-based index.
  - type: choice
    question: What does DETERMINISTIC promise Oracle?
    options:
      - "The function never raises errors"
      - "The same inputs always produce the same output, so results may be cached and the function can back an index"
      - "The function runs in parallel"
      - "The function does not need privileges"
    answer: 1
    explanation: Oracle trusts the promise; a function that reads changing tables or SYSDATE must not be declared DETERMINISTIC.
  - type: output
    question: What does this SQLite query return?
    code: |
      SELECT round(2.567, 1), abs(-3), 17 % 5;
    answer: "2.6 | 3 | 2"
    explanation: round to one decimal gives 2.6, abs(-3) is 3, and % is the remainder (17 = 3*5 + 2). Oracle writes the last one as MOD(17, 5).
exercise:
  prompt: >
    Register a Python function `band(salary)` with `create_function` so SQL can call it. It returns `senior` for
    salaries of 150000 or more, `mid` for 80000 or more, otherwise `junior`. The query should print each name with its
    band: `Sajid senior`, `Tushar mid`, `Rakib junior`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp (name TEXT, salary INTEGER)")
    db.executemany("INSERT INTO emp VALUES (?, ?)", [("Sajid", 210000), ("Tushar", 125000), ("Rakib", 65000)])


    def band(salary):
        return "junior"


    db.create_function("band", 1, band, deterministic=True)
    for name, b in db.execute("SELECT name, band(salary) FROM emp ORDER BY salary DESC"):
        print(name, b)
  expectedOutput: |
    Sajid senior
    Tushar mid
    Rakib junior
  hint: Use if / elif / else with the thresholds 150000 and 80000, checking the larger one first.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp (name TEXT, salary INTEGER)")
    db.executemany("INSERT INTO emp VALUES (?, ?)", [("Sajid", 210000), ("Tushar", 125000), ("Rakib", 65000)])


    def band(salary):
        if salary >= 150000:
            return "senior"
        elif salary >= 80000:
            return "mid"
        return "junior"


    db.create_function("band", 1, band, deterministic=True)
    for name, b in db.execute("SELECT name, band(salary) FROM emp ORDER BY salary DESC"):
        print(name, b)
---

## Why it matters

Reports almost never show raw columns. Names are formatted, dates turned into months, amounts rounded, codes
translated into words. **Single-row functions** do that work inside the query, close to the data. When the logic is
specific to your business - a tax rule, a salary band - you write your own **user-defined function** once and every
query can call it. Used carelessly, though, functions are also one of the most common reasons a query that "only
filters by email" suddenly scans a million rows.

## The simple explanation

A function takes values in and gives exactly **one value** back, for every row it is applied to.

| Purpose | SQLite | Oracle |
|---|---|---|
| upper / lower case | `upper(s)`, `lower(s)` | `UPPER`, `LOWER`, `INITCAP` |
| part of a string | `substr(s, start, len)` | `SUBSTR(s, start, len)` |
| length | `length(s)` | `LENGTH(s)` |
| replace / trim | `replace`, `trim` | `REPLACE`, `TRIM`, `LPAD`, `RPAD` |
| round / truncate | `round(x, 1)`, `CAST(x AS INTEGER)` | `ROUND(x, 1)`, `TRUNC(x)` |
| remainder | `a % b` | `MOD(a, b)` |
| today | `date('now')` | `SYSDATE`, `CURRENT_DATE` |
| format a date | `strftime('%Y-%m', d)` | `TO_CHAR(d, 'YYYY-MM')` |
| date arithmetic | `date(d, '+30 days')`, `julianday(a) - julianday(b)` | `d + 30`, `ADD_MONTHS(d, 1)`, `MONTHS_BETWEEN` |
| NULL handling | `coalesce`, `ifnull`, `nullif` | `COALESCE`, `NVL`, `NULLIF` |

A **user-defined function** in Oracle is PL/SQL with a `RETURN` clause:

```sql norun
CREATE OR REPLACE FUNCTION salary_band (p_salary IN NUMBER)
    RETURN VARCHAR2
    DETERMINISTIC
IS
BEGIN
    RETURN CASE
             WHEN p_salary >= 150000 THEN 'senior'
             WHEN p_salary >=  80000 THEN 'mid'
             ELSE 'junior'
           END;
END salary_band;
/

SELECT first_name, salary, salary_band(salary) AS band FROM employees;
```

`DETERMINISTIC` promises that the same input always gives the same output. Oracle may then cache results, and only
deterministic functions can back a function-based index.

## Real-world analogy

A function is like the currency exchange counter at an airport: hand in an amount, get one converted amount back,
the same way for every traveller. A built-in function is the counter the airport already runs; a user-defined
function is a counter you open yourself with your own rate rule. "Deterministic" means your rate board never changes
during the day, so a traveller who asks twice can be answered from memory.

## Visual explanation

```text
 Why a function on an indexed column hurts

 index on email (sorted)            WHERE email = 'rina@corp.example'
 +------------------------+           -> binary search in the index: a few steps
 | arnob@corp.example     |
 | kaniz@corp.example     |         WHERE lower(email) = 'rina@corp.example'
 | rina@corp.example  <---|           -> the index holds email, not lower(email)
 | zahid@corp.example     |           -> compute lower() for EVERY row: full scan
 +------------------------+
                                    Fix: index the expression itself
                                    Oracle: CREATE INDEX ix ON employees (LOWER(email));
                                    SQLite: CREATE INDEX ix ON employees (lower(email));
```

## Code example

Built-in functions on the `hr` dataset - press **Run**:

```sql dataset=hr
SELECT upper(last_name) || ', ' || first_name               AS employee,
       substr(email, 1, instr(email, '@') - 1)              AS username,
       strftime('%Y', hire_date)                            AS hire_year,
       CAST((julianday('2026-01-01') - julianday(hire_date)) / 365.25 AS INTEGER) AS years,
       round(salary / 12.0, 0)                              AS monthly
FROM employees
WHERE department_id = 2
ORDER BY years DESC;
```

The index effect, also runnable. Compare the two plans: the first can `SEARCH` the index, the second must `SCAN`:

```sql dataset=hr
CREATE INDEX ix_emp_hire ON employees (hire_date);

EXPLAIN QUERY PLAN
SELECT first_name FROM employees WHERE hire_date >= '2023-01-01';

EXPLAIN QUERY PLAN
SELECT first_name FROM employees WHERE strftime('%Y', hire_date) >= '2023';
```

A user-defined function in SQLite is registered from the host language. This Python script mirrors the PL/SQL
`salary_band` function:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE employees (first_name TEXT, salary INTEGER)")
db.executemany("INSERT INTO employees VALUES (?, ?)",
               [("Sajid", 210000), ("Tushar", 125000), ("Rakib", 65000)])


def salary_band(salary):
    if salary >= 150000:
        return "senior"
    if salary >= 80000:
        return "mid"
    return "junior"


db.create_function("salary_band", 1, salary_band, deterministic=True)
for row in db.execute("SELECT first_name, salary_band(salary) FROM employees"):
    print(*row)
```

Oracle can also index an expression directly:

```sql norun
CREATE INDEX ix_emp_email_lower ON employees (LOWER(email));
SELECT * FROM employees WHERE LOWER(email) = 'rina@corp.example';   -- now uses the index

-- 12c+: a function defined only for one query
WITH FUNCTION years_between(d1 DATE, d2 DATE) RETURN NUMBER IS
BEGIN RETURN TRUNC(MONTHS_BETWEEN(d2, d1) / 12); END;
SELECT first_name, years_between(hire_date, DATE '2026-01-01') FROM employees
/
```

Practise the Oracle parts on Oracle Database Free (`docker run -p 1521:1521 -e ORACLE_PWD=... container-registry.oracle.com/database/free`, then connect with SQLcl to `FREEPDB1`).

## Step-by-step walkthrough

1. `upper(last_name) || ', ' || first_name` nests a function inside concatenation - functions compose freely.
2. `instr(email, '@')` finds the position of `@`; `substr(..., 1, pos - 1)` cuts the part before it.
3. `strftime('%Y', hire_date)` extracts the year as text; Oracle uses `EXTRACT(YEAR FROM hire_date)`.
4. `julianday` turns dates into day numbers so they can be subtracted; dividing by 365.25 approximates years.
5. `salary / 12.0` forces decimal division; `round(..., 0)` rounds it.
6. The plan for `hire_date >= ...` can use `ix_emp_hire`; the plan for `strftime(...)` cannot, because the index
   stores dates, not years. Rewriting the condition as a range on the raw column fixes it without a new index.
7. `create_function(..., deterministic=True)` tells SQLite the same thing `DETERMINISTIC` tells Oracle.

## Common mistakes

* **Functions on indexed columns in `WHERE`.** `WHERE TRUNC(created_at) = DATE '2025-03-01'` scans. Write `created_at
  >= DATE '2025-03-01' AND created_at < DATE '2025-03-02'`, or add a function-based index.
* **Lying with `DETERMINISTIC`.** A function that reads a table or uses `SYSDATE` can return stale cached answers.
* **Calling a PL/SQL function that runs its own query for every row** of a big result. Each call is a context
  switch plus a query; a join is usually far faster. (12c+ `PRAGMA UDF` and 19c scalar subquery caching help, but do
  not cure it.)
* **Functions with side effects.** A function used in `SELECT` must not insert or update; Oracle raises
  `ORA-14551` if it tries.
* **Assuming function names are portable.** `instr`, `substr`, `length` exist in both; `strftime`, `NVL`,
  `MONTHS_BETWEEN` do not.

## Mini assignment

Write one SQLite query on the `shop` dataset that shows, for each order, the customer's name in upper case, the
order month as `YYYY-MM`, the weekday name (hint: `strftime('%w', ...)` with a `CASE`) and the order total rounded to
the nearest 100. Then check with `EXPLAIN QUERY PLAN` whether a filter `strftime('%Y-%m', ordered_at) = '2025-03'`
can use an index on `ordered_at`, and rewrite it as a range condition that can.

## Summary

* Single-row functions transform values: strings, numbers, dates, NULLs. Names differ between SQLite and Oracle.
* User-defined functions return one value and can be called from SQL; procedures cannot.
* `DETERMINISTIC` is a promise - keep it honest.
* A function around an indexed column usually disables the index; rewrite as a range or index the expression.
* Next: triggers, code that runs automatically when data changes.
