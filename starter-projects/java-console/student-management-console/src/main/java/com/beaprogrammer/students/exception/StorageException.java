package com.beaprogrammer.students.exception;

/**
 * Wraps low-level I/O problems. {@link java.io.IOException} is a <em>checked</em> exception; we
 * translate it into our own unchecked type at the storage boundary so the rest of the app does not
 * need to know that a file is involved.
 */
public class StorageException extends StudentAppException {

    public StorageException(String message, Throwable cause) {
        super(message, cause);
    }
}
