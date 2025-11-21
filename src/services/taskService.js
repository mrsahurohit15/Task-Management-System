const Task = require("../models/Task");
const Team = require("../models/Team");

const createTasks = async (taskData, userId) => {
    const task = await Task.create({
        ...taskData,
        created_by: userId,
    });

    return task.toObject();
}

const getTaskWithFilter = async (filters, userId, userRole) => {
    let query = {};

    if (userRole === 'admin') {
        // Admin fetches all
    } else if (userRole === 'manager') {
        // Find teams managed by the user
        const teams = await Team.find({ manager_id: userId }).select("_id").lean();
        const teamIds = teams.map(t => t._id);

        query.$or = [
            { created_by: userId },
            { assigned_to: userId },
            ...(teamIds.length ? [{ team_id: { $in: teamIds } }] : [])
        ];
    } else {
        // Normal user can only see tasks involving them
        query.$or = [
            { created_by: userId },
            { assigned_to: userId }
        ];
    }

    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;
    if (filters.assigned_to) query.assigned_to = filters.assigned_to;
    if (filters.team_id) query.team_id = filters.team_id;

    if (filters.search) {
        query.$or = [
            ...(query.$or || []),
            { title: { $regex: filters.search, $options: "i" } },
            { description: { $regex: filters.search, $options: "i" } }
        ];
    }

    const sortBy = filters.sort_by || "createdAt";
    const order = filters.order === "asc" ? 1 : -1;

    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
        Task.find(query)
            .sort({ [sortBy]: order })
            .skip(skip)
            .limit(limit)
            .lean(),

        Task.countDocuments(query)
    ]);

    return {
        tasks,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        }
    };
}

const getTaskId = async (taskId, userId, userRole) => {
    const task = await Task.findById(taskId).lean();

    if (!task) throw new Error("Task not found");

    // ADMIN CAN ACCESS ANY TASK
    if (userRole === "admin") return task;

    const hasDirectAccess =
        task.created_by?.toString() === userId ||
        task.assigned_to?.toString() === userId;

    if (hasDirectAccess) return task;

    // Manager: Access if task is inside their team
    if (userRole === "manager" && task.team_id) {
        const team = await Team.findOne({
            _id: task.team_id,
            manager_id: userId,
        });

        if (team) return task;
    }

    throw new Error("Access denied");
}

const updateTasks = async (taskId, updates, userId, userRole) => {
    const task = await this.getTaskById(taskId, userId, userRole);

    // Only creator or admin/manager with access can modify
    if (userRole === "user" && task.created_by.toString() !== userId) {
        throw new Error("Access denied");
    }

    const updated = await Task.findByIdAndUpdate(taskId, updates, {
        new: true,
    }).lean();

    return updated;
}

const deleteTasks = async (taskId, userId, userRole) => {
    const task = await this.getTaskById(taskId, userId, userRole);

    if (userRole === "user" && task.created_by.toString() !== userId) {
        throw new Error("Access denied");
    }

    await Task.findByIdAndDelete(taskId);

    return { message: "Task deleted successfully" };
}

const assignTasks = async (taskId, assignedTo, userId, userRole) => {
    const task = await this.getTaskById(taskId, userId, userRole);

    if (userRole === "user" && task.created_by.toString() !== userId) {
        throw new Error("Access denied");
    }

    const updated = await Task.findByIdAndUpdate(
        taskId,
        { assigned_to: assignedTo },
        { new: true }
    ).lean();

    return updated;
}

const getTaskAnalytics = async(userId, userRole) => {
    let query = {};

    if (userRole !== "admin") {
      if (userRole === "manager") {
        const teams = await Team.find({ manager_id: userId }).select("_id").lean();
        const teamIds = teams.map(t => t._id);

        query.$or = [
          { created_by: userId },
          { assigned_to: userId },
          ...(teamIds.length ? [{ team_id: { $in: teamIds } }] : [])
        ];
      } else {
        query.$or = [
          { created_by: userId },
          { assigned_to: userId }
        ];
      }
    }

    const tasks = await Task.find(query).select("status").lean();

    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === "pending").length,
      in_progress: tasks.filter(t => t.status === "in_progress").length,
      completed: tasks.filter(t => t.status === "completed").length,
      overdue: tasks.filter(t => t.status === "overdue").length,
    };
  }

module.exports = { createTasks, getTaskWithFilter, getTaskId, updateTasks, deleteTasks, assignTasks, getTaskAnalytics };