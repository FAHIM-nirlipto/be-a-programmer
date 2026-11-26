package com.beaprogrammer.students.ui;

import com.beaprogrammer.students.repository.InMemoryStudentRepository;
import com.beaprogrammer.students.service.StudentService;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Drives the menu with scripted keyboard input and checks what it printed. */
class ConsoleMenuTest {

    private String runWithInput(StudentService service, String input) {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        PrintStream out = new PrintStream(buffer, true, StandardCharsets.UTF_8);
        new ConsoleMenu(service, new Scanner(input), out).run();
        return buffer.toString(StandardCharsets.UTF_8);
    }

    @Test
    void addThenListThenExit() {
        StudentService service = new StudentService(new InMemoryStudentRepository());
        String input = String.join("\n",
                "1", "Ayesha", "Khan", "ayesha@example.org", "9", // add
                "2",                                              // list
                "0");                                             // exit

        String output = runWithInput(service, input);

        assertEquals(1, service.listAll().size());
        assertTrue(output.contains("Added: #1"));
        assertTrue(output.contains("1 student(s)"));
        assertTrue(output.contains("Goodbye!"));
    }

    @Test
    void errorsAreShownAndTheMenuKeepsRunning() {
        StudentService service = new StudentService(new InMemoryStudentRepository());
        String input = String.join("\n",
                "1", "Ayesha", "Khan", "bad-email", "9", // validation error
                "7", "42",                               // unknown id
                "0");

        String output = runWithInput(service, input);

        assertTrue(output.contains("! Email is not valid"));
        assertTrue(output.contains("! No student with id 42"));
        assertTrue(output.contains("Goodbye!"));
    }

    @Test
    void endOfInputExitsCleanly() {
        StudentService service = new StudentService(new InMemoryStudentRepository());
        String output = runWithInput(service, "1\nAyesha\n"); // input stops mid-way
        assertTrue(output.contains("Goodbye!"));
    }
}
