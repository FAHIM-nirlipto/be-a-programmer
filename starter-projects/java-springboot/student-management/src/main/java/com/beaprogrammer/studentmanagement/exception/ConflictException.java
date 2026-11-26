package com.beaprogrammer.studentmanagement.exception;

/** The request clashes with existing data (duplicate email, already enrolled...) -> HTTP 409. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
