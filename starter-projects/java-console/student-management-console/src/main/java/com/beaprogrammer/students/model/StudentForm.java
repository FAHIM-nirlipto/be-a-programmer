package com.beaprogrammer.students.model;

/**
 * The data a user types in when adding or updating a student. Keeping "input" separate from the
 * {@link Student} entity means the service decides how ids are assigned and which rules apply.
 */
public record StudentForm(String firstName, String lastName, String email, int grade) {
}
