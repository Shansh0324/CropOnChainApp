import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "./logger";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/**
 * Send an OTP email to the user
 */
export const sendOtpEmail = async (
  to: string,
  otp: string
): Promise<void> => {
  try {
    const mailOptions = {
      from: `"CropOnChain" <${env.SMTP_USER}>`,
      to,
      subject: "Your CropOnChain Verification Code",
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f8fdf5; border-radius: 12px;">
          <h2 style="color: #1a1a1a; margin-bottom: 8px;">Verify Your Email</h2>
          <p style="color: #555; font-size: 15px;">
            Use the code below to verify your CropOnChain account. This code is valid for ${env.OTP_EXPIRY_MINUTES} minutes.
          </p>
          <div style="background: #e8f5dc; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
            <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1a1a1a;">${otp}</span>
          </div>
          <p style="color: #999; font-size: 13px;">
            If you didn't request this code, please ignore this email.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    logger.info(`OTP email sent to ${to}`);
  } catch (error) {
    logger.error(`Failed to send OTP email to ${to}:`, error);
    throw new Error("Failed to send verification email");
  }
};
