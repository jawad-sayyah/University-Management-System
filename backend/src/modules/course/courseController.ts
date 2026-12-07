
import type { Request, Response } from 'express'
import { courseService } from './courseService.js'

// GET /api/courses?page=1&limit=10
export async function listCourses(req: Request, res: Response) {
  const result = await courseService.getAll(req.query)
  res.status(200).json({ success: true, ...result })
}

// GET /api/courses/:id
export async function getCourseById(req: Request, res: Response) {
  const course = await courseService.getById(req.params.id)
  res.status(200).json({ success: true, data: course })
}

// POST /api/courses
export async function createCourse(req: Request, res: Response) {
  const course = await courseService.create(req.body)
  res.status(201).json({ success: true, message: 'Course created', data: course })
}

// PUT /api/courses/:id
export async function updateCourse(req: Request, res: Response) {
  const course = await courseService.update(req.params.id, req.body)
  res.status(200).json({ success: true, message: 'Course updated', data: course })
}

// DELETE /api/courses/:id
export async function deleteCourse(req: Request, res: Response) {
  await courseService.delete(req.params.id)
  res.status(204).send()
}
