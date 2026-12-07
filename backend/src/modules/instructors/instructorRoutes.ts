import { Router } from 'express'
import * as instructorController from './instructorController.js'

// A Router is a "mini app" holding only the instructor URLs.
// app.ts mounts it at /api/instructors, so '/' here means /api/instructors
// and '/:id' means /api/instructors/:id.
export const instructorRoutes = Router()

instructorRoutes.post('/', instructorController.createInstructor) // create
instructorRoutes.get('/', instructorController.listInstructors) // get all (paginated)
instructorRoutes.get('/:id', instructorController.getInstructorById) // get one
instructorRoutes.put('/:id', instructorController.updateInstructor) // update
instructorRoutes.delete('/:id', instructorController.deleteInstructor) // delete

// Later, when the auth middleware exists, protection is added here, e.g.:
// instructorRoutes.post('/', authenticate, authorize('admin'), instructorController.createInstructor)
