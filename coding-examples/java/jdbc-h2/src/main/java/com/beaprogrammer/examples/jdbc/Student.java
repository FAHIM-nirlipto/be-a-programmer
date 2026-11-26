package com.beaprogrammer.examples.jdbc;

/** One row of the {@code student} table. {@code id} is {@code null} until the database assigns one. */
public record Student(Long id, String name, String email, int grade) {

    /** Convenience for a student that has not been saved yet. */
    public static Student newStudent(String name, String email, int grade) {
        return new Student(null, name, email, grade);
    }
}
