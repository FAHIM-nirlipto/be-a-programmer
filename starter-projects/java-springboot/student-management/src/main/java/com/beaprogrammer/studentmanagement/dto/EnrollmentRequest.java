package com.beaprogrammer.studentmanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

public record EnrollmentRequest(
        @Schema(example = "1")
        @NotNull
        Long courseId
) {
}
