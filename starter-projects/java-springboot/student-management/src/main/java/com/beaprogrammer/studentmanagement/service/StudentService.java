package com.beaprogrammer.studentmanagement.service;

import com.beaprogrammer.studentmanagement.dto.PageResponse;
import com.beaprogrammer.studentmanagement.dto.StudentRequest;
import com.beaprogrammer.studentmanagement.dto.StudentResponse;
import com.beaprogrammer.studentmanagement.entity.Student;
import com.beaprogrammer.studentmanagement.exception.BadRequestException;
import com.beaprogrammer.studentmanagement.exception.ConflictException;
import com.beaprogrammer.studentmanagement.exception.ResourceNotFoundException;
import com.beaprogrammer.studentmanagement.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Set;

/**
 * Business logic for students. The service:
 * <ul>
 *   <li>enforces rules that need the database (unique email, existence checks),</li>
 *   <li>normalises input (trims names, lower-cases emails),</li>
 *   <li>defines transaction boundaries with {@link Transactional},</li>
 *   <li>converts entities to DTOs so controllers never see JPA objects.</li>
 * </ul>
 * Dependencies arrive through the constructor ("constructor injection"), which makes the class easy
 * to unit-test with Mockito - see {@code StudentServiceTest}.
 */
@Service
@Transactional(readOnly = true) // default for every method; write methods override it below
public class StudentService {

    private static final Logger log = LoggerFactory.getLogger(StudentService.class);

    /** Only these fields may be used in {@code ?sort=}. Never let clients sort by arbitrary columns. */
    static final Set<String> SORTABLE_FIELDS =
            Set.of("id", "firstName", "lastName", "email", "dateOfBirth", "grade", "createdAt");

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public PageResponse<StudentResponse> list(String search, Pageable pageable) {
        validateSort(pageable.getSort());
        Page<Student> page = (search == null || search.isBlank())
                ? studentRepository.findAll(pageable)
                : studentRepository.search(search.trim(), pageable);
        return PageResponse.from(page, StudentResponse::from);
    }

    public StudentResponse get(Long id) {
        return StudentResponse.from(findOrThrow(id));
    }

    @Transactional
    public StudentResponse create(StudentRequest request) {
        String email = normaliseEmail(request.email());
        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("A student with email " + email + " already exists");
        }
        Student student = new Student(request.firstName().trim(), request.lastName().trim(), email,
                request.dateOfBirth(), request.grade());
        Student saved = studentRepository.save(student);
        log.info("Created student id={} email={}", saved.getId(), saved.getEmail());
        return StudentResponse.from(saved);
    }

    /** Full update (PUT): every field is replaced. */
    @Transactional
    public StudentResponse update(Long id, StudentRequest request) {
        Student student = findOrThrow(id);
        String email = normaliseEmail(request.email());
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new ConflictException("A student with email " + email + " already exists");
        }
        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setEmail(email);
        student.setDateOfBirth(request.dateOfBirth());
        student.setGrade(request.grade());
        // No explicit save() needed: the entity is "managed" inside this transaction, so Hibernate
        // detects the changes ("dirty checking") and issues an UPDATE when the transaction commits.
        log.info("Updated student id={}", id);
        return StudentResponse.from(student);
    }

    @Transactional
    public void delete(Long id) {
        Student student = findOrThrow(id);
        studentRepository.delete(student); // enrolments are removed by ON DELETE CASCADE
        log.info("Deleted student id={}", id);
    }

    Student findOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));
    }

    private static String normaliseEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static void validateSort(Sort sort) {
        for (Sort.Order order : sort) {
            if (!SORTABLE_FIELDS.contains(order.getProperty())) {
                throw new BadRequestException("Cannot sort by '%s'. Allowed fields: %s"
                        .formatted(order.getProperty(), String.join(", ", SORTABLE_FIELDS.stream().sorted().toList())));
            }
        }
    }
}
