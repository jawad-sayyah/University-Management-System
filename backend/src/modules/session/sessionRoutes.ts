
import { Router } from 'express'
import * as sessionController from './sessionController.js'

export const sessionRoutes = Router()

sessionRoutes.post('/', sessionController.createSession) // create
sessionRoutes.get('/', sessionController.listSessions) // get all
sessionRoutes.get('/:id', sessionController.getSessionById) // get one
sessionRoutes.put('/:id', sessionController.updateSession) // update
sessionRoutes.delete('/:id', sessionController.deleteSession) // delete


