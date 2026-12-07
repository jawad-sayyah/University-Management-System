import type { Request, Response } from 'express'
import { paymentService } from './paymentService.js'

// GET /api/payments?page=1&limit=10
export async function listPayments(req: Request, res: Response) {
  const result = await paymentService.getAll(req.query)
  res.status(200).json({ success: true, ...result })
}

// GET /api/payments/:id
export async function getPaymentById(req: Request, res: Response) {
  const payment = await paymentService.getById(req.params.id)
  res.status(200).json({ success: true, data: payment })
}

// POST /api/payments
export async function createPayment(req: Request, res: Response) {
  const payment = await paymentService.create(req.body)
  res.status(201).json({ success: true, message: 'Payment recorded', data: payment })
}

// PUT /api/payments/:id
export async function updatePayment(req: Request, res: Response) {
  const payment = await paymentService.update(req.params.id, req.body)
  res.status(200).json({ success: true, message: 'Payment updated', data: payment })
}

// DELETE /api/payments/:id
export async function deletePayment(req: Request, res: Response) {
  await paymentService.delete(req.params.id)
  res.status(204).send()
}
