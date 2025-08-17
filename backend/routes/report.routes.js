import express from 'express';
import { submitReport, validateReport } from '../controllers/report.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected and jobseeker-only route
router.use(protect);
router.use(restrictTo('jobseeker'));

router.post('/submit', validateReport, submitReport);

export default router;