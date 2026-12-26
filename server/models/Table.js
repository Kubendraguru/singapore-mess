import mongoose from "mongoose";

export const TABLE_SECTIONS = [
  "Main Hall",
  "AC Dining",
  "Family Cabin",
  "Outdoor",
  "Other",
];

export const TABLE_STATUSES = [
  "Available",
  "Occupied",
  "Combined",
  "Reserved",
];

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      index: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },
    chairCount: {
      type: Number,
      required: true,
      min: 1,
      max: 24,
      default: 4,
    },
    section: {
      type: String,
      enum: TABLE_SECTIONS,
      default: "Main Hall",
    },
    status: {
      type: String,
      enum: TABLE_STATUSES,
      default: "Available",
      index: true,
    },
    combinedGroupId: {
      type: String,
      default: null,
      index: true,
    },
    combinedLabel: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: true }
);

export const Table = mongoose.model("Table", tableSchema);
