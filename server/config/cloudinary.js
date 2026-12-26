import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { v2 as cloudinary } from "cloudinary";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_ROOT = path.resolve(__dirname, "..", "uploads");
export const FOOD_UPLOADS_DIR = path.join(UPLOADS_ROOT, "foods");

fs.mkdirSync(FOOD_UPLOADS_DIR, { recursive: true });

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Upload food image to Cloudinary when credentials are configured,
 * or persist safely to server/uploads/foods/ and return /uploads/foods/<file>.
 */
export async function saveFoodImage(file) {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "singapore-mess/foods",
          resource_type: "image",
        },
        (error, uploaded) => {
          if (error) reject(error);
          else resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  const ext = path.extname(file.originalname || ".webp").toLowerCase() || ".webp";
  const safeExt = [".jpg", ".jpeg", ".png", ".webp"].includes(ext) ? ext : ".webp";
  const filename = `food-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${safeExt}`;
  const fullPath = path.join(FOOD_UPLOADS_DIR, filename);
  await fs.promises.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/foods/${filename}`,
    publicId: `local:${filename}`,
  };
}

export async function removeStoredImage(publicId) {
  if (!publicId) return;
  if (publicId.startsWith("local:")) {
    const filename = publicId.replace(/^local:/, "");
    const target = path.join(FOOD_UPLOADS_DIR, path.basename(filename));
    if (fs.existsSync(target)) {
      await fs.promises.unlink(target).catch(() => {});
    }
    return;
  }

  if (isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId).catch(() => {});
  }
}
