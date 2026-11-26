package com.beaprogrammer.studentmanagement.repository;

import com.beaprogrammer.studentmanagement.entity.Enrollment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);

    /**
     * {@code @EntityGraph} loads each enrolment's course in the same SQL query (a JOIN). Without it,
     * reading {@code enrollment.getCourse().getTitle()} in a loop would fire one extra query per row -
     * the famous "N+1 queries" problem.
     */
    @EntityGraph(attributePaths = "course")
    List<Enrollment> findByStudentIdOrderByEnrolledAtAscIdAsc(Long studentId);
}
