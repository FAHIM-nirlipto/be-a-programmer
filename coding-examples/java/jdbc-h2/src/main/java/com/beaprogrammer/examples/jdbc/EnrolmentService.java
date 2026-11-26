package com.beaprogrammer.examples.jdbc;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * Shows a <b>transaction</b>: several statements that must succeed or fail <em>together</em>.
 *
 * <p>By default JDBC is in auto-commit mode - every statement is its own transaction. To group
 * statements we switch auto-commit off, run them, and then either {@code commit()} (make everything
 * permanent) or {@code rollback()} (undo everything since the last commit).
 */
public class EnrolmentService {

    private final Connection connection;
    private final StudentDao dao;

    public EnrolmentService(Connection connection) {
        this.connection = connection;
        this.dao = new StudentDao(connection);
    }

    /**
     * Inserts a whole class of students. If ANY insert fails (e.g. a duplicate email or a grade of 13),
     * NONE of them are saved - the class is never half-enrolled.
     */
    public List<Student> enrolClass(List<Student> students) throws SQLException {
        boolean previousAutoCommit = connection.getAutoCommit();
        connection.setAutoCommit(false);          // BEGIN
        try {
            List<Student> saved = new ArrayList<>();
            for (Student s : students) {
                saved.add(dao.insert(s));
            }
            connection.commit();                  // COMMIT: all inserts become visible together
            return saved;
        } catch (SQLException e) {
            connection.rollback();                // ROLLBACK: undo the inserts that already ran
            throw e;                              // let the caller know it failed
        } finally {
            connection.setAutoCommit(previousAutoCommit); // leave the connection as we found it
        }
    }
}
