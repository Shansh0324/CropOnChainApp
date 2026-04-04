import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import User from "../../models/user.model";
import { generateFarmerId } from "../../utils/generateFarmerId";

// ─── Validation ───────────────────────────────────────────

const connectWalletSchema = z.object({
  walletAddress: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum wallet address"),
});

// ─── Controllers ──────────────────────────────────────────

/**
 * POST /api/wallet/connect
 * Link a MetaMask wallet address to the authenticated user.
 * Generates a unique Farmer ID from the wallet address.
 */
export const connectWallet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const { walletAddress } = connectWalletSchema.parse(req.body);
    const normalizedAddress = walletAddress.toLowerCase();

    // Check if this wallet is already linked to another user
    const existingWallet = await User.findOne({
      metamaskAddress: normalizedAddress,
    });

    if (existingWallet && existingWallet._id.toString() !== req.user.userId) {
      res.status(409).json({
        success: false,
        message: "This wallet address is already linked to another account.",
      });
      return;
    }

    // Check if user already has a wallet linked
    const user = await User.findById(req.user.userId);
    if (!user) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    if (user.metamaskAddress && user.metamaskAddress !== normalizedAddress) {
      res.status(409).json({
        success: false,
        message:
          "A different wallet is already linked to your account. Please disconnect first.",
      });
      return;
    }

    // Generate unique Farmer ID
    const farmerId = generateFarmerId(normalizedAddress);

    // Update user with wallet info
    user.metamaskAddress = normalizedAddress;
    user.farmerId = farmerId;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Wallet connected successfully.",
      wallet: {
        metamaskAddress: user.metamaskAddress,
        farmerId: user.farmerId,
      },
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
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }
    next(error);
  }
};
