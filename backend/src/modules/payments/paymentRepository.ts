import { pool } from '../../db/database.js'

// ---------- Types ----------

export type PaymentStatus = 'pending' | 'paid' | 'cancelled'

export interface Payment {
  payments_id: number
  enrollment_id: number
  student_id: number
  staff_id: number
  payment_date: string
  payment_status: PaymentStatus
  amount: number
}

export interface NewPayment {
  enrollment_id: number
  staff_id: number
  amount: number
  payment_status: PaymentStatus
  payment_date?: string | undefined // optional: the database default is CURRENT_DATE
}

export interface PaymentChanges {
  amount?: number | undefined
  payment_status?: PaymentStatus | undefined
  payment_date?: string | undefined
}

// ---------- Shared SELECT ----------

// - JOIN Enrollment to also show which student the payment belongs to.
// - payment_date::text -> '2026-12-07' instead of a JS Date (no timezone shift).
// - amount::float8 -> NUMERIC comes back from pg as a STRING ("450.00"); float8 makes it a number (450).
const SELECT_PAYMENT = `
  SELECT p.payments_id, p.enrollment_id, e.student_id, p.staff_id,
         p.payment_date::text AS payment_date, p.payment_status, p.amount::float8 AS amount
  FROM Payments p
  JOIN Enrollment e ON e.enrollment_id = p.enrollment_id
`

// ---------- Queries ----------

// GET /api/payments?page=1&limit=10
export async function findAllPayments(limit: number, offset: number) {
  const countResult = await pool.query<{ total: string }>('SELECT COUNT(*) AS total FROM Payments')

  const result = await pool.query<Payment>(
    `${SELECT_PAYMENT} ORDER BY p.payments_id LIMIT $1 OFFSET $2`,
    [limit, offset],
  )

  return {
    payments: result.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  }
}

// GET /api/payments/:id
export async function findPaymentById(id: number): Promise<Payment | undefined> {
  const result = await pool.query<Payment>(`${SELECT_PAYMENT} WHERE p.payments_id = $1`, [id])
  return result.rows[0]
}

// POST /api/payments
// COALESCE($5::date, CURRENT_DATE): use the given date, or today if none was sent.
export async function createPayment(data: NewPayment): Promise<Payment | undefined> {
  const result = await pool.query<{ payments_id: number }>(
    `INSERT INTO Payments (enrollment_id, staff_id, amount, payment_status, payment_date)
     VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE))
     RETURNING payments_id`,
    [data.enrollment_id, data.staff_id, data.amount, data.payment_status, data.payment_date ?? null],
  )
  const id = result.rows[0]?.payments_id
  return id === undefined ? undefined : findPaymentById(id)
}

// PUT /api/payments/:id -> true if the payment existed
export async function updatePayment(id: number, changes: PaymentChanges): Promise<boolean> {
  const result = await pool.query(
    `UPDATE Payments
     SET amount         = COALESCE($2, amount),
         payment_status = COALESCE($3, payment_status),
         payment_date   = COALESCE($4::date, payment_date)
     WHERE payments_id = $1`,
    [id, changes.amount ?? null, changes.payment_status ?? null, changes.payment_date ?? null],
  )
  return (result.rowCount ?? 0) > 0
}

// DELETE /api/payments/:id -> true if something was deleted
export async function deletePayment(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM Payments WHERE payments_id = $1', [id])
  return (result.rowCount ?? 0) > 0
}

// ---------- Helpers for the business rules (used by the service) ----------

// The price of the enrollment, or undefined if the enrollment does not exist.
export async function findEnrollmentPrice(enrollmentId: number): Promise<number | undefined> {
  const result = await pool.query<{ course_price: number }>(
    'SELECT course_price::float8 AS course_price FROM Enrollment WHERE enrollment_id = $1',
    [enrollmentId],
  )
  return result.rows[0]?.course_price
}

export async function staffExists(staffId: number): Promise<boolean> {
  const result = await pool.query('SELECT 1 FROM Staff WHERE staff_id = $1', [staffId])
  return (result.rowCount ?? 0) > 0
}

// Sum of the NON-cancelled payments of an enrollment (pending + paid).
// excludePaymentId: when updating a payment, don't count its own old amount.
export async function sumActivePayments(enrollmentId: number, excludePaymentId?: number): Promise<number> {
  const result = await pool.query<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0)::float8 AS total
     FROM Payments
     WHERE enrollment_id = $1
       AND payment_status <> 'cancelled'
       AND payments_id <> COALESCE($2, -1)`,
    [enrollmentId, excludePaymentId ?? null],
  )
  return result.rows[0]?.total ?? 0
}
