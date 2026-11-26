package com.beaprogrammer.studentmanagement.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * springdoc-openapi scans the controllers and produces an OpenAPI document at /v3/api-docs and an
 * interactive Swagger UI at /swagger-ui.html. These annotations add a title and tell Swagger UI that
 * the API uses Bearer tokens, which adds an "Authorize" button where you can paste a JWT.
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(title = "Student Management API", version = "1.0.0",
                description = "Be A Programmer starter project. Log in with POST /api/auth/login, "
                        + "then click Authorize and paste the accessToken."),
        security = @SecurityRequirement(name = "bearerAuth"))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
