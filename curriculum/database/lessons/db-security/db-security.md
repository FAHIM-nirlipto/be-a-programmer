---
id: db-security
title: Database Security
module: db-security
order: 1
difficulty: advanced
minutes: 45
language: sql
prerequisites: [db-backup-recovery]
objectives:
  - Create users and roles and grant system and object privileges following least privilege.
  - Separate schema owners, application accounts and human accounts.
  - Prevent SQL injection with bind parameters and recognise vulnerable code.
  - Describe Oracle unified auditing and encryption (TDE) at a conceptual level.
challenges: [db-security-ch-least-privilege, db-security-ch-sql-injection]
quiz:
  - type: choice
    question: Which is a SYSTEM privilege rather than an OBJECT privilege in Oracle?
    options: ["SELECT ON hr.employees", "CREATE TABLE", "UPDATE (salary) ON hr.employees", "EXECUTE ON hr.payroll"]
    answer: 1
    explanation: System privileges allow an action anywhere it applies (CREATE TABLE, CREATE SESSION). Object privileges are on one named object.
  - type: choice
    question: A web application only reads products and inserts orders. What should its database account have?
    options:
      - "DBA role, to avoid permission errors"
      - "Ownership of the schema"
      - "CREATE SESSION plus SELECT on products and INSERT on orders and order_items, via a role"
      - "SELECT ANY TABLE"
    answer: 2
    explanation: Least privilege - exactly the actions the application performs, nothing more. If the app is compromised, the damage is limited.
  - type: output
    question: |
      The code builds SQL with an f-string. With name = "x' OR '1'='1", what WHERE clause reaches the database?
    code: |
      name = "x' OR '1'='1"
      print(f"WHERE name = '{name}'")
    answer: "WHERE name = 'x' OR '1'='1'"
    explanation: The quote inside the input closes the string literal and the rest becomes SQL - OR '1'='1' is true for every row.
  - type: choice
    question: Why do bind parameters prevent SQL injection?
    options:
      - "They escape quotes better than you can"
      - "The SQL text is parsed first and the values are sent separately, so a value can never become SQL code"
      - "They encrypt the value"
      - "They only allow numbers"
    answer: 1
    explanation: With binds, the statement's structure is fixed before any user data arrives. The data is treated purely as data.
exercise:
  prompt: >
    `find_user()` builds SQL by pasting the user's input into the string, so the attack input logs in as the first
    user. Rewrite it with a `?` bind parameter. The program must print `found rina`, then `no user`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (name TEXT, role TEXT)")
    db.executemany("INSERT INTO users VALUES (?, ?)", [("admin", "ADMIN"), ("rina", "USER")])


    def find_user(name):
        row = db.execute(f"SELECT name FROM users WHERE name = '{name}'").fetchone()
        return f"found {row[0]}" if row else "no user"


    print(find_user("rina"))
    print(find_user("nobody' OR '1'='1"))
  expectedOutput: |
    found rina
    no user
  hint: Replace the f-string with "SELECT name FROM users WHERE name = ?" and pass (name,) as the second argument to execute.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE users (name TEXT, role TEXT)")
    db.executemany("INSERT INTO users VALUES (?, ?)", [("admin", "ADMIN"), ("rina", "USER")])


    def find_user(name):
        row = db.execute("SELECT name FROM users WHERE name = ?", (name,)).fetchone()
        return f"found {row[0]}" if row else "no user"


    print(find_user("rina"))
    print(find_user("nobody' OR '1'='1"))
---

## Why it matters

A database holds exactly what attackers want: customer identities, passwords, salaries, card tokens, medical records.
Most real breaches are not exotic. They come from an application account with far too many privileges, a
shared admin password, a query built by string concatenation, or nobody noticing that someone exported a table at
3 a.m. Laws such as GDPR and Bangladesh's data protection rules make these mistakes expensive. Security is not a
separate job you hand to "the security team" - every developer and DBA owns part of it.

## The simple explanation

Database security rests on four questions:

1. **Who are you?** (authentication) - each person and each application gets its own account. No shared logins.
2. **What may you do?** (authorisation) - privileges, grouped into roles, granted on the **least privilege**
   principle: exactly what is needed, nothing more.
3. **What did you do?** (auditing) - important actions are recorded somewhere the actor cannot erase.
4. **What if someone steals the disk or the traffic?** (encryption) - data encrypted at rest and in transit.

In Oracle, a **user** is also a **schema**: the objects a user creates belong to it (`hr.employees`). Good practice
separates three kinds of accounts:

* the **schema owner** (`HR`) that owns tables - locked, used only to deploy changes;
* the **application account** (`HR_APP`) that owns nothing and gets just the privileges it needs;
* **personal accounts** for people (`RINA_DBA`, `SAMI_DEV`) so that audit records name a human.

Privileges come in two kinds. **System privileges** allow an action in general (`CREATE SESSION`, `CREATE TABLE`,
`SELECT ANY TABLE`). **Object privileges** allow an action on one object (`SELECT ON hr.employees`, `EXECUTE ON
hr.payroll`). The `ANY` system privileges and the `DBA` role are almost never right for an application.

## Real-world analogy

A hospital. Everyone has their own ID badge (authentication) - nobody borrows the head doctor's. Badges open only the
doors your job needs: a cleaner can enter wards but not the pharmacy cabinet, a nurse can read charts but not change
salaries (least privilege, via roles like "nurse"). The pharmacy cabinet logs every opening with the badge number
(auditing), and patient files leaving the building are in locked bags (encryption).

## Visual explanation

```text
  people & programs           roles                   object privileges on HR schema
 +--------------+      +------------------+      +-----------------------------------+
 | HR_APP       |----->| HR_APP_ROLE      |----->| SELECT ON hr.departments          |
 | (web app)    |      |                  |      | SELECT, INSERT, UPDATE ON         |
 +--------------+      +------------------+      |        hr.employees               |
 | SAMI_DEV     |----->| HR_READONLY      |----->| SELECT ON hr.employees, hr.jobs   |
 +--------------+      +------------------+      +-----------------------------------+
 | HR (owner)   |  ACCOUNT LOCK - owns the tables, nobody logs in as it day to day
 +--------------+
        all of it ----> UNIFIED AUDIT TRAIL (who, what, when, from where)
```

## Code example

Oracle 19c/23ai setup for the `hr` schema, run as an administrator. Practise on Oracle Database Free
(`docker run -d -p 1521:1521 -e ORACLE_PWD=Learn123 container-registry.oracle.com/database/free`, then
`sql system/Learn123@localhost/FREEPDB1` with SQLcl):

```sql norun
-- application account: can connect, owns nothing
CREATE USER hr_app IDENTIFIED BY "Str0ng#Passw0rd" DEFAULT TABLESPACE users QUOTA 0 ON users;
GRANT CREATE SESSION TO hr_app;

-- a role with exactly what the application does
CREATE ROLE hr_app_role;
GRANT SELECT ON hr.departments TO hr_app_role;
GRANT SELECT, INSERT, UPDATE ON hr.employees TO hr_app_role;
GRANT EXECUTE ON hr.payroll TO hr_app_role;          -- business logic through a package
GRANT hr_app_role TO hr_app;

-- read-only role for analysts; column-level privilege for a sensitive update
CREATE ROLE hr_readonly;
GRANT SELECT ON hr.employees TO hr_readonly;
GRANT UPDATE (phone) ON hr.employees TO hr_readonly;

-- the schema owner should not be used for daily logins
ALTER USER hr ACCOUNT LOCK;

-- take a privilege back
REVOKE UPDATE ON hr.employees FROM hr_app_role;

-- unified auditing (12c+, the only auditing in 23ai): record salary reads and changes
CREATE AUDIT POLICY salary_access
    ACTIONS SELECT ON hr.employees, UPDATE ON hr.employees;
AUDIT POLICY salary_access;
SELECT event_timestamp, dbusername, action_name, object_name
FROM unified_audit_trail
WHERE unified_audit_policies LIKE '%SALARY_ACCESS%'
ORDER BY event_timestamp DESC;
```

Oracle 23ai also adds **schema-level privileges** (`GRANT SELECT ANY TABLE ON SCHEMA hr TO hr_readonly;`), which
cover future tables in that schema without granting access to every schema. **Transparent Data Encryption (TDE)**
encrypts tablespaces on disk with keys kept in a wallet/keystore, and network encryption (TLS or Oracle native
encryption) protects traffic.

SQLite has no users at all - whoever can open the file can read it, so access is controlled by file permissions.
But the most common attack, **SQL injection**, is in the application and can be demonstrated anywhere. Run this:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE employees (email TEXT, salary INTEGER)")
db.executemany("INSERT INTO employees VALUES (?, ?)",
               [("zahid@corp.example", 450000), ("rina@corp.example", 65000)])

user_input = "nobody' OR '1'='1"

# VULNERABLE: the input becomes part of the SQL text
unsafe_sql = f"SELECT email, salary FROM employees WHERE email = '{user_input}'"
print("unsafe query :", unsafe_sql)
print("unsafe result:", db.execute(unsafe_sql).fetchall())

# SAFE: the SQL text is fixed, the value travels separately as a bind parameter
safe_rows = db.execute("SELECT email, salary FROM employees WHERE email = ?", (user_input,)).fetchall()
print("safe result  :", safe_rows)
```

## Step-by-step walkthrough

1. `CREATE USER ... QUOTA 0` creates an account that cannot store data - it is a pure "caller".
2. `GRANT CREATE SESSION` is the system privilege to log in; without it the account cannot connect at all.
3. The role bundles object privileges. Granting the role, not individual privileges, keeps permissions consistent
   when you add a second application server or a new teammate.
4. `GRANT EXECUTE ON hr.payroll` lets the app run the package's procedures without direct `UPDATE` on salaries;
   the package runs with the owner's rights (definer's rights) and enforces the rules.
5. Column-level `UPDATE (phone)` limits a privilege further than the table.
6. `ALTER USER hr ACCOUNT LOCK` - the owner exists, but nobody logs in as it in daily work.
7. The audit policy records who read or changed `employees`; the trail lives in `UNIFIED_AUDIT_TRAIL`.
8. In the Python demo the unsafe query returns both rows - the attacker sees the CEO's salary. The bound version
   searches for an email literally equal to the strange string and finds nothing.

## Common mistakes

* **Applications connecting as the schema owner or as `SYSTEM`.** One bug or stolen password and the attacker can
  drop tables.
* **Granting `DBA` or `... ANY ...` privileges "temporarily"** - temporary grants become permanent.
* **Shared accounts.** If five people use `admin`, the audit trail cannot tell you who did it.
* **String-concatenated SQL**, including in PL/SQL `EXECUTE IMMEDIATE 'SELECT ... ' || p_name`. Use `USING` binds,
  and for identifiers that cannot be bound, validate with `DBMS_ASSERT`.
* **Escaping quotes by hand** instead of binding - there is always an edge case you missed.
* **Passwords in source code or Git.** Use a secret store or Oracle wallet.
* **Never reviewing privileges.** Query `DBA_SYS_PRIVS`, `DBA_TAB_PRIVS` and `DBA_ROLE_PRIVS` regularly and revoke
  what is unused.

## Mini assignment

Design the accounts and roles for the `shop` database: a storefront application, a warehouse application that
updates stock, a finance analyst who reads payments, and two DBAs. For each, list the exact grants. Then write the
Oracle statements and test them on Oracle Database Free by logging in as each account and trying something it must
NOT be able to do (the expected answer is `ORA-01031: insufficient privileges` or `ORA-00942`). Finally, search one
of your own old projects for SQL built with string concatenation and fix it.

## Summary

* Authenticate everyone individually; authorise with roles and least privilege; audit important actions; encrypt.
* Separate schema owner, application and personal accounts; lock the owner.
* System privileges act broadly, object privileges act on one object - prefer the latter.
* Bind parameters stop SQL injection because data can never become SQL code.
* Unified auditing records who did what; TDE protects data at rest.
* Next: making the database fast - performance tuning.
