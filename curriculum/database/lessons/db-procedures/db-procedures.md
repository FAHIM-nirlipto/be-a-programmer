---
id: db-procedures
title: Stored Procedures and Packages
module: db-procedures
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-plsql]
objectives:
  - Create a stored procedure with IN, OUT and IN OUT parameters.
  - Decide where COMMIT and ROLLBACK belong when a procedure changes data.
  - Signal business errors with RAISE_APPLICATION_ERROR and group code in packages.
  - Call a procedure from SQL*Plus, Java (JDBC) and Python.
challenges: [db-procedures-ch-read-procedure, db-procedures-ch-out-params]
quiz:
  - type: choice
    question: Which parameter mode lets a procedure return a value to the caller without reading an input value?
    options: ["IN", "OUT", "IN OUT", "RETURN"]
    answer: 1
    explanation: OUT parameters start as NULL inside the procedure and their final value is passed back. IN OUT both receives and returns.
  - type: choice
    question: What is the error number range reserved for RAISE_APPLICATION_ERROR?
    options: ["-1 to -999", "-20000 to -20999", "1 to 20000", "Any number"]
    answer: 1
    explanation: Application errors must use -20000 .. -20999 so they cannot clash with Oracle's own ORA- errors.
  - type: choice
    question: Why do many teams avoid COMMIT inside reusable procedures?
    options:
      - "COMMIT is not allowed in PL/SQL"
      - "The caller may need to combine several procedure calls into one transaction; an inner COMMIT would make part of it permanent too early"
      - "COMMIT is slower inside procedures"
      - "Oracle commits automatically after every procedure"
    answer: 1
    explanation: The transaction boundary belongs to whoever owns the business operation, usually the outermost caller.
  - type: output
    question: What does this Python call of the analogue procedure print?
    code: |
      def raise_salary(salary, pct):
          if pct > 20:
              raise ValueError("ORA-20001: raise too large")
          return round(salary * (1 + pct / 100))

      print(raise_salary(50000, 10))
    answer: "55000"
    explanation: 10 percent is allowed, so the new salary 50000 * 1.10 = 55000 is returned.
  - type: output
    question: What does this Python model of a caller-owned transaction print?
    code: |
      committed = []
      pending = []

      def add_line(item):
          if item == "bad":
              raise ValueError("rejected")
          pending.append(item)

      try:
          for item in ["pen", "bad", "book"]:
              add_line(item)
          committed.extend(pending)
      except ValueError:
          pending.clear()
      print(len(committed), len(pending))
    answer: "0 0"
    explanation: The procedure never commits. When the second call fails, the caller rolls back, so even the successful first line disappears. The whole order succeeds or none of it does.
  - type: choice
    question: Inside a procedure, an UPDATE matches no row because the id does not exist. What happens if the procedure does nothing special?
    options:
      - "Oracle raises NO_DATA_FOUND automatically"
      - "Nothing is raised; the call looks successful, so the procedure must check SQL%ROWCOUNT itself"
      - "The whole transaction is rolled back"
      - "A new row is inserted"
    answer: 1
    explanation: Updating zero rows is normal SQL. NO_DATA_FOUND comes from SELECT INTO, not from UPDATE or DELETE.
exercise:
  prompt: >
    `transfer()` is a Python version of a stored procedure. It must move money atomically and return the new balance
    of the source account (like an OUT parameter). When the source has too little money it must roll back and print
    `ORA-20001: insufficient funds` instead. Fix it so the program prints `OK 300`, `ORA-20001: insufficient funds`
    and `balances 300 300`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:", isolation_level=None)
    db.execute("CREATE TABLE acct (id INTEGER PRIMARY KEY, balance INTEGER NOT NULL)")
    db.executemany("INSERT INTO acct VALUES (?, ?)", [(1, 500), (2, 100)])


    def transfer(src, dst, amount):
        db.execute("UPDATE acct SET balance = balance - ? WHERE id = ?", (amount, src))
        db.execute("UPDATE acct SET balance = balance + ? WHERE id = ?", (amount, dst))
        return db.execute("SELECT balance FROM acct WHERE id = ?", (src,)).fetchone()[0]


    print("OK", transfer(1, 2, 200))
    try:
        print("OK", transfer(2, 1, 1000))
    except ValueError as e:
        print(e)
    a, b = [r[0] for r in db.execute("SELECT balance FROM acct ORDER BY id")]
    print("balances", a, b)
  expectedOutput: |
    OK 300
    ORA-20001: insufficient funds
    balances 300 300
  hint: Start with BEGIN, check the source balance after the debit, ROLLBACK and raise ValueError if it went negative, otherwise COMMIT.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:", isolation_level=None)
    db.execute("CREATE TABLE acct (id INTEGER PRIMARY KEY, balance INTEGER NOT NULL)")
    db.executemany("INSERT INTO acct VALUES (?, ?)", [(1, 500), (2, 100)])


    def transfer(src, dst, amount):
        db.execute("BEGIN")
        db.execute("UPDATE acct SET balance = balance - ? WHERE id = ?", (amount, src))
        new_balance = db.execute("SELECT balance FROM acct WHERE id = ?", (src,)).fetchone()[0]
        if new_balance < 0:
            db.execute("ROLLBACK")
            raise ValueError("ORA-20001: insufficient funds")
        db.execute("UPDATE acct SET balance = balance + ? WHERE id = ?", (amount, dst))
        db.execute("COMMIT")
        return new_balance


    print("OK", transfer(1, 2, 200))
    try:
        print("OK", transfer(2, 1, 1000))
    except ValueError as e:
        print(e)
    a, b = [r[0] for r in db.execute("SELECT balance FROM acct ORDER BY id")]
    print("balances", a, b)
---

## Why it matters

An anonymous block runs once and disappears. A **stored procedure** is a named PL/SQL program saved inside the
database, with parameters, permissions and a version history in the data dictionary. Banks put "transfer money",
"close the day" and "post an invoice" into procedures so that every application - the web app, the mobile API, the
batch job - goes through exactly the same rules. When you join an Oracle team, much of the business logic you are
asked to fix will be inside procedures and packages.

## The simple explanation

A procedure is a PL/SQL block with a name and a parameter list:

```sql norun
CREATE OR REPLACE PROCEDURE give_raise (
    p_emp_id     IN  employees.id%TYPE,         -- input only (the default)
    p_pct        IN  NUMBER,
    p_new_salary OUT employees.salary%TYPE      -- value handed back to the caller
) AS
BEGIN
    IF p_pct > 20 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Raise above 20% needs board approval');
    END IF;

    UPDATE employees
       SET salary = ROUND(salary * (1 + p_pct / 100))
     WHERE id = p_emp_id
    RETURNING salary INTO p_new_salary;

    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Employee ' || p_emp_id || ' not found');
    END IF;
END give_raise;
/
```

* **IN** parameters are read-only inputs. **OUT** parameters start as NULL and carry a result back. **IN OUT**
  parameters do both (for example a counter you pass in and get back incremented).
* `RAISE_APPLICATION_ERROR(-20001, 'message')` stops the procedure with your own error, numbered between -20000 and
  -20999. The caller sees `ORA-20001: Raise above 20% needs board approval`.
* `SQL%ROWCOUNT` tells you how many rows the last statement touched.
* `CREATE OR REPLACE` lets you redeploy without dropping, so existing grants survive.

**Packages** group related procedures and functions. The **specification** is the public menu; the **body** holds
the code and private helpers. Callers depend only on the spec, so you can change the body without invalidating them.

## Real-world analogy

A procedure is like the cash counter procedure at a bank branch. A customer (the caller) hands over a form with
fields (IN parameters), the clerk follows the official steps, and hands back a receipt (OUT parameter). If the
account has insufficient funds, the clerk does not improvise - she returns the form with an official rejection code
(RAISE_APPLICATION_ERROR). A package is the whole "Deposits" desk: a public window with listed services, and back-office
steps the customer never sees.

## Visual explanation

```text
  caller (SQL*Plus / Java / Python)             database server
  +-------------------------------+            +-----------------------------------+
  | v_new NUMBER;                 |  1 call    | PACKAGE payroll (spec: public)    |
  | payroll.give_raise(5, 10,     | ---------> |   give_raise(p_emp_id IN,         |
  |                    v_new);    |            |              p_pct IN,            |
  |                               |  2 result  |              p_new_salary OUT)    |
  | v_new = 137500  <-------------|<---------- | PACKAGE BODY payroll (private)    |
  |                               |            |   validate_pct(...)  -- helper    |
  | COMMIT;   <- caller decides   |            |   UPDATE employees ...            |
  +-------------------------------+            +-----------------------------------+
        one network round-trip, many SQL statements run next to the data
```

## Code example

A package for the `hr` schema (Oracle 19c/23ai; practise on Oracle Database Free in Docker
`container-registry.oracle.com/database/free` or the `gvenzl/oracle-free` image, connected with SQLcl or SQL Developer):

```sql norun
CREATE OR REPLACE PACKAGE payroll AS
    PROCEDURE give_raise (p_emp_id IN NUMBER, p_pct IN NUMBER, p_new_salary OUT NUMBER);
    PROCEDURE move_employee (p_emp_id IN NUMBER, p_dept_id IN NUMBER);
END payroll;
/

CREATE OR REPLACE PACKAGE BODY payroll AS
    PROCEDURE check_pct (p_pct IN NUMBER) IS            -- private: not in the spec
    BEGIN
        IF p_pct NOT BETWEEN 0 AND 20 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Raise must be between 0 and 20%');
        END IF;
    END check_pct;

    PROCEDURE give_raise (p_emp_id IN NUMBER, p_pct IN NUMBER, p_new_salary OUT NUMBER) IS
    BEGIN
        check_pct(p_pct);
        UPDATE employees SET salary = ROUND(salary * (1 + p_pct / 100))
         WHERE id = p_emp_id
        RETURNING salary INTO p_new_salary;
        IF SQL%ROWCOUNT = 0 THEN
            RAISE_APPLICATION_ERROR(-20002, 'No employee ' || p_emp_id);
        END IF;
    END give_raise;

    PROCEDURE move_employee (p_emp_id IN NUMBER, p_dept_id IN NUMBER) IS
    BEGIN
        UPDATE employees SET department_id = p_dept_id WHERE id = p_emp_id;
    END move_employee;
END payroll;
/

-- Calling it from SQL*Plus / SQLcl
VARIABLE v_new NUMBER
EXEC payroll.give_raise(5, 10, :v_new)
PRINT v_new
COMMIT;
```

From application code the call looks like this:

```java norun
try (CallableStatement cs = conn.prepareCall("{call payroll.give_raise(?, ?, ?)}")) {
    cs.setInt(1, 5);
    cs.setBigDecimal(2, new BigDecimal("10"));
    cs.registerOutParameter(3, Types.NUMERIC);
    cs.execute();
    BigDecimal newSalary = cs.getBigDecimal(3);
    conn.commit();
}
```

```python norun
import oracledb
with oracledb.connect(user="hr", password="...", dsn="localhost/FREEPDB1") as conn:
    cur = conn.cursor()
    new_salary = cur.var(oracledb.NUMBER)
    cur.callproc("payroll.give_raise", [5, 10, new_salary])
    conn.commit()
    print(new_salary.getvalue())
```

SQLite has no stored procedures, so the playground analogue is a Python function that owns the transaction. Run it:

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER NOT NULL)")
db.executemany("INSERT INTO employees VALUES (?, ?, ?)", [(5, "Tushar", 125000), (6, "Mehjabin", 110000)])


def give_raise(emp_id, pct):
    """Like an Oracle procedure: IN emp_id, IN pct, OUT new salary (the return value)."""
    if not 0 <= pct <= 20:
        raise ValueError("ORA-20001: Raise must be between 0 and 20%")
    db.execute("BEGIN")
    cur = db.execute("UPDATE employees SET salary = ROUND(salary * (1 + ? / 100.0)) WHERE id = ?", (pct, emp_id))
    if cur.rowcount == 0:
        db.execute("ROLLBACK")
        raise ValueError(f"ORA-20002: No employee {emp_id}")
    new_salary = db.execute("SELECT salary FROM employees WHERE id = ?", (emp_id,)).fetchone()[0]
    db.execute("COMMIT")
    return int(new_salary)


print(give_raise(5, 10))
for args in [(6, 35), (99, 5)]:
    try:
        give_raise(*args)
    except ValueError as e:
        print(e)
```

## Step-by-step walkthrough

1. The package **spec** lists two public procedures; anything not listed (`check_pct`) is private to the body.
2. `check_pct` validates input first, so invalid requests fail before any data changes.
3. `UPDATE ... RETURNING salary INTO p_new_salary` changes the row and reads the new value in one statement.
4. `SQL%ROWCOUNT = 0` detects a missing employee - an `UPDATE` that matches nothing is not an error by itself.
5. `RAISE_APPLICATION_ERROR` aborts; Oracle rolls back the failed statement automatically (statement-level
   atomicity), but **earlier** statements of the transaction stay pending until the caller commits or rolls back.
6. The caller does the `COMMIT`. That lets it combine `give_raise` and `move_employee` into one transaction.
7. JDBC uses `CallableStatement` with `registerOutParameter`; python-oracledb uses `callproc` and a `cursor.var`.

## Another worked example

The first example changed one row per transaction. Real business operations often call a procedure **several
times** and must succeed or fail as a whole. Here the procedure books one order line and counts it in an `IN OUT`
style value; it never commits. The caller owns the transaction.

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER NOT NULL)")
db.executemany("INSERT INTO stock VALUES (?, ?)", [("mouse", 10), ("hub", 2)])


def book_line(item, qty, lines_so_far):
    """IN item, IN qty, IN OUT lines_so_far. No COMMIT in here."""
    cur = db.execute("UPDATE stock SET qty = qty - ? WHERE item = ? AND qty >= ?", (qty, item, qty))
    if cur.rowcount == 0:
        raise ValueError(f"ORA-20010: not enough {item}")
    return lines_so_far + 1


def place_order(lines):
    count = 0
    db.execute("BEGIN")
    try:
        for item, qty in lines:
            count = book_line(item, qty, count)
        db.execute("COMMIT")
        print("order saved, lines:", count)
    except ValueError as e:
        db.execute("ROLLBACK")
        print("order cancelled:", e)


place_order([("mouse", 3), ("hub", 1)])
place_order([("mouse", 2), ("hub", 5)])
print(dict(db.execute("SELECT item, qty FROM stock")))
```

What is new here:

* The stock check is part of the `UPDATE` itself (`AND qty >= ?`), so no other session can slip in between a check
  and a change. `rowcount` plays the role of `SQL%ROWCOUNT`.
* `lines_so_far` goes in and comes back changed, which is what an `IN OUT` parameter does.
* The second order books 2 mice successfully and then fails on the hub. The caller's `ROLLBACK` returns the mice
  to stock.
* The output is `order saved, lines: 2`, then `order cancelled: ORA-20010: not enough hub`, then
  `{'mouse': 7, 'hub': 1}`.

## Common mistakes

* **COMMIT inside every small procedure.** It breaks atomicity for callers. Commit at the boundary of the business
  operation (exceptions: logging with `PRAGMA AUTONOMOUS_TRANSACTION`, long batch jobs that commit in chunks).
* **`WHEN OTHERS THEN NULL`** - the call "succeeds" and the data is wrong. Log and re-raise.
* **Error numbers outside -20000..-20999** in `RAISE_APPLICATION_ERROR` - Oracle rejects them.
* **Building SQL by concatenating parameters** inside `EXECUTE IMMEDIATE`. Use bind variables (`USING p_id`).
* **Changing a package spec casually.** Every dependent object becomes invalid and must recompile; change the body
  when you can.
* **Forgetting grants.** Callers need `EXECUTE` on the package, not privileges on the tables - that is a security
  feature (definer's rights).

## Try it yourself

Three short drills. Write them as Oracle procedures, or as Python functions that follow the same contract.

1. **OUT value.** A procedure `square(p_n IN, p_result OUT)`; call it with 12 and print the result. *Expected:* `144`.
2. **Business error.** `withdraw(balance, amount)` returns the new balance, or raises `ORA-20001: insufficient
   funds`. Call it with 500 and 200, then with 500 and 900. *Expected:* `300`, then the error text.
3. **All or nothing.** In the worked example, change the second order to `[("mouse", 7), ("hub", 1)]`.
   *Expected:* both orders are saved and the final stock is 0 for both items.

After each drill, ask yourself who calls `COMMIT` in your version, and why.

## Mini assignment

Create a `shop_api` package on Oracle Database Free with `place_order(p_customer_id IN, p_product_id IN,
p_qty IN, p_order_id OUT)`. It must check stock, insert the order and its line, decrease stock, and raise
`-20010` when stock is insufficient. Call it twice from an anonymous block - once successfully, once failing - and
show that the failing call left stock unchanged. Without Oracle, implement the same contract as a Python function
over the playground's `shop` tables.

## Summary

* Procedures are named, stored PL/SQL with `IN`, `OUT` and `IN OUT` parameters.
* Use `RAISE_APPLICATION_ERROR(-20000..-20999, msg)` for business errors.
* Let the caller own the transaction unless there is a strong reason not to.
* Packages separate a stable public spec from a changeable private body.
* Call procedures with `EXEC` in SQL*Plus, `CallableStatement` in Java, `callproc` in Python.
* Next: functions - PL/SQL that returns a value and can be used inside SQL.
