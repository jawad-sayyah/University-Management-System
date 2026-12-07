// Validate data and enforce application rules

import bcrypt from 'bcrypt'
import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import { emailSchema, nameSchema, paginationQuerySchema, parseId, passwordSchema, phoneSchema } from '../../utils/commonSchemas.js'
import * as staffRepository from './staffRepository.js'
import type { StaffMember } from './staffRepository.js'

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10)

// ---------- Schemas ----------

// Same values as the CHECK constraint chk_staff_position in database.ts
const positionSchema = z.enum(['admin', 'registrar', 'accountant'], {
  error: "position must be 'admin', 'registrar' or 'accountant'",
})

const createStaffSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    first_name: nameSchema('first_name'),
    last_name: nameSchema('last_name'),
    phone: phoneSchema,
    position: positionSchema,
  })
  .strict()

const updateStaffSchema = z
  .object({
    first_name: nameSchema('first_name'),
    last_name: nameSchema('last_name'),
    phone: phoneSchema,
    position: positionSchema,
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update')

// ---------- Validation helpers ----------

function validateCreate(input: unknown) {
  return createStaffSchema.parse(input)
}

function validateUpdate(input: unknown) {
  return updateStaffSchema.parse(input)
}

// ---------- Service ----------

export const staffService = {
  // GET /api/staff?page=1&limit=10
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query)
    const offset = (page - 1) * limit
    const { staff, total } = await staffRepository.findAllStaff(limit, offset)

    return {
      data: staff,
      pagination: {
        totalRecords: total,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    }
  },

  // GET /api/staff/:id
  async getById(value: unknown): Promise<StaffMember> {
    const member = await staffRepository.findStaffById(parseId(value, 'Staff'))
    if (!member) {
      throw HttpError.notFound('Staff member')
    }
    return member
  },

  // POST /api/staff
  async create(input: unknown): Promise<StaffMember> {
    const data = validateCreate(input)
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS)

    const member = await staffRepository.createStaff({
      email: data.email,
      passwordHash,
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      position: data.position,
    })
    if (!member) {
      throw new HttpError(500, 'Staff member could not be created')
    }
    return member
  },

  // PUT /api/staff/:id
  async update(value: unknown, input: unknown): Promise<StaffMember> {
    const id = parseId(value, 'Staff')
    const changes = validateUpdate(input)
    const existing = await this.getById(value) // 404 if missing

    // Business rule: the system must always keep at least one admin.
    const isDemotingAnAdmin =
      existing.position === 'admin' && changes.position !== undefined && changes.position !== 'admin'
    if (isDemotingAnAdmin && (await staffRepository.countAdmins()) <= 1) {
      throw HttpError.badRequest('Cannot change the position of the last admin')
    }

    await staffRepository.updateStaff(id, changes)
    return this.getById(value)
  },

  // DELETE /api/staff/:id
  async delete(value: unknown): Promise<void> {
    const id = parseId(value, 'Staff')
    const existing = await this.getById(value) // 404 if missing

    // Same rule: never delete the last admin.
    if (existing.position === 'admin' && (await staffRepository.countAdmins()) <= 1) {
      throw HttpError.badRequest('Cannot delete the last admin')
    }

    await staffRepository.deleteStaff(id)
  },
}
