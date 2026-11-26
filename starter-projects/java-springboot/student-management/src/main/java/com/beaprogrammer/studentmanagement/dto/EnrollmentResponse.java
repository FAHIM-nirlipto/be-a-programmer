package com.beaprogrammer.studentmanagement.dto;

import com.beaprogrammer.studentmanagement.entity.Enrollment;

import java.time.Instant;

public record EnrollmentResponse(Long courseId, String code, String title, Instant enrolledAt) {

    public static EnrollmentResponse from(Enrollment e) {
        return new EnrollmentResponse(e.getCourse().getId(), e.getCourse().getCode(),
                e.getCourse().getTitle(), e.getEnrolledAt());
    }
}
