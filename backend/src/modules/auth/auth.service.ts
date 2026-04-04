import bcrypt from "bcrypt";
import crypto from "crypto";
import { env } from "../../config/env";
import OTP from "../../models/otp.model";
import User, { IUser, ILocation } from "../../models/user.model";
import { generateTokenPair, TokenPayload, verifyRefreshToken } from "../../utils/jwt";
import { logger } from "../../utils/logger";
import { sendOtpSms, verifyOtpSms } from "../../utils/sms";

const SALT_ROUNDS = 12;

// ─── Helpers ─────────────────────────────────────────────

/**
 * Create an OTP record and send a phone OTP via Twilio
 */
const createAndSendPhoneOtp = async (userId: string, phone: string): Promise<void> => {
  // Twilio Verify manages the actual OTP code internally.
  // We store a placeholder so we can track attempts and cooldown.
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  await OTP.findOneAndUpdate(
    { userId },
    {
      userId,
      otp: "TWILIO_MANAGED",
      expiresAt,
      attempts: 0,
      lastSentAt: new Date(),
    },
    { upsert: true, new: true }
  );

  try {
    await sendOtpSms(phone);
  } catch (error) {
    logger.error("Failed to send phone OTP", error);
  }
};

/**
 * Activate user and return JWT tokens.
 */
const activateUser = async (user: IUser) => {
  user.status = "ACTIVE";
  user.isPhoneVerified = true;
  await user.save();

  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email || "",
  };
  const tokens = generateTokenPair(payload);

  return {
    ...tokens,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      profileImage: user.profileImage,
      location: user.location,
      metamaskAddress: user.metamaskAddress,
      farmerId: user.farmerId,
      role: user.role,
    },
  };
};

// ─── Registration ────────────────────────────────────────

/**
 * Start Registration Service
 * - Validates uniqueness
 * - Hashes password
 * - Creates user with status PENDING
 * - Sends phone OTP
 */
export const startRegistrationService = async (data: {
  name: string;
  username: string;
  email?: string;
  phone: string;
  password: string;
}) => {
  const { name, username, email, phone, password } = data;

  // Build uniqueness check
  const orConditions: Record<string, string>[] = [{ username }, { phone }];
  if (email) orConditions.push({ email });

  const existingUser = await User.findOne({ $or: orConditions });

  if (existingUser) {
    let field = "username";
    if (existingUser.phone === phone) field = "phone";
    if (email && existingUser.email === email) field = "email";
    throw Object.assign(new Error(`An account with this ${field} already exists.`), {
      statusCode: 409,
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Create PENDING user
  const user = await User.create({
    name,
    username,
    email: email || undefined,
    phone,
    password: hashedPassword,
    status: "PENDING",
  });

  // Send phone OTP
  await createAndSendPhoneOtp(user._id.toString(), phone);

  return {
    userId: user._id,
    message: "Account created. Please verify your phone number.",
  };
};

/**
 * Web3 Signup / Onboarding Service
 * - Creates user without password, with status PENDING
 * - Assigns MetaMask address, FarmerId (if farmer)
 * - Sends phone OTP
 */
export const web3SignupService = async (data: {
  metamaskAddress: string;
  role: "farmer" | "buyer";
  name: string;
  phone: string;
  pinCode?: string;
  location?: ILocation;
}) => {
  const { metamaskAddress, role, name, phone, pinCode, location } = data;

  // Build uniqueness check
  const orConditions: Record<string, string>[] = [{ metamaskAddress }, { phone }];

  const existingUser = await User.findOne({ $or: orConditions });

  if (existingUser) {
    let field = "phone";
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
    phone,
    pinCode,
    location,
    farmerId,
    status: "PENDING",
  });

  // Send phone OTP
  await createAndSendPhoneOtp(user._id.toString(), phone);

  return {
    userId: user._id,
    message: "Web3 account created. Please verify your phone number.",
  };
};

// ─── OTP Verification ────────────────────────────────────

/**
 * Verify Phone OTP Service
 * - Finds OTP record for the user
 * - Checks attempts
 * - Verifies via Twilio
 * - Activates user and issues JWT tokens
 */
export const verifyPhoneOtpService = async (data: {
  userId: string;
  otp: string;
}) => {
  const { userId, otp } = data;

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

  // Verify via Twilio
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  const isValid = await verifyOtpSms(user.phone, otp);
  if (!isValid) {
    throw Object.assign(new Error("Invalid OTP."), { statusCode: 400 });
  }

  // Delete the OTP record
  await OTP.deleteOne({ _id: otpDoc._id });

  // Activate user and return tokens
  const result = await activateUser(user);

  return {
    message: "Phone verified. Account is now active.",
    verified: true,
    ...result,
  };
};

// ─── Resend OTP ──────────────────────────────────────────

/**
 * Resend Phone OTP Service
 * - Enforces cooldown
 * - Generates new OTP, replaces old
 */
export const resendOtpService = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error("User not found."), { statusCode: 404 });
  }

  // Already verified?
  if (user.isPhoneVerified) {
    throw Object.assign(new Error("Phone is already verified."), { statusCode: 400 });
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

  // Send new OTP
  await createAndSendPhoneOtp(userId, user.phone);

  return { message: "OTP resent successfully." };
};

// ─── Login ───────────────────────────────────────────────

/**
 * Login Service
 * - Validates credentials
 * - Checks user status is ACTIVE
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
  if (!user.password) {
    throw Object.assign(new Error("This account uses Web3 login."), { statusCode: 400 });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw Object.assign(new Error("Invalid credentials."), { statusCode: 401 });
  }

  // Check user status — must be ACTIVE
  if (user.status !== "ACTIVE") {
    return {
      verified: false,
      userId: user._id,
      isPhoneVerified: user.isPhoneVerified,
      message: "Please complete phone verification before logging in.",
    };
  }

  // Generate tokens
  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email || "",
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
      location: user.location,
      metamaskAddress: user.metamaskAddress,
      farmerId: user.farmerId,
    },
  };
};

/**
 * Web3 Login Service
 * - Logs in a returning wallet user
 * - Checks user status is ACTIVE
 * - Issues tokens if verified
 */
export const web3LoginService = async (metamaskAddress: string) => {
  const user = await User.findOne({ metamaskAddress: metamaskAddress.toLowerCase() });

  if (!user) {
    throw Object.assign(new Error("No account found for this wallet."), { statusCode: 404 });
  }

  // Check user status — must be ACTIVE
  if (user.status !== "ACTIVE") {
    return {
      verified: false,
      userId: user._id,
      isPhoneVerified: user.isPhoneVerified,
      message: "Please complete phone verification before logging in.",
    };
  }

  // Generate tokens
  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email || "",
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
      profileImage: user.profileImage,
      location: user.location,
      metamaskAddress: user.metamaskAddress,
      farmerId: user.farmerId,
    },
  };
};

// ─── Refresh Token ───────────────────────────────────────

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
    email: user.email || "",
  };

  return generateTokenPair(payload);
};
