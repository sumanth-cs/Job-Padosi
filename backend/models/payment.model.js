import mongoose from 'mongoose';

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
    enum: ['subscription', 'featured_job', 'profile_promotion'],
    required: [true, 'Payment type is required'],
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: function () {
      return this.type === 'featured_job';
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Payment', paymentSchema);