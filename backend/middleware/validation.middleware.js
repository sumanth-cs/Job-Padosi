import { body, validationResult } from 'express-validator';

// Validation middleware for job creation and update
export const validateJob = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 3 })
    .withMessage('Job title must be at least 3 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Job description is required')
    .isLength({ min: 10 })
    .withMessage('Job description must be at least 10 characters'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('salary')
    .isNumeric()
    .withMessage('Salary must be a number')
    .custom((value) => value >= 0)
    .withMessage('Salary cannot be negative'),
  body('jobType')
    .isIn(['full-time', 'part-time', 'contract'])
    .withMessage('Invalid job type'),
  body('experienceLevel')
    .isIn(['entry', 'mid', 'senior'])
    .withMessage('Invalid experience level'),
  body('skills')
    .isArray({ min: 1 })
    .withMessage('At least one skill is required'),
  body('expiresAt')
    .isISO8601()
    .withMessage('Expiration date must be a valid date')
    .custom((value) => new Date(value) > new Date())
    .withMessage('Expiration date must be in the future'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Validation middleware for job application
export const validateApplication = [
  body('jobId')
    .isMongoId()
    .withMessage('Invalid job ID'),
  body('resumeUrl')
    .isURL()
    .withMessage('Invalid resume URL'),
  body('coverLetter')
    .trim()
    .notEmpty()
    .withMessage('Cover letter is required')
    .isLength({ min: 10 })
    .withMessage('Cover letter must be at least 10 characters'),
  body('status')
    .optional()
    .isIn(['pending', 'viewed', 'shortlisted', 'rejected', 'accepted'])
    .withMessage('Invalid status'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Validation for application status update
export const validateApplicationStatus = [
  body('status')
    .isIn(['pending', 'viewed', 'shortlisted', 'rejected', 'accepted'])
    .withMessage('Invalid application status'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];