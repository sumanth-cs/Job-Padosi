import mongoose from 'mongoose';

// Define the Payment schema
const paymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount must be non-negative'],
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    enum: ['usd', 'inr', 'eur'],
    default: 'usd',
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  },
  stripeId: {
    type: String,
    required: [true, 'Stripe ID is required'],
    unique: true,
  },
  type: {
    type: String,
    enum: ['subscription', 'featured_job'],
    required: [true, 'Payment type is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the Payment model
export default mongoose.model('Payment', paymentSchema);