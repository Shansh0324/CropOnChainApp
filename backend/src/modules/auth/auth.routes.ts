import { Router } from "express";
import {
  login,
  refreshToken,
  resendOtp,
  startRegistration,
  web3Signup,
  web3Login,
  verifyOtp,
} from "./auth.controller";
import { authLimiter, otpLimiter } from "../../middlewares/rateLimiter.middleware";

const router = Router();

/**
 * POST /api/auth/start-registration
 * Create a new PENDING account. Sends phone OTP.
 */
router.post("/start-registration", authLimiter, startRegistration);

/**
 * POST /api/auth/web3-signup
 * Register a Web3 user (PENDING). Sends phone OTP.
 */
router.post("/web3-signup", authLimiter, web3Signup);

/**
 * POST /api/auth/verify-otp
 * Verify phone OTP. Activates user and returns JWT tokens.
 */
router.post("/verify-otp", otpLimiter, verifyOtp);

/**
 * POST /api/auth/resend-otp
 * Resend phone OTP. Enforces 60-second cooldown.
 */
router.post("/resend-otp", otpLimiter, resendOtp);

/**
 * POST /api/auth/login
 * Login with email/username + password. Only ACTIVE users can login.
 */
router.post("/login", authLimiter, login);

/**
 * POST /api/auth/web3-login
 * Login with a MetaMask wallet. Only ACTIVE users can login.
 */
router.post("/web3-login", authLimiter, web3Login);

/**
 * POST /api/auth/refresh
 * Refresh access token using a valid refresh token.
 */
router.post("/refresh", refreshToken);

export default router;
