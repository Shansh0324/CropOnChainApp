import twilio from "twilio";
import { env } from "../config/env";
import { logger } from "./logger";

/**
 * Normalize phone number to E.164 format for Twilio
 * - 10-digit Indian numbers → +91XXXXXXXXXX
 * - Numbers starting with country code but no + → +XXXXXXXXXXX
 */
const normalizePhone = (phone: string): string => {
  // Remove spaces, dashes, parentheses
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");

  // Already in E.164 format
  if (cleaned.startsWith("+")) return cleaned;

  // 10-digit Indian number → prepend +91
  if (cleaned.length === 10 && /^\d+$/.test(cleaned)) {
    return `+91${cleaned}`;
  }

  // Number with country code but missing + (e.g. 919334832718)
  if (cleaned.length > 10 && /^\d+$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  return cleaned;
};

/**
 * Get a configured Twilio client
 */
const getTwilioClient = () => {
  return twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
};

/**
 * Send an OTP via SMS using Twilio Verify API
 * Twilio generates and sends the OTP automatically
 */
export const sendOtpSms = async (to: string): Promise<void> => {
  try {
    // Skip SMS in development if Twilio is not configured properly
    if (
      !env.TWILIO_ACCOUNT_SID ||
      !env.TWILIO_AUTH_TOKEN ||
      !env.TWILIO_VERIFY_SERVICE_SID ||
      env.TWILIO_AUTH_TOKEN === env.TWILIO_ACCOUNT_SID // clearly wrong credentials
    ) {
      logger.warn(`[DEV MODE] SMS OTP requested for ${to} — Twilio not configured properly, skipping.`);
      return;
    }

    const client = getTwilioClient();

    const formattedTo = normalizePhone(to);

    await client.verify.v2
      .services(env.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to: formattedTo, channel: "sms" });

    logger.info(`Phone normalized: ${to} → ${formattedTo}`);

    logger.info(`OTP SMS sent to ${to} via Twilio Verify`);
  } catch (error) {
    logger.error(`Failed to send OTP SMS to ${to}:`, error);
    throw new Error("Failed to send verification SMS");
  }
};

/**
 * Verify an OTP code submitted by the user via Twilio Verify API
 * Returns true if the code is correct, false otherwise
 */
export const verifyOtpSms = async (to: string, code: string): Promise<boolean> => {
  try {
    // In dev mode without proper Twilio config, skip verification
    if (
      !env.TWILIO_ACCOUNT_SID ||
      !env.TWILIO_AUTH_TOKEN ||
      !env.TWILIO_VERIFY_SERVICE_SID ||
      env.TWILIO_AUTH_TOKEN === env.TWILIO_ACCOUNT_SID
    ) {
      logger.warn(`[DEV MODE] SMS OTP verification for ${to} — Twilio not configured properly, auto-approving.`);
      return true;
    }

    const client = getTwilioClient();

    const formattedTo = normalizePhone(to);

    const check = await client.verify.v2
      .services(env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: formattedTo, code });

    if (check.status === "approved") {
      logger.info(`OTP verified successfully for ${to}`);
      return true;
    }

    logger.warn(`OTP verification failed for ${to}: status=${check.status}`);
    return false;
  } catch (error) {
    logger.error(`Failed to verify OTP for ${to}:`, error);
    return false;
  }
};
