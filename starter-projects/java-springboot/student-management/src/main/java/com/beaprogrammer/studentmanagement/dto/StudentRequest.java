package com.beaprogrammer.studentmanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * The JSON body for POST and PUT /api/students.
 *
 * <p>The annotations are <em>Bean Validation</em> rules. When a controller parameter is marked
 * {@code @Valid}, Spring checks them before our code runs and, if any fail, throws
 * {@code MethodArgumentNotValidException}, which {@code GlobalExceptionHandler} turns into a 400.
 */
public record StudentRequest(
        @Schema(example = "Ayesha")
        @NotBlank @Size(max = 50)
        String firstName,

        @Schema(example = "Khan")
        @NotBlank @Size(max = 50)
        String lastName,

        @Schema(example = "ayesha@example.org")
        @NotBlank @Email @Size(max = 254)
        String email,

        @Schema(example = "2010-03-14", description = "Optional, must be in the past")
        @Past
        LocalDate dateOfBirth,

        @Schema(example = "9")
        @NotNull @Min(1) @Max(12)
        Integer grade
) {
}
