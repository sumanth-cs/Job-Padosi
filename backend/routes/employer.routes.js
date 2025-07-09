import express from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { getEmployerAnalytics } from '../controllers/employer.controller.js';

const router = express.Router();
router.use(protect);
router.use(restrictTo('employer'));
router.get('/analytics', getEmployerAnalytics);

export default router;