package com.beaprogrammer.students.repository;

import com.beaprogrammer.students.exception.StorageException;
import com.beaprogrammer.students.model.Student;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * A repository that remembers students between runs by writing them to a CSV file.
 *
 * <p>It uses <em>composition</em>: an {@link InMemoryStudentRepository} does the actual bookkeeping,
 * and this class adds "load at start-up" and "write the file after every change". Reads never touch
 * the disk.
 *
 * <p>File format (one header line, then one line per student):
 * <pre>
 * id,firstName,lastName,email,grade,courses
 * 1,Ayesha,Khan,ayesha@example.org,9,CS101;DB101
 * </pre>
 */
public class CsvFileStudentRepository implements StudentRepository {

    static final String HEADER = "id,firstName,lastName,email,grade,courses";

    private final Path file;
    private final InMemoryStudentRepository cache = new InMemoryStudentRepository();

    public CsvFileStudentRepository(Path file) {
        this.file = file;
        load();
    }

    public Path getFile() {
        return file;
    }

    // ---- reads: answered from memory ------------------------------------------------------------

    @Override
    public Optional<Student> findById(int id) {
        return cache.findById(id);
    }

    @Override
    public Optional<Student> findByEmail(String email) {
        return cache.findByEmail(email);
    }

    @Override
    public List<Student> findAll() {
        return cache.findAll();
    }

    @Override
    public int nextId() {
        return cache.nextId();
    }

    // ---- writes: update memory, then persist ----------------------------------------------------

    @Override
    public Student save(Student student) {
        cache.save(student);
        writeFile();
        return student;
    }

    @Override
    public boolean deleteById(int id) {
        boolean removed = cache.deleteById(id);
        if (removed) {
            writeFile();
        }
        return removed;
    }

    // ---- file handling --------------------------------------------------------------------------

    private void load() {
        if (!Files.exists(file)) {
            return; // first run: nothing to load yet
        }
        try {
            List<String> lines = Files.readAllLines(file, StandardCharsets.UTF_8);
            for (int i = 1; i < lines.size(); i++) {          // i = 1 skips the header line
                String line = lines.get(i);
                if (!line.isBlank()) {
                    cache.save(parse(line, i + 1));
                }
            }
        } catch (IOException e) {
            throw new StorageException("Could not read " + file, e);
        }
    }

    private Student parse(String line, int lineNumber) {
        List<String> f = Csv.parseLine(line);
        if (f.size() < 5) {
            throw new StorageException("Line " + lineNumber + " of " + file + " is malformed: " + line, null);
        }
        try {
            Student s = new Student(Integer.parseInt(f.get(0)), f.get(1), f.get(2), f.get(3),
                    Integer.parseInt(f.get(4)));
            if (f.size() > 5 && !f.get(5).isBlank()) {
                for (String code : f.get(5).split(";")) {
                    s.enrol(code);
                }
            }
            return s;
        } catch (NumberFormatException e) {
            throw new StorageException("Line " + lineNumber + " of " + file + " has a bad number", e);
        }
    }

    private void writeFile() {
        List<String> lines = new ArrayList<>();
        lines.add(HEADER);
        for (Student s : cache.findAll()) {
            lines.add(Csv.formatLine(List.of(
                    String.valueOf(s.getId()), s.getFirstName(), s.getLastName(), s.getEmail(),
                    String.valueOf(s.getGrade()), String.join(";", s.getCourseCodes()))));
        }
        try {
            // Write to a temporary file first, then move it over the real one. If the app crashes
            // half-way through writing, the old file is still intact.
            Path parent = file.toAbsolutePath().getParent();
            Files.createDirectories(parent);
            Path tmp = Files.createTempFile(parent, "students", ".tmp");
            Files.write(tmp, lines, StandardCharsets.UTF_8);
            Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new StorageException("Could not write " + file, e);
        }
    }
}
