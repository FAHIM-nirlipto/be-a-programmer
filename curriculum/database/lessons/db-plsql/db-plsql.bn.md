---
title: "PL/SQL এর মৌলিক বিষয়"
objectives:
  - DECLARE, BEGIN, EXCEPTION ও END সহ একটি anonymous PL/SQL block লেখা।
  - "%TYPE ও %ROWTYPE দিয়ে ভেরিয়েবল ঘোষণা করা যাতে সেগুলো টেবিলের সংজ্ঞা অনুসরণ করে।"
  - row প্রসেস করতে IF, লুপ, SELECT INTO ও cursor FOR লুপ ব্যবহার করা।
  - NO_DATA_FOUND ও TOO_MANY_ROWS সামলানো এবং DBMS_OUTPUT দিয়ে প্রিন্ট করা।
quiz:
  - question: PL/SQL block এর কোন অংশটি বাধ্যতামূলক?
    options: ["DECLARE", "BEGIN ... END", "EXCEPTION", "তিনটিই"]
    explanation: কেবল executable অংশ BEGIN ... END দরকার। DECLARE ও EXCEPTION ঐচ্ছিক।
  - question: |
      SET SERVEROUTPUT ON থাকলে এই block কী প্রিন্ট করে?
    explanation: numeric FOR লুপ i = 1, 2, 3, 4 চালিয়ে যোগ করে; লুপের পরে লাইনটি একবার প্রিন্ট হয়।
  - question: একটি `SELECT salary INTO v_salary FROM employees WHERE department_id = 2;` সাতটি row এর সাথে মিলল। কী হবে?
    options:
      - "v_salary প্রথম বেতনটি পাবে"
      - "v_salary যোগফল পাবে"
      - "পূর্বনির্ধারিত exception TOO_MANY_ROWS ওঠে"
      - "NO_DATA_FOUND ওঠে"
    explanation: SELECT INTO কে ঠিক একটি row ফেরত দিতে হয়। শূন্য row হলে NO_DATA_FOUND, একের বেশি হলে TOO_MANY_ROWS ওঠে।
  - question: "`v_salary NUMBER(8)` এর বদলে `v_salary employees.salary%TYPE` কেন ঘোষণা করবেন?"
    options:
      - "%TYPE বেশি দ্রুত"
      - "পরে কলাম বদলালে ভেরিয়েবলটি নিজে থেকেই কলামের টাইপ অনুসরণ করে"
      - "PL/SQL এ NUMBER ব্যবহার করা যায় না"
      - "%TYPE ভেরিয়েবলকে NOT NULL করে দেয়"
    explanation: anchored declaration কোড আর schema কে একসাথে রাখে; কলাম চওড়া করলেও প্রোগ্রাম ভাঙে না।
  - question: এই পাইথন অনুরূপটি কী প্রিন্ট করে?
    explanation: এটি ভেতরে IF সহ একটি cursor FOR লুপের প্রতিফলন - প্রতি row তে একটি লাইন।
  - question: nested block এর এই পাইথন অনুরূপটি কী প্রিন্ট করে?
    explanation: handler টি লুপের ভেতরে, তাই অনুপস্থিত row সামলানো হয় এবং লুপ চলতে থাকে। PL/SQL এ লুপের ভেতরে nested BEGIN ... EXCEPTION ... END দিয়ে একই জিনিস পাবেন।
  - question: একটি লুপ 100টি order প্রসেস করে। একটি order এ error ওঠে। আপনি চান বাকি 99টি প্রসেস হোক। EXCEPTION অংশ কোথায় থাকবে?
    options:
      - "শুধু বাইরের block এর শেষে"
      - "লুপের ভেতরে একটি nested BEGIN ... EXCEPTION ... END block এ"
      - "DECLARE অংশে"
      - "কোথাও না; PL/SQL নিজে থেকেই চালিয়ে যায়"
    explanation: exception ওঠার পর নিয়ন্ত্রণ কখনো ব্যর্থ statement এ ফেরে না। তাই বাইরের block এর শেষে handler থাকলে লুপ শেষ হয়ে যায়। nested block ক্ষতিটাকে একটি iteration এ সীমিত রাখে।
exercise:
  prompt: >
    `get_salary()` PL/SQL এর SELECT INTO র অনুকরণ: একে একটি মান ফেরত দিতেই হবে। যে id নেই তার জন্য প্রোগ্রামটি crash
    করে। `EXCEPTION WHEN NO_DATA_FOUND` সহ PL/SQL block এর মতো আচরণ করান: অনুপস্থিত id এর জন্য `not found` প্রিন্ট করুন।
    প্রত্যাশিত আউটপুট তিন লাইনে `Rina 50000`, `not found`, `Sami 42000`।
  hint: কোনো row না থাকলে fetchone() None ফেরত দেয়। সেটি যাচাই করুন (বা error ধরুন) এবং not found প্রিন্ট করুন।
---

## কেন এটা গুরুত্বপূর্ণ

SQL row এর সেট নিয়ে প্রশ্নের উত্তর দেয়, কিন্তু বাস্তব ব্যবসায়িক প্রক্রিয়ায় *ধাপ* ও লাগে: ব্যালেন্স দেখা, সিদ্ধান্ত নেওয়া,
দুটি টেবিল হালনাগাদ করা, কী ঘটল তা লগ করা, error এ সাড়া দেওয়া। Oracle ভিত্তিক প্রতিষ্ঠানে এই ধাপে ধাপে logic খুব প্রায়ই
ডেটাবেসের ভেতরে থাকে **PL/SQL** (SQL এর Procedural Language extension) এ। payroll, দিনশেষের ব্যাংকিং job, billing ও ডেটা
migration এতে লেখা, আর এমন অনেক প্রোগ্রামের বয়স কয়েক দশক। PL/SQL পড়া ও লেখা একজন Oracle developer বা DBA এর মূল দক্ষতা,
এবং ইন্টারভিউতে এটি প্রায়ই আসে।

## সহজ ব্যাখ্যা

PL/SQL একটি প্রোগ্রামিং ভাষা - ভেরিয়েবল, `IF`, লুপ, ফাংশন, exception - যা Oracle সার্ভারের **ভেতরে** চলে এবং কোনো
connection library ছাড়াই সরাসরি SQL statement ব্যবহার করতে পারে।

PL/SQL এর একক হলো **block**:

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

নাম ছাড়া block হলো **anonymous block**; আপনি এটি একবার চালান। `CREATE PROCEDURE` বা `CREATE FUNCTION` দিয়ে নাম দিলে এটি
ডেটাবেসে সংরক্ষিত হয় (পরের লেসনগুলো)। আলাদা লাইনে থাকা `/` SQL*Plus বা SQLcl কে বলে "block টি এখন পাঠাও"।
`DBMS_OUTPUT.PUT_LINE` একটি buffer এ লেখে, যা client কেবল `SET SERVEROUTPUT ON` এর পরেই দেখায়।

মূল উপাদানগুলো:

* `v_name employees.first_name%TYPE;` - **কলামের সমান টাইপের** একটি ভেরিয়েবল।
* `r_emp employees%ROWTYPE;` - প্রতি কলামের জন্য একটি field সহ একটি record।
* `SELECT ... INTO v1, v2 FROM ... WHERE ...;` - ঠিক **একটি** row ভেরিয়েবলে আনা।
* `IF ... THEN ... ELSIF ... ELSE ... END IF;` (খেয়াল করুন: `ELSIF`, `ELSEIF` নয়)।
* `FOR i IN 1 .. 10 LOOP ... END LOOP;`, `WHILE cond LOOP`, এবং সাধারণ `LOOP ... EXIT WHEN cond; END LOOP;`।
* **Cursor FOR লুপ**: `FOR r IN (SELECT ...) LOOP ... END LOOP;` - আপনার হয়ে open, fetch ও close করে।

## বাস্তব জীবনের উপমা

SQL হলো গুদামকে বলা "'Dhaka' লেবেল দেওয়া সব বাক্স এনে দাও"। PL/SQL হলো গুদাম supervisor এর checklist: "প্রতিটি Dhaka বাক্সের
ওজন দেখো; 20 kg এর বেশি হলে ভারী তাকে রাখো আর log book এ লেখো; লেবেল না থাকলে আমাকে ডাকো"। supervisor গুদামের **ভেতরেই**
কাজ করেন, তাই প্রতিটি বাক্সের জন্য অফিসে ফোন করতে হয় না - এ কারণেই PL/SQL অ্যাপ্লিকেশন ও ডেটাবেসের মধ্যে network
round-trip এড়ায়।

## ছবিতে ব্যাখ্যা

```text
 +--------------------- PL/SQL block ----------------------+
 | DECLARE   v_salary employees.salary%TYPE;               |
 |                                                         |
 | BEGIN     SELECT salary INTO v_salary ... WHERE id = 99 |---+  0 row
 |           IF v_salary > 100000 THEN ... END IF;         |   |
 |                                                         |   v
 | EXCEPTION WHEN NO_DATA_FOUND THEN ... <-----------------|---+  এখানে লাফ
 |           WHEN TOO_MANY_ROWS THEN ...                   |
 | END;                                                    |
 +---------------------------------------------------------+
     PL/SQL engine  <---- context switch ---->  SQL engine
```

## কোড উদাহরণ

Oracle এর `hr` schema র জন্য একটি বাস্তবসম্মত block (Oracle Database Free তে অনুশীলন করুন - Docker কমান্ডের জন্য Oracle SQL
লেসন দেখুন; playground এর ডেটাসেট script সামান্য টাইপ পরিবর্তন করে চালিয়ে `hr` টেবিলগুলো তৈরি করুন):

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

আউটপুট: `Tushar is mid`, `  QA: Imtiaz 120000`, `  QA: Kaniz 78000`, `no such employee`।

একই logic চালানোর যোগ্য Python + SQLite অনুরূপ হিসেবে (পাইথন PL/SQL engine এর ভূমিকায়):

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

## ধাপে ধাপে বিশ্লেষণ

1. `SET SERVEROUTPUT ON` একটি client কমান্ড (SQL*Plus/SQLcl), PL/SQL নয়। এটি ছাড়া `PUT_LINE` এর আউটপুট অদৃশ্য।
2. `%TYPE` ভেরিয়েবলকে কলামের সাথে বেঁধে রাখে, তাই পরে `salary` চওড়া করলেও block ভাঙে না।
3. `SELECT ... INTO` একটি row আনে। Oracle দ্বিতীয় row আছে কি না দেখে, তাই এটি `TOO_MANY_ROWS` তুলতে পারে।
4. `IF / ELSIF / ELSE` শিকল উপর থেকে নিচে যাচাই হয়; প্রথম সত্য শাখাটি জেতে।
5. cursor FOR লুপ `r` কে implicitly একটি record হিসেবে ঘোষণা করে; `r.first_name` একটি field পড়ে। Oracle আড়ালে 100টি করে
   batch এ আনে, তাই এটি ছোটও, দক্ষও।
6. id 999 এর খোঁজ `NO_DATA_FOUND` তোলে; নিয়ন্ত্রণ সোজা `EXCEPTION` অংশে লাফ দেয় এবং `BEGIN` এর বাকিটা বাদ পড়ে।
7. পাইথন অনুরূপে `fetchmany(2)` Oracle এর "একের বেশি row আছে কি?" যাচাইয়ের অনুকরণ।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি error পুরো block শেষ করে দিয়েছিল। রাতের একটি job এভাবে চলতে পারে না: একজন employee র record খারাপ হলেও
বাকিদের প্রসেস হতেই হবে। PL/SQL এর উত্তর হলো লুপের ভেতরে একটি **nested block**:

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

পুরো ধারণাটি চালানোর যোগ্য অনুরূপ হিসেবে, একটি bonus run যেখানে চারটি অনুরোধের দুটি খারাপ:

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

এখানে নতুন যা আছে:

* `try` টি লুপের **ভেতরে**, তাই ব্যর্থতা শুধু চলতি অনুরোধটি বাদ দেয়।
* দুটি আলাদা error এর জন্য দুটি আলাদা handler। Oracle এ এদের জন্য পূর্বনির্ধারিত নাম `NO_DATA_FOUND` ও `ZERO_DIVIDE` আছে।
* error গুলো গিলে ফেলা হয় না, জমিয়ে শেষে রিপোর্ট করা হয়। PL/SQL এ আপনি এগুলো একটি error log টেবিলে insert করতেন।
* আউটপুট হলো `Rina: bonus 6000 (10%)`, `Tushar: bonus 9000 (10%)`, `processed: 2`, তারপর
  `error: id 99: NO_DATA_FOUND` ও `error: id 2: ZERO_DIVIDE`।

## সাধারণ ভুলগুলো

* **`SET SERVEROUTPUT ON` ভুলে যাওয়া** আর ভাবা যে block টি "কিছুই করেনি"।
* **handler ছাড়া এমন `SELECT INTO` যা শূন্য বা অনেক row ফেরত দিতে পারে।** প্রতিটি `SELECT INTO` তে একটি সিদ্ধান্ত দরকার:
  "কোনো row নেই" কি error, না স্বাভাবিক ঘটনা?
* **`WHEN OTHERS THEN NULL;`** - সব error গিলে ফেললে বাগ লুকিয়ে যায়। `OTHERS` ধরলে log করুন এবং `RAISE` করুন।
* **এক একটি row করে প্রসেস ("slow by slow")** যেখানে একটি SQL statement-ই যথেষ্ট। `UPDATE employees SET salary = salary *
  1.05 WHERE department_id = 2` এক row করে update করা লুপকে হারিয়ে দেয়; লুপ সত্যিই দরকার হলে `BULK COLLECT` ও `FORALL`
  ব্যবহার করুন।
* **`ELSEIF` বা `ELSE IF` লেখা।** PL/SQL এ বানান `ELSIF`।
* **`= NULL` দিয়ে তুলনা।** SQL এর মতোই নিয়ম: `IS NULL` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Oracle Database Free তে PL/SQL হিসেবে লিখুন, Oracle এখনো না থাকলে Playground এ পাইথনে।

1. **গণনার লুপ।** একটি `FOR` লুপে 1 থেকে 10 যোগ করে `total=...` প্রিন্ট করুন। *প্রত্যাশিত:* `total=55`।
2. **IF শিকল।** 45000, 125000 ও 210000 বেতনের জন্য কোড উদাহরণের একই সীমা দিয়ে band প্রিন্ট করুন।
   *প্রত্যাশিত:* `junior`, `mid`, `senior`।
3. **error থেকে বেঁচে যান।** divisor 2, 0 ও 5 এর উপর লুপ চালান, প্রতিটির জন্য `100 / divisor` প্রিন্ট করুন, আর খারাপটির জন্য
   লুপ না থামিয়ে `skip` প্রিন্ট করুন। *প্রত্যাশিত:* `50`, `skip`, `20`।

অনুশীলন 3 এ একবার handler টি লুপের বাইরে সরিয়ে দেখুন কী কী হারান।

## ছোট অ্যাসাইনমেন্ট

Oracle Database Free তে এমন একটি anonymous block লিখুন যা সব department এর উপর লুপ চালায় (cursor FOR লুপ), প্রতিটির
employee `SELECT COUNT(*) INTO` দিয়ে গোনে, এবং `Engineering: 7` ধাঁচের লাইন প্রিন্ট করে। employee শূন্য হলে `(empty)` প্রিন্ট
হবে। তারপর ইচ্ছা করে অস্তিত্বহীন একটি department id এর জন্য `SELECT INTO` যোগ করুন এবং `NO_DATA_FOUND` সামলান। এখনো Oracle
চালাতে না পারলে playground এর `hr` টেবিলের বিপরীতে `sqlite3` সহ পাইথনে একই প্রোগ্রাম লিখুন।

## সারসংক্ষেপ

* PL/SQL কোড block এ সাজানো: `DECLARE` (ঐচ্ছিক), `BEGIN ... END` (আবশ্যক), `EXCEPTION` (ঐচ্ছিক)।
* `%TYPE` ও `%ROWTYPE` ভেরিয়েবলকে schema র সাথে বেঁধে রাখে।
* `SELECT INTO` তে ঠিক একটি row লাগে - নয়তো `NO_DATA_FOUND` বা `TOO_MANY_ROWS`।
* অনেক row প্রসেস করার সবচেয়ে সহজ উপায় cursor FOR লুপ; সম্ভব হলে set-based SQL তবুও দ্রুত।
* debugging আউটপুটের জন্য `DBMS_OUTPUT.PUT_LINE` + `SET SERVEROUTPUT ON`।
* এরপর: block এ নাম ও parameter দিন - stored procedure।
