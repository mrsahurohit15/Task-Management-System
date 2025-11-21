const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { createServer } = require('http');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

dotenv.config();

const { connectDB } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { initializeWebSocket } = require('./utils/websocket');
const { getRedisClient } = require('./config/redis');

const app = express();
const server = createServer(app);

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CONNECT MONGODB
connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

let swaggerDocument;
try {
  swaggerDocument = YAML.load('openapi.yaml');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (error) {
  console.log('OpenAPI documentation not yet available');
}

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: 'Something went wrong!!',
  });
});

initializeWebSocket(server);

getRedisClient()
  .then(() => {
    console.log('Redis client initialized (optional feature)');
  })
  .catch(() => {
    console.log('Redis not available, caching disabled');
  });

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
});