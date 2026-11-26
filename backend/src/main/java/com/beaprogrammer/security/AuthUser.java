package com.beaprogrammer.security;

import java.security.Principal;

/** The authenticated learner, taken from a validated JWT. */
public record AuthUser(Long id, String username, String role) implements Principal {

    @Override
    public String getName() {
        return String.valueOf(id);
    }

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}
