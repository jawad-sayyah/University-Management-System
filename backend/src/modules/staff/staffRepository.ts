// REPOSITORY = the only file that writes SQL for the Staff table.
// The service calls these functions; it never writes SQL itself.

import { pool } from '../../db/database.js' // the shared PostgreSQL connection pool (max 10 connections)

// ---------- Types ----------

export type StaffPosition = 'admin' | 'registrar' | 'accountant' // only these 3 values exist (same as the CHECK in the DB)

// What a staff member looks like when we send it to the client (no password!).
export interface StaffMember {
  staff_id: number // primary key of Staff
  user_id: number // link to the "User" row (login account)
  email: string // comes from the "User" table (JOIN)
  first_name: string
  last_name: string
  phone: string
  position: StaffPosition // admin / registrar / accountant
}

// Data needed to create a staff member (the service already hashed the password).
export interface NewStaffMember {
  email: string // goes into "User"
  passwordHash: string // bcrypt hash, goes into "User".password
  first_name: string // the rest goes into Staff
  last_name: string
  phone: string
  position: StaffPosition
}

// Fields that can be changed with PUT. "?" = optional (send only what you want to change).
// "| undefined" is required because tsconfig has exactOptionalPropertyTypes enabled.
export interface StaffChanges {
  first_name?: string | undefined
  last_name?: string | undefined
  phone?: string | undefined
  position?: StaffPosition | undefined
}

// ---------- Shared SELECT ----------

// Written once, reused by findAllStaff and findStaffById.
const SELECT_STAFF = `
  SELECT st.staff_id, st.user_id, u.email, st.first_name, st.last_name, st.phone, st.position -- columns we return (no password)
  FROM Staff st                                                                              -- "st" = short name (alias) for Staff
  JOIN "User" u ON u.user_id = st.user_id                                                    -- add the matching User row to get the email
`

// ---------- Queries ----------

// GET /api/staff?page=1&limit=10 -> one page of staff + the total count
export async function findAllStaff(limit: number, offset: number) {
  const countResult = await pool.query<{ total: string }>('SELECT COUNT(*) AS total FROM Staff') // how many staff exist in total

  const result = await pool.query<StaffMember>( // <StaffMember> tells TypeScript the shape of each row
    `${SELECT_STAFF} ORDER BY st.staff_id LIMIT $1 OFFSET $2`, // stable order + take `limit` rows after skipping `offset` rows
    [limit, offset], // $1 = limit, $2 = offset (sent as parameters -> no SQL injection)
  )

  return {
    staff: result.rows, // the rows of this page
    total: Number(countResult.rows[0]?.total ?? 0), // COUNT(*) comes back as a string -> convert to number (0 if missing)
  }
}

// GET /api/staff/:id -> the staff member, or undefined if not found
export async function findStaffById(id: number): Promise<StaffMember | undefined> {
  const result = await pool.query<StaffMember>(`${SELECT_STAFF} WHERE st.staff_id = $1`, [id]) // filter by id ($1 = id)
  return result.rows[0] // first row, or undefined if no row matched (the service turns that into a 404)
}

// POST /api/staff -> creates the "User" row (role 'staff') + the Staff row, in ONE transaction
export async function createStaff(data: NewStaffMember): Promise<StaffMember | undefined> {
  const client = await pool.connect() // take ONE connection: a transaction must stay on the same connection
  let staffId: number | undefined // will hold the new staff_id after the insert

  try {
    await client.query('BEGIN') // start the transaction (nothing is final until COMMIT)

    const userResult = await client.query<{ user_id: number }>(
      `INSERT INTO "User" (email, password, role) VALUES ($1, $2, 'staff') RETURNING user_id`, // role is fixed to 'staff' (client can't choose)
      [data.email, data.passwordHash], // $1 = email, $2 = hashed password
    )
    const userId = userResult.rows[0]?.user_id // the id PostgreSQL generated for the new user

    const staffResult = await client.query<{ staff_id: number }>(
      `INSERT INTO Staff (user_id, first_name, last_name, phone, position)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING staff_id`, // RETURNING gives back the new id without a second query
      [userId, data.first_name, data.last_name, data.phone, data.position], // link the staff row to the user just created
    )
    staffId = staffResult.rows[0]?.staff_id // remember the new staff_id

    await client.query('COMMIT') // both inserts worked -> make them permanent
  } catch (error) {
    await client.query('ROLLBACK') // something failed (e.g. duplicate phone) -> undo BOTH inserts
    throw error // pass the error up; the error handler turns it into 409 / 400
  } finally {
    client.release() // ALWAYS give the connection back to the pool (even after an error)
  }

  return staffId === undefined ? undefined : findStaffById(staffId) // return the full staff member (with email)
}

// PUT /api/staff/:id -> true if the staff member existed and was updated
export async function updateStaff(id: number, changes: StaffChanges): Promise<boolean> {
  const result = await pool.query(
    `UPDATE Staff
     SET first_name = COALESCE($2, first_name), -- COALESCE(new, old): new value if sent, otherwise keep the old one
         last_name  = COALESCE($3, last_name),
         phone      = COALESCE($4, phone),
         position   = COALESCE($5, position)
     WHERE staff_id = $1`, // only the row with this id
    [id, changes.first_name ?? null, changes.last_name ?? null, changes.phone ?? null, changes.position ?? null], // not sent -> null -> keep old value
  )
  return (result.rowCount ?? 0) > 0 // rowCount = rows changed; 0 means no staff with this id
}

// How many admins exist? (used by the service to never remove the last admin)
export async function countAdmins(): Promise<number> {
  const result = await pool.query<{ total: string }>(`SELECT COUNT(*) AS total FROM Staff WHERE position = 'admin'`) // count only admins
  return Number(result.rows[0]?.total ?? 0) // string -> number
}

// DELETE /api/staff/:id -> true if something was deleted
// We delete the "User": ON DELETE CASCADE then removes the Staff row automatically
// (and the payments this staff member recorded, because Payments.staff_id is ON DELETE CASCADE).
export async function deleteStaff(id: number): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM "User"
     WHERE user_id = (SELECT user_id FROM Staff WHERE staff_id = $1)`, // sub-query: find the user_id of this staff member
    [id], // $1 = staff_id
  )
  return (result.rowCount ?? 0) > 0 // true if a user row was deleted
}
