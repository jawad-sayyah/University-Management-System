import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { courseRoutes } from './modules/course/courseRoutes.js'
import { instructorRoutes } from './modules/instructors/instructorRoutes.js'
import { paymentRoutes } from './modules/payments/paymentRoutes.js'
import { sessionRoutes } from './modules/session/sessionRoutes.js'
import { staffRoutes } from './modules/staff/staffRoutes.js'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './config/swagger.js'


// app.ts BUILDS the Express app. server.ts STARTS it.
export const app = express()

// ---------- Global middleware (runs for every request, in this order) ----------
app.use(helmet()) // adds security-related HTTP headers
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true })) // lets the frontend call the API (with cookies)
app.use(express.json()) // parses JSON bodies into req.body

//---------- Swagger ----------

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// ---------- Routes ----------
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API is running' })
})

app.use('/api/instructors', instructorRoutes)
app.use('/api/staff', staffRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/sessions', sessionRoutes)

// ---------- Errors (must be LAST) ----------
app.use(notFoundHandler) // no route matched -> 404
app.use(errorHandler) // turns every error into the standard JSON response
