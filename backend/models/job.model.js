import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    minlength: [3, 'Job title must be at least 3 characters long'],
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    trim: true,
    minlength: [10, 'Job description must be at least 10 characters long'],
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Company ID is required'],
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required'],
    min: [0, 'Salary cannot be negative'],
  },
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'remote', 'internship'],
    required: [true, 'Job type is required'],
  },
  workMode: {
    type: [String],
    enum: ['office', 'hybrid', 'remote', 'temp-wfh'],
    default: ['office'],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one work mode is required',
    },
  },
  department: {
    type: [String],
    enum: [
      'engineering-hardware',
      'engineering-software',
      'it-security',
      'sales',
      'data-science',
      'project-management',
      'analytics',
      'hr',
      'marketing',
      'retail-sales',
      'telecalling-bpo',
      'delivery-logistics',
      'hospitality-hotel',
      'office-assistant',
      'house-help',
      'small-business',
      'internships-entry',
    ],
    default: [],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one department is required',
    },
  },
  companyType: {
    type: [String],
    enum: [
      'foreign-mnc',
      'corporate',
      'indian-mnc',
      'startup',
      'fortune-500',
      'unicorn',
      'fintech',
    ],
    default: [],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one company type is required',
    },
  },
  experienceLevel: {
    type: [String],
    enum: ['entry', 'mid', 'senior', 'executive'],
    default: [],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one experience level is required',
    },
  },
  skills: {
    type: [String],
    required: [true, 'Skills are required'],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one skill is required',
    },
  },
  postedAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiration date is required'],
  },
  approved: {
    type: Boolean,
    default: false,
  },
});

// Create text index for efficient searching
jobSchema.index({ title: 'text', description: 'text', skills: 'text', workMode: 1, department: 1, companyType: 1 });

export default mongoose.model('Job', jobSchema);