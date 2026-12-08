import { Router } from 'express'
import * as instructorController from './instructorController.js'
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';

// A Router is a "mini app" holding only the instructor URLs.
// app.ts mounts it at /api/instructors, so '/' here means /api/instructors
// and '/:id' means /api/instructors/:id.
export const instructorRoutes = Router()

instructorRoutes.post('/',authenticate,authorizeAdmin, instructorController.createInstructor) // create
instructorRoutes.get('/', authenticate, instructorController.listInstructors) // get all (paginated)
instructorRoutes.get('/:id', authenticate, instructorController.getInstructorById) // get one
instructorRoutes.put('/:id', authenticate, instructorController.updateInstructor) // update
instructorRoutes.delete('/:id', authenticate,authorizeAdmin, instructorController.deleteInstructor) // delete
