package com.beaprogrammer.studentmanagement.dto;

import com.beaprogrammer.studentmanagement.entity.Course;

public record CourseResponse(Long id, String code, String title, Integer credits) {

    public static CourseResponse from(Course c) {
        return new CourseResponse(c.getId(), c.getCode(), c.getTitle(), c.getCredits());
    }
}
