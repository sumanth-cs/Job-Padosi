import mongoose from 'mongoose';

const paymentConfigSchema = new mongoose.Schema({
  razorpayLink: {
    type: String,
    default: 'https://razorpay.me/@jobpadosi'
  },
  upiId: {
    type: String,
    default: ''
  },
  bankDetails: {
    accountHolderName: { type: String, default: '' },
    accountNumber: { type: String, default: '' },
    ifscCode: { type: String, default: '' },
    bankName: { type: String, default: '' },
    branchName: { type: String, default: '' },
    qrCodeUrl: { type: String, default: '' }
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'bank'],
    default: 'razorpay'
  },
  // Make these fields optional with defaults instead of required
  stripeAccountId: {
    type: String,
    default: 'default_stripe_account_id'
  },
  subscriptionPlans: [{
    name: { type: String, default: 'Basic' },
    amount: { type: Number, default: 10, min: [0, 'Amount must be non-negative'] },
    currency: { type: String, enum: ['usd', 'inr', 'eur'], default: 'usd' },
    description: { type: String, default: 'Basic subscription plan' },
  }],
  featuredJobPrice: {
    amount: { type: Number, default: 50, min: [0, 'Amount must be non-negative'] },
    currency: { type: String, enum: ['usd', 'inr', 'eur'], default: 'usd' },
  },
  profilePromotionPrice: {
    amount: { type: Number, default: 30, min: [0, 'Amount must be non-negative'] },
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

// Add a static method to get or create config
paymentConfigSchema.statics.getConfig = async function() {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

export default mongoose.model('PaymentConfig', paymentConfigSchema);