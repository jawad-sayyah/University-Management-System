// CONTROLLER = HTTP in / HTTP out. It passes the raw request data to the service and sends the response.
// No try/catch: Express 5 sends any thrown error to the central error handler automatically.

import type { Request, Response } from 'express' // TypeScript types for the request and response objects
import { staffService } from './staffService.js' // validation + business logic

// GET /api/staff?page=1&limit=10
export async function listStaff(req: Request, res: Response) {
  const result = await staffService.getAll(req.query) // req.query = { page: "1", limit: "10" } (strings, validated in the service)
  res.status(200).json({ success: true, ...result }) // 200 OK; ...result copies `data` and `pagination` into the response
}

// GET /api/staff/:id
export async function getStaffById(req: Request, res: Response) {
  const member = await staffService.getById(req.params.id) // req.params.id = the ":id" part of the URL, as a string
  res.status(200).json({ success: true, data: member }) // 200 OK + the staff member
}

// POST /api/staff
export async function createStaff(req: Request, res: Response) {
  const member = await staffService.create(req.body) // req.body = the JSON sent by the client (parsed by express.json())
  res.status(201).json({ success: true, message: 'Staff member created', data: member }) // 201 = Created
}

// PUT /api/staff/:id
export async function updateStaff(req: Request, res: Response) {
  const member = await staffService.update(req.params.id, req.body) // which staff + what to change
  res.status(200).json({ success: true, message: 'Staff member updated', data: member }) // 200 OK + updated data
}

// DELETE /api/staff/:id
export async function deleteStaff(req: Request, res: Response) {
  await staffService.delete(req.params.id) // nothing to return
  res.status(204).send() // 204 = No Content: success with an empty body
}
