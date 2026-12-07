// Validate data and enforce application rules

import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import { paginationQuerySchema, parseId, pastOrTodayDateSchema } from '../../utils/commonSchemas.js'
import * as paymentRepository from './paymentRepository.js'
import type { Payment } from './paymentRepository.js'

// ---------- Schemas ----------

// Same values as the CHECK constraint chk_payments_payment_status
const paymentStatusSchema = z.enum(['pending', 'paid', 'cancelled'], {
  error: "payment_status must be 'pending', 'paid' or 'cancelled'",
})

// Money: a number > 0 with at most 2 decimals (fits NUMERIC(10,2)).
const amountSchema = z
  .number({ error: 'amount must be a number' })
  .positive('amount must be greater than 0')
  .max(99_999_999.99, 'amount is too large')
  .multipleOf(0.01, 'amount can have at most 2 decimals')

const foreignKeyId = (field: string) =>
  z
    .number({ error: `${field} must be a number` })
    .int(`${field} must be an integer`)
    .positive(`${field} must be a positive integer`)

// POST: payment_status defaults to 'pending'; payment_date is optional (database default = today).
// NOTE: once login exists, staff_id should come from the logged-in staff member, not from the body.
const createPaymentSchema = z
  .object({
    enrollment_id: foreignKeyId('enrollment_id'),
    staff_id: foreignKeyId('staff_id'),
    amount: amountSchema,
    payment_status: paymentStatusSchema.default('pending'),
    payment_date: pastOrTodayDateSchema.optional(),
  })
  .strict()

// PUT: enrollment_id / staff_id can't change; only amount, status and date can be corrected.
const updatePaymentSchema = z
  .object({
    amount: amountSchema,
    payment_status: paymentStatusSchema,
    payment_date: pastOrTodayDateSchema,
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update')

// ---------- Validation helpers ----------

function validateCreate(input: unknown) {
  return createPaymentSchema.parse(input)
}

function validateUpdate(input: unknown) {
  return updatePaymentSchema.parse(input)
}

// Business rule: pending + paid payments of an enrollment can never exceed its course_price.
// (Cancelled payments don't count.)
async function assertWithinBalance(enrollmentId: number, newAmount: number, excludePaymentId?: number) {
  const coursePrice = await paymentRepository.findEnrollmentPrice(enrollmentId)
  if (coursePrice === undefined) {
    throw HttpError.notFound('Enrollment')
  }

  const alreadyCommitted = await paymentRepository.sumActivePayments(enrollmentId, excludePaymentId)
  const remaining = Math.round((coursePrice - alreadyCommitted) * 100) / 100 // avoid float issues

  if (newAmount > remaining) {
    throw HttpError.badRequest(`Amount exceeds the remaining balance of ${remaining.toFixed(2)}`)
  }
}

// ---------- Service ----------

export const paymentService = {
  // GET /api/payments?page=1&limit=10
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query)
    const offset = (page - 1) * limit
    const { payments, total } = await paymentRepository.findAllPayments(limit, offset)

    return {
      data: payments,
      pagination: {
        totalRecords: total,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    }
  },

  // GET /api/payments/:id
  async getById(value: unknown): Promise<Payment> {
    const payment = await paymentRepository.findPaymentById(parseId(value, 'Payment'))
    if (!payment) {
      throw HttpError.notFound('Payment')
    }
    return payment
  },

  // POST /api/payments
  async create(input: unknown): Promise<Payment> {
    const data = validateCreate(input)

    // Clear 404s instead of a generic foreign-key error from the database
    if (!(await paymentRepository.staffExists(data.staff_id))) {
      throw HttpError.notFound('Staff member')
    }
    if (data.payment_status === 'cancelled') {
      // A cancelled payment uses no balance, but the enrollment must still exist
      if ((await paymentRepository.findEnrollmentPrice(data.enrollment_id)) === undefined) {
        throw HttpError.notFound('Enrollment')
      }
    } else {
      await assertWithinBalance(data.enrollment_id, data.amount) // also 404 if enrollment missing
    }

    const payment = await paymentRepository.createPayment(data)
    if (!payment) {
      throw new HttpError(500, 'Payment could not be created')
    }
    return payment
  },

  // PUT /api/payments/:id
  async update(value: unknown, input: unknown): Promise<Payment> {
    const id = parseId(value, 'Payment')
    const changes = validateUpdate(input)
    const existing = await this.getById(value) // 404 if missing

    // The values the payment WILL have after the update
    const newStatus = changes.payment_status ?? existing.payment_status
    const newAmount = changes.amount ?? existing.amount

    // Re-check the balance unless it becomes cancelled (excluding this payment's own old amount)
    if (newStatus !== 'cancelled') {
      await assertWithinBalance(existing.enrollment_id, newAmount, id)
    }

    await paymentRepository.updatePayment(id, changes)
    return this.getById(value)
  },

  // DELETE /api/payments/:id
  async delete(value: unknown): Promise<void> {
    if (!(await paymentRepository.deletePayment(parseId(value, 'Payment')))) {
      throw HttpError.notFound('Payment')
    }
  },
}
