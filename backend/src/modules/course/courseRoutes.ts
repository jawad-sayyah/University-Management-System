
import { Router } from 'express'
import * as courseController from './courseController.js'
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorize.js';

export const courseRoutes = Router()

courseRoutes.post('/', authenticate,authorizeAdmin, courseController.createCourse) // create
courseRoutes.get('/',authenticate, courseController.listCourses) // get all
courseRoutes.get('/:id',authenticate,  courseController.getCourseById) // get one
courseRoutes.put('/:id',authenticate, courseController.updateCourse) // update
courseRoutes.delete('/:id',authenticate, authorizeAdmin,courseController.deleteCourse) // delete