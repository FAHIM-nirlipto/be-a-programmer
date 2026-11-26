package com.beaprogrammer.studentmanagement.entity;

/** What a user is allowed to do. ADMIN may change data; USER may only read it. */
public enum Role {
    ADMIN,
    USER;

    /** Spring Security expects role authorities to start with "ROLE_". */
    public String authority() {
        return "ROLE_" + name();
    }
}
