// backend/models/otp.model.js
import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: function() { return !this.phone; },
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
  },
  phone: {
    type: String,
    required: function() { return !this.email; },
    match: [/^\+\d{10,15}$/, 'Please enter a valid phone number in E.164 format']
  },
  otp: {
    type: String,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: '0s' } // Automatically delete expired documents
  },
  purpose: {
    type: String,
    enum: ['signup', 'login', 'password-reset'],
    required: true,
    index: true
  },
  verified: {
    type: Boolean,
    default: false,
    index: true
  }
}, { 
  timestamps: true 
});

// Compound indexes for faster queries
otpSchema.index({ email: 1, purpose: 1, verified: 1 });
otpSchema.index({ phone: 1, purpose: 1, verified: 1 });

export default mongoose.model('OTP', otpSchema);