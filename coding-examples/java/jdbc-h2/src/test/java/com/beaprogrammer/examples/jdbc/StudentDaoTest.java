package com.beaprogrammer.examples.jdbc;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class StudentDaoTest {

    private Connection connection;
    private StudentDao dao;

    /** A brand-new in-memory database for every test: no leftovers between tests. */
    @BeforeEach
    void setUp() throws SQLException {
        connection = DriverManager.getConnection("jdbc:h2:mem:test-" + System.nanoTime(), "sa", "");
        dao = new StudentDao(connection);
        dao.createTable();
    }

    @AfterEach
    void tearDown() throws SQLException {
        connection.close(); // closing the last connection drops the in-memory database
    }

    @Test
    void insertAssignsIdAndFindByIdReadsItBack() throws SQLException {
        Student saved = dao.insert(Student.newStudent("Ayesha Khan", "ayesha@example.org", 9));

        assertNotNull(saved.id());
        assertEquals(saved, dao.findById(saved.id()).orElseThrow()); // records compare by value
    }

    @Test
    void findByIdOfMissingRowIsEmpty() throws SQLException {
        assertTrue(dao.findById(12345).isEmpty());
    }

    @Test
    void findAllReturnsRowsInIdOrder() throws SQLException {
        dao.insert(Student.newStudent("A", "a@example.org", 1));
        dao.insert(Student.newStudent("B", "b@example.org", 2));

        List<Student> all = dao.findAll();

        assertEquals(List.of("A", "B"), all.stream().map(Student::name).toList());
    }

    @Test
    void updateAndDeleteReportWhetherARowWasAffected() throws SQLException {
        Student s = dao.insert(Student.newStudent("Ayesha", "ayesha@example.org", 9));

        assertTrue(dao.updateGrade(s.id(), 10));
        assertEquals(10, dao.findById(s.id()).orElseThrow().grade());
        assertFalse(dao.updateGrade(999, 10));

        assertTrue(dao.delete(s.id()));
        assertFalse(dao.delete(s.id()));
        assertEquals(0, dao.count());
    }

    @Test
    void databaseConstraintsAreEnforced() throws SQLException {
        dao.insert(Student.newStudent("Ayesha", "ayesha@example.org", 9));

        // UNIQUE(email) and CHECK(grade BETWEEN 1 AND 12) are checked by the database itself.
        assertThrows(SQLException.class, () -> dao.insert(Student.newStudent("Copy", "ayesha@example.org", 9)));
        assertThrows(SQLException.class, () -> dao.insert(Student.newStudent("Old", "old@example.org", 13)));
    }

    @Test
    void preparedStatementPreventsSqlInjection() throws SQLException {
        dao.insert(Student.newStudent("Ayesha", "ayesha@example.org", 9));

        // With string concatenation this would become  LIKE '%' OR '1'='1%'  and match every row.
        assertTrue(dao.findByNameContaining("' OR '1'='1").isEmpty());
        assertEquals(1, dao.findByNameContaining("YES").size()); // case-insensitive search still works
    }
}
