package com.beaprogrammer.security;

import com.beaprogrammer.common.error.ApiException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

/** Static helpers to read the authenticated principal inside the request thread. */
public final class CurrentUser {

    private CurrentUser() {
    }

    public static Optional<AuthUser> get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AuthUser u) {
            return Optional.of(u);
        }
        return Optional.empty();
    }

    public static AuthUser require() {
        return get().orElseThrow(() -> ApiException.unauthorized(
                com.beaprogrammer.curriculum.Lang.pick("Authentication is required.", "এর জন্য লগইন করা প্রয়োজন।")));
    }

    public static Long id() {
        return require().id();
    }
}
