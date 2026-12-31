package com.beaprogrammer.examples.datajpa.course;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Request body for creating a course. The entity itself is never read from JSON. */
public record NewCourse(
        @NotBlank @Size(max = 20) String code,
        @NotBlank @Size(max = 100) String title,
        @NotNull Level level,
        @NotNull List<@NotBlank @Size(max = 100) String> lessons) {
}
