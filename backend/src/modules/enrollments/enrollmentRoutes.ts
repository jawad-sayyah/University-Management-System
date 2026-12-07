// Match HTTP methods and paths to controller functions

import { Router } from 'express'
import {enrollmentController } from './enrollmentController.js'

export const enrollmentRoutes: Router = Router()
    
enrollmentRoutes.get('/', enrollmentController.list)
enrollmentRoutes.get('/:id', enrollmentController.get)
enrollmentRoutes.post('/', enrollmentController.create)
enrollmentRoutes.put('/:id', enrollmentController.update)
enrollmentRoutes.delete('/:id', enrollmentController.delete)
