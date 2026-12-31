package com.beaprogrammer.examples.datajpa;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.beaprogrammer.examples.datajpa.course.CourseRepository;
import com.beaprogrammer.examples.datajpa.course.CourseService;
import com.beaprogrammer.examples.datajpa.course.Level;
import com.beaprogrammer.examples.datajpa.course.NewCourse;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * NOT_SUPPORTED switches off the transaction that @DataJpaTest normally puts around each test.
 * Otherwise the service would join the test's transaction and we could not see its own rollback.
 */
@DataJpaTest
@Import(CourseService.class)
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class TransactionRollbackTest {

    /** The first course is fine; the second repeats its code, which breaks the UNIQUE constraint. */
    private static final List<NewCourse> SECOND_ONE_FAILS = List.of(
            new NewCourse("DUP-1", "First", Level.BEGINNER, List.of("Intro")),
            new NewCourse("DUP-1", "Second", Level.BEGINNER, List.of("Intro")));

    @Autowired
    CourseService service;

    @Autowired
    CourseRepository courses;

    @BeforeEach
    void emptyDatabase() {
        courses.deleteAll();
    }

    @Test
    void withTransactional_aFailureUndoesEverything() {
        assertThatThrownBy(() -> service.importAll(SECOND_ONE_FAILS))
                .isInstanceOf(DataIntegrityViolationException.class);

        assertThat(courses.count()).isZero();
    }

    @Test
    void withoutTransactional_theFirstCourseStaysBehind() {
        assertThatThrownBy(() -> service.importAllWithoutTransaction(SECOND_ONE_FAILS))
                .isInstanceOf(DataIntegrityViolationException.class);

        assertThat(courses.count()).isEqualTo(1);
    }

    @Test
    void withTransactional_successIsCommitted() {
        service.importAll(List.of(
                new NewCourse("OK-1", "First", Level.BEGINNER, List.of("Intro")),
                new NewCourse("OK-2", "Second", Level.BEGINNER, List.of())));

        assertThat(courses.count()).isEqualTo(2);
    }
}
