import express from 'express';
import { createCheckoutSession, handleWebhook, getPayments, validateCheckout } from '../controllers/payment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected routes
router.post('/checkout', protect, validateCheckout, createCheckoutSession);
router.get('/', protect, getPayments);

// Webhook route (no auth, Stripe verifies signature)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

export default router;