import mongoose from "mongoose";
import { getISTDateKey } from "../utils/timezone.js";

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
      maxlength: 80,
    },
    handle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 60,
    },
    dish: {
      type: String,
      default: "Overall Dining Experience",
      trim: true,
      maxlength: 100,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    message: {
      type: String,
      required: [true, "Review message is required"],
      trim: true,
      maxlength: 600,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "hidden"],
      default: "pending",
      index: true,
    },
    verified: {
      type: Boolean,
      default: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    istDate: {
      type: String,
      default: () => getISTDateKey(),
      index: true,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ status: 1, createdAt: -1 });

export const Review = mongoose.model("Review", reviewSchema);
