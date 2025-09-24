import { body, validationResult } from 'express-validator';
import User from '../models/user.model.js';
import Job from '../models/job.model.js';
import Application from '../models/application.model.js';
import Review from '../models/review.model.js';
import Payment from '../models/payment.model.js';
import Report from '../models/report.model.js';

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

// Validation middleware for report resolution
export const validateReportResolution = [
  body('status')
    .isIn(['resolved', 'dismissed'])
    .withMessage('Invalid report status'),
  body('adminNotes')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Admin notes cannot be empty if provided'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Get all users (admin only) with pagination and filtering
export const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 50, search, role } = req.query;
    const query = {};
    if (search && search !== 'undefined' && typeof search === 'string' && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }
    if (role && role !== 'all' && role !== 'undefined' && typeof role === 'string') {
      query.role = { $regex: `^${role}$`, $options: 'i' };
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query),
    ]);
    if (users.length === 0) {
      console.warn('No users found for query:', JSON.stringify(query, null, 2));
    }
    res.json({
      users,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      totalUsers: total,
    });
  } catch (error) {
    console.error('Error fetching users:', {
      message: error.message,
      stack: error.stack,
      query: req.query,
    });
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

// Get all jobs (admin only) with pagination
export const getJobs = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [jobs, total] = await Promise.all([
      Job.find()
        .populate('companyId', 'companyName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Job.countDocuments(),
    ]);
    res.json({
      jobs,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      totalJobs: total,
    });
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
    ////console.log('Fetching analytics data...');
    const [users, jobs, applications, companies, reviews, payments, reports] = await Promise.all([
      User.countDocuments().catch(err => {
        console.error('Error counting users:', err.message);
        return 0;
      }),
      Job.countDocuments({ expiresAt: { $gte: new Date() } }).catch(err => {
        console.error('Error counting jobs:', err.message);
        return 0;
      }),
      Application.countDocuments().catch(err => {
        console.error('Error counting applications:', err.message);
        return 0;
      }),
      User.countDocuments({ role: 'employer' }).catch(err => {
        console.error('Error counting companies:', err.message);
        return 0;
      }),
      Review.countDocuments().catch(err => {
        console.error('Error counting reviews:', err.message);
        return 0;
      }),
      Payment.countDocuments({ status: 'completed' }).catch(err => {
        console.error('Error counting payments:', err.message);
        return 0;
      }),
      Report.countDocuments({ status: 'pending' }).catch(err => {
        console.error('Error counting reports:', err.message);
        return 0;
      }),
    ]);

    ////console.log('Analytics data fetched:', { users, jobs, applications, companies, reviews, payments, reports });

    res.json({
      users,
      jobs,
      applications,
      companies,
      reviews,
      payments,
      reports,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching analytics:', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      message: 'Server error',
      error: error.message,
      users: 0,
      jobs: 0,
      applications: 0,
      companies: 0,
      reviews: 0,
      payments: 0,
      reports: 0,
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

// Add to existing controllers
export const getApplications = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [applications, total] = await Promise.all([
      Application.find()
        .populate('jobId', 'title')
        .populate('applicantId', 'name')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Application.countDocuments(),
    ]);
    ////console.log(`Fetched ${applications.length} applications, total: ${total}`);
    res.json({
      applications,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      totalApplications: total,
    });
  } catch (error) {
    console.error('Error fetching applications:', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all reports with filtering and pagination
export const getReports = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      populate: [
        { path: 'jobId', select: 'title' },
        { path: 'companyId', select: 'companyName' },
        { path: 'reportedBy', select: 'name email' }
      ],
      sort: { createdAt: -1 }
    };
    
    const reports = await Report.find(query)
      .populate('jobId', 'title')
      .populate('companyId', 'companyName')
      .populate('reportedBy', 'name email')
      .skip((options.page - 1) * options.limit)
      .limit(options.limit);
    
    const total = await Report.countDocuments(query);
    const totalPages = Math.ceil(total / options.limit);
    
    res.json({
      reports,
      currentPage: options.page,
      totalPages,
      totalReports: total
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Resolve a report
export const resolveReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    
    const report = await Report.findByIdAndUpdate(
      id,
      { status, adminNotes },
      { new: true, runValidators: true }
    ).populate('jobId', 'title')
     .populate('companyId', 'companyName')
     .populate('reportedBy', 'name email');
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    res.json({ message: 'Report updated successfully', report });
  } catch (error) {
    console.error('Error resolving report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Blacklist a company
export const blacklistCompany = async (req, res) => {
  try {
    const { id } = req.params;
    
    const company = await User.findByIdAndUpdate(
      id,
      { isBlacklisted: true, blacklistReason: 'Reported by users' },
      { new: true }
    );
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    
    // Also delete all jobs by this company
    await Job.deleteMany({ employer: id });
    
    res.json({ message: 'Company blacklisted successfully', company });
  } catch (error) {
    console.error('Error blacklisting company:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};