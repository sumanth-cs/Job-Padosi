import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb+srv://nishijobpadosi:NEUBV5pSvQGWfJ6C@cluster0.yuplaop.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
  jwtSecret: process.env.JWT_SECRET || 'sumanthshetty698',
  emailUser: process.env.EMAIL_USER || '',
  emailPass: process.env.EMAIL_PASS || '',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'your_stripe_secret_key',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'your_stripe_webhook_secret',
  frontendUrl: process.env.FRONTEND_URL || 'https://job-padosi-website.onrender.com',
};