import express from 'express';
import { exportData } from '../controllers/export.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', protect, restrictTo('admin'), exportData);

export default router;