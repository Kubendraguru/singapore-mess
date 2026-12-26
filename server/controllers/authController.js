import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";

export async function loginAdmin(req, res, next) {
  try {
    const username = String(req.body?.username || "").toLowerCase().trim();
    const password = String(req.body?.password || "");

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const isMatch = await admin.verifyPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = jwt.sign(
      {
        sub: String(admin._id),
        username: admin.username,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "12h" }
    );

    return res.json({
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        name: admin.name,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentAdmin(req, res) {
  return res.json({
    admin: {
      id: req.admin._id,
      username: req.admin.username,
      name: req.admin.name,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
}
