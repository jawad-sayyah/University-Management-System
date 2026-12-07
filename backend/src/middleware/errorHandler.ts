import type { NextFunction, Request, Response } from 'express'
import pg from 'pg'
import { ZodError } from 'zod'
import { HttpError } from '../errors/httpError.js'

// Every error response in the API has the SAME shape:
// { "success": false, "error": { "code": "NOT_FOUND", "message": "Instructor not found", "details": ... } }

// Friendly messages for the named constraints in database.ts
const constraintMessages: Record<string, string> = {
  uq_user_email: 'Email is already registered',
  uq_instructor_phone: 'Phone number is already used by another instructor',
  uq_staff_phone: 'Phone number is already used by another staff member',
  uq_student_phone: 'Phone number is already used by another student',
  uq_course_course_code: 'Course code already exists',
  uq_enrollment_student_id_session_id: 'Student is already enrolled in this session',
  chk_payments_amount: 'Amount must be greater than 0',
  chk_payments_payment_status: "payment_status must be 'pending', 'paid' or 'cancelled'",
}

const statusCodeNames: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
}

function sendError(res: Response, status: number, code: string, message: string, details?: unknown) {
  res.status(status).json({
    success: false,
    error: { code, message, ...(details !== undefined ? { details } : {}) },
  })
}

// 404 for URLs that match no route. Registered in app.ts AFTER all routes.
export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`))
}

// Express recognises an error handler because it has FOUR parameters (err, req, res, next).
// Registered LAST in app.ts. Every thrown error in the app ends up here.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // 1. Errors we threw on purpose (HttpError.notFound, HttpError.conflict, ...)
  if (err instanceof HttpError) {
    return sendError(res, err.statusCode, statusCodeNames[err.statusCode] ?? 'ERROR', err.message)
  }

  // 2. Validation errors from schema.parse(...) in the controllers
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
    return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid request data', details)
  }

  // 3. Errors from PostgreSQL (identified by their SQLSTATE code)
  if (err instanceof pg.DatabaseError) {
    const friendly = err.constraint ? constraintMessages[err.constraint] : undefined
    switch (err.code) {
      case '23505': // unique_violation
        return sendError(res, 409, 'DUPLICATE_RESOURCE', friendly ?? 'Resource already exists')
      case '23503': // foreign_key_violation
        return sendError(res, 409, 'FOREIGN_KEY_VIOLATION', friendly ?? 'Referenced resource does not exist or is still in use')
      case '23514': // check_violation
        return sendError(res, 400, 'CONSTRAINT_VIOLATION', friendly ?? 'A value breaks a database rule')
      case '22P02': // invalid_text_representation
      case '22007': // invalid_datetime_format
      case '22008': // datetime_field_overflow
        return sendError(res, 400, 'INVALID_VALUE', 'One of the values has an invalid format')
    }
  }

  // 4. Broken JSON in the request body (thrown by express.json())
  if (err instanceof SyntaxError && 'type' in err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Request body contains invalid JSON')
  }

  // 5. Anything else is a bug: log it for us, but never send internal details to the client.
  console.error(err)
  return sendError(res, 500, 'INTERNAL_SERVER_ERROR', 'Something went wrong')
}
