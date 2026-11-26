package com.beaprogrammer.students.exception;

/**
 * Base class for every error this app raises on purpose.
 *
 * <p>It extends {@link RuntimeException} (an <em>unchecked</em> exception), so methods do not have to
 * declare it with {@code throws}. The console menu catches this one type and shows the message,
 * which keeps error handling in a single place.
 */
public class StudentAppException extends RuntimeException {

    public StudentAppException(String message) {
        super(message);
    }

    public StudentAppException(String message, Throwable cause) {
        super(message, cause);
    }
}
