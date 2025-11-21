const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { createTaskValidator, taskQueryValidator } = require('../validators/task');
const { createTask, getTasks, getTaskById, updateTask, deleteTask, assignTask, getAnalytics } = require('../controllers/taskController');

const router = express.Router();

router.post('/', authenticate, createTaskValidator, createTask);

router.get('/', authenticate, taskQueryValidator, getTasks);

router.get('/analytics', authenticate, getAnalytics);

router.get('/:id', authenticate, getTaskById);

router.put('/:id', authenticate, updateTask);

router.delete('/:id', authenticate, deleteTask);

router.post('/:id/assign', authenticate, authorize('admin', 'manager'), assignTask);

module.exports = router;