---
title: JDBC
objectives:
  - JDBC কী এবং driver, Connection, PreparedStatement ও ResultSet-এর ভূমিকা ব্যাখ্যা করা।
  - PreparedStatement parameter ও try-with-resources দিয়ে ডেটাবেসে query ও update করা।
  - SQL injection ব্যাখ্যা করা এবং কেন স্ট্রিং জোড়া নয়, parameter-ই এটি ঠেকায় তা বোঝানো।
  - row-কে জাভা অবজেক্টে map করা এবং আসল অ্যাপ্লিকেশন কেন connection pool ব্যবহার করে তা জানা।
quiz:
  - question: "`\"SELECT * FROM users WHERE email = '\" + email + \"'\"` বিপজ্জনক কেন?"
    options:
      - "এটি stored procedure-এর চেয়ে ধীর"
      - "' OR '1'='1 এর মতো সাজানো ইনপুট query-র অর্থ বদলে দেয় (SQL injection)"
      - "JDBC স্ট্রিং জোড়া লাগাতে দেয় না"
      - "ইমেইলে quote থাকতে পারে না"
    explanation: ইনপুটটি SQL টেক্সটের অংশ হয়ে যায়। PreparedStatement-এ মানটি আলাদাভাবে পাঠানো হয় এবং কখনোই query-র গঠন বদলাতে পারে না।
  - question: JDBC-তে ResultSet-এর প্রথম কলাম এবং প্রথম ? parameter-এর index কত?
    options: ["0 এবং 0", "1 এবং 1", "0 এবং 1", "1 এবং 0"]
    explanation: JDBC-তে কলাম index ও parameter index দুটোই 1 থেকে শুরু।
  - question: try-with-resources Connection, PreparedStatement ও ResultSet-এর জন্য কী নিশ্চিত করে?
    options:
      - "query সফল হবে"
      - "exception হলেও এগুলো উল্টো ক্রমে বন্ধ হবে"
      - "transaction commit হবে"
      - "connection পুনরায় ব্যবহার হবে"
    explanation: leak হওয়া connection ডেটাবেস বা pool শেষ করে দেয়। try-with-resources নির্ভরযোগ্যভাবে সেগুলো বন্ধ করে।
  - question: "exercise-এর FakeResultSet-এ 1|Arif|Dhaka ও 2|Bristy|Chattogram row থাকলে এটি কী প্রিন্ট করে?"
    explanation: next() cursor সরায় এবং আর row না থাকলে false রিটার্ন করে - এরপরও false-ই রিটার্ন করতে থাকে।
  - question: Spring Boot অ্যাপ্লিকেশন প্রতিটি রিকোয়েস্টে DriverManager.getConnection না ডেকে HikariCP ব্যবহার করে কেন?
    options:
      - "DriverManager deprecated"
      - "আসল (physical) connection খোলা ধীর; pool খোলা থাকা নির্দিষ্ট সংখ্যক connection বারবার ব্যবহার করে"
      - "HikariCP SQL injection অসম্ভব করে দেয়"
      - "DriverManager SELECT query চালাতে পারে না"
    explanation: TCP connection তৈরি ও authentication-এ মিলিসেকেন্ড থেকে সেকেন্ড লাগে। pool তৈরি connection হাতে তুলে দেয় এবং মোট সংখ্যা সীমিত রাখে।
  - question: "IN (...) লিস্টের প্রতিটি মানের জন্য একটি DAO-র একটি করে ? দরকার। এটি কী প্রিন্ট করে?"
    explanation: SQL টেক্সটে শুধু প্রশ্নবোধক চিহ্নগুলো জোড়া হয়, মানগুলো কখনো নয়। তারপর প্রতিটি মান নিজের parameter-এ bind হয়, আর parameter নম্বর শুরু হয় 1 থেকে।
  - question: একটি সার্চ স্ক্রিনে ব্যবহারকারী কোন কলাম দিয়ে sort হবে তা বেছে নেয়। ORDER BY ? লিখে কলামের নাম bind করা যায় না কেন, আর এর বদলে কী করা উচিত?
    options:
      - "ORDER BY ? ধীর, তাই ব্যবহারকারীর ইনপুট থেকে সরাসরি টেক্সট বানান"
      - "parameter মান হিসেবে পাঠানো হয়, কলামের নাম হিসেবে নয়; তাই ব্যবহারকারীর পছন্দকে অনুমোদিত কলাম নামের একটি নির্দিষ্ট তালিকার সাথে map করুন"
      - "JDBC শুধু সংখ্যার জন্য এটি সমর্থন করে, তাই নামকে সংখ্যায় বদলান"
      - "sort সবসময় জাভাতেই করতে হবে"
    explanation: placeholder শুধু মানের জায়গা নেয়। identifier-কে SQL টেক্সটের অংশ হতে হয়, তাই সেগুলো আসতে হবে আপনার নিজের allow-list থেকে, কখনো সরাসরি ইনপুট থেকে নয়।
exercise:
  prompt: >
    নিচে একটি ছোট্ট `FakeResultSet` আছে যা JDBC-র মতো আচরণ করে: `next()` কল করে একটি row-তে যান, তারপর
    `getInt(index)` / `getString(index)` দিয়ে কলাম পড়ুন। `mapRow` মেথডটি exception ছোড়ে, কারণ এটি 0 নম্বর কলাম পড়ে।
    mapping ঠিক করুন (কলামগুলো id, name, city), যাতে প্রোগ্রামটি Dhaka-র গ্রাহকদের প্রতি লাইনে একজন করে
    `id:name` আকারে প্রিন্ট করে।
  hint: JDBC কলাম index 1 থেকে শুরু, 0 থেকে নয়। কলাম 1 হলো id, 2 হলো name, 3 হলো city।
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি ব্যবসায়িক অ্যাপ্লিকেশন তার ডেটা রাখে relational ডেটাবেসে - PostgreSQL, MySQL, Oracle, SQL Server,
SQLite। **JDBC** (Java Database Connectivity) হলো সেই স্ট্যান্ডার্ড API যার মাধ্যমে জাভা এদের সবার সাথে কথা বলে।
Spring Data JPA, Hibernate, jOOQ আর MyBatis সবই JDBC-র উপর তৈরি, তাই এসব framework-এ কিছু গোলমাল হলে - connection
leak, ধীর query, injection দুর্বলতা - তার ব্যাখ্যা থাকে JDBC স্তরে। সাধারণ JDBC দিয়ে একবার কয়েকটি DAO লেখাই হলো পরে
framework আপনার হয়ে কী করে তা বোঝার সেরা উপায়।

## সহজ ব্যাখ্যা

JDBC হলো `java.sql`-এর একগুচ্ছ **interface**। ডেটাবেস vendor একটি **driver** (একটি jar) দেয় যা সেগুলো implement করে।
আপনার কোড শুধু interface-এর সাথে কথা বলে, তাই SQLite থেকে PostgreSQL-এ যেতে মূলত driver আর URL বদলাতে হয়।

প্রধান অংশগুলো:

* **JDBC URL** - কোথায় এবং কী: `jdbc:sqlite:shop.db`, `jdbc:postgresql://localhost:5432/shop`।
* **`Connection`** - ডেটাবেসের সাথে একটি খোলা session (`DriverManager.getConnection(url, user, password)`, বা আরও
  ভালো, একটি `DataSource` pool থেকে)।
* **`PreparedStatement`** - `?` placeholder সহ একটি SQL statement। `setString(1, ...)`, `setInt(2, ...)` দিয়ে মান bind
  করে `executeQuery()` (SELECT) বা `executeUpdate()` (INSERT/UPDATE/DELETE) কল করেন।
* **`ResultSet`** - ফলাফলের row-গুলোর উপর একটি cursor। `next()` পরের row-তে যায়; `getString("name")` বা `getInt(1)` কলাম
  পড়ে। **index 1 থেকে শুরু।**
* **`SQLException`** - যা কিছু ভুল হতে পারে তার জন্য একটি checked exception।

তিনটি resource-ই **বন্ধ** করতে হয়; try-with-resources ব্যবহার করুন।

**SQL injection**: ব্যবহারকারীর ইনপুট SQL টেক্সটে জুড়ে দিলে ইনপুটটি query-টাকেই বদলে দিতে পারে। `PreparedStatement`-এ
SQL টেক্সট আগে যায় আর মানগুলো আলাদাভাবে যায় - সেগুলোকে সবসময় ডেটা হিসেবে ধরা হয়, কখনো SQL হিসেবে নয়।

Maven দিয়ে driver যোগ করুন, যেমন SQLite বা PostgreSQL:

```xml norun
<dependency>
    <groupId>org.xerial</groupId>
    <artifactId>sqlite-jdbc</artifactId>
    <version>3.47.1.0</version>
</dependency>
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <version>42.7.4</version>
    <scope>runtime</scope>
</dependency>
```

## বাস্তব জীবনের উপমা

ডেটাবেস হলো ব্যাংকের ভল্ট, আর JDBC হলো ব্যাংক কাউন্টারের স্ট্যান্ডার্ড পদ্ধতি। driver হলো ব্যাংকের নিজস্ব কর্মচারী, যে
ভল্টের ভাষা জানে। `Connection` হলো কাউন্টারে আপনার আসন, `PreparedStatement` হলো ফাঁকা ঘর (`?`) সহ একটি অফিশিয়াল ফর্ম,
আর `ResultSet` হলো ফেরত দেওয়া রসিদের গোছা, যা আপনি একটি একটি করে পড়েন। SQL injection হলো হাতে লেখা চিরকুটের "নাম"
ঘরের *ভেতরে* কোনো গ্রাহকের লিখে দেওয়া "আর অন্য সবার টাকাও আমাকে দিন" - ঘর আঁকা ছাপানো ফর্মে এই চালাকি অসম্ভব, কারণ
কর্মচারী ঘরের লেখাকে শুধুই নাম হিসেবে পড়ে।

## ছবিতে ব্যাখ্যা

```text
 আপনার DAO কোড
   |  java.sql interface ব্যবহার করে
   v
 Connection  --prepareStatement("SELECT ... WHERE city = ?")--> PreparedStatement
                                       setString(1, "Dhaka")   |
                                       executeQuery()          v
 ResultSet cursor:  [before first] -> row1 -> row2 -> ... -> next() == false
   |
   v  JDBC driver (sqlite-jdbc / postgresql jar)  ---- network/file ---->  database
```

## কোড উদাহরণ

আমাদের DAO যে SQL চালাবে - `shop` dataset-এ চেষ্টা করে দেখুন (এখানে `?` এর জায়গায় `'Dhaka'`):

```sql dataset=shop
SELECT id, name, email
FROM customers
WHERE city = 'Dhaka'
ORDER BY name;
```

সাধারণ JDBC দিয়ে একটি সম্পূর্ণ DAO (একটি driver jar লাগে, তাই এখানে `norun`):

```java norun
import java.sql.*;
import java.util.*;

record Customer(long id, String name, String email) {}

class CustomerDao {
    private final String url;

    CustomerDao(String url) { this.url = url; }

    List<Customer> findByCity(String city) throws SQLException {
        String sql = "SELECT id, name, email FROM customers WHERE city = ? ORDER BY name";
        try (Connection con = DriverManager.getConnection(url);
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, city);                         // bind parameter 1
            try (ResultSet rs = ps.executeQuery()) {
                List<Customer> result = new ArrayList<>();
                while (rs.next()) {
                    result.add(new Customer(rs.getLong("id"), rs.getString("name"), rs.getString("email")));
                }
                return result;
            }
        }
    }

    long insert(String name, String email, String city) throws SQLException {
        String sql = "INSERT INTO customers (name, email, city, joined_on) VALUES (?, ?, ?, date('now'))";
        try (Connection con = DriverManager.getConnection(url);
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, city);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return keys.getLong(1);
            }
        }
    }

    int[] insertMany(List<Customer> customers, String city) throws SQLException {
        String sql = "INSERT INTO customers (name, email, city, joined_on) VALUES (?, ?, ?, date('now'))";
        try (Connection con = DriverManager.getConnection(url);
             PreparedStatement ps = con.prepareStatement(sql)) {
            for (Customer c : customers) {
                ps.setString(1, c.name());
                ps.setString(2, c.email());
                ps.setString(3, city);
                ps.addBatch();                             // one round trip for many rows
            }
            return ps.executeBatch();
        }
    }
}

public class Main {
    public static void main(String[] args) throws SQLException {
        CustomerDao dao = new CustomerDao("jdbc:sqlite:shop.db");
        dao.findByCity("Dhaka").forEach(System.out::println);
    }
}
```

injection দেখতে কেমন, রান-করা-যায় এমন সাধারণ জাভায় - দুটি SQL টেক্সট তুলনা করুন:

```java
public class Main {
    public static void main(String[] args) {
        String input = "x' OR '1'='1";
        String unsafe = "SELECT * FROM customers WHERE email = '" + input + "'";
        System.out.println("Concatenated: " + unsafe);
        System.out.println("Prepared:     SELECT * FROM customers WHERE email = ?   [param 1 = " + input + "]");
    }
}
```

জোড়া লাগানো query-র `WHERE` clause এখন সবসময় true - এটি সব গ্রাহককে রিটার্ন করে।

## ধাপে ধাপে বিশ্লেষণ

1. `findByCity` `?` placeholder দিয়ে SQL বানায় - কখনো `+ city +` দিয়ে নয়।
2. try-with-resources `Connection` আর `PreparedStatement` খোলে এবং `SQLException` হলেও উল্টো ক্রমে সেগুলো বন্ধ হওয়া
   নিশ্চিত করে। ভেতরের try `ResultSet`-এর জন্য একই কাজ করে।
3. `ps.setString(1, city)` প্রথম `?` bind করে (1-based)। driver মানটি SQL টেক্সট থেকে আলাদাভাবে পাঠায়।
4. `while (rs.next())` cursor-কে row ধরে ধরে সরায়; index-এর চেয়ে কলাম *label* (`"name"`) দিয়ে পড়া পরিষ্কার।
5. `insert` generated key চায়, যাতে দ্বিতীয় query ছাড়াই নতুন auto-increment id ফেরত আসে।
6. `insertMany` `addBatch`/`executeBatch` দিয়ে অনেক insert এক round trip-এ পাঠায় - import-এর জন্য অনেক দ্রুত।
7. production-এ প্রতি query-তে `DriverManager` ডাকবেন না; **HikariCP** (Spring Boot-এর default pool) সমর্থিত একটি
   `DataSource` আগে থেকে খোলা connection হাতে দেয়।

## আরেকটি উদাহরণ

প্রথম DAO-তে ছিল একটি নির্দিষ্ট filter। সার্চ স্ক্রিন কঠিন: ব্যবহারকারী শহর দিতে পারে, নামের অংশ দিতে পারে, দুটোই বা
কোনোটিই নয়, আবার sort করার কলামও বেছে নিতে পারে। ব্যবহারকারীর ইনপুট SQL টেক্সটে **একবারও না** ঢুকিয়ে টেক্সটটি রান
টাইমে বানাতে হবে।

```java
import java.util.*;

public class Main {
    static final Set<String> SORTABLE = Set.of("name", "city", "joined_on");

    static void search(String city, String namePart, String sortBy) {
        StringBuilder sql = new StringBuilder("SELECT id, name FROM customers WHERE 1 = 1");
        List<Object> params = new ArrayList<>();
        if (city != null) {
            sql.append(" AND city = ?");
            params.add(city);
        }
        if (namePart != null) {
            sql.append(" AND name LIKE ?");
            params.add("%" + namePart + "%");
        }
        // a column name cannot be a parameter: accept only known names
        String column = SORTABLE.contains(sortBy) ? sortBy : "name";
        sql.append(" ORDER BY ").append(column);
        System.out.println(sql);
        System.out.println("params = " + params);
    }

    public static void main(String[] args) {
        search("Dhaka", null, "joined_on");
        search(null, "ar", "name; DROP TABLE customers");
    }
}
```

এখানে নতুন যা আছে:

* SQL টেক্সট বড় হয় শুধু **আপনার নিজের বাঁধা টুকরো** দিয়ে। ব্যবহারকারীর মান যায় `params`-এ এবং পরে
  `ps.setObject(i + 1, params.get(i))` দিয়ে bind হয়।
* `WHERE 1 = 1` থাকায় প্রতিটি ঐচ্ছিক filter `AND` দিয়ে শুরু হতে পারে, কোনটি প্রথম তা খেয়াল রাখতে হয় না।
* `%` wildcard থাকে **মানের** ভেতরে, SQL টেক্সটে নয়: `name LIKE ?`, parameter হলো `%ar%`।
* `ORDER BY`-র কলাম আসে allow-list থেকে। দ্বিতীয় কলের ক্ষতিকর sort মানটি চুপচাপ `name` দিয়ে বদলে যায়।
* আউটপুটে প্রথমে `AND city = ? ORDER BY joined_on` দিয়ে শেষ হওয়া query ও `params = [Dhaka]`, তারপর
  `AND name LIKE ? ORDER BY name` দিয়ে শেষ হওয়া query ও `params = [%ar%]`।

## সাধারণ ভুলগুলো

* **ইনপুট SQL-এ জোড়া লাগানো।** প্রতিটি মানের জন্য `?` parameter ব্যবহার করুন। (টেবিল ও কলামের নাম parameter হতে পারে
  না - allow-list দিয়ে সেগুলো যাচাই করুন।)
* **resource বন্ধ না করা।** leak হওয়া connection pool শেষ করে দেয়: অ্যাপ "Connection is not available,
  request timed out" দিয়ে আটকে যায়।
* **0-based index।** `rs.getString(0)` exception ছোড়ে; JDBC গোনে 1 থেকে।
* **`next()` এর আগে `getXxx` কল করা।** cursor শুরু হয় প্রথম row-এর *আগে*।
* **DAO-তে `SELECT *`।** যে কলাম map করবেন সেগুলোই লিখুন; টেবিলে নতুন কলাম যোগ হলে আপনার কোড ভাঙা বা ধীর হওয়া উচিত
  নয়।
* **N+1 সমস্যা।** order-এর লিস্টের জন্য একটি query, তারপর প্রতিটি order-এর item-এর জন্য আরও একটি করে query। এর বদলে
  JOIN বা `IN (...)` query ব্যবহার করুন।
* **NULL কলামে `getInt`** `0` রিটার্ন করে। `rs.wasNull()` কল করুন বা `getObject(col, Integer.class)` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। উপরের রান-করা-যায় এমন উদাহরণটি Playground-এ ব্যবহার করুন।

1. **কোনো filter নেই।** `search(null, null, "city")` কল করুন। *প্রত্যাশিত:* query শেষ হয় `WHERE 1 = 1 ORDER BY city`
   দিয়ে এবং পরের লাইন `params = []`।
2. **আরেকটি filter।** একটি ঐচ্ছিক `Integer maxId` যোগ করুন যা ` AND id <= ?` জোড়ে। শহর `Dhaka` ও `maxId` 10 দিয়ে কল
   করুন। *প্রত্যাশিত:* query-তে দুটি `?` এবং `params = [Dhaka, 10]`।
3. **বদলে না দিয়ে প্রত্যাখ্যান করুন।** sort যাচাই এমনভাবে বদলান যাতে অচেনা কলাম `IllegalArgumentException` ছোড়ে,
   `main`-এ সেটি catch করে `rejected` প্রিন্ট করুন। *প্রত্যাশিত:* ক্ষতিকর কলটি `rejected` প্রিন্ট করে, কোনো query নয়।

query ভুল মনে হলে parameter সহ সেটি প্রিন্ট করুন: প্রশ্নবোধক চিহ্নগুলো গুনুন এবং প্রতিটির জন্য ঠিক একটি মান আছে কি না
নিশ্চিত হোন।

## ছোট অ্যাসাইনমেন্ট

`sqlite-jdbc` সহ একটি Maven প্রজেক্ট বানান। `datasets/sql/shop.sql` একটি ফাইল ডেটাবেসে load করুন (`sqlite3` টুল দিয়ে
একবার চালান, অথবা প্রতি statement-এ JDBC `Statement.executeUpdate` দিয়ে)। `findByCategory(String categoryName)`
(`?` parameter সহ একটি JOIN), `updateStock(long id, int stock)` এবং batch ব্যবহার করা `insertAll(List<Product>)` সহ
একটি `ProductDao` লিখুন। `main`-এ ফলাফল প্রিন্ট করুন। তারপর `findByCategory`-তে `"Books' OR '1'='1"` পাঠিয়ে নিশ্চিত হোন
যে এটি কেবল শূন্য row রিটার্ন করে।

## সারসংক্ষেপ

* JDBC হলো relational ডেটাবেসের জন্য জাভার স্ট্যান্ডার্ড API; vendor-এর driver এটি implement করে।
* `Connection` -> `?` parameter সহ `PreparedStatement` -> `ResultSet` cursor; তিনটিই try-with-resources দিয়ে বন্ধ করুন।
* parameter SQL injection ঠেকায়; index 1-based।
* আসল অ্যাপ্লিকেশন connection pool (HikariCP) ব্যবহার করে এবং N+1 query প্যাটার্ন এড়িয়ে চলে।
* এরপর: **জাভা ডেভেলপারদের জন্য SQL** - আপনার DAO যে query পাঠায় সেগুলো লেখা।
