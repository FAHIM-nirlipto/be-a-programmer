---
id: db-triggers
title: Triggers
module: db-triggers
order: 1
difficulty: intermediate
minutes: 40
language: sql
prerequisites: [db-functions]
objectives:
  - Write BEFORE and AFTER row triggers that use OLD and NEW values.
  - Build an audit trail and a validation rule with triggers in SQLite.
  - Explain Oracle row vs statement triggers, the mutating-table error and compound triggers.
  - Decide when a trigger is the wrong tool.
challenges: [db-triggers-ch-salary-audit, db-triggers-ch-before-after]
quiz:
  - type: choice
    question: In an UPDATE trigger, what is OLD.salary?
    options: ["The value after the update", "The value before the update", "The average salary", "Always NULL"]
    answer: 1
    explanation: OLD holds the row as it was, NEW holds the row as it will be (or is, in an AFTER trigger). Oracle writes them :OLD and :NEW in the body.
  - type: choice
    question: Which trigger timing is the right place to reject an invalid row before it is written?
    options: ["AFTER", "BEFORE", "INSTEAD OF on a table", "Any timing, it does not matter"]
    answer: 1
    explanation: A BEFORE trigger runs before the change is applied, so it can stop it (RAISE(ABORT) in SQLite, RAISE_APPLICATION_ERROR in Oracle) or adjust NEW values in Oracle.
  - type: output
    question: |
      An AFTER UPDATE ... FOR EACH ROW trigger inserts one audit row per update. How many audit rows exist after this statement on the hr dataset?
    code: |
      UPDATE employees SET salary = salary + 1000 WHERE department_id = 3;
    answer: "2"
    explanation: Department 3 (Quality Assurance) has two employees, so a row-level trigger fires twice.
  - type: choice
    question: What causes Oracle's ORA-04091 "table is mutating" error?
    options:
      - "A row-level trigger queries or changes the same table that fired it"
      - "A trigger has a syntax error"
      - "The table has no primary key"
      - "Two sessions update the same row"
    answer: 0
    explanation: During a row-level trigger the table is mid-change, so Oracle refuses reads of it to avoid inconsistent results. A compound trigger or a statement-level trigger is the usual fix.
  - type: output
    question: |
      An AFTER UPDATE OF salary row trigger with WHEN NEW.salary <> OLD.salary writes one log row. How many log rows do these two statements on the hr dataset create in total?
    code: |
      UPDATE employees SET salary = salary WHERE department_id = 3;
      UPDATE employees SET salary = salary + 1 WHERE id = 1;
    answer: "1"
    explanation: The first statement touches two rows but changes no value, so the WHEN condition is false for both. Only the second statement logs a row.
  - type: choice
    question: "Your rule is: price must never be negative. What is the best way to enforce it?"
    options:
      - "A CHECK constraint on the column"
      - "An AFTER trigger that deletes bad rows"
      - "A rule in the frontend only"
      - "A nightly job that fixes negative prices"
    answer: 0
    explanation: A constraint is declarative, visible in the schema, cheap, and cannot be forgotten. Use a trigger only for rules a constraint cannot express.
exercise:
  prompt: >
    Add a BEFORE UPDATE trigger named `trg_no_negative_stock` on `products` that aborts with the message
    `stock cannot go negative` when NEW.stock < 0. The program must then print `blocked: stock cannot go negative`
    followed by `stock 3`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, stock INTEGER)")
    db.execute("INSERT INTO products VALUES (1, 'USB-C Hub', 3)")
    # TODO: create the trigger here

    try:
        db.execute("UPDATE products SET stock = stock - 5 WHERE id = 1")
        print("updated")
    except sqlite3.IntegrityError as e:
        print("blocked:", e)
    print("stock", db.execute("SELECT stock FROM products WHERE id = 1").fetchone()[0])
  expectedOutput: |
    blocked: stock cannot go negative
    stock 3
  hint: "CREATE TRIGGER ... BEFORE UPDATE OF stock ON products FOR EACH ROW WHEN NEW.stock < 0 BEGIN SELECT RAISE(ABORT, '...'); END"
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, stock INTEGER)")
    db.execute("INSERT INTO products VALUES (1, 'USB-C Hub', 3)")
    db.execute("""
        CREATE TRIGGER trg_no_negative_stock
        BEFORE UPDATE OF stock ON products
        FOR EACH ROW
        WHEN NEW.stock < 0
        BEGIN
            SELECT RAISE(ABORT, 'stock cannot go negative');
        END
    """)

    try:
        db.execute("UPDATE products SET stock = stock - 5 WHERE id = 1")
        print("updated")
    except sqlite3.IntegrityError as e:
        print("blocked:", e)
    print("stock", db.execute("SELECT stock FROM products WHERE id = 1").fetchone()[0])
---

## Why it matters

Some rules must hold no matter which program touches the data: "every salary change is logged", "stock never goes
negative", "the `updated_at` column is always current". If you rely on every application, script and DBA
remembering the rule, one of them eventually will not. A **trigger** is code the database runs automatically when a
table changes, so the rule is enforced in one place. Triggers are also famous for causing confusing bugs and slow
bulk loads, so a professional knows both how to write them and when to say no.

## The simple explanation

A trigger is "when **event** happens on **table**, at **timing**, run **this code**":

* **Event**: `INSERT`, `UPDATE` (optionally `UPDATE OF column`), or `DELETE`.
* **Timing**: `BEFORE` the change (can block it) or `AFTER` the change (sees the result). `INSTEAD OF` exists for
  views.
* **Level**: `FOR EACH ROW` fires once per affected row. Oracle also has **statement-level** triggers that fire once
  per statement, however many rows it touched. SQLite supports only row-level triggers.
* **OLD / NEW**: inside a row trigger, `OLD` is the row before the change and `NEW` the row after it. `INSERT` has
  only `NEW`, `DELETE` only `OLD`.
* **WHEN**: an optional condition that decides whether the trigger body runs at all.

## Real-world analogy

A trigger is the motion sensor on a shop's back door. Nobody has to remember to switch on the camera - opening the
door (the event) automatically starts the recording (an AFTER trigger writing an audit row). A BEFORE trigger is the
lock that refuses to open outside business hours. Useful - but if the sensor also phones the owner, turns on all
the lights and orders more stock every time a cleaner walks through, the building becomes impossible to understand.
That is what happens with too many triggers.

## Visual explanation

```text
 UPDATE employees SET salary = salary + 5000 WHERE id IN (7, 8);

           for row id=7                       for row id=8
   +----------------------------+     +----------------------------+
   | BEFORE row trigger         |     | BEFORE row trigger         |
   |   check NEW.salary         |     |   check NEW.salary         |
   |   (can RAISE -> abort all) |     |                            |
   +-------------+--------------+     +-------------+--------------+
                 v                                  v
          row is written                     row is written
                 v                                  v
   +----------------------------+     +----------------------------+
   | AFTER row trigger          |     | AFTER row trigger          |
   |   INSERT INTO audit(OLD,NEW)|    |   INSERT INTO audit(OLD,NEW)|
   +----------------------------+     +----------------------------+
   Oracle only: one AFTER STATEMENT trigger fires once at the very end
```

## Code example

An audit trigger and a validation trigger on the `hr` dataset. Press **Run**:

```sql dataset=hr
CREATE TABLE salary_log (
    employee_id INTEGER,
    old_salary  INTEGER,
    new_salary  INTEGER,
    changed_at  TEXT DEFAULT (datetime('now'))
);

-- 1. AFTER trigger: audit every real salary change
CREATE TRIGGER trg_salary_log
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN NEW.salary <> OLD.salary
BEGIN
    INSERT INTO salary_log (employee_id, old_salary, new_salary)
    VALUES (NEW.id, OLD.salary, NEW.salary);
END;

-- 2. BEFORE trigger: salary must stay inside the job's band
CREATE TRIGGER trg_salary_band
BEFORE UPDATE OF salary ON employees
FOR EACH ROW
WHEN NEW.salary > (SELECT max_salary FROM jobs WHERE id = NEW.job_id)
BEGIN
    SELECT RAISE(ABORT, 'salary above the maximum for this job');
END;

UPDATE employees SET salary = salary + 5000 WHERE department_id = 3;

SELECT employee_id, old_salary, new_salary FROM salary_log ORDER BY employee_id;
```

Now try `UPDATE employees SET salary = 999999 WHERE id = 7;` in the playground: the BEFORE trigger aborts the whole
statement with `salary above the maximum for this job` and nothing is changed or logged.

The Oracle versions (19c/23ai) use `:NEW` and `:OLD` with a colon in the body, and can also change `:NEW` in a
BEFORE trigger:

```sql norun
CREATE OR REPLACE TRIGGER trg_emp_bi
BEFORE INSERT OR UPDATE ON employees
FOR EACH ROW
BEGIN
    :NEW.email := LOWER(TRIM(:NEW.email));          -- normalise before writing
    IF :NEW.salary <= 0 THEN
        RAISE_APPLICATION_ERROR(-20020, 'Salary must be positive');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_salary_audit
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN (NEW.salary <> OLD.salary)                     -- no colons in the WHEN clause
BEGIN
    INSERT INTO salary_audit (employee_id, old_salary, new_salary, changed_by, changed_at)
    VALUES (:NEW.id, :OLD.salary, :NEW.salary, SYS_CONTEXT('USERENV', 'SESSION_USER'), SYSTIMESTAMP);
END;
/
```

A row trigger that reads its own table, for example to check "a department may not exceed its salary budget",
fails with **ORA-04091: table EMPLOYEES is mutating**. The standard fix is a **compound trigger**, which collects
row data and checks it once after the statement:

```sql norun
CREATE OR REPLACE TRIGGER trg_dept_budget
FOR UPDATE OF salary ON employees
COMPOUND TRIGGER
    TYPE t_ids IS TABLE OF employees.department_id%TYPE;
    g_depts t_ids := t_ids();

    AFTER EACH ROW IS
    BEGIN
        g_depts.EXTEND; g_depts(g_depts.LAST) := :NEW.department_id;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
        v_total NUMBER;
    BEGIN
        FOR i IN 1 .. g_depts.COUNT LOOP
            SELECT SUM(salary) INTO v_total FROM employees WHERE department_id = g_depts(i);
            IF v_total > 2000000 THEN
                RAISE_APPLICATION_ERROR(-20021, 'Department ' || g_depts(i) || ' over budget');
            END IF;
        END LOOP;
    END AFTER STATEMENT;
END trg_dept_budget;
/
```

Practise the Oracle versions on Oracle Database Free (Docker image `container-registry.oracle.com/database/free` or
`gvenzl/oracle-free`, connected with SQLcl or SQL Developer).

## Step-by-step walkthrough

1. `salary_log` gets a `changed_at` default, so the trigger does not have to fill it.
2. `AFTER UPDATE OF salary` fires only for updates that set the `salary` column, not when someone changes an email.
3. `WHEN NEW.salary <> OLD.salary` skips no-op updates, keeping the log meaningful.
4. The BEFORE trigger looks up the job's `max_salary` with a sub-query. In SQLite this is allowed; in Oracle,
   reading `jobs` is fine, but reading `employees` itself would be the mutating-table case.
5. `RAISE(ABORT, msg)` cancels the current statement and undoes any rows it already changed, including those changed
   by earlier trigger runs in the same statement.
6. The update of department 3 touches two rows, so the AFTER trigger fires twice and the final `SELECT` shows two
   log rows.

## Another worked example

The first example logged changes and blocked a bad value by aborting the statement. This one protects rows from
**deletion**, and it does so quietly: `RAISE(IGNORE)` skips only the protected row and lets the rest of the
statement continue. It also keeps a price history.

```sql dataset=shop
CREATE TABLE price_history (product_id INTEGER, old_price REAL, new_price REAL);

CREATE TRIGGER trg_price_history
AFTER UPDATE OF price ON products
FOR EACH ROW
WHEN NEW.price <> OLD.price
BEGIN
    INSERT INTO price_history VALUES (OLD.id, OLD.price, NEW.price);
END;

CREATE TRIGGER trg_keep_delivered
BEFORE DELETE ON orders
FOR EACH ROW
WHEN OLD.status = 'DELIVERED'
BEGIN
    SELECT RAISE(IGNORE);
END;

UPDATE products SET price = price + 50 WHERE category_id = 1;

-- clear the items and payments first, then try to delete customer 1's orders
DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 1 AND status <> 'DELIVERED');
DELETE FROM payments    WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 1 AND status <> 'DELIVERED');
DELETE FROM orders WHERE customer_id = 1;

SELECT * FROM price_history ORDER BY product_id;
SELECT id, status FROM orders WHERE customer_id = 1 ORDER BY id;
```

What is new here:

* A `DELETE` trigger has only `OLD`; there is no new row.
* `RAISE(IGNORE)` abandons the change for this one row without an error. `RAISE(ABORT, ...)` would have undone the
  whole statement.
* The price history gets 3 rows, one per book: `850 -> 900`, `720 -> 770` and `450 -> 500`.
* Customer 1 had orders 1, 3, 8 and 16. Only order 16 (`NEW`) is deleted; 1, 3 and 8 stay because they were
  delivered.
* Silent skipping can surprise the person who ran the `DELETE`. When the caller should know, prefer `ABORT` with a
  clear message.

## Common mistakes

* **Business workflows in triggers.** Sending emails, calling other systems or cascading updates across five
  tables from triggers creates "spooky action": a simple `UPDATE` does things nobody can see in the code. Keep
  triggers for auditing, derived columns and simple invariants.
* **Using a trigger where a constraint works.** `CHECK (stock >= 0)` is simpler, faster and visible in the schema.
* **Forgetting bulk loads.** A row trigger fires a million times for a million-row load. Oracle DBAs often disable
  triggers for controlled migrations (`ALTER TRIGGER ... DISABLE`) - and must remember to re-enable them.
* **Mutating-table errors in Oracle** from querying the triggering table in a row trigger. Use a compound trigger.
* **Recursion.** A trigger updating its own table can fire itself again. SQLite disables recursive triggers by
  default; Oracle limits the depth but it is still a design smell.
* **Writing `:NEW` in the WHEN clause in Oracle** - the WHEN clause uses `NEW` without the colon.

## Try it yourself

Three short drills on the `hr` dataset in the SQL Playground.

1. **Log new hires.** Create a table `hire_log(name TEXT)` and an AFTER INSERT trigger on `departments` that stores
   the new name. Insert the department `(7, 'Legal', 'Dhaka')`. *Expected:* one row, `Legal`.
2. **Block a delete.** Add a BEFORE DELETE trigger on `employees` that aborts with `CEO cannot be deleted` when
   `OLD.manager_id IS NULL`. Delete id 1. *Expected:* the error message, and 17 employees remain.
3. **Count firings.** With an AFTER UPDATE trigger that writes one row per update, raise every salary in
   department 2 by 1. *Expected:* `7` log rows.

Drop your triggers afterwards; a forgotten trigger is the classic source of "why did that happen?".

## Mini assignment

On the `shop` dataset, write two SQLite triggers: (1) an AFTER INSERT trigger on `order_items` that decreases
`products.stock` by the ordered quantity, and (2) a BEFORE INSERT trigger on `order_items` that aborts when the
product's stock is smaller than the quantity. Insert one valid and one invalid order line and show the stock before
and after. Then write a paragraph: would you keep this logic in triggers or move it into the application (or a
stored procedure)? Why?

## Summary

* Triggers run automatically on INSERT, UPDATE or DELETE, BEFORE or AFTER the change, usually FOR EACH ROW.
* `OLD` and `NEW` (Oracle: `:OLD`, `:NEW`) give the row before and after.
* Great for audit trails and simple invariants; poor for business workflows.
* Oracle adds statement-level and compound triggers; reading the triggering table in a row trigger raises ORA-04091.
* Prefer constraints when they can express the rule.
* Next: protecting all of this data against loss - backup and recovery.
