# Quick Start Guide

This guide will help you quickly get started with the Task Management API.

## Setup (5 minutes)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the server**
   ```bash
   npm start
   ```

3. **Access the API**
   - API Base URL: `http://localhost:3000`
   - Interactive Documentation: `http://localhost:3000/api-docs`

## Test the API (10 minutes)

### Step 1: Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid-here",
      "username": "testuser",
      "email": "test@example.com",
      "role": "user"
    },
    "token": "jwt-token-here"
  }
}
```

**Save the token from the response - you'll need it for authenticated requests!**

### Step 2: Create a Task

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "This is a test task",
    "priority": "high",
    "status": "pending",
    "due_date": "2024-12-31T23:59:59Z"
  }'
```

### Step 3: Get All Tasks

```bash
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 4: Get Task Analytics

```bash
curl -X GET http://localhost:3000/api/tasks/analytics \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Step 5: Update a Task

```bash
curl -X PUT http://localhost:3000/api/tasks/TASK_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress"
  }'
```

## Using Swagger UI (Recommended)

1. Open `http://localhost:3000/api-docs` in your browser
2. Click "Authorize" button at the top
3. Enter your JWT token: `Bearer YOUR_TOKEN_HERE`
4. Click "Authorize" then "Close"
5. Now you can test all endpoints directly from the browser!

## Role-Based Testing

### Create an Admin User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "Admin@1234",
    "role": "admin"
  }'
```

### Create a Manager User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "manager",
    "email": "manager@example.com",
    "password": "Manager@1234",
    "role": "manager"
  }'
```

## Common Use Cases

### Filter Tasks by Status
```bash
curl -X GET "http://localhost:3000/api/tasks?status=pending" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Search Tasks
```bash
curl -X GET "http://localhost:3000/api/tasks?search=urgent" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Paginate Tasks
```bash
curl -X GET "http://localhost:3000/api/tasks?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Sort Tasks by Due Date
```bash
curl -X GET "http://localhost:3000/api/tasks?sort_by=due_date&order=asc" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## WebSocket Testing

Create an HTML file to test real-time updates:

```html
<!DOCTYPE html>
<html>
<head>
  <title>WebSocket Test</title>
  <script src="https://cdn.socket.io/4.6.1/socket.io.min.js"></script>
</head>
<body>
  <h1>Task Updates</h1>
  <div id="updates"></div>

  <script>
    const token = 'YOUR_JWT_TOKEN_HERE';

    const socket = io('http://localhost:3000', {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('Connected to WebSocket');
      document.getElementById('updates').innerHTML += '<p> Connected</p>';
    });

    socket.on('task:created', (task) => {
      console.log('Task created:', task);
      document.getElementById('updates').innerHTML +=
        `<p> Task Created: ${task.title}</p>`;
    });

    socket.on('task:updated', (task) => {
      console.log('Task updated:', task);
      document.getElementById('updates').innerHTML +=
        `<p> Task Updated: ${task.title}</p>`;
    });

    socket.on('task:deleted', ({ taskId }) => {
      console.log('Task deleted:', taskId);
      document.getElementById('updates').innerHTML +=
        `<p> Task Deleted: ${taskId}</p>`;
    });
  </script>
</body>
</html>
```

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, change it in `.env`:
```
PORT=3001
```

### Redis Errors
Redis is optional. If you see Redis connection errors, they can be safely ignored. The API will work without caching.

To disable Redis completely, comment out the Redis initialization in `src/server.js`.

### Token Expired
Tokens expire after 24 hours by default. Simply login again to get a new token.

### Password Validation Fails
Passwords must:
- Be at least 8 characters long
- Contain at least one uppercase letter
- Contain at least one lowercase letter
- Contain at least one number
- Contain at least one special character (@$!%*?&)

## Next Steps

1. Read the full [README.md](README.md) for detailed documentation
2. Explore the [OpenAPI specification](openapi.yaml)
3. Check out the interactive API docs at `/api-docs`
4. Review the code structure in the `src/` directory

## Support

For questions or issues, refer to the main README.md
