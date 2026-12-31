package com.beaprogrammer.examples.datajpa.config;

import com.beaprogrammer.examples.datajpa.course.Course;
import com.beaprogrammer.examples.datajpa.course.CourseRepository;
import com.beaprogrammer.examples.datajpa.course.Level;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Puts two courses in the empty in-memory database each time the app starts. */
@Component
class DemoCourses implements CommandLineRunner {

    private final CourseRepository courses;

    DemoCourses(CourseRepository courses) {
        this.courses = courses;
    }

    @Override
    public void run(String... args) {
        courses.saveAll(List.of(
                new Course("JAVA-1", "Java Basics", Level.BEGINNER)
                        .addLesson("Variables").addLesson("Loops").addLesson("Methods"),
                new Course("SQL-1", "SQL Basics", Level.BEGINNER)
                        .addLesson("SELECT").addLesson("JOIN")));
    }
}
