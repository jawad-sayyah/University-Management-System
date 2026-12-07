
// Validate data and enforce application rules

import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import {
  paginationQuerySchema,
  parseId,
} from '../../utils/commonSchemas.js'
import * as sessionRepository from './sessionRepository.js'
import type { Session } from './sessionRepository.js'

// ---------- Schemas ----------

// POST: every field is required.
const createSessionSchema = z
  .object({
    course_id: z.number().int().positive(),
    instructor_id: z.number().int().positive(),
    semester: z.string().trim().regex(
      /^(Fall|Spring|Summer) 20[0-9]{2}$/,
      'semester must be Fall, Spring, or Summer followed by a year (e.g. Fall 2026)',
    ),
    room: z.string().trim().min(1).max(50),
    schedule: z.string().trim().min(1).max(100),
    max_students: z.number().int().positive(),
  })
  .strict()

// PUT: all fields are optional, but at least one field must be sent.
const updateSessionSchema = z
  .object({
    course_id: z.number().int().positive(),
    instructor_id: z.number().int().positive(),
    semester: z.string().trim().regex(
      /^(Fall|Spring|Summer) 20[0-9]{2}$/,
      'semester must be Fall, Spring, or Summer followed by a year (e.g. Fall 2026)',
    ),
    room: z.string().trim().min(1).max(50),
    schedule: z.string().trim().min(1).max(100),
    max_students: z.number().int().positive(),
  })
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    'Provide at least one field to update',
  )

// ---------- Validation helpers ----------

function validateCreate(input: unknown) {
  return createSessionSchema.parse(input)
}

function validateUpdate(input: unknown) {
  return updateSessionSchema.parse(input)
}

// ---------- Service ----------

export const sessionService = {
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query)
    const offset = (page - 1) * limit

    const { sessions, total } = await sessionRepository.findAllSessions(
      limit,
      offset,
    )

    return {
      data: sessions,
      pagination: {
        totalRecords: total,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    }
  },

  async getById(value: unknown): Promise<Session> {
    const session = await sessionRepository.findSessionById(
      parseId(value, 'Session'),
    )

    if (!session) throw HttpError.notFound('Session')

    return session
  },

  async create(input: unknown): Promise<Session> {
    const data = validateCreate(input)

    const session = await sessionRepository.createSession(data)

    if (!session) {
      throw new HttpError(500, 'Session could not be created')
    }

    return session
  },

  async update(value: unknown, input: unknown): Promise<Session> {
    const id = parseId(value, 'Session')
    const changes = validateUpdate(input)

    if (!(await sessionRepository.updateSession(id, changes))) {
      throw HttpError.notFound('Session')
    }

    return this.getById(value)
  },

  async delete(value: unknown): Promise<void> {
    if (
      !(await sessionRepository.deleteSession(
        parseId(value, 'Session'),
      ))
    ) {
      throw HttpError.notFound('Session')
    }
  },
}
