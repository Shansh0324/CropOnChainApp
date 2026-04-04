import multer from "multer";
import { Request } from "express";
import { AppError } from "./error.middleware";

/**
 * Multer configuration for profile image uploads.
 * - Uses memory storage (buffer) for Cloudinary stream uploads
 * - Max file size: 2MB
 * - Allowed formats: jpg, jpeg, png, webp
 */
const storage = multer.memoryStorage();

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError("Only JPG, PNG, and WebP images are allowed.", 400));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB max
  },
});
