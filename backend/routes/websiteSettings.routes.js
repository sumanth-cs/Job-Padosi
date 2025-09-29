import express from 'express';
import { 
  getPaymentSettings, 
  updatePaymentSettings,
  getWebsiteSettings,
  updateWebsiteSettings
} from '../controllers/websiteSettings.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Payment routes
router.get('/payment', getPaymentSettings);
router.put('/payment', protect, restrictTo('admin'), updatePaymentSettings);

// Website settings routes
router.get('/website', getWebsiteSettings);
router.put('/website', protect, restrictTo('admin'), updateWebsiteSettings);

export default router;