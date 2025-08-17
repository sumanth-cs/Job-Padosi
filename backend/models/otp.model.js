import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    purpose: {
      type: String,
      required: true,
      enum: ['signup', 'login'],
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

otpSchema.index({ email: 1, purpose: 1 }, { sparse: true });
otpSchema.index({ phone: 1, purpose: 1 }, { sparse: true });

const OTP = mongoose.model('OTP', otpSchema);

export default OTP;