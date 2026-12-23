---
title: "JDBC CRUD উদাহরণ (PreparedStatement দিয়ে DAO)"
summary: "shop ডেটাসেটের জন্য সম্পূর্ণ একটি plain-JDBC data access object - try-with-resources সহ create, read, update, delete, transaction এবং batch insert।"
---
# JDBC CRUD উদাহরণ

**shop** ডেটাসেটের (`datasets/sql/shop.sql`) `products` টেবিলের জন্য framework ছাড়া লেখা একটি সম্পূর্ণ DAO। Spring-এর
`JdbcClient`, `JdbcTemplate` এবং Hibernate-এর নিচেও আপনি যে প্যাটার্নগুলো ব্যবহার করবেন, সেগুলোই এখানে দেখানো হয়েছে:
প্রতিটি মানের জন্য parameter, প্রতিটি resource-এর জন্য try-with-resources, row mapping, generated key, transaction
এবং batch।

## সেটআপ

`pom.xml` (Maven 3.9, Java 21):

```xml
<properties>
    <maven.compiler.release>21</maven.compiler.release>
</properties>
<dependencies>
    <dependency>
        <groupId>org.xerial</groupId>
        <artifactId>sqlite-jdbc</artifactId>
        <version>3.47.1.0</version>
    </dependency>
</dependencies>
```

Gradle: `implementation 'org.xerial:sqlite-jdbc:3.47.1.0'`। PostgreSQL-এর জন্য `org.postgresql:postgresql` এবং
`jdbc:postgresql://localhost:5432/shop` ধরনের একটি URL ব্যবহার করুন।

ডেটাবেস ফাইলটি একবার তৈরি করে নিন: `sqlite3 shop.db < datasets/sql/shop.sql`।

## টেবিলটি

```sql
CREATE TABLE products (
    id           INTEGER PRIMARY KEY,
    sku          TEXT NOT NULL UNIQUE,
    name         TEXT NOT NULL,
    category_id  INTEGER NOT NULL REFERENCES categories(id),
    price        REAL NOT NULL CHECK (price >= 0),
    stock        INTEGER NOT NULL CHECK (stock >= 0),
    active       INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
```

## মডেল এবং DAO

```java
package com.shop;

import java.math.BigDecimal;
import java.sql.*;
import java.util.*;

record Product(Long id, String sku, String name, int categoryId, BigDecimal price, int stock, boolean active) {
    Product withId(long newId) {
        return new Product(newId, sku, name, categoryId, price, stock, active);
    }
}

class DataAccessException extends RuntimeException {
    DataAccessException(String message, Throwable cause) { super(message, cause); }
}

public class ProductDao {
    private static final String COLUMNS = "id, sku, name, category_id, price, stock, active";
    private final String url;

    public ProductDao(String url) { this.url = url; }

    private Connection connect() throws SQLException {
        Connection con = DriverManager.getConnection(url);
        try (Statement st = con.createStatement()) {
            st.execute("PRAGMA foreign_keys = ON");            // SQLite: enforce foreign keys
        }
        return con;
    }

    private static Product map(ResultSet rs) throws SQLException {
        return new Product(
                rs.getLong("id"),
                rs.getString("sku"),
                rs.getString("name"),
                rs.getInt("category_id"),
                rs.getBigDecimal("price"),
                rs.getInt("stock"),
                rs.getInt("active") == 1);
    }

    // CREATE ------------------------------------------------------------------
    public Product create(Product p) {
        String sql = "INSERT INTO products (sku, name, category_id, price, stock, active) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection con = connect();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, p.sku());
            ps.setString(2, p.name());
            ps.setInt(3, p.categoryId());
            ps.setBigDecimal(4, p.price());
            ps.setInt(5, p.stock());
            ps.setInt(6, p.active() ? 1 : 0);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return p.withId(keys.getLong(1));
            }
        } catch (SQLException e) {
            throw new DataAccessException("Could not create product " + p.sku(), e);
        }
    }

    // READ ------------------------------------------------------------------
    public Optional<Product> findById(long id) {
        String sql = "SELECT " + COLUMNS + " FROM products WHERE id = ?";
        try (Connection con = connect(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(map(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessException("Could not load product " + id, e);
        }
    }

    public List<Product> findByCategory(String categoryName, int limit, int offset) {
        String sql = """
                SELECT p.id, p.sku, p.name, p.category_id, p.price, p.stock, p.active
                FROM products p
                JOIN categories c ON c.id = p.category_id
                WHERE c.name = ? AND p.active = 1
                ORDER BY p.name
                LIMIT ? OFFSET ?
                """;
        try (Connection con = connect(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, categoryName);
            ps.setInt(2, limit);
            ps.setInt(3, offset);
            try (ResultSet rs = ps.executeQuery()) {
                List<Product> result = new ArrayList<>();
                while (rs.next()) result.add(map(rs));
                return result;
            }
        } catch (SQLException e) {
            throw new DataAccessException("Could not list category " + categoryName, e);
        }
    }

    // UPDATE ------------------------------------------------------------------
    public boolean updatePrice(long id, BigDecimal newPrice) {
        String sql = "UPDATE products SET price = ? WHERE id = ?";
        try (Connection con = connect(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setBigDecimal(1, newPrice);
            ps.setLong(2, id);
            return ps.executeUpdate() == 1;                   // false = no such product
        } catch (SQLException e) {
            throw new DataAccessException("Could not update product " + id, e);
        }
    }

    // DELETE (soft) -----------------------------------------------------------
    public boolean deactivate(long id) {
        String sql = "UPDATE products SET active = 0 WHERE id = ? AND active = 1";
        try (Connection con = connect(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, id);
            return ps.executeUpdate() == 1;
        } catch (SQLException e) {
            throw new DataAccessException("Could not deactivate product " + id, e);
        }
    }

    // TRANSACTION: move stock from one product to another (all or nothing) ------
    public void transferStock(long fromId, long toId, int quantity) {
        String take = "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?";
        String give = "UPDATE products SET stock = stock + ? WHERE id = ?";
        try (Connection con = connect()) {
            con.setAutoCommit(false);
            try (PreparedStatement t = con.prepareStatement(take);
                 PreparedStatement g = con.prepareStatement(give)) {
                t.setInt(1, quantity);
                t.setLong(2, fromId);
                t.setInt(3, quantity);
                if (t.executeUpdate() != 1) throw new IllegalStateException("Not enough stock in product " + fromId);
                g.setInt(1, quantity);
                g.setLong(2, toId);
                if (g.executeUpdate() != 1) throw new IllegalStateException("No product " + toId);
                con.commit();
            } catch (SQLException | RuntimeException e) {
                con.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DataAccessException("Stock transfer failed", e);
        }
    }

    // BATCH: import many products in one round trip and one transaction -------
    public int importAll(List<Product> products) {
        String sql = "INSERT INTO products (sku, name, category_id, price, stock, active) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection con = connect()) {
            con.setAutoCommit(false);
            try (PreparedStatement ps = con.prepareStatement(sql)) {
                for (Product p : products) {
                    ps.setString(1, p.sku());
                    ps.setString(2, p.name());
                    ps.setInt(3, p.categoryId());
                    ps.setBigDecimal(4, p.price());
                    ps.setInt(5, p.stock());
                    ps.setInt(6, p.active() ? 1 : 0);
                    ps.addBatch();
                }
                int inserted = Arrays.stream(ps.executeBatch()).sum();
                con.commit();
                return inserted;
            } catch (SQLException e) {
                con.rollback();                               // one bad row -> nothing imported
                throw e;
            }
        } catch (SQLException e) {
            throw new DataAccessException("Import failed", e);
        }
    }
}
```

## ব্যবহার

```java
public class Main {
    public static void main(String[] args) {
        ProductDao dao = new ProductDao("jdbc:sqlite:shop.db");

        Product created = dao.create(new Product(null, "ST-004", "Sticky Notes", 3,
                new java.math.BigDecimal("90.00"), 200, true));
        System.out.println("Created id " + created.id());

        dao.findById(created.id()).ifPresent(System.out::println);
        dao.findByCategory("Stationery", 10, 0).forEach(p -> System.out.println(p.name()));

        dao.updatePrice(created.id(), new java.math.BigDecimal("85.00"));
        dao.transferStock(9, created.id(), 50);                // Gel Pen Pack -> Sticky Notes
        System.out.println("Deactivated: " + dao.deactivate(created.id()));
    }
}
```

## চেকলিস্ট

* প্রতিটি মান একটি `?` parameter - ইনপুটকে কখনোই SQL-এর সাথে জোড়া লাগাবেন না (SQL injection)। sort column-এর মতো
  identifier অবশ্যই একটি allow-list থেকে আসতে হবে।
* প্রতিটি `Connection`, `PreparedStatement` এবং `ResultSet` try-with-resources-এর ভেতরে থাকে।
* parameter এবং column-এর index **1** থেকে শুরু হয়; পড়ার স্পষ্টতার জন্য column-গুলো label দিয়ে পড়ুন।
* টাকার হিসাবে `BigDecimal` ব্যবহার করুন, `double` নয়।
* একাধিক statement-এর পরিবর্তনে `setAutoCommit(false)` + `commit()`/`rollback()` ব্যবহার করুন।
* `executeUpdate()` কতগুলো row বদলাল সেই সংখ্যা ফেরত দেয় - "not found" এবং হেরে যাওয়া race ধরতে এটি কাজে লাগান।
* বাস্তব অ্যাপ্লিকেশনে `DriverManager`-এর বদলে pooled `DataSource` (HikariCP) থেকে connection নিন, এবং ওপরের মতো
  DAO-র সীমানাতেই `SQLException`-কে একটি unchecked exception-এ মুড়ে দিন।
* Spring-এর `JdbcClient` (Spring Framework 6.1+, Spring Boot 3.2+) এই boilerplate-এর বেশিরভাগটাই দূর করে দেয়:
  `jdbcClient.sql("SELECT ... WHERE id = ?").param(id).query(Product.class).optional()`।
