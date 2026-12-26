import mongoose from "mongoose";

export const FOOD_CATEGORIES = [
  "Starters",
  "Chicken",
  "Mutton",
  "Seafood",
  "Biryani",
  "South Indian",
  "Dosa",
  "Parotta",
  "Grill",
  "Shawarma",
  "Special Dishes",
  "Beverages",
  "Other",
];

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    price: {
      type: Number,
      required: [true, "Food price is required"],
      min: [1, "Price must be at least ₹1"],
    },
    currency: {
      type: String,
      default: "₹",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: FOOD_CATEGORIES,
      index: true,
    },
    // Preserves Menu Book spread grouping alongside new dynamic categories
    bookSectionId: {
      type: String,
      default: null,
      trim: true,
    },
    shortDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 280,
    },
    fullDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    dietary: {
      type: [String],
      default: ["Signature"],
    },
    prepTime: {
      type: String,
      default: "20 mins",
      trim: true,
    },
    servingNote: {
      type: String,
      default: "Prepared fresh in our Tamil Nadu kitchen",
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Food image is required"],
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isSignature: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 100,
    },
  },
  { timestamps: true }
);

foodSchema.index({ name: "text", category: "text" });
foodSchema.index({ category: 1, sortOrder: 1 });

export const Food = mongoose.model("Food", foodSchema);
