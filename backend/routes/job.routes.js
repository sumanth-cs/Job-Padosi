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
  saveJob,
  applyForJob, // Make sure this is imported
  submitReport, // Make sure this is imported
  getSavedJobs, // Make sure this is imported
  removeSavedJob // Make sure this is imported
} from '../controllers/job.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateJob } from '../middleware/validation.middleware.js';

const router = express.Router();

// Public routes
router.get('/', searchJobs);
router.get('/featured', getFeaturedJobs);
router.get('/:id', getJobById);

// Protected routes for job seekers
router.get('/similar/:jobId', protect, restrictTo('jobseeker', 'admin', 'employer'), getSimilarJobs);
router.post('/save/:jobId', protect, restrictTo('jobseeker'), saveJob);
router.delete('/unsave/:jobId', protect, restrictTo('jobseeker'), removeSavedJob);
router.get('/saved/jobs', protect, restrictTo('jobseeker'), getSavedJobs);
router.post('/:jobId/apply', protect, restrictTo('jobseeker'), applyForJob);
router.post('/report', protect, restrictTo('jobseeker', 'admin'), submitReport);

// Protected routes for employers only
router.use(protect, restrictTo('employer'));
router.post('/', validateJob, createJob);
router.put('/:id', validateJob, updateJob);
router.delete('/:id', deleteJob);
router.get('/employer/jobs', getEmployerJobs);

export default router;