---
title: "Stored Procedure ও Package"
objectives:
  - IN, OUT ও IN OUT parameter সহ একটি stored procedure তৈরি করা।
  - procedure ডেটা বদলালে COMMIT ও ROLLBACK কোথায় থাকবে তা ঠিক করা।
  - RAISE_APPLICATION_ERROR দিয়ে ব্যবসায়িক error জানানো এবং কোড package এ সাজানো।
  - SQL*Plus, Java (JDBC) ও Python থেকে procedure কল করা।
quiz:
  - question: কোন parameter mode input মান না পড়েই caller কে একটি মান ফেরত দিতে পারে?
    options: ["IN", "OUT", "IN OUT", "RETURN"]
    explanation: OUT parameter procedure এর ভেতরে NULL দিয়ে শুরু হয় এবং তার চূড়ান্ত মান ফেরত যায়। IN OUT মান নেয় ও ফেরত দেয় দুটোই।
  - question: RAISE_APPLICATION_ERROR এর জন্য কোন error নম্বরের range সংরক্ষিত?
    options: ["-1 থেকে -999", "-20000 থেকে -20999", "1 থেকে 20000", "যেকোনো সংখ্যা"]
    explanation: অ্যাপ্লিকেশনের error কে -20000 .. -20999 ব্যবহার করতে হয়, যাতে Oracle এর নিজস্ব ORA- error এর সাথে সংঘর্ষ না হয়।
  - question: অনেক টিম পুনঃব্যবহারযোগ্য procedure এর ভেতরে COMMIT কেন এড়ায়?
    options:
      - "PL/SQL এ COMMIT করা যায় না"
      - "caller হয়তো কয়েকটি procedure কল একটি transaction এ জুড়তে চায়; ভেতরের COMMIT এর একাংশকে আগেভাগেই স্থায়ী করে ফেলবে"
      - "procedure এর ভেতরে COMMIT ধীর"
      - "প্রতিটি procedure এর পর Oracle নিজেই commit করে"
    explanation: transaction এর সীমানার মালিক সে-ই, যে ব্যবসায়িক কাজটির মালিক - সাধারণত সবচেয়ে বাইরের caller।
  - question: অনুরূপ procedure এর এই পাইথন কলটি কী প্রিন্ট করে?
    explanation: 10 শতাংশ অনুমোদিত, তাই নতুন বেতন 50000 * 1.10 = 55000 ফেরত আসে।
  - question: caller-মালিকানাধীন transaction এর এই পাইথন মডেল কী প্রিন্ট করে?
    explanation: procedure কখনো commit করে না। দ্বিতীয় কল ব্যর্থ হলে caller roll back করে, তাই সফল প্রথম লাইনটিও মুছে যায়। পুরো order সফল হয়, নয়তো কিছুই হয় না।
  - question: একটি procedure এর ভেতরের UPDATE কোনো row মেলায় না, কারণ id টি নেই। procedure বিশেষ কিছু না করলে কী হয়?
    options:
      - "Oracle নিজে থেকে NO_DATA_FOUND তোলে"
      - "কিছুই ওঠে না; কলটি সফল দেখায়, তাই procedure কে নিজেই SQL%ROWCOUNT যাচাই করতে হয়"
      - "পুরো transaction roll back হয়"
      - "একটি নতুন row insert হয়"
    explanation: শূন্য row update করা স্বাভাবিক SQL। NO_DATA_FOUND আসে SELECT INTO থেকে, UPDATE বা DELETE থেকে নয়।
exercise:
  prompt: >
    `transfer()` হলো একটি stored procedure এর পাইথন সংস্করণ। একে atomic ভাবে টাকা সরাতে হবে এবং উৎস account এর নতুন
    balance ফেরত দিতে হবে (OUT parameter এর মতো)। উৎসে যথেষ্ট টাকা না থাকলে roll back করে
    `ORA-20001: insufficient funds` প্রিন্ট করতে হবে। এমনভাবে ঠিক করুন যেন প্রোগ্রামটি প্রিন্ট করে `OK 300`,
    `ORA-20001: insufficient funds` এবং `balances 300 300`।
  hint: BEGIN দিয়ে শুরু করুন, debit এর পর উৎসের balance যাচাই করুন, ঋণাত্মক হলে ROLLBACK করে ValueError তুলুন, নয়তো COMMIT করুন।
---

## কেন এটা গুরুত্বপূর্ণ

anonymous block একবার চলে আর মিলিয়ে যায়। **stored procedure** হলো ডেটাবেসের ভেতরে সংরক্ষিত একটি নামওয়ালা PL/SQL প্রোগ্রাম,
যার parameter, permission এবং data dictionary তে ইতিহাস আছে। ব্যাংকগুলো "টাকা স্থানান্তর", "দিন বন্ধ করা" ও "invoice পোস্ট করা"
procedure এ রাখে, যাতে প্রতিটি অ্যাপ্লিকেশন - web app, mobile API, batch job - ঠিক একই নিয়মের ভেতর দিয়ে যায়। কোনো Oracle টিমে
যোগ দিলে যে ব্যবসায়িক logic ঠিক করতে বলা হবে তার অনেকটাই থাকবে procedure ও package এর ভেতরে।

## সহজ ব্যাখ্যা

procedure হলো নাম ও parameter তালিকাসহ একটি PL/SQL block:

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

* **IN** parameter কেবল পড়ার input। **OUT** parameter NULL দিয়ে শুরু হয় এবং ফলাফল বহন করে ফিরে আসে। **IN OUT** parameter
  দুটোই করে (যেমন একটি counter যা আপনি পাঠান এবং বাড়ানো অবস্থায় ফেরত পান)।
* `RAISE_APPLICATION_ERROR(-20001, 'message')` আপনার নিজের error দিয়ে procedure থামায়, যার নম্বর -20000 থেকে -20999 এর মধ্যে।
  caller দেখে `ORA-20001: Raise above 20% needs board approval`।
* `SQL%ROWCOUNT` জানায় শেষ statement কয়টি row ছুঁয়েছে।
* `CREATE OR REPLACE` drop না করেই নতুন করে deploy করতে দেয়, তাই আগের grant গুলো টিকে থাকে।

**Package** সম্পর্কিত procedure ও function কে একসাথে রাখে। **specification** হলো public মেনু; **body** তে থাকে কোড ও private
সহায়ক। caller রা কেবল spec এর উপর নির্ভর করে, তাই তাদের invalidate না করেই body বদলানো যায়।

## বাস্তব জীবনের উপমা

procedure হলো ব্যাংক শাখার ক্যাশ কাউন্টারের কার্যপদ্ধতি। গ্রাহক (caller) ঘরওয়ালা একটি ফর্ম (IN parameter) জমা দেন, কর্মকর্তা
নির্ধারিত ধাপ মেনে কাজ করেন এবং একটি রসিদ (OUT parameter) ফেরত দেন। account এ যথেষ্ট টাকা না থাকলে তিনি নিজের মতো ব্যবস্থা
করেন না - একটি আনুষ্ঠানিক প্রত্যাখ্যান কোডসহ ফর্মটি ফেরত দেন (RAISE_APPLICATION_ERROR)। package হলো পুরো "Deposits" ডেস্ক:
তালিকাভুক্ত সেবাসহ একটি public জানালা, আর পেছনের ধাপগুলো যা গ্রাহক কখনো দেখেন না।

## ছবিতে ব্যাখ্যা

```text
  caller (SQL*Plus / Java / Python)             ডেটাবেস সার্ভার
  +-------------------------------+            +-----------------------------------+
  | v_new NUMBER;                 |  1 call    | PACKAGE payroll (spec: public)    |
  | payroll.give_raise(5, 10,     | ---------> |   give_raise(p_emp_id IN,         |
  |                    v_new);    |            |              p_pct IN,            |
  |                               |  2 result  |              p_new_salary OUT)    |
  | v_new = 137500  <-------------|<---------- | PACKAGE BODY payroll (private)    |
  |                               |            |   validate_pct(...)  -- helper    |
  | COMMIT;   <- caller ঠিক করে      |            |   UPDATE employees ...            |
  +-------------------------------+            +-----------------------------------+
        একটি network round-trip, অনেক SQL statement ডেটার পাশেই চলে
```

## কোড উদাহরণ

`hr` schema র জন্য একটি package (Oracle 19c/23ai; Docker এ `container-registry.oracle.com/database/free` বা
`gvenzl/oracle-free` image দিয়ে Oracle Database Free তে অনুশীলন করুন, SQLcl বা SQL Developer দিয়ে সংযোগ করে):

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

অ্যাপ্লিকেশন কোড থেকে কলটি এমন দেখায়:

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

SQLite এ stored procedure নেই, তাই playground এর অনুরূপ হলো transaction এর মালিক একটি পাইথন ফাংশন। চালিয়ে দেখুন:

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

## ধাপে ধাপে বিশ্লেষণ

1. package এর **spec** দুটি public procedure তালিকাভুক্ত করে; তালিকায় নেই এমন সবকিছু (`check_pct`) body র private।
2. `check_pct` আগে input যাচাই করে, তাই অবৈধ অনুরোধ কোনো ডেটা বদলানোর আগেই ব্যর্থ হয়।
3. `UPDATE ... RETURNING salary INTO p_new_salary` একটি statement এই row বদলায় ও নতুন মান পড়ে।
4. `SQL%ROWCOUNT = 0` অনুপস্থিত employee ধরে - কিছু না মেলা `UPDATE` নিজে কোনো error নয়।
5. `RAISE_APPLICATION_ERROR` থামিয়ে দেয়; Oracle ব্যর্থ statement টি নিজে থেকেই roll back করে (statement-level atomicity),
   কিন্তু transaction এর **আগের** statement গুলো caller commit বা rollback না করা পর্যন্ত ঝুলে থাকে।
6. `COMMIT` করে caller। ফলে সে `give_raise` ও `move_employee` কে একটি transaction এ জুড়তে পারে।
7. JDBC ব্যবহার করে `registerOutParameter` সহ `CallableStatement`; python-oracledb ব্যবহার করে `callproc` ও একটি `cursor.var`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রতি transaction এ একটি row বদলেছিল। বাস্তব ব্যবসায়িক কাজে প্রায়ই একটি procedure **কয়েকবার** কল হয় এবং
পুরোটা একসাথে সফল বা ব্যর্থ হতে হয়। এখানে procedure টি একটি order line বুক করে এবং `IN OUT` ধাঁচের একটি মানে সেটি গোনে;
এটি কখনো commit করে না। transaction এর মালিক caller।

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

এখানে নতুন যা আছে:

* stock যাচাইটি `UPDATE` এরই অংশ (`AND qty >= ?`), তাই যাচাই আর পরিবর্তনের ফাঁকে অন্য কোনো session ঢুকতে পারে না।
  `rowcount` এখানে `SQL%ROWCOUNT` এর ভূমিকায়।
* `lines_so_far` ভেতরে যায় এবং বদলে ফিরে আসে, ঠিক যা একটি `IN OUT` parameter করে।
* দ্বিতীয় order 2টি mouse সফলভাবে বুক করে, তারপর hub এ গিয়ে ব্যর্থ হয়। caller এর `ROLLBACK` mouse গুলো stock এ ফিরিয়ে দেয়।
* আউটপুট হলো `order saved, lines: 2`, তারপর `order cancelled: ORA-20010: not enough hub`, তারপর
  `{'mouse': 7, 'hub': 1}`।

## সাধারণ ভুলগুলো

* **প্রতিটি ছোট procedure এর ভেতরে COMMIT।** এটি caller এর atomicity ভেঙে দেয়। ব্যবসায়িক কাজের সীমানায় commit করুন
  (ব্যতিক্রম: `PRAGMA AUTONOMOUS_TRANSACTION` দিয়ে logging, আর খণ্ডে খণ্ডে commit করা দীর্ঘ batch job)।
* **`WHEN OTHERS THEN NULL`** - কলটি "সফল" হয়, ডেটা ভুল থাকে। log করুন এবং আবার raise করুন।
* `RAISE_APPLICATION_ERROR` এ **-20000..-20999 এর বাইরের error নম্বর** - Oracle প্রত্যাখ্যান করে।
* `EXECUTE IMMEDIATE` এর ভেতরে **parameter জোড়া দিয়ে SQL বানানো।** bind ভেরিয়েবল ব্যবহার করুন (`USING p_id`)।
* **হালকাভাবে package spec বদলানো।** নির্ভরশীল প্রতিটি object invalid হয়ে recompile হতে হয়; সম্ভব হলে body বদলান।
* **grant ভুলে যাওয়া।** caller দের package এ `EXECUTE` লাগে, টেবিলের privilege নয় - এটি একটি নিরাপত্তা বৈশিষ্ট্য
  (definer's rights)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Oracle procedure হিসেবে, অথবা একই চুক্তি মানা পাইথন ফাংশন হিসেবে লিখুন।

1. **OUT মান।** একটি procedure `square(p_n IN, p_result OUT)`; 12 দিয়ে কল করে ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `144`।
2. **ব্যবসায়িক error।** `withdraw(balance, amount)` নতুন balance ফেরত দেয়, অথবা `ORA-20001: insufficient
   funds` তোলে। 500 ও 200 দিয়ে, তারপর 500 ও 900 দিয়ে কল করুন। *প্রত্যাশিত:* `300`, তারপর error এর লেখাটি।
3. **সব অথবা কিছুই না।** আরেকটি উদাহরণের দ্বিতীয় order বদলে `[("mouse", 7), ("hub", 1)]` করুন।
   *প্রত্যাশিত:* দুটি order-ই সংরক্ষিত হয় এবং দুই আইটেমেরই চূড়ান্ত stock 0।

প্রতিটি অনুশীলনের পর নিজেকে জিজ্ঞেস করুন আপনার সংস্করণে `COMMIT` কে ডাকছে, এবং কেন।

## ছোট অ্যাসাইনমেন্ট

Oracle Database Free তে `place_order(p_customer_id IN, p_product_id IN, p_qty IN, p_order_id OUT)` সহ একটি `shop_api`
package তৈরি করুন। একে stock যাচাই করতে হবে, order ও তার line insert করতে হবে, stock কমাতে হবে এবং stock কম থাকলে `-20010`
তুলতে হবে। একটি anonymous block থেকে দুবার কল করুন - একবার সফল, একবার ব্যর্থ - এবং দেখান যে ব্যর্থ কলটি stock অপরিবর্তিত
রেখেছে। Oracle না থাকলে playground এর `shop` টেবিলের উপর একই চুক্তি পাইথন ফাংশন হিসেবে বাস্তবায়ন করুন।

## সারসংক্ষেপ

* procedure হলো `IN`, `OUT` ও `IN OUT` parameter সহ নামওয়ালা, সংরক্ষিত PL/SQL।
* ব্যবসায়িক error এর জন্য `RAISE_APPLICATION_ERROR(-20000..-20999, msg)` ব্যবহার করুন।
* জোরালো কারণ না থাকলে transaction এর মালিকানা caller কে দিন।
* package একটি স্থিতিশীল public spec কে পরিবর্তনযোগ্য private body থেকে আলাদা করে।
* SQL*Plus এ `EXEC`, Java তে `CallableStatement`, Python এ `callproc` দিয়ে procedure কল করুন।
* এরপর: function - যে PL/SQL মান ফেরত দেয় এবং SQL এর ভেতরে ব্যবহার করা যায়।
