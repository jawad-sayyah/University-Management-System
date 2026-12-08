
import swaggerJsdoc from 'swagger-jsdoc'

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'University Management System API',
      version: '1.0.0',
      description: 'REST API documentation for the University Management System',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server',
      },
    ],
  },
  apis: ['./src/modules/**/*.ts'],
}

export const swaggerSpec = swaggerJsdoc(swaggerOptions)
