
import { Router } from 'express'
import * as sessionController from './sessionController.js'
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';
export const sessionRoutes = Router()

sessionRoutes.post('/',authenticate, authorizeAdmin, sessionController.createSession) // create
sessionRoutes.get('/', authenticate, sessionController.listSessions) // get all
sessionRoutes.get('/:id', authenticate, sessionController.getSessionById) // get one
sessionRoutes.put('/:id', authenticate, sessionController.updateSession) // update
sessionRoutes.delete('/:id', authenticate,authorizeAdmin, sessionController.deleteSession) // delete


