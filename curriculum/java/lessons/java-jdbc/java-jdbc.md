---
id: java-jdbc
title: JDBC
module: java-jdbc
order: 1
difficulty: intermediate
minutes: 50
language: java
prerequisites: [java-git]
objectives:
  - Explain what JDBC is and the role of the driver, Connection, PreparedStatement and ResultSet.
  - Query and update a database with PreparedStatement parameters and try-with-resources.
  - Explain SQL injection and why parameters - not string concatenation - prevent it.
  - Map rows to Java objects and know why real applications use a connection pool.
challenges: [java-jdbc-ch-unpaid-orders]
quiz:
  - type: choice
    question: Why is `"SELECT * FROM users WHERE email = '" + email + "'"` dangerous?
    options:
      - "It is slower than a stored procedure"
      - "A crafted input such as ' OR '1'='1 changes the meaning of the query (SQL injection)"
      - "JDBC does not allow string concatenation"
      - "Emails cannot contain quotes"
    answer: 1
    explanation: The input becomes part of the SQL text. With a PreparedStatement the value is sent separately and can never change the query's structure.
  - type: choice
    question: In JDBC, what is the index of the first column in a ResultSet and the first ? parameter?
    options: ["0 and 0", "1 and 1", "0 and 1", "1 and 0"]
    answer: 1
    explanation: JDBC is 1-based for both column indexes and parameter indexes.
  - type: choice
    question: What does try-with-resources guarantee for Connection, PreparedStatement and ResultSet?
    options:
      - "That the query succeeds"
      - "That they are closed in reverse order even if an exception is thrown"
      - "That the transaction is committed"
      - "That the connection is reused"
    answer: 1
    explanation: Leaked connections exhaust the database or the pool. try-with-resources closes them reliably.
  - type: output
    question: "With the FakeResultSet from the exercise holding rows 1|Arif|Dhaka and 2|Bristy|Chattogram, what does this print?"
    code: |
      int n = 0;
      while (rs.next()) n++;
      System.out.println(n + " " + rs.next());
    answer: "2 false"
    explanation: next() moves the cursor and returns false when there are no more rows - and keeps returning false afterwards.
  - type: choice
    question: Why do Spring Boot applications use HikariCP instead of DriverManager.getConnection for every request?
    options:
      - "DriverManager is deprecated"
      - "Opening a physical connection is slow; a pool reuses a fixed set of open connections"
      - "HikariCP makes SQL injection impossible"
      - "DriverManager cannot run SELECT queries"
    answer: 1
    explanation: Creating a TCP connection and authenticating takes milliseconds to seconds. A pool hands out ready connections and limits how many exist.
  - type: output
    question: "A DAO needs one ? for every value in an IN (...) list. What does this print?"
    code: |
      import java.util.*;

      public class Main {
          public static void main(String[] args) {
              List<String> cities = List.of("Dhaka", "Khulna", "Sylhet");
              String marks = String.join(", ", Collections.nCopies(cities.size(), "?"));
              System.out.println("WHERE city IN (" + marks + ")");
              for (int i = 0; i < cities.size(); i++) {
                  System.out.println((i + 1) + " -> " + cities.get(i));
              }
          }
      }
    answer: |
      WHERE city IN (?, ?, ?)
      1 -> Dhaka
      2 -> Khulna
      3 -> Sylhet
    explanation: Only question marks are joined into the SQL text, never the values. Each value is then bound to its own parameter, and parameter numbers start at 1.
  - type: choice
    question: A search screen lets the user pick the column to sort by. Why can you not just write ORDER BY ? and bind the column name, and what should you do instead?
    options:
      - "ORDER BY ? is slower, so build the text directly from the user's input"
      - "A parameter is sent as a value, not as a column name, so map the user's choice to a fixed list of allowed column names"
      - "JDBC supports it only for numbers, so convert the name to a number"
      - "Sorting must always be done in Java"
    answer: 1
    explanation: Placeholders stand for values only. Identifiers must be part of the SQL text, so they have to come from your own allow-list, never directly from input.
exercise:
  prompt: >
    Below is a tiny `FakeResultSet` that behaves like JDBC's: call `next()` to move to a row, then read columns
    with `getInt(index)` / `getString(index)`. The `mapRow` method throws because it reads column 0. Fix the
    mapping (columns are id, name, city) so the program prints the customers from Dhaka, one per line as
    `id:name`.
  language: java
  starter: |
    import java.util.*;

    class FakeResultSet {
        private final List<String[]> rows;
        private int cursor = -1;
        FakeResultSet(List<String[]> rows) { this.rows = rows; }
        boolean next() { cursor++; return cursor < rows.size(); }
        String getString(int column) {
            if (column < 1) throw new IllegalArgumentException("The column index is out of range: " + column);
            return rows.get(cursor)[column - 1];
        }
        int getInt(int column) { return Integer.parseInt(getString(column)); }
    }

    record Customer(int id, String name, String city) {}

    public class Main {
        static Customer mapRow(FakeResultSet rs) {
            return new Customer(rs.getInt(0), rs.getString(1), rs.getString(2));
        }

        public static void main(String[] args) {
            FakeResultSet rs = new FakeResultSet(List.of(
                    new String[]{"1", "Arif", "Dhaka"},
                    new String[]{"2", "Bristy", "Chattogram"},
                    new String[]{"3", "Chandni", "Dhaka"}));
            List<Customer> customers = new ArrayList<>();
            while (rs.next()) customers.add(mapRow(rs));
            for (Customer c : customers) {
                if (c.city().equals("Dhaka")) System.out.println(c.id() + ":" + c.name());
            }
        }
    }
  expectedOutput: |
    1:Arif
    3:Chandni
  hint: JDBC column indexes start at 1, not 0. Column 1 is id, 2 is name, 3 is city.
  solution: |
    import java.util.*;

    class FakeResultSet {
        private final List<String[]> rows;
        private int cursor = -1;
        FakeResultSet(List<String[]> rows) { this.rows = rows; }
        boolean next() { cursor++; return cursor < rows.size(); }
        String getString(int column) {
            if (column < 1) throw new IllegalArgumentException("The column index is out of range: " + column);
            return rows.get(cursor)[column - 1];
        }
        int getInt(int column) { return Integer.parseInt(getString(column)); }
    }

    record Customer(int id, String name, String city) {}

    public class Main {
        static Customer mapRow(FakeResultSet rs) {
            return new Customer(rs.getInt(1), rs.getString(2), rs.getString(3));
        }

        public static void main(String[] args) {
            FakeResultSet rs = new FakeResultSet(List.of(
                    new String[]{"1", "Arif", "Dhaka"},
                    new String[]{"2", "Bristy", "Chattogram"},
                    new String[]{"3", "Chandni", "Dhaka"}));
            List<Customer> customers = new ArrayList<>();
            while (rs.next()) customers.add(mapRow(rs));
            for (Customer c : customers) {
                if (c.city().equals("Dhaka")) System.out.println(c.id() + ":" + c.name());
            }
        }
    }
---

## Why it matters

Almost every business application stores its data in a relational database - PostgreSQL, MySQL, Oracle, SQL
Server, SQLite. **JDBC** (Java Database Connectivity) is the standard API through which Java talks to all of them.
Spring Data JPA, Hibernate, jOOQ and MyBatis are all built on top of JDBC, so when something goes wrong in those
frameworks - a connection leak, a slow query, an injection vulnerability - the explanation is at the JDBC level.
Writing a few DAOs with plain JDBC once is the best way to understand what the frameworks do for you later.

## The simple explanation

JDBC is a set of **interfaces** in `java.sql`. A database vendor ships a **driver** (a jar) that implements them.
Your code only talks to the interfaces, so switching from SQLite to PostgreSQL mostly means changing the driver and
the URL.

The main pieces:

* **JDBC URL** - where and what: `jdbc:sqlite:shop.db`, `jdbc:postgresql://localhost:5432/shop`.
* **`Connection`** - an open session with the database (`DriverManager.getConnection(url, user, password)`, or
  better, from a `DataSource` pool).
* **`PreparedStatement`** - a SQL statement with `?` placeholders. You bind values with `setString(1, ...)`,
  `setInt(2, ...)`, then call `executeQuery()` (SELECT) or `executeUpdate()` (INSERT/UPDATE/DELETE).
* **`ResultSet`** - a cursor over the result rows. `next()` moves to the next row; `getString("name")` or
  `getInt(1)` reads a column. **Indexes start at 1.**
* **`SQLException`** - a checked exception for everything that can go wrong.

All three resources must be **closed**; use try-with-resources.

**SQL injection**: if you glue user input into SQL text, the input can change the query itself. With a
`PreparedStatement`, the SQL text is sent first and the values travel separately - they are always treated as
data, never as SQL.

Add a driver with Maven, for example SQLite or PostgreSQL:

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

## Real-world analogy

The database is a bank vault and JDBC is the standard bank-counter procedure. The driver is the bank's own clerk
who speaks the vault's language. A `Connection` is your seat at the counter, a `PreparedStatement` is an official
form with blank boxes (`?`), and the `ResultSet` is the stack of receipts handed back, which you read one by one.
SQL injection is like a customer writing "and also give me everyone else's money" *inside* the "name" box of a
handwritten note - a printed form with boxes makes that trick impossible, because the clerk only ever reads a box
as a name.

## Visual explanation

```text
 Your DAO code
   |  uses java.sql interfaces
   v
 Connection  --prepareStatement("SELECT ... WHERE city = ?")--> PreparedStatement
                                       setString(1, "Dhaka")   |
                                       executeQuery()          v
 ResultSet cursor:  [before first] -> row1 -> row2 -> ... -> next() == false
   |
   v  JDBC driver (sqlite-jdbc / postgresql jar)  ---- network/file ---->  database
```

## Code example

The SQL our DAO will run - try it on the `shop` dataset (the `?` becomes `'Dhaka'` here):

```sql dataset=shop
SELECT id, name, email
FROM customers
WHERE city = 'Dhaka'
ORDER BY name;
```

A complete DAO with plain JDBC (needs a driver jar, so `norun` here):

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

What injection looks like, in runnable plain Java - compare the two SQL texts:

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

The concatenated query's `WHERE` clause is now always true - it returns every customer.

## Step-by-step walkthrough

1. `findByCity` builds the SQL with a `?` placeholder - never with `+ city +`.
2. try-with-resources opens the `Connection` and `PreparedStatement` and guarantees they are closed in reverse order,
   even when a `SQLException` is thrown. The inner try does the same for the `ResultSet`.
3. `ps.setString(1, city)` binds the first `?` (1-based). The driver sends the value separately from the SQL text.
4. `while (rs.next())` moves the cursor row by row; reading by column *label* (`"name"`) is clearer than by index.
5. `insert` asks for generated keys so the new auto-increment id comes back without a second query.
6. `insertMany` uses `addBatch`/`executeBatch` to send many inserts in one round trip - much faster for imports.
7. In production you would not call `DriverManager` per query; a `DataSource` backed by **HikariCP** (Spring Boot's
   default pool) hands out already-open connections.

## Another worked example

The first DAO had one fixed filter. A search screen is harder: the user may give a city, a name fragment, both or
neither, and may choose the sort column. You have to build the SQL text at run time **without** ever putting user
input into it.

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

What is new here:

* The SQL text grows only from **your own fixed pieces**. User values go into `params` and are bound later with
  `ps.setObject(i + 1, params.get(i))`.
* `WHERE 1 = 1` lets every optional filter start with `AND`, so you do not need to track which one is first.
* The `%` wildcards belong to the **value**, not to the SQL text: `name LIKE ?` with the parameter `%ar%`.
* The `ORDER BY` column comes from an allow-list. The hostile second sort value is silently replaced by `name`.
* The output is the query ending `AND city = ? ORDER BY joined_on` with `params = [Dhaka]`, then the query ending
  `AND name LIKE ? ORDER BY name` with `params = [%ar%]`.

## Common mistakes

* **Concatenating input into SQL.** Use `?` parameters for every value. (Table and column names cannot be
  parameters - validate them against an allow-list.)
* **Not closing resources.** Leaked connections exhaust the pool: the app hangs with "Connection is not available,
  request timed out".
* **0-based indexes.** `rs.getString(0)` throws; JDBC counts from 1.
* **Calling `getXxx` before `next()`.** The cursor starts *before* the first row.
* **`SELECT *` in DAOs.** List the columns you map; adding a column to the table should not break or slow your code.
* **The N+1 problem.** Running one query for a list of orders and then one more query *per order* for its items.
  Use a JOIN or an `IN (...)` query instead.
* **`getInt` on a NULL column** returns `0`. Call `rs.wasNull()` or use `getObject(col, Integer.class)`.

## Try it yourself

Three short drills. Use the runnable example above in the Playground.

1. **No filters.** Call `search(null, null, "city")`. *Expected:* the query ends with `WHERE 1 = 1 ORDER BY city` and
   the next line is `params = []`.
2. **One more filter.** Add an optional `Integer maxId` that appends ` AND id <= ?`. Call it with city `Dhaka` and
   `maxId` 10. *Expected:* two `?` in the query and `params = [Dhaka, 10]`.
3. **Refuse instead of replace.** Change the sort check so an unknown column throws `IllegalArgumentException`, catch
   it in `main` and print `rejected`. *Expected:* the hostile call prints `rejected` and no query.

If your query looks wrong, print it together with the parameters: count the question marks and make sure there is
exactly one value for each.

## Mini assignment

Create a Maven project with `sqlite-jdbc`. Load `datasets/sql/shop.sql` into a file database (run it once with the
`sqlite3` tool or with JDBC `Statement.executeUpdate` per statement). Write a `ProductDao` with
`findByCategory(String categoryName)` (a JOIN with a `?` parameter), `updateStock(long id, int stock)` and
`insertAll(List<Product>)` using a batch. Print the results in `main`. Then try passing `"Books' OR '1'='1"` to
`findByCategory` and confirm that it simply returns zero rows.

## Summary

* JDBC is the standard Java API for relational databases; the vendor's driver implements it.
* `Connection` -> `PreparedStatement` with `?` parameters -> `ResultSet` cursor; close all three with
  try-with-resources.
* Parameters prevent SQL injection; indexes are 1-based.
* Real applications use a connection pool (HikariCP) and avoid the N+1 query pattern.
* Next: **SQL for Java developers** - writing the queries your DAOs send.
