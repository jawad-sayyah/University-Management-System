// Read request parameters/body and form HTTP responses

import { userService } from './userService.ts'
import type { Request, Response } from 'express'

export const userController = {
  async list(_req: Request, res: Response): Promise<void> {
    res.json({ data: await userService.getAll() })
  },

  async get(req: Request, res: Response): Promise<void> {
    res.json({ data: await userService.getById(req.params.id) })
  },

  async create(req: Request, res: Response): Promise<void> {
    const user = await userService.create(req.body)
    res
      .location(`/api/users/${user.userId}`)
      .status(201)
      .json({ data: user })
  },

  async update(req: Request, res: Response): Promise<void> {
    res.json({
      data: await userService.update(req.params.id, req.body),
    })
  },

  async delete(req: Request, res: Response): Promise<void> {
    await userService.delete(req.params.id)
    res.status(204).end()
  },
}
