import { GalleryPhoto, GALLERY_SPAN_TYPES } from "../models/GalleryPhoto.js";
import { removeStoredImage, saveFoodImage } from "../config/cloudinary.js";

function spanToClass(spanSize) {
  if (spanSize === "featured") return "md:col-span-6 md:row-span-2";
  if (spanSize === "wide") return "md:col-span-4";
  return "md:col-span-3";
}

function formatPhoto(doc) {
  return {
    _id: String(doc._id),
    title: doc.title,
    tag: doc.tag,
    spanSize: doc.spanSize || "standard",
    span: spanToClass(doc.spanSize),
    image: doc.image,
    isActive: doc.isActive !== false,
    sortOrder: doc.sortOrder ?? 100,
    createdAt: doc.createdAt,
  };
}

export async function getPublicGallery(_req, res, next) {
  try {
    const docs = await GalleryPhoto.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    return res.json({ photos: docs.map(formatPhoto) });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminGallery(_req, res, next) {
  try {
    const docs = await GalleryPhoto.find({})
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    return res.json({
      photos: docs.map(formatPhoto),
      spanTypes: GALLERY_SPAN_TYPES,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createGalleryPhoto(req, res, next) {
  try {
    const title = String(req.body?.title || "").trim();
    const tag = String(req.body?.tag || "Tamil Nadu Kitchen").trim();
    const spanSize = GALLERY_SPAN_TYPES.includes(req.body?.spanSize)
      ? req.body.spanSize
      : "standard";
    const isActive =
      req.body?.isActive === undefined
        ? true
        : String(req.body.isActive) === "true" || req.body.isActive === true;

    if (!title) {
      return res.status(400).json({ message: "Photo title is required" });
    }
    if (/\bbeef\b/i.test(`${title} ${tag}`)) {
      return res.status(400).json({ message: "Beef references are not permitted" });
    }

    let imageUrl = String(req.body?.imageUrl || "").trim();
    let imagePublicId = "";
    if (req.file) {
      const saved = await saveFoodImage(req.file);
      imageUrl = saved.url;
      imagePublicId = saved.publicId;
    }
    if (!imageUrl) {
      return res.status(400).json({ message: "Please select a photo to upload" });
    }

    const last = await GalleryPhoto.findOne().sort({ sortOrder: -1 }).select("sortOrder").lean();
    const sortOrder =
      req.body?.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))
        ? Number(req.body.sortOrder)
        : (last?.sortOrder || 8) + 1;

    const created = await GalleryPhoto.create({
      title,
      tag,
      spanSize,
      image: imageUrl,
      imagePublicId,
      isActive,
      sortOrder,
    });

    return res.status(201).json({ photo: formatPhoto(created) });
  } catch (err) {
    return next(err);
  }
}

export async function updateGalleryPhoto(req, res, next) {
  try {
    const photo = await GalleryPhoto.findById(req.params.id);
    if (!photo) return res.status(404).json({ message: "Gallery photo not found" });

    const title = req.body?.title !== undefined ? String(req.body.title).trim() : photo.title;
    const tag = req.body?.tag !== undefined ? String(req.body.tag).trim() : photo.tag;

    if (!title) return res.status(400).json({ message: "Photo title cannot be empty" });
    if (/\bbeef\b/i.test(`${title} ${tag}`)) {
      return res.status(400).json({ message: "Beef references are not permitted" });
    }

    if (req.body?.spanSize && GALLERY_SPAN_TYPES.includes(req.body.spanSize)) {
      photo.spanSize = req.body.spanSize;
    }
    if (req.body?.isActive !== undefined) {
      photo.isActive =
        String(req.body.isActive) === "true" || req.body.isActive === true;
    }
    if (req.body?.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))) {
      photo.sortOrder = Number(req.body.sortOrder);
    }

    if (req.file) {
      const oldPublicId = photo.imagePublicId;
      const saved = await saveFoodImage(req.file);
      photo.image = saved.url;
      photo.imagePublicId = saved.publicId;
      if (oldPublicId) {
        await removeStoredImage(oldPublicId);
      }
    }

    photo.title = title;
    photo.tag = tag;
    await photo.save();

    return res.json({ photo: formatPhoto(photo) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGalleryPhoto(req, res, next) {
  try {
    const deleted = await GalleryPhoto.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Gallery photo not found" });

    if (deleted.imagePublicId) {
      await removeStoredImage(deleted.imagePublicId);
    }

    return res.json({ message: "Gallery photo deleted", id: String(deleted._id) });
  } catch (err) {
    return next(err);
  }
}
