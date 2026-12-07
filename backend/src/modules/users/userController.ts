// Read request parameters/body and form HTTP responses

import { userService } from './userService.js'
import type { Request, Response } from 'express'

export const userController = {
  async list(_req: Request, res: Response): Promise<void> {
    res.json({ data: await userService.getAll() })
  },

  async get(req: Request, res: Response): Promise<void> {
    if (!req.params.id) {
      res.status(400).json({ error: 'Missing user ID parameter.' })
      return
    }
    res.json({ data: await userService.getById(req.params.id) })
  },

  async create(req: Request, res: Response): Promise<void> {
    const user = await userService.create(req.body)
    if (!user) {
      res.status(400).json({ error: 'Failed to create user.' })
      return
    }
    res
      .location(`/api/users/${user.userId}`)
      .status(201)
      .json({ data: user })
  },

  async update(req: Request, res: Response): Promise<void> {
    if (!req.params.id) {
      res.status(400).json({ error: 'Missing user ID parameter.' })
      return
    }
    res.json({
      data: await userService.update(req.params.id, req.body),
    })
  },

  async delete(req: Request, res: Response): Promise<void> {
    if (!req.params.id) {
      res.status(400).json({ error: 'Missing user ID parameter.' })
      return
    }
    await userService.delete(req.params.id)
    res.status(204).end()
  },
}
