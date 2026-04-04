import { Router } from "express";
import { getProfile, updateProfile } from "./user.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { upload } from "../../middlewares/upload.middleware";

const router = Router();

/**
 * GET /api/user/profile
 * Get the authenticated user's profile
 */
router.get("/profile", authMiddleware, getProfile);

/**
 * PATCH /api/user/update
 * Update profile (name, username, profileImage)
 * Uses multer for optional image upload (field name: "profileImage")
 */
router.patch(
  "/update",
  authMiddleware,
  upload.single("profileImage"),
  updateProfile
);

export default router;
