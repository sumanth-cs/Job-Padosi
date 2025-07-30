import User from '../models/user.model.js';
import Job from '../models/job.model.js';
import Review from '../models/review.model.js';
import Payment from '../models/payment.model.js';
import Application from '../models/application.model.js';
import { body, validationResult } from 'express-validator';

// Validation middleware for job approval
export const validateJobApproval = [
  body('approved')
    .isBoolean()
    .withMessage('Approved status must be a boolean'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Validation middleware for user status update
export const validateUserStatus = [
  body('status')
    .isIn(['active', 'blocked', 'restricted'])
    .withMessage('Invalid status'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Get all users (admin only)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update user status (block/restrict)
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (id === req.user.id) {
      return res.status(400).json({ message: 'Cannot modify your own account status' });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.status = status;
    await user.save();
    res.json({ message: `User status updated to ${status}`, user });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a user (admin only)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all jobs (admin only)
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('companyId', 'companyName')
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Approve or reject a job (admin only)
export const approveJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    job.approved = approved;
    await job.save();
    res.json({ message: `Job ${approved ? 'approved' : 'rejected'} successfully`, job });
  } catch (error) {
    console.error('Error approving job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a job (admin only)
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get analytics (admin only)
export const getAnalytics = async (req, res) => {
  try {
    const [users, jobs, applications, companies, reviews, payments] = await Promise.all([
      User.countDocuments().catch(() => 0),
      Job.countDocuments({ expiresAt: { $gte: new Date() } }).catch(() => 0),
      Application.countDocuments().catch(() => 0),
      User.countDocuments({ role: 'employer' }).catch(() => 0),
      Review.countDocuments().catch(() => 0),
      Payment.countDocuments({ status: 'completed' }).catch(() => 0),
    ]);
    res.json({
      users,
      jobs,
      applications,
      companies,
      reviews,
      payments,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message,
      users: 0,
      jobs: 0,
      applications: 0,
      companies: 0,
      reviews: 0,
      payments: 0,
      updatedAt: new Date().toISOString(),
    });
  }
};

// Get all reviews (admin only)
export const getReviews = async (req, res) => {
  try {
    const { companyId, page = 1, limit = 10 } = req.query;
    const query = companyId ? { companyId } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('userId', 'name')
        .populate('companyId', 'companyName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Review.countDocuments(query),
    ]);
    res.json({
      reviews,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a review (admin only)
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    await review.deleteOne();
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get payment configurations (admin only)
export const getPaymentConfig = async (req, res) => {
  try {
    const paymentConfig = {
      stripeEnabled: !!process.env.STRIPE_SECRET_KEY,
      subscriptionPlans: [
        { name: 'Basic', amount: 10, currency: 'usd', description: 'Up to 5 job postings' },
        { name: 'Premium', amount: 25, currency: 'usd', description: 'Unlimited job postings' },
      ],
      featuredJobPrice: { amount: 15, currency: 'usd' },
    };
    res.json({ paymentConfig });
  } catch (error) {
    console.error('Error fetching payment config:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update payment configurations (admin only)
export const updatePaymentConfig = async (req, res) => {
  try {
    const { subscriptionPlans, featuredJobPrice } = req.body;
    if (!Array.isArray(subscriptionPlans) || !featuredJobPrice?.amount) {
      return res.status(400).json({ message: 'Invalid payment configuration' });
    }
    const paymentConfig = {
      stripeEnabled: !!process.env.STRIPE_SECRET_KEY,
      subscriptionPlans,
      featuredJobPrice,
    };
    res.json({ message: 'Payment configuration updated', paymentConfig });
  } catch (error) {
    console.error('Error updating payment config:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};