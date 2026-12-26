import mongoose from "mongoose";
import { getISTDateKey } from "../utils/timezone.js";

export const EXPENSE_CATEGORIES = [
  "Vegetables and groceries",
  "Chicken and meat purchase",
  "Seafood purchase",
  "Staff salary",
  "Electricity",
  "Rent",
  "Gas",
  "Maintenance",
  "Transportation",
  "Other expenses",
];

const expenseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Expense name is required"],
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      required: true,
      enum: EXPENSE_CATEGORIES,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, "Expense amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    expenseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    istDate: {
      type: String,
      required: true,
      default: () => getISTDateKey(),
      index: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 400,
    },
  },
  { timestamps: true }
);

expenseSchema.index({ istDate: -1, category: 1 });

export const Expense = mongoose.model("Expense", expenseSchema);
