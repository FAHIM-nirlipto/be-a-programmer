package com.beaprogrammer.studentmanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * The small request/response records used by {@code /api/auth}. Grouping tiny related records as
 * nested types in one file is a matter of taste; it keeps the dto package easy to scan.
 */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @Schema(example = "newuser")
            @NotBlank @Size(min = 3, max = 50)
            @Pattern(regexp = "^[A-Za-z0-9_.-]+$", message = "may only contain letters, digits, '_', '.' and '-'")
            String username,

            @Schema(example = "secret123")
            @NotBlank @Size(min = 8, max = 72) // BCrypt only uses the first 72 bytes
            String password
    ) {
    }

    public record LoginRequest(
            @Schema(example = "admin") @NotBlank String username,
            @Schema(example = "admin12345") @NotBlank String password
    ) {
    }

    public record UserResponse(Long id, String username) {
    }

    /** {@code expiresIn} is in seconds, like OAuth 2 access-token responses. */
    public record TokenResponse(String accessToken, String tokenType, long expiresIn) {

        public static TokenResponse bearer(String token, long expiresIn) {
            return new TokenResponse(token, "Bearer", expiresIn);
        }
    }
}
