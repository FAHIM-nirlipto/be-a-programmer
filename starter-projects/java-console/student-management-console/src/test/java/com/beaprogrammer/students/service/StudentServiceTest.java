package com.beaprogrammer.students.service;

import com.beaprogrammer.students.exception.DuplicateEmailException;
import com.beaprogrammer.students.exception.StudentNotFoundException;
import com.beaprogrammer.students.exception.ValidationException;
import com.beaprogrammer.students.model.Student;
import com.beaprogrammer.students.model.StudentForm;
import com.beaprogrammer.students.repository.InMemoryStudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Tests use the in-memory repository, so they are fast and never create files.
 * Each test follows Arrange / Act / Assert.
 */
class StudentServiceTest {

    private StudentService service;

    @BeforeEach
    void setUp() {
        service = new StudentService(new InMemoryStudentRepository()); // fresh state for every test
    }

    private Student addAyesha() {
        return service.add(new StudentForm("Ayesha", "Khan", "ayesha@example.org", 9));
    }

    @Test
    @DisplayName("add assigns increasing ids and trims / lower-cases input")
    void addAssignsIdsAndCleansInput() {
        Student first = addAyesha();
        Student second = service.add(new StudentForm("  Rahim ", " Uddin ", " RAHIM@Example.org ", 10));

        assertEquals(1, first.getId());
        assertEquals(2, second.getId());
        assertEquals("Rahim", second.getFirstName());
        assertEquals("rahim@example.org", second.getEmail());
    }

    @Test
    void addRejectsDuplicateEmailIgnoringCase() {
        addAyesha();
        assertThrows(DuplicateEmailException.class,
                () -> service.add(new StudentForm("Other", "Person", "AYESHA@example.org", 5)));
    }

    @Test
    void addRejectsBlankFirstName() {
        assertThrows(ValidationException.class,
                () -> service.add(new StudentForm("  ", "Khan", "a@example.org", 9)));
    }

    @Test
    void addRejectsInvalidEmail() {
        assertThrows(ValidationException.class,
                () -> service.add(new StudentForm("Ayesha", "Khan", "not-an-email", 9)));
    }

    @ParameterizedTest(name = "grade {0} is rejected")
    @ValueSource(ints = {0, -1, 13, 100})
    void addRejectsGradeOutOfRange(int grade) {
        assertThrows(ValidationException.class,
                () -> service.add(new StudentForm("Ayesha", "Khan", "a@example.org", grade)));
    }

    @Test
    void searchMatchesNameOrEmailCaseInsensitively() {
        addAyesha();
        service.add(new StudentForm("Rahim", "Uddin", "rahim@school.org", 10));

        assertEquals(1, service.search("KHA").size());
        assertEquals(1, service.search("school").size());
        assertEquals(2, service.search("").size()); // blank search returns everyone
        assertTrue(service.search("zzz").isEmpty());
    }

    @Test
    void listSortedByNameOrdersByLastNameThenFirstName() {
        service.add(new StudentForm("Zara", "Ahmed", "zara@example.org", 7));
        service.add(new StudentForm("Bilal", "Khan", "bilal@example.org", 7));
        service.add(new StudentForm("Amina", "Ahmed", "amina@example.org", 7));

        List<String> names = service.listSortedByName().stream().map(Student::getFullName).toList();

        assertEquals(List.of("Amina Ahmed", "Zara Ahmed", "Bilal Khan"), names);
    }

    @Test
    void updateChangesFieldsAndAllowsKeepingOwnEmail() {
        Student s = addAyesha();

        Student updated = service.update(s.getId(), new StudentForm("Ayesha", "Rahman", "ayesha@example.org", 10));

        assertEquals("Rahman", updated.getLastName());
        assertEquals(10, updated.getGrade());
    }

    @Test
    void updateRejectsEmailOfAnotherStudent() {
        addAyesha();
        Student rahim = service.add(new StudentForm("Rahim", "Uddin", "rahim@example.org", 10));

        assertThrows(DuplicateEmailException.class,
                () -> service.update(rahim.getId(), new StudentForm("Rahim", "Uddin", "ayesha@example.org", 10)));
    }

    @Test
    void deleteRemovesStudentAndUnknownIdThrows() {
        Student s = addAyesha();

        service.delete(s.getId());

        assertTrue(service.listAll().isEmpty());
        assertThrows(StudentNotFoundException.class, () -> service.delete(s.getId()));
    }

    @Test
    void enrolAddsCourseAndCountsCredits() {
        Student s = addAyesha();

        service.enrol(s.getId(), "cs101");   // case-insensitive code
        service.enrol(s.getId(), "CS102");

        assertEquals(List.of("CS101", "CS102"), List.copyOf(service.getById(s.getId()).getCourseCodes()));
        assertEquals(7, service.totalCredits(s.getId())); // 3 + 4
    }

    @Test
    void enrolTwiceOrInUnknownCourseFails() {
        Student s = addAyesha();
        service.enrol(s.getId(), "CS101");

        assertThrows(ValidationException.class, () -> service.enrol(s.getId(), "CS101"));
        assertThrows(ValidationException.class, () -> service.enrol(s.getId(), "NOPE999"));
    }
}
