-- =====================================================
-- DB HW3 Fall 2026 | Taiwan Tech University Context
-- Full Schema & Data Setup — Run before each question if the session resets
-- =====================================================

-- Clean slate: drop dependent objects first
DROP VIEW IF EXISTS v_senior_staff;
DROP TABLE IF EXISTS COURSE_REGISTRATION;
DROP TABLE IF EXISTS RESERVES;
DROP TABLE IF EXISTS BOAT;
DROP TABLE IF EXISTS SAILOR;
DROP TABLE IF EXISTS EMPLOYEE;
DROP TABLE IF EXISTS DEPARTMENT;

-- DEPARTMENT
CREATE TABLE DEPARTMENT (
    dept_no   VARCHAR(10) NOT NULL,
    dept_name VARCHAR(60) NOT NULL,
    location  VARCHAR(40),
    PRIMARY KEY (dept_no)
);
INSERT INTO DEPARTMENT VALUES
  ('D10', 'Computer Science',         'Taipei'),
  ('D20', 'Electrical Engineering',    'Taichung'),
  ('D30', 'Business Administration',   'Kaohsiung'),
  ('D40', 'Mechanical Engineering',    'Hsinchu'),
  ('D50', 'Information Management',    'Tainan');

-- EMPLOYEE
CREATE TABLE EMPLOYEE (
    emp_no      INT           NOT NULL,
    e_name      VARCHAR(40)  NOT NULL,
    e_address   VARCHAR(60)  DEFAULT 'Taipei',
    e_ph_no     VARCHAR(20),
    dept_no     VARCHAR(10),
    job_id      VARCHAR(20),
    designation VARCHAR(20),
    salary      DECIMAL(10,2),
    hire_date   DATE,
    PRIMARY KEY (emp_no),
    FOREIGN KEY (dept_no) REFERENCES DEPARTMENT(dept_no)
);
INSERT INTO EMPLOYEE VALUES
  (101,'Wei-Chen Lin',   'Taipei',    '0912-111-001','D10','IT PROF',  'MANAGER', 85000,'1978-03-15'),
  (102,'Mei-Ling Chang', 'Taichung',  '0923-222-002','D20','ENGINEER','ANALYST', 72000,'1982-07-20'),
  (103,'Chih-Wei Wang',  'Taipei',    '0934-333-003','D10','IT PROF',  'CLERK',   45000,'1990-11-05'),
  (104,'Hsiu-Ying Chen', 'Hsinchu',   '0945-444-004','D40','MECH',     'ANALYST', 68000,'1985-05-10'),
  (105,'Jun-Kai Huang',  'Kaohsiung','0956-555-005','D30','ADMIN',    'CLERK',   38000,'1995-08-22'),
  (106,'Shu-Hua Liu',    'Tainan',    '0967-666-006','D50','IT PROF',  'MANAGER', 92000,'1975-01-30'),
  (107,'Wen-Hsiang Wu',  'Taipei',    '0978-777-007','D10','ENGINEER','ANALYST', 77000,'1988-04-14'),
  (108,'Chia-Ling Tsai', 'Taichung',  '0989-888-008','D20','ADMIN',    'CLERK',   35000,'2000-09-01'),
  (109,'Ming-Tsung Ho',  'Hsinchu',   '0990-999-009','D40','MECH',     'MANAGER', 81000,'1980-06-25'),
  (110,'Ya-Wen Hsu',     'Tainan',    '0901-100-010','D50','IT PROF',  'ANALYST', 63000,'1992-12-18'),
  (111,'Po-Cheng Kuo',   'Taipei',    '0912-110-011','D10','ADMIN',    'CLERK',   41000,'1998-03-07'),
  (112,'Hsiang-Yu Pan',  'Kaohsiung','0923-120-012','D30','ENGINEER','ANALYST', 74000,'1983-10-11');

-- SAILOR
CREATE TABLE SAILOR (
    sid    INT          NOT NULL,
    sname  VARCHAR(30) NOT NULL,
    rating INT,
    age    DECIMAL(4,1),
    PRIMARY KEY (sid)
);
INSERT INTO SAILOR VALUES
  (22,'Dustin', 7, 45.0),(29,'Bob',    1, 33.0),
  (31,'Lubber', 8, 55.5),(32,'Andy',   8, 25.5),
  (58,'Rusty',  10,35.0),(64,'Horatio',7, 35.0),
  (71,'Zorba',  10,16.0),(74,'Horatio',9, 35.0),
  (85,'Art',    3, 25.5),(95,'Bob',    3, 63.5);

-- BOAT
CREATE TABLE BOAT (
    bid   INT          NOT NULL,
    bname VARCHAR(30),
    color VARCHAR(15),
    PRIMARY KEY (bid)
);
INSERT INTO BOAT VALUES
  (101,'Interlake','blue'),(102,'Interlake','red'),
  (103,'Clipper',  'green'),(104,'Marine',   'red'),
  (105,'Sunfish',  'blue');

-- RESERVES
CREATE TABLE RESERVES (
    sid  INT  NOT NULL,
    bid  INT  NOT NULL,
    rday DATE NOT NULL,
    FOREIGN KEY (sid) REFERENCES SAILOR(sid),
    FOREIGN KEY (bid) REFERENCES BOAT(bid)
);
INSERT INTO RESERVES VALUES
  (22,101,'1998-10-10'),(22,102,'1998-10-10'),(22,103,'1998-10-08'),
  (22,104,'1998-10-07'),(31,102,'1998-11-10'),(31,103,'1998-11-06'),
  (31,104,'1998-11-12'),(64,101,'1998-09-05'),(64,102,'1998-09-08'),
  (74,103,'1998-09-08'),(29,101,'1998-10-10'),(29,102,'1998-10-10'),
  (58,103,'1998-11-12');

-- Verify row counts
SELECT 'DEPARTMENT' AS tbl,COUNT(*) AS row_count FROM DEPARTMENT
UNION ALL SELECT 'EMPLOYEE',  COUNT(*) FROM EMPLOYEE
UNION ALL SELECT 'SAILOR',    COUNT(*) FROM SAILOR
UNION ALL SELECT 'BOAT',      COUNT(*) FROM BOAT
UNION ALL SELECT 'RESERVES', COUNT(*) FROM RESERVES;

-- Q1: Number functions on employee salary
SELECT
    emp_no,
    e_name,
    salary,
    ROUND(salary, -3)                                     AS rounded_1k,
    TRUNCATE(salary, -3)                                  AS truncated_1k,
    ROUND(ABS(salary - (SELECT AVG(salary) FROM EMPLOYEE)), 2)     AS diff_from_avg
FROM EMPLOYEE
ORDER BY salary DESC;

-- Q2: Aggregate functions grouped by department
SELECT
    dept_no,
    COUNT(emp_no)         AS emp_count,
    SUM(salary)           AS total_salary,
    ROUND(AVG(salary),2) AS avg_salary,
    MAX(salary)           AS max_salary,
    MIN(salary)           AS min_salary
FROM EMPLOYEE
GROUP BY dept_no
HAVING COUNT(emp_no) > 1
ORDER BY total_salary DESC;

-- Q3: String functions on employee names
SELECT
    emp_no,
    e_name,
    UPPER(e_name)                               AS name_upper,
    LOWER(e_name)                               AS name_lower,
    LENGTH(e_name)                              AS name_length,
    SUBSTRING(e_name, 1, 5)                    AS first_5,
    CONCAT('EmpID:', emp_no, '-', e_name)      AS emp_label
FROM EMPLOYEE
ORDER BY e_name;

-- Q4: Date functions on hire_date
SELECT
    e_name,
    hire_date,
    TIMESTAMPDIFF(YEAR, hire_date, CURDATE())    AS yrs_exp,
    MONTH(hire_date)                               AS hire_month,
    DAYNAME(hire_date)                             AS day_name,
    DATE_FORMAT(hire_date, '%d-%b-%Y')            AS formatted,
    DATE_ADD(hire_date, INTERVAL 6 MONTH)         AS probation_end
FROM EMPLOYEE
ORDER BY hire_date;

-- Q5: Conversion and miscellaneous string functions
SELECT
    emp_no,
    e_name,
    CONCAT('TWD ', FORMAT(salary, 0))                      AS salary_twd,
    LPAD(CAST(emp_no AS CHAR), 8, '0')                     AS emp_padded,
    REPLACE(e_address, 'Taipei', 'NTU-Campus Taipei')      AS updated_address,
    INSTR(e_name, '-')                                      AS dash_pos
FROM EMPLOYEE
ORDER BY emp_no;

-- Q6: Arithmetic operators – salary calculations
SELECT
    emp_no, e_name, salary,
    ROUND(salary / 365, 2)   AS daily_salary,
    ROUND(salary / 12,  2)   AS monthly_salary,
    ROUND(salary * 0.20, 2)  AS tax_20pct,
    ROUND(salary * 0.80, 2)  AS net_salary
FROM EMPLOYEE
WHERE salary > 60000
ORDER BY salary DESC;

-- Q7: Logical operators – AND, OR, NOT
SELECT emp_no, e_name, dept_no, designation, salary
FROM EMPLOYEE
WHERE
    (dept_no = 'D10' AND designation = 'MANAGER')
    OR
    (salary BETWEEN 60000 AND 80000 AND NOT (dept_no = 'D30'))
ORDER BY dept_no, salary DESC;

-- Q8a: BETWEEN
SELECT emp_no, e_name, salary, designation
FROM EMPLOYEE WHERE salary BETWEEN 40000 AND 75000;

-- Q8b: IN
SELECT emp_no, e_name, designation
FROM EMPLOYEE WHERE designation IN ('CLERK', 'ANALYST');

-- Q8c: LIKE – names starting with W
SELECT emp_no, e_name, dept_no
FROM EMPLOYEE WHERE e_name LIKE 'W%';

-- Q8d: IS NOT NULL
SELECT emp_no, e_name, e_ph_no
FROM EMPLOYEE WHERE e_ph_no IS NOT NULL;

-- Q9a: UNION – distinct dept_no from both tables
SELECT dept_no FROM DEPARTMENT
UNION
SELECT dept_no FROM EMPLOYEE;

-- Q9b: UNION ALL – all rows with source label
SELECT dept_no, 'DEPT table' AS source FROM DEPARTMENT
UNION ALL
SELECT dept_no, 'EMP table'  AS source FROM EMPLOYEE;

-- Q9c: INTERSECT simulation – dept_no in BOTH tables
SELECT DISTINCT d.dept_no
FROM DEPARTMENT d
INNER JOIN EMPLOYEE e ON d.dept_no = e.dept_no;

-- Q9d: MINUS simulation – dept in DEPARTMENT with no employees
SELECT dept_no FROM DEPARTMENT
WHERE dept_no NOT IN (
    SELECT DISTINCT dept_no FROM EMPLOYEE
    WHERE dept_no IS NOT NULL
);

-- Q10a: EXISTS – employees in Taipei departments
SELECT e.emp_no, e.e_name, e.dept_no
FROM EMPLOYEE e
WHERE EXISTS (
    SELECT 1 FROM DEPARTMENT d
    WHERE d.dept_no = e.dept_no AND d.location = 'Taipei'
);

-- Q10b: ALL – salary greater than ALL D30 salaries
SELECT emp_no, e_name, salary
FROM EMPLOYEE
WHERE salary > ALL (
    SELECT salary FROM EMPLOYEE WHERE dept_no = 'D30'
);

-- Q10c: ANY – salary greater than ANY D10 CLERK salary
SELECT emp_no, e_name, salary
FROM EMPLOYEE
WHERE salary > ANY (
    SELECT salary FROM EMPLOYEE
    WHERE dept_no = 'D10' AND designation = 'CLERK'
)
ORDER BY salary DESC;

-- Q11: INNER JOIN – employee with department details
SELECT
    e.emp_no, e.e_name, e.salary,
    d.dept_name, d.location
FROM EMPLOYEE e
INNER JOIN DEPARTMENT d ON e.dept_no = d.dept_no
WHERE e.salary > 50000
ORDER BY d.dept_name, e.salary DESC;

-- Q12: LEFT JOIN – all sailors with reservation count
SELECT
    s.sid, s.sname, s.rating, s.age,
    COUNT(r.bid)                                   AS boats_reserved,
    GROUP_CONCAT(r.bid ORDER BY r.bid)             AS boat_ids
FROM SAILOR s
LEFT JOIN RESERVES r ON s.sid = r.sid
GROUP BY s.sid, s.sname, s.rating, s.age
ORDER BY boats_reserved DESC, s.sname, s.sid;

-- Q13: 3-table JOIN – sailors who reserved red boats
SELECT DISTINCT
    s.sname, s.age, b.bname, b.color
FROM SAILOR s
INNER JOIN RESERVES r ON s.sid = r.sid
INNER JOIN BOAT b    ON r.bid = b.bid
WHERE b.color = 'red'
ORDER BY s.age, s.sname, b.bname;

-- Q14: SELF JOIN – pairs of employees in the same department
SELECT
    e1.e_name  AS employee_1,
    e2.e_name  AS employee_2,
    e1.dept_no,
    d.dept_name
FROM EMPLOYEE e1
INNER JOIN EMPLOYEE   e2 ON e1.dept_no = e2.dept_no
                           AND e1.emp_no < e2.emp_no
INNER JOIN DEPARTMENT d  ON e1.dept_no = d.dept_no
ORDER BY e1.dept_no, e1.e_name, e2.e_name;

-- Q15: RIGHT JOIN – all boats + reservation info
SELECT
    b.bid, b.bname, b.color,
    COUNT(r.sid)                                            AS total_reservations,
    GROUP_CONCAT(DISTINCT s.sname ORDER BY s.sname)        AS reserved_by
FROM RESERVES r
RIGHT JOIN BOAT b   ON r.bid  = b.bid
LEFT JOIN  SAILOR s ON r.sid  = s.sid
GROUP BY b.bid, b.bname, b.color
ORDER BY total_reservations DESC, b.bid;

-- Q16: GROUP BY – total salary by designation
SELECT
    designation,
    COUNT(*)                 AS num_employees,
    SUM(salary)              AS total_salary,
    ROUND(AVG(salary), 2)   AS avg_salary,
    MAX(salary)              AS max_salary,
    MIN(salary)              AS min_salary
FROM EMPLOYEE
GROUP BY designation
ORDER BY total_salary DESC;

-- Q17: HAVING – departments with avg salary > 60000 and ≥2 employees
SELECT
    d.dept_name, d.location,
    COUNT(e.emp_no)         AS emp_count,
    ROUND(AVG(e.salary),2) AS avg_salary,
    SUM(e.salary)           AS total_salary
FROM EMPLOYEE e
INNER JOIN DEPARTMENT d ON e.dept_no = d.dept_no
GROUP BY d.dept_name, d.location
HAVING AVG(e.salary) > 60000 AND COUNT(e.emp_no) >= 2
ORDER BY avg_salary DESC;

-- Q18a: ORDER BY salary ASC
SELECT emp_no, e_name, designation, salary
FROM EMPLOYEE
ORDER BY salary ASC;

-- Q18b: ORDER BY dept_no ASC, salary DESC within dept
SELECT emp_no, e_name, dept_no, designation, salary
FROM EMPLOYEE
ORDER BY dept_no ASC, salary DESC;

-- Q18c: employees hired before 1990, ordered by hire_date
SELECT emp_no, e_name, hire_date, salary
FROM EMPLOYEE
WHERE YEAR(hire_date) < 1990
ORDER BY hire_date ASC;

-- Q19: Average age per rating level (at least 2 sailors)
SELECT
    rating,
    COUNT(*)             AS sailor_count,
    ROUND(AVG(age),1)  AS avg_age,
    MIN(age)             AS youngest,
    MAX(age)             AS oldest
FROM SAILOR
GROUP BY rating
HAVING COUNT(*) >= 2
ORDER BY rating ASC;

-- Q20: CREATE INDEX – simple and composite
CREATE INDEX idx_salary
    ON EMPLOYEE (salary);

CREATE INDEX idx_dept_desig
    ON EMPLOYEE (dept_no, designation);

-- Show all indexes on EMPLOYEE
SHOW INDEX FROM EMPLOYEE;

-- EXPLAIN to show optimizer can use idx_salary
EXPLAIN
SELECT emp_no, e_name, salary
FROM EMPLOYEE
WHERE salary > 70000;

-- Q21: Subquery in WHERE – sailors who reserved boat 101
SELECT *
FROM SAILOR
WHERE sid IN (
    SELECT sid
    FROM RESERVES
    WHERE bid = 101
)
ORDER BY sid;

-- Q22: Correlated subquery – above-average earners in their own dept
SELECT
    e.emp_no, e.e_name, e.dept_no, e.salary,
    (SELECT ROUND(AVG(salary),2)
     FROM EMPLOYEE e2
     WHERE e2.dept_no = e.dept_no) AS dept_avg
FROM EMPLOYEE e
WHERE e.salary > (
    SELECT AVG(salary)
    FROM EMPLOYEE e2
    WHERE e2.dept_no = e.dept_no
)
ORDER BY e.dept_no, e.salary DESC;

-- Q23: CREATE VIEW – high-salary staff
DROP VIEW IF EXISTS v_senior_staff;

CREATE VIEW v_senior_staff AS
SELECT
    e.emp_no, e.e_name,
    e.dept_no, d.dept_name,
    e.designation, e.salary
FROM EMPLOYEE e
INNER JOIN DEPARTMENT d ON e.dept_no = d.dept_no
WHERE e.salary > 65000;

-- Query the view
SELECT * FROM v_senior_staff ORDER BY salary DESC;

-- Count records in the view
SELECT COUNT(*) AS senior_count FROM v_senior_staff;

-- Q24a: Youngest sailor via MIN subquery
SELECT sname, age
FROM SAILOR
WHERE age = (SELECT MIN(age) FROM SAILOR);

-- Q24b: Count distinct sailor names
SELECT COUNT(DISTINCT sname) AS distinct_names
FROM SAILOR;

-- Q24c: Sailors who reserved a red boat AND a green boat
SELECT s.sid, s.sname
FROM SAILOR s
WHERE s.sid IN (
    SELECT r.sid FROM RESERVES r
    INNER JOIN BOAT b ON r.bid = b.bid
    WHERE b.color = 'red'
)
AND s.sid IN (
    SELECT r.sid FROM RESERVES r
    INNER JOIN BOAT b ON r.bid = b.bid
    WHERE b.color = 'green'
)
ORDER BY s.sid;

-- Q25: Constraints – COURSE_REGISTRATION
DROP TABLE IF EXISTS COURSE_REGISTRATION;

CREATE TABLE COURSE_REGISTRATION (
    emp_no          INT           NOT NULL,
    course_code     VARCHAR(10)  NOT NULL,
    course_name     VARCHAR(80)  NOT NULL,
    grade           CHAR(1),
    score           DECIMAL(5,2),
    enrollment_date DATE          DEFAULT (CURDATE()),
    PRIMARY KEY (emp_no, course_code),
    CONSTRAINT fk_cr_emp  FOREIGN KEY (emp_no) REFERENCES EMPLOYEE(emp_no),
    CONSTRAINT chk_grade  CHECK (grade IN ('A','B','C','D','F'))
);

INSERT INTO COURSE_REGISTRATION VALUES
  (101, 'DB101',  'Database Systems',   'A', 95.00, '2026-09-01'),
  (102, 'NET201', 'Computer Networks',   'B', 82.50, '2026-09-01'),
  (103, 'DB101',  'Database Systems',   'A', 91.00, DEFAULT);

-- View all records
SELECT * FROM COURSE_REGISTRATION ORDER BY emp_no, course_code;

-- Show column structure and constraints
DESCRIBE COURSE_REGISTRATION;

-- List constraints from information_schema
SELECT CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'COURSE_REGISTRATION'
ORDER BY CONSTRAINT_TYPE, CONSTRAINT_NAME;
