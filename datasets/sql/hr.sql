-- Dataset "hr": a software company's people data. Original sample data for Be A Programmer (CC0).
-- Tables: departments, jobs, employees (self-referencing manager_id), projects, assignments.

CREATE TABLE departments (
    id        INTEGER PRIMARY KEY,
    name      TEXT NOT NULL UNIQUE,
    location  TEXT NOT NULL
);

CREATE TABLE jobs (
    id          INTEGER PRIMARY KEY,
    title       TEXT NOT NULL UNIQUE,
    min_salary  INTEGER NOT NULL,
    max_salary  INTEGER NOT NULL,
    CHECK (min_salary < max_salary)
);

CREATE TABLE employees (
    id             INTEGER PRIMARY KEY,
    first_name     TEXT NOT NULL,
    last_name      TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    hire_date      TEXT NOT NULL,
    job_id         INTEGER NOT NULL REFERENCES jobs(id),
    salary         INTEGER NOT NULL CHECK (salary > 0),
    manager_id     INTEGER REFERENCES employees(id),   -- NULL for the CEO
    department_id  INTEGER REFERENCES departments(id)  -- NULL = not yet assigned
);

CREATE TABLE projects (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL UNIQUE,
    start_date  TEXT NOT NULL,
    end_date    TEXT,                 -- NULL = still running
    budget      INTEGER NOT NULL
);

CREATE TABLE assignments (
    employee_id  INTEGER NOT NULL REFERENCES employees(id),
    project_id   INTEGER NOT NULL REFERENCES projects(id),
    role         TEXT NOT NULL,
    hours        INTEGER NOT NULL CHECK (hours >= 0),
    PRIMARY KEY (employee_id, project_id)
);

INSERT INTO departments (id, name, location) VALUES
 (1, 'Executive', 'Dhaka'), (2, 'Engineering', 'Dhaka'), (3, 'Quality Assurance', 'Dhaka'),
 (4, 'Data', 'Chattogram'), (5, 'Sales', 'Dhaka'), (6, 'Support', 'Sylhet');

INSERT INTO jobs (id, title, min_salary, max_salary) VALUES
 (1, 'CEO', 300000, 600000),
 (2, 'Engineering Manager', 200000, 350000),
 (3, 'Senior Software Engineer', 150000, 250000),
 (4, 'Software Engineer', 80000, 160000),
 (5, 'Junior Software Engineer', 40000, 90000),
 (6, 'QA Engineer', 60000, 140000),
 (7, 'Data Scientist', 120000, 230000),
 (8, 'Sales Executive', 50000, 120000),
 (9, 'Support Specialist', 35000, 80000);

INSERT INTO employees (id, first_name, last_name, email, hire_date, job_id, salary, manager_id, department_id) VALUES
 (1, 'Zahid', 'Hasan', 'zahid@corp.example', '2014-01-01', 1, 450000, NULL, 1),
 (2, 'Rumana', 'Kabir', 'rumana@corp.example', '2016-03-15', 2, 280000, 1, 2),
 (3, 'Sajid', 'Ahmed', 'sajid@corp.example', '2017-07-01', 3, 210000, 2, 2),
 (4, 'Nabila', 'Islam', 'nabila@corp.example', '2019-02-11', 3, 195000, 2, 2),
 (5, 'Tushar', 'Roy', 'tushar@corp.example', '2020-09-01', 4, 125000, 3, 2),
 (6, 'Mehjabin', 'Sarker', 'mehjabin@corp.example', '2021-05-17', 4, 110000, 3, 2),
 (7, 'Rakib', 'Hossain', 'rakib@corp.example', '2023-01-09', 5, 65000, 4, 2),
 (8, 'Sharmin', 'Nahar', 'sharmin@corp.example', '2024-06-03', 5, 55000, 4, 2),
 (9, 'Imtiaz', 'Uddin', 'imtiaz@corp.example', '2018-11-20', 6, 120000, 2, 3),
 (10, 'Kaniz', 'Fatema', 'kaniz@corp.example', '2022-04-04', 6, 78000, 9, 3),
 (11, 'Arnob', 'Das', 'arnob@corp.example', '2019-08-08', 7, 190000, 1, 4),
 (12, 'Lubna', 'Karim', 'lubna@corp.example', '2022-10-10', 7, 140000, 11, 4),
 (13, 'Shuvo', 'Paul', 'shuvo@corp.example', '2018-01-22', 8, 95000, 1, 5),
 (14, 'Tasnim', 'Ara', 'tasnim@corp.example', '2023-03-30', 8, 60000, 13, 5),
 (15, 'Mizan', 'Rahman', 'mizan@corp.example', '2020-12-01', 9, 52000, 1, 6),
 (16, 'Oishee', 'Chowdhury', 'oishee@corp.example', '2025-02-17', 9, 38000, 15, 6),
 (17, 'Pavel', 'Mia', 'pavel@corp.example', '2025-08-01', 5, 45000, 3, NULL);

INSERT INTO projects (id, name, start_date, end_date, budget) VALUES
 (1, 'Payments Gateway', '2024-01-01', '2024-12-31', 9000000),
 (2, 'Mobile Banking App', '2024-06-01', NULL, 15000000),
 (3, 'Fraud Detection Model', '2025-01-15', NULL, 6000000),
 (4, 'Customer Portal Redesign', '2025-03-01', NULL, 4000000),
 (5, 'Internal Wiki', '2023-05-01', '2023-08-30', 500000);

INSERT INTO assignments (employee_id, project_id, role, hours) VALUES
 (3, 1, 'Tech Lead', 900), (5, 1, 'Backend Developer', 1200), (9, 1, 'QA Lead', 400),
 (4, 2, 'Tech Lead', 800), (6, 2, 'Backend Developer', 950), (7, 2, 'Mobile Developer', 700),
 (8, 2, 'Mobile Developer', 300), (10, 2, 'Tester', 500),
 (11, 3, 'Lead Data Scientist', 600), (12, 3, 'Data Scientist', 750), (5, 3, 'Backend Developer', 200),
 (6, 4, 'Frontend Developer', 420), (10, 4, 'Tester', 160), (14, 4, 'Product Liaison', 80),
 (15, 5, 'Writer', 120);
