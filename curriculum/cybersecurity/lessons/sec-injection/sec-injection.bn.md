---
title: "Injection: স্ট্রিং জোড়া দেওয়া কুয়েরি কেন ভাঙে আর parameter কীভাবে ঠিক করে"
objectives:
  - ব্যবহারকারীর ইনপুট SQL স্ট্রিংয়ে জুড়ে দিলে কেন ইনপুটটি কুয়েরিই বদলে দিতে পারে তা সহজ ভাষায় ব্যাখ্যা করা।
  - নিজের in-memory sqlite3 ডেটাবেসে একটি SQL injection বাগ ও তার সমাধান দেখানো।
  - মানের জন্য parameterised query এবং column নামের মতো identifier-এর জন্য allow-list ব্যবহার করা।
  - command injection ও তার নিরাপদ প্যাটার্ন - allow-list থেকে বেছে নেওয়া নির্দিষ্ট argument list - বর্ণনা করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: ইনপুটের ভেতরের quote স্ট্রিং literal-টি আগেভাগে বন্ধ করে দেয়, আর বাকিটা SQL হয়ে যায়। '1'='1' শর্তটি সবসময় সত্য, তাই কুয়েরিটি সব ব্যবহারকারীকে ফেরত দিত।
  - question: এটি কী প্রিন্ট করে?
    explanation: placeholder থাকলে পুরো ইনপুটটি একটি মাত্র মান। ডেটাবেস আক্ষরিকভাবে x' OR '1'='1 নামের ব্যবহারকারী খোঁজে এবং কাউকে পায় না।
  - question: "আপনার ORDER BY <column> দরকার, যেখানে column আসে একটি query parameter থেকে। নিরাপদ পদ্ধতি কোনটি?"
    options:
      - "ORDER BY ? লিখে column-টি parameter হিসেবে পাঠান"
      - "ইনপুট থেকে quote সরিয়ে f-string-এ বসান"
      - "ইনপুটকে অনুমোদিত column নামের একটি নির্দিষ্ট সেটের সাথে মেলান এবং অন্য সবকিছু প্রত্যাখ্যান করুন"
      - "ইনপুটকে double quote দিয়ে মুড়ে দিন"
    explanation: placeholder মান বাঁধে, identifier নয় - ORDER BY ? একটি ধ্রুবক দিয়ে sort করে। column ও table-এর নাম আসতে হবে আপনার লেখা allow-list থেকে।
  - question: ব্যবহারকারীর হয়ে কোনো প্রোগ্রামের সিস্টেম টুল চালানোর সবচেয়ে নিরাপদ উপায় কোনটি?
    options:
      - "ব্যবহারকারীর টেক্সট দিয়ে shell command স্ট্রিং বানিয়ে shell=True দিয়ে চালানো"
      - "ব্যবহারকারীকে নির্দিষ্ট মেনু থেকে একটি কাজ বাছতে দিন, সেটিকে নির্দিষ্ট argument list-এ মেলান এবং shell ছাড়া চালান"
      - "আগে ব্যবহারকারীর টেক্সট থেকে সেমিকোলন ছেঁটে ফেলা"
      - "command-টি root হিসেবে চালানো যাতে ব্যর্থ না হয়"
    explanation: নির্দিষ্ট argument list-এর allow-list থাকলে ব্যবহারকারীর টেক্সট কখনো shell syntax হয় না। আরও ভালো হলো বাইরের command-এর বদলে library ফাংশন ব্যবহার করা।
  - question: ইনপুটে quote থাকলেও parameterised query নিরাপদ কেন?
    options:
      - "driver quote-গুলো মুছে দেয়"
      - "SQL টেক্সট আর মান আলাদাভাবে পাঠানো হয়, তাই মানগুলো কখনো SQL হিসেবে parse হয় না"
      - "SQLite quote উপেক্ষা করে"
      - "এটি শুধু সংখ্যার জন্য নিরাপদ"
    explanation: আগে placeholder সহ statement-টি parse হয়; পরে মানটি সাধারণ ডেটা হিসেবে জোড়া হয়। O'Neil O'Neil-ই থাকে, কুয়েরির গঠন বদলাতে পারে না।
  - question: কোডটি তিনটি মানের একটি লিস্টের জন্য placeholder বানায়। এটি কী প্রিন্ট করে?
    explanation: SQL টেক্সটে থাকে শুধু প্রশ্নবোধক চিহ্ন। তিনটি id আলাদাভাবে parameter হিসেবে যায়, তাই এই f-string statement-এ ব্যবহারকারীর কোনো ডেটা যোগ করে না।
  - question: একটি রিপোর্টিং পেজ শুধু ডেটা পড়ে। parameterised query ছাড়াও, কোনো একটি কুয়েরি বাদ পড়ে গেলে আর কী ক্ষতি সীমিত করে?
    options:
      - "এমন একটি ডেটাবেস অ্যাকাউন্টে সংযোগ করুন যা শুধু পেজের দরকারি table-গুলো পড়তে পারে"
      - "error ঠিক করা সহজ হবে বলে ডেটাবেস administrator হিসেবে সংযোগ করুন"
      - "CSS দিয়ে search box লুকিয়ে দিন"
      - "table-এর লম্বা নাম দিন"
    explanation: Least privilege বাগটি সরায় না, তবে তখন inject করা statement ডেটা বদলাতেও পারে না, অন্য table-এও পৌঁছাতে পারে না।
exercise:
  prompt: >
    `products_in` f-string দিয়ে কুয়েরি বানায়। এটিকে `?` placeholder ব্যবহার করতে বদলান, যাতে তৃতীয় অনুসন্ধানটি
    (একটি injection চেষ্টা) সব পণ্যের বদলে কিছুই না পায়।
  hint: "SQL-টি সাধারণ স্ট্রিং হিসেবে লিখুন, মানের জায়গায় ? দিন, আর db.execute-এর দ্বিতীয় argument হিসেবে (category,) পাঠান।"
---

## কেন এটা গুরুত্বপূর্ণ

Injection (OWASP Top 10:2025-এর A05) ইতিহাসের সবচেয়ে বড় কিছু data breach ঘটিয়েছে: একটি search box স্ট্রিং জোড়া দিয়ে SQL
বানাত বলে পুরো গ্রাহক ডেটাবেস বেরিয়ে গেছে। ভয়ের ব্যাপার হলো বাগটি কত ছোট - একটি f-string - আর সমাধানটিও কত ছোট - একটি
placeholder। *কেন* এটি ভাঙে তা একবার বুঝলে, বাকি ক্যারিয়ার জুড়ে প্রতিটি code review-তে আপনি এটি ধরে ফেলবেন।

এখানকার সব demo চলে আপনার নিজের প্রোগ্রামের বানানো in-memory ডেটাবেসে। যে সিস্টেম আপনার নয় বা যেটি টেস্ট করার লিখিত অনুমতি
নেই, সেখানে কখনো payload চেষ্টা করবেন না; অননুমোদিত প্রবেশ প্রায় সব জায়গায় অপরাধ।

## সহজ ব্যাখ্যা

একটি SQL statement হলো একটি ছোট প্রোগ্রাম। আপনি যখন লেখেন

```python norun
sql = f"SELECT * FROM users WHERE name = '{name}'"
```

তখন আপনি ব্যবহারকারীকে **সেই প্রোগ্রামের একটি অংশ লিখতে দিচ্ছেন**। `name` যদি `sumon` হয়, সব ঠিক। `name` যদি
`x' OR '1'='1` হয়, ইনপুটের প্রথম quote-টি আপনার স্ট্রিং literal *বন্ধ* করে দেয়, আর তার পরের সবকিছু ডেটাবেস SQL কোড হিসেবে
পড়ে:

```text
SELECT * FROM users WHERE name = 'x' OR '1'='1'
                                  ^ your quote ends here, the attacker's SQL starts
```

`'1'='1'` সবসময় সত্য, তাই প্রতিটি সারি মেলে। অন্য ইনপুট কুয়েরির বাকিটা comment করে দিতে পারে (`--`), অন্য table পড়ার জন্য
`UNION SELECT` জুড়ে দিতে পারে, বা স্রেফ কুয়েরিটি ভেঙে দিতে পারে - `O'Neil`-এর মতো নিরীহ নামও এটি ভেঙে দেয়।

সমাধান হলো **parameterised query** (prepared statement-ও বলে): placeholder (sqlite3-তে `?`) সহ SQL টেক্সট আর মানগুলো আলাদা
করে পাঠান। ডেটাবেস আগে statement-টি parse করে, তারপর ফাঁকা জায়গায় ডেটা বসায়। ডেটা কখনো কোড হতে পারে না।

```text
 string building:   "...name = '" + input + "'"   -->  parser sees ONE mixed string  --> input can be code
 parameters:        "...name = ?"  +  (input,)    -->  parser sees SQL, then a value --> input is only data
```

একই ধারণা প্রতিটি interpreter-এ খাটে: shell command, LDAP filter, XPath, template engine এবং HTML (XSS, পরের মডিউল)। যখনই
ডেটা আর কোড এক স্ট্রিংয়ে যায়, injection সম্ভব।

## বাস্তব জীবনের উপমা

একজন ব্যাংক কেরানি একটি ট্রান্সফার ফর্ম পূরণ করেন: "____ টাকা ____ অ্যাকাউন্টে দিন"। গ্রাহক যদি ফর্মে ইচ্ছেমতো লিখতে পারেন,
কেউ লিখবেন "100 টাকা 55 নম্বর অ্যাকাউন্টে, আর 99 নম্বর অ্যাকাউন্টে আরও 1,000,000 দিন"। সাবধানী ব্যাংক এমন ঘর ব্যবহার করে যা
শুধু একটি সংখ্যা ও একটি অ্যাকাউন্ট নম্বর নেয় - ঘরে যা-ই লিখুন, সেটি কেবল টাকার অঙ্ক, কখনো বাড়তি নির্দেশ নয়। placeholder
হলো সেই ঘরগুলো।

## কোড উদাহরণ

আমাদের নিজের ফেলে-দেওয়ার-মতো ডেটাবেসে বাগ ও সমাধান পাশাপাশি:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, role TEXT)")
db.executemany("INSERT INTO users (name, role) VALUES (?, ?)",
               [("nadia", "admin"), ("sumon", "student"), ("o'neil", "student")])

def find_user_unsafe(name):
    sql = f"SELECT id, name, role FROM users WHERE name = '{name}'"   # BUG
    return db.execute(sql).fetchall()

def find_user_safe(name):
    return db.execute("SELECT id, name, role FROM users WHERE name = ?", (name,)).fetchall()

for name in ["sumon", "x' OR '1'='1", "o'neil"]:
    try:
        unsafe = find_user_unsafe(name)
    except sqlite3.Error as error:
        unsafe = f"ERROR: {error}"
    print(f"{name!r}\n  unsafe -> {unsafe}\n  safe   -> {find_user_safe(name)}")
```

আউটপুট:

```text
'sumon'
  unsafe -> [(2, 'sumon', 'student')]
  safe   -> [(2, 'sumon', 'student')]
"x' OR '1'='1"
  unsafe -> [(1, 'nadia', 'admin'), (2, 'sumon', 'student'), (3, "o'neil", 'student')]
  safe   -> []
"o'neil"
  unsafe -> ERROR: near "neil": syntax error
  safe   -> [(3, "o'neil", 'student')]
```

Command injection-ও একই ছাঁচের। ব্যবহারকারীর টেক্সট shell-এ পাঠানোর বদলে তাঁকে মেনু থেকে বাছতে দিন এবং প্রতিটি পছন্দকে একটি
**নির্দিষ্ট argument list**-এর সাথে মেলান:

```python
ALLOWED = {
    "disk": ["df", "-h"],
    "uptime": ["uptime"],
}

def build_command(action):
    if action not in ALLOWED:
        raise ValueError(f"action not allowed: {action!r}")
    return list(ALLOWED[action])        # a list, run later WITHOUT a shell

for request in ["disk", "disk; rm -rf /"]:
    try:
        print(request, "->", build_command(request))
    except ValueError as error:
        print(request, "->", error)
```

এখানে আমরা শুধু argument list *বানাই* (কোনো process চালু হয় না)। আসল টুলে সেটি যেত `subprocess.run(argv)`-এ - একটি লিস্ট, কখনো
স্ট্রিং সহ `shell=True` নয়।

## ধাপে ধাপে বিশ্লেষণ

1. `sqlite3.connect(":memory:")` একটি ব্যক্তিগত ডেটাবেস বানায় যা প্রোগ্রাম শেষে মিলিয়ে যায় - নিখুঁত ল্যাব।
2. insert-গুলো আগে থেকেই placeholder ব্যবহার করছে; parameter `INSERT`, `UPDATE` ও `DELETE`-এও চলে।
3. `sumon` দিলে দুই ফাংশনের ফল মেলে - এজন্যই সাধারণ ডেটা দিয়ে টেস্ট করলে injection বাগ টিকে যায়।
4. `x' OR '1'='1` দিলে অনিরাপদ সংস্করণ **admin সহ সব ব্যবহারকারী** ফেরত দেয়। নিরাপদ সংস্করণ ওই অদ্ভুত আক্ষরিক নামের
   ব্যবহারকারী খোঁজে এবং কাউকে পায় না।
5. `o'neil` দিলে অনিরাপদ সংস্করণ syntax error-এ ভেঙে পড়ে। quote দিলে ভেঙে পড়া প্রায়ই injection বাগের প্রথম লক্ষণ - log-এ
   ব্যবহারকারীর ইনপুটে ঘটা SQL syntax error খুঁজুন।
6. command উদাহরণটি ব্যবহারকারীর টেক্সটকে কখনো shell পর্যন্ত পৌঁছাতে দেয় না। `"disk; rm -rf /"` allow-list-এ নেই, তাই এটিকে
   "পরিষ্কার" না করে সরাসরি প্রত্যাখ্যান করা হয়।

## আরেকটি উদাহরণ

দুই ধরনের অনুসন্ধান মানুষকে প্রায়ই স্ট্রিং জোড়ার দিকে টানে: "এই ক্লাসগুলোর যেকোনোটি" আর "যেসব নামে এই টেক্সট আছে"। দুটিই কেবল
placeholder দিয়ে করা যায়। আমরা আবার নিজেদের in-memory table ব্যবহার করছি।

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE pupils (name TEXT, class TEXT)")
db.executemany("INSERT INTO pupils VALUES (?, ?)",
               [("mim", "six"), ("rony", "seven"), ("tuli", "eight"), ("a_100%", "six")])

def in_classes(classes):
    if not classes:
        return []
    marks = ",".join("?" for _ in classes)          # only "?" characters go into the SQL
    sql = f"SELECT name FROM pupils WHERE class IN ({marks}) ORDER BY name"
    return [row[0] for row in db.execute(sql, classes)]

def name_contains(text):
    text = text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    sql = "SELECT name FROM pupils WHERE name LIKE ? ESCAPE '\\' ORDER BY name"
    return [row[0] for row in db.execute(sql, (f"%{text}%",))]

print(in_classes(["six", "eight"]))
print(in_classes(["six') OR 1=1 --"]))
print(name_contains("m"))
print(name_contains("%"))
print(name_contains("_"))
```

এখানে নতুন যা আছে:

* মানের সংখ্যা বদলায়, তাই আমরা ঠিক ততগুলো `?` চিহ্ন বানাই। f-string-এ থাকে **কেবল** আমাদের নিজের কোডের লেখা টেক্সট, ব্যবহারকারীর
  ইনপুট কখনো নয়।
* খালি লিস্ট আগে সামলানো হয়, কারণ খোঁজার কিছুই নেই।
* `LIKE`-এ `%` ও `_` হলো wildcard। placeholder injection ঠেকায়, কিন্তু একটি একলা `%`-কে সবার সাথে মেলা থেকে ঠেকায় না, তাই আমরা
  wildcard escape করি। এই escape করা `LIKE`-এর অর্থের জন্য, SQL নিরাপত্তার জন্য নয়।
* আউটপুট হলো `['a_100%', 'mim', 'tuli']`, `[]`, `['mim']`, `['a_100%']` এবং `['a_100%']`।

## সাধারণ ভুলগুলো

* **হাতে escape করা** (`name.replace("'", "''")`)। কোনো কেস বাদ পড়া সহজ (backslash, অন্য ধরনের quote, quote ছাড়া সংখ্যার
  ঘর, ভিন্ন ডেটাবেস)। parameter দিয়ে কাজটি driver-কে করতে দিন।
* **মান parameterise করা কিন্তু identifier format করা।** `ORDER BY {column}` তবুও injectable। allow-list ব্যবহার করুন।
* **`%` বা `.format()` ব্যবহার করে একে "parameterised" বলা।** `execute("... = '%s'" % name)` স্ট্রিং জোড়াই। আসলটি হলো
  `execute("... = ?", (name,))`।
* **"ভেতরের" ডেটায় ভরসা।** ব্যবহারকারীর কাছ থেকে আগে সংরক্ষিত মান পরে SQL-এ জুড়লে *second-order* injection হয়।
* **অ্যাপের ডেটাবেস user-কে সর্বক্ষমতাবান admin হিসেবে চালানো।** কোনো বাগ ফসকে গেলে least privilege ক্ষতি সীমিত রাখে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, কোড উদাহরণের in-memory `users` table-এর উপর।

1. **নিরাপদ lookup।** `find_user_safe("nadia")` প্রিন্ট করুন।
   *প্রত্যাশিত:* `[(1, 'nadia', 'admin')]`।
2. **নিরাপদ update।** শুধু placeholder দিয়ে `o'neil`-এর role বদলে `teacher` করুন, তারপর সেই নামের নিরাপদ lookup প্রিন্ট করুন।
   *প্রত্যাশিত:* `[(3, "o'neil", 'teacher')]`।
3. **role অনুযায়ী গণনা।** `SELECT COUNT(*)` ও একটি placeholder দিয়ে `count_role(role)` লিখুন। মূল ডেটার উপর (অনুশীলন 2 বাদ
   দিয়ে) `student`-এর ফলাফল প্রিন্ট করুন, তারপর `' OR 1=1 --`-এর। *প্রত্যাশিত:* `2`, তারপর `0`।

SQL স্ট্রিংয়ের সামনে `f"` টাইপ করতে দেখলে থামুন এবং জিজ্ঞেস করুন বসানো প্রতিটি টুকরো কোথা থেকে এসেছে।

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের কোনো প্রজেক্টে SQL-এর আশেপাশে `execute(f"`, `execute("..." +`, `% (` ও `.format(` খুঁজুন। প্রতিটি placeholder দিয়ে
নতুন করে লিখুন, আর `' OR '1'='1` ও `O'Neil` পাঠিয়ে ফলাফল যাচাই করে এমন একটি unit test যোগ করুন। যেকোনো dynamic column বা sort
order-এর জন্য একটি allow-list লিখুন এবং ভুল মান যে প্রত্যাখ্যাত হয় তার একটি টেস্ট দিন।

## সারসংক্ষেপ

* অবিশ্বস্ত ইনপুট কোডের (SQL, shell, HTML) সাথে এক স্ট্রিংয়ে মিশলে injection হয়।
* Parameterised query কোড ও ডেটা আলাদা পাঠায়, তাই ডেটা কখনো কুয়েরি বদলাতে পারে না।
* Placeholder কেবল মান বাঁধে; column নামের মতো identifier-এর জন্য allow-list লাগে।
* command-এর জন্য: নির্দিষ্ট মেনু থেকে নির্দিষ্ট argument list, কোনো shell নয় - অথবা তার বদলে library কল।
* সাধারণ টেস্ট ডেটা injection লুকিয়ে রাখে; নিজের ল্যাবে সবসময় quote ও চিরচেনা payload দিয়ে টেস্ট করুন।
