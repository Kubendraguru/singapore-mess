import mongoose from "mongoose";
import { getISTDateKey } from "../utils/timezone.js";

const orderItemSchema = new mongoose.Schema(
  {
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      default: null,
    },
    // Historical snapshot fields: never change when menu prices/names are updated later
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Special Dishes",
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    itemTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
    seatCode: {
      type: String,
      default: "",
      trim: true,
      maxlength: 24,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    idempotencyKey: {
      type: String,
      default: undefined,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    grandTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    customerName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    customerPhone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 30,
    },
    deliveryAddress: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    orderSource: {
      type: String,
      enum: ["Admin POS", "Customer Online"],
      default: "Admin POS",
      index: true,
    },
    orderType: {
      type: String,
      required: true,
      enum: ["Dine-in", "Takeaway", "Delivery"],
      default: "Dine-in",
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ["Cash", "UPI", "Card"],
      default: "Cash",
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ["Paid", "Pending", "Refunded", "Cancelled"],
      default: "Paid",
      index: true,
    },
    status: {
      type: String,
      enum: ["Completed", "Preparing", "Cancelled"],
      default: "Completed",
    },
    istDate: {
      type: String,
      required: true,
      default: () => getISTDateKey(),
      index: true,
    },
    seatLabel: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    tableNumbers: {
      type: [Number],
      default: [],
    },
    seatCodes: {
      type: [String],
      default: [],
    },
    combinedGroupId: {
      type: String,
      default: "",
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

orderSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
orderSchema.index({ istDate: -1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, status: 1, istDate: 1 });

export const Order = mongoose.model("Order", orderSchema);
