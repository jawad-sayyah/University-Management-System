import { pool } from '../../db/database.js'

// ---------- Types ----------

export type StaffPosition = 'admin' | 'registrar' | 'accountant'

// What a staff member looks like when we send it back (no password!).
export interface StaffMember {
  staff_id: number
  user_id: number
  email: string
  first_name: string
  last_name: string
  phone: string
  position: StaffPosition
}

// Data needed to create a staff member (password already hashed by the service).
export interface NewStaffMember {
  email: string
  passwordHash: string
  first_name: string
  last_name: string
  phone: string
  position: StaffPosition
}

// Fields that can be changed with PUT ("| undefined" because of exactOptionalPropertyTypes).
export interface StaffChanges {
  first_name?: string | undefined
  last_name?: string | undefined
  phone?: string | undefined
  position?: StaffPosition | undefined
}

// ---------- Shared SELECT ----------

// The email lives in "User", so we JOIN it.
const SELECT_STAFF = `
  SELECT st.staff_id, st.user_id, u.email, st.first_name, st.last_name, st.phone, st.position
  FROM Staff st
  JOIN "User" u ON u.user_id = st.user_id
`

// ---------- Queries ----------

// GET /api/staff?page=1&limit=10
export async function findAllStaff(limit: number, offset: number) {
  const countResult = await pool.query<{ total: string }>('SELECT COUNT(*) AS total FROM Staff')

  const result = await pool.query<StaffMember>(
    `${SELECT_STAFF} ORDER BY st.staff_id LIMIT $1 OFFSET $2`,
    [limit, offset],
  )

  return {
    staff: result.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  }
}

// GET /api/staff/:id
export async function findStaffById(id: number): Promise<StaffMember | undefined> {
  const result = await pool.query<StaffMember>(`${SELECT_STAFF} WHERE st.staff_id = $1`, [id])
  return result.rows[0]
}

// POST /api/staff -> "User" row (role 'staff') + Staff row, in ONE transaction
export async function createStaff(data: NewStaffMember): Promise<StaffMember | undefined> {
  const client = await pool.connect()
  let staffId: number | undefined

  try {
    await client.query('BEGIN')

    const userResult = await client.query<{ user_id: number }>(
      `INSERT INTO "User" (email, password, role) VALUES ($1, $2, 'staff') RETURNING user_id`,
      [data.email, data.passwordHash],
    )
    const userId = userResult.rows[0]?.user_id

    const staffResult = await client.query<{ staff_id: number }>(
      `INSERT INTO Staff (user_id, first_name, last_name, phone, position)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING staff_id`,
      [userId, data.first_name, data.last_name, data.phone, data.position],
    )
    staffId = staffResult.rows[0]?.staff_id

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  return staffId === undefined ? undefined : findStaffById(staffId)
}

// PUT /api/staff/:id -> true if the staff member existed
export async function updateStaff(id: number, changes: StaffChanges): Promise<boolean> {
  const result = await pool.query(
    `UPDATE Staff
     SET first_name = COALESCE($2, first_name),
         last_name  = COALESCE($3, last_name),
         phone      = COALESCE($4, phone),
         position   = COALESCE($5, position)
     WHERE staff_id = $1`,
    [id, changes.first_name ?? null, changes.last_name ?? null, changes.phone ?? null, changes.position ?? null],
  )
  return (result.rowCount ?? 0) > 0
}

// How many admins exist? (used to never remove the last admin)
export async function countAdmins(): Promise<number> {
  const result = await pool.query<{ total: string }>(`SELECT COUNT(*) AS total FROM Staff WHERE position = 'admin'`)
  return Number(result.rows[0]?.total ?? 0)
}

// DELETE /api/staff/:id -> delete the "User"; ON DELETE CASCADE removes the Staff row
// (and the payments this staff member recorded, because Payments.staff_id is ON DELETE CASCADE).
export async function deleteStaff(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM "User"
     WHERE user_id = (SELECT user_id FROM Staff WHERE staff_id = $1)`,
    [id],
  )
  return (result.rowCount ?? 0) > 0
}
