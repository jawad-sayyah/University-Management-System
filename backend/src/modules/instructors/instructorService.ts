// Validate data and enforce application rules

import bcrypt from 'bcrypt'
import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import {
  emailSchema,
  nameSchema,
  paginationQuerySchema,
  parseId,
  passwordSchema,
  pastOrTodayDateSchema,
  phoneSchema,
} from '../../utils/commonSchemas.js'
import * as instructorRepository from './instructorRepository.js'
import type { Instructor } from './instructorRepository.js'

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10)

// ---------- Schemas ----------

// POST: every field required. .strict() rejects unknown fields (e.g. "role": "staff").
const createInstructorSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    first_name: nameSchema('first_name'),
    last_name: nameSchema('last_name'),
    phone: phoneSchema,
    hire_date: pastOrTodayDateSchema,
  })
  .strict()

// PUT: same rules, every field optional, but at least one field must be sent.
const updateInstructorSchema = z
  .object({
    first_name: nameSchema('first_name'),
    last_name: nameSchema('last_name'),
    phone: phoneSchema,
    hire_date: pastOrTodayDateSchema,
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update')

// ---------- Validation helpers ----------
// .parse() throws a ZodError when the data is invalid; the central error handler
// turns it into a 400 that lists EVERY invalid field (not only the first one).

function validateCreate(input: unknown) {
  return createInstructorSchema.parse(input)
}

function validateUpdate(input: unknown) {
  return updateInstructorSchema.parse(input)
}

// ---------- Service ----------

export const instructorService = {
  // GET /api/instructors?page=1&limit=10
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query)
    const offset = (page - 1) * limit
    const { instructors, total } = await instructorRepository.findAllInstructors(limit, offset)

    return {
      data: instructors,
      pagination: {
        totalRecords: total,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    }
  },

  // GET /api/instructors/:id
  async getById(value: unknown): Promise<Instructor> {
    const instructor = await instructorRepository.findInstructorById(parseId(value, 'Instructor'))
    if (!instructor) {
      throw HttpError.notFound('Instructor')
    }
    return instructor
  },

  // POST /api/instructors
  async create(input: unknown): Promise<Instructor> {
    const data = validateCreate(input)
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS) // never store the plain password

    const instructor = await instructorRepository.createInstructor({
      email: data.email,
      passwordHash,
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      hire_date: data.hire_date,
    })
    if (!instructor) {
      throw new HttpError(500, 'Instructor could not be created')
    }
    return instructor
  },

  // PUT /api/instructors/:id
  async update(value: unknown, input: unknown): Promise<Instructor> {
    const id = parseId(value, 'Instructor')
    const changes = validateUpdate(input)

    if (!(await instructorRepository.updateInstructor(id, changes))) {
      throw HttpError.notFound('Instructor')
    }
    return this.getById(value)
  },

  // DELETE /api/instructors/:id
  async delete(value: unknown): Promise<void> {
    if (!(await instructorRepository.deleteInstructor(parseId(value, 'Instructor')))) {
      throw HttpError.notFound('Instructor')
    }
  },
}
