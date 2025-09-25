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
import companyRoutes from './routes/company.routes.js';
import contactRoutes from './routes/contact.routes.js';
import socialMediaRoutes from './routes/socialMedia.routes.js';
import websiteSettingsRoutes from './routes/websiteSettings.routes.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { notFound, errorHandler } from './middleware/error.middleware.js';

// Compute __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();

// HTTPS redirect for production
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] !== 'https' && process.env.NODE_ENV === 'production') {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});

// Request Logging Middleware
app.use((req, res, next) => {
  //console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // 500 requests per 15 minutes
  message: 'Too many requests from this IP, please try again later',
});
app.use('/api/', limiter);

// CORS Configuration
const allowedOrigins = [
  'https://job-padosi-website-91cb.onrender.com',
  'https://jobpadosi.com',
  'https://www.jobpadosi.com',
  'http://localhost:5173',
  config.frontendUrl,
].filter(Boolean);

// Enhanced CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin
    if (!origin) return callback(null, true);
    
    // Check exact matches
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // Check subdomains of jobpadosi.com
    if (origin.endsWith('.jobpadosi.com')) {
      return callback(null, true);
    }
    
    callback(new Error(`CORS not allowed for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 204,
}));


// Explicit CORS headers for preflight requests
app.options('*', cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.jobpadosi.com')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// API Routes (place before static file serving)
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
app.use('/api/companies', companyRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/social-media', socialMediaRoutes);
app.use('/api/settings', websiteSettingsRoutes);

// Static Files and Assets (place after API routes)
const frontendDist = path.join(__dirname, '../frontend/dist');
app.use(
  '/assets',
  express.static(path.join(frontendDist, 'assets'), {
    maxAge: '30d',
    index: false,
    fallthrough: false,
  })
);
app.use(
  express.static(frontendDist, {
    maxAge: '30d',
    index: false,
  })
);

// SPA Fallback (for React Router, place last)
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
  //console.log(`Server running on port ${PORT}`);
});