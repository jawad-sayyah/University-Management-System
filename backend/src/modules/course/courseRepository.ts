
import { pool } from '../../db/database.js'

// ---------- Types ----------

// Defines the course data returned to the client.
export interface Course {
  course_id: number
  course_code: string
  course_name: string
  credits: number
  price: string
}

// Defines the required data for creating a course.
export interface NewCourse {
  course_code: string
  course_name: string
  credits: number
  price: number
}

// Defines the optional fields that can be updated.
export interface CourseChanges {
  course_code?: string | undefined
  course_name?: string | undefined
  credits?: number | undefined
  price?: number | undefined
}

// ---------- Shared SELECT ----------

// Shared query to retrieve complete course information.
const SELECT_COURSE = `
  SELECT course_id, course_code, course_name, credits, price
  FROM Course
`

// ---------- Queries ----------

// Retrieves a paginated list of courses and the total number of courses.

export async function findAllCourses(limit: number, offset: number) {
  const countResult = await pool.query<{ total: string }>(
    'SELECT COUNT(*) AS total FROM Course',
  )

  const result = await pool.query<Course>(
    `${SELECT_COURSE} ORDER BY course_id LIMIT $1 OFFSET $2`,
    [limit, offset],
  )

  return {
    courses: result.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  }
}

// Retrieves a single course by ID using the shared SELECT query.

export async function findCourseById(id: number): Promise<Course | undefined> {
  const result = await pool.query<Course>(
    `${SELECT_COURSE} WHERE course_id = $1`,
    [id],
  )

  return result.rows[0]
}

// Creates a new course and returns its complete information.
export async function createCourse(data: NewCourse): Promise<Course | undefined> {
  const result = await pool.query<{ course_id: number }>(
    `INSERT INTO Course (course_code, course_name, credits, price)
     VALUES ($1, $2, $3, $4)
     RETURNING course_id`,
    [data.course_code, data.course_name, data.credits, data.price],
  )

  const courseId = result.rows[0]?.course_id

  return courseId === undefined ? undefined : findCourseById(courseId)
}

// Updates a course's information by ID.

export async function updateCourse(id: number, changes: CourseChanges): Promise<boolean> {
  const result = await pool.query(
    `UPDATE Course
     SET course_code = COALESCE($2, course_code),
         course_name = COALESCE($3, course_name),
         credits     = COALESCE($4, credits),
         price       = COALESCE($5, price)
     WHERE course_id = $1`,
    [
      id,
      changes.course_code ?? null,
      changes.course_name ?? null,
      changes.credits ?? null,
      changes.price ?? null,
    ],
  )

  return (result.rowCount ?? 0) > 0
}

// Deletes a course by ID.

export async function deleteCourse(id: number): Promise<boolean> {
  const result = await pool.query(
    'DELETE FROM Course WHERE course_id = $1',
    [id],
  )

  return (result.rowCount ?? 0) > 0
}
