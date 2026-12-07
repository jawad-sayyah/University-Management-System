// CONTROLLER = HTTP in / HTTP out. Passes raw request data to the service, sends the response.
// No try/catch: Express 5 sends thrown errors to the central error handler.

import type { Request, Response } from 'express' // types for req and res
import { paymentService } from './paymentService.js' // validation + business logic

// GET /api/payments?page=1&limit=10
export async function listPayments(req: Request, res: Response) {
  const result = await paymentService.getAll(req.query) // query string, validated in the service
  res.status(200).json({ success: true, ...result }) // 200 + data + pagination
}

// GET /api/payments/:id
export async function getPaymentById(req: Request, res: Response) {
  const payment = await paymentService.getById(req.params.id) // ":id" from the URL (string)
  res.status(200).json({ success: true, data: payment }) // 200 + the payment
}

// POST /api/payments
export async function createPayment(req: Request, res: Response) {
  const payment = await paymentService.create(req.body) // JSON body
  res.status(201).json({ success: true, message: 'Payment recorded', data: payment }) // 201 Created
}

// PUT /api/payments/:id
export async function updatePayment(req: Request, res: Response) {
  const payment = await paymentService.update(req.params.id, req.body) // which payment + what to change
  res.status(200).json({ success: true, message: 'Payment updated', data: payment }) // 200 + updated payment
}

// DELETE /api/payments/:id
export async function deletePayment(req: Request, res: Response) {
  await paymentService.delete(req.params.id) // delete (404 if missing)
  res.status(204).send() // 204 No Content
}
