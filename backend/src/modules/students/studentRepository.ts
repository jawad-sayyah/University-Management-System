// Run parameterized SQL and return database results

import { pool } from "../../db/database";
import type { QueryResultRow } from "pg";

const fields =
  'student_id AS "studentId", user_id AS "userId", first_name AS "firstName", last_name AS "lastName", phone, date_of_birth AS "dateOfBirth", gender, enrollment_date AS "enrollmentDate"';

export interface StudentRow extends QueryResultRow {
  studentId: number;
  userId: number;
  firstName: string;
  lastName: string;
  phone: string | null;
  dateOfBirth: Date | null;
  gender: string | null;
  enrollmentDate: Date | null;
}

export interface StudentInput {
  userId: number;
  firstName: string;
  lastName: string;
  phone: string | null;
  dateOfBirth: Date | null;
  gender: string | null;
  enrollmentDate: Date | null;
}

export const studentRepository = {
  async findAll(): Promise<StudentRow[]> {
    const result = await pool.query<StudentRow>(
      `SELECT ${fields} FROM students ORDER BY student_id`,
    );
    return result.rows;
  },

  async findById(id: number): Promise<StudentRow | null> {
    const result = await pool.query<StudentRow>(
      `SELECT ${fields} FROM students WHERE student_id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  },

  async create({ email, password, role }: StudentInput): Promise<StudentRow> {
    const result = await pool.query<StudentRow>(
      `INSERT INTO students (email, password, role)
       VALUES ($1, $2, $3)
       RETURNING ${fields}`,
      [email, password, role],
    );
    return result.rows[0];
  },

  async update(
    id: number,
    { email, password, role }: StudentInput,
  ): Promise<StudentRow | null> {
    const result = await pool.query<StudentRow>(
      `UPDATE students
       SET email = $1, password = $2, role = $3
       WHERE student_id = $4
       RETURNING ${fields}`,
      [email, password, role, id],
    );
    return result.rows[0] ?? null;
  },

  async delete(id: number): Promise<boolean> {
    const result = await pool.query("DELETE FROM students WHERE student_id = $1", [
      id,
    ]);
    return result.rowCount !== null && result.rowCount > 0;
  },
};
