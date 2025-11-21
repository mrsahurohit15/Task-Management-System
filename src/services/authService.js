const BlackList = require("../models/TokenBlacklist");
const User = require("../models/User");
const { generateToken, decodeToken } = require("../utils/jwt");
const { hashPassword, comparePassword } = require("../utils/password");

const register = async (username, email, password, role = 'user') => {
     const passwordHash = await hashPassword(password);

     const existingUser = await User.findOne({
          $or: [{ username }, { email }],
     }).lean();

     if (existingUser) {
          throw new Error("Username or email already exists");
     }

     const user = await User.create({
          username,
          email,
          password_hash: passwordHash,
          role,
     });

     const token = generateToken({
          userId: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
     });

     return {
          user,
          token,
     };
}

const login = async (identifier, password) => {
     const isEmail = identifier.includes("@");

     const user = await User.findOne(
          isEmail ? { email: identifier } : { username: identifier }
     ).lean();

     if (!user) {
          throw new Error("Invalid credentials");
     }

     const isPasswordValid = await comparePassword(password, user.password_hash);

     if (!isPasswordValid) {
          throw new Error("Invalid credentials");
     }

     const token = generateToken({
          userId: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
     });

     // Remove password_hash before sending response
     const { password_hash, ...userWithoutPassword } = user;

     return {
          user: userWithoutPassword,
          token,
     };
}

const logout = async (token, userId) => {
     const decoded = decodeToken(token);

     if (!decoded || !decoded.exp) {
          throw new Error("Invalid token");
     }

     const expiresAt = new Date(decoded.exp * 1000);

     await BlackList.create({
          token,
          user_id: userId,
          expires_at: expiresAt,
     });

     return { message: "Logged out successfully" };
}

const getUserProfile = async (userId) => {
     const user = await User.findById(userId)
          .select("username email role createdAt updatedAt")
          .lean();

     if (!user) {
          throw new Error("User not found");
     }

     return user;
}
module.exports = { register, login, logout, getUserProfile };