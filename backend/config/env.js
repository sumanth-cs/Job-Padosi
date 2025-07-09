import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/job-padosi',
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret',
  emailUser: process.env.EMAIL_USER || 'your-email@gmail.com',
  emailPass: process.env.EMAIL_PASS || 'your-app-specific-password',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'your_stripe_secret_key',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'your_stripe_webhook_secret',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};