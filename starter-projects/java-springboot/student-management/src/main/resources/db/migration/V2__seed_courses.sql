-- V2: reference data. Courses are part of the "shape" of the system, so they ship as a migration.
-- (User accounts are created in Java by DataSeeder because their passwords must be BCrypt-hashed.)

INSERT INTO course (code, title, credits) VALUES
    ('CS101',   'Introduction to Programming', 3),
    ('CS102',   'Data Structures',             4),
    ('DB101',   'Databases and SQL',           3),
    ('WEB101',  'Web Development Basics',      3),
    ('MATH101', 'Discrete Mathematics',        2);
