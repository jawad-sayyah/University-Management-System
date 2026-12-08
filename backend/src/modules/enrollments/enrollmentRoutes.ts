// Match HTTP methods and paths to controller functions

import { Router } from 'express'
import {enrollmentController } from './enrollmentController.js'
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';

export const enrollmentRoutes: Router = Router()
    
enrollmentRoutes.get('/',authenticate, authorizeAdmin, enrollmentController.list)
enrollmentRoutes.get('/:id', authenticate, enrollmentController.get)
enrollmentRoutes.post('/', authenticate, enrollmentController.create)
enrollmentRoutes.put('/:id', authenticate, enrollmentController.update)
enrollmentRoutes.delete('/:id', authenticate,authorizeAdmin, enrollmentController.delete)
