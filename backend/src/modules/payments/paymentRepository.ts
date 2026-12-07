// REPOSITORY = the only file that writes SQL for the Payments table.

import { pool } from '../../db/database.js' // the shared PostgreSQL connection pool

// ---------- Types ----------

export type PaymentStatus = 'pending' | 'paid' | 'cancelled' // same values as the CHECK constraint in the DB

// What a payment looks like when we send it to the client.
export interface Payment {
  payments_id: number // primary key
  enrollment_id: number // which enrollment (student + session) this payment is for
  student_id: number // taken from Enrollment (JOIN) so the client sees whose payment it is
  staff_id: number // the staff member who recorded it
  payment_date: string // 'YYYY-MM-DD'
  payment_status: PaymentStatus
  amount: number
}

// Data needed to create a payment.
export interface NewPayment {
  enrollment_id: number
  staff_id: number
  amount: number
  payment_status: PaymentStatus
  payment_date?: string | undefined // optional: if missing, the DB uses today (CURRENT_DATE)
}

// Fields that can be corrected with PUT (enrollment_id and staff_id can't change).
export interface PaymentChanges {
  amount?: number | undefined
  payment_status?: PaymentStatus | undefined
  payment_date?: string | undefined
}

// ---------- Shared SELECT ----------

const SELECT_PAYMENT = `
  SELECT p.payments_id, p.enrollment_id, e.student_id, p.staff_id, -- e.student_id comes from the Enrollment table
         p.payment_date::text AS payment_date,                       -- ::text -> '2026-12-07' (avoids JS Date timezone shift)
         p.payment_status,
         p.amount::float8 AS amount                                  -- NUMERIC comes back as a string ("300.00"); float8 -> number 300
  FROM Payments p                                                    -- "p" = alias for Payments
  JOIN Enrollment e ON e.enrollment_id = p.enrollment_id             -- attach the enrollment row of each payment
`

// ---------- Queries ----------

// GET /api/payments?page=1&limit=10 -> one page + the total count
export async function findAllPayments(limit: number, offset: number) {
  const countResult = await pool.query<{ total: string }>('SELECT COUNT(*) AS total FROM Payments') // total number of payments

  const result = await pool.query<Payment>(
    `${SELECT_PAYMENT} ORDER BY p.payments_id LIMIT $1 OFFSET $2`, // stable order, then one page
    [limit, offset], // $1 = limit, $2 = offset
  )

  return {
    payments: result.rows, // the rows of this page
    total: Number(countResult.rows[0]?.total ?? 0), // COUNT(*) string -> number
  }
}

// GET /api/payments/:id -> the payment, or undefined
export async function findPaymentById(id: number): Promise<Payment | undefined> {
  const result = await pool.query<Payment>(`${SELECT_PAYMENT} WHERE p.payments_id = $1`, [id]) // filter by id
  return result.rows[0] // undefined if not found (the service turns it into a 404)
}

// POST /api/payments
export async function createPayment(data: NewPayment): Promise<Payment | undefined> {
  const result = await pool.query<{ payments_id: number }>(
    `INSERT INTO Payments (enrollment_id, staff_id, amount, payment_status, payment_date)
     VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE)) -- no date sent -> today; ::date tells PG the type even when null
     RETURNING payments_id`, // give back the new id
    [data.enrollment_id, data.staff_id, data.amount, data.payment_status, data.payment_date ?? null], // missing date -> null
  )
  const id = result.rows[0]?.payments_id // the generated id
  return id === undefined ? undefined : findPaymentById(id) // return the full payment (with student_id)
  // (single INSERT = already all-or-nothing, so no transaction is needed here)
}

// PUT /api/payments/:id -> true if the payment existed
export async function updatePayment(id: number, changes: PaymentChanges): Promise<boolean> {
  const result = await pool.query(
    `UPDATE Payments
     SET amount         = COALESCE($2, amount),             -- new value if sent, otherwise keep the old one
         payment_status = COALESCE($3, payment_status),
         payment_date   = COALESCE($4::date, payment_date)
     WHERE payments_id = $1`, // only this payment
    [id, changes.amount ?? null, changes.payment_status ?? null, changes.payment_date ?? null], // not sent -> null -> unchanged
  )
  return (result.rowCount ?? 0) > 0 // 0 rows changed = no payment with this id
}

// DELETE /api/payments/:id -> true if something was deleted
export async function deletePayment(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM Payments WHERE payments_id = $1', [id]) // delete by id
  return (result.rowCount ?? 0) > 0 // true if a row was removed
}

// ---------- Helpers for the business rules (used by the service) ----------

// The price of the enrollment, or undefined if the enrollment does not exist.
export async function findEnrollmentPrice(enrollmentId: number): Promise<number | undefined> {
  const result = await pool.query<{ course_price: number }>(
    'SELECT course_price::float8 AS course_price FROM Enrollment WHERE enrollment_id = $1', // NUMERIC -> number
    [enrollmentId],
  )
  return result.rows[0]?.course_price // undefined = no such enrollment
}

// Does this staff member exist?
export async function staffExists(staffId: number): Promise<boolean> {
  const result = await pool.query('SELECT 1 FROM Staff WHERE staff_id = $1', [staffId]) // SELECT 1 = we only care IF a row exists
  return (result.rowCount ?? 0) > 0 // 1 row -> exists
}

// Sum of the NON-cancelled payments (pending + paid) of an enrollment.
// excludePaymentId: when updating a payment, don't count its own old amount.
export async function sumActivePayments(enrollmentId: number, excludePaymentId?: number): Promise<number> {
  const result = await pool.query<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0)::float8 AS total -- SUM of no rows is NULL -> COALESCE makes it 0
     FROM Payments
     WHERE enrollment_id = $1                        -- only this enrollment
       AND payment_status <> 'cancelled'             -- cancelled payments don't count
       AND payments_id <> COALESCE($2, -1)`, // skip the payment being updated; -1 (no real id) when none is given
    [enrollmentId, excludePaymentId ?? null],
  )
  return result.rows[0]?.total ?? 0 // the sum as a number
}
