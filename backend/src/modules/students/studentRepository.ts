// Run parameterized SQL and return database results

import { pool } from "../../db/database.js";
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
      `SELECT ${fields} FROM Student ORDER BY student_id`,
    );
    return result.rows;
  },

  async findById(id: number): Promise<StudentRow | null> {
    const result = await pool.query<StudentRow>(
      `SELECT ${fields} FROM Student WHERE student_id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  },

  async create({
    userId,
    firstName,
    lastName,
    phone,
    dateOfBirth,
    gender,
    enrollmentDate,
  }: StudentInput): Promise<StudentRow | null> {
    const result = await pool.query<StudentRow>(
      `INSERT INTO Student (user_id, first_name, last_name, phone, date_of_birth, gender, enrollment_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${fields}`,
      [userId, firstName, lastName, phone, dateOfBirth, gender, enrollmentDate],
    );
    return result.rows[0] ?? null;
  },

  async update(
    id: number,
    {
      userId,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      enrollmentDate,
    }: StudentInput,
  ): Promise<StudentRow | null> {
    const result = await pool.query<StudentRow>(
      `UPDATE Student
       SET user_id = $1, first_name = $2, last_name = $3, phone = $4, date_of_birth = $5, gender = $6, enrollment_date = $7
       WHERE student_id = $8
       RETURNING ${fields}`,
      [userId, firstName, lastName, phone, dateOfBirth, gender, enrollmentDate, id],
    );
    return result.rows[0] ?? null;
  },

  async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      "DELETE FROM Student WHERE student_id = $1",
      [id],
    );
    return result.rowCount !== null && result.rowCount > 0;
  },
};
