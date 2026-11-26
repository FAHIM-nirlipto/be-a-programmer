package com.beaprogrammer.examples.jdbc;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EnrolmentServiceTest {

    private Connection connection;
    private StudentDao dao;
    private EnrolmentService service;

    @BeforeEach
    void setUp() throws SQLException {
        connection = DriverManager.getConnection("jdbc:h2:mem:tx-" + System.nanoTime(), "sa", "");
        dao = new StudentDao(connection);
        dao.createTable();
        service = new EnrolmentService(connection);
    }

    @AfterEach
    void tearDown() throws SQLException {
        connection.close();
    }

    @Test
    void successfulBatchIsCommitted() throws SQLException {
        List<Student> saved = service.enrolClass(List.of(
                Student.newStudent("A", "a@example.org", 5),
                Student.newStudent("B", "b@example.org", 5)));

        assertEquals(2, saved.size());
        assertEquals(2, dao.count());
        assertTrue(connection.getAutoCommit(), "auto-commit must be restored");
    }

    @Test
    void failingBatchIsRolledBackCompletely() throws SQLException {
        dao.insert(Student.newStudent("Existing", "taken@example.org", 5)); // committed (auto-commit)

        assertThrows(SQLException.class, () -> service.enrolClass(List.of(
                Student.newStudent("A", "a@example.org", 5),       // would succeed...
                Student.newStudent("B", "b@example.org", 5),       // ...this too...
                Student.newStudent("C", "taken@example.org", 5)))); // ...but this fails

        // A and B were rolled back; only the row inserted before the transaction remains.
        assertEquals(1, dao.count());
        assertTrue(connection.getAutoCommit(), "auto-commit must be restored after a rollback");
    }
}
