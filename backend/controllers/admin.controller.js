import User from '../models/user.model.js';
import Job from '../models/job.model.js';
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

// Get all users (admin only)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a user (admin only)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Verify user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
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
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Approve or reject a job (admin only)
export const approveJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body;

    // Verify job exists
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Update approval status
    job.approved = approved;
    await job.save();

    res.json({ message: `Job ${approved ? 'approved' : 'rejected'} successfully`, job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a job (admin only)
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify job exists
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const [users, jobs, applications, companies] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments({ expiresAt: { $gte: new Date() } }),
      Application.countDocuments(),
      User.countDocuments({ role: 'employer' }),
    ]);
    
    res.json({ 
      users, 
      jobs, 
      applications, 
      companies,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};