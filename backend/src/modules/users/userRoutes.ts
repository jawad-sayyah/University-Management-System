// Match HTTP methods and paths to controller functions

import { Router } from 'express'
import {userController } from './userController.js'
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';
export const userRoutes: Router = Router()

userRoutes.get('/', authenticate, authorizeAdmin, userController.list)
userRoutes.get('/:id', authenticate, userController.get)
userRoutes.post('/', authenticate, userController.create)
userRoutes.put('/:id', authenticate, userController.update)
userRoutes.delete('/:id', authenticate, authorizeAdmin, userController.delete)
