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
    enum: ['full-time', 'part-time', 'internship'],
    required: [true, 'Job type is required'],
  },
  workMode: {
    type: [String],
    enum: ['office', 'hybrid', 'remote'],
    default: ['office'],
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one work mode is required',
    },
  },
  industry: {
    type: [String],
    enum: [
      'it-non-it',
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
      message: 'At least one industry is required',
    },
  },
  experienceLevel: {
    type: [String],
    enum: ['entry', 'mid', 'senior'],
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
  applicationCount: { type: Number, default: 0 },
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
  isFeatured: { type: Boolean, default: false }, // New field for featured jobs
  featuredExpiresAt: { type: Date }, // New field for featured job expiration
});

jobSchema.index({ title: 'text', description: 'text', skills: 'text', workMode: 1, industry: 1, isFeatured: 1 });
export default mongoose.model('Job', jobSchema);