package com.beaprogrammer.studentmanagement.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import org.springframework.http.HttpStatus;

import java.util.Map;

/**
 * The single error format used by every error response (see API_CONTRACT.md):
 * <pre>
 * { "status": 400, "error": "Bad Request", "message": "Validation failed",
 *   "fieldErrors": { "email": "must be a well-formed email address" }, "path": "/api/students" }
 * </pre>
 * {@code fieldErrors} is left out of the JSON when it is {@code null}.
 */
public record ErrorResponse(
        int status,
        String error,
        String message,
        @JsonInclude(JsonInclude.Include.NON_NULL) Map<String, String> fieldErrors,
        String path
) {

    public static ErrorResponse of(HttpStatus status, String message, String path) {
        return new ErrorResponse(status.value(), status.getReasonPhrase(), message, null, path);
    }

    public static ErrorResponse validation(Map<String, String> fieldErrors, String path) {
        HttpStatus status = HttpStatus.BAD_REQUEST;
        return new ErrorResponse(status.value(), status.getReasonPhrase(), "Validation failed", fieldErrors, path);
    }
}
