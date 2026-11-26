package com.beaprogrammer.students.exception;

public class DuplicateEmailException extends StudentAppException {

    public DuplicateEmailException(String email) {
        super("A student with email " + email + " already exists");
    }
}
