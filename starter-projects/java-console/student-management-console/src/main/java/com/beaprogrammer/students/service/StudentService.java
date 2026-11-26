package com.beaprogrammer.students.service;

import com.beaprogrammer.students.exception.DuplicateEmailException;
import com.beaprogrammer.students.exception.StudentNotFoundException;
import com.beaprogrammer.students.exception.ValidationException;
import com.beaprogrammer.students.model.Course;
import com.beaprogrammer.students.model.CourseCatalog;
import com.beaprogrammer.students.model.Student;
import com.beaprogrammer.students.model.StudentForm;
import com.beaprogrammer.students.repository.StudentRepository;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * The "business logic" layer: every rule about students lives here, not in the menu and not in the
 * repository. Because the repository is passed in through the constructor (<em>dependency
 * injection</em> by hand), tests can give it an in-memory repository and never touch the disk.
 */
public class StudentService {

    public static final int MIN_GRADE = 1;
    public static final int MAX_GRADE = 12;
    private static final int MAX_NAME_LENGTH = 50;

    // Simple, readable email check. Perfect email validation is famously hard; this is good enough.
    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public Student add(StudentForm form) {
        StudentForm clean = validate(form);
        repository.findByEmail(clean.email()).ifPresent(existing -> {
            throw new DuplicateEmailException(clean.email());
        });
        Student student = new Student(repository.nextId(), clean.firstName(), clean.lastName(),
                clean.email(), clean.grade());
        return repository.save(student);
    }

    public List<Student> listAll() {
        return repository.findAll();
    }

    /** Students sorted by last name, then first name - a {@link Comparator} chain. */
    public List<Student> listSortedByName() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(Student::getLastName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(Student::getFirstName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    public Student getById(int id) {
        return repository.findById(id).orElseThrow(() -> new StudentNotFoundException(id));
    }

    /** Case-insensitive match on first name, last name or email. */
    public List<Student> search(String text) {
        if (text == null || text.isBlank()) {
            return listAll();
        }
        String needle = text.trim().toLowerCase(Locale.ROOT);
        return repository.findAll().stream()
                .filter(s -> s.getFirstName().toLowerCase(Locale.ROOT).contains(needle)
                        || s.getLastName().toLowerCase(Locale.ROOT).contains(needle)
                        || s.getEmail().toLowerCase(Locale.ROOT).contains(needle))
                .toList();
    }

    public Student update(int id, StudentForm form) {
        Student student = getById(id);
        StudentForm clean = validate(form);
        repository.findByEmail(clean.email())
                .filter(other -> other.getId() != id) // keeping your own email is fine
                .ifPresent(other -> {
                    throw new DuplicateEmailException(clean.email());
                });
        student.setFirstName(clean.firstName());
        student.setLastName(clean.lastName());
        student.setEmail(clean.email());
        student.setGrade(clean.grade());
        return repository.save(student);
    }

    public void delete(int id) {
        if (!repository.deleteById(id)) {
            throw new StudentNotFoundException(id);
        }
    }

    public Student enrol(int studentId, String courseCode) {
        Student student = getById(studentId);
        Course course = CourseCatalog.findByCode(courseCode)
                .orElseThrow(() -> new ValidationException("Unknown course code: " + courseCode));
        if (!student.enrol(course.code())) {
            throw new ValidationException(student.getFullName() + " is already enrolled in " + course.code());
        }
        return repository.save(student);
    }

    /** Total credits a student is taking - a small example of stream "reduction". */
    public int totalCredits(int studentId) {
        return getById(studentId).getCourseCodes().stream()
                .map(CourseCatalog::findByCode)
                .flatMap(Optional::stream) // skip codes that are no longer in the catalog
                .mapToInt(Course::credits)
                .sum();
    }

    /** Trims the input and checks every rule; returns the cleaned-up form. */
    private StudentForm validate(StudentForm form) {
        String first = requireName(form.firstName(), "First name");
        String last = requireName(form.lastName(), "Last name");
        String email = form.email() == null ? "" : form.email().trim().toLowerCase(Locale.ROOT);
        if (!EMAIL.matcher(email).matches()) {
            throw new ValidationException("Email is not valid: " + form.email());
        }
        if (form.grade() < MIN_GRADE || form.grade() > MAX_GRADE) {
            throw new ValidationException("Grade must be between %d and %d".formatted(MIN_GRADE, MAX_GRADE));
        }
        return new StudentForm(first, last, email, form.grade());
    }

    private static String requireName(String value, String label) {
        if (value == null || value.isBlank()) {
            throw new ValidationException(label + " is required");
        }
        String trimmed = value.trim();
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new ValidationException(label + " must be at most " + MAX_NAME_LENGTH + " characters");
        }
        return trimmed;
    }
}
