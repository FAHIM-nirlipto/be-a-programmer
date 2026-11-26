package com.beaprogrammer.students.repository;

import com.beaprogrammer.students.model.Student;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

/**
 * Keeps students in a {@link Map} keyed by id. A {@link TreeMap} keeps its keys sorted, so
 * {@link #findAll()} naturally returns students in id order. Everything is lost when the app stops.
 */
public class InMemoryStudentRepository implements StudentRepository {

    private final Map<Integer, Student> students = new TreeMap<>();

    @Override
    public Student save(Student student) {
        students.put(student.getId(), student);
        return student;
    }

    @Override
    public Optional<Student> findById(int id) {
        return Optional.ofNullable(students.get(id));
    }

    @Override
    public Optional<Student> findByEmail(String email) {
        return students.values().stream()
                .filter(s -> s.getEmail().equalsIgnoreCase(email))
                .findFirst();
    }

    @Override
    public List<Student> findAll() {
        return new ArrayList<>(students.values()); // a copy, so callers cannot change our map
    }

    @Override
    public boolean deleteById(int id) {
        return students.remove(id) != null;
    }

    @Override
    public int nextId() {
        // Highest existing id + 1 (or 1 for an empty repository).
        return students.keySet().stream().mapToInt(Integer::intValue).max().orElse(0) + 1;
    }
}
