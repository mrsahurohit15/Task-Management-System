# Task Management API

A comprehensive RESTful API for task management with user authentication, role-based access control, task management, real-time updates, and analytics.

## Features

### Core Features
- **User Authentication**: Register, login, logout with JWT tokens
- **Role-Based Access Control (RBAC)**: Admin, Manager, and User roles with different permissions
- **Task Management**: Full CRUD operations for tasks
- **Task Assignment**: Assign tasks to users within teams
- **Real-Time Updates**: WebSocket integration for live task updates
- **Analytics**: Task completion statistics and reporting
- **Security**: Rate limiting, password validation, token blacklisting
- **Caching**: Redis-based caching for improved performance
- **API Documentation**: Interactive OpenAPI (Swagger) documentation

### Advanced Features
- Search and filtering for tasks
- Pagination support
- Team management
- Task priority levels (low, medium, high, critical)
- Task status tracking (pending, in_progress, completed, overdue)
- Secure password hashing with bcrypt
- Input validation and sanitization

## Technology Stack

- **Runtime**: Node.js v22+
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io
- **Caching**: Redis (optional)
- **Documentation**: OpenAPI 3.0 / Swagger
- **Security**: Helmet, CORS, Express Rate Limit
- **Validation**: Express Validator

## Prerequisites

- Node.js v18 or higher
- npm or yarn
- Redis (optional, for caching)

## Installation

1. **Clone or navigate to the repository**
   ```bash
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Variables**

   The `.env` file is already configured:
   ```
   JWT_SECRET=your-secret-key-change-in-production
   JWT_EXPIRY=24h
   PORT=3000
   NODE_ENV=development
   REDIS_URL=redis://localhost:6379 (optional)
   ```

4. **Database Setup**

   The database schema has been automatically created with the following tables:
   - `users` - User accounts and credentials
   - `tasks` - Task information
   - `teams` - Team/group organization
   - `team_members` - Team membership junction table
   - `jwt_blacklist` - Invalidated tokens for logout

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`)

## API Documentation

Once the server is running, access the interactive API documentation at:

**Swagger UI**: `http://localhost:3000/api-docs`

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | User login | No |
| POST | `/api/auth/logout` | User logout | Yes |
| GET | `/api/auth/profile` | Get user profile | Yes |

### Tasks (`/api/tasks`)

| Method | Endpoint | Description | Authentication | Roles |
|--------|----------|-------------|----------------|-------|
| GET | `/api/tasks` | Get all tasks (with filters) | Yes | All |
| POST | `/api/tasks` | Create new task | Yes | All |
| GET | `/api/tasks/:id` | Get task by ID | Yes | All |
| PUT | `/api/tasks/:id` | Update task | Yes | All |
| DELETE | `/api/tasks/:id` | Delete task | Yes | Owner/Admin |
| POST | `/api/tasks/:id/assign` | Assign task to user | Yes | Admin/Manager |
| GET | `/api/tasks/analytics` | Get task analytics | Yes | All |

## Authentication Flow

1. **Register**: Create a new account with username, email, and password
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "username": "john_doe",
       "email": "john@example.com",
       "password": "Pass@1234"
     }'
   ```

2. **Login**: Authenticate and receive JWT token
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "john@example.com",
       "password": "Pass@1234"
     }'
   ```

3. **Use Token**: Include token in Authorization header for subsequent requests
   ```bash
   curl -X GET http://localhost:3000/api/auth/profile \
     -H "Authorization: Bearer <your-jwt-token>"
   ```

## Role-Based Access Control

### User Roles

1. **User** (default)
   - Can create and manage their own tasks
   - Can view tasks assigned to them
   - Can view their own profile

2. **Manager**
   - All user permissions
   - Can manage tasks within their team
   - Can assign tasks to team members
   - Can view team member profiles

3. **Admin**
   - Full access to all endpoints
   - Can manage all users and tasks
   - Can assign any task to any user
   - Can view all analytics

## Task Management

### Creating a Task
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement feature X",
    "description": "Add new feature to the application",
    "priority": "high",
    "status": "pending",
    "due_date": "2024-12-31T23:59:59Z"
  }'
```

### Filtering Tasks
```bash
# Filter by status
GET /api/tasks?status=pending

# Filter by priority
GET /api/tasks?priority=high

# Search tasks
GET /api/tasks?search=feature

# Sort and paginate
GET /api/tasks?sort_by=due_date&order=asc&page=1&limit=20
```

## Real-Time Updates

The API supports real-time updates via WebSocket using Socket.io.

### Client Connection
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Listen for task updates
socket.on('task:updated', (task) => {
  console.log('Task updated:', task);
});

socket.on('task:created', (task) => {
  console.log('Task created:', task);
});

socket.on('task:deleted', ({ taskId }) => {
  console.log('Task deleted:', taskId);
});
```

## Security Features

1. **Password Requirements**
   - Minimum 8 characters
   - At least one uppercase letter
   - At least one lowercase letter
   - At least one number
   - At least one special character

2. **Rate Limiting**
   - Login endpoint: 5 attempts per 15 minutes
   - Prevents brute-force attacks

3. **Token Security**
   - JWT tokens with configurable expiry
   - Token blacklisting on logout
   - Secure token verification

4. **Input Validation**
   - All inputs validated and sanitized
   - SQL injection prevention
   - XSS protection

## Caching

Redis caching is implemented for frequently accessed endpoints. If Redis is not available, the API will continue to function without caching.

To enable caching:
1. Install and run Redis
2. Set `REDIS_URL` in `.env`
3. Restart the server

## Error Handling

The API uses standard HTTP status codes:

- `200 OK` - Successful GET/PUT/DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

Error responses include detailed messages:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "msg": "Validation error message",
      "param": "field_name",
      "location": "body"
    }
  ]
}
```

## Project Structure

```
project/
├── src/
│   ├── config/          # Configuration files (database, redis)
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication, authorization, caching
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions (JWT, password, websocket)
│   ├── validators/      # Input validation rules
│   └── server.js        # Application entry point
├── openapi.yaml         # OpenAPI specification
├── package.json         # Dependencies and scripts
├── .env                 # Environment variables
└── README.md           # This file
```

## Testing

You can test the API using:

1. **Swagger UI**: http://localhost:3000/api-docs
2. **Postman**: Import the OpenAPI specification
3. **curl**: Command-line examples provided above

## Design Decisions

1. **Database**: built-in MongoDB with Row Level Security
2. **Authentication**: JWT for stateless authentication with token blacklisting
3. **Architecture**: Service layer pattern for separation of concerns
4. **Validation**: Express Validator for comprehensive input validation
5. **Real-time**: Socket.io for WebSocket support across all clients
6. **Caching**: Optional Redis caching for performance optimization
