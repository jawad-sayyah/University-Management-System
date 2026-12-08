// ROUTES = which URL + HTTP method calls which controller function.

import { Router } from 'express' // Router = a "mini app" that holds only the staff URLs
import * as staffController from './staffController.js' // all controller functions, used as staffController.xxx
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';
// Mounted at /api/staff in app.ts, so '/' = /api/staff and '/:id' = /api/staff/:id
export const staffRoutes = Router() // create the router

staffRoutes.post('/',authenticate,authorizeAdmin, staffController.createStaff) // POST   /api/staff      -> create
staffRoutes.get('/', authenticate, staffController.listStaff) // GET    /api/staff      -> list (paginated)
staffRoutes.get('/:id', authenticate, staffController.getStaffById) // GET    /api/staff/5    -> one staff member (:id = 5)
staffRoutes.put('/:id', authenticate, staffController.updateStaff) // PUT    /api/staff/5    -> update
staffRoutes.delete('/:id', authenticate,authorizeAdmin, staffController.deleteStaff) // DELETE /api/staff/5    -> delete

