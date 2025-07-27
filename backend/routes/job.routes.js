import express from 'express';
import {
  createJob,
  updateJob,
  deleteJob,
  getJobById,
  searchJobs,
  getFeaturedJobs,
  getEmployerJobs, // Add this
} from '../controllers/job.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateJob } from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/', searchJobs);
router.get('/featured', getFeaturedJobs);
router.get('/:id', getJobById);

// Protected routes (employer only)
router.use(protect, restrictTo('employer'));
router.post('/', validateJob, createJob);
router.put('/:id', validateJob, updateJob);
router.delete('/:id', deleteJob);
router.get('/employer/jobs', getEmployerJobs); // Add this route

export default router;