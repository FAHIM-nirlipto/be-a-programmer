package com.beaprogrammer.students.ui;

import com.beaprogrammer.students.exception.StudentAppException;
import com.beaprogrammer.students.exception.ValidationException;
import com.beaprogrammer.students.model.Course;
import com.beaprogrammer.students.model.CourseCatalog;
import com.beaprogrammer.students.model.Student;
import com.beaprogrammer.students.model.StudentForm;
import com.beaprogrammer.students.service.StudentService;

import java.io.PrintStream;
import java.util.List;
import java.util.Scanner;

/**
 * The user interface: prints a menu, reads choices and calls the service.
 *
 * <p>It takes a {@link Scanner} and a {@link PrintStream} instead of using {@code System.in} /
 * {@code System.out} directly, so a test can feed it scripted input and read what it printed.
 * The menu contains no business rules - it only talks to {@link StudentService}.
 */
public class ConsoleMenu {

    private final StudentService service;
    private final Scanner in;
    private final PrintStream out;

    public ConsoleMenu(StudentService service, Scanner in, PrintStream out) {
        this.service = service;
        this.in = in;
        this.out = out;
    }

    /** Runs until the user chooses "0" or the input ends. */
    public void run() {
        while (true) {
            printMenu();
            String choice = prompt("Choose an option");
            if (choice == null || choice.equals("0")) {
                out.println("Goodbye!");
                return;
            }
            try {
                // Arrow-style switch (Java 14+): no fall-through, no forgotten `break`.
                switch (choice) {
                    case "1" -> addStudent();
                    case "2" -> listStudents();
                    case "3" -> searchStudents();
                    case "4" -> updateStudent();
                    case "5" -> deleteStudent();
                    case "6" -> enrolStudent();
                    case "7" -> showStudent();
                    case "8" -> listCourses();
                    default -> out.println("Unknown option: " + choice);
                }
            } catch (StudentAppException e) {
                // Every expected error ends up here and is shown nicely; the app keeps running.
                out.println("! " + e.getMessage());
            } catch (InputEndedException e) {
                out.println();
                out.println("Input ended. Goodbye!");
                return;
            }
        }
    }

    private void printMenu() {
        out.println();
        out.println("===== Student Management =====");
        out.println("1) Add student");
        out.println("2) List students");
        out.println("3) Search students");
        out.println("4) Update student");
        out.println("5) Delete student");
        out.println("6) Enrol student in a course");
        out.println("7) Show student details");
        out.println("8) List courses");
        out.println("0) Exit");
    }

    private void addStudent() {
        StudentForm form = new StudentForm(
                required("First name"),
                required("Last name"),
                required("Email"),
                readInt("Grade (1-12)"));
        Student saved = service.add(form);
        out.println("Added: " + saved);
    }

    private void listStudents() {
        printStudents(service.listSortedByName());
    }

    private void searchStudents() {
        String text = required("Search for (name or email)");
        printStudents(service.search(text));
    }

    private void updateStudent() {
        Student current = service.getById(readInt("Student id"));
        out.println("Press Enter to keep the current value.");
        StudentForm form = new StudentForm(
                optional("First name", current.getFirstName()),
                optional("Last name", current.getLastName()),
                optional("Email", current.getEmail()),
                parseGrade(optional("Grade", String.valueOf(current.getGrade()))));
        out.println("Updated: " + service.update(current.getId(), form));
    }

    private void deleteStudent() {
        int id = readInt("Student id");
        Student student = service.getById(id);
        String answer = prompt("Delete " + student.getFullName() + "? (y/n)");
        if ("y".equalsIgnoreCase(answer)) {
            service.delete(id);
            out.println("Deleted.");
        } else {
            out.println("Cancelled.");
        }
    }

    private void enrolStudent() {
        int id = readInt("Student id");
        listCourses();
        String code = required("Course code");
        Student student = service.enrol(id, code);
        out.println(student.getFullName() + " is now enrolled in: " + student.getCourseCodes());
    }

    private void showStudent() {
        Student s = service.getById(readInt("Student id"));
        out.println(s);
        out.println("Total credits: " + service.totalCredits(s.getId()));
    }

    private void listCourses() {
        for (Course course : CourseCatalog.all()) {
            out.println("  " + course);
        }
    }

    private void printStudents(List<Student> students) {
        if (students.isEmpty()) {
            out.println("(no students)");
            return;
        }
        students.forEach(out::println); // method reference: same as s -> out.println(s)
        out.println(students.size() + " student(s)");
    }

    // ---- small input helpers --------------------------------------------------------------------

    /** Prints a label and reads one line; returns {@code null} if there is no more input. */
    private String prompt(String label) {
        out.print(label + ": ");
        if (!in.hasNextLine()) {
            return null;
        }
        // Strip a byte-order mark, which some shells (e.g. Windows PowerShell) add to piped input.
        return in.nextLine().replace("﻿", "").trim();
    }

    private String required(String label) {
        String value = prompt(label);
        if (value == null) {
            throw new InputEndedException();
        }
        return value;
    }

    private String optional(String label, String currentValue) {
        String value = required(label + " [" + currentValue + "]");
        return value.isEmpty() ? currentValue : value;
    }

    /** Keeps asking until the user types a whole number. */
    private int readInt(String label) {
        while (true) {
            String value = required(label);
            try {
                return Integer.parseInt(value);
            } catch (NumberFormatException e) {
                out.println("Please enter a whole number.");
            }
        }
    }

    private static int parseGrade(String value) {
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            throw new ValidationException("Grade must be a whole number, got: " + value);
        }
    }

    /** Signals that stdin was closed (e.g. Ctrl+D / Ctrl+Z, or the end of a piped file). */
    private static final class InputEndedException extends RuntimeException {
    }
}
