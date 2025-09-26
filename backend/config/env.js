// import dotenv from 'dotenv';
// dotenv.config();

// export const config = {
//   port: process.env.PORT || 5000,
//   mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/job-padosi',
//   jwtSecret: process.env.JWT_SECRET || 'sumanthshetty698',
//   emailHost: process.env.EMAIL_HOST || 'smtp.gmail.com',
//   emailPort: process.env.EMAIL_PORT || 587,
//   emailUser: process.env.EMAIL_USER || '',
//   emailPass: process.env.EMAIL_PASS || '',
//   googleClientId: process.env.GOOGLE_CLIENT_ID || '',
//   googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
//   stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'your_stripe_secret_key',
//   stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'your_stripe_webhook_secret',
//   stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_your_stripe_publishable_key',
//   frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
//   nodeEnv: process.env.NODE_ENV || 'development',
// };

import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/job-padosi',
  jwtSecret: process.env.JWT_SECRET || 'jobpadosi123',
  emailHost: process.env.EMAIL_HOST || 'smtp.gmail.com',
  emailPort: process.env.EMAIL_PORT || 587,
  emailUser: process.env.EMAIL_USER || 'nishijobpadosi@gmail.com', 
  emailPass: process.env.EMAIL_PASS || '', 
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'your_stripe_secret_key',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'your_stripe_webhook_secret',
  stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_your_stripe_publishable_key',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
};