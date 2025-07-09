import express from 'express';
import { createReview, getReviews, deleteReview, validateReview } from '../controllers/review.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Create and get reviews
router.post('/', validateReview, createReview);
router.get('/', getReviews);

// Delete review (admin only)
router.delete('/:id', restrictTo('admin'), deleteReview);

export default router;