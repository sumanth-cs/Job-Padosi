import mongoose from 'mongoose';

const paymentConfigSchema = new mongoose.Schema({
  stripeAccountId: {
    type: String,
    required: [true, 'Stripe Account ID is required'],
    trim: true,
  },
  subscriptionPlans: [
    {
      name: { type: String, required: true, trim: true },
      amount: { type: Number, required: true, min: [0, 'Amount must be non-negative'] },
      currency: { type: String, enum: ['usd', 'inr', 'eur'], default: 'usd' },
      description: { type: String, trim: true },
    },
  ],
  featuredJobPrice: {
    amount: { type: Number, required: true, min: [0, 'Amount must be non-negative'] },
    currency: { type: String, enum: ['usd', 'inr', 'eur'], default: 'usd' },
  },
  profilePromotionPrice: {
    amount: { type: Number, required: true, min: [0, 'Amount must be non-negative'] },
    currency: { type: String, enum: ['usd', 'inr', 'eur'], default: 'usd' },
  },
  currency: {
    type: String,
    enum: ['usd', 'inr', 'eur'],
    default: 'usd',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('PaymentConfig', paymentConfigSchema);