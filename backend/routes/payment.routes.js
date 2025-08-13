import express from 'express';
import {
  createCheckoutSession,
  handleWebhook,
  getPayments,
  validateCheckout,
  getPaymentConfig,
  updatePaymentConfig,
} from '../controllers/payment.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/checkout', protect, validateCheckout, createCheckoutSession);
router.get('/', protect, getPayments);
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);
router.get('/config', protect, restrictTo('employer', 'jobseeker'), getPaymentConfig);
router.put('/config', protect, restrictTo('admin'), updatePaymentConfig);

export default router;