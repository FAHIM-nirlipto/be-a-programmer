package com.beaprogrammer.examples.datajpa.course;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CourseService {

    private final CourseRepository courses;

    public CourseService(CourseRepository courses) {
        this.courses = courses;
    }

    @Transactional(readOnly = true)
    public List<CourseView> list() {
        return courses.findAllWithLessons().stream().map(CourseView::of).toList();
    }

    @Transactional(readOnly = true)
    public CourseView get(String code) {
        return CourseView.of(find(code));
    }

    @Transactional
    public CourseView create(NewCourse request) {
        // Friendly message for the usual case. The UNIQUE constraint is still the real guard
        // when two requests arrive at the same moment.
        if (courses.existsByCode(request.code())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Course code already exists: " + request.code());
        }
        return CourseView.of(courses.save(toEntity(request)));
    }

    @Transactional
    public void delete(String code) {
        courses.delete(find(code));
    }

    /**
     * All or nothing: every save joins one transaction. If one fails with a RuntimeException,
     * Spring rolls back all of them.
     */
    @Transactional
    public void importAll(List<NewCourse> requests) {
        for (NewCourse request : requests) {
            courses.save(toEntity(request));
        }
    }

    /**
     * The same loop WITHOUT @Transactional, for comparison. Each save commits its own small
     * transaction, so a failure in the middle leaves half of the data behind.
     */
    public void importAllWithoutTransaction(List<NewCourse> requests) {
        for (NewCourse request : requests) {
            courses.save(toEntity(request));
        }
    }

    private Course find(String code) {
        return courses.findByCode(code).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No course with code " + code));
    }

    private static Course toEntity(NewCourse request) {
        Course course = new Course(request.code(), request.title(), request.level());
        request.lessons().forEach(course::addLesson);
        return course;
    }
}
