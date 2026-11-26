package com.beaprogrammer.studentmanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CourseRequest(
        @Schema(example = "CS201")
        @NotBlank @Size(max = 20)
        String code,

        @Schema(example = "Algorithms")
        @NotBlank @Size(max = 100)
        String title,

        @Schema(example = "4")
        @NotNull @Min(1) @Max(10)
        Integer credits
) {
}
