import User from '../models/user.model.js';
import { body, validationResult } from 'express-validator';

// Validation middleware for profile update
export const validateProfile = [
  // Jobseeker fields
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
  body('contactInfo.phone').optional().matches(/^\+?\d{10,15}$/).withMessage('Invalid phone number'),
  body('contactInfo.address').optional().trim().isLength({ max: 200 }).withMessage('Address cannot exceed 200 characters'),
  body('contactInfo.website').optional().isURL().withMessage('Invalid website URL'),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('skills.*.name').optional().trim().notEmpty().withMessage('Skill name is required'),
  body('skills.*.proficiency').optional().isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Invalid proficiency level'),
  body('education.*.degree').optional().trim().notEmpty().withMessage('Degree is required'),
  body('education.*.institution').optional().trim().notEmpty().withMessage('Institution is required'),
  body('education.*.startDate').optional().isISO8601().withMessage('Invalid start date'),
  body('education.*.endDate').optional().isISO8601().withMessage('Invalid end date'),
  body('education.*.description').optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('experience.*.title').optional().trim().notEmpty().withMessage('Experience title is required'),
  body('experience.*.company').optional().trim().notEmpty().withMessage('Experience company is required'),
  body('experience.*.location').optional().trim(),
  body('experience.*.startDate').optional().isISO8601().withMessage('Invalid start date'),
  body('experience.*.endDate').optional().isISO8601().withMessage('Invalid end date'),
  body('experience.*.description').optional().trim().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('projects.*.title').optional().trim().notEmpty().withMessage('Project title is required'),
  body('projects.*.description').optional().trim().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('projects.*.link').optional().isURL().withMessage('Invalid project URL'),
  body('projects.*.startDate').optional().isISO8601().withMessage('Invalid start date'),
  body('projects.*.endDate').optional().isISO8601().withMessage('Invalid end date'),
  body('certifications.*.name').optional().trim().notEmpty().withMessage('Certification name is required'),
  body('certifications.*.issuer').optional().trim().notEmpty().withMessage('Certification issuer is required'),
  body('certifications.*.issueDate').optional().isISO8601().withMessage('Invalid issue date'),
  body('certifications.*.credentialId').optional().trim(),
  body('certifications.*.credentialUrl').optional().isURL().withMessage('Invalid credential URL'),
  body('resumeUrl').optional().isURL().withMessage('Invalid resume URL'),
  body('profilePhotoUrl').optional().isURL().withMessage('Invalid profile photo URL'),
  // Employer fields
  body('companyName').if(body('companyName').exists()).trim().notEmpty().withMessage('Company name is required'),
  body('companyLogoUrl').if(body('companyLogoUrl').exists()).isURL().withMessage('Invalid company logo URL'),
  body('description').if(body('description').exists()).trim().notEmpty().withMessage('Company description is required'),
  body('industry').if(body('industry').exists()).trim().notEmpty().withMessage('Industry is required'),
  body('size').if(body('size').exists()).isIn(['1-10', '11-50', '51-200', '201-500', '501+']).withMessage('Invalid company size'),
  body('website').optional().isURL().withMessage('Invalid website URL'),
  body('socialLinks.linkedin').optional().isURL().withMessage('Invalid LinkedIn URL'),
  body('socialLinks.twitter').optional().isURL().withMessage('Invalid Twitter URL'),
  body('socialLinks.github').optional().isURL().withMessage('Invalid GitHub URL'),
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
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Define allowed fields based on role
    const allowedFields = {
      jobseeker: [
        'name',
        'bio',
        'contactInfo',
        'skills',
        'education',
        'experience',
        'projects',
        'certifications',
        'resumeUrl',
        'profilePhotoUrl',
        'socialLinks',
        'isVerified',
      ],
      employer: [
        'companyName',
        'companyLogoUrl',
        'description',
        'industry',
        'size',
        'website',
        'socialLinks',
        'tags',
      ],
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
      'name role bio contactInfo skills education experience projects certifications resumeUrl companyName companyLogoUrl description industry size website socialLinks profilePhotoUrl tags'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};