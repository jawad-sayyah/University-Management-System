// Validate data and enforce application rules

import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import { enrollmentRepository } from './enrollmentRepository.js'
import type { EnrollmentInput, EnrollmentRow } from './enrollmentRepository.js'

// Schema to validate enrollment payload and enforce rules
const enrollmentSchema = z.object({
  studentId: z
    .number({ error: 'Student id is required and must be a number.' })
    .int('Student id must be an integer.')
    .positive('Student id must be a positive integer.'),

  sessionId: z
    .number({ error: 'Session id is required and must be a number.' })
    .int('Session id must be an integer.')
    .positive('Session id must be a positive integer.'),

  coursePrice: z
    .number({ error: 'Course price is required and must be a number.' })
    .nonnegative('Course price must be a non-negative number.')
    .refine(
      (val: number) =>
        Number.isFinite(val) && Number.isInteger(Number((val * 100).toFixed(6))),
      'Course price must be a valid number with at most 2 decimal places.',
    ),

  grade: z
    .number({ error: 'Grade must be a number.' })
    .refine(
      (val: number) => Number.isFinite(val),
      'Grade must be a valid number.',
    )
    .min(0, 'Grade must be at least 0.')
    .max(100, 'Grade must be at most 100.')
    .nullable()
    .optional()
    .transform((val: number | null | undefined) => val ?? null),
})

// Validates and converts a route/query ID parameter into a positive safe integer
function parseId(value: string | string[]): number {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Enrollment id must be a positive integer.')
  }

  const id = Number(value)

  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'Enrollment id must be a positive integer.')
  }

  return id
}

// Validates untrusted request input using Zod and returns an EnrollmentInput payload
function validateEnrollment(input: unknown): EnrollmentInput {
  const result = enrollmentSchema.safeParse(input)

  if (!result.success) {
    const message = result.error.issues[0]?.message ?? 'Invalid enrollment input.'
    throw new HttpError(400, message)
  }

  return result.data as EnrollmentInput
}

// Service layer encapsulating Enrollment CRUD operations, validation, and 404 handling
export const enrollmentService = {
  // Retrieve all Enrollment records from the repository
  async getAll(): Promise<EnrollmentRow[]> {
    return enrollmentRepository.findAll()
  },

  // Retrieve a single Enrollment by ID, throwing 404 if it does not exist
  async getById(value: string | string[]): Promise<EnrollmentRow> {
    const enrollment = await enrollmentRepository.findById(parseId(value))

    if (!enrollment) {
      throw new HttpError(404, 'Enrollment not found.')
    }

    return enrollment
  },

  // Validate incoming data and create a new Enrollment record
  async create(input: unknown): Promise<EnrollmentRow | null> {
    return enrollmentRepository.create(validateEnrollment(input))
  },

  // Validate ID and payload, update the record, and throw 404 if no matching record exists
  async update(
    value: string | string[],
    input: unknown,
  ): Promise<EnrollmentRow> {
    const id = parseId(value)
    const enrollment = validateEnrollment(input)
    const updatedEnrollment = await enrollmentRepository.update(id, enrollment)

    if (!updatedEnrollment) {
      throw new HttpError(404, 'Enrollment not found.')
    }

    return updatedEnrollment
  },

  // Delete an Enrollment record by ID; repository returns truthy/falsy to indicate whether a row was deleted
  async delete(value: string | string[]): Promise<void> {
    if (!(await enrollmentRepository.delete(parseId(value)))) {
      throw new HttpError(404, 'Enrollment not found.')
    }
  },
}