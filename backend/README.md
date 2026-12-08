# \# University Management System – REST API

# 

# A RESTful API for managing university operations, including users, students, instructors, staff, courses, sessions, enrollments, and payments.

# 

# The backend is built with \*\*Node.js, Express.js, TypeScript, and PostgreSQL\*\*, with JWT-based authentication, role-based access control, input validation, and centralized error handling.

# 

# \## 1. Technologies Used

# 

# \### Core Technologies

# 

# \- Node.js

# \- Express.js 5

# \- TypeScript

# \- PostgreSQL

# \- SQL

# \- Docker Compose

# 

# \### Dependencies

# 

# | Package | Purpose |

# |---|---|

# | Express | REST API development |

# | pg | PostgreSQL database connection |

# | bcrypt | Password hashing |

# | jsonwebtoken | JWT generation and verification |

# | cookie-parser | Cookie handling |

# | cors | Cross-origin resource sharing |

# | dotenv | Environment variable management |

# | Zod | Request data validation |

# | Helmet | HTTP security headers |

# | express-rate-limit | Request rate limiting |

# | swagger-jsdoc | OpenAPI specification generation |

# | swagger-ui-express | Swagger documentation interface |

# 

# \### Development Dependencies

# 

# \- TypeScript

# \- tsx

# \- Vitest

# \- Supertest

# 

# \## 2. Database Structure

# 

# The application uses PostgreSQL and contains eight main tables:

# 

# | Table | Description |

# |---|---|

# | User | Stores user accounts and authentication information |

# | Student | Stores student information |

# | Instructor | Stores instructor information |

# | Staff | Stores university staff information |

# | Course | Stores course information |

# | Session | Stores course sessions |

# | Enrollment | Stores student enrollments |

# | Payments | Stores payment information |

# 

# \### Database Relationships

# 

# \- Each Student, Instructor, and Staff record is associated with a User account.

# \- Each Session is associated with a Course and an Instructor.

# \- Each Enrollment is associated with a Student and a Session.

# \- Each Payment is associated with an Enrollment and a Staff member.

# 

# \### Automatic Database Initialization

# 

# Database tables are created automatically when the server starts.

# 

# The `initializeDatabase()` function executes the SQL `CREATE TABLE IF NOT EXISTS` statements in dependency order, ensuring that referenced tables are created before dependent tables.

# 

# No manual table creation is required for the initial setup.

# 

# \## 3. Project Architecture

# 

# The project follows a modular architecture, separating application responsibilities into distinct layers.

# 

# ```text

# backend/

# ├── scripts/

# ├── src/

# │   ├── config/

# │   │   └── swagger.ts

# │   ├── db/

# │   │   └── database.ts

# │   ├── dto/

# │   ├── enums/

# │   ├── errors/

# │   ├── middleware/

# │   ├── modules/

# │   │   ├── course/

# │   │   ├── enrollments/

# │   │   ├── instructors/

# │   │   ├── payments/

# │   │   ├── session/

# │   │   ├── staff/

# │   │   ├── students/

# │   │   └── users/

# │   ├── ums/

# │   ├── utils/

# │   ├── app.ts

# │   └── server.ts

# ├── .env

# ├── .env.example

# ├── compose.yaml

# ├── package.json

# ├── package-lock.json

# ├── tsconfig.json

# ├── University\_Management\_System.postman\_collection.json

# └── README.md

# ```

# 

# \### Architecture Layers

# 

# Each main resource module follows this structure:

# 

# | Layer | Responsibility |

# |---|---|

# | Routes | Defines HTTP methods and API paths |

# | Controller | Handles incoming requests and outgoing responses |

# | Service | Contains application logic and business rules |

# | Repository | Handles database queries and operations |

# 

# Other important components:

# 

# \- `app.ts`: Configures the Express application, middleware, and routes.

# \- `server.ts`: Initializes the database and starts the HTTP server.

# \- `db/database.ts`: Configures the PostgreSQL connection and creates database tables.

# \- `middleware/`: Contains authentication, authorization, and error-handling middleware.

# \- `utils/`: Contains reusable validation schemas and utilities.

# \- `errors/`: Contains custom HTTP error handling.

# 

# \## 4. Installation and Setup

# 

# \### Prerequisites

# 

# Make sure the following tools are installed:

# 

# \- Node.js

# \- npm

# \- Docker Desktop

# \- Git

# 

# \### Clone the Repository

# 

# ```bash

# git clone https://github.com/jawad-sayyah/University-Management-System.git

# ```

# 

# Navigate to the backend directory:

# 

# ```bash

# cd "University Management System/backend"

# ```

# 

# \### Install Dependencies

# 

# ```bash

# npm install

# ```

# 

# \### Configure Environment Variables

# 

# Create your local environment file from the example:

# 

# \*\*Git Bash:\*\*

# 

# ```bash

# cp .env.example .env

# ```

# 

# \*\*PowerShell:\*\*

# 

# ```powershell

# Copy-Item .env.example .env

# ```

# 

# Open `.env` and configure the required values.

# 

# Never commit real passwords, database credentials, or JWT secrets to the repository.

# 

# \## 5. Environment Variables

# 

# The application uses environment variables to configure the server, database connection, and authentication.

# 

# | Variable | Description |

# |---|---|

# | `PORT` | Port used by the Express server |

# | `NODE\_ENV` | Application environment |

# | `CORS\_ORIGIN` | Allowed frontend origin |

# | `POSTGRES\_USER` | PostgreSQL username |

# | `POSTGRES\_PASSWORD` | PostgreSQL password |

# | `POSTGRES\_DB` | PostgreSQL database name |

# | `POSTGRES\_PORT` | Host port exposed by the PostgreSQL container |

# | `DATABASE\_URL` | PostgreSQL connection string used by the backend |

# | `JWT\_SECRET` | Secret key used to sign and verify JWTs |

# | `JWT\_EXPIRES\_IN` | JWT expiration duration |

# | `BCRYPT\_SALT\_ROUNDS` | Number of salt rounds used by bcrypt |

# 

# \### Example Configuration

# 

# ```env

# PORT=3000

# NODE\_ENV=development

# CORS\_ORIGIN=http://localhost:5173

# 

# POSTGRES\_USER=your\_username

# POSTGRES\_PASSWORD=your\_password

# POSTGRES\_DB=university\_db

# POSTGRES\_PORT=5433

# 

# DATABASE\_URL=postgresql://your\_username:your\_password@localhost:5433/university\_db

# 

# JWT\_SECRET=your\_secret\_key

# JWT\_EXPIRES\_IN=1h

# BCRYPT\_SALT\_ROUNDS=10

# ```

# 

# Use your own secure credentials in `.env`.

# 

# \## 6. Database Setup with Docker

# 

# Docker Compose is used to run \*\*PostgreSQL only\*\*.

# 

# The Express application runs locally on Windows and connects to the PostgreSQL container through the exposed host port.

# 

# \### Start PostgreSQL

# 

# From the backend directory, run:

# 

# ```bash

# docker compose up -d

# ```

# 

# \### Check Container Status

# 

# ```bash

# docker compose ps

# ```

# 

# \### View Database Logs

# 

# ```bash

# docker compose logs -f db

# ```

# 

# \### Stop PostgreSQL

# 

# ```bash

# docker compose down

# ```

# 

# The PostgreSQL data is stored in a Docker volume named `pgdata`, so stopping the container does not normally delete the database data.

# 

# \*\*Warning:\*\* `docker compose down -v` removes the associated volume and deletes the stored database data.

# 

# \### Database Connection

# 

# The PostgreSQL container uses port `5432` internally and exposes port `5433` on the host by default through the project configuration.

# 

# The backend connects using `DATABASE\_URL`, for example:

# 

# ```text

# postgresql://your\_username:your\_password@localhost:5433/your\_database

# ```

# 

# \## 7. Running the Application

# 

# Make sure PostgreSQL is running and your `.env` file is configured.

# 

# \### Development Mode

# 

# ```bash

# npm run dev

# ```

# 

# The application starts using `tsx watch`.

# 

# Default local server address:

# 

# ```text

# http://localhost:3000

# ```

# 

# \### TypeScript Type Checking

# 

# ```bash

# npm run typecheck

# ```

# 

# This runs the TypeScript compiler without generating output files.

# 

# \### Health Check

# 

# ```http

# GET /api/health

# ```

# 

# Example response:

# 

# ```json

# {

# &#x20; "success": true,

# &#x20; "message": "API is running"

# }

# ```

# 

# \## 8. API Endpoints

# 

# The API provides CRUD operations for the main university resources.

# 

# \### Authentication

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | POST | `/api/auth/register` | Register a new user |

# | POST | `/api/auth/login` | Authenticate a user |

# | POST | `/api/auth/logout` | Log out the current user |

# | GET | `/api/auth/me` | Get the current authenticated user |

# 

# \### Courses

# 

# Base path: `/api/courses`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/courses` | Retrieve all courses |

# | GET | `/api/courses/:id` | Retrieve a course by ID |

# | POST | `/api/courses` | Create a course |

# | PUT | `/api/courses/:id` | Update a course |

# | DELETE | `/api/courses/:id` | Delete a course |

# 

# \### Sessions

# 

# Base path: `/api/sessions`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/sessions` | Retrieve all sessions |

# | GET | `/api/sessions/:id` | Retrieve a session by ID |

# | POST | `/api/sessions` | Create a session |

# | PUT | `/api/sessions/:id` | Update a session |

# | DELETE | `/api/sessions/:id` | Delete a session |

# 

# \### Students

# 

# Base path: `/api/students`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/students` | Retrieve all students |

# | GET | `/api/students/:id` | Retrieve a student by ID |

# | POST | `/api/students` | Create a student |

# | PUT | `/api/students/:id` | Update a student |

# | DELETE | `/api/students/:id` | Delete a student |

# 

# \### Instructors

# 

# Base path: `/api/instructors`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/instructors` | Retrieve all instructors |

# | GET | `/api/instructors/:id` | Retrieve an instructor by ID |

# | POST | `/api/instructors` | Create an instructor |

# | PUT | `/api/instructors/:id` | Update an instructor |

# | DELETE | `/api/instructors/:id` | Delete an instructor |

# 

# \### Staff

# 

# Base path: `/api/staff`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/staff` | Retrieve all staff members |

# | GET | `/api/staff/:id` | Retrieve a staff member by ID |

# | POST | `/api/staff` | Create a staff member |

# | PUT | `/api/staff/:id` | Update a staff member |

# | DELETE | `/api/staff/:id` | Delete a staff member |

# 

# \### Enrollments

# 

# Base path: `/api/enrollments`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/enrollments` | Retrieve all enrollments |

# | GET | `/api/enrollments/:id` | Retrieve an enrollment by ID |

# | POST | `/api/enrollments` | Create an enrollment |

# | PUT | `/api/enrollments/:id` | Update an enrollment |

# | DELETE | `/api/enrollments/:id` | Delete an enrollment |

# 

# \### Payments

# 

# Base path: `/api/payments`

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/payments` | Retrieve all payments |

# | GET | `/api/payments/:id` | Retrieve a payment by ID |

# | POST | `/api/payments` | Create a payment |

# | PUT | `/api/payments/:id` | Update a payment |

# | DELETE | `/api/payments/:id` | Delete a payment |

# 

# \## 9. Authentication and Security

# 

# The application implements JWT-based authentication.

# 

# Authentication features include:

# 

# \- User registration and login.

# \- JWT-based authentication.

# \- HttpOnly cookie handling.

# \- Password hashing using bcrypt.

# \- Token expiration.

# \- Authentication middleware for protected routes.

# \- Authorization middleware for role-based access control.

# 

# \### User Roles

# 

# The system defines the following user roles:

# 

# \- `student`

# \- `instructor`

# \- `staff`

# 

# Staff members also have position values:

# 

# \- `admin`

# \- `registrar`

# \- `accountant`

# 

# Role-based authorization is handled through dedicated middleware.

# 

# \### Security Middleware

# 

# The application uses:

# 

# \- Helmet for HTTP security headers.

# \- CORS configuration for allowed origins.

# \- Express Rate Limit for request rate limiting.

# \- Bcrypt for password hashing.

# \- JWT for authentication.

# 

# \## 10. Input Validation

# 

# The project uses \*\*Zod\*\* to validate incoming request data.

# 

# Validation is applied to request inputs to help ensure that the API receives data matching the expected schemas.

# 

# Reusable validation schemas are maintained in the project utilities.

# 

# \## 11. Pagination

# 

# The API includes pagination support for listing resources.

# 

# Pagination query parameters are used to control the returned data and limit the number of records retrieved per request.

# 

# \## 12. Error Handling

# 

# The application uses centralized error handling.

# 

# The error-handling middleware is responsible for processing application errors and returning consistent JSON error responses.

# 

# The application also includes a not-found handler for requests that do not match registered routes.

# 

# \## 13. API Documentation with Swagger

# 

# Swagger UI is integrated into the Express application using:

# 

# \- `swagger-jsdoc`

# \- `swagger-ui-express`

# 

# The OpenAPI specification is configured in:

# 

# ```text

# src/config/swagger.ts

# ```

# 

# \### Access Swagger UI

# 

# After starting the application, open:

# 

# ```text

# http://localhost:3000/api-docs

# ```

# 

# The Swagger interface provides a browser-based location for viewing the API documentation.

# 

# OpenAPI documentation comments should be maintained alongside the relevant route files to describe each endpoint, its parameters, request bodies, and responses.

# 

# \## 14. API Testing with Postman

# 

# A Postman collection is included in the backend directory:

# 

# ```text

# University\_Management\_System.postman\_collection.json

# ```

# 

# The collection includes requests for:

# 

# \- Authentication.

# \- Course CRUD operations.

# \- Session CRUD operations.

# \- Student CRUD operations.

# \- Instructor CRUD operations.

# \- Staff CRUD operations.

# \- Enrollment CRUD operations.

# \- Payment CRUD operations.

# 

# Import the JSON collection into Postman to access and execute the API requests.

# 

# \## 15. Available npm Scripts

# 

# | Command | Description |

# |---|---|

# | `npm run dev` | Starts the development server with automatic reload |

# | `npm run typecheck` | Runs TypeScript type checking |

# 

# \## 16. Future Improvements

# 

# Potential future improvements include:

# 

# \- Expanding and maintaining OpenAPI documentation for all endpoints.

# \- Adding automated API tests.

# \- Improving API documentation with detailed request and response examples.

# \- Adding additional monitoring and logging capabilities.

# 

# \## 17. Author

# 

# Project Repository: \[University Management System](https://github.com/jawad-sayyah/University-Management-System)

# 

# \---

# 

# \*University Management System – Backend REST API\*

