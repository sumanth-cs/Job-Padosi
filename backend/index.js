import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { config } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import jobRoutes from './routes/job.routes.js';
import profileRoutes from './routes/profile.routes.js';
import applicationRoutes from './routes/application.routes.js';
import messageRoutes from './routes/message.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import adminRoutes from './routes/admin.routes.js';
import reviewRoutes from './routes/review.routes.js';
import resourceRoutes from './routes/resource.routes.js';
import employerRoutes from './routes/employer.routes.js';
// import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { notFound, errorHandler } from './middleware/error.middleware.js';

// Compute __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();

// // Security Middleware
// app.use(helmet());
// app.use(helmet.contentSecurityPolicy({
//   directives: {
//     defaultSrc: ["'self'", 'https://job-padosi-website.onrender.com'],
//     scriptSrc: [
//       "'self'",
//       "'unsafe-inline'",
//       'https://js.stripe.com',
//     ],
//     styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
//     imgSrc: [
//       "'self'",
//       'data:',
//       'https://job-padosi-website.onrender.com',
//       'https://*.cloudinary.com',
//     ],
//     connectSrc: [
//       "'self'",
//       'https://job-padosi-website.onrender.com',
//       'http://localhost:5173',
//       'https://api.stripe.com',
//       'https://js.stripe.com',
//     ],
//     fontSrc: ["'self'", 'https://fonts.gstatic.com'],
//     objectSrc: ["'none'"],
//     mediaSrc: ["'self'"],
//     frameSrc: ["'self'", 'https://js.stripe.com'],
//   },
// }));
// app.disable('x-powered-by');

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // 500 requests per 15 minutes
  message: 'Too many requests from this IP, please try again later',
});
app.use('/api/', limiter);

// CORS Configuration
const allowedOrigins = [
  'https://job-padosi-website.onrender.com',
  'http://localhost:5173',
  config.frontendUrl,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy does not allow access from ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Log response headers for debugging CORS
app.use((req, res, next) => {
  res.on('finish', () => {
    // console.log(`Response headers for ${req.url}:`, res.getHeaders());
  });
  next();
});

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// Static Files and Assets
const frontendDist = path.join(__dirname, '../frontend/dist');
app.use(
  '/assets',
  express.static(path.join(frontendDist, 'assets'), {
    maxAge: '10d',
    index: false,
    fallthrough: false,
  })
);
app.use(
  express.static(frontendDist, {
    maxAge: '10d',
    index: false,
  })
);

// Routes
app.get('/api', (req, res) => {
  res.json({ message: 'Job Padosi API' });
});
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/employer', employerRoutes);

// SPA Fallback (for React Router)
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB
connectDB();

// Start the server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});