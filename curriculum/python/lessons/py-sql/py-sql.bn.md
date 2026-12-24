---
title: sqlite3 দিয়ে পাইথন থেকে SQL ডেটাবেস
objectives:
  - sqlite3 module দিয়ে একটি SQLite ডেটাবেসে connect করা, টেবিল তৈরি ও সারি insert করা।
  - SQL স্ট্রিং জোড়া না দিয়ে সবসময় ? placeholder দিয়ে মান পাঠানো।
  - fetchone, fetchall, iteration এবং sqlite3.Row দিয়ে ফলাফল পড়া।
  - commit, rollback ও connection context manager দিয়ে transaction নিয়ন্ত্রণ করা এবং IntegrityError সামলানো।
quiz:
  - question: ব্যবহারকারীর টাইপ করা নাম দিয়ে একজন user খোঁজার নিরাপদ লাইন কোনটি?
    options:
      - "cur.execute(f\"SELECT * FROM users WHERE name = '{name}'\")"
      - "cur.execute(\"SELECT * FROM users WHERE name = ?\", (name,))"
      - "cur.execute(\"SELECT * FROM users WHERE name = \" + name)"
      - "cur.execute(\"SELECT * FROM users WHERE name = %s\" % name)"
    explanation: placeholder মানটিকে SQL টেক্সট থেকে আলাদাভাবে পাঠায়, তাই মানের ভেতরের উদ্ধৃতিচিহ্ন কুয়েরি বদলাতে পারে না (SQL injection হয় না)।
  - question: এটি কী প্রিন্ট করে?
    explanation: fetchone একটি সারি tuple হিসেবে ফেরত দেয়, যাতে প্রতিটি select করা কলামের জন্য একটি মান থাকে।
  - question: একটি sqlite3 connection এর ক্ষেত্রে `with con:` কী করে?
    options:
      - connection খোলে ও বন্ধ করে
      - ব্লক সফল হলে transaction commit করে, exception উঠলে rollback করে; connection খোলা থাকে
      - ডেটাবেস ফাইল চিরতরে lock করে
      - কিছুই করে না
    explanation: connection context manager সামলায় transaction, connection এর আয়ু নয়। con.close() আলাদা করে কল করুন (অথবা contextlib.closing ব্যবহার করুন)।
  - question: "`execute(sql, (name,))` এ `(name,)` এর শেষে কমা কেন?"
    options:
      - শুধু লেখার স্টাইল
      - কমা ছাড়া (name) শুধুই একটি স্ট্রিং, আর sqlite3 প্রতিটি অক্ষরকে আলাদা parameter ধরবে
      - এতে কুয়েরি দ্রুত হয়
      - SQL এর নিয়মে এটি বাধ্যতামূলক
    explanation: এক উপাদানের tuple এর জন্য কমা লাগে। 5 অক্ষরের স্ট্রিং দিলে 5 টি parameter যেত এবং ProgrammingError উঠত।
  - question: এটি কী প্রিন্ট করে?
    explanation: UNIQUE constraint ডুপ্লিকেটটি প্রত্যাখ্যান করে; প্রথম সারিটি আগের মতোই আছে।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু pen আর pad WHERE clause এর সাথে মেলে, তাই rowcount হলো 2। stock হয় 2, 0 আর 8, যার যোগফল 10।
  - question: একটি ফাংশন দুটি UPDATE দিয়ে এক অ্যাকাউন্ট থেকে অন্য অ্যাকাউন্টে টাকা পাঠায়, আর দ্বিতীয়টিতে error ওঠে। কী ডেটা সঠিক রাখে?
    options:
      - প্রতিটি UPDATE এর পর commit() কল করা
      - দুটি UPDATE কে একই transaction এ চালানো, যেমন `with con:` এর ভেতরে
      - update করার আগে SELECT * ব্যবহার করা
      - দুটি আলাদা connection এ UPDATE চালানো
    explanation: একই transaction এ থাকলে ব্যর্থতা প্রথম UPDATE কেও rollback করে। মাঝখানে commit করলে এক অ্যাকাউন্ট থেকে টাকা কেটে যেত কিন্তু অন্যটিতে কখনো যোগ হতো না।
exercise:
  prompt: >
    in-memory ডেটাবেসে একটি `books` টেবিল তৈরি করুন, `executemany` ও ? placeholder দিয়ে তিনটি বই insert করুন, তারপর
    2000 এর পরে প্রকাশিত বইয়ের শিরোনাম বছর অনুযায়ী সাজিয়ে প্রতি লাইনে `year title` আকারে প্রিন্ট করুন।
  hint: "CREATE TABLE books (title TEXT, year INTEGER); তারপর con.executemany(\"INSERT INTO books VALUES (?, ?)\", books); তারপর SELECT year, title ... WHERE year > ? ORDER BY year।"
---

## কেন এটা গুরুত্বপূর্ণ

কয়েকশ রেকর্ডের জন্য ফাইল আর JSON ই যথেষ্ট। বাস্তব অ্যাপ্লিকেশন - দোকান, স্কুল ব্যবস্থা, booking টুল - এর হাজার বা লক্ষ
লক্ষ সারি রাখতে হয়, দ্রুত খুঁজতে হয়, একসাথে দুটি ঘটনা ঘটলেও ডেটা সঙ্গতিপূর্ণ রাখতে হয় এবং কোনো update এর অর্ধেক যেন
কখনো না হারায়। **relational database** ঠিক এই কাজই করে, আর তার সাথে কথা বলার ভাষা হলো **SQL**।

পাইথনের সাথে আসে `sqlite3`, standard library তে থাকা একটি সম্পূর্ণ SQL ডেটাবেস engine। কোনো সার্ভার নেই, ইনস্টলেশন
নেই: পুরো ডেটাবেসটি একটি ফাইল (বা memory তে থাকে)। এটি ফোন, ব্রাউজার আর অসংখ্য টুলে ব্যবহৃত হয়, এবং যে ধারণাগুলো -
connection, cursor, placeholder, transaction - পরে PostgreSQL বা MySQL এর সাথে কাজ করার সময় হুবহু একই থাকবে, সেগুলো
শেখার জন্য এটিই আদর্শ জায়গা।

## সহজ ব্যাখ্যা

* **connection** (`sqlite3.connect("shop.db")` বা `":memory:"`) হলো ডেটাবেসের সাথে আপনার session।
* `execute(sql, parameters)` একটি SQL statement চালায়। এটি একটি **cursor** ফেরত দেয় - ফলাফলের সারিগুলোর উপর একটি
  iterator।
* **Placeholder** (`?`) চিহ্নিত করে মান কোথায় বসবে। মানগুলো আপনি আলাদাভাবে tuple হিসেবে পাঠান। কখনো নিজে SQL স্ট্রিংয়ে
  মান বসাবেন না।
* ডিফল্টে প্রতিটি সারি আসে **tuple** হিসেবে। কলামের নাম ধরে পড়তে `con.row_factory = sqlite3.Row` সেট করুন।
* পরিবর্তনগুলো ঘটে একটি **transaction** এর ভেতরে। `con.commit()` এর পরেই সেগুলো স্থায়ী হয়। `con.rollback()` শেষ commit
  এর পরের সবকিছু বাতিল করে।
* constraint (`PRIMARY KEY`, `UNIQUE`, `NOT NULL`, `CHECK`, foreign key) ডেটাবেস নিজেই প্রয়োগ করে; কোনোটি লঙ্ঘন করলে
  `sqlite3.IntegrityError` ওঠে।

## বাস্তব জীবনের উপমা

ব্যাংকের teller কাউন্টার। আপনি (পাইথন) teller (ডেটাবেস) কে দেন পূরণ করার একটি ফর্ম (ফাঁকা ঘর সহ SQL) এবং আলাদাভাবে
ফাঁকা ঘরের মানগুলো (parameter)। teller কখনো আপনাকে তার খাতায় সরাসরি লিখতে দেয় না - এজন্যই placeholder নিরাপদ।
transaction হলো টাকা পাঠানোর slip এর মতো: এক অ্যাকাউন্ট থেকে debit আর অন্যটিতে credit শেষে একসাথে সিল হয় (commit),
নাহলে পুরো slip টাই ছিঁড়ে ফেলা হয় (rollback)। এক অ্যাকাউন্ট থেকে টাকা কাটা হয়েছে কিন্তু অন্যটিতে যোগ হয়নি - এমন
অবস্থা কেউ কখনো দেখে না।

## কোড উদাহরণ

```python
import sqlite3

con = sqlite3.connect(":memory:")          # use a file name like "shop.db" to persist data
con.row_factory = sqlite3.Row               # rows behave like read-only dicts
con.execute("PRAGMA foreign_keys = ON")     # SQLite needs this to enforce foreign keys

con.executescript("""
CREATE TABLE customers (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);
CREATE TABLE orders (
    id          INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    amount      REAL NOT NULL CHECK (amount > 0)
);
""")

# insert with placeholders; lastrowid gives the new primary key
cur = con.execute("INSERT INTO customers (name, email) VALUES (?, ?)", ("Rina", "rina@example.com"))
rina_id = cur.lastrowid
con.execute("INSERT INTO customers (name, email) VALUES (?, ?)", ("O'Brien", "ob@example.com"))
con.executemany(
    "INSERT INTO orders (customer_id, amount) VALUES (?, ?)",
    [(rina_id, 250.0), (rina_id, 99.5), (2, 40.0)],
)
con.commit()

# query with a JOIN and GROUP BY
sql = """
SELECT c.name, COUNT(o.id) AS n, SUM(o.amount) AS total
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY total DESC
"""
for row in con.execute(sql):
    print(f"{row['name']:<8} orders={row['n']} total={row['total']:.2f}")

# a transaction that fails half-way is rolled back as a whole
try:
    with con:                                   # commit on success, rollback on exception
        con.execute("INSERT INTO orders (customer_id, amount) VALUES (?, ?)", (rina_id, 10.0))
        con.execute("INSERT INTO customers (name, email) VALUES (?, ?)", ("Dup", "rina@example.com"))
except sqlite3.IntegrityError as e:
    print("rolled back:", e)

print("orders now:", con.execute("SELECT COUNT(*) FROM orders").fetchone()[0])
one = con.execute("SELECT name FROM customers WHERE email = ?", ("ob@example.com",)).fetchone()
print(one["name"] if one else "not found")
con.close()
```

## ধাপে ধাপে বিশ্লেষণ

1. `sqlite3.connect(":memory:")` একটি অস্থায়ী ডেটাবেস তৈরি করে যা connection বন্ধ হলে মিলিয়ে যায়। ফাইলের নাম দিলে সেই
   ফাইল তৈরি হয় বা খোলে।
2. `row_factory = sqlite3.Row` আমাদের `row['name']` লিখতে দেয়। SQLite এ প্রতিটি connection এর জন্য
   `PRAGMA foreign_keys = ON` লাগে; অন্য ডেটাবেস সবসময়ই foreign key প্রয়োগ করে।
3. `executescript` একসাথে কয়েকটি statement চালায় - schema সেট আপে কাজের (তবে এটি parameter নেয় না)।
4. `INSERT ... VALUES (?, ?)` এর সাথে একটি tuple। `O'Brien` নামে একটি উদ্ধৃতিচিহ্ন আছে; placeholder দিয়ে এতে কোনো
   সমস্যাই নেই। string formatting করলে SQL ভেঙে যেত - অথবা আক্রমণকারী নিজের SQL ঢুকিয়ে দিতে পারত।
5. `executemany` লিস্টের প্রতিটি tuple এর জন্য একটি statement চালায় - `execute` কলের পাইথন লুপের চেয়ে অনেক দ্রুত।
6. `con.commit()` insert গুলো স্থায়ী করে। পাইথন 3.12+ এ `connect()` এর নতুন `autocommit` parameter ও বেছে নেওয়া যায়;
   এখানে দেখানো ক্লাসিক ডিফল্টে INSERT/UPDATE/DELETE এর আগে স্বয়ংক্রিয়ভাবে একটি transaction শুরু হয়।
7. `con.execute(sql)` এর উপর iterate করলে সারিগুলো একটি একটি করে আসে। `fetchone()` একটি সারি বা `None` ফেরত দেয়;
   `fetchall()` ফেরত দেয় একটি লিস্ট।
8. `with con:` দুটি insert কে একটি transaction এ মুড়ে দেয়। দ্বিতীয়টি `UNIQUE(email)` লঙ্ঘন করে, `IntegrityError` ওঠে,
   আর context manager **দুটি** insert ই rollback করে - order এর সংখ্যা 3 ই থাকে।
9. `con.close()` ডেটাবেস ছেড়ে দেয়। `with con:` এটি বন্ধ করে **না**।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ডেটা insert করে সারসংক্ষেপ বের করা হয়েছিল। একটি দোকানকে ডেটা নিরাপদে **বদলাতেও** হয়: একটি বিক্রিতে stock
কমানো আর বিক্রি রেকর্ড করা একসাথে হতে হবে, এবং যা আছে তার চেয়ে বেশি কখনো বিক্রি করা যাবে না। কৌশলটি হলো যাচাইটিকে
`UPDATE` এর ভেতরেই রাখা, তারপর কয়টি সারি বদলাল তা জিজ্ঞেস করা।

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE products (name TEXT PRIMARY KEY, stock INTEGER NOT NULL)")
con.execute("CREATE TABLE sales (product TEXT NOT NULL, qty INTEGER NOT NULL CHECK (qty > 0))")
con.execute("INSERT INTO products VALUES (?, ?)", ("keyboard", 5))
con.commit()


def sell(name, qty):
    try:
        with con:
            con.execute("INSERT INTO sales VALUES (?, ?)", (name, qty))
            cur = con.execute(
                "UPDATE products SET stock = stock - ? WHERE name = ? AND stock >= ?",
                (qty, name, qty),
            )
            if cur.rowcount == 0:
                raise ValueError("not enough stock")
        return "sold"
    except (ValueError, sqlite3.IntegrityError) as e:
        return f"refused: {e}"


print(sell("keyboard", 3))
print(sell("keyboard", 4))
print("stock:", con.execute("SELECT stock FROM products").fetchone()[0])
print("sales rows:", con.execute("SELECT COUNT(*) FROM sales").fetchone()[0])
con.close()
```

এখানে নতুন যা আছে:

* `WHERE ... AND stock >= ?` **একটি statement এই** যাচাই ও update করে, তাই আলাদা `SELECT` আর `UPDATE` এর মাঝখানে অন্য
  কোনো কোড ঢুকে পড়তে পারে না।
* `cur.rowcount` বলে কয়টি সারি বদলেছে। `0` কোনো SQL error নয়, তাই আপনার কোডকেই তা খেয়াল করতে হয়।
* `with con:` এর ভেতরে raise করলে পুরো ব্লক rollback হয়, ঠিক আগে insert করা sale সারিটিসহ।
* আউটপুট হলো `sold`, তারপর `refused: not enough stock`, তারপর `stock: 2` ও `sales rows: 1` - প্রত্যাখ্যাত বিক্রিটি কোনো
  চিহ্ন রাখেনি।

## সাধারণ ভুলগুলো

* **f-string বা `+` দিয়ে SQL বানানো।** উদ্ধৃতিচিহ্নে ভেঙে পড়ে এবং SQL injection এর দরজা খুলে দেয়। `?` ব্যবহার করুন।
* **`commit()` ভুলে যাওয়া।** প্রোগ্রামের ভেতরে সব ঠিক দেখায়, কিন্তু প্রোগ্রাম বন্ধ হলে ডেটা উধাও (বা অন্য connection
  সেটি কখনো দেখে না)।
* **`IntegrityError` ধরে এমনভাবে চালিয়ে যাওয়া যেন কিছুই হয়নি** - যেমন চুপচাপ rollback করে আগের ভালো সারিগুলো হারানো,
  অথবা প্রত্যাখ্যাত সারিকে সংরক্ষিত বলে গোনা।
* একটি parameter এর ক্ষেত্রে `(value,)` এর বদলে **`(value)`**।
* **`SELECT *` দিয়ে অবস্থান ধরে index করা**; নতুন একটি কলাম সব index সরিয়ে দেয়। কলামের নাম লিখুন বা `sqlite3.Row`
  ব্যবহার করুন।
* **`with con:` connection বন্ধ করবে বলে আশা করা।**
* **টেবিল বা কলামের নামে placeholder।** `?` শুধু মানের জন্য কাজ করে; identifier আসতে হবে আপনার কোডের নির্দিষ্ট একটি
  allow-list থেকে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। সবগুলোই in-memory ডেটাবেস দিয়ে Playground-এ চলে।

1. **প্রথম টেবিল।** `tasks(title TEXT, done INTEGER)` তৈরি করুন, `executemany` দিয়ে তিনটি task insert করুন যার একটি done,
   এবং যেগুলো done নয় তাদের সংখ্যা প্রিন্ট করুন। *প্রত্যাশিত:* `2`।
2. **নিরাপদ খোঁজ।** `?` placeholder দিয়ে `Read O'Reilly book` শিরোনামের একটি task যোগ করুন এবং `LIKE ?` আর
   `"%O'R%"` parameter দিয়ে আবার খুঁজে বের করুন। *প্রত্যাশিত:* পুরো শিরোনাম প্রিন্ট হয়, কোনো SQL error নেই।
3. **হয় সব, নয় কিছুই না।** `title` এ `UNIQUE` constraint দিন, তারপর একটি `with con:` ব্লকে একটি নতুন ও একটি ডুপ্লিকেট
   শিরোনাম insert করে `sqlite3.IntegrityError` ধরুন। *প্রত্যাশিত:* সারির সংখ্যা আগে ও পরে একই।

প্রতিটি অনুশীলনের পর পুরো টেবিলটি একবার প্রিন্ট করুন - সারিগুলো চোখে দেখাই SQL যাচাই করার সবচেয়ে দ্রুত উপায়।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি contacts ডেটাবেস বানান: `id`, `name` ও একটি `UNIQUE` `phone` সহ `contacts` টেবিল। ফাংশন লিখুন
`add_contact(con, name, phone) -> bool` (ডুপ্লিকেট ফোনে crash না করে `False` ফেরত দেবে), `search(con, text)` যা
`LIKE ?` ব্যবহার করে `f"%{text}%"` কে **parameter** হিসেবে পাঠায়, এবং `delete(con, contact_id)` যা কোনো সারি মুছল কিনা
জানায় (`cursor.rowcount`)। in-memory ডেটাবেসে টেস্ট করুন, তারপর ফাইলে বদলে নিশ্চিত করুন যে commit করলেই কেবল restart এর
পরও ডেটা থাকে।

## সারসংক্ষেপ

* `sqlite3` standard library তেই একটি পূর্ণ SQL ডেটাবেস দেয়; একটি ফাইল বা `":memory:"` তে connect করুন।
* `?` placeholder সহ `execute(sql, params)`; একসাথে অনেকের জন্য `executemany`; iterate করুন বা `fetchone`/`fetchall`
  ব্যবহার করুন।
* `sqlite3.Row` নামযুক্ত কলাম দেয়; constraint লঙ্ঘনে `IntegrityError` ওঠে।
* পরিবর্তনের জন্য `commit()` লাগে; `with con:` পুরো transaction commit বা rollback করে কিন্তু connection খোলা রাখে।
* এরপর: SQLite বনাম **PostgreSQL** - বেশিরভাগ পাইথন web app production এ যে সার্ভার ডেটাবেস ব্যবহার করে।
