import User from "../../models/user.model";
import { ILocation } from "../../models/user.model";
import { uploadToCloudinary, deleteFromCloudinary } from "../../utils/cloudinaryUpload";
import { logger } from "../../utils/logger";

/**
 * Get user profile by ID
 */
export const getProfileService = async (userId: string) => {
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
    pinCode: user.pinCode,
    location: user.location,
    role: user.role,
    isPhoneVerified: user.isPhoneVerified,
    metamaskAddress: user.metamaskAddress,
    farmerId: user.farmerId,
    createdAt: user.createdAt,
  };
};

/**
 * Update user profile
 * - Name, username changes are direct
 * - Location updates are direct
 * - Profile image uploads go through Cloudinary
 */
export const updateProfileService = async (
  userId: string,
  data: {
    name?: string;
    username?: string;
    phone?: string;
    pinCode?: string;
    location?: ILocation;
  },
  imageBuffer?: Buffer
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  // Check username uniqueness if changed
  if (data.username && data.username !== user.username) {
    const existingUser = await User.findOne({ username: data.username });
    if (existingUser) {
      throw Object.assign(new Error("Username is already taken."), {
        statusCode: 409,
      });
    }
    user.username = data.username;
  }

  if (data.name) {
    user.name = data.name;
  }

  if (data.phone) {
    // Check phone uniqueness if changed
    if (data.phone !== user.phone) {
      const existingUser = await User.findOne({ phone: data.phone });
      if (existingUser) {
        throw Object.assign(new Error("Phone number is already in use."), {
          statusCode: 409,
        });
      }
    }
    user.phone = data.phone;
  }

  if (data.pinCode !== undefined) {
    user.pinCode = data.pinCode;
  }

  // Handle location update
  if (data.location) {
    user.location = {
      address: data.location.address,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
    };
  }

  // Handle profile image upload
  if (imageBuffer) {
    // Delete old image from Cloudinary if it exists
    if (user.profileImage) {
      try {
        // Extract public ID from the URL
        const urlParts = user.profileImage.split("/");
        const fileWithExt = urlParts[urlParts.length - 1];
        const folderPath = urlParts.slice(urlParts.indexOf("croponchain")).join("/");
        const publicId = folderPath.replace(/\.[^.]+$/, "");
        await deleteFromCloudinary(publicId);
      } catch (error) {
        logger.warn("Failed to delete old profile image:", error);
      }
    }

    const uploadResult = await uploadToCloudinary(imageBuffer);
    user.profileImage = uploadResult.url;
  }

  await user.save();

  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
    pinCode: user.pinCode,
    location: user.location,
    isPhoneVerified: user.isPhoneVerified,
    metamaskAddress: user.metamaskAddress,
    farmerId: user.farmerId,
  };
};
