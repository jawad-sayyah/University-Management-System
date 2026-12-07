
import { Router } from 'express'
import * as courseController from './courseController.js'

export const courseRoutes = Router()

courseRoutes.post('/', courseController.createCourse) // create
courseRoutes.get('/', courseController.listCourses) // get all 
courseRoutes.get('/:id', courseController.getCourseById) // get one
courseRoutes.put('/:id', courseController.updateCourse) // update
courseRoutes.delete('/:id', courseController.deleteCourse) // delete