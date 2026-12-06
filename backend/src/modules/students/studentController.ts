// Read request parameters/body and form HTTP responses

import { studentService } from './studentService.ts'
import type { Request, Response } from 'express'

export const studentController = {
  async list(_req: Request, res: Response): Promise<void> {
    res.json({ data: await studentService.getAll() })
  },

  async get(req: Request, res: Response): Promise<void> {
    res.json({ data: await studentService.getById(req.params.id) })
  },

  async create(req: Request, res: Response): Promise<void> {
    const user = await studentService.create(req.body)
    res
      .location(`/api/users/${user.userId}`)
      .status(201)
      .json({ data: user })
  },

  async update(req: Request, res: Response): Promise<void> {
    res.json({
      data: await studentService.update(req.params.id, req.body),
    })
  },

  async delete(req: Request, res: Response): Promise<void> {
    await studentService.delete(req.params.id)
    res.status(204).end()
  },
}
