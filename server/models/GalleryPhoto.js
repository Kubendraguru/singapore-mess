import mongoose from "mongoose";

export const GALLERY_SPAN_TYPES = ["featured", "wide", "standard"];

const galleryPhotoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Photo title is required"],
      trim: true,
      maxlength: 120,
    },
    tag: {
      type: String,
      required: [true, "Category tag is required"],
      trim: true,
      maxlength: 60,
      default: "Tamil Nadu Special",
    },
    spanSize: {
      type: String,
      enum: GALLERY_SPAN_TYPES,
      default: "standard",
    },
    image: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 100,
    },
  },
  { timestamps: true }
);

galleryPhotoSchema.index({ isActive: 1, sortOrder: 1 });

export const GalleryPhoto = mongoose.model("GalleryPhoto", galleryPhotoSchema);
