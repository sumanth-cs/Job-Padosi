import Review from '../models/review.model.js';
import User from '../models/user.model.js';
import { body, validationResult } from 'express-validator';

// Validation middleware for creating reviews
export const validateReview = [
  body('companyId').isMongoId().withMessage('Invalid company ID'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Comment is required')
    .isLength({ min: 1 })
    .withMessage('Comment cannot be empty'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Create a review
export const createReview = async (req, res) => {
  try {
    const { companyId, rating, comment } = req.body;
    const userId = req.user.id;

    // Verify company and user exist
    const [company, user] = await Promise.all([
      User.findById(companyId),
      User.findById(userId),
    ]);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (companyId === userId) {
      return res.status(400).json({ message: 'Cannot review your own company' });
    }
    if (company.role !== 'employer') {
      return res.status(400).json({ message: 'Can only review employer accounts' });
    }

    // Create review
    const review = new Review({
      companyId,
      userId,
      rating,
      comment,
    });
    await review.save();

    res.status(201).json({ message: 'Review created successfully', review });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get reviews for a company
export const getReviews = async (req, res) => {
  try {
    const { companyId } = req.query;

    // Verify company exists
    const company = await User.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Get reviews
    const reviews = await Review.find({ companyId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a review (admin only)
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify review exists
    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    await review.deleteOne();
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};