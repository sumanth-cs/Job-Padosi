import express from 'express';
import {
  createJob,
  updateJob,
  deleteJob,
  getJobById,
  searchJobs,
  getFeaturedJobs, // Add new controller
} from '../controllers/job.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateJob } from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/', searchJobs); // Search jobs
router.get('/featured', getFeaturedJobs); // Get featured jobs
router.get('/:id', getJobById); // Get job by ID

// Protected routes (employer only)
router.use(protect, restrictTo('employer'));
router.post('/', validateJob, createJob); // Create job
router.put('/:id', validateJob, updateJob); // Update job
router.delete('/:id', deleteJob); // Delete job

export default router;
