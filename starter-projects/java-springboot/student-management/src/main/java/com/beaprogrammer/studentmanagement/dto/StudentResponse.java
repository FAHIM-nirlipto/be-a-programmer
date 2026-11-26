package com.beaprogrammer.studentmanagement.dto;

import com.beaprogrammer.studentmanagement.entity.Student;

import java.time.Instant;
import java.time.LocalDate;

/** What the API returns for a student. Records are ideal DTOs: immutable and boilerplate-free. */
public record StudentResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        LocalDate dateOfBirth,
        Integer grade,
        Instant createdAt
) {

    /** Mapping entity -> DTO in one place keeps controllers and services tidy. */
    public static StudentResponse from(Student s) {
        return new StudentResponse(s.getId(), s.getFirstName(), s.getLastName(), s.getEmail(),
                s.getDateOfBirth(), s.getGrade(), s.getCreatedAt());
    }
}
