import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  profileImage?: string;
  metamaskAddress?: string;
  farmerId?: string;
  role?: "farmer" | "buyer";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    username: {
      type: String,
      required: [
        function (this: any) {
          return !this.metamaskAddress;
        },
        "Username is required",
      ],
      unique: true,
      sparse: true,
      index: true,
      trim: true,
      lowercase: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      index: true,
      trim: true,
    },

    password: {
      type: String,
      required: [
        function (this: any) {
          return !this.metamaskAddress;
        },
        "Password is required",
      ],
      minlength: [8, "Password must be at least 8 characters"],
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isPhoneVerified: {
      type: Boolean,
      default: false,
    },

    profileImage: {
      type: String,
      default: undefined,
    },

    metamaskAddress: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },

    farmerId: {
      type: String,
      unique: true,
      sparse: true,
    },

    role: {
      type: String,
      enum: ["farmer", "buyer"],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IUser>("User", userSchema);
