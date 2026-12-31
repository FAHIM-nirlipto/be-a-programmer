package com.beaprogrammer.examples.datajpa;

import static org.assertj.core.api.Assertions.assertThat;

import com.beaprogrammer.examples.datajpa.course.Course;
import com.beaprogrammer.examples.datajpa.course.CourseRepository;
import com.beaprogrammer.examples.datajpa.course.Level;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

/** @DataJpaTest starts only the JPA part of the app and rolls back after every test. */
@DataJpaTest
class CourseRepositoryTest {

    @Autowired
    CourseRepository courses;

    @Autowired
    TestEntityManager entityManager;

    @BeforeEach
    void saveCourses() {
        courses.saveAll(List.of(
                new Course("PY-1", "Python Basics", Level.BEGINNER).addLesson("Variables").addLesson("Loops"),
                new Course("GIT-1", "Git Basics", Level.BEGINNER).addLesson("Commit"),
                new Course("JPA-1", "JPA in Depth", Level.ADVANCED).addLesson("Mapping").addLesson("Fetching")));
        // Write to the database and forget the objects, so the tests really read from the database.
        entityManager.flush();
        entityManager.clear();
    }

    @Test
    void derivedQueryFindsOneCourseByCode() {
        assertThat(courses.findByCode("PY-1")).get().extracting(Course::getTitle).isEqualTo("Python Basics");
        assertThat(courses.findByCode("NOPE")).isEmpty();
    }

    @Test
    void derivedQueryFiltersAndSorts() {
        assertThat(courses.findByLevelOrderByTitleAsc(Level.BEGINNER))
                .extracting(Course::getCode).containsExactly("GIT-1", "PY-1");
    }

    @Test
    void jpqlQueryUsesTheSizeOfTheRelation() {
        assertThat(courses.findWithAtLeastLessons(2))
                .extracting(Course::getCode).containsExactly("JPA-1", "PY-1");
    }

    @Test
    void deletingACourseDeletesItsLessons() {
        courses.delete(courses.findByCode("PY-1").orElseThrow());
        entityManager.flush();

        Long lessonsLeft = entityManager.getEntityManager()
                .createQuery("select count(l) from Lesson l", Long.class).getSingleResult();
        assertThat(lessonsLeft).isEqualTo(3);
    }
}
