// Run parameterized SQL and return database results

import { pool } from '../../db/database.js'
import type { QueryResultRow } from 'pg'

const fields =
  'user_id AS "userId", email, password, role'

export interface UserRow extends QueryResultRow {
  userId: number
  email: string
  password: string
  role: string
}

export interface UserInput {
  email: string
  password: string
  role: string
}

export const userRepository = {
  async findAll(): Promise<UserRow[]> {
    const result = await pool.query<UserRow>(
      `SELECT ${fields} FROM User ORDER BY user_id`,
    )
    return result.rows
  },

  async findById(id: number): Promise<UserRow | null> {
    const result = await pool.query<UserRow>(
      `SELECT ${fields} FROM User WHERE user_id = $1`,
      [id],
    )
    return result.rows[0] ?? null
  },

  async create({ email, password, role }: UserInput): Promise<UserRow | null> {
    const result = await pool.query<UserRow>(
      `INSERT INTO User (email, password, role)
       VALUES ($1, $2, $3)
       RETURNING ${fields}`,
      [email, password, role],
    )
    return result.rows[0] ?? null
  },

  async update(
    id: number,
    { email, password, role }: UserInput,
  ): Promise<UserRow | null> {
    const result = await pool.query<UserRow>(
      `UPDATE User
       SET email = $1, password = $2, role = $3
       WHERE user_id = $4
       RETURNING ${fields}`,
      [email, password, role, id],
    )
    return result.rows[0] ?? null
  },

  async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM User WHERE user_id = $1',
      [id],
    )
    return result.rowCount !== null && result.rowCount > 0
  },
}
