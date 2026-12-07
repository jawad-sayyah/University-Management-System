import { Router } from 'express'
import * as paymentController from './paymentController.js'

// Mounted at /api/payments in app.ts
export const paymentRoutes = Router()

paymentRoutes.post('/', paymentController.createPayment)
paymentRoutes.get('/', paymentController.listPayments)
paymentRoutes.get('/:id', paymentController.getPaymentById)
paymentRoutes.put('/:id', paymentController.updatePayment)
paymentRoutes.delete('/:id', paymentController.deletePayment)

// Later (with auth): only admin/accountant should record or change payments, e.g.
// paymentRoutes.post('/', authenticate, authorize('admin', 'accountant'), paymentController.createPayment)
