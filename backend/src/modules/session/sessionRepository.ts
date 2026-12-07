
import { pool } from '../../db/database.js'

// ---------- Types ----------

export interface Session {
  session_id: number
  course_id: number
  instructor_id: number
  semester: string
  room: string
  schedule: string
  max_students: number
}

export interface NewSession {
  course_id: number
  instructor_id: number
  semester: string
  room: string
  schedule: string
  max_students: number
}

export interface SessionChanges {
  course_id?: number | undefined
  instructor_id?: number | undefined
  semester?: string | undefined
  room?: string | undefined
  schedule?: string | undefined
  max_students?: number | undefined
}

// ---------- Shared SELECT ----------

const SELECT_SESSION = `
  SELECT
    session_id,
    course_id,
    instructor_id,
    semester,
    room,
    schedule,
    max_students
  FROM "Session"
`

// ---------- Queries ----------

export async function findAllSessions(limit: number, offset: number) {
  const countResult = await pool.query<{ total: string }>(
    'SELECT COUNT(*) AS total FROM "Session"',
  )

  const result = await pool.query<Session>(
    `${SELECT_SESSION}
     ORDER BY session_id
     LIMIT $1 OFFSET $2`,
    [limit, offset],
  )

  return {
    sessions: result.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  }
}

export async function findSessionById(id: number): Promise<Session | undefined> {
  const result = await pool.query<Session>(
    `${SELECT_SESSION} WHERE session_id = $1`,
    [id],
  )

  return result.rows[0]
}

export async function createSession(data: NewSession): Promise<Session | undefined> {
  const result = await pool.query<Session>(
    `INSERT INTO "Session" (
       course_id,
       instructor_id,
       semester,
       room,
       schedule,
       max_students
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING
       session_id,
       course_id,
       instructor_id,
       semester,
       room,
       schedule,
       max_students`,
    [
      data.course_id,
      data.instructor_id,
      data.semester,
      data.room,
      data.schedule,
      data.max_students,
    ],
  )

  return result.rows[0]
}

export async function updateSession(
  id: number,
  changes: SessionChanges,
): Promise<boolean> {
  const result = await pool.query(
    `UPDATE "Session"
     SET course_id = COALESCE($2, course_id),
         instructor_id = COALESCE($3, instructor_id),
         semester = COALESCE($4, semester),
         room = COALESCE($5, room),
         schedule = COALESCE($6, schedule),
         max_students = COALESCE($7, max_students)
     WHERE session_id = $1`,
    [
      id,
      changes.course_id ?? null,
      changes.instructor_id ?? null,
      changes.semester ?? null,
      changes.room ?? null,
      changes.schedule ?? null,
      changes.max_students ?? null,
    ],
  )

  return (result.rowCount ?? 0) > 0
}

export async function deleteSession(id: number): Promise<boolean> {
  const result = await pool.query(
    'DELETE FROM "Session" WHERE session_id = $1',
    [id],
  )

  return (result.rowCount ?? 0) > 0
}
