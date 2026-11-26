package com.beaprogrammer.students.model;

import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Objects;
import java.util.Set;

/**
 * A student. Unlike {@link Course}, a student changes over time (name, grade, enrolments), so it is a
 * regular class with private fields and controlled access - classic <em>encapsulation</em>.
 *
 * <p>Notice that the enrolled course codes are stored in a {@link Set}: a student cannot be enrolled
 * in the same course twice, and the collection type itself enforces that rule.
 */
public class Student {

    private final int id;              // never changes once assigned
    private String firstName;
    private String lastName;
    private String email;
    private int grade;
    private final Set<String> courseCodes = new LinkedHashSet<>(); // keeps insertion order

    public Student(int id, String firstName, String lastName, String email, int grade) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.grade = grade;
    }

    public int getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public int getGrade() { return grade; }

    public String getFullName() {
        return firstName + " " + lastName;
    }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setGrade(int grade) { this.grade = grade; }

    /** Returns a read-only view so callers cannot bypass {@link #enrol(String)}. */
    public Set<String> getCourseCodes() {
        return Collections.unmodifiableSet(courseCodes);
    }

    /** @return {@code true} if the student was newly enrolled, {@code false} if already enrolled. */
    public boolean enrol(String courseCode) {
        return courseCodes.add(courseCode);
    }

    public boolean drop(String courseCode) {
        return courseCodes.remove(courseCode);
    }

    // Two Student objects are "the same student" when they have the same id.
    @Override
    public boolean equals(Object o) {
        return o instanceof Student other && other.id == id; // pattern matching for instanceof
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        String courses = courseCodes.isEmpty() ? "-" : String.join(", ", courseCodes);
        return "#%-3d %-25s %-28s grade %-2d courses: %s"
                .formatted(id, getFullName(), email, grade, courses);
    }
}
