// ROUTES = which URL + HTTP method calls which controller function.

import { Router } from 'express' // Router = a "mini app" that holds only the staff URLs
import * as staffController from './staffController.js' // all controller functions, used as staffController.xxx

// Mounted at /api/staff in app.ts, so '/' = /api/staff and '/:id' = /api/staff/:id
export const staffRoutes = Router() // create the router

staffRoutes.post('/', staffController.createStaff) // POST   /api/staff      -> create
staffRoutes.get('/', staffController.listStaff) // GET    /api/staff      -> list (paginated)
staffRoutes.get('/:id', staffController.getStaffById) // GET    /api/staff/5    -> one staff member (:id = 5)
staffRoutes.put('/:id', staffController.updateStaff) // PUT    /api/staff/5    -> update
staffRoutes.delete('/:id', staffController.deleteStaff) // DELETE /api/staff/5    -> delete

