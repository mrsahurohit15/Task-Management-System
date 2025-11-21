const mongoose = require("mongoose");

const blacklistSchema = new mongoose.Schema({
  token: { type: String, required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  expires_at: { type: Date, required: true }
});

const BlackList = mongoose.model("TokenBlacklist", blacklistSchema);

module.exports = BlackList;