package com.beaprogrammer.studentmanagement.service;

import com.beaprogrammer.studentmanagement.dto.PageResponse;
import com.beaprogrammer.studentmanagement.dto.StudentRequest;
import com.beaprogrammer.studentmanagement.dto.StudentResponse;
import com.beaprogrammer.studentmanagement.entity.Student;
import com.beaprogrammer.studentmanagement.exception.BadRequestException;
import com.beaprogrammer.studentmanagement.exception.ConflictException;
import com.beaprogrammer.studentmanagement.exception.ResourceNotFoundException;
import com.beaprogrammer.studentmanagement.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/**
 * Pure unit tests: no Spring, no database. Mockito creates a fake {@link StudentRepository} whose
 * answers we script with {@code when(...).thenReturn(...)}, so we test only the service's own logic.
 * These run in milliseconds.
 */
@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks // creates StudentService and passes the mock into its constructor
    private StudentService studentService;

    private static StudentRequest request(String email) {
        return new StudentRequest(" Ayesha ", " Khan ", email, LocalDate.of(2010, 3, 14), 9);
    }

    private static Student student(long id, String email) {
        Student s = new Student("Ayesha", "Khan", email, LocalDate.of(2010, 3, 14), 9);
        s.setId(id);
        return s;
    }

    @Test
    void createNormalisesInputAndSaves() {
        when(studentRepository.existsByEmailIgnoreCase("ayesha@example.org")).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> {
            Student s = inv.getArgument(0);
            s.setId(1L); // pretend the database assigned an id
            return s;
        });

        StudentResponse response = studentService.create(request("  Ayesha@Example.ORG "));

        ArgumentCaptor<Student> saved = ArgumentCaptor.forClass(Student.class);
        verify(studentRepository).save(saved.capture());
        assertThat(saved.getValue().getFirstName()).isEqualTo("Ayesha");
        assertThat(saved.getValue().getEmail()).isEqualTo("ayesha@example.org");
        assertThat(response.id()).isEqualTo(1L);
    }

    @Test
    void createWithExistingEmailThrowsConflictAndDoesNotSave() {
        when(studentRepository.existsByEmailIgnoreCase("ayesha@example.org")).thenReturn(true);

        assertThatThrownBy(() -> studentService.create(request("ayesha@example.org")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("ayesha@example.org");
        verify(studentRepository, never()).save(any());
    }

    @Test
    void getUnknownIdThrowsNotFound() {
        when(studentRepository.findById(42L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.get(42L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Student with id 42 not found");
    }

    @Test
    void updateChangesTheManagedEntity() {
        Student existing = student(7L, "old@example.org");
        when(studentRepository.findById(7L)).thenReturn(Optional.of(existing));
        when(studentRepository.existsByEmailIgnoreCaseAndIdNot("new@example.org", 7L)).thenReturn(false);

        StudentResponse response = studentService.update(7L,
                new StudentRequest("Ayesha", "Rahman", "new@example.org", null, 10));

        assertThat(existing.getLastName()).isEqualTo("Rahman");
        assertThat(existing.getDateOfBirth()).isNull();
        assertThat(response.email()).isEqualTo("new@example.org");
        assertThat(response.grade()).isEqualTo(10);
    }

    @Test
    void updateToAnotherStudentsEmailThrowsConflict() {
        when(studentRepository.findById(7L)).thenReturn(Optional.of(student(7L, "old@example.org")));
        when(studentRepository.existsByEmailIgnoreCaseAndIdNot("taken@example.org", 7L)).thenReturn(true);

        assertThatThrownBy(() -> studentService.update(7L, request("taken@example.org")))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void deleteUnknownIdThrowsNotFound() {
        when(studentRepository.findById(5L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.delete(5L)).isInstanceOf(ResourceNotFoundException.class);
        verify(studentRepository, never()).delete(any());
    }

    @Test
    void listWithSearchUsesTheSearchQuery() {
        Pageable pageable = PageRequest.of(0, 20, Sort.by("lastName"));
        when(studentRepository.search("kha", pageable))
                .thenReturn(new PageImpl<>(List.of(student(1L, "a@example.org")), pageable, 1));

        PageResponse<StudentResponse> page = studentService.list("  kha ", pageable);

        assertThat(page.content()).hasSize(1);
        assertThat(page.totalElements()).isEqualTo(1);
        assertThat(page.totalPages()).isEqualTo(1);
        verify(studentRepository, never()).findAll(any(Pageable.class));
    }

    @Test
    void listRejectsUnknownSortField() {
        Pageable pageable = PageRequest.of(0, 20, Sort.by("passwordHash"));

        assertThatThrownBy(() -> studentService.list(null, pageable))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("passwordHash");
        verifyNoInteractions(studentRepository);
    }
}
