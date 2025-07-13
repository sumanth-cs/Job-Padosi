import mongoose from 'mongoose';

// Define the User schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  role: {
    type: String,
    enum: ['jobseeker', 'employer', 'admin'],
    default: 'jobseeker',
    required: true,
  },
  companyName: {
    type: String,
    trim: true,
    required: function() {
      return this.role === 'employer';
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // Profile fields for job seekers
  skills: {
    type: [String],
    default: [],
    // validate: {
    //   validator: function(arr) {
    //     return this.role !== 'jobseeker' || arr.length > 0;
    //   },
    //   message: 'Skills are required for job seekers',
    // },
  },
  experience: [
    {
      title: { type: String, trim: true },
      company: { type: String, trim: true },
      startDate: { type: Date },
      endDate: { type: Date },
      description: { type: String, trim: true },
    },
  ],
  certifications: [
    {
      name: { type: String, trim: true },
      issuer: { type: String, trim: true },
      issueDate: { type: Date },
    },
  ],
  resumeUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  // Profile fields for employers
  companyLogoUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
    required: function() {
      return this.role === 'employer';
    },
  },
  description: {
    type: String,
    trim: true,
    required: function() {
      return this.role === 'employer';
    },
  },
  industry: {
    type: String,
    trim: true,
    required: function() {
      return this.role === 'employer';
    },
  },
  size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501+'],
    required: function() {
      return this.role === 'employer';
    },
  },
  website: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  socialLinks: {
    linkedin: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
    twitter: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
  },
});

// Create and export the User model
export default mongoose.model('User', userSchema);