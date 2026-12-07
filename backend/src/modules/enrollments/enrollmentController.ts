// Read request parameters/body and form HTTP responses

import { enrollmentService } from './enrollmentService'
import type { Request, Response } from 'express'

export const enrollmentController = {
  async list(_req: Request, res: Response): Promise<void> {
    res.json({ data: await enrollmentService.getAll() })
  },

  async get(req: Request, res: Response): Promise<void> {
    res.json({ data: await enrollmentService.getById(req.params.id) })
  },

  async create(req: Request, res: Response): Promise<void> {
    const user = await enrollmentService.create(req.body)
    res
      .location(`/api/enrollments/${user.enrollmentId}`)
      .status(201)
      .json({ data: user })
  },

  async update(req: Request, res: Response): Promise<void> {
    res.json({
      data: await enrollmentService.update(req.params.id, req.body),
    })
  },

  async delete(req: Request, res: Response): Promise<void> {
    await enrollmentService.delete(req.params.id)
    res.status(204).end()
  },
}
