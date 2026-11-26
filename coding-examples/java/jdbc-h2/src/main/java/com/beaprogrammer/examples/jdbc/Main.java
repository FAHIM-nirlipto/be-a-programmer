package com.beaprogrammer.examples.jdbc;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.List;

/**
 * A guided demo. Run with {@code mvn -q compile exec:java}.
 *
 * <p>The URL {@code jdbc:h2:mem:demo} creates an in-memory database that lives only as long as the
 * connection is open - perfect for experiments. Change it to {@code jdbc:h2:./demo} to keep a file.
 */
public class Main {

    public static void main(String[] args) throws SQLException {
        try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            StudentDao dao = new StudentDao(connection);
            dao.createTable();

            // CREATE
            Student ayesha = dao.insert(Student.newStudent("Ayesha Khan", "ayesha@example.org", 9));
            dao.insert(Student.newStudent("Rahim Uddin", "rahim@example.org", 10));
            System.out.println("Inserted, Ayesha got id " + ayesha.id());

            // READ
            System.out.println("All: " + dao.findAll());
            System.out.println("Search 'kha': " + dao.findByNameContaining("kha"));

            // UPDATE
            dao.updateGrade(ayesha.id(), 10);
            System.out.println("After update: " + dao.findById(ayesha.id()).orElseThrow());

            // SQL injection attempt: harmless with PreparedStatement - it is just a weird name to search for.
            System.out.println("Injection attempt finds: " + dao.findByNameContaining("' OR '1'='1"));

            // TRANSACTION: the third student duplicates an email, so the whole batch is rolled back.
            EnrolmentService enrolment = new EnrolmentService(connection);
            try {
                enrolment.enrolClass(List.of(
                        Student.newStudent("Sara Ali", "sara@example.org", 8),
                        Student.newStudent("Omar Faruk", "omar@example.org", 8),
                        Student.newStudent("Ayesha Again", "ayesha@example.org", 8)));
            } catch (SQLException e) {
                System.out.println("Batch failed and was rolled back: " + e.getMessage().lines().findFirst().orElse(""));
            }
            System.out.println("Count after failed batch (still 2): " + dao.count());

            // DELETE
            dao.delete(ayesha.id());
            System.out.println("After delete: " + dao.findAll());
        }
    }
}
