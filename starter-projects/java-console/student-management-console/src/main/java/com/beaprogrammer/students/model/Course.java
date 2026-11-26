package com.beaprogrammer.students.model;

/**
 * A course a student can enrol in.
 *
 * <p>A {@code record} is perfect for small, immutable "data carriers": the compiler generates the
 * constructor, accessors ({@code code()}, {@code title()}...), {@code equals}, {@code hashCode} and
 * {@code toString} for us. The "compact constructor" below runs before the fields are assigned,
 * so it is the right place to validate input.
 */
public record Course(String code, String title, int credits) {

    public Course {
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Course code is required");
        }
        if (credits < 1) {
            throw new IllegalArgumentException("Credits must be at least 1");
        }
        code = code.trim().toUpperCase();
    }

    @Override
    public String toString() {
        return "%s - %s (%d credits)".formatted(code, title, credits);
    }
}
