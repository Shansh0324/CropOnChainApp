import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { getProfileService, updateProfileService } from "./user.service";

// ─── Validation ───────────────────────────────────────────

const locationSchema = z.object({
  address: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .optional(),
  phone: z.string().min(10).max(15).optional(),
  pinCode: z.string().max(10).optional(),
  location: locationSchema.optional(),
});

// ─── Controllers ──────────────────────────────────────────

/**
 * GET /api/user/profile
 * Get the authenticated user's profile
 */
export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const profile = await getProfileService(req.user.userId);
    res.status(200).json({ success: true, user: profile });
  } catch (error: any) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ success: false, message: error.message });
      return;
    }
    next(error);
  }
};

/**
 * PATCH /api/user/update
 * Update the authenticated user's profile (name, username, profileImage)
 */
export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    // Parse location from JSON string if it comes from FormData
    const body = { ...req.body };
    if (typeof body.location === "string") {
      try {
        body.location = JSON.parse(body.location);
      } catch {
        // If it can't be parsed, treat it as an address-only object
        body.location = { address: body.location };
      }
    }

    const data = updateProfileSchema.parse(body);

    // Get image buffer from multer if present
    const imageBuffer = req.file?.buffer;

    const updatedUser = await updateProfileService(
      req.user.userId,
      data,
      imageBuffer
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.errors.map((e) => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
      return;
    }
    if (error.statusCode) {
      res.status(error.statusCode).json({ success: false, message: error.message });
      return;
    }
    next(error);
  }
};
