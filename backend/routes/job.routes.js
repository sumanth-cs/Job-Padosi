import express from 'express';
import {
  createJob,
  updateJob,
  deleteJob,
  getJobById,
  searchJobs,
  getFeaturedJobs,
  getEmployerJobs,
  getSimilarJobs,
  saveJob, // Add this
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
router.get('/employer/jobs', getEmployerJobs); 
router.get('/similar/:jobId', protect, getSimilarJobs);
router.post('/save/:jobId', protect, restrictTo('jobseeker'), saveJob);

export default router;