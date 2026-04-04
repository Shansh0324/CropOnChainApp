import bcrypt from "bcrypt";
import crypto from "crypto";
import { env } from "../../config/env";
import OTP from "../../models/otp.model";
import User, { IUser } from "../../models/user.model";
import { sendOtpEmail } from "../../utils/email";
import { generateTokenPair, TokenPayload, verifyRefreshToken } from "../../utils/jwt";
import { logger } from "../../utils/logger";
import { sendOtpSms, verifyOtpSms } from "../../utils/sms";

const SALT_ROUNDS = 12;

/**
 * Generate a 6-digit OTP
 */
const generateOtp = (): string => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Signup Service
 * - Validates uniqueness
 * - Hashes password
 * - Creates user (unverified)
 * - Generates OTPs
 * - Sends via email + SMS
 */
export const signupService = async (data: {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
}) => {
  const { name, username, email, phone, password } = data;

  // Check for existing users
  const existingUser = await User.findOne({
    $or: [{ email }, { username }, { phone }],
  });

  if (existingUser) {
    let field = "email";
    if (existingUser.username === username) field = "username";
    if (existingUser.phone === phone) field = "phone";
    throw Object.assign(new Error(`An account with this ${field} already exists.`), {
      statusCode: 409,
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Create user
  const user = await User.create({
    name,
    username,
    email,
    phone,
    password: hashedPassword,
  });

  // Generate email OTP (phone OTP is handled by Twilio Verify)
  const emailOtp = generateOtp();
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  // Delete any existing OTPs for this user
  await OTP.deleteMany({ userId: user._id });

  // Store email OTP (phone OTP is managed by Twilio Verify)
  await OTP.create({
    userId: user._id,
    emailOtp,
    emailOtpExpires: expiresAt,
    lastSentAt: new Date(),
  });

  // Send OTPs (fire and don't block)
  try {
    await Promise.allSettled([
      sendOtpEmail(email, emailOtp),
      sendOtpSms(phone),
    ]);
  } catch (error) {
    logger.error("Failed to send OTPs during signup", error);
  }

  return {
    userId: user._id,
    message: "Account created. Please verify your email and phone number.",
  };
};

/**
 * Web3 Signup / Onboarding Service
 * - Creates user without password
 * - Assigns MetaMask address, FarmerId (if farmer)
 * - Sends OTPs
 */
export const web3SignupService = async (data: {
  metamaskAddress: string;
  role: "farmer" | "buyer";
  name: string;
  email: string;
  phone: string;
}) => {
  const { metamaskAddress, role, name, email, phone } = data;

  // Check if wallet or email/phone is already in use
  const existingUser = await User.findOne({
    $or: [{ metamaskAddress }, { email }, { phone }],
  });

  if (existingUser) {
    let field = "email";
    if (existingUser.phone === phone) field = "phone";
    if (existingUser.metamaskAddress === metamaskAddress) field = "wallet address";
    throw Object.assign(new Error(`An account with this ${field} already exists.`), {
      statusCode: 409,
    });
  }

  // Generate a random unique Farmer ID if role is farmer
  let farmerId;
  if (role === "farmer") {
    farmerId = `FARM-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  }

  const user = await User.create({
    metamaskAddress: metamaskAddress.toLowerCase(),
    role,
    name,
    email: email.toLowerCase(),
    phone,
    farmerId,
  });

  // Generate email OTP (phone OTP is handled by Twilio Verify)
  const emailOtp = generateOtp();
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  // Store email OTP
  await OTP.deleteMany({ userId: user._id });
  await OTP.create({
    userId: user._id,
    emailOtp,
    emailOtpExpires: expiresAt,
    lastSentAt: new Date(),
  });

  // Send OTPs
  try {
    await Promise.allSettled([
      sendOtpEmail(user.email, emailOtp),
      sendOtpSms(user.phone),
    ]);
  } catch (error) {
    logger.error("Failed to send OTPs during Web3 signup", error);
  }

  return {
    userId: user._id,
    message: "Web3 account created. Please verify your email and phone number.",
  };
};

/**
 * Verify OTP Service
 * - Validates OTPs
 * - Checks expiry & attempts
 * - Marks user as verified
 * - Issues JWT tokens
 */
export const verifyOtpService = async (data: {
  userId: string;
  emailOtp?: string;
  phoneOtp?: string;
}) => {
  const { userId, emailOtp, phoneOtp } = data;

  const otpDoc = await OTP.findOne({ userId });

  if (!otpDoc) {
    throw Object.assign(new Error("No OTP found. Please request a new one."), {
      statusCode: 404,
    });
  }

  // Check max attempts
  if (otpDoc.attempts >= env.OTP_MAX_ATTEMPTS) {
    await OTP.deleteOne({ _id: otpDoc._id });
    throw Object.assign(
      new Error("Maximum OTP attempts exceeded. Please request a new code."),
      { statusCode: 429 }
    );
  }

  // Increment attempts
  otpDoc.attempts += 1;
  await otpDoc.save();

  const now = new Date();
  let emailVerified = false;
  let phoneVerified = false;

  // Verify email OTP
  if (emailOtp) {
    if (!otpDoc.emailOtp || !otpDoc.emailOtpExpires) {
      throw Object.assign(new Error("Email OTP not found."), { statusCode: 400 });
    }
    if (now > otpDoc.emailOtpExpires) {
      throw Object.assign(new Error("Email OTP has expired."), { statusCode: 400 });
    }
    if (otpDoc.emailOtp !== emailOtp) {
      throw Object.assign(new Error("Invalid email OTP."), { statusCode: 400 });
    }
    emailVerified = true;
  }

  // Verify phone OTP via Twilio Verify
  if (phoneOtp) {
    const user = await User.findById(userId);
    if (!user) {
      throw Object.assign(new Error("User not found."), { statusCode: 404 });
    }
    const isValid = await verifyOtpSms(user.phone, phoneOtp);
    if (!isValid) {
      throw Object.assign(new Error("Invalid phone OTP."), { statusCode: 400 });
    }
    phoneVerified = true;
  }

  // Update user verification status
  const updateFields: Partial<IUser> = {};
  if (emailVerified) updateFields.isEmailVerified = true;
  if (phoneVerified) updateFields.isPhoneVerified = true;

  const user = await User.findByIdAndUpdate(userId, updateFields, { new: true });

  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  // Delete OTP after successful verification
  await OTP.deleteOne({ _id: otpDoc._id });

  // Issue tokens if both are verified
  const isFullyVerified = user.isEmailVerified && user.isPhoneVerified;

  if (isFullyVerified) {
    const payload: TokenPayload = {
      userId: user._id.toString(),
      email: user.email,
    };
    const tokens = generateTokenPair(payload);

    return {
      message: "Verification complete.",
      verified: true,
      ...tokens,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
      },
    };
  }

  return {
    message: "OTP verified successfully.",
    verified: false,
    isEmailVerified: user.isEmailVerified,
    isPhoneVerified: user.isPhoneVerified,
  };
};

/**
 * Resend OTP Service
 * - Enforces cooldown
 * - Generates new OTPs
 */
export const resendOtpService = async (userId: string, type: "email" | "phone" | "both") => {
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  // Check cooldown
  const existingOtp = await OTP.findOne({ userId });
  if (existingOtp?.lastSentAt) {
    const secondsSinceLastSend =
      (Date.now() - existingOtp.lastSentAt.getTime()) / 1000;
    if (secondsSinceLastSend < env.OTP_RESEND_COOLDOWN_SECONDS) {
      const waitTime = Math.ceil(
        env.OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSend
      );
      throw Object.assign(
        new Error(`Please wait ${waitTime} seconds before requesting a new OTP.`),
        { statusCode: 429 }
      );
    }
  }

  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);
  const updateData: Record<string, unknown> = {
    attempts: 0,
    lastSentAt: new Date(),
  };

  if (type === "email" || type === "both") {
    const emailOtp = generateOtp();
    updateData.emailOtp = emailOtp;
    updateData.emailOtpExpires = expiresAt;
    await sendOtpEmail(user.email, emailOtp);
  }

  if (type === "phone" || type === "both") {
    // Phone OTP is handled entirely by Twilio Verify
    await sendOtpSms(user.phone);
  }

  await OTP.findOneAndUpdate(
    { userId },
    updateData,
    { upsert: true, new: true }
  );

  return { message: "OTP resent successfully." };
};

/**
 * Login Service
 * - Validates credentials
 * - Checks verification status
 * - Returns JWT tokens
 */
export const loginService = async (data: {
  emailOrUsername: string;
  password: string;
}) => {
  const { emailOrUsername, password } = data;

  // Find user by email or username
  const user = await User.findOne({
    $or: [
      { email: emailOrUsername.toLowerCase() },
      { username: emailOrUsername.toLowerCase() },
    ],
  });

  if (!user) {
    throw Object.assign(new Error("Invalid credentials."), { statusCode: 401 });
  }

  // Check password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw Object.assign(new Error("Invalid credentials."), { statusCode: 401 });
  }

  // Check verification
  if (!user.isEmailVerified || !user.isPhoneVerified) {
    return {
      verified: false,
      userId: user._id,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      message: "Please complete verification before logging in.",
    };
  }

  // Generate tokens
  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email,
  };
  const tokens = generateTokenPair(payload);

  return {
    verified: true,
    ...tokens,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      profileImage: user.profileImage,
      metamaskAddress: user.metamaskAddress,
      farmerId: user.farmerId,
    },
  };
};

/**
 * Web3 Login Service
 * - Logs in a returning wallet user
 * - Issues tokens if verified
 */
export const web3LoginService = async (metamaskAddress: string) => {
  const user = await User.findOne({ metamaskAddress: metamaskAddress.toLowerCase() });

  if (!user) {
    throw Object.assign(new Error("No account found for this wallet."), { statusCode: 404 });
  }

  // Check verification
  if (!user.isEmailVerified || !user.isPhoneVerified) {
    return {
      verified: false,
      userId: user._id,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      message: "Please complete verification before logging in.",
    };
  }

  // Generate tokens
  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email,
  };
  const tokens = generateTokenPair(payload);

  return {
    verified: true,
    ...tokens,
    user: {
      id: user._id,
      name: user.name,
      role: user.role,
      email: user.email,
      phone: user.phone,
      metamaskAddress: user.metamaskAddress,
      farmerId: user.farmerId,
    },
  };
};

/**
 * Refresh Token Service
 * - Validates refresh token
 * - Issues new token pair
 */
export const refreshTokenService = async (refreshToken: string) => {
  const decoded = verifyRefreshToken(refreshToken);

  const user = await User.findById(decoded.userId);
  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email,
  };

  return generateTokenPair(payload);
};
