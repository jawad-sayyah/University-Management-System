// import 'dotenv/config'
// import pg from 'pg'

// const { Pool } = pg
// const databaseUrl = process.env.DATABASE_URL

// if (!databaseUrl) {
//   throw new Error('DATABASE_URL must be set to a PostgreSQL connection string.')
// }

// export const pool = new Pool({
//   connectionString: databaseUrl,
//   max: 10,
//   idleTimeoutMillis: 30_000,
//   connectionTimeoutMillis: 5_000,
// })

// pool.on('error', (error) => {
//   console.error('Unexpected error on an idle PostgreSQL client.', error)
// })

// export async function initializeDatabase(): Promise<void> {
//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS "User" (
//       user_id  SERIAL PRIMARY KEY,
//       email    TEXT NOT NULL,
//       password TEXT NOT NULL,
//       role     TEXT NOT NULL,
//       CONSTRAINT uq_user_email UNIQUE (email),
//       CONSTRAINT chk_user_email CHECK (email LIKE '%_@_%._%'),
//       CONSTRAINT chk_user_role CHECK (role IN ('student','instructor','staff'))
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS Student (
//       student_id      SERIAL PRIMARY KEY,
//       user_id         INTEGER NOT NULL,
//       first_name      TEXT NOT NULL,
//       last_name       TEXT NOT NULL,
//       phone           TEXT NOT NULL,
//       date_of_birth   DATE NOT NULL,
//       gender          TEXT NOT NULL,
//       enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
//       CONSTRAINT uq_student_user_id UNIQUE (user_id),
//       CONSTRAINT uq_student_phone UNIQUE (phone),
//       CONSTRAINT chk_student_gender CHECK (gender IN ('male','female')),
//       CONSTRAINT chk_student_dates CHECK (date_of_birth < enrollment_date),
//       FOREIGN KEY (user_id)
//         REFERENCES "User"(user_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS Instructor (
//       instructor_id SERIAL PRIMARY KEY,
//       user_id       INTEGER NOT NULL,
//       first_name    TEXT NOT NULL,
//       last_name     TEXT NOT NULL,
//       phone         TEXT NOT NULL,
//       hire_date     DATE NOT NULL,
//       CONSTRAINT uq_instructor_user_id UNIQUE (user_id),
//       CONSTRAINT uq_instructor_phone UNIQUE (phone),
//       FOREIGN KEY (user_id)
//         REFERENCES "User"(user_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS Staff (
//       staff_id   SERIAL PRIMARY KEY,
//       user_id    INTEGER NOT NULL,
//       first_name TEXT NOT NULL,
//       last_name  TEXT NOT NULL,
//       phone      TEXT NOT NULL,
//       position   TEXT NOT NULL,
//       CONSTRAINT uq_staff_user_id UNIQUE (user_id),
//       CONSTRAINT uq_staff_phone UNIQUE (phone),
//       CONSTRAINT chk_staff_position CHECK (position IN ('admin','registrar','accountant')),
//       FOREIGN KEY (user_id)
//         REFERENCES "User"(user_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS Course (
//       course_id   SERIAL PRIMARY KEY,
//       course_code TEXT NOT NULL,
//       course_name TEXT NOT NULL,
//       credits     INTEGER NOT NULL,
//       price       NUMERIC(10,2) NOT NULL,
//       CONSTRAINT uq_course_course_code UNIQUE (course_code),
//       CONSTRAINT chk_course_credits CHECK (credits BETWEEN 1 AND 6),
//       CONSTRAINT chk_course_price CHECK (price >= 0)
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS "Session" (
//       session_id    SERIAL PRIMARY KEY,
//       course_id     INTEGER NOT NULL,
//       instructor_id INTEGER NOT NULL,
//       semester      TEXT NOT NULL,
//       room          TEXT NOT NULL,
//       schedule      TEXT NOT NULL,
//       max_students  INTEGER NOT NULL,
//       CONSTRAINT chk_session_semester CHECK (semester ~ '^(Fall|Spring|Summer) 20[0-9]{2}$'),
//       CONSTRAINT chk_session_max_students CHECK (max_students > 0),
//       CONSTRAINT uq_session_room_semester_schedule UNIQUE (room, semester, schedule),
//       CONSTRAINT uq_session_instructor_id_semester_schedule UNIQUE (instructor_id, semester, schedule),
//       FOREIGN KEY (course_id)
//         REFERENCES Course(course_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE,
//       FOREIGN KEY (instructor_id)
//         REFERENCES Instructor(instructor_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS Enrollment (
//       enrollment_id SERIAL PRIMARY KEY,
//       student_id    INTEGER NOT NULL,
//       session_id    INTEGER NOT NULL,
//       course_price  NUMERIC(10,2) NOT NULL,
//       grade         NUMERIC(5,2),
//       CONSTRAINT chk_enrollment_course_price CHECK (course_price >= 0),
//       CONSTRAINT chk_enrollment_grade CHECK (grade BETWEEN 0 AND 100),
//       CONSTRAINT uq_enrollment_student_id_session_id UNIQUE (student_id, session_id),
//       FOREIGN KEY (student_id)
//         REFERENCES Student(student_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE,
//       FOREIGN KEY (session_id)
//         REFERENCES "Session"(session_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE
//     )
//   `)

//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS Payments (
//       payments_id    SERIAL PRIMARY KEY,
//       enrollment_id  INTEGER NOT NULL,
//       staff_id       INTEGER NOT NULL,
//       payment_date   DATE NOT NULL DEFAULT CURRENT_DATE,
//       payment_status TEXT NOT NULL,
//       amount         NUMERIC(10,2) NOT NULL,
//       CONSTRAINT chk_payments_payment_status CHECK (payment_status IN ('pending','paid','cancelled')),
//       CONSTRAINT chk_payments_amount CHECK (amount > 0),
//       FOREIGN KEY (enrollment_id)
//         REFERENCES Enrollment(enrollment_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE,
//       FOREIGN KEY (staff_id)
//         REFERENCES Staff(staff_id)
//         ON DELETE CASCADE
//         ON UPDATE CASCADE
//     )
//   `)
// }