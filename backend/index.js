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

// Initialize Express app
const app = express();

// Apply middleware
app.use(cors()); // Enable CORS for frontend communication
app.use(express.json()); // Parse JSON request bodies
app.use('/api/payments/webhook', express.raw({ type: 'application/json' })); // For Stripe webhook
app.use(express.json({ limit: '10mb' })); // Increase limit for other routes

// Routes
app.get('/api', (req, res) => {
  res.json({ message: 'Job Padosi API' });
});
app.use('/api/auth', authRoutes); // Authentication routes
app.use('/api/jobs', jobRoutes); // Job management routes
app.use('/api/profile', profileRoutes); // Profile management routes
app.use('/api/applications', applicationRoutes); // Application management routes
app.use('/api/messages', messageRoutes); // Message management routes
app.use('/api/payments', paymentRoutes); // Payment management routes
app.use('/api/admin', adminRoutes); // Admin management routes
app.use('/api/reviews', reviewRoutes); // Review management routes
app.use('/api/resources', resourceRoutes); // Resource management routes
app.use('/api/employer', employerRoutes);

// Connect to MongoDB
connectDB();

// Start the server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});