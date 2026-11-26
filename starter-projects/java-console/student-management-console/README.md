# Student Management - Java console app

A menu-driven console program for managing students and course enrolments, written in **plain Java 21**
(no frameworks). It is small enough to read in one sitting, but it is organised the same way as a
"real" backend: model, repository, service and user interface are separate layers.

```
===== Student Management =====
1) Add student
2) List students
3) Search students
4) Update student
5) Delete student
6) Enrol student in a course
7) Show student details
8) List courses
0) Exit
Choose an option:
```

## What you will practise

| Concept | Where to look |
|---|---|
| Classes, encapsulation, `equals`/`hashCode` | `model/Student.java` |
| Records with validation (compact constructor) | `model/Course.java`, `model/StudentForm.java` |
| Collections: `Map`, `TreeMap`, `Set`, `List.of`, `Optional` | `repository/InMemoryStudentRepository.java`, `model/CourseCatalog.java` |
| Interfaces and swapping implementations | `repository/StudentRepository.java` |
| Composition over inheritance | `repository/CsvFileStudentRepository.java` |
| File I/O with `java.nio.file`, safe writes | `repository/CsvFileStudentRepository.java` |
| Streams, lambdas, method references, `Comparator` chains | `service/StudentService.java` |
| Custom exception hierarchy, checked vs unchecked | `exception/` |
| Arrow-style `switch`, input handling, try-with-resources | `ui/ConsoleMenu.java`, `App.java` |
| Unit tests with JUnit 5 (`@BeforeEach`, `@TempDir`, `@ParameterizedTest`) | `src/test/java/...` |

## Requirements

- JDK 21 or newer (`java -version`)
- Maven 3.9+ (`mvn -version`)

## How to run

```bash
mvn -q package                                   # compiles, runs the tests, builds the jar
java -jar target/student-management-console.jar
```

Students are saved to **`students.csv` in the directory you start the program from**. Every change is
written immediately, and the file is loaded again on the next start. To use a different file:

```bash
java -jar target/student-management-console.jar my-class.csv
```

Run only the tests:

```bash
mvn -q test
```

## Project structure

```
student-management-console/
├── pom.xml                         Maven build: Java 21, JUnit 5, executable jar
└── src
    ├── main/java/com/beaprogrammer/students
    │   ├── App.java                entry point - wires repository -> service -> menu
    │   ├── model
    │   │   ├── Student.java        mutable entity (class)
    │   │   ├── Course.java         immutable value (record)
    │   │   ├── StudentForm.java    user input (record)
    │   │   └── CourseCatalog.java  the fixed list of courses
    │   ├── repository
    │   │   ├── StudentRepository.java          the interface
    │   │   ├── InMemoryStudentRepository.java  Map-based implementation
    │   │   ├── CsvFileStudentRepository.java   file-backed implementation
    │   │   └── Csv.java                        tiny CSV reader/writer with quoting
    │   ├── service
    │   │   └── StudentService.java  all business rules (validation, duplicates, enrolment)
    │   ├── exception                StudentAppException and its subclasses
    │   └── ui
    │       └── ConsoleMenu.java     reads input, prints output, calls the service
    └── test/java/com/beaprogrammer/students
        ├── service/StudentServiceTest.java
        ├── repository/CsvFileStudentRepositoryTest.java
        ├── repository/CsvTest.java
        └── ui/ConsoleMenuTest.java
```

### How a request flows

```
keyboard -> ConsoleMenu -> StudentService -> StudentRepository -> (memory map + students.csv)
                 ^               |
                 +-- exception --+   (shown as "! message", the menu keeps running)
```

## Business rules

- First and last name are required, at most 50 characters (surrounding spaces are trimmed).
- Email must look like `name@domain.tld`, is stored in lower case and must be unique.
- Grade is a whole number from 1 to 12.
- A student cannot be enrolled in the same course twice, and only catalog courses are allowed.

## Ideas to extend

1. **Drop a course** - `Student.drop()` already exists; add a menu option and a service method with tests.
2. **Sort options** - let the user list by id, grade or email (hint: pass a `Comparator`).
3. **Statistics** - number of students per grade with `Collectors.groupingBy`, average credits, most popular course.
4. **Courses from a file** - load `CourseCatalog` from `courses.csv` instead of hard-coding it.
5. **Date of birth** - add a `LocalDate dateOfBirth` field, validate it is in the past, and show the age.
6. **Export** - write a JSON or HTML report of all students.
7. **A database** - write `JdbcStudentRepository implements StudentRepository` using H2 (see
   `coding-examples/java/jdbc-h2`). The service and menu should not need to change at all.
8. **Undo** - keep a `Deque` of the last actions and add an "undo last delete" option.
9. **Next step** - compare this project with `starter-projects/java-springboot/student-management`, which
   exposes the same ideas as a REST API with Spring Boot.
