// Read request parameters/body and form HTTP responses

import { studentService } from './studentService.js'
import type { Request, Response } from 'express'

export const studentController = {
  async list(_req: Request, res: Response): Promise<void> {
    res.json({ data: await studentService.getAll() })
  },

  async get(req: Request, res: Response): Promise<void> {
    if (!req.params.id) {
      res.status(400).json({ error: 'Missing student ID parameter.' })
      return
    }
    res.json({ data: await studentService.getById(req.params.id) })
  },

  async create(req: Request, res: Response): Promise<void> {
    const student = await studentService.create(req.body)
    if (!student) {
      res.status(400).json({ error: 'Failed to create student.' })
      return
    }
    res
      .location(`/api/students/${student.studentId}`)
      .status(201)
      .json({ data: student })
  },

  async update(req: Request, res: Response): Promise<void> {
    if (!req.params.id) {
      res.status(400).json({ error: 'Missing student ID parameter.' })
      return
    }
    res.json({
      data: await studentService.update(req.params.id, req.body),
    })
  },

  async delete(req: Request, res: Response): Promise<void> {
    if (!req.params.id) {
      res.status(400).json({ error: 'Missing student ID parameter.' })
      return
    }
    await studentService.delete(req.params.id)
    res.status(204).end()
  },
}
