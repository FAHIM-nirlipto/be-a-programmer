package com.beaprogrammer.students.repository;

import com.beaprogrammer.students.model.Student;

import java.util.List;
import java.util.Optional;

/**
 * Where students are stored. The service only knows about this <em>interface</em>, not about maps
 * or files. That is the "program to an interface" idea: we can swap {@link InMemoryStudentRepository}
 * for {@link CsvFileStudentRepository} (or, later, a database) without touching the service.
 */
public interface StudentRepository {

    /** Inserts or replaces the student with the same id. */
    Student save(Student student);

    Optional<Student> findById(int id);

    Optional<Student> findByEmail(String email);

    /** All students, ordered by id. */
    List<Student> findAll();

    /** @return {@code true} if a student was removed. */
    boolean deleteById(int id);

    /** The id the next new student should get. */
    int nextId();
}
