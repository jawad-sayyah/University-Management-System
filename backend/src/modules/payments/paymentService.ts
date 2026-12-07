// Validate data and enforce application rules
// SERVICE = validation (Zod) + business rules. No req/res, no SQL.

import { z } from 'zod' // validation library
import { HttpError } from '../../errors/httpError.js' // error with a status code
import { paginationQuerySchema, parseId, pastOrTodayDateSchema } from '../../utils/commonSchemas.js' // shared rules
import * as paymentRepository from './paymentRepository.js' // all SQL functions of Payments
import type { Payment } from './paymentRepository.js' // type only

// ---------- Schemas ----------

// Same values as the CHECK constraint chk_payments_payment_status
const paymentStatusSchema = z.enum(['pending', 'paid', 'cancelled'], { // only these 3 strings are accepted
  error: "payment_status must be 'pending', 'paid' or 'cancelled'",
})

// Money: a number > 0 with at most 2 decimals (fits NUMERIC(10,2)).
const amountSchema = z
  .number({ error: 'amount must be a number' }) // must be a real JSON number (not "300")
  .positive('amount must be greater than 0') // same rule as chk_payments_amount
  .max(99_999_999.99, 'amount is too large') // NUMERIC(10,2) allows 8 digits before the decimal point
  .multipleOf(0.01, 'amount can have at most 2 decimals') // 10.5 ok, 10.123 rejected

// Builds the rule for an id sent in the body (enrollment_id, staff_id)
const foreignKeyId = (field: string) =>
  z
    .number({ error: `${field} must be a number` }) // JSON number (no coerce: body numbers are already numbers)
    .int(`${field} must be an integer`) // no decimals
    .positive(`${field} must be a positive integer`) // > 0

// POST /api/payments body
// NOTE: once login exists, staff_id should come from the logged-in staff member, not from the body.
const createPaymentSchema = z
  .object({
    enrollment_id: foreignKeyId('enrollment_id'), // which enrollment is being paid
    staff_id: foreignKeyId('staff_id'), // who records the payment
    amount: amountSchema,
    payment_status: paymentStatusSchema.default('pending'), // not sent -> 'pending'
    payment_date: pastOrTodayDateSchema.optional(), // optional, real date, not in the future
  })
  .strict() // unknown fields -> 400

// PUT /api/payments/:id body (enrollment_id / staff_id can't change; only amount, status, date)
const updatePaymentSchema = z
  .object({
    amount: amountSchema,
    payment_status: paymentStatusSchema,
    payment_date: pastOrTodayDateSchema,
  })
  .partial() // every field optional
  .strict() // no unknown fields
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update') // {} rejected

// ---------- Validation helpers ----------

function validateCreate(input: unknown) {
  return createPaymentSchema.parse(input) // clean data, or ZodError -> 400
}

function validateUpdate(input: unknown) {
  return updatePaymentSchema.parse(input)
}

// Business rule: pending + paid payments of an enrollment can never exceed its course_price.
// (Cancelled payments don't count.) Used by create AND update.
async function assertWithinBalance(enrollmentId: number, newAmount: number, excludePaymentId?: number) {
  const coursePrice = await paymentRepository.findEnrollmentPrice(enrollmentId) // the price of this enrollment
  if (coursePrice === undefined) { // no such enrollment
    throw HttpError.notFound('Enrollment') // -> 404
  }

  const alreadyCommitted = await paymentRepository.sumActivePayments(enrollmentId, excludePaymentId) // pending + paid so far
  const remaining = Math.round((coursePrice - alreadyCommitted) * 100) / 100 // what is left, rounded to cents (avoids 0.1+0.2 issues)

  if (newAmount > remaining) { // paying more than what is left?
    throw HttpError.badRequest(`Amount exceeds the remaining balance of ${remaining.toFixed(2)}`) // -> 400 with the remaining amount
  }
}

// ---------- Service ----------

export const paymentService = {
  // GET /api/payments?page=1&limit=10
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query) // validate page/limit (defaults 1 and 10)
    const offset = (page - 1) * limit // page -> number of rows to skip
    const { payments, total } = await paymentRepository.findAllPayments(limit, offset) // one page + total

    return {
      data: payments, // records of this page
      pagination: {
        totalRecords: total,
        currentPage: page,
        totalPages: Math.ceil(total / limit), // round UP (last page may be partial)
        limit,
      },
    }
  },

  // GET /api/payments/:id
  async getById(value: unknown): Promise<Payment> {
    const payment = await paymentRepository.findPaymentById(parseId(value, 'Payment')) // validate id, then load
    if (!payment) { // not found
      throw HttpError.notFound('Payment') // -> 404
    }
    return payment
  },

  // POST /api/payments
  async create(input: unknown): Promise<Payment> {
    const data = validateCreate(input) // validate the body (400 if invalid)

    // Clear 404s instead of a generic foreign-key error from the database
    if (!(await paymentRepository.staffExists(data.staff_id))) { // unknown staff member?
      throw HttpError.notFound('Staff member') // -> 404
    }
    if (data.payment_status === 'cancelled') { // a cancelled payment uses no balance...
      if ((await paymentRepository.findEnrollmentPrice(data.enrollment_id)) === undefined) { // ...but the enrollment must exist
        throw HttpError.notFound('Enrollment') // -> 404
      }
    } else { // pending or paid
      await assertWithinBalance(data.enrollment_id, data.amount) // 400 if too much, 404 if enrollment missing
    }

    const payment = await paymentRepository.createPayment(data) // INSERT
    if (!payment) { // safety check (type allows undefined)
      throw new HttpError(500, 'Payment could not be created')
    }
    return payment // the new payment
  },

  // PUT /api/payments/:id
  async update(value: unknown, input: unknown): Promise<Payment> {
    const id = parseId(value, 'Payment') // validate the id
    const changes = validateUpdate(input) // validate the body
    const existing = await this.getById(value) // current payment (404 if missing)

    // The values the payment WILL have after the update (new value if sent, otherwise the current one)
    const newStatus = changes.payment_status ?? existing.payment_status
    const newAmount = changes.amount ?? existing.amount

    // Re-check the balance unless it becomes cancelled (excluding this payment's own old amount)
    if (newStatus !== 'cancelled') {
      await assertWithinBalance(existing.enrollment_id, newAmount, id) // `id` = don't count the old amount of this payment
    }

    await paymentRepository.updatePayment(id, changes) // UPDATE
    return this.getById(value) // return the fresh data
  },

  // DELETE /api/payments/:id
  async delete(value: unknown): Promise<void> {
    if (!(await paymentRepository.deletePayment(parseId(value, 'Payment')))) { // validate id + delete; false = nothing deleted
      throw HttpError.notFound('Payment') // -> 404
    }
  },
}
