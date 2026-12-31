package com.beaprogrammer.examples.datajpa.course;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Spring Data writes the implementation. findAll, save, delete... come from JpaRepository. */
public interface CourseRepository extends JpaRepository<Course, Long> {

    // --- Derived queries: Spring Data builds the query from the method name ---

    Optional<Course> findByCode(String code);

    boolean existsByCode(String code);

    List<Course> findByLevelOrderByTitleAsc(Level level);

    // --- @Query: write JPQL when a method name would be too long or cannot say it ---
    // JPQL uses entity and field names (Course, c.lessons), not table and column names.

    @Query("select c from Course c where size(c.lessons) >= :min order by c.title")
    List<Course> findWithAtLeastLessons(@Param("min") int min);

    /** The fix for the N+1 problem: courses and lessons arrive together in one SQL query. */
    @Query("select c from Course c left join fetch c.lessons order by c.title")
    List<Course> findAllWithLessons();
}
