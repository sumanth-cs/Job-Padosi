import express from 'express';
import {
  applyJob,
  getApplications,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/application.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateApplication, validateApplicationStatus } from '../middleware/validation.middleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Apply to a job (job seeker only)
// router.post('/', restrictTo('jobseeker'), validateApplication, applyJob);

// Get applications (job seeker, employer, or admin)
router.get('/', restrictTo('jobseeker', 'employer', 'admin'), getApplications);

// Update application status (employer or admin)
router.put('/:id', restrictTo('employer', 'admin'), validateApplicationStatus, updateApplicationStatus);

// Delete application (employer or admin)
router.delete('/:id', restrictTo('employer', 'admin'), deleteApplication);

export default router;