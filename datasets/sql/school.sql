-- Dataset "school": a small secondary school. Original sample data for Be A Programmer (CC0).
-- Tables: departments, teachers, students, courses, enrollments.

CREATE TABLE departments (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE
);

CREATE TABLE teachers (
    id             INTEGER PRIMARY KEY,
    full_name      TEXT NOT NULL,
    department_id  INTEGER NOT NULL REFERENCES departments(id),
    hired_on       TEXT NOT NULL,          -- ISO date
    salary         INTEGER NOT NULL CHECK (salary > 0)
);

CREATE TABLE students (
    id          INTEGER PRIMARY KEY,
    first_name  TEXT NOT NULL,
    last_name   TEXT NOT NULL,
    gender      TEXT NOT NULL CHECK (gender IN ('F', 'M')),
    birth_date  TEXT NOT NULL,
    city        TEXT NOT NULL,
    grade       INTEGER NOT NULL CHECK (grade BETWEEN 6 AND 12),
    email       TEXT UNIQUE                 -- NULL = no email on file
);

CREATE TABLE courses (
    id             INTEGER PRIMARY KEY,
    code           TEXT NOT NULL UNIQUE,
    title          TEXT NOT NULL,
    credits        INTEGER NOT NULL CHECK (credits BETWEEN 1 AND 6),
    department_id  INTEGER NOT NULL REFERENCES departments(id),
    teacher_id     INTEGER REFERENCES teachers(id)   -- NULL = no teacher assigned yet
);

CREATE TABLE enrollments (
    student_id  INTEGER NOT NULL REFERENCES students(id),
    course_id   INTEGER NOT NULL REFERENCES courses(id),
    term        TEXT NOT NULL,              -- e.g. 2025-T1
    score       INTEGER CHECK (score BETWEEN 0 AND 100),   -- NULL = not graded yet
    PRIMARY KEY (student_id, course_id, term)
);

INSERT INTO departments (id, name) VALUES
 (1, 'Mathematics'), (2, 'Science'), (3, 'Languages'), (4, 'Computing'), (5, 'Arts');

INSERT INTO teachers (id, full_name, department_id, hired_on, salary) VALUES
 (1, 'Nasrin Akter', 1, '2015-08-01', 52000),
 (2, 'Rafiq Islam', 1, '2019-01-15', 46000),
 (3, 'Maya Chowdhury', 2, '2012-07-20', 58000),
 (4, 'Tanvir Hasan', 2, '2021-02-01', 43000),
 (5, 'Sadia Rahman', 3, '2017-09-10', 49000),
 (6, 'Imran Kabir', 4, '2020-03-03', 61000),
 (7, 'Farhana Yasmin', 4, '2023-06-12', 55000),
 (8, 'Arif Hossain', 5, '2010-01-05', 47000);

INSERT INTO students (id, first_name, last_name, gender, birth_date, city, grade, email) VALUES
 (1, 'Ayesha', 'Khan', 'F', '2010-03-14', 'Dhaka', 9, 'ayesha.k@example.org'),
 (2, 'Rahim', 'Uddin', 'M', '2009-11-02', 'Chattogram', 10, 'rahim.u@example.org'),
 (3, 'Nusrat', 'Jahan', 'F', '2011-06-21', 'Dhaka', 8, NULL),
 (4, 'Karim', 'Ahmed', 'M', '2008-01-30', 'Sylhet', 11, 'karim.a@example.org'),
 (5, 'Tania', 'Sultana', 'F', '2007-09-09', 'Khulna', 12, 'tania.s@example.org'),
 (6, 'Shakib', 'Hasan', 'M', '2010-12-12', 'Rajshahi', 9, NULL),
 (7, 'Mim', 'Akter', 'F', '2009-04-18', 'Dhaka', 10, 'mim.a@example.org'),
 (8, 'Fahim', 'Rahman', 'M', '2012-02-25', 'Dhaka', 7, NULL),
 (9, 'Sumaiya', 'Islam', 'F', '2008-07-07', 'Chattogram', 11, 'sumaiya.i@example.org'),
 (10, 'Jubayer', 'Alam', 'M', '2011-10-01', 'Barishal', 8, 'jubayer.a@example.org'),
 (11, 'Lamia', 'Haque', 'F', '2013-05-05', 'Sylhet', 6, NULL),
 (12, 'Omar', 'Faruk', 'M', '2007-03-22', 'Dhaka', 12, 'omar.f@example.org'),
 (13, 'Riya', 'Das', 'F', '2010-08-19', 'Khulna', 9, 'riya.d@example.org'),
 (14, 'Sabbir', 'Hossain', 'M', '2009-01-11', 'Rangpur', 10, NULL),
 (15, 'Anika', 'Tabassum', 'F', '2008-12-03', 'Dhaka', 11, 'anika.t@example.org'),
 (16, 'Tamim', 'Iqbal', 'M', '2012-09-27', 'Chattogram', 7, 'tamim.i@example.org'),
 (17, 'Priya', 'Saha', 'F', '2011-02-14', 'Rajshahi', 8, NULL),
 (18, 'Nayeem', 'Chowdhury', 'M', '2007-06-30', 'Sylhet', 12, 'nayeem.c@example.org'),
 (19, 'Farzana', 'Kabir', 'F', '2010-11-11', 'Dhaka', 9, 'farzana.k@example.org'),
 (20, 'Rifat', 'Karim', 'M', '2013-01-19', 'Khulna', 6, NULL);

INSERT INTO courses (id, code, title, credits, department_id, teacher_id) VALUES
 (1, 'MATH101', 'Algebra Basics', 3, 1, 1),
 (2, 'MATH201', 'Geometry', 3, 1, 2),
 (3, 'MATH301', 'Statistics', 4, 1, 1),
 (4, 'SCI101', 'General Science', 3, 2, 3),
 (5, 'SCI201', 'Physics', 4, 2, 3),
 (6, 'SCI202', 'Chemistry', 4, 2, 4),
 (7, 'LANG101', 'English Writing', 2, 3, 5),
 (8, 'LANG102', 'Bangla Literature', 2, 3, 5),
 (9, 'CS101', 'Introduction to Programming', 3, 4, 6),
 (10, 'CS201', 'Databases', 4, 4, 7),
 (11, 'CS202', 'Web Development', 3, 4, NULL),
 (12, 'ART101', 'Drawing', 1, 5, 8);

INSERT INTO enrollments (student_id, course_id, term, score) VALUES
 (1, 1, '2025-T1', 88), (1, 4, '2025-T1', 92), (1, 9, '2025-T1', 95), (1, 7, '2025-T2', 81),
 (2, 2, '2025-T1', 67), (2, 5, '2025-T1', 74), (2, 9, '2025-T1', 58), (2, 10, '2025-T2', NULL),
 (3, 1, '2025-T1', 79), (3, 8, '2025-T1', 90), (3, 12, '2025-T2', 85),
 (4, 3, '2025-T1', 91), (4, 5, '2025-T1', 87), (4, 10, '2025-T1', 93), (4, 9, '2025-T2', 89),
 (5, 3, '2025-T1', 72), (5, 6, '2025-T1', 64), (5, 7, '2025-T1', 77), (5, 10, '2025-T2', 81),
 (6, 1, '2025-T1', 45), (6, 4, '2025-T1', 52), (6, 12, '2025-T1', 70),
 (7, 2, '2025-T1', 83), (7, 9, '2025-T1', 88), (7, 11, '2025-T2', NULL),
 (8, 1, '2025-T1', 60), (8, 8, '2025-T1', 75),
 (9, 3, '2025-T1', 95), (9, 5, '2025-T1', 90), (9, 6, '2025-T1', 86), (9, 10, '2025-T2', 97),
 (10, 1, '2025-T1', 55), (10, 7, '2025-T1', 68), (10, 9, '2025-T2', 72),
 (11, 12, '2025-T1', 94), (11, 8, '2025-T1', 81),
 (12, 3, '2025-T1', 58), (12, 6, '2025-T1', 49), (12, 10, '2025-T1', 66),
 (13, 4, '2025-T1', 77), (13, 9, '2025-T1', 84), (13, 2, '2025-T2', 73),
 (14, 2, '2025-T1', 39), (14, 5, '2025-T1', 47), (14, 7, '2025-T2', 62),
 (15, 3, '2025-T1', 88), (15, 10, '2025-T1', 91), (15, 11, '2025-T2', 85),
 (16, 1, '2025-T1', 71), (16, 9, '2025-T1', 76),
 (17, 8, '2025-T1', 89), (17, 12, '2025-T1', 92),
 (18, 3, '2025-T1', 67), (18, 5, '2025-T1', 71), (18, 9, '2025-T1', 80),
 (19, 4, '2025-T1', 85), (19, 7, '2025-T1', 90), (19, 9, '2025-T2', NULL),
 (20, 1, '2025-T1', 66);
