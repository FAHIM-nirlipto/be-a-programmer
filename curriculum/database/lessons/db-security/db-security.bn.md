---
title: "Database Security"
objectives:
  - user ও role তৈরি করা এবং least privilege মেনে system ও object privilege দেওয়া।
  - schema owner, application account ও মানুষের account আলাদা রাখা।
  - bind parameter দিয়ে SQL injection ঠেকানো এবং ঝুঁকিপূর্ণ কোড চেনা।
  - Oracle এর unified auditing ও encryption (TDE) ধারণাগত স্তরে বর্ণনা করা।
quiz:
  - question: Oracle এ কোনটি OBJECT privilege নয়, SYSTEM privilege?
    options: ["SELECT ON hr.employees", "CREATE TABLE", "UPDATE (salary) ON hr.employees", "EXECUTE ON hr.payroll"]
    explanation: system privilege যেখানে প্রযোজ্য সেখানেই একটি কাজ করতে দেয় (CREATE TABLE, CREATE SESSION)। object privilege একটি নির্দিষ্ট নামের object এর উপর।
  - question: একটি web অ্যাপ্লিকেশন কেবল product পড়ে এবং order insert করে। তার database account এ কী থাকা উচিত?
    options:
      - "permission error এড়াতে DBA role"
      - "schema র মালিকানা"
      - "একটি role এর মাধ্যমে CREATE SESSION এবং products এ SELECT ও orders ও order_items এ INSERT"
      - "SELECT ANY TABLE"
    explanation: Least privilege - অ্যাপ্লিকেশন ঠিক যেসব কাজ করে শুধু সেগুলো, বেশি কিছু নয়। অ্যাপ compromise হলেও ক্ষতি সীমিত থাকে।
  - question: |
      কোডটি f-string দিয়ে SQL বানায়। name = "x' OR '1'='1" হলে ডেটাবেসে কোন WHERE অংশ পৌঁছায়?
    explanation: input এর ভেতরের quote স্ট্রিং literal বন্ধ করে দেয় এবং বাকিটা SQL হয়ে যায় - OR '1'='1' প্রতিটি row এর জন্য সত্য।
  - question: bind parameter কেন SQL injection ঠেকায়?
    options:
      - "আপনার চেয়ে ভালোভাবে quote escape করে"
      - "SQL এর text আগে parse হয় এবং মানগুলো আলাদা পাঠানো হয়, তাই কোনো মান কখনো SQL কোড হতে পারে না"
      - "মানটি encrypt করে"
      - "কেবল সংখ্যা গ্রহণ করে"
    explanation: bind ব্যবহার করলে ব্যবহারকারীর ডেটা আসার আগেই statement এর গড়ন স্থির হয়ে যায়। ডেটাকে নিছক ডেটা হিসেবেই দেখা হয়।
  - question: এই পাইথন কোড কী প্রিন্ট করে?
    explanation: কেবল স্থির তালিকার মানই কখনো SQL text এ বসানো হয়। অন্য কিছু হলে default এ ফিরে যায়, তাই আক্রমণের লেখাটি কখনো ডেটাবেসে পৌঁছায় না।
  - question: ব্যবহারকারী বেছে নিতে পারেন রিপোর্ট কোন কলাম দিয়ে sort হবে। এখানে bind parameter কেন যথেষ্ট নয়?
    options:
      - "ORDER BY এর সাথে bind parameter ধীর"
      - "bind parameter কেবল একটি মান বহন করতে পারে, কলামের নাম নয়, তাই নামটি allow-list এর বিপরীতে যাচাই করতে হয়"
      - "ORDER BY আক্রমণ করা যায় না"
      - "কলামের নাম encrypt করা থাকে"
    explanation: "ORDER BY ? একটি ধ্রুব মান দিয়ে sort করে, ওই নামের কলাম দিয়ে নয়। identifier আসতে হবে আপনার কোডের স্থির তালিকা থেকে (অথবা PL/SQL এ DBMS_ASSERT দিয়ে যাচাই হয়ে)।"
exercise:
  prompt: >
    `find_user()` ব্যবহারকারীর input স্ট্রিংয়ে জুড়ে SQL বানায়, তাই আক্রমণের input প্রথম ব্যবহারকারী হিসেবে ঢুকে পড়ে।
    `?` bind parameter দিয়ে নতুন করে লিখুন। প্রোগ্রামকে প্রিন্ট করতে হবে `found rina`, তারপর `no user`।
  hint: f-string এর জায়গায় "SELECT name FROM users WHERE name = ?" বসান এবং execute এর দ্বিতীয় আর্গুমেন্ট হিসেবে (name,) দিন।
---

## কেন এটা গুরুত্বপূর্ণ

একটি ডেটাবেসে ঠিক সেটাই থাকে যা আক্রমণকারীরা চায়: গ্রাহকের পরিচয়, password, বেতন, card token, চিকিৎসা রেকর্ড। বেশিরভাগ আসল
breach অভিনব কিছু নয়। আসে অতিরিক্ত privilege ওয়ালা application account থেকে, ভাগাভাগি করা admin password থেকে, স্ট্রিং জোড়া
দিয়ে বানানো কুয়েরি থেকে, অথবা রাত 3টায় কেউ একটি টেবিল export করল আর কেউ টের পেল না - এভাবে। GDPR ও বাংলাদেশের ডেটা সুরক্ষা
বিধির মতো আইন এসব ভুলকে ব্যয়বহুল করে তোলে। security এমন আলাদা কাজ নয় যা "security টিম" এর হাতে তুলে দেবেন - প্রতিটি
developer ও DBA এর একটি অংশের দায় বহন করেন।

## সহজ ব্যাখ্যা

database security চারটি প্রশ্নের উপর দাঁড়িয়ে:

1. **আপনি কে?** (authentication) - প্রতিটি মানুষ ও প্রতিটি অ্যাপ্লিকেশনের নিজের account। ভাগাভাগি করা login নয়।
2. **আপনি কী করতে পারেন?** (authorisation) - privilege, role এ গুচ্ছ করে, **least privilege** নীতিতে দেওয়া: ঠিক যতটুকু লাগে,
   তার বেশি নয়।
3. **আপনি কী করেছেন?** (auditing) - গুরুত্বপূর্ণ কাজগুলো এমন জায়গায় রেকর্ড হয় যা কর্তা নিজে মুছতে পারেন না।
4. **কেউ disk বা traffic চুরি করলে?** (encryption) - সংরক্ষিত ও চলাচলরত ডেটা encrypt করা।

Oracle এ একটি **user** একই সাথে একটি **schema**: user যে object তৈরি করে সেগুলো তার (`hr.employees`)। ভালো অভ্যাস তিন ধরনের
account আলাদা রাখে:

* **schema owner** (`HR`) যে টেবিলগুলোর মালিক - locked, কেবল পরিবর্তন deploy করতে ব্যবহৃত;
* **application account** (`HR_APP`) যার নিজের কিছু নেই এবং ঠিক দরকারি privilege টুকুই পায়;
* মানুষের **ব্যক্তিগত account** (`RINA_DBA`, `SAMI_DEV`), যাতে audit রেকর্ডে একজন মানুষের নাম থাকে।

privilege দুই ধরনের। **System privilege** সাধারণভাবে একটি কাজ করতে দেয় (`CREATE SESSION`, `CREATE TABLE`,
`SELECT ANY TABLE`)। **Object privilege** একটি object এর উপর একটি কাজ করতে দেয় (`SELECT ON hr.employees`, `EXECUTE ON
hr.payroll`)। `ANY` ধরনের system privilege ও `DBA` role কোনো অ্যাপ্লিকেশনের জন্য প্রায় কখনোই ঠিক নয়।

## বাস্তব জীবনের উপমা

একটি হাসপাতাল। প্রত্যেকের নিজের ID badge আছে (authentication) - কেউ প্রধান ডাক্তারেরটা ধার করে না। badge কেবল আপনার কাজের
দরকারি দরজা খোলে: পরিচ্ছন্নতাকর্মী ward এ ঢুকতে পারেন কিন্তু ওষুধের আলমারিতে নয়, nurse chart পড়তে পারেন কিন্তু বেতন বদলাতে
পারেন না ("nurse" এর মতো role দিয়ে least privilege)। ওষুধের আলমারি প্রতিটি খোলা badge নম্বরসহ লগ করে (auditing), আর
হাসপাতাল থেকে বের হওয়া রোগীর ফাইল থাকে তালাবদ্ধ ব্যাগে (encryption)।

## ছবিতে ব্যাখ্যা

```text
  মানুষ ও প্রোগ্রাম             role                    HR schema র উপর object privilege
 +--------------+      +------------------+      +-----------------------------------+
 | HR_APP       |----->| HR_APP_ROLE      |----->| SELECT ON hr.departments          |
 | (web app)    |      |                  |      | SELECT, INSERT, UPDATE ON         |
 +--------------+      +------------------+      |        hr.employees               |
 | SAMI_DEV     |----->| HR_READONLY      |----->| SELECT ON hr.employees, hr.jobs   |
 +--------------+      +------------------+      +-----------------------------------+
 | HR (owner)   |  ACCOUNT LOCK - টেবিলের মালিক, দৈনন্দিন কাজে কেউ এতে login করে না
 +--------------+
        সবকিছু ----> UNIFIED AUDIT TRAIL (কে, কী, কখন, কোথা থেকে)
```

## কোড উদাহরণ

`hr` schema র জন্য Oracle 19c/23ai সেটআপ, administrator হিসেবে চালানো। Oracle Database Free তে অনুশীলন করুন
(`docker run -d -p 1521:1521 -e ORACLE_PWD=Learn123 container-registry.oracle.com/database/free`, তারপর SQLcl দিয়ে
`sql system/Learn123@localhost/FREEPDB1`):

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

Oracle 23ai **schema-level privilege** ও যোগ করেছে (`GRANT SELECT ANY TABLE ON SCHEMA hr TO hr_readonly;`), যা সব schema তে
প্রবেশাধিকার না দিয়েই ওই schema র ভবিষ্যৎ টেবিলগুলোও আওতায় আনে। **Transparent Data Encryption (TDE)** wallet/keystore এ রাখা
key দিয়ে disk এ tablespace encrypt করে, আর network encryption (TLS বা Oracle native encryption) traffic রক্ষা করে।

SQLite এ কোনো user-ই নেই - যে ফাইলটি খুলতে পারে সে-ই পড়তে পারে, তাই প্রবেশ নিয়ন্ত্রণ হয় file permission দিয়ে। কিন্তু সবচেয়ে
সাধারণ আক্রমণ, **SQL injection**, ঘটে অ্যাপ্লিকেশনে এবং যেকোনো জায়গায় দেখানো যায়। চালিয়ে দেখুন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `CREATE USER ... QUOTA 0` এমন account তৈরি করে যা ডেটা রাখতে পারে না - এটি নিছক একজন "caller"।
2. `GRANT CREATE SESSION` হলো login এর system privilege; এটি ছাড়া account টি সংযোগই করতে পারে না।
3. role object privilege গুলো গুচ্ছ করে। আলাদা privilege এর বদলে role দিলে দ্বিতীয় application server বা নতুন সহকর্মী যোগ
   হলেও permission সঙ্গতিপূর্ণ থাকে।
4. `GRANT EXECUTE ON hr.payroll` অ্যাপকে বেতনের উপর সরাসরি `UPDATE` ছাড়াই package এর procedure চালাতে দেয়; package টি
   মালিকের অধিকারে (definer's rights) চলে এবং নিয়ম প্রয়োগ করে।
5. column-level `UPDATE (phone)` privilege কে টেবিলের চেয়েও ছোট পরিসরে সীমিত করে।
6. `ALTER USER hr ACCOUNT LOCK` - মালিক আছে, কিন্তু দৈনন্দিন কাজে কেউ তাতে login করে না।
7. audit policy রেকর্ড করে কে `employees` পড়ল বা বদলাল; trail থাকে `UNIFIED_AUDIT_TRAIL` এ।
8. পাইথন demo তে অনিরাপদ কুয়েরি দুটি row-ই ফেরত দেয় - আক্রমণকারী CEO র বেতন দেখে ফেলে। bind করা সংস্করণ ওই অদ্ভুত স্ট্রিংয়ের
   হুবহু সমান email খোঁজে এবং কিছুই পায় না।

## আরেকটি উদাহরণ

bind parameter **মান** রক্ষা করে। এটি কলামের নাম বা sort এর দিকের জায়গায় বসতে পারে না, অথচ "sort by" বোতাম ওয়ালা রিপোর্ট
স্ক্রিনে ঠিক সেটাই লাগে। নিরাপদ কৌশল হলো **allow-list**: ব্যবহারকারী একটি key বাছেন, আর কোন SQL text তার সাথে যাবে তা ঠিক করে
আপনার কোড।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE employees (name TEXT, salary INTEGER, dept TEXT)")
db.executemany("INSERT INTO employees VALUES (?, ?, ?)",
               [("Rina", 65000, "QA"), ("Arnob", 190000, "Data"), ("Sami", 90000, "QA")])

SORTS = {"name": "name", "pay": "salary DESC"}


def report(dept, sort_key):
    order_by = SORTS.get(sort_key)
    if order_by is None:
        raise ValueError("unknown sort key")
    sql = f"SELECT name FROM employees WHERE dept = ? ORDER BY {order_by}"
    return [row[0] for row in db.execute(sql, (dept,))]


print(report("QA", "name"))
print(report("QA", "pay"))
print(report("QA' OR '1'='1", "name"))
try:
    report("QA", "salary; DROP TABLE employees")
except ValueError as e:
    print("rejected:", e)
```

এখানে নতুন যা আছে:

* f-string টি **এখানে** নিরাপদ, কারণ `order_by` কেবল প্রোগ্রামারের লেখা দুটি স্ট্রিংয়ের একটি হতে পারে। ব্যবহারকারীর লেখা
  ব্যবহৃত হয় dictionary র key হিসেবে, কখনো SQL হিসেবে নয়।
* `dept` মানটি এখনো bind parameter হিসেবেই যায়। একই কুয়েরিতে দুটি কৌশলই ব্যবহৃত।
* `dept` দিয়ে injection চেষ্টাটি ওই অদ্ভুত নামের কোনো department খুঁজে পায় না, এইটুকুই।
* আউটপুট হলো `['Rina', 'Sami']`, `['Sami', 'Rina']`, `[]` এবং `rejected: unknown sort key`।

## সাধারণ ভুলগুলো

* **অ্যাপ্লিকেশন schema owner বা `SYSTEM` হিসেবে সংযোগ করা।** একটি বাগ বা চুরি যাওয়া password, আর আক্রমণকারী টেবিল drop করতে
  পারে।
* **`DBA` বা `... ANY ...` privilege "সাময়িকভাবে" দেওয়া** - সাময়িক grant স্থায়ী হয়ে যায়।
* **ভাগাভাগি করা account।** পাঁচজন `admin` ব্যবহার করলে audit trail বলতে পারে না কাজটি কে করেছে।
* **স্ট্রিং জোড়া দেওয়া SQL**, PL/SQL এর `EXECUTE IMMEDIATE 'SELECT ... ' || p_name` সহ। `USING` bind ব্যবহার করুন, আর যেসব
  identifier bind করা যায় না সেগুলো `DBMS_ASSERT` দিয়ে যাচাই করুন।
* bind না করে **হাতে quote escape করা** - সবসময় একটি edge case থেকে যায় যা আপনি ভাবেননি।
* **source code বা Git এ password।** secret store বা Oracle wallet ব্যবহার করুন।
* **কখনো privilege পর্যালোচনা না করা।** নিয়মিত `DBA_SYS_PRIVS`, `DBA_TAB_PRIVS` ও `DBA_ROLE_PRIVS` query করুন এবং অব্যবহৃতগুলো
  revoke করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **bind করুন।** `"... WHERE email = '" + email + "'"` কে `?` দিয়ে নতুন করে লিখুন এবং `email` কলাম আছে এমন যেকোনো টেবিলে
   `x' OR '1'='1` input দিয়ে চালান। *প্রত্যাশিত:* কোনো row নেই।
2. **Least privilege।** একটি reporting tool কেবল `hr.employees` ও `hr.jobs` পড়ে। তার account `REPORT_APP` এর grant গুলো লিখুন।
   *প্রত্যাশিত:* `CREATE SESSION` এবং দুটি `SELECT` object grant (সরাসরি বা role এর মাধ্যমে), আর কিছু নয়।
3. **allow-list বাড়ান।** আরেকটি উদাহরণে `dept_pay` নামে একটি sort key যোগ করুন যা `dept` দিয়ে, তারপর বেতন বেশি থেকে কম ক্রমে
   sort করে, এবং সব employee প্রিন্ট করুন। *প্রত্যাশিত:* `Arnob`, `Sami`, `Rina`।

অনুশীলন 3 এ `WHERE` অংশটি দ্বিতীয় একটি ফাংশনে বাদ দিন; ব্যবহারকারীর লেখা থেকে সেটি বানাবেন না।

## ছোট অ্যাসাইনমেন্ট

`shop` ডেটাবেসের account ও role নকশা করুন: একটি storefront অ্যাপ্লিকেশন, stock হালনাগাদ করে এমন একটি warehouse অ্যাপ্লিকেশন,
payment পড়েন এমন একজন finance analyst, এবং দুজন DBA। প্রত্যেকের হুবহু grant গুলো তালিকা করুন। তারপর Oracle statement গুলো
লিখে Oracle Database Free তে প্রতিটি account এ login করে এমন কিছু করার চেষ্টা করুন যা তার পারা উচিত **নয়** (প্রত্যাশিত উত্তর
`ORA-01031: insufficient privileges` বা `ORA-00942`)। শেষে নিজের পুরনো কোনো প্রজেক্টে স্ট্রিং জোড়া দিয়ে বানানো SQL খুঁজে ঠিক
করুন।

## সারসংক্ষেপ

* প্রত্যেককে আলাদাভাবে authenticate করুন; role ও least privilege দিয়ে authorise করুন; গুরুত্বপূর্ণ কাজ audit করুন; encrypt করুন।
* schema owner, application ও ব্যক্তিগত account আলাদা রাখুন; owner কে lock করুন।
* system privilege ব্যাপকভাবে কাজ করে, object privilege একটি object এর উপর - পরেরটি বেছে নিন।
* bind parameter SQL injection থামায়, কারণ ডেটা কখনো SQL কোড হতে পারে না।
* unified auditing রেকর্ড করে কে কী করল; TDE সংরক্ষিত ডেটা রক্ষা করে।
* এরপর: ডেটাবেস দ্রুত করা - performance tuning।
