// ROUTES = which URL + HTTP method calls which controller function.

import { Router } from 'express' // "mini app" for the payment URLs
import * as paymentController from './paymentController.js' // all controller functions
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';

// Mounted at /api/payments in app.ts, so '/' = /api/payments and '/:id' = /api/payments/:id
export const paymentRoutes = Router()

paymentRoutes.post('/',authenticate,authorizeAdmin, paymentController.createPayment) // POST   /api/payments     -> record a payment
paymentRoutes.get('/', authenticate, paymentController.listPayments) // GET    /api/payments     -> list (paginated)
paymentRoutes.get('/:id', authenticate, paymentController.getPaymentById) // GET    /api/payments/7   -> one payment
paymentRoutes.put('/:id', authenticate, paymentController.updatePayment) // PUT    /api/payments/7   -> correct amount/status/date
paymentRoutes.delete('/:id', authenticate,authorizeAdmin, paymentController.deletePayment) // DELETE /api/payments/7   -> delete

