package com.beaprogrammer.students.exception;

public class StudentNotFoundException extends StudentAppException {

    public StudentNotFoundException(int id) {
        super("No student with id " + id);
    }
}
