import { Router } from "express";
import { connectWallet } from "./wallet.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

/**
 * POST /api/wallet/connect
 * Link a MetaMask wallet to the authenticated user's account.
 * Generates a unique Farmer ID from the wallet address.
 */
router.post("/connect", authMiddleware, connectWallet);

export default router;
