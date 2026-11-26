package com.beaprogrammer.studentmanagement.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Type-safe binding of the {@code app.jwt.*} properties from application.properties.
 * ({@code app.jwt.expiration-seconds} maps to {@code expirationSeconds} automatically.)
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, long expirationSeconds) {
}
