import { NextFunction, Request, Response } from "express";
import {
  loginService,
  refreshTokenService,
  resendOtpService,
  startRegistrationService,
  web3SignupService,
  web3LoginService,
  verifyPhoneOtpService,
} from "./auth.service";
import { z } from "zod";

// ─── Validation Schemas ───────────────────────────────────

const startRegistrationSchema = z.object({
  name: z.string().min(2).max(100),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  email: z.string().email("Invalid email address").optional(),
  phone: z
    .string()
    .min(10)
    .max(15)
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format (use E.164 format like +91...)"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

const locationSchema = z.object({
  address: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const web3SignupSchema = z.object({
  metamaskAddress: z
    .string()
    .min(42, "Invalid MetaMask Address")
    .max(42, "Invalid MetaMask Address"),
  role: z.enum(["farmer", "buyer"], { required_error: "Role is required" }),
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  phone: z
    .string()
    .min(10)
    .max(15)
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format (use E.164 format like +91...)"),
  pinCode: z.string().max(10).optional(),
  location: locationSchema.optional(),
});

const verifyPhoneOtpSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

const loginSchema = z.object({
  emailOrUsername: z.string().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

const web3LoginSchema = z.object({
  metamaskAddress: z
    .string()
    .min(42, "Invalid MetaMask Address")
    .max(42, "Invalid MetaMask Address"),
});

const resendOtpSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

// ─── Helper: Handle Zod + App errors ─────────────────────

const handleControllerError = (
  error: any,
  res: Response,
  next: NextFunction
): void => {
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
};

// ─── Controllers ──────────────────────────────────────────

/**
 * POST /api/auth/start-registration
 */
export const startRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = startRegistrationSchema.parse(req.body);
    const result = await startRegistrationService(data);
    res.status(201).json({ success: true, ...result });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};

/**
 * POST /api/auth/web3-signup
 */
export const web3Signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = web3SignupSchema.parse(req.body);
    const result = await web3SignupService(data);
    res.status(201).json({ success: true, ...result });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};

/**
 * POST /api/auth/verify-otp
 */
export const verifyOtp = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = verifyPhoneOtpSchema.parse(req.body);
    const result = await verifyPhoneOtpService(data);
    res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};

/**
 * POST /api/auth/resend-otp
 */
export const resendOtp = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = resendOtpSchema.parse(req.body);
    const result = await resendOtpService(data.userId);
    res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};

/**
 * POST /api/auth/login
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginService(data);
    res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};

/**
 * POST /api/auth/web3-login
 */
export const web3Login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = web3LoginSchema.parse(req.body);
    const result = await web3LoginService(data.metamaskAddress);
    res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};

/**
 * POST /api/auth/refresh
 */
export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = refreshSchema.parse(req.body);
    const tokens = await refreshTokenService(data.refreshToken);
    res.status(200).json({ success: true, ...tokens });
  } catch (error: any) {
    handleControllerError(error, res, next);
  }
};
