package com.beaprogrammer.studentmanagement.repository;

import com.beaprogrammer.studentmanagement.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Spring Data writes the implementation of this interface at start-up. {@link JpaRepository} already
 * gives us save, findById, findAll(Pageable), deleteById, count ... for free.
 */
public interface StudentRepository extends JpaRepository<Student, Long> {

    // "Derived query": Spring Data builds the SQL from the method name.
    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    /**
     * A hand-written JPQL query (JPQL talks about entities and fields, not tables and columns).
     * The {@link Pageable} parameter adds ORDER BY / LIMIT / OFFSET and a COUNT query automatically.
     */
    @Query("""
            select s from Student s
            where lower(s.firstName) like lower(concat('%', :search, '%'))
               or lower(s.lastName)  like lower(concat('%', :search, '%'))
               or lower(s.email)     like lower(concat('%', :search, '%'))
            """)
    Page<Student> search(@Param("search") String search, Pageable pageable);
}
