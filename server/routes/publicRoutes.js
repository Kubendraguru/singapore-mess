import { Router } from "express";
import { getPublicMenu } from "../controllers/foodController.js";
import { getPublicGallery } from "../controllers/galleryController.js";
import { createPublicOnlineOrder } from "../controllers/orderController.js";
import {
  getPublicReviews,
  submitPublicReview,
} from "../controllers/reviewController.js";

const router = Router();

router.get("/menu", getPublicMenu);
router.get("/gallery", getPublicGallery);
router.post("/orders", createPublicOnlineOrder);
router.get("/reviews", getPublicReviews);
router.post("/reviews", submitPublicReview);

export default router;
