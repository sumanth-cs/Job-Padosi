import express from 'express';
import {
  getUsers,
  deleteUser,
  updateUserStatus,
  validateUserStatus,
  getJobs,
  approveJob,
  deleteJob,
  validateJobApproval,
  getAnalytics,
  getReviews,
  deleteReview,
  getPaymentConfig,
  updatePaymentConfig,
  validateReportResolution,
  getApplications,
  getReports,
  resolveReport,
  blacklistCompany
} from '../controllers/admin.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected and admin-only routes
router.use(protect);
router.use(restrictTo('admin'));

// User management
router.get('/users', getUsers);
router.put('/users/:id/status', validateUserStatus, updateUserStatus);
router.put('/users/:id/blacklist', blacklistCompany);
router.delete('/users/:id', deleteUser);

// Job management
router.get('/jobs', getJobs);
router.put('/jobs/:id', validateJobApproval, approveJob);
router.delete('/jobs/:id', deleteJob);

// Report management
router.get('/reports', protect, restrictTo('admin'), getReports);
router.put('/reports/:id/resolve', protect, restrictTo('admin'), resolveReport);
router.put('/companies/:id/blacklist', protect, restrictTo('admin'), blacklistCompany);

// Analytics
router.get('/analytics', getAnalytics);

// Review management
router.get('/reviews', getReviews);
router.delete('/reviews/:id', deleteReview);

// Application management
router.get('/applications', getApplications); 

// Payment configuration
router.get('/payment-config', getPaymentConfig);
router.put('/payment-config', updatePaymentConfig);



export default router;