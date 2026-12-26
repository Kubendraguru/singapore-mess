import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";

export async function requireAdminAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const token = header.slice(7).trim();
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "Server JWT configuration missing" });
    }

    const payload = jwt.verify(token, secret);
    const admin = await Admin.findById(payload.sub).select("-passwordHash");
    if (!admin) {
      return res.status(401).json({ message: "Admin account no longer exists" });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session token" });
  }
}
