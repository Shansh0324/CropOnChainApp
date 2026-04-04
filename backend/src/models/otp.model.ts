import mongoose, { Document, Schema } from "mongoose";

export interface IOTP extends Document {
  userId: mongoose.Types.ObjectId;
  emailOtp?: string;
  emailOtpExpires?: Date;
  attempts: number;
  lastSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const otpSchema = new Schema<IOTP>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    emailOtp: {
      type: String,
    },

    emailOtpExpires: {
      type: Date,
    },

    attempts: {
      type: Number,
      default: 0,
    },

    lastSentAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// TTL index: automatically delete OTP documents 10 minutes after creation
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

export default mongoose.model<IOTP>("OTP", otpSchema);
