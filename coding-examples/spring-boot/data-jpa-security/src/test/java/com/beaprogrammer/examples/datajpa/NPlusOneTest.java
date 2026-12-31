package com.beaprogrammer.examples.datajpa;

import static org.assertj.core.api.Assertions.assertThat;

import com.beaprogrammer.examples.datajpa.course.Course;
import com.beaprogrammer.examples.datajpa.course.CourseRepository;
import com.beaprogrammer.examples.datajpa.course.Level;
import jakarta.persistence.EntityManagerFactory;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

/** Counts the SQL statements that Hibernate really sends. */
@DataJpaTest
class NPlusOneTest {

    private static final int COURSES = 5;
    private static final int LESSONS_PER_COURSE = 3;

    @Autowired
    CourseRepository courses;

    @Autowired
    TestEntityManager entityManager;

    @Autowired
    EntityManagerFactory entityManagerFactory;

    private Statistics statistics;

    @BeforeEach
    void saveCoursesAndResetCounter() {
        for (int i = 1; i <= COURSES; i++) {
            Course course = new Course("C-" + i, "Course " + i, Level.BEGINNER);
            for (int j = 1; j <= LESSONS_PER_COURSE; j++) {
                course.addLesson("Lesson " + j);
            }
            courses.save(course);
        }
        entityManager.flush();
        entityManager.clear();

        statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        statistics.setStatisticsEnabled(true);
        statistics.clear();
    }

    @Test
    void problem_findAllRunsOneQueryPlusOnePerCourse() {
        assertThat(countLessons(courses.findAll())).isEqualTo(COURSES * LESSONS_PER_COURSE);

        // 1 query for the courses + 5 queries for the lessons. With 1000 courses: 1001 queries.
        assertThat(statistics.getPrepareStatementCount()).isEqualTo(1 + COURSES);
    }

    @Test
    void fix_joinFetchRunsOneQuery() {
        assertThat(countLessons(courses.findAllWithLessons())).isEqualTo(COURSES * LESSONS_PER_COURSE);

        assertThat(statistics.getPrepareStatementCount()).isEqualTo(1);
    }

    /** Looks innocent, but touching getLessons() loads the lazy collection of each course. */
    private static int countLessons(List<Course> list) {
        return list.stream().mapToInt(course -> course.getLessons().size()).sum();
    }
}
