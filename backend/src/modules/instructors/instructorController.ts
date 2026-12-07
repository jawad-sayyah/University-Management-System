import type { Request, Response } from 'express'
import { instructorService } from './instructorService.js'

// The controller only passes the raw request data to the service and sends the response.
// Validation happens in the service. Errors go to the central error handler (Express 5).

// GET /api/instructors?page=1&limit=10
export async function listInstructors(req: Request, res: Response) {
  const result = await instructorService.getAll(req.query)
  res.status(200).json({ success: true, ...result })
}

// GET /api/instructors/:id
export async function getInstructorById(req: Request, res: Response) {
  const instructor = await instructorService.getById(req.params.id)
  res.status(200).json({ success: true, data: instructor })
}

// POST /api/instructors
export async function createInstructor(req: Request, res: Response) {
  const instructor = await instructorService.create(req.body)
  res.status(201).json({ success: true, message: 'Instructor created', data: instructor })
}

// PUT /api/instructors/:id
export async function updateInstructor(req: Request, res: Response) {
  const instructor = await instructorService.update(req.params.id, req.body)
  res.status(200).json({ success: true, message: 'Instructor updated', data: instructor })
}

// DELETE /api/instructors/:id
export async function deleteInstructor(req: Request, res: Response) {
  await instructorService.delete(req.params.id)
  res.status(204).send()
}
