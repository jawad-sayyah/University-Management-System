import type { Request, Response } from 'express'
import { staffService } from './staffService.js'

// GET /api/staff?page=1&limit=10
export async function listStaff(req: Request, res: Response) {
  const result = await staffService.getAll(req.query)
  res.status(200).json({ success: true, ...result })
}

// GET /api/staff/:id
export async function getStaffById(req: Request, res: Response) {
  const member = await staffService.getById(req.params.id)
  res.status(200).json({ success: true, data: member })
}

// POST /api/staff
export async function createStaff(req: Request, res: Response) {
  const member = await staffService.create(req.body)
  res.status(201).json({ success: true, message: 'Staff member created', data: member })
}

// PUT /api/staff/:id
export async function updateStaff(req: Request, res: Response) {
  const member = await staffService.update(req.params.id, req.body)
  res.status(200).json({ success: true, message: 'Staff member updated', data: member })
}

// DELETE /api/staff/:id
export async function deleteStaff(req: Request, res: Response) {
  await staffService.delete(req.params.id)
  res.status(204).send()
}
