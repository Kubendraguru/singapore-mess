import mongoose from "mongoose";
import { getISTDateKey } from "../utils/timezone.js";

export const STAFF_ROLES = [
  "Head Chef",
  "Biryani Master",
  "Tandoori & Grill Master",
  "Parotta Master",
  "Kitchen Helper",
  "Captain / Server",
  "Cashier",
  "Delivery Rider",
  "Cleaner",
  "Manager",
  "Other",
];

export const STAFF_SHIFTS = ["Full Day", "Morning", "Evening", "Night"];
export const STAFF_STATUSES = ["Active", "On Leave", "Inactive"];

const staffSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Staff name is required"],
      trim: true,
      maxlength: 100,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: 30,
    },
    role: {
      type: String,
      required: true,
      enum: STAFF_ROLES,
      index: true,
    },
    monthlySalary: {
      type: Number,
      required: [true, "Monthly salary is required"],
      min: [0, "Salary cannot be negative"],
    },
    shift: {
      type: String,
      enum: STAFF_SHIFTS,
      default: "Full Day",
    },
    status: {
      type: String,
      enum: STAFF_STATUSES,
      default: "Active",
      index: true,
    },
    joiningDate: {
      type: String,
      default: () => getISTDateKey(),
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    lastSalaryPaidAt: {
      type: Date,
      default: null,
    },
    lastSalaryPaidDate: {
      type: String,
      default: "",
    },
    lastSalaryPaidAmount: {
      type: Number,
      default: 0,
    },
    totalPaidAllTime: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

staffSchema.index({ status: 1, role: 1 });

export const Staff = mongoose.model("Staff", staffSchema);
