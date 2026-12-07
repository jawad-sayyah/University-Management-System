import { Router } from 'express'
import * as staffController from './staffController.js'

// Mounted at /api/staff in app.ts
export const staffRoutes = Router()

staffRoutes.post('/', staffController.createStaff)
staffRoutes.get('/', staffController.listStaff)
staffRoutes.get('/:id', staffController.getStaffById)
staffRoutes.put('/:id', staffController.updateStaff)
staffRoutes.delete('/:id', staffController.deleteStaff)

// Later (with auth): only admins should manage staff, e.g.
// staffRoutes.post('/', authenticate, authorize('admin'), staffController.createStaff)
