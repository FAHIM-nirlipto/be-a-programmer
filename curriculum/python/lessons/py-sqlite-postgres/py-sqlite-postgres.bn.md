---
title: SQLite ও PostgreSQL এর মৌলিক বিষয়
objectives:
  - SQLite (embedded) ও PostgreSQL (client-server) তুলনা করা এবং কোনটি বেছে নেবেন তা ঠিক করা।
  - connection string ও environment variable ব্যবহার করে psycopg 3 দিয়ে PostgreSQL এ connect করা।
  - placeholder (? বনাম %s), transaction ও DB-API pattern দিয়ে portable কোড লেখা।
  - একটি repository ফাংশন স্তর ব্যবহার করা, যাতে বাকি কোডকে কোন ডেটাবেস ব্যবহার হচ্ছে তা ভাবতে না হয়।
quiz:
  - question: psycopg (PostgreSQL) কোন placeholder স্টাইল ব্যবহার করে?
    options: ["?", "%s (অথবা নামযুক্ত parameter এর জন্য %(name)s)", "$name", "শুধু :1"]
    explanation: sqlite3 ব্যবহার করে ? (qmark) ও :name; psycopg ব্যবহার করে %s ও %(name)s - সবসময় আলাদা আর্গুমেন্ট হিসেবে পাঠাতে হয়, কখনো % অপারেটর দিয়ে নয়।
  - question: কখন PostgreSQL এর চেয়ে SQLite ভালো পছন্দ?
    options:
      - অনেক concurrent writer থাকা একটি public web app
      - desktop টুল, test suite, prototype বা এক মেশিনের ছোট অ্যাপ, যেখানে একবারে একজন writer
      - যখন role, replication ও network access দরকার
      - কখনোই না
    explanation: SQLite একটি embedded ফাইল ডেটাবেস - কোনো সেটআপ নেই, local ও মাঝারি কাজের চাপের জন্য চমৎকার। অনেক concurrent writer আর একাধিক সার্ভারের deployment এর জন্য PostgreSQL দরকার।
  - question: এটি কী প্রিন্ট করে?
    explanation: SQLite "type affinity" ব্যবহার করে - INTEGER কলাম '42' কে 42 এ রূপান্তর করে। PostgreSQL ও এই literal টি মেনে নিত, তবে type এর ব্যাপারে সেটি সাধারণভাবে কড়া এবং SQLite যেসব রূপান্তর মেনে নেয় তার অনেকগুলোই প্রত্যাখ্যান করে।
  - question: production অ্যাপের ডেটাবেস password কোথা থেকে আসা উচিত?
    options:
      - settings.py তে hard-code করা
      - environment variable বা secret store থেকে, চালু হওয়ার সময় পড়ে নেওয়া
      - কোডের একটি কমেন্ট থেকে
      - Git repository এর README থেকে
    explanation: DATABASE_URL এর মতো configuration থাকে environment এ, কখনোই version control এ নয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: দ্বিতীয় tea সারিটি primary key এর সাথে conflict করে, তাই UPDATE অংশটি চলে এবং জমা থাকা 2 এর সাথে 5 যোগ করে। excluded মানে যে সারিটি insert করা যায়নি।
  - question: ব্যবহারকারী বেছে নেন product তালিকা কোন কলাম ধরে সাজানো হবে। কোডে ORDER BY কীভাবে বানানো উচিত?
    options:
      - কলামের নাম ? বা %s parameter হিসেবে পাঠানো
      - পছন্দটি কলাম নামের একটি নির্দিষ্ট allow-list এ খুঁজে নেওয়া এবং শুধু সেই পরিচিত স্ট্রিংটি SQL এ বসানো
      - ব্যবহারকারী যা টাইপ করেছেন তাই জোড়া দেওয়া
      - SQL দিয়ে ব্যবহারকারীর পছন্দে সাজানো অসম্ভব
    explanation: placeholder মান বহন করে, identifier নয়। allow-list ব্যবহারকারীর লেখাকে SQL থেকে পুরোপুরি দূরে রাখে।
  - question: আপনার টেস্ট SQLite এ pass করে, কিন্তু অ্যাপ চলে PostgreSQL এ। release এর আগে dialect এর সমস্যা ধরার সবচেয়ে নির্ভরযোগ্য উপায় কী?
    options:
      - CI তে আসল PostgreSQL এর বিপরীতে data-access টেস্ট চালানো, যেমন একটি Docker container এ
      - কোড খুব সাবধানে পড়া
      - সব কুয়েরির জায়গায় SELECT * বসানো
      - deploy করে bug report এর অপেক্ষা করা
    explanation: SQLite এমন অনেক কিছু মেনে নেয় যা PostgreSQL প্রত্যাখ্যান করে, তাই আসল ডেটাবেসে চালানোই প্রমাণ করে যে কুয়েরিগুলো সেখানে কাজ করে।
exercise:
  prompt: >
    `UserRepository` টি শেষ করুন, যাতে `add` placeholder দিয়ে insert করে নতুন id ফেরত দেয়, আর `find_by_email` নাম বা
    `None` ফেরত দেয়। প্রোগ্রামের বাকি অংশ শুধু repository র সাথেই কথা বলে। প্রত্যাশিত আউটপুট: `1`, `2`, `O'Neil`,
    `None`।
  hint: add এ with self.con ব্যবহার করুন - তারপর cur = self.con.execute(...) করে cur.lastrowid ফেরত দিন। find_by_email এ কোনো সারি না থাকলে fetchone() ফেরত দেয় None।
---

## কেন এটা গুরুত্বপূর্ণ

টিউটোরিয়ালে সর্বত্র SQLite, কারণ এটির কোনো সেটআপ লাগে না। চাকরির বিজ্ঞাপনে সর্বত্র **PostgreSQL**, কারণ production web
application এর জন্য এটিই সবচেয়ে জনপ্রিয় open-source ডেটাবেস - Django, FastAPI ও Flask প্রজেক্ট সাধারণত এতেই deploy হয়।
একজন পেশাদার পাইথন ডেভেলপার দুটিই জানেন: কখন SQLite একদম যথেষ্ট, কখন অবশ্যই PostgreSQL এ যেতে হবে, এবং কীভাবে এমন
data-access কোড লিখতে হয় যা এই বদল সামলে টিকে যায়।

সুখবর হলো: পাইথনের ডেটাবেস library গুলো একটি সাধারণ standard মেনে চলে (**DB-API 2.0**, PEP 249)। connection, cursor,
`execute`, `fetchone`, `commit` ও `rollback` একইভাবে কাজ করে। পার্থক্য আছে সেটআপ, placeholder স্টাইল, type ও
concurrency তে।

## সহজ ব্যাখ্যা

| | SQLite | PostgreSQL |
|---|---|---|
| কোথায় চলে | আপনার পাইথন process এর ভেতরে; একটি মাত্র ফাইল | আলাদা একটি সার্ভার process, network এর মাধ্যমে |
| সেটআপ | কিছুই না (`import sqlite3`) | সার্ভার ইনস্টল/চালানো (বা Docker), একটি user ও ডেটাবেস তৈরি |
| পাইথন driver | `sqlite3` (standard library) | `psycopg` 3 (`pip install "psycopg[binary]"`) |
| Placeholder | `?` ও `:name` | `%s` ও `%(name)s` |
| Type | নমনীয় ("type affinity") | কড়া: `INTEGER`, `NUMERIC`, `TIMESTAMPTZ`, `JSONB`, `UUID`, array... |
| Concurrency | অনেক reader, **একবারে একজন writer** | অনেক concurrent reader ও writer |
| User/permission | নেই (শুধু ফাইল permission) | role, grant, row-level security |
| সাধারণ ব্যবহার | টেস্ট, prototype, desktop/mobile অ্যাপ, ছোট সাইট, ডেটা বিশ্লেষণ | বহু ব্যবহারকারীর web app, API, analytics |

দুটিই SQL বলে; বেশিরভাগ `SELECT`, `JOIN`, `GROUP BY` কুয়েরি হুবহু এক। dialect এর পার্থক্যে নজর রাখুন, যেমন
auto-increment (`INTEGER PRIMARY KEY` বনাম `GENERATED ALWAYS AS IDENTITY`), `RETURNING` (এখন দুটিই সমর্থন করে - SQLite
3.35 থেকে), date ফাংশন এবং `ILIKE` (শুধু PostgreSQL)।

## বাস্তব জীবনের উপমা

SQLite হলো আপনার ব্যাগের নোটবুক: সবসময় সাথে থাকে, কিছু সেট আপ করতে হয় না, একবারে একজনের লেখার জন্য নিখুঁত।
PostgreSQL হলো শহরের কেন্দ্রীয় রেকর্ড অফিস: নিজের ভবনে চলে, কর্মচারী আছে (server process), প্রবেশ কার্ড আছে (role),
আর অনেকগুলো ডেস্ক, যেখানে ডজনখানেক মানুষ পাতা না ছিঁড়ে একসাথে রেকর্ড হালনাগাদ করতে পারেন। বাজারের ফর্দের জন্য কেউ
রেকর্ড অফিস বানায় না, আবার পকেট নোটবুক দিয়ে শহরও চালানো যায় না।

## কোড উদাহরণ

SQLite এর বিপরীতে repository ফাংশন (এখানেই চালানো যায়):

```python
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS products (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE,
    price NUMERIC NOT NULL CHECK (price >= 0)
)
"""


def add_product(con, name: str, price: float) -> int:
    with con:                                            # one transaction
        cur = con.execute(
            "INSERT INTO products (name, price) VALUES (?, ?) RETURNING id",
            (name, price),
        )
        return cur.fetchone()[0]


def cheaper_than(con, limit: float) -> list[tuple[str, float]]:
    cur = con.execute("SELECT name, price FROM products WHERE price < ? ORDER BY price", (limit,))
    return cur.fetchall()


con = sqlite3.connect(":memory:")
con.execute(SCHEMA)
for name, price in [("Pen", 15), ("Notebook", 60), ("Bag", 900)]:
    print(name, "->", add_product(con, name, price))
print(cheaper_than(con, 100))
con.close()
```

আর psycopg 3 দিয়ে PostgreSQL এর বিপরীতে (একটি চালু সার্ভার লাগে):

```python norun
# pip install "psycopg[binary]"
import os
import psycopg

# e.g. DATABASE_URL=postgresql://shop:secret@localhost:5432/shop
dsn = os.environ["DATABASE_URL"]

SCHEMA = """
CREATE TABLE IF NOT EXISTS products (
    id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0)
)
"""

def add_product(conn, name: str, price: float) -> int:
    with conn.transaction():
        row = conn.execute(
            "INSERT INTO products (name, price) VALUES (%s, %s) RETURNING id",
            (name, price),
        ).fetchone()
        return row[0]

with psycopg.connect(dsn) as conn:          # psycopg 3: commits on success, closes at the end
    conn.execute(SCHEMA)
    print(add_product(conn, "Pen", 15))
    rows = conn.execute("SELECT name, price FROM products WHERE price < %s", (100,)).fetchall()
    print(rows)
```

Docker দিয়ে local এ PostgreSQL চালানো এক লাইনের কাজ:

```bash norun
docker run --name shop-db -e POSTGRES_USER=shop -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=shop -p 5432:5432 -d postgres:17
psql postgresql://shop:secret@localhost:5432/shop -c "\dt"
```

## ধাপে ধাপে বিশ্লেষণ

1. দুটি সংস্করণই SQL রাখে ছোট ছোট ফাংশনে (`add_product`, `cheaper_than`)। অ্যাপ্লিকেশনের বাকি অংশ এই ফাংশনগুলো কল করে
   এবং কখনো cursor দেখে না - ডেটাবেস বদলালে শুধু এই স্তরেই হাত দিতে হয়।
2. SQLite এর `INTEGER PRIMARY KEY` নিজে থেকেই বাড়ে; PostgreSQL ব্যবহার করে `GENERATED ALWAYS AS IDENTITY` (`SERIAL` এর
   আধুনিক বিকল্প)।
3. `RETURNING id` দুটি ডেটাবেসেই একই statement এ নতুন key ফেরত দেয়।
4. Placeholder: sqlite3 এর জন্য `?`, psycopg এর জন্য `%s`। দুই ক্ষেত্রেই মান যায় **আলাদা একটি tuple** হিসেবে। `%s` দেখতে
   পাইথনের string formatting এর মতো হলেও নিজে কখনো `%` অপারেটর ব্যবহার করবেন না।
5. Transaction: sqlite3 তে `with con:`, psycopg 3 তে `with conn.transaction():`। psycopg 3 তে
   `with psycopg.connect(...) as conn:` শেষে commit করে connection ও বন্ধ করে (sqlite3 টি বন্ধ করে না)।
6. connection string আসে `DATABASE_URL` environment variable থেকে, কোড থেকে নয়। local এ এটি রাখেন একটি `.env` ফাইলে, যা
   Git ignore করে।
7. PostgreSQL এ `NUMERIC(10, 2)` টাকা নিখুঁতভাবে রাখে; পাইথনে psycopg এটি ফেরত দেয় `decimal.Decimal` হিসেবে।

বড় প্রজেক্টে প্রায়ই **SQLAlchemy** বা **Django ORM** এর মতো ORM ব্যবহার হয়, যা আপনার হয়ে সঠিক SQL dialect তৈরি করে -
কিন্তু সেগুলো ঠিক এই driver গুলোর উপরেই গড়া, আর সেগুলো যে SQL বানায় তা আপনাকে পড়তে জানতেই হবে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে শুধু নতুন product যোগ করা হয়েছিল। বাস্তবের price import এ **আগে থেকেই থাকা** product চলে আসে, আর তালিকার
পেজে ব্যবহারকারী সাজানোর ক্রম বেছে নেন। দুটি সমস্যাই এখানে এমনভাবে সমাধান করা হয়েছে যা SQLite এ চলে, আর `?` এর বদলে
`%s` দিলে PostgreSQL এও চলে।

```python
import sqlite3

UPSERT = """
INSERT INTO products (name, price) VALUES (?, ?)
ON CONFLICT (name) DO UPDATE SET price = excluded.price
"""
SORT_COLUMNS = {"name": "name", "price": "price"}


def import_prices(con, rows):
    with con:
        con.executemany(UPSERT, rows)


def list_products(con, sort_by="name"):
    order = SORT_COLUMNS.get(sort_by, "name")      # only known strings reach the SQL
    return con.execute(f"SELECT name, price FROM products ORDER BY {order}").fetchall()


con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE products (name TEXT PRIMARY KEY, price INTEGER NOT NULL)")
import_prices(con, [("Pen", 15), ("Bag", 900)])
import_prices(con, [("Pen", 20), ("Notebook", 60)])
print(list_products(con))
print(list_products(con, "price"))
print(list_products(con, "price; DROP TABLE products"))
con.close()
```

এখানে নতুন যা আছে:

* `ON CONFLICT (name) DO UPDATE` হলো **upsert**: নতুন সারি insert করো, আর একই নামের সারি থাকলে সেটি update করো।
  `excluded` মানে যে সারিটি insert হতে যাচ্ছিল। SQLite ও PostgreSQL এর এই syntax একই।
* পুরো import টি একটি transaction এ চলে, তাই মাঝখানে একটি খারাপ সারি থাকলে পুরোনো দামগুলো অক্ষত থাকে।
* `ORDER BY` তে placeholder বসে না, তাই ব্যবহারকারীর পছন্দটি শুধু `SORT_COLUMNS` এর একটি **key**। f-string পায় আপনার
  লেখা টেক্সট, ব্যবহারকারীর টাইপ করা টেক্সট কখনো নয়।
* আউটপুট হলো `[('Bag', 900), ('Notebook', 60), ('Pen', 20)]` (নাম অনুযায়ী), তারপর
  `[('Pen', 20), ('Notebook', 60), ('Bag', 900)]` (দাম অনুযায়ী, সস্তাটি আগে)। ক্ষতিকর তৃতীয় কলটি নিরাপদে নামের ক্রমে
  ফিরে যায় এবং আবার প্রথম তালিকাটি প্রিন্ট করে। product এখনো তিনটিই আছে, আর `Pen` এর নতুন দাম `20`।

## সাধারণ ভুলগুলো

* **SQLite এ টেস্ট করে PostgreSQL এ deploy করা** এবং production এ গিয়ে type বা dialect এর পার্থক্য আবিষ্কার করা। অন্তত CI
  টেস্ট আসল ডেটাবেসের বিপরীতে চালান (Docker এ কাজটি সহজ)।
* **psycopg এর সাথে `%` বা f-string ব্যবহার**: `execute("... %s" % name)` আবার সেই SQL injection। parameter পাঠান।
* **placeholder স্টাইল মিশিয়ে ফেলা** - psycopg এ `?` বা sqlite3 তে `%s` দিলে syntax error আসে।
* কোডে **credential hard-code করা** বা `.env` commit করা।
* web app এ **প্রতি কুয়েরিতে নতুন connection খোলা।** একটি connection pool (`psycopg_pool`) বা framework এর pool ব্যবহার
  করুন।
* **একটি SQLite ফাইলে অনেক writer** - `database is locked` error পাবেন। সেটিই PostgreSQL এ যাওয়ার সংকেত (অথবা মাঝারি
  চাপের জন্য WAL mode চালু করুন)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি Playground-এ চলে; তৃতীয়টির জন্য Docker বা local PostgreSQL লাগে।

1. **সারি গুনুন।** `name` primary key এমন একটি টেবিলে `("Pen", 15)` তিনবার upsert করুন। *প্রত্যাশিত:* টেবিলে `1` টি
   সারি থাকে।
2. **নমনীয় type দেখুন।** in-memory SQLite টেবিলের একটি `INTEGER` কলামে `"abc"` টেক্সট insert করে তার `typeof()` select
   করুন। *প্রত্যাশিত:* `text` - SQLite তবুও সেটি রেখে দেয়।
3. **PostgreSQL কেও একই প্রশ্ন করুন।** PostgreSQL এ `INTEGER` কলামসহ একটি টেবিল বানিয়ে `'abc'` insert করুন।
   *প্রত্যাশিত:* `invalid input syntax for type integer` লেখা একটি error।

যত পার্থক্য পান লিখে রাখুন; সেই তালিকাই আপনার porting checklist।

## ছোট অ্যাসাইনমেন্ট

sqlite3 এর বিপরীতে `create_schema`, `add_product`, `update_price` ও `cheaper_than` সহ একটি `products_repo.py` লিখুন, এবং
এমন একটি `main.py` যা শুধু সেই ফাংশনগুলোই import করে। পারলে Docker এ PostgreSQL চালু করুন, module টি
`products_repo_pg.py` তে কপি করে psycopg ও `%s` placeholder এ বদলান, আর `main.py` যেন `DB=sqlite|postgres` environment
variable দেখে module বেছে নেয়। যত লাইন বদলাতে হলো সব তালিকা করুন - আপনার প্রজেক্টে দুটি ডেটাবেসের আসল পার্থক্য হলো সেই
তালিকা।

## সারসংক্ষেপ

* SQLite embedded, ফাইল ভিত্তিক ও সেটআপ-মুক্ত; PostgreSQL হলো concurrent, বহু ব্যবহারকারীর production ব্যবস্থার জন্য
  client-server ডেটাবেস।
* দুটিই DB-API মেনে চলে: `connect`, `execute`, `fetch*`, `commit`/`rollback`। sqlite3 ব্যবহার করে `?`, psycopg ব্যবহার করে
  `%s`।
* মান সবসময় parameter হিসেবে পাঠান, credential রাখুন environment variable এ, আর SQL কে ছোট একটি repository স্তরে আলাদা
  রাখুন।
* এরপর: প্রোগ্রামগুলো network এ কীভাবে একে অন্যের সাথে কথা বলে - **HTTP ও API**।
