import cloudinary from "../config/cloudinary";
import { logger } from "./logger";

interface UploadResult {
  url: string;
  publicId: string;
}

/**
 * Upload an image buffer to Cloudinary
 *
 * @param fileBuffer - The file buffer from multer
 * @param folder - The Cloudinary folder to upload to
 * @returns The secure URL and public ID of the uploaded image
 */
export const uploadToCloudinary = async (
  fileBuffer: Buffer,
  folder: string = "croponchain/profiles"
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 500, height: 500, crop: "limit" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) {
          logger.error("Cloudinary upload error:", error);
          return reject(new Error("Image upload failed"));
        }
        if (!result) {
          return reject(new Error("No result from Cloudinary"));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Delete an image from Cloudinary by its public ID
 */
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
    logger.info(`Deleted image from Cloudinary: ${publicId}`);
  } catch (error) {
    logger.error(`Failed to delete image from Cloudinary: ${publicId}`, error);
  }
};
