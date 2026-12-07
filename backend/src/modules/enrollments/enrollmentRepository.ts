// Run parameterized SQL and return database results

import { pool } from "../../db/database.js";
import type { QueryResultRow } from "pg";

const fields =
  'enrollment_id AS "enrollmentId", student_id AS "studentId", session_id AS "sessionId", course_price AS "coursePrice", grade';

export interface EnrollmentRow extends QueryResultRow {
  enrollmentId: number;
  studentId: number;
  sessionId: number;
  coursePrice: number;
  grade: number | null;
}

export interface EnrollmentInput {
  studentId: number;
  sessionId: number;
  coursePrice: number;
  grade: number | null;
}

export const enrollmentRepository = {
  async findAll(): Promise<EnrollmentRow[]> {
    const result = await pool.query<EnrollmentRow>(
      `SELECT ${fields} FROM Enrollment ORDER BY enrollment_id`,
    );
    return result.rows;
  },

  async findById(id: number): Promise<EnrollmentRow | null> {
    const result = await pool.query<EnrollmentRow>(
      `SELECT ${fields} FROM Enrollment WHERE enrollment_id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  },

  async create({
    studentId,
    sessionId,
    coursePrice,
    grade,
  }: EnrollmentInput): Promise<EnrollmentRow | null> {
    const result = await pool.query<EnrollmentRow>(
      `INSERT INTO Enrollment (student_id, session_id, course_price, grade)
       VALUES ($1, $2, $3, $4)
       RETURNING ${fields}`,
      [studentId, sessionId, coursePrice, grade],
    );
    return result.rows[0] ?? null;
  },

  async update(
    id: number,
    {
      studentId,
      sessionId,
      coursePrice,
      grade,
    }: EnrollmentInput,
  ): Promise<EnrollmentRow | null> {
    const result = await pool.query<EnrollmentRow>(
      `UPDATE Enrollment
       SET student_id = $1, session_id = $2, course_price = $3, grade = $4
       WHERE enrollment_id = $5
       RETURNING ${fields}`,
      [studentId, sessionId, coursePrice, grade, id],
    );
    return result.rows[0] ?? null;
  },

  async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      "DELETE FROM Enrollment WHERE enrollment_id = $1",
      [id],
    );
    return result.rowCount !== null && result.rowCount > 0;
  },
};
