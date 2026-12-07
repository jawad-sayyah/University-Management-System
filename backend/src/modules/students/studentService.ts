// Validate data and enforce application rules

import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import { studentRepository } from './studentRepository.js'
import type { StudentInput, StudentRow } from './studentRepository.js'

// Schema to validate student payload and enforce rules
const studentSchema = z.object({
  userId: z
    .number({ error: 'User id is required.' })
    .int('User id must be an integer.')
    .positive('User id must be a positive integer.'),

  firstName: z
    .string({ error: 'First name is required.' })
    .trim()
    .min(1, 'First name must contain at least 1 character.')
    .max(100, 'First name must contain at most 100 characters.'),

  lastName: z
    .string({ error: 'Last name is required.' })
    .trim()
    .min(1, 'Last name must contain at least 1 character.')
    .max(100, 'Last name must contain at most 100 characters.'),

  phone: z
    .string()
    .trim()
    .min(5, 'Phone number is too short.')
    .max(30, 'Phone number is too long.')
    .nullable()
    .optional()
    .transform((val: string | null | undefined) => val ?? null),

  dateOfBirth: z.coerce
    .date({ error: 'Date of birth must be a valid date.' })
    .nullable()
    .optional()
    .transform((val: Date | null | undefined) => val ?? null),

  gender: z
    .string()
    .trim()
    .min(1, 'Gender must not be empty.')
    .max(30, 'Gender must contain at most 30 characters.')
    .nullable()
    .optional()
    .transform((val: string | null | undefined) => val ?? null),

  enrollmentDate: z.coerce
    .date({ error: 'Enrollment date must be a valid date.' })
    .nullable()
    .optional()
    .transform((val: Date | null | undefined) => val ?? null),
})

// Validates and converts a route/query ID parameter into a positive safe integer
function parseId(value: string | string[]): number {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Student id must be a positive integer.')
  }

  const id = Number(value)

  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'Student id must be a positive integer.')
  }

  return id
}

// Validates untrusted request input using Zod and returns a StudentInput payload
function validateStudent(input: unknown): StudentInput {
  if (typeof input !== 'object' || input === null) {
    throw new HttpError(400, 'Missing student input.')
  }

  const result = studentSchema.safeParse(input)

  if (!result.success) {
    const message = result.error.issues[0]?.message ?? 'Invalid student input.'
    throw new HttpError(400, message)
  }

  return result.data as StudentInput
}

// Service layer encapsulating Student CRUD operations, validation, and 404 handling
export const studentService = {
  // Retrieve all Student records from the repository
  async getAll(): Promise<StudentRow[]> {
    return studentRepository.findAll()
  },

  // Retrieve a single Student by ID, throwing 404 if it does not exist
  async getById(value: string | string[]): Promise<StudentRow> {
    const student = await studentRepository.findById(parseId(value))

    if (!student) {
      throw new HttpError(404, 'Student not found.')
    }

    return student
  },

  // Validate incoming data and create a new Student record
  async create(input: unknown): Promise<StudentRow | null> {
    return studentRepository.create(validateStudent(input))
  },

  // Validate ID and payload, update the record, and throw 404 if no matching record exists
  async update(
    value: string | string[],
    input: unknown,
  ): Promise<StudentRow> {
    const id = parseId(value)
    const student = validateStudent(input)
    const updatedStudent = await studentRepository.update(id, student)

    if (!updatedStudent) {
      throw new HttpError(404, 'Student not found.')
    }

    return updatedStudent
  },

  // Delete a Student record by ID; repository returns truthy/falsy to indicate whether a row was deleted
  async delete(value: string | string[]): Promise<void> {
    if (!(await studentRepository.delete(parseId(value)))) {
      throw new HttpError(404, 'Student not found.')
    }
  },
}