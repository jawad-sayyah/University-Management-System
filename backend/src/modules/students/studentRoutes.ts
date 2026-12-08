// Match HTTP methods and paths to controller functions

import { Router } from 'express'
import {studentController } from './studentController.js'
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';
export const studentRoutes: Router = Router()

studentRoutes.get('/', authorizeAdmin,authenticate, studentController.list)
studentRoutes.get('/:id', authenticate, studentController.get)
studentRoutes.post('/', authenticate,  studentController.create)
studentRoutes.put('/:id', authenticate, studentController.update)
studentRoutes.delete('/:id', authenticate, authorizeAdmin, studentController.delete)
