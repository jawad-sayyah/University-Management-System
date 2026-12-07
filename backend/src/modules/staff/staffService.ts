// Validate data and enforce application rules
// SERVICE = validation (Zod) + business rules. It knows nothing about HTTP (no req/res) and writes no SQL.

import bcrypt from 'bcrypt' // library to hash passwords (one-way, salted)
import { z } from 'zod' // validation library
import { HttpError } from '../../errors/httpError.js' // error with a status code (404, 400, ...)
import { emailSchema, nameSchema, paginationQuerySchema, parseId, passwordSchema, phoneSchema } from '../../utils/commonSchemas.js' // shared rules
import * as staffRepository from './staffRepository.js' // all SQL functions of Staff, used as staffRepository.xxx()
import type { StaffMember } from './staffRepository.js' // type only (removed from the compiled JS)

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10) // hashing cost from .env (default 10); env values are strings -> Number()

// ---------- Schemas ----------

// Same values as the CHECK constraint chk_staff_position in database.ts
const positionSchema = z.enum(['admin', 'registrar', 'accountant'], { // only these exact strings are accepted
  error: "position must be 'admin', 'registrar' or 'accountant'", // message when the value is anything else
})

// POST /api/staff body
const createStaffSchema = z
  .object({
    email: emailSchema, // trimmed, lower-cased, valid email format
    password: passwordSchema, // 8-72 chars, lower + upper case + digit
    first_name: nameSchema('first_name'), // 2-50 chars
    last_name: nameSchema('last_name'), // 2-50 chars
    phone: phoneSchema, // 7-20 digits, optional leading +
    position: positionSchema, // admin / registrar / accountant
  })
  .strict() // unknown fields (e.g. "role", "user_id") -> 400 (prevents mass assignment)

// PUT /api/staff/:id body
const updateStaffSchema = z
  .object({
    first_name: nameSchema('first_name'), // same rules as create...
    last_name: nameSchema('last_name'),
    phone: phoneSchema,
    position: positionSchema, // (no email/password: they belong to the login account)
  })
  .partial() // ...but every field becomes optional
  .strict() // still no unknown fields
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update') // {} is rejected

// ---------- Validation helpers ----------
// .parse() returns the clean data, or THROWS a ZodError -> error handler -> 400 listing every invalid field.

function validateCreate(input: unknown) {
  return createStaffSchema.parse(input) // unknown -> typed, validated object
}

function validateUpdate(input: unknown) {
  return updateStaffSchema.parse(input)
}

// ---------- Service ----------

export const staffService = {
  // GET /api/staff?page=1&limit=10
  async getAll(query: unknown) {
    const { page, limit } = paginationQuerySchema.parse(query) // validate ?page & ?limit (defaults 1 and 10, max limit 100)
    const offset = (page - 1) * limit // page 1 -> skip 0, page 2 -> skip `limit` rows, ...
    const { staff, total } = await staffRepository.findAllStaff(limit, offset) // one page + total count

    return {
      data: staff, // the records of this page
      pagination: {
        totalRecords: total, // total number of staff
        currentPage: page, // the page that was requested
        totalPages: Math.ceil(total / limit), // e.g. 25 records / 10 per page = 2.5 -> 3 pages
        limit, // records per page (same as limit: limit)
      },
    }
  },

  // GET /api/staff/:id
  async getById(value: unknown): Promise<StaffMember> {
    const member = await staffRepository.findStaffById(parseId(value, 'Staff')) // "5" -> 5, or 400 if not a positive integer
    if (!member) { // undefined = no row with this id
      throw HttpError.notFound('Staff member') // -> 404 "Staff member not found"
    }
    return member // found -> return it
  },

  // POST /api/staff
  async create(input: unknown): Promise<StaffMember> {
    const data = validateCreate(input) // validate the body (400 if invalid)
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS) // NEVER store the plain password

    const member = await staffRepository.createStaff({ // insert "User" + Staff in one transaction
      email: data.email,
      passwordHash, // the hash, not the password
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      position: data.position,
    })
    if (!member) { // should not happen, but the type allows undefined
      throw new HttpError(500, 'Staff member could not be created')
    }
    return member // the created staff member (duplicate email/phone was already turned into 409 by the error handler)
  },

  // PUT /api/staff/:id
  async update(value: unknown, input: unknown): Promise<StaffMember> {
    const id = parseId(value, 'Staff') // validate the id from the URL
    const changes = validateUpdate(input) // validate the body
    const existing = await this.getById(value) // load the current data (404 if missing) - we need its position below

    // Business rule: the system must always keep at least one admin.
    const isDemotingAnAdmin =
      existing.position === 'admin' && changes.position !== undefined && changes.position !== 'admin' // admin -> something else?
    if (isDemotingAnAdmin && (await staffRepository.countAdmins()) <= 1) { // ...and it's the only admin left?
      throw HttpError.badRequest('Cannot change the position of the last admin') // -> 400
    }

    await staffRepository.updateStaff(id, changes) // run the UPDATE
    return this.getById(value) // return the fresh data so the client sees the result
  },

  // DELETE /api/staff/:id
  async delete(value: unknown): Promise<void> {
    const id = parseId(value, 'Staff') // validate the id
    const existing = await this.getById(value) // 404 if missing; we need its position below

    // Same rule: never delete the last admin.
    if (existing.position === 'admin' && (await staffRepository.countAdmins()) <= 1) { // deleting the only admin?
      throw HttpError.badRequest('Cannot delete the last admin') // -> 400
    }

    await staffRepository.deleteStaff(id) // delete the "User" -> CASCADE deletes the Staff row
  },
}
