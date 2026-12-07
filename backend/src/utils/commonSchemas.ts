import { z } from 'zod'
import { HttpError } from '../errors/httpError.js'

// Reusable validation rules shared by every table (instructors, staff, payments, ...).

// ---------- Route params ----------

// /api/instructors/:id  -> req.params.id arrives as a STRING ("5").
// Accepts only whole positive numbers written with digits: "5" ok, "abc" / "-1" / "1.5" / "1e3" rejected.
export function parseId(value: unknown, resource: string): number {
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw HttpError.badRequest(`${resource} id must be a positive integer`)
  }
  return Number(value)
}

// ---------- Query params (pagination) ----------

// ?page=2&limit=10  -> also strings, so we coerce. If missing, the defaults are used.
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'page must be at least 1').default(1),
  limit: z.coerce.number().int().min(1, 'limit must be at least 1').max(100, 'limit must be at most 100').default(10),
})

// ---------- Common fields ----------

// trim + lower-case FIRST, then check the format, so " Ali@Uni.EDU " is accepted and stored as "ali@uni.edu".
export const emailSchema = z
  .string({ error: 'email is required' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Invalid email format').max(255, 'email must be at most 255 characters'))

// Max 72 because bcrypt ignores everything after 72 bytes.
export const passwordSchema = z
  .string({ error: 'password is required' })
  .min(8, 'password must be at least 8 characters')
  .max(72, 'password must be at most 72 characters')
  .regex(/[a-z]/, 'password must contain a lowercase letter')
  .regex(/[A-Z]/, 'password must contain an uppercase letter')
  .regex(/[0-9]/, 'password must contain a number')

export const nameSchema = (field: string) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(2, `${field} must be at least 2 characters`)
    .max(50, `${field} must be at most 50 characters`)

// Examples accepted: "+961 3 123456", "03123456"
export const phoneSchema = z
  .string({ error: 'phone is required' })
  .trim()
  .regex(/^\+?[0-9 ]{7,20}$/, 'phone must contain 7-20 digits and may start with +')

// 'YYYY-MM-DD' AND a real calendar date (2024-02-30 is rejected).
export const dateSchema = z.iso.date('date must be a valid date in YYYY-MM-DD format')

// Same, but cannot be after today.
export const pastOrTodayDateSchema = dateSchema.refine(
  (date) => date <= new Date().toISOString().slice(0, 10),
  'date cannot be in the future',
)
