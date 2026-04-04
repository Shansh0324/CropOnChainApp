import { Router } from "express";
import {
  login,
  refreshToken,
  resendOtp,
  signup,
  web3Signup,
  web3Login,
  verifyOtp,
} from "./auth.controller";
import { authLimiter, otpLimiter } from "../../middlewares/rateLimiter.middleware";

const router = Router();

/**
 * POST /api/auth/signup
 * Create a new account (unverified). Sends OTP to email + phone.
 */
router.post("/signup", authLimiter, signup);

/**
 * POST /api/auth/web3-signup
 * Register a Web3 user given their metamaskAddress, role, name, email, phone.
 */
router.post("/web3-signup", authLimiter, web3Signup);

/**
 * POST /api/auth/verify-otp
 * Verify email and/or phone OTP. Issues JWT tokens after full verification.
 */
router.post("/verify-otp", otpLimiter, verifyOtp);

/**
 * POST /api/auth/resend-otp
 * Resend OTP (enforces 60-second cooldown).
 */
router.post("/resend-otp", otpLimiter, resendOtp);

/**
 * POST /api/auth/login
 * Login with email/username + password. Returns JWT tokens.
 */
router.post("/login", authLimiter, login);

/**
 * POST /api/auth/web3-login
 * Login with a MetaMask wallet. Returns JWT tokens if verified.
 */
router.post("/web3-login", authLimiter, web3Login);

/**
 * POST /api/auth/refresh
 * Refresh access token using a valid refresh token.
 */
router.post("/refresh", refreshToken);

export default router;
