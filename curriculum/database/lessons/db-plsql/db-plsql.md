---
id: db-plsql
title: PL/SQL Fundamentals
module: db-plsql
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-oracle-sql]
objectives:
  - Write an anonymous PL/SQL block with DECLARE, BEGIN, EXCEPTION and END.
  - Declare variables with %TYPE and %ROWTYPE so they follow the table definition.
  - Use IF, loops, SELECT INTO and cursor FOR loops to process rows.
  - Handle NO_DATA_FOUND and TOO_MANY_ROWS and print with DBMS_OUTPUT.
challenges: [db-plsql-ch-block-output, db-plsql-ch-exception]
quiz:
  - type: choice
    question: Which section of a PL/SQL block is mandatory?
    options: ["DECLARE", "BEGIN ... END", "EXCEPTION", "All three"]
    answer: 1
    explanation: Only the executable section BEGIN ... END is required. DECLARE and EXCEPTION are optional.
  - type: output
    question: |
      With SET SERVEROUTPUT ON, what does this block print?
    code: |
      DECLARE
        v_total NUMBER := 0;
      BEGIN
        FOR i IN 1 .. 4 LOOP
          v_total := v_total + i;
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('total=' || v_total);
      END;
      /
    answer: "total=10"
    explanation: The numeric FOR loop runs i = 1, 2, 3, 4 and adds them up; the line is printed once after the loop.
  - type: choice
    question: A `SELECT salary INTO v_salary FROM employees WHERE department_id = 2;` matches seven rows. What happens?
    options:
      - "v_salary gets the first salary"
      - "v_salary gets the sum"
      - "The predefined exception TOO_MANY_ROWS is raised"
      - "NO_DATA_FOUND is raised"
    answer: 2
    explanation: SELECT INTO must return exactly one row. Zero rows raises NO_DATA_FOUND, more than one raises TOO_MANY_ROWS.
  - type: choice
    question: Why declare `v_salary employees.salary%TYPE` instead of `v_salary NUMBER(8)`?
    options:
      - "%TYPE is faster"
      - "The variable automatically follows the column's type if the column is changed later"
      - "NUMBER is not allowed in PL/SQL"
      - "%TYPE makes the variable NOT NULL"
    answer: 1
    explanation: Anchored declarations keep code and schema in sync; widening the column does not break the program.
  - type: output
    question: What does this Python analogue print?
    code: |
      rows = [("Rina", 120), ("Sami", 80)]
      for name, salary in rows:
          print(name, "high" if salary > 100 else "normal")
    answer: |
      Rina high
      Sami normal
    explanation: This mirrors a cursor FOR loop with an IF inside it - one line per row.
  - type: output
    question: What does this Python analogue of a nested block print?
    code: |
      salaries = {1: 500}
      for emp_id in [1, 2]:
          try:
              print(salaries[emp_id])
          except KeyError:
              print("missing")
      print("done")
    answer: |
      500
      missing
      done
    explanation: The handler is inside the loop, so a missing row is handled and the loop continues. In PL/SQL you get the same with a nested BEGIN ... EXCEPTION ... END inside the loop.
  - type: choice
    question: A loop processes 100 orders. One order raises an error. You want the other 99 to be processed. Where should the EXCEPTION section be?
    options:
      - "Only at the end of the outer block"
      - "In a nested BEGIN ... EXCEPTION ... END block inside the loop"
      - "In the DECLARE section"
      - "Nowhere; PL/SQL continues automatically"
    answer: 1
    explanation: After an exception, control never returns to the statement that failed. A handler at the end of the outer block therefore ends the loop. A nested block limits the damage to one iteration.
exercise:
  prompt: >
    `get_salary()` imitates PL/SQL's SELECT INTO: it must return one value. For an id that does not exist the
    program crashes. Make it behave like a PL/SQL block with `EXCEPTION WHEN NO_DATA_FOUND`: print
    `not found` for missing ids. Expected output is `Rina 50000`, `not found`, `Sami 42000` on three lines.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER)")
    db.executemany("INSERT INTO emp VALUES (?, ?, ?)", [(1, "Rina", 50000), (2, "Sami", 42000)])


    def get_salary(emp_id):
        row = db.execute("SELECT name, salary FROM emp WHERE id = ?", (emp_id,)).fetchone()
        return row[0], row[1]


    for emp_id in (1, 99, 2):
        name, salary = get_salary(emp_id)
        print(name, salary)
  expectedOutput: |
    Rina 50000
    not found
    Sami 42000
  hint: fetchone() returns None when there is no row. Check for it (or catch the error) and print not found.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER)")
    db.executemany("INSERT INTO emp VALUES (?, ?, ?)", [(1, "Rina", 50000), (2, "Sami", 42000)])


    class NoDataFound(Exception):
        pass


    def get_salary(emp_id):
        row = db.execute("SELECT name, salary FROM emp WHERE id = ?", (emp_id,)).fetchone()
        if row is None:
            raise NoDataFound(emp_id)
        return row[0], row[1]


    for emp_id in (1, 99, 2):
        try:
            name, salary = get_salary(emp_id)
            print(name, salary)
        except NoDataFound:
            print("not found")
---

## Why it matters

SQL answers questions about sets of rows, but real business processes also need *steps*: check a balance, decide,
update two tables, log what happened, react to errors. In Oracle shops that step-by-step logic very often lives
inside the database in **PL/SQL** (Procedural Language extensions to SQL). Payroll runs, end-of-day banking jobs,
billing and data migrations are written in it, and many of those programs are decades old. Reading and writing
PL/SQL is a core skill for an Oracle developer or DBA, and it is a common interview topic.

## The simple explanation

PL/SQL is a programming language - variables, `IF`, loops, functions, exceptions - that runs **inside** the Oracle
server and can use SQL statements directly, without any connection library.

The unit of PL/SQL is the **block**:

```sql norun
DECLARE          -- optional: variables, constants, cursors
  v_count NUMBER := 0;
BEGIN            -- required: the statements
  SELECT COUNT(*) INTO v_count FROM employees;
  DBMS_OUTPUT.PUT_LINE('employees: ' || v_count);
EXCEPTION        -- optional: what to do when something goes wrong
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('error: ' || SQLERRM);
    RAISE;
END;
/
```

A block without a name is an **anonymous block**; you run it once. Give it a name with `CREATE PROCEDURE` or
`CREATE FUNCTION` and it is stored in the database (next lessons). The `/` on its own line tells SQL*Plus or SQLcl
"send the block now". `DBMS_OUTPUT.PUT_LINE` writes to a buffer that the client only shows after `SET
SERVEROUTPUT ON`.

Key building blocks:

* `v_name employees.first_name%TYPE;` - a variable with the **same type as a column**.
* `r_emp employees%ROWTYPE;` - a record with one field per column.
* `SELECT ... INTO v1, v2 FROM ... WHERE ...;` - fetch exactly **one** row into variables.
* `IF ... THEN ... ELSIF ... ELSE ... END IF;` (note: `ELSIF`, not `ELSEIF`).
* `FOR i IN 1 .. 10 LOOP ... END LOOP;`, `WHILE cond LOOP`, and plain `LOOP ... EXIT WHEN cond; END LOOP;`.
* **Cursor FOR loop**: `FOR r IN (SELECT ...) LOOP ... END LOOP;` - opens, fetches and closes for you.

## Real-world analogy

SQL is like telling a warehouse "bring me every box labelled 'Dhaka'". PL/SQL is the warehouse supervisor's
checklist: "for each Dhaka box, check the weight; if it is over 20 kg, put it on the heavy shelf and write it in the
log book; if a box has no label, call me". The supervisor works **inside** the warehouse, so she does not have to
phone the office for every box - that is why PL/SQL avoids network round-trips between application and database.

## Visual explanation

```text
 +--------------------- PL/SQL block ----------------------+
 | DECLARE   v_salary employees.salary%TYPE;               |
 |                                                         |
 | BEGIN     SELECT salary INTO v_salary ... WHERE id = 99 |---+  0 rows
 |           IF v_salary > 100000 THEN ... END IF;         |   |
 |                                                         |   v
 | EXCEPTION WHEN NO_DATA_FOUND THEN ... <-----------------|---+  jump here
 |           WHEN TOO_MANY_ROWS THEN ...                   |
 | END;                                                    |
 +---------------------------------------------------------+
     PL/SQL engine  <---- context switch ---->  SQL engine
```

## Code example

A realistic block for the `hr` schema in Oracle (practise it on Oracle Database Free - see the Oracle SQL lesson for
the Docker command; create the `hr` tables there by running the playground's dataset script with small type changes):

```sql norun
SET SERVEROUTPUT ON

DECLARE
  v_name    employees.first_name%TYPE;
  v_salary  employees.salary%TYPE;
  v_band    VARCHAR2(10);
BEGIN
  -- 1. exactly one row: SELECT INTO
  SELECT first_name, salary
    INTO v_name, v_salary
    FROM employees
   WHERE id = 5;

  IF v_salary >= 150000 THEN
    v_band := 'senior';
  ELSIF v_salary >= 80000 THEN
    v_band := 'mid';
  ELSE
    v_band := 'junior';
  END IF;
  DBMS_OUTPUT.PUT_LINE(v_name || ' is ' || v_band);

  -- 2. many rows: cursor FOR loop
  FOR r IN (SELECT first_name, salary FROM employees WHERE department_id = 3 ORDER BY salary DESC) LOOP
    DBMS_OUTPUT.PUT_LINE('  QA: ' || r.first_name || ' ' || r.salary);
  END LOOP;

  -- 3. a lookup that finds nothing
  SELECT first_name INTO v_name FROM employees WHERE id = 999;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('no such employee');
  WHEN TOO_MANY_ROWS THEN
    DBMS_OUTPUT.PUT_LINE('expected one row, got several');
END;
/
```

Output: `Tushar is mid`, `  QA: Imtiaz 120000`, `  QA: Kaniz 78000`, `no such employee`.

The same logic as a runnable Python + SQLite analogue (Python plays the PL/SQL engine):

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE employees (id INTEGER PRIMARY KEY, first_name TEXT, salary INTEGER, department_id INTEGER)")
db.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", [
    (5, "Tushar", 125000, 2), (9, "Imtiaz", 120000, 3), (10, "Kaniz", 78000, 3)])


def select_into(sql, params):
    rows = db.execute(sql, params).fetchmany(2)
    if not rows:
        raise LookupError("NO_DATA_FOUND")
    if len(rows) > 1:
        raise LookupError("TOO_MANY_ROWS")
    return rows[0]


try:
    name, salary = select_into("SELECT first_name, salary FROM employees WHERE id = ?", (5,))
    band = "senior" if salary >= 150000 else "mid" if salary >= 80000 else "junior"
    print(name, "is", band)
    for first_name, sal in db.execute(
            "SELECT first_name, salary FROM employees WHERE department_id = 3 ORDER BY salary DESC"):
        print("  QA:", first_name, sal)
    select_into("SELECT first_name FROM employees WHERE id = ?", (999,))
except LookupError as e:
    print("handled", e)
```

## Step-by-step walkthrough

1. `SET SERVEROUTPUT ON` is a client command (SQL*Plus/SQLcl), not PL/SQL. Without it `PUT_LINE` output is invisible.
2. `%TYPE` anchors the variables to the columns, so widening `salary` later does not break the block.
3. `SELECT ... INTO` fetches one row. Oracle checks for a second row, which is why it can raise `TOO_MANY_ROWS`.
4. The `IF / ELSIF / ELSE` chain is evaluated top to bottom; the first true branch wins.
5. The cursor FOR loop declares `r` implicitly as a record; `r.first_name` reads a field. Oracle fetches in batches of
   100 behind the scenes, so this is both short and efficient.
6. The lookup for id 999 raises `NO_DATA_FOUND`; control jumps straight to the `EXCEPTION` section and the rest of
   `BEGIN` is skipped.
7. In the Python analogue, `fetchmany(2)` mimics Oracle's "is there more than one row?" check.

## Another worked example

In the first example one error ended the whole block. A nightly job cannot work like that: if one employee record
is bad, the others must still be processed. The PL/SQL answer is a **nested block** inside the loop:

```sql norun
FOR r IN (SELECT id FROM bonus_requests ORDER BY id) LOOP
  BEGIN
    -- work for one row
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      -- note it and let the loop continue
  END;
END LOOP;
```

Here is the whole idea as a runnable analogue, a bonus run where two of the four requests are bad:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE emp (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER)")
db.executemany("INSERT INTO emp VALUES (?, ?, ?)", [(1, "Rina", 60000), (2, "Sami", 0), (3, "Tushar", 90000)])

requests = [(1, 6000), (99, 5000), (2, 3000), (3, 9000)]
done, errors = 0, []

for emp_id, bonus in requests:
    try:                                   # nested BEGIN
        row = db.execute("SELECT name, salary FROM emp WHERE id = ?", (emp_id,)).fetchone()
        if row is None:
            raise LookupError("NO_DATA_FOUND")
        name, salary = row
        percent = bonus * 100 // salary    # fails when salary is 0
        print(f"{name}: bonus {bonus} ({percent}%)")
        done += 1
    except LookupError as e:               # WHEN NO_DATA_FOUND
        errors.append(f"id {emp_id}: {e}")
    except ZeroDivisionError:              # WHEN ZERO_DIVIDE
        errors.append(f"id {emp_id}: ZERO_DIVIDE")

print("processed:", done)
for line in errors:
    print("error:", line)
```

What is new here:

* The `try` is **inside** the loop, so a failure skips only the current request.
* Two different errors get two different handlers. Oracle has the predefined names `NO_DATA_FOUND` and
  `ZERO_DIVIDE` for them.
* Errors are collected and reported at the end instead of being swallowed. In PL/SQL you would insert them into an
  error log table.
* The output is `Rina: bonus 6000 (10%)`, `Tushar: bonus 9000 (10%)`, `processed: 2`, then
  `error: id 99: NO_DATA_FOUND` and `error: id 2: ZERO_DIVIDE`.

## Common mistakes

* **Forgetting `SET SERVEROUTPUT ON`** and concluding the block "did nothing".
* **`SELECT INTO` that can return zero or many rows** without a handler. Every `SELECT INTO` needs a decision: is
  "no row" an error or a normal case?
* **`WHEN OTHERS THEN NULL;`** - swallowing every error hides bugs. If you catch `OTHERS`, log and `RAISE`.
* **Row-by-row processing ("slow by slow")** where one SQL statement would do. `UPDATE employees SET salary = salary *
  1.05 WHERE department_id = 2` beats a loop of single-row updates; for necessary loops use `BULK COLLECT` and `FORALL`.
* **Writing `ELSEIF` or `ELSE IF`.** PL/SQL spells it `ELSIF`.
* **Comparing with `= NULL`.** Same rule as SQL: use `IS NULL`.

## Try it yourself

Three short drills. Write them as PL/SQL on Oracle Database Free, or as Python in the Playground if you have no
Oracle yet.

1. **Counter loop.** Add the numbers 1 to 10 in a `FOR` loop and print `total=...`. *Expected:* `total=55`.
2. **IF chain.** For the salaries 45000, 125000 and 210000, print the band with the same limits as the code example.
   *Expected:* `junior`, `mid`, `senior`.
3. **Survive an error.** Loop over the divisors 2, 0 and 5, print `100 / divisor` for each, and print `skip` for
   the bad one without stopping the loop. *Expected:* `50`, `skip`, `20`.

For drill 3, move the handler outside the loop once and watch what you lose.

## Mini assignment

On Oracle Database Free write an anonymous block that loops over all departments (cursor FOR loop), counts the
employees in each with `SELECT COUNT(*) INTO`, and prints `Engineering: 7` style lines. Departments with zero
employees should print `(empty)`. Then add a deliberate `SELECT INTO` for a department id that does not exist and
handle `NO_DATA_FOUND`. If you cannot run Oracle yet, write the same program in Python with `sqlite3` against the
playground's `hr` tables.

## Summary

* PL/SQL code is organised in blocks: `DECLARE` (optional), `BEGIN ... END` (required), `EXCEPTION` (optional).
* `%TYPE` and `%ROWTYPE` tie variables to the schema.
* `SELECT INTO` needs exactly one row - otherwise `NO_DATA_FOUND` or `TOO_MANY_ROWS`.
* Cursor FOR loops are the simplest way to process many rows; set-based SQL is still faster when it is possible.
* `DBMS_OUTPUT.PUT_LINE` + `SET SERVEROUTPUT ON` for debugging output.
* Next: give blocks a name and parameters - stored procedures.
