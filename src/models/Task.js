const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    status: String,
    priority: String,
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    team_id: { type: mongoose.Schema.Types.ObjectId, ref: "Team" }
  },
  { timestamps: true }
);
const Task = mongoose.model("Task", taskSchema);

module.exports = Task;