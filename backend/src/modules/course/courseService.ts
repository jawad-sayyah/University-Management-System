
 // Validate data and enforce application rules

import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import {
  paginationQuerySchema,
  parseId,
} from '../../utils/commonSchemas.js'
import * as courseRepository from './courseRepository.js'
import type { Course } from './courseRepository.js'

// ---------- Schemas ----------

// POST: every field required. .strict() rejects unknown fields.
const createCourseSchema = z
  .object({
    course_code: z.string().trim().min(1).max(50),
    course_name: z.string().trim().min(2).max(150),
    credits: z.number().int().min(1).max(6),
    price: z.number().min(0).max(99999999.99),
  })
  .strict()

// PUT: same rules, every field optional, but at least one field must be sent.
const updateCourseSchema = z
  .object({
    course_code: z.string().trim().min(1).max(50),
    course_name: z.string().trim().min(2).max(150),
    credits: z.number().int().min(1).max(6),
    price: z.number().min(0).max(99999999.99),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update')

// ---------- Validation helpers ----------

// .parse() throws a ZodError when the data is invalid.

function validateCreate(input: unknown) {
  return createCourseSchema.parse(input)
}

function validateUpdate(input: unknown) {
  return updateCourseSchema.parse(input)
}

// ---------- Service ----------

export const courseService = {
  // GET /api/courses
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query)
    const offset = (page - 1) * limit
    const { courses, total } = await courseRepository.findAllCourses(limit, offset)

    return {
      data: courses,
      pagination: {
        totalRecords: total,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    }
  },

  // GET /api/courses/:id
  async getById(value: unknown): Promise<Course> {
    const course = await courseRepository.findCourseById(parseId(value, 'Course'))

    if (!course) {
      throw HttpError.notFound('Course')
    }

    return course
  },

  // POST /api/courses
  async create(input: unknown): Promise<Course> {
    const data = validateCreate(input)

    const course = await courseRepository.createCourse(data)

    if (!course) {
      throw new HttpError(500, 'Course could not be created')
    }

    return course
  },

  // PUT /api/courses/:id
  async update(value: unknown, input: unknown): Promise<Course> {
    const id = parseId(value, 'Course')
    const changes = validateUpdate(input)

    if (!(await courseRepository.updateCourse(id, changes))) {
      throw HttpError.notFound('Course')
    }

    return this.getById(value)
  },

  // DELETE /api/courses/:id
  async delete(value: unknown): Promise<void> {
    if (!(await courseRepository.deleteCourse(parseId(value, 'Course')))) {
      throw HttpError.notFound('Course')
    }
  },
}
