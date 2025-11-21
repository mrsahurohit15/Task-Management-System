const { body, query } = require("express-validator");

const createTaskValidator = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ max: 200 })
        .withMessage('Title must not exceed 200 characters'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 2000 })
        .withMessage('Description must not exceed 2000 characters'),

    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'critical'])
        .withMessage('Priority must be one of: low, medium, high, critical'),

    body('status')
        .optional()
        .isIn(['pending', 'in_progress', 'completed', 'overdue'])
        .withMessage('Status must be one of: pending, in_progress, completed, overdue'),

    body('due_date')
        .optional()
        .isISO8601()
        .withMessage('Due date must be a valid ISO 8601 date'),

    body('assigned_to')
        .optional()
        .isUUID()
        .withMessage('Assigned to must be a valid UUID'),

    body('team_id')
        .optional()
        .isUUID()
        .withMessage('Team ID must be a valid UUID'),
];

const updateTaskValidator = [
    body('title')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Title cannot be empty')
        .isLength({ max: 200 })
        .withMessage('Title must not exceed 200 characters'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 2000 })
        .withMessage('Description must not exceed 2000 characters'),

    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'critical'])
        .withMessage('Priority must be one of: low, medium, high, critical'),

    body('status')
        .optional()
        .isIn(['pending', 'in_progress', 'completed', 'overdue'])
        .withMessage('Status must be one of: pending, in_progress, completed, overdue'),

    body('due_date')
        .optional()
        .isISO8601()
        .withMessage('Due date must be a valid ISO 8601 date'),

    body('assigned_to')
        .optional()
        .isUUID()
        .withMessage('Assigned to must be a valid UUID'),

    body('team_id')
        .optional()
        .isUUID()
        .withMessage('Team ID must be a valid UUID'),
];

const taskQueryValidator = [
    query('status')
        .optional()
        .isIn(['pending', 'in_progress', 'completed', 'overdue'])
        .withMessage('Status must be one of: pending, in_progress, completed, overdue'),

    query('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'critical'])
        .withMessage('Priority must be one of: low, medium, high, critical'),

    query('assigned_to')
        .optional()
        .isUUID()
        .withMessage('Assigned to must be a valid UUID'),

    query('sort_by')
        .optional()
        .isIn(['created_at', 'updated_at', 'due_date', 'priority', 'status'])
        .withMessage('Sort by must be one of: created_at, updated_at, due_date, priority, status'),

    query('order')
        .optional()
        .isIn(['asc', 'desc'])
        .withMessage('Order must be either asc or desc'),

    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),

    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
];

module.exports = { createTaskValidator, updateTaskValidator, taskQueryValidator };