package com.beaprogrammer.studentmanagement.service;

import com.beaprogrammer.studentmanagement.entity.Course;
import com.beaprogrammer.studentmanagement.entity.Student;
import com.beaprogrammer.studentmanagement.exception.ConflictException;
import com.beaprogrammer.studentmanagement.exception.ResourceNotFoundException;
import com.beaprogrammer.studentmanagement.repository.CourseRepository;
import com.beaprogrammer.studentmanagement.repository.EnrollmentRepository;
import com.beaprogrammer.studentmanagement.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private StudentRepository studentRepository;
    @Mock
    private CourseRepository courseRepository;
    @Mock
    private EnrollmentRepository enrollmentRepository;

    @InjectMocks
    private EnrollmentService enrollmentService;

    @Test
    void enrollingTwiceThrowsConflict() {
        when(studentRepository.findById(1L))
                .thenReturn(Optional.of(new Student("A", "B", "a@example.org", LocalDate.of(2010, 1, 1), 9)));
        when(courseRepository.findById(2L)).thenReturn(Optional.of(new Course("CS101", "Intro", 3)));
        when(enrollmentRepository.existsByStudentIdAndCourseId(1L, 2L)).thenReturn(true);

        assertThatThrownBy(() -> enrollmentService.enroll(1L, 2L))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("CS101");
        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    void enrollingUnknownStudentThrowsNotFound() {
        when(studentRepository.findById(1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> enrollmentService.enroll(1L, 2L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Student");
    }
}
