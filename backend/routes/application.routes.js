import express from 'express';
import {
  applyJob,
  getApplications,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/application.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { validateApplication } from '../middleware/validation.middleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Apply to a job (job seeker only)
router.post('/', restrictTo('jobseeker'), validateApplication, applyJob);

// Get applications for a job (employer only)
router.get('/', restrictTo('employer'), getApplications);

// Update application status (employer only)
router.put('/:id', restrictTo('employer'), validateApplication, updateApplicationStatus);

// Delete application (employer only)
router.delete('/:id', restrictTo('employer'), deleteApplication);

export default router;