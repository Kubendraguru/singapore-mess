import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { UPLOADS_ROOT } from "./config/cloudinary.js";
import { ensureInitialData } from "./seed/seedInitialData.js";
import authRoutes from "./routes/authRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, ".env") });

process.env.TZ = process.env.TZ || "Asia/Kolkata";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Static food image uploads fallback (served when Cloudinary is not configured)
app.use("/uploads", express.static(UPLOADS_ROOT));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "singapore-mess-api",
    dbConnected: mongoose.connection.readyState === 1,
    timezone: process.env.TZ || "Asia/Kolkata",
  });
});

app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message:
        "Cannot connect to MongoDB Atlas. Please add your current network IP in MongoDB Atlas -> Security -> Network Access (or allow 0.0.0.0/0 for mobile hotspots).",
    });
  }
  return next();
});

app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

async function initDatabaseWithRetry() {
  try {
    await connectDatabase(process.env.MONGODB_URI);
    await ensureInitialData();
    return true;
  } catch (err) {
    console.error("[DB] Connection failed (will retry in 15s):", err.message);
    return false;
  }
}

async function startServer() {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[API] Singapore Mess backend running on http://localhost:${PORT}`);
  });

  const ok = await initDatabaseWithRetry();
  if (!ok) {
    const timer = setInterval(async () => {
      if (mongoose.connection.readyState === 1) {
        clearInterval(timer);
        return;
      }
      const recovered = await initDatabaseWithRetry();
      if (recovered) clearInterval(timer);
    }, 15000);
  }
}

startServer().catch((err) => {
  console.error("[API] Fatal startup error:", err);
  process.exit(1);
});
