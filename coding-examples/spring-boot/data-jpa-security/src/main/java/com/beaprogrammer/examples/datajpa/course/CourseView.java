package com.beaprogrammer.examples.datajpa.course;

import java.util.List;

/** Response body: only the fields a client should see. */
public record CourseView(Long id, String code, String title, Level level, List<String> lessons) {

    static CourseView of(Course course) {
        List<String> lessonTitles = course.getLessons().stream().map(Lesson::getTitle).toList();
        return new CourseView(course.getId(), course.getCode(), course.getTitle(), course.getLevel(), lessonTitles);
    }
}
