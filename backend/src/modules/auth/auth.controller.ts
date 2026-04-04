import { NextFunction, Request, Response } from "express";
import {
  loginService,
  refreshTokenService,
  resendOtpService,
  signupService,
  web3SignupService,
  web3LoginService,
  verifyOtpService,
} from "./auth.service";
import { z } from "zod";

// ─── Validation Schemas ───────────────────────────────────

const signupSchema = z.object({
  name: z.string().min(2).max(100),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  email: z.string().email("Invalid email address"),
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

const web3SignupSchema = z.object({
  metamaskAddress: z
    .string()
    .min(42, "Invalid MetaMask Address")
    .max(42, "Invalid MetaMask Address"),
  role: z.enum(["farmer", "buyer"], { required_error: "Role is required" }),
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .min(10)
    .max(15)
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format (use E.164 format like +91...)"),
});

const verifyOtpSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  emailOtp: z.string().length(6).optional(),
  phoneOtp: z.string().length(6).optional(),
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
  type: z.enum(["email", "phone", "both"]),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

// ─── Controllers ──────────────────────────────────────────

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = signupSchema.parse(req.body);
    const result = await signupService(data);
    res.status(201).json({ success: true, ...result });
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
    next(error.statusCode ? error : error);
  }
};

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
    next(error.statusCode ? error : error);
  }
};

export const verifyOtp = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = verifyOtpSchema.parse(req.body);

    if (!data.emailOtp && !data.phoneOtp) {
      res.status(400).json({
        success: false,
        message: "At least one OTP (email or phone) is required.",
      });
      return;
    }

    const result = await verifyOtpService(data);
    res.status(200).json({ success: true, ...result });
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

export const resendOtp = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = resendOtpSchema.parse(req.body);
    const result = await resendOtpService(data.userId, data.type);
    res.status(200).json({ success: true, ...result });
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
