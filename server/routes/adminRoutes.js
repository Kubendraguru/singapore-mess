import { Router } from "express";
import { requireAdminAuth } from "../middleware/authMiddleware.js";
import { uploadFoodImage } from "../middleware/uploadMiddleware.js";
import {
  getAdminFoods,
  createFood,
  updateFood,
  toggleFoodAvailability,
  deleteFood,
} from "../controllers/foodController.js";
import {
  getAdminOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/orderController.js";
import {
  getAdminExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";
import {
  getAdminReviews,
  moderateReview,
  deleteReview,
} from "../controllers/reviewController.js";
import {
  getDashboardOverview,
  getAccountsReport,
} from "../controllers/accountsController.js";
import {
  getAdminGallery,
  createGalleryPhoto,
  updateGalleryPhoto,
  deleteGalleryPhoto,
} from "../controllers/galleryController.js";
import {
  getAdminStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  payStaffSalary,
} from "../controllers/staffController.js";
import {
  getAdminTables,
  createTable,
  updateTable,
  deleteTable,
  combineTables,
  splitCombinedTables,
} from "../controllers/tableController.js";

const router = Router();

// All routes below require authenticated Admin JWT
router.use(requireAdminAuth);

// Dashboard & Accounts
router.get("/dashboard", getDashboardOverview);
router.get("/accounts", getAccountsReport);

// Food Management CRUD
router.get("/foods", getAdminFoods);
router.post("/foods", uploadFoodImage.single("image"), createFood);
router.put("/foods/:id", uploadFoodImage.single("image"), updateFood);
router.patch("/foods/:id/availability", toggleFoodAvailability);
router.delete("/foods/:id", deleteFood);

// Order & Billing Management
router.get("/orders", getAdminOrders);
router.get("/orders/:id", getOrderById);
router.post("/orders", createOrder);
router.patch("/orders/:id", updateOrderStatus);
router.delete("/orders/:id", deleteOrder);

// Expense Management CRUD
router.get("/expenses", getAdminExpenses);
router.post("/expenses", createExpense);
router.put("/expenses/:id", updateExpense);
router.delete("/expenses/:id", deleteExpense);

// Customer Review Moderation
router.get("/reviews", getAdminReviews);
router.patch("/reviews/:id", moderateReview);
router.delete("/reviews/:id", deleteReview);

// Food Gallery Management CRUD
router.get("/gallery", getAdminGallery);
router.post("/gallery", uploadFoodImage.single("image"), createGalleryPhoto);
router.put("/gallery/:id", uploadFoodImage.single("image"), updateGalleryPhoto);
router.delete("/gallery/:id", deleteGalleryPhoto);

// Staff & Payroll Management CRUD
router.get("/staff", getAdminStaff);
router.post("/staff", createStaff);
router.put("/staff/:id", updateStaff);
router.delete("/staff/:id", deleteStaff);
router.post("/staff/:id/pay", payStaffSalary);

// Dining Table & Chair Management CRUD + Combine/Split
router.get("/tables", getAdminTables);
router.post("/tables", createTable);
router.post("/tables/combine", combineTables);
router.post("/tables/split", splitCombinedTables);
router.put("/tables/:id", updateTable);
router.delete("/tables/:id", deleteTable);

export default router;
