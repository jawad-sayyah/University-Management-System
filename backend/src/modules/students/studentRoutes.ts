// Match HTTP methods and paths to controller functions

import { Router } from 'express'
import {studentController } from './studentController.js'

export const studentRoutes: Router = Router()

studentRoutes.get('/', studentController.list)
studentRoutes.get('/:id', studentController.get)
studentRoutes.post('/', studentController.create)
studentRoutes.put('/:id', studentController.update)
studentRoutes.delete('/:id', studentController.delete)
