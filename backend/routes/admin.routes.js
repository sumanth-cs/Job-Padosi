import express from 'express';
import {
  getUsers,
  deleteUser,
  getJobs,
  approveJob,
  deleteJob,
  validateJobApproval,
  getAnalytics,
} from '../controllers/admin.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected and admin-only routes
router.use(protect);
router.use(restrictTo('admin'));

// User management
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);

// Job management
router.get('/jobs', getJobs);
router.put('/jobs/:id', validateJobApproval, approveJob);
router.delete('/jobs/:id', deleteJob);

router.get('/analytics', protect, restrictTo('admin'), getAnalytics);

export default router;