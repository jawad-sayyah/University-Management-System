
import type { Request, Response } from 'express'
import { sessionService } from './sessionService.js'

// GET /api/sessions?page=1&limit=10
export async function listSessions(req: Request, res: Response) {
  const result = await sessionService.getAll(req.query)
  res.status(200).json({ success: true, ...result })
}

// GET /api/sessions/:id
export async function getSessionById(req: Request, res: Response) {
  const session = await sessionService.getById(req.params.id)
  res.status(200).json({ success: true, data: session })
}

// POST /api/sessions
export async function createSession(req: Request, res: Response) {
  const session = await sessionService.create(req.body)
  res.status(201).json({
    success: true,
    message: 'Session created',
    data: session,
  })
}

// PUT /api/sessions/:id
export async function updateSession(req: Request, res: Response) {
  const session = await sessionService.update(req.params.id, req.body)
  res.status(200).json({
    success: true,
    message: 'Session updated',
    data: session,
  })
}

// DELETE /api/sessions/:id
export async function deleteSession(req: Request, res: Response) {
  await sessionService.delete(req.params.id)
  res.status(204).send()
}
