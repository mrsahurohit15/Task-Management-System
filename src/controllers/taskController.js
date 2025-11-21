const { validationResult } = require('express-validator');
const { createTasks, getTaskWithFilter, getTaskId, updateTasks, deleteTasks, assignTasks, getTaskAnalytics } = require('../services/taskService');

const createTask = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

        const userId = req.user.userId;
        const taskData = req.body;

        const task = await createTasks(taskData, userId);

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

const getTasks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

        const userId = req.user.userId;
        const userRole = req.user.role;
        const filters = req.query;

        const result = await getTaskWithFilter(filters, userId, userRole);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;

        const task = await getTaskId(id, userId, userRole);

        return res.status(200).json({
            success: true,
            data: task,
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message,
        });
    }
}

const updateTask = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;
        const updates = req.body;

        const task = await updateTasks(id, updates, userId, userRole);

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;

        const result = await deleteTasks(id, userId, userRole);

        return res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

const assignTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { assigned_to } = req.body;
        const userId = req.user.userId;
        const userRole = req.user.role;

        if (!assigned_to) {
            return res.status(400).json({
                success: false,
                message: 'assigned_to is required',
            });
        }

        const task = await assignTasks(id, assigned_to, userId, userRole);

        return res.status(200).json({
            success: true,
            message: 'Task assigned successfully',
            data: task,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

const getAnalytics = async (req, res) => {
    try {
        const userId = req.user.userId;
        const userRole = req.user.role;

        const analytics = await getTaskAnalytics(userId, userRole);

        return res.status(200).json({
            success: true,
            data: analytics,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, assignTask, getAnalytics }