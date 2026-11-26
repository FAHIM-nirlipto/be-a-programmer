package com.beaprogrammer.students.model;

import java.util.List;
import java.util.Optional;

/**
 * The fixed list of courses on offer. {@link List#of} returns an immutable list, so nobody can
 * accidentally add or remove a course at runtime.
 */
public final class CourseCatalog {

    private static final List<Course> COURSES = List.of(
            new Course("CS101", "Introduction to Programming", 3),
            new Course("CS102", "Data Structures", 4),
            new Course("DB101", "Databases and SQL", 3),
            new Course("WEB101", "Web Development Basics", 3),
            new Course("MATH101", "Discrete Mathematics", 2)
    );

    private CourseCatalog() {
        // utility class - no instances
    }

    public static List<Course> all() {
        return COURSES;
    }

    /** {@link Optional} makes "this might not exist" part of the method signature. */
    public static Optional<Course> findByCode(String code) {
        if (code == null) {
            return Optional.empty();
        }
        return COURSES.stream()
                .filter(c -> c.code().equalsIgnoreCase(code.trim()))
                .findFirst();
    }
}
