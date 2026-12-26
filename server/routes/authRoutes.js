import { Router } from "express";
import { loginAdmin, getCurrentAdmin } from "../controllers/authController.js";
import { requireAdminAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/login", loginAdmin);
router.get("/me", requireAdminAuth, getCurrentAdmin);

export default router;
