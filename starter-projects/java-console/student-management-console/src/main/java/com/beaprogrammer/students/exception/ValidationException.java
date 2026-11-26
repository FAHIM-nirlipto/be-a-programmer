package com.beaprogrammer.students.exception;

/** Thrown when user input breaks a business rule (blank name, bad email, grade out of range...). */
public class ValidationException extends StudentAppException {

    public ValidationException(String message) {
        super(message);
    }
}
