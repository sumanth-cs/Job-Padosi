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
import exportRoutes from './routes/export.routes.js';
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

// Fix for rate limiting warning - Add trust proxy configuration
app.set('trust proxy', 1); // Trust first proxy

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

// CORS Configuration - SIMPLIFIED VERSION
// Replace your current CORS setup with this:
const allowedOrigins = [
  'https://jobpadosi.com',
  'https://www.jobpadosi.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

// Enhanced CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Check each allowed origin
    if (allowedOrigins.some(allowedOrigin => {
      return origin === allowedOrigin || 
             origin.startsWith('http://localhost') || 
             origin.startsWith('https://localhost') ||
             origin.endsWith('.jobpadosi.com');
    })) {
      return callback(null, true);
    }
    
    // For production, be more restrictive
    if (process.env.NODE_ENV === 'production') {
      return callback(new Error(`CORS not allowed for origin: ${origin}`), false);
    }
    
    // For development, allow everything
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With', 
    'X-Origin', // Add this line to allow x-origin header
    'X-Device-Type',
    'Accept',
    'Origin'
  ],
  exposedHeaders: ['Content-Length', 'X-Requested-With'],
  optionsSuccessStatus: 204,
  maxAge: 86400, // 24 hours
}));

// Handle preflight requests
app.options('*', cors());

// // Handle preflight requests explicitly
// app.options('*', (req, res) => {
//   const origin = req.headers.origin;
  
//   if (origin && (origin.endsWith('.jobpadosi.com') || origin.includes('localhost'))) {
//     res.header('Access-Control-Allow-Origin', origin);
//     res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
//     res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Device-Type');
//     res.header('Access-Control-Allow-Credentials', 'true');
//   }
  
//   res.status(204).send();
// });

// Add CORS headers to all responses
app.use((req, res, next) => {
  const origin = req.headers.origin;
  
  if (origin && (origin.endsWith('.jobpadosi.com') || origin.includes('localhost'))) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Device-Type');
  }
  
  if (req.method === 'OPTIONS') {
    return res.status(204).send();
  }
  
  next();
});

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

const uploadsDist = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsDist));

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
app.use('/api/export', exportRoutes);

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