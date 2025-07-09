import User from '../models/user.model.js';
import { body, validationResult } from 'express-validator';

// Validation middleware for profile update
export const validateProfile = [
  body('skills').if(body('skills').exists()).isArray().withMessage('Skills must be an array'),
  body('experience.*.title').optional().trim().notEmpty().withMessage('Experience title is required'),
  body('experience.*.company').optional().trim().notEmpty().withMessage('Experience company is required'),
  body('experience.*.startDate').optional().isISO8601().withMessage('Invalid start date'),
  body('experience.*.endDate').optional().isISO8601().withMessage('Invalid end date'),
  body('certifications.*.name').optional().trim().notEmpty().withMessage('Certification name is required'),
  body('certifications.*.issuer').optional().trim().notEmpty().withMessage('Certification issuer is required'),
  body('certifications.*.issueDate').optional().isISO8601().withMessage('Invalid issue date'),
  body('resumeUrl').optional().isURL().withMessage('Invalid resume URL'),
  body('companyLogoUrl').if(body('companyLogoUrl').exists()).isURL().withMessage('Invalid company logo URL'),
  body('description').if(body('description').exists()).trim().notEmpty().withMessage('Company description is required'),
  body('industry').if(body('industry').exists()).trim().notEmpty().withMessage('Industry is required'),
  body('size').if(body('size').exists()).isIn(['1-10', '11-50', '51-200', '201-500', '501+']).withMessage('Invalid company size'),
  body('website').optional().isURL().withMessage('Invalid website URL'),
  body('socialLinks.linkedin').optional().isURL().withMessage('Invalid LinkedIn URL'),
  body('socialLinks.twitter').optional().isURL().withMessage('Invalid Twitter URL'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Update user profile based on role
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id; // From auth middleware
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Define allowed fields based on role
    const allowedFields = {
      jobseeker: ['skills', 'experience', 'certifications', 'resumeUrl'],
      employer: ['companyName', 'companyLogoUrl', 'description', 'industry', 'size', 'website', 'socialLinks'],
    };

    // Filter request body to include only allowed fields
    const updates = {};
    for (const field of allowedFields[user.role]) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get authenticated user's profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get public profile by user ID
export const getPublicProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select(
      'name role companyName skills experience certifications companyLogoUrl description industry size website socialLinks'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};