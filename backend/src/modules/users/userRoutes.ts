// Match HTTP methods and paths to controller functions

import { Router } from 'express'
import {userController } from './userController.js'

export const userRoutes: Router = Router()

userRoutes.get('/', userController.list)
userRoutes.get('/:id', userController.get)
userRoutes.post('/', userController.create)
userRoutes.put('/:id', userController.update)
userRoutes.delete('/:id', userController.delete)
