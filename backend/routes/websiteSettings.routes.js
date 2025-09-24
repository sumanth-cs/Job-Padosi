import express from 'express';
import { getPaymentSettings, updatePaymentSettings } from '../controllers/websiteSettings.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/payment', getPaymentSettings);
router.put('/payment', protect, restrictTo('admin'), updatePaymentSettings);

export default router;