package com.beaprogrammer.students.repository;

import com.beaprogrammer.students.exception.StorageException;
import com.beaprogrammer.students.model.Student;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CsvFileStudentRepositoryTest {

    // JUnit creates (and afterwards deletes) a fresh temporary folder for each test.
    @TempDir
    Path tempDir;

    @Test
    void savedStudentsSurviveARestart() {
        Path file = tempDir.resolve("students.csv");
        CsvFileStudentRepository first = new CsvFileStudentRepository(file);
        Student s = new Student(1, "Ayesha", "Khan", "ayesha@example.org", 9);
        s.enrol("CS101");
        s.enrol("DB101");
        first.save(s);

        // A brand-new repository object reads the same file - just like restarting the app.
        CsvFileStudentRepository second = new CsvFileStudentRepository(file);

        Student loaded = second.findById(1).orElseThrow();
        assertEquals("Ayesha Khan", loaded.getFullName());
        assertEquals(9, loaded.getGrade());
        assertEquals(List.of("CS101", "DB101"), List.copyOf(loaded.getCourseCodes()));
        assertEquals(2, second.nextId());
    }

    @Test
    void namesWithCommasAndQuotesRoundTrip() {
        Path file = tempDir.resolve("students.csv");
        new CsvFileStudentRepository(file)
                .save(new Student(1, "Sean \"Jr\"", "O'Brien, III", "sean@example.org", 11));

        Student loaded = new CsvFileStudentRepository(file).findById(1).orElseThrow();

        assertEquals("Sean \"Jr\"", loaded.getFirstName());
        assertEquals("O'Brien, III", loaded.getLastName());
    }

    @Test
    void deleteIsPersisted() {
        Path file = tempDir.resolve("students.csv");
        CsvFileStudentRepository repo = new CsvFileStudentRepository(file);
        repo.save(new Student(1, "A", "B", "a@example.org", 5));
        repo.save(new Student(2, "C", "D", "c@example.org", 6));

        assertTrue(repo.deleteById(1));
        assertFalse(repo.deleteById(1));

        assertEquals(1, new CsvFileStudentRepository(file).findAll().size());
    }

    @Test
    void missingFileMeansEmptyRepository() {
        CsvFileStudentRepository repo = new CsvFileStudentRepository(tempDir.resolve("does-not-exist.csv"));
        assertTrue(repo.findAll().isEmpty());
        assertEquals(1, repo.nextId());
    }

    @Test
    void malformedFileGivesAClearError() throws IOException {
        Path file = tempDir.resolve("students.csv");
        Files.writeString(file, CsvFileStudentRepository.HEADER + "\nnot-a-number,A,B,a@example.org,5,\n");

        StorageException e = assertThrows(StorageException.class, () -> new CsvFileStudentRepository(file));
        assertTrue(e.getMessage().contains("Line 2"));
    }
}
