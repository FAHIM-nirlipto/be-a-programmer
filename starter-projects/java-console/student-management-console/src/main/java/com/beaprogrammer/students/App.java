package com.beaprogrammer.students;

import com.beaprogrammer.students.repository.CsvFileStudentRepository;
import com.beaprogrammer.students.service.StudentService;
import com.beaprogrammer.students.ui.ConsoleMenu;

import java.nio.file.Path;
import java.util.Scanner;

/**
 * Entry point. Its only job is to "wire" the objects together:
 * repository -> service -> menu. This is what frameworks like Spring do for you automatically.
 */
public class App {

    /** The data file lives in the directory you start the program from. */
    private static final Path DATA_FILE = Path.of("students.csv");

    public static void main(String[] args) {
        Path file = args.length > 0 ? Path.of(args[0]) : DATA_FILE;

        CsvFileStudentRepository repository = new CsvFileStudentRepository(file);
        StudentService service = new StudentService(repository);

        System.out.printf("Loaded %d student(s) from %s%n",
                repository.findAll().size(), file.toAbsolutePath());
        System.out.println("Every change is saved to that file immediately.");

        // try-with-resources closes the Scanner automatically when the block ends.
        try (Scanner scanner = new Scanner(System.in)) {
            new ConsoleMenu(service, scanner, System.out).run();
        }
    }
}
