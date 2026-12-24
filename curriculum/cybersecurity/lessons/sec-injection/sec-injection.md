---
id: sec-injection
title: "Injection: Why String-Built Queries Break and How Parameters Fix Them"
module: sec-injection
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-owasp-top10]
objectives:
  - Explain in plain words why gluing user input into a SQL string lets the input change the query.
  - Demonstrate a SQL injection bug and its fix against your own in-memory sqlite3 database.
  - Use parameterised queries for values and allow-lists for identifiers such as column names.
  - Describe command injection and the safe pattern - fixed argument lists chosen from an allow-list.
challenges: [sec-injection-ch-parameterise-lookup, sec-injection-ch-sort-allow-list, sec-injection-ch-escaping-is-not-enough]
quiz:
  - type: output
    question: What does this print?
    code: |
      name = "x' OR '1'='1"
      print(f"SELECT * FROM users WHERE name = '{name}'")
    answer: "SELECT * FROM users WHERE name = 'x' OR '1'='1'"
    explanation: The quote inside the input closes the string literal early, and the rest becomes SQL. The condition '1'='1' is always true, so the query would return every user.
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (name TEXT)")
      db.execute("INSERT INTO t VALUES ('ana')")
      rows = db.execute("SELECT * FROM t WHERE name = ?", ("x' OR '1'='1",)).fetchall()
      print(len(rows))
    answer: "0"
    explanation: With a placeholder the whole input is one value. The database looks for a user literally named x' OR '1'='1 and finds none.
  - type: choice
    question: "You need ORDER BY <column> where the column comes from a query parameter. What is the safe approach?"
    options:
      - "Use ORDER BY ? and pass the column as a parameter"
      - "Remove quotes from the input, then put it in the f-string"
      - "Map the input to a fixed set of allowed column names and reject anything else"
      - "Wrap the input in double quotes"
    answer: 2
    explanation: Placeholders bind values, not identifiers - ORDER BY ? sorts by a constant. Column and table names must come from an allow-list you wrote.
  - type: choice
    question: Which is the safest way for a program to run a system tool on behalf of a user?
    options:
      - "Build a shell command string with the user's text and run it with shell=True"
      - "Let the user pick an action from a fixed menu, map it to a fixed argument list, and run it without a shell"
      - "Strip semicolons from the user's text first"
      - "Run the command as root so it cannot fail"
    answer: 1
    explanation: An allow-list of fixed argument lists means user text never becomes shell syntax. Better still, use a library function instead of an external command at all.
  - type: choice
    question: Why is a parameterised query safe even when the input contains quotes?
    options:
      - "The driver deletes the quotes"
      - "The SQL text and the values are sent separately, so the values are never parsed as SQL"
      - "SQLite ignores quotes"
      - "It is only safe for numbers"
    answer: 1
    explanation: The statement is parsed first with a placeholder; the value is attached afterwards as plain data. O'Neil stays O'Neil and cannot change the query's structure.
  - type: output
    question: The code builds placeholders for a list of three values. What does it print?
    code: |
      ids = [7, 9, 12]
      marks = ",".join("?" for _ in ids)
      print(f"SELECT * FROM t WHERE id IN ({marks})")
    answer: "SELECT * FROM t WHERE id IN (?,?,?)"
    explanation: The SQL text contains only question marks. The three ids are sent separately as parameters, so this f-string adds no user data to the statement.
  - type: choice
    question: A reporting page only ever reads data. Besides parameterised queries, what further limits the damage if one query is missed?
    options:
      - "Connect with a database account that can only read the tables the page needs"
      - "Connect as the database administrator so that errors are easier to fix"
      - "Hide the search box with CSS"
      - "Use longer table names"
    answer: 0
    explanation: Least privilege does not remove the bug, but an injected statement can then neither change data nor reach other tables.
exercise:
  prompt: >
    `products_in` builds its query with an f-string. Change it to use a `?` placeholder so that the third search
    (an injection attempt) finds nothing instead of every product.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (name TEXT, category TEXT)")
    db.executemany("INSERT INTO products VALUES (?, ?)",
                   [("pen", "office"), ("stapler", "office"), ("mango", "food"), ("rice", "food")])

    def products_in(category):
        sql = f"SELECT name FROM products WHERE category = '{category}' ORDER BY name"
        return [row[0] for row in db.execute(sql)]

    for search in ["office", "food", "' OR 1=1 --"]:
        print(search, "->", products_in(search))
  expectedOutput: |
    office -> ['pen', 'stapler']
    food -> ['mango', 'rice']
    ' OR 1=1 -- -> []
  hint: "Write the SQL as a normal string with ? where the value goes, and pass (category,) as the second argument to db.execute."
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (name TEXT, category TEXT)")
    db.executemany("INSERT INTO products VALUES (?, ?)",
                   [("pen", "office"), ("stapler", "office"), ("mango", "food"), ("rice", "food")])

    def products_in(category):
        sql = "SELECT name FROM products WHERE category = ? ORDER BY name"
        return [row[0] for row in db.execute(sql, (category,))]

    for search in ["office", "food", "' OR 1=1 --"]:
        print(search, "->", products_in(search))
---

## Why it matters

Injection (A05 in the OWASP Top 10:2025) has caused some of the largest data breaches in history: whole customer
databases dumped because one search box built its SQL by gluing strings together. The frightening part is how
small the bug is - one f-string - and how small the fix is - one placeholder. Once you understand *why* it breaks,
you will spot it in every code review for the rest of your career.

All demos here run against an in-memory database that your own program creates. Never try payloads on systems you
do not own or have written permission to test; unauthorised access is a crime almost everywhere.

## The simple explanation

A SQL statement is a little program. When you write

```python norun
sql = f"SELECT * FROM users WHERE name = '{name}'"
```

you are letting the user **write part of that program**. If `name` is `sumon`, all is well. If `name` is
`x' OR '1'='1`, the first quote in the input *closes* your string literal, and everything after it is read by the
database as SQL code:

```text
SELECT * FROM users WHERE name = 'x' OR '1'='1'
                                  ^ your quote ends here, the attacker's SQL starts
```

`'1'='1'` is always true, so every row matches. Other inputs can comment out the rest of the query (`--`), append a
`UNION SELECT` that reads other tables, or simply crash the query - even an honest name such as `O'Neil` breaks it.

The fix is a **parameterised query** (also called a prepared statement): you send the SQL text with a placeholder
(`?` in sqlite3) and the values separately. The database parses the statement first, then fills the hole with data.
Data can never become code.

```text
 string building:   "...name = '" + input + "'"   -->  parser sees ONE mixed string  --> input can be code
 parameters:        "...name = ?"  +  (input,)    -->  parser sees SQL, then a value --> input is only data
```

The same idea applies to every interpreter: shell commands, LDAP filters, XPath, template engines, and HTML (XSS,
next module). Whenever data and code travel in one string, injection is possible.

## Real-world analogy

A bank clerk fills in a transfer form: "Pay ____ taka to account ____". If customers are allowed to write on the
form freely, someone writes "100 taka to account 55, and also pay 1,000,000 to account 99". A careful bank uses
boxes that only accept a number and an account number - whatever you write in the box is just the amount, never an
extra instruction. Placeholders are those boxes.

## Code example

The bug and the fix side by side, against our own throw-away database:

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

Output:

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

Command injection follows the same pattern. Instead of passing user text to a shell, let the user choose from a
menu and map each choice to a **fixed list of arguments**:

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

Here we only *build* the argument list (no process is started). In a real tool it would be passed to
`subprocess.run(argv)` - a list, never `shell=True` with a string.

## Step-by-step walkthrough

1. `sqlite3.connect(":memory:")` creates a private database that disappears when the program ends - a perfect lab.
2. The inserts already use placeholders; parameters work for `INSERT`, `UPDATE` and `DELETE` too.
3. With `sumon`, both functions agree - which is why injection bugs survive testing with normal data.
4. With `x' OR '1'='1`, the unsafe version returns **all users, including the admin**. The safe version searches
   for a user with that odd literal name and finds none.
5. With `o'neil`, the unsafe version crashes with a syntax error. Crashes on quotes are often the first sign of an
   injection bug - in logs, look for SQL syntax errors triggered by user input.
6. The command example never lets user text reach a shell. `"disk; rm -rf /"` is not in the allow-list, so it is
   rejected outright instead of being "cleaned".

## Another worked example

Two searches often tempt people back to string building: "any of these classes" and "names containing this text".
Both can be done with placeholders only. We use our own in-memory table again.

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

What is new here:

* The number of values changes, so we build the right number of `?` marks. The f-string holds **only** text that our
  own code wrote, never user input.
* An empty list is handled first, because there is nothing to search for.
* In `LIKE`, `%` and `_` are wildcards. A placeholder stops injection, but it does not stop a lone `%` from matching
  everyone, so we escape the wildcards. This escaping is about `LIKE` meaning, not about SQL safety.
* The output is `['a_100%', 'mim', 'tuli']`, `[]`, `['mim']`, `['a_100%']` and `['a_100%']`.

## Common mistakes

* **Escaping by hand** (`name.replace("'", "''")`). It is easy to miss a case (backslashes, other quote types,
  numeric fields without quotes, different databases). Let the driver do it with parameters.
* **Parameterising values but formatting identifiers.** `ORDER BY {column}` is still injectable. Use an allow-list.
* **Using `%` or `.format()` and calling it "parameterised".** `execute("... = '%s'" % name)` is string building.
  The real thing is `execute("... = ?", (name,))`.
* **Trusting "internal" data.** A value stored earlier from a user and later glued into SQL causes *second-order*
  injection.
* **Running the app's database user as an all-powerful admin.** Least privilege limits the damage if a bug slips
  through.

## Try it yourself

Three short drills. Write each one in the Playground, against the in-memory `users` table from the code example.

1. **Safe lookup.** Print `find_user_safe("nadia")`.
   *Expected:* `[(1, 'nadia', 'admin')]`.
2. **Safe update.** With placeholders only, change the role of `o'neil` to `teacher`, then print the safe lookup for
   that name. *Expected:* `[(3, "o'neil", 'teacher')]`.
3. **Count by role.** Write `count_role(role)` using `SELECT COUNT(*)` and a placeholder. On the original data (leave
   out drill 2), print the result for `student`, then for `' OR 1=1 --`.
   *Expected:* `2`, then `0`.

If you catch yourself typing `f"` in front of a SQL string, stop and ask where each inserted piece came from.

## Mini assignment

Search one of your own projects for `execute(f"`, `execute("..." +`, `% (` and `.format(` near SQL. Rewrite every
hit with placeholders, and add a unit test that sends `' OR '1'='1` and `O'Neil` and checks the results. For any
dynamic column or sort order, write an allow-list and a test that a bad value is rejected.

## Summary

* Injection happens when untrusted input is mixed into code (SQL, shell, HTML) in one string.
* Parameterised queries send code and data separately, so data can never change the query.
* Placeholders bind values only; identifiers like column names need an allow-list.
* For commands: a fixed menu mapped to fixed argument lists, no shell - or a library call instead.
* Normal test data hides injection; always test with quotes and classic payloads in your own lab.
