package com.beaprogrammer.studentmanagement.service;

import com.beaprogrammer.studentmanagement.dto.EnrollmentResponse;
import com.beaprogrammer.studentmanagement.entity.Course;
import com.beaprogrammer.studentmanagement.entity.Enrollment;
import com.beaprogrammer.studentmanagement.entity.Student;
import com.beaprogrammer.studentmanagement.exception.ConflictException;
import com.beaprogrammer.studentmanagement.exception.ResourceNotFoundException;
import com.beaprogrammer.studentmanagement.repository.CourseRepository;
import com.beaprogrammer.studentmanagement.repository.EnrollmentRepository;
import com.beaprogrammer.studentmanagement.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class EnrollmentService {

    private static final Logger log = LoggerFactory.getLogger(EnrollmentService.class);

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public EnrollmentService(StudentRepository studentRepository, CourseRepository courseRepository,
                             EnrollmentRepository enrollmentRepository) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional
    public EnrollmentResponse enroll(Long studentId, Long courseId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));
        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new ConflictException("Student %d is already enrolled in %s".formatted(studentId, course.getCode()));
        }
        Enrollment saved = enrollmentRepository.save(new Enrollment(student, course));
        log.info("Enrolled student id={} in course {}", studentId, course.getCode());
        return EnrollmentResponse.from(saved);
    }

    public List<EnrollmentResponse> listForStudent(Long studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student", studentId);
        }
        return enrollmentRepository.findByStudentIdOrderByEnrolledAtAscIdAsc(studentId).stream()
                .map(EnrollmentResponse::from)
                .toList();
    }
}
