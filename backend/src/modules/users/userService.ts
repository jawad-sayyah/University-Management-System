// Validate data and enforce application rules

import { z } from 'zod'
import { HttpError } from '../../errors/httpError.js'
import { userRepository } from './userRepository.js'
import type { UserInput, UserRow } from './userRepository.js'

// Schema to validate user payload and enforce rules
const userSchema = z.object({
  email: z
    .string({error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Email must be a valid email address.')
    .max(255, 'Email must not exceed 255 characters.'),

  password: z
    .string({error: 'Password is required.' })
    .min(8, 'Password must contain at least 8 characters.')
    .max(128, 'Password must contain at most 128 characters.')
    .regex(/[A-Z]/, 'Password must include an uppercase letter.')
    .regex(/[a-z]/, 'Password must include a lowercase letter.')
    .regex(/\d/, 'Password must include a number.')
    .regex(/[^A-Za-z0-9]/, 'Password must include a special character.'),

  role: z.enum(['user', 'admin', 'staff'], {
    error: () => 'Role must be either "user", "admin", or "staff".',
  }),
})

// Validates and converts a route/query ID parameter into a positive safe integer
function parseId(value: string | string[]): number {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'User id must be a positive integer.')
  }

  const id = Number(value)

  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'User id must be a positive integer.')
  }

  return id
}

// Validates untrusted request input using Zod and returns a UserInput payload
function validateUser(input: unknown): UserInput {
  const result = userSchema.safeParse(input)

  if (!result.success) {
    const message = result.error.issues[0]?.message ?? 'Invalid user input.'
    throw new HttpError(400, message)
  }

  return result.data
}

// Service layer encapsulating User CRUD operations, validation, and 404 handling
export const userService = {
  // Retrieve all User records from the repository
  async getAll(): Promise<UserRow[]> {
    return userRepository.findAll()
  },

  // Retrieve a single User by ID, throwing 404 if it does not exist
  async getById(value: string | string[]): Promise<UserRow> {
    const user = await userRepository.findById(parseId(value))

    if (!user) {
      throw new HttpError(404, 'User not found.')
    }

    return user
  },

  // Validate incoming data and create a new User record
  async create(input: unknown): Promise<UserRow | null> {
    if (!input) {
      throw new HttpError(400, 'Missing user input.')
    }
    return userRepository.create(validateUser(input))
  },

  // Validate ID and payload, update the record, and throw 404 if no matching record exists
  async update(
    value: string | string[],
    input: unknown,
  ): Promise<UserRow | null> {
    const id = parseId(value)
    const user = validateUser(input)
    const updatedUser = await userRepository.update(id, user)

    if (!updatedUser) {
      throw new HttpError(404, 'User not found.')
    }

    return updatedUser
  },

  // Delete a User record by ID; repository returns truthy/falsy to indicate whether a row was deleted
  async delete(value: string | string[]): Promise<void> {
    if (!(await userRepository.delete(parseId(value)))) {
      throw new HttpError(404, 'User not found.')
    }
  },
}