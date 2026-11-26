package com.beaprogrammer.studentmanagement.exception;

/** The request is malformed in a way Bean Validation cannot express (e.g. unknown sort field) -> 400. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
